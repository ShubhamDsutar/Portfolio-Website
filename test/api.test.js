import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, utimesSync, writeFileSync } from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { after, beforeEach, describe, test } from 'node:test';
import { createApp } from '../server/app.js';
import { loadConfig } from '../server/config.js';
import { openDatabase } from '../server/db.js';
import { fresh } from '../server/fresh.js';
import { answerFromIndex, createAssistant } from '../server/assistant.js';

const content = JSON.parse(readFileSync(new URL('../public/data/content.json', import.meta.url), 'utf8'));
const PASSWORD = 'only-for-this-test-run';
const quiet = { error() {} };

async function start(env = {}, extra = {}) {
  const db = openDatabase(':memory:');
  const config = loadConfig({ ADMIN_PASSWORD: PASSWORD, ...env });
  const server = http.createServer(createApp({ config, db, log: quiet, mailer: null, ...extra }));
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  const call = (path, { method = 'GET', body, headers = {} } = {}) => fetch(base + path, { method, headers: { ...(body ? { 'content-type': 'application/json' } : {}), ...headers }, body: body ? JSON.stringify(body) : undefined });
  return { db, base, call, stop: () => { server.closeAllConnections(); server.close(); db.close(); } };
}
const answer = async (response) => (await response.text()).split('\n\n').filter(Boolean).map((line) => JSON.parse(line.slice(6)));

