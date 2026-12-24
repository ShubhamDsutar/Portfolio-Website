const [major, minor] = process.versions.node.split('.').map(Number);
if (major < 22 || (major === 22 && minor < 13)) {
  console.error(`This server needs Node 22.13 or newer, and you have ${process.versions.node}. Install the current LTS from https://nodejs.org and try again.`);
  process.exit(1);
}
const path = await import('node:path');
const { loadConfig } = await import('./config.js');
const { openDatabase } = await import('./db.js');
const { createApp } = await import('./app.js');

const config = loadConfig();
const db = openDatabase(path.join(config.storage, 'portfolio.db'));
const server = createApp({ config, db }).listen(config.port, (error) => {
  if (error) {
    console.error(error.code === 'EADDRINUSE' ? `Port ${config.port} is already in use. Stop the other program, or set a different PORT in .env.` : error.message);
    process.exit(1);
  }
  const state = (on, yes, no) => (on ? yes : no);
  console.log(`\n  Portfolio   http://localhost:${config.port}`);
  console.log(`  Inbox       ${state(config.adminPassword.length >= 12, `http://localhost:${config.port}/admin`, 'off (set ADMIN_PASSWORD in .env, 12+ characters)')}`);
  console.log(`  Assistant   ${state(config.ai.key, `AI answers with ${config.ai.model}, up to ${config.ai.dailyLimit} a day`, 'answers from the site index (set ANTHROPIC_API_KEY for AI)')}`);
  console.log(`  Email       ${state(config.mail.host && config.mail.to, `contact messages go to ${config.mail.to}`, 'off, messages are kept in the inbox (set SMTP_HOST and MAIL_TO)')}\n`);
});
const stop = () => { server.close(() => { db.close(); process.exit(0); }); setTimeout(() => process.exit(0), 3000).unref(); };
process.on('SIGINT', stop); process.on('SIGTERM', stop);
