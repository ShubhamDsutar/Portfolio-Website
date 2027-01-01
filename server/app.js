import path from 'node:path';
import compression from 'compression';
import express from 'express';
import { rateLimit } from 'express-rate-limit';
import helmet from 'helmet';
import { root } from './config.js';
import { fresh } from './fresh.js';
import { createAssistant } from './assistant.js';
import { createMailer } from './mailer.js';
import { guestbookRoutes } from './routes/guestbook.js';
import { contactRoutes } from './routes/contact.js';
import { assistantRoutes } from './routes/assistant.js';
import { adminRoutes } from './routes/admin.js';

const publicDir = path.join(root, 'public');

export function createApp({ config, db, assistant, mailer = createMailer(config.mail), log = console }) {
  // The assistant follows content.json, so an edit there needs no restart.
  const answers = assistant ? () => assistant : fresh(path.join(publicDir, 'data', 'content.json'), (json) => createAssistant({ content: JSON.parse(json), config: config.ai }), log);
  answers();                                               // a broken content file should stop the server, not the first visitor
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', config.trustProxy);
  const https = config.siteUrl.startsWith('https:');
  app.use(helmet({
    contentSecurityPolicy: { directives: { defaultSrc: ["'self'"], scriptSrc: ["'self'"], styleSrc: ["'self'", "'unsafe-inline'"], imgSrc: ["'self'", 'data:', 'blob:'], fontSrc: ["'self'"], connectSrc: ["'self'"], frameAncestors: ["'none'"], upgradeInsecureRequests: https ? [] : null } },
    strictTransportSecurity: https
  }));
  // Compress everything except the live answer stream, which must not be buffered.
  app.use(compression({ filter: (req, res) => !String(res.getHeader('content-type')).startsWith('text/event-stream') && compression.filter(req, res) }));

  const api = express.Router();
  const limit = (count, minutes, message, { onlyFailures = false, onlySuccesses = false } = {}) => rateLimit({ windowMs: minutes * 60000, limit: count, standardHeaders: 'draft-8', legacyHeaders: false, message: { error: message }, skipSuccessfulRequests: onlyFailures, skipFailedRequests: onlySuccesses });
  api.use((req, res, next) => {
    // Browsers send Origin with every cross-site write, so other sites can't post on a visitor's behalf.
    const origin = req.get('origin');
    if (!['GET', 'HEAD'].includes(req.method) && origin && (!URL.canParse(origin) || new URL(origin).host !== req.host)) return res.status(403).json({ error: 'This request came from another site.' });
    next();
  });
  api.use(express.json({ limit: '32kb' }));
  api.get('/health', (req, res) => res.json({ ok: true, assistant: answers().live ? 'ai' : 'index', email: Boolean(mailer) }));
  api.use('/guestbook', guestbookRoutes({ db, limit, reviewAll: config.reviewAllNotes }));
  api.use('/contact', contactRoutes({ db, limit, mailer, log }));
  api.use('/assistant', assistantRoutes({ db, limit, answers, dailyLimit: config.ai.dailyLimit, log }));
  api.use('/admin', adminRoutes({ db, limit, password: config.adminPassword, production: https }));
  api.use((req, res) => res.status(404).json({ error: 'No such endpoint.' }));
  app.use('/api', api);

  // Link previews need absolute addresses, so fill those in when SITE_URL is set.
  const page = fresh(path.join(publicDir, 'index.html'), (html) => (!config.siteUrl ? html : html.replace('content="/assets/og.jpg', `content="${config.siteUrl}/assets/og.jpg`).replace('</title>', `</title>\n  <link rel="canonical" href="${config.siteUrl}/">\n  <meta property="og:url" content="${config.siteUrl}/">`)), log);
  app.get(['/', '/index.html'], (req, res) => res.set('cache-control', 'no-cache').type('html').send(page()));
  app.use(express.static(publicDir, {
    extensions: ['html'],
    setHeaders: (res, file) => res.set('cache-control', /[\\/](vendor|fonts|assets)[\\/]/.test(file) ? 'public, max-age=604800' : 'no-cache')
  }));
  app.use((req, res) => res.status(404).sendFile(path.join(publicDir, '404.html')));

  app.use((error, req, res, next) => {
    if (res.headersSent) return next(error);
    const status = error.status >= 400 && error.status < 500 ? error.status : 500;
    if (status === 500) log.error(error);
    const message = error.type === 'entity.parse.failed' ? 'That request was not valid JSON.' : error.type === 'entity.too.large' ? 'That message is too long.' : status === 500 ? 'Something went wrong on the server. Try again in a moment.' : error.message;
    res.status(status).json({ error: message, field: error.field });
  });
  return app;
}
