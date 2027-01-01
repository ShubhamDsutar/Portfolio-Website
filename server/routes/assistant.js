import { Router } from 'express';
import { InputError } from '../validate.js';

function readMessages(body) {
  const messages = body?.messages;
  if (!Array.isArray(messages) || !messages.length || messages.length > 11) throw new InputError('Ask a question first.');
  const clean = messages.map((message, index) => {
    const role = index % 2 ? 'assistant' : 'user';
    if (message?.role !== role || typeof message.content !== 'string' || !message.content.trim()) throw new InputError('That conversation got out of step. Close the panel, reload, and ask again.');
    if (message.content.length > (role === 'user' ? 500 : 4000)) throw new InputError('That question is too long. Keep it under 500 characters.');
    return { role, content: message.content.trim() };
  });
  if (clean.at(-1).role !== 'user') throw new InputError('Ask a question first.');
  return clean;
}

export function assistantRoutes({ db, limit, answers, dailyLimit, log }) {
  const router = Router();
  router.post('/', limit(15, 10, 'That was a lot of questions. Try again in a few minutes.'), async (req, res) => {
    const messages = readMessages(req.body), assistant = answers();
    res.writeHead(200, { 'content-type': 'text/event-stream; charset=utf-8', 'cache-control': 'no-cache, no-transform', 'x-accel-buffering': 'no' });
    const send = (data) => { if (!res.writableEnded && !res.destroyed) res.write(`data: ${JSON.stringify(data)}\n\n`); };
    const abort = new AbortController();
    res.on('close', () => abort.abort());
    let sent = false;
    if (assistant.live && db.ai.claim(dailyLimit)) {
      try {
        for await (const text of assistant.stream(messages, abort.signal)) { sent = true; send({ text }); }
      } catch (error) {
        if (abort.signal.aborted) return;
        log.error(`Assistant request failed: ${error.message}`);
        if (sent) send({ error: 'The answer was cut off. Ask again in a moment.' });
      }
    }
    if (!sent) send({ text: assistant.fallback(messages) });
    res.end();
  });
  return router;
}
