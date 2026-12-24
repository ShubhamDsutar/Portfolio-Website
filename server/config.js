import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export function loadConfig(env = process.env) {
  const file = path.join(root, '.env');
  if (env === process.env && existsSync(file)) process.loadEnvFile(file);
  const text = (name) => (env[name] || '').trim();
  const number = (name, fallback) => { const value = Number(text(name)); return text(name) && Number.isFinite(value) ? value : fallback; };
  return {
    port: number('PORT', 4173),
    siteUrl: text('SITE_URL').replace(/\/$/, ''),
    trustProxy: number('TRUST_PROXY', 0),
    production: env.NODE_ENV === 'production',
    storage: text('STORAGE_DIR') || path.join(root, 'storage'),
    adminPassword: text('ADMIN_PASSWORD'),
    ai: { key: text('ANTHROPIC_API_KEY'), model: text('AI_MODEL') || 'claude-haiku-5-5', dailyLimit: number('AI_DAILY_LIMIT', 200) },
    mail: { host: text('SMTP_HOST'), port: number('SMTP_PORT', 587), user: text('SMTP_USER'), pass: env.SMTP_PASS || '', from: text('MAIL_FROM'), to: text('MAIL_TO') },
    reviewAllNotes: text('GUESTBOOK_REVIEW_ALL').toLowerCase() === 'true'
  };
}