describe('api', () => {
  let app;
  beforeEach(async () => { app?.stop(); app = await start(); });
  after(() => app.stop());

  test('serves the page with a strict script policy', async () => {
    const response = await app.call('/');
    assert.equal(response.status, 200);
    assert.match(response.headers.get('content-security-policy'), /script-src 'self'(;|$)/);
    assert.equal((await app.call('/nope')).status, 404);
    assert.equal((await app.call('/server/index.js')).status, 404);
    assert.equal((await app.call('/..%2f.env')).status >= 400, true);
  });

  test('guestbook: a plain note appears, a link waits, a repeat is refused', async () => {
    const plain = await app.call('/api/guestbook', { method: 'POST', body: { name: ' Mira ', message: 'Lovely <b>work</b>' } });
    assert.equal(plain.status, 201); assert.equal((await plain.json()).note, null, 'markup waits for review');
    const good = await app.call('/api/guestbook', { method: 'POST', body: { name: ' Mira ', message: 'Lovely work' } });
    assert.equal((await good.json()).note.name, 'Mira');
    const link = await app.call('/api/guestbook', { method: 'POST', body: { name: 'Bot', message: 'visit cheap.shop now' } });
    assert.equal((await link.json()).note, null);
    assert.equal((await app.call('/api/guestbook', { method: 'POST', body: { name: 'Mira', message: 'Lovely work' } })).status, 400);
    const { notes } = await (await app.call('/api/guestbook')).json();
    assert.deepEqual(notes.map((n) => n.message), ['Lovely work']);
  });

  test('guestbook: limits length, type and pace', async () => {
    for (const body of [{ name: 'A' }, { name: 'A', message: 'x'.repeat(181) }, { name: ['A'], message: 'hi' }]) assert.equal((await app.call('/api/guestbook', { method: 'POST', body })).status, 400);
    // Only notes that were accepted count towards the limit, so a visitor can't be locked out by typing mistakes.
    for (let i = 0; i < 6; i++) assert.equal((await app.call('/api/guestbook', { method: 'POST', body: { name: 'A', message: `note ${i}` } })).status, 201);
    assert.equal((await app.call('/api/guestbook', { method: 'POST', body: { name: 'A', message: 'one more' } })).status, 429);
  });

  test('contact: stores a message, names the bad field, ignores bots', async () => {
    const good = { name: 'Ada', email: 'ada@example.com', kind: 'call', when: 'Friday 3pm', message: 'Hello\nthere' };
    assert.equal((await app.call('/api/contact', { method: 'POST', body: good })).status, 201);
    const bad = await app.call('/api/contact', { method: 'POST', body: { ...good, email: 'ada@nowhere' } });
    assert.equal(bad.status, 400); assert.equal((await bad.json()).field, 'email');
    assert.equal((await app.call('/api/contact', { method: 'POST', body: { ...good, website: 'spam' } })).status, 201);
    const saved = app.db.messages.all();
    assert.equal(saved.length, 1); assert.equal(saved[0].message, 'Hello\nthere'); assert.equal(saved[0].preferredTime, 'Friday 3pm');
  });

  test('refuses writes from other sites and broken JSON', async () => {
    assert.equal((await app.call('/api/guestbook', { method: 'POST', headers: { origin: 'https://evil.example' }, body: { name: 'A', message: 'B' } })).status, 403);
    const broken = await fetch(`${app.base}/api/contact`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{' });
    assert.equal(broken.status, 400); assert.match((await broken.json()).error, /valid JSON/);
  });

  test('admin: locked without a session, works with one, ends on sign-out', async () => {
    assert.equal((await app.call('/api/admin/inbox')).status, 401);
    assert.equal((await app.call('/api/admin/login', { method: 'POST', body: { password: 'wrong' } })).status, 401);
    const login = await app.call('/api/admin/login', { method: 'POST', body: { password: PASSWORD } });
    const cookie = login.headers.get('set-cookie');
    assert.match(cookie, /HttpOnly/); assert.match(cookie, /SameSite=Strict/);
    const headers = { cookie: cookie.split(';')[0] };
    await app.call('/api/guestbook', { method: 'POST', body: { name: 'Bot', message: 'www.spam.example' } });
    const { notes } = await (await app.call('/api/admin/inbox', { headers })).json();
    assert.equal(notes[0].status, 'pending');
    assert.equal((await app.call(`/api/admin/notes/${notes[0].id}`, { method: 'PATCH', headers, body: { status: 'approved' } })).status, 200);
    assert.equal((await (await app.call('/api/guestbook')).json()).notes.length, 1);
    assert.equal((await app.call(`/api/admin/notes/${notes[0].id}`, { method: 'DELETE', headers })).status, 200);
    assert.equal((await app.call(`/api/admin/notes/${notes[0].id}`, { method: 'DELETE', headers })).status, 404);
    await app.call('/api/admin/logout', { method: 'POST', headers });
    assert.equal((await app.call('/api/admin/inbox', { headers })).status, 401);
  });

  test('assistant: answers from the index without a key', async () => {
    const events = await answer(await app.call('/api/assistant', { method: 'POST', body: { messages: [{ role: 'user', content: 'What has he built with AI?' }] } }));
    assert.match(events[0].text, /RAG systems/);
    for (const messages of [[], 'hi', [{ role: 'system', content: 'x' }], [{ role: 'user', content: 'x'.repeat(501) }]]) assert.equal((await app.call('/api/assistant', { method: 'POST', body: { messages } })).status, 400);
  });
});

test('admin stays off without a strong password', async () => {
  const app = await start({ ADMIN_PASSWORD: 'short' });
  assert.equal((await app.call('/api/admin/login', { method: 'POST', body: { password: 'short' } })).status, 503);
  app.stop();
});

describe('assistant with a model', () => {
  const ask = (app, text = 'Hi') => app.call('/api/assistant', { method: 'POST', body: { messages: [{ role: 'user', content: text }] } }).then(answer);
  const withClient = (create, env) => start(env, { assistant: createAssistant({ content, config: { model: 'test-model' }, client: { messages: { create } } }) });

  test('streams text, skips thinking, keeps the rules in the system prompt', async () => {
    let request;
    const app = await withClient(async (body) => { request = body; return (async function* () { yield { type: 'content_block_delta', delta: { type: 'thinking_delta', thinking: 'hmm' } }; for (const text of ['Hel', 'lo']) yield { type: 'content_block_delta', delta: { type: 'text_delta', text } }; }()); });
    assert.deepEqual(await ask(app), [{ text: 'Hel' }, { text: 'lo' }]);
    assert.equal(request.messages.length, 1); assert.match(request.system[0].text, /Use only the facts/);
    app.stop();
  });
  test('falls back when the API fails or the daily limit is spent', async () => {
    let calls = 0;
    const app = await withClient(async () => { calls += 1; throw new Error('down'); }, { AI_DAILY_LIMIT: '1' });
    assert.match((await ask(app, 'Is he available?'))[0].text, /contact form/);
    assert.match((await ask(app, 'Is he available?'))[0].text, /contact form/);
    assert.equal(calls, 1);
    app.stop();
  });
  test('the real SDK client speaks to the Messages API', async () => {
    let seen;
    const fake = http.createServer((req, res) => { let raw = ''; req.on('data', (c) => { raw += c; }).on('end', () => { seen = { url: req.url, key: req.headers.authorization || req.headers['x-api-key'], body: JSON.parse(raw) }; res.writeHead(200, { 'content-type': 'text/event-stream' }); res.end('event: content_block_delta\ndata: {"type":"content_block_delta","index":0,"delta":{"type":"text_delta","text":"Hello"}}\n\nevent: message_stop\ndata: {"type":"message_stop"}\n\n'); }); });
    await new Promise((resolve) => fake.listen(0, '127.0.0.1', resolve));
    process.env.ANTHROPIC_BASE_URL = `http://127.0.0.1:${fake.address().port}`;
    const app = await start({ ANTHROPIC_API_KEY: 'test-key' });
    try {
      assert.deepEqual(await ask(app), [{ text: 'Hello' }]);
    assert.equal(seen.url, '/v1/messages'); assert.match(seen.key, /test-key$/); assert.equal(seen.body.model, 'claude-haiku-5-5');
    } finally { delete process.env.ANTHROPIC_BASE_URL; app.stop(); fake.closeAllConnections(); fake.close(); }
  });
});

test('link previews use the full address once SITE_URL is set', async () => {
  const app = await start({ SITE_URL: 'https://example.com' });
  try {
    const html = await (await app.call('/')).text();
    assert.match(html, /property="og:image" content="https:\/\/example\.com\/assets\/og\.jpg/);
    assert.match(html, /rel="canonical" href="https:\/\/example\.com\/"/);
  } finally { app.stop(); }
});

test('every stylesheet and script a page asks for exists', async () => {
  const app = await start();
  try {
    for (const page of ['/', '/admin.html', '/404.html']) {
      const html = await (await app.call(page)).text();
      for (const [, url] of html.matchAll(/(?:src|href)="(\/?(?:css|js)\/[^"]+)"/g)) assert.equal((await app.call('/' + url.replace(/^\//, ''))).status, 200, `${page} asks for ${url}`);
    }
  } finally { app.stop(); }
});

test('the page preloads exactly the scripts it starts with', () => {
  const dir = new URL('../public/', import.meta.url), html = readFileSync(new URL('index.html', dir), 'utf8'), needed = new Set();
  const walk = (file) => {
    for (const [, from] of readFileSync(new URL(file, dir), 'utf8').matchAll(/^import [^;]*?from '(\.[^']+)';/gm)) {
      const next = path.posix.join(path.posix.dirname(file), from);
      if (!needed.has(next)) { needed.add(next); walk(next); }
    }
  };
  walk('js/main.js');
  const listed = [...html.matchAll(/rel="modulepreload" href="([^"]+)"/g)].map(([, url]) => url);
  assert.deepEqual(listed.sort(), [...needed].sort(), 'update the modulepreload lines in public/index.html');
});

test('files are re-read after an edit, and a broken edit is ignored', () => {
  const folder = mkdtempSync(path.join(os.tmpdir(), 'portfolio-')), file = path.join(folder, 'content.json');
  let clock = 1e9;
  const save = (text) => { writeFileSync(file, text); utimesSync(file, ++clock, clock); };
  try {
    save('{"name":"one"}');
    const read = fresh(file, JSON.parse, quiet), first = read();
    assert.equal(read(), first, 'unchanged file, same object');
    save('{"name":"two"}'); assert.equal(read().name, 'two');
    save('{"name":'); assert.equal(read().name, 'two');
    save('{"name":"three"}'); assert.equal(read().name, 'three');
  } finally { rmSync(folder, { recursive: true }); }
});

test('index answers stay on topic', () => {
  const ask = (q) => answerFromIndex(content, q);
  assert.match(ask('Tell me about LocalConvert'), /sample entry/);
  const real = { ...content, projects: content.projects.map((p) => ({ ...p, sample: false })) };
  assert.match(answerFromIndex(real, 'Tell me about LocalConvert'), /He built it with/);
  assert.match(answerFromIndex(real, 'What has he built with AI?'), /Foundry/);
  assert.match(ask('What does he use for backends?'), /PostgreSQL/);
  assert.match(ask('does he know redis'), /Redis/);
  assert.match(ask('who won the cricket?'), /doesn't cover/);
});
