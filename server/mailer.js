import nodemailer from 'nodemailer';

export const KINDS = { project: 'A product or project', call: 'A 30-minute call', role: 'A full-time role', speaking: 'Speaking or writing', hello: 'Just saying hello' };

export function createMailer({ host, port, user, pass, from, to }) {
  if (!host || !to) return null;
  const transport = nodemailer.createTransport({ host, port, secure: port === 465, auth: user ? { user, pass } : undefined, connectionTimeout: 10000, socketTimeout: 15000 });
  return (message) => transport.sendMail({
    from: from || user, to, replyTo: { name: message.name, address: message.email },
    subject: `${KINDS[message.kind]}: ${message.name}`,
    text: [message.message, '', `From: ${message.name} <${message.email}>`, ...(message.preferredTime ? [`Suggested time: ${message.preferredTime}`] : []), '', 'Sent from your portfolio. Reply to this email to answer them.'].join('\n')
  });
}
