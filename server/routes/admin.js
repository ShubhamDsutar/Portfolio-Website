import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { Router } from 'express';
import { id, InputError } from '../validate.js';

const COOKIE = 'portfolio_admin', HOURS = 12;
const hash = (value) => createHash('sha256').update(value).digest();
const readCookie = (req) => req.headers.cookie?.split(';').map((part) => part.trim().split('=')).find(([name]) => name === COOKIE)?.[1] || '';

export function adminRoutes({ db, limit, password, production }) {
  const router = Router();
  router.use((req, res, next) => {
    res.set('cache-control', 'no-store');
    if (password.length < 12) return res.status(503).json({ error: 'The inbox is switched off. Set ADMIN_PASSWORD (12 or more characters) in .env and restart the server.' });
    next();
  });
  const options = { httpOnly: true, sameSite: 'strict', secure: production, path: '/api/admin' };
  router.post('/login', limit(6, 15, 'Too many attempts. Wait 15 minutes and try again.', { onlyFailures: true }), (req, res) => {
    const given = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!timingSafeEqual(hash(given), hash(password))) return res.status(401).json({ error: 'That password is not right.' });
    const token = randomBytes(32).toString('base64url');
    db.sessions.add(hash(token).toString('hex'), Date.now() + HOURS * 3600000);
    res.cookie(COOKIE, token, { ...options, maxAge: HOURS * 3600000 }).json({ ok: true });
  });
  router.use((req, res, next) => {
    const token = readCookie(req);
    if (!token || !db.sessions.valid(hash(token).toString('hex'))) return res.status(401).json({ error: 'Sign in to see the inbox.' });
    req.session = hash(token).toString('hex'); next();
  });
  router.post('/logout', (req, res) => { db.sessions.remove(req.session); res.clearCookie(COOKIE, options).json({ ok: true }); });
  router.get('/inbox', (req, res) => res.json({ messages: db.messages.all(), notes: db.notes.all() }));
  const reply = (res, changed) => (changed ? res.json({ ok: true }) : res.status(404).json({ error: 'That item no longer exists.' }));
  router.patch('/messages/:id', (req, res) => reply(res, db.messages.setRead(id(req.params.id), Boolean(req.body?.isRead))));
  router.delete('/messages/:id', (req, res) => reply(res, db.messages.remove(id(req.params.id))));
  router.patch('/notes/:id', (req, res) => {
    if (!['approved', 'hidden'].includes(req.body?.status)) throw new InputError('Unknown status.');
    reply(res, db.notes.setStatus(id(req.params.id), req.body.status));
  });
  router.delete('/notes/:id', (req, res) => reply(res, db.notes.remove(id(req.params.id))));
  return router;
}
