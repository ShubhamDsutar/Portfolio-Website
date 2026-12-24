export const $ = (selector, root = document) => root.querySelector(selector);
export const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
export const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

export function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
}

/** Only http(s) links from the content file or API ever reach an href. */
export function safeUrl(value) {
  try { const url = new URL(value); return ['http:', 'https:'].includes(url.protocol) ? url.href : ''; } catch { return ''; }
}

export function toast(message) {
  const node = document.createElement('div');
  node.className = 'toast';
  node.textContent = message;
  $('#toasts').append(node);
  // Each toast owns its timers, so several in a row all clear themselves.
  setTimeout(() => { node.classList.add('is-leaving'); setTimeout(() => node.remove(), 320); }, 3600);
}

export async function api(path, options = {}) {
  let response;
  try {
    response = await fetch(`/api${path}`, { ...options, headers: options.body ? { 'content-type': 'application/json' } : undefined });
  } catch { throw Object.assign(new Error('Could not reach the server. Check your connection and try again.'), { offline: true }); }
  const isJson = response.headers.get('content-type')?.includes('application/json');
  const data = isJson ? await response.json() : null;
  if (!isJson) throw Object.assign(new Error('This feature needs the portfolio server to be running.'), { offline: true });
  if (!response.ok) throw Object.assign(new Error(data?.error || 'Something went wrong. Try again in a moment.'), { field: data?.field, status: response.status });
  return data;
}
