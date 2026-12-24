export class InputError extends Error {
  constructor(message, field) { super(message); this.status = 400; this.field = field; }
}
/** Trims, drops control characters, and enforces a length. */
export function text(body, field, { max, label, required = true, multiline = false }) {
  const raw = body?.[field];
  if (raw !== undefined && raw !== null && typeof raw !== 'string') throw new InputError(`${label} should be text.`, field);
  let value = (raw || '').normalize('NFC').replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000b-\u001f\u007f\u200b\u202a-\u202e\u2066-\u2069]/g, '');
  value = (multiline ? value.replace(/\n{3,}/g, '\n\n') : value.replace(/\s+/g, ' ')).trim();
  if (required && !value) throw new InputError(`${label} can't be empty.`, field);
  if (value.length > max) throw new InputError(`${label} is too long. Keep it under ${max} characters.`, field);
  return value;
}
export function email(body, field) {
  const value = text(body, field, { max: 160, label: 'Your email' });
  if (!/^[^\s@<>",;:]+@[^\s@<>",;:]+\.[^\s@<>",;:.]{2,}$/.test(value)) throw new InputError('That email address looks incomplete. Check it and try again.', field);
  return value;
}
export function id(value) {
  const number = Number(value);
  if (!Number.isSafeInteger(number) || number < 1) throw new InputError('Unknown item.');
  return number;
}
