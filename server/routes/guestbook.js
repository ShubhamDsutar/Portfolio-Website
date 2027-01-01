import { Router } from 'express';
import { text, InputError } from '../validate.js';

// Links, email addresses and phone numbers are what spam needs, so those wait for approval.
const needsReview = (value) => /(https?:|www\.|\b[\w-]+\.(com|net|org|io|dev|ru|xyz|shop|top|info|co)\b|@\w+\.|<[a-z/]|\+?\d[\d\s().-]{8,}\d)/i.test(value);

export function guestbookRoutes({ db, limit, reviewAll }) {
  const router = Router();
  router.get('/', (req, res) => res.json({ notes: db.notes.approved() }));
  router.post('/', limit(6, 10, 'That was a lot of notes. Try again in a few minutes.', { onlySuccesses: true }), (req, res) => {
    if (req.body?.website) return res.status(201).json({ note: null });      // the hidden field only bots fill in
    const name = text(req.body, 'name', { max: 32, label: 'Your name' });
    const message = text(req.body, 'message', { max: 180, label: 'Your note' });
    if (db.notes.isRepeat(message)) throw new InputError('That note is already on the wall.', 'message');
    const status = reviewAll || needsReview(`${name} ${message}`) ? 'pending' : 'approved';
    const { status: saved, ...note } = db.notes.add({ name, message, status });
    res.status(201).json({ note: saved === 'approved' ? note : null });
  });
  return router;
}
