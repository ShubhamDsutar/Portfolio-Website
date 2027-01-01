import { Router } from 'express';
import { text, email, InputError } from '../validate.js';
import { KINDS } from '../mailer.js';

export function contactRoutes({ db, limit, mailer, log }) {
  const router = Router();
  router.post('/', limit(5, 15, 'You have sent several messages already. Try again in a few minutes.', { onlySuccesses: true }), (req, res) => {
    if (req.body?.website) return res.status(201).json({ ok: true });
    const kind = req.body?.kind ?? 'hello';
    if (!Object.hasOwn(KINDS, kind)) throw new InputError('Choose what you have in mind from the list.', 'kind');
    const message = db.messages.add({
      name: text(req.body, 'name', { max: 80, label: 'Your name' }),
      email: email(req.body, 'email'), kind,
      when: kind === 'call' ? text(req.body, 'when', { max: 160, label: 'The time', required: false }) : '',
      message: text(req.body, 'message', { max: 4000, label: 'Your message', multiline: true })
    });
    res.status(201).json({ ok: true });
    // It's stored already, so a mail outage never loses a message.
    mailer?.(message).then(() => db.messages.markEmailed(message.id)).catch((error) => log.error(`Message ${message.id} was saved, but emailing it failed: ${error.message}`));
  });
  return router;
}
