import { $, escapeHTML as e, toast } from './util.js';

const kinds = { project: 'a product or project', call: 'a 30-minute call', role: 'a full-time role', speaking: 'speaking or writing', hello: 'saying hello' };
const when = (value) => new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value));
async function call(path, method = 'GET', body) {
  const response = await fetch(`/api/admin${path}`, { method, headers: body ? { 'content-type': 'application/json' } : undefined, body: body ? JSON.stringify(body) : undefined });
  const data = await response.json();
  if (!response.ok) throw Object.assign(new Error(data.error), { status: response.status });
  return data;
}
function show(view) { for (const name of ['login', 'inbox', 'off']) document.getElementById(name).hidden = name !== view; }

async function load() {
  try {
    const { messages, notes } = await call('/inbox');
    const unread = messages.filter((m) => !m.isRead).length, waiting = notes.filter((n) => n.status === 'pending').length;
    $('#messages-title').textContent = unread ? `Messages, ${unread} unread` : 'Messages';
    $('#notes-title').textContent = waiting ? `Guestbook, ${waiting} waiting for you` : 'Guestbook';
    $('#messages').innerHTML = messages.map((m) => `<li class="${m.isRead ? '' : 'unread'}" data-type="messages" data-id="${m.id}"><div><p class="meta"><strong>${e(m.name)}</strong> about ${e(kinds[m.kind] || m.kind)}, ${e(when(m.createdAt))}</p>${m.preferredTime ? `<p class="meta">Suggested time: ${e(m.preferredTime)}</p>` : ''}<p>${e(m.message)}</p><p style="margin-top:10px"><a href="mailto:${encodeURIComponent(m.email)}">${e(m.email)}</a></p></div><div class="actions"><button data-act="${m.isRead ? 'unread' : 'read'}">Mark as ${m.isRead ? 'unread' : 'read'}</button><button class="danger" data-act="delete">Delete</button></div></li>`).join('') || '<li class="empty">No messages yet. They land here when someone uses the contact form.</li>';
    $('#notes').innerHTML = notes.map((n) => `<li class="${n.status === 'pending' ? 'unread' : ''}" data-type="notes" data-id="${n.id}"><div><p class="meta"><strong>${e(n.name)}</strong>, ${e(when(n.createdAt))}, ${{ approved: 'on the wall', pending: 'waiting for approval', hidden: 'hidden' }[n.status]}</p><p>${e(n.message)}</p></div><div class="actions">${n.status === 'approved' ? '<button data-act="hidden">Hide</button>' : '<button data-act="approved">Show on wall</button>'}<button class="danger" data-act="delete">Delete</button></div></li>`).join('') || '<li class="empty">No notes from visitors yet.</li>';
    show('inbox');
  } catch (error) {
    if (error.status === 503) { $('#off').textContent = error.message; show('off'); } else { show('login'); if (error.status !== 401) toast(error.message); }
  }
}
$('#login').addEventListener('submit', async (event) => {
  event.preventDefault(); const box = $('.form-error', event.currentTarget); box.hidden = true;
  try { await call('/login', 'POST', { password: $('#password').value }); $('#password').value = ''; await load(); } catch (error) { box.textContent = error.message; box.hidden = false; }
});
$('#refresh').addEventListener('click', load);
$('#logout').addEventListener('click', async () => { await call('/logout', 'POST').catch(() => {}); show('login'); });
$('#inbox').addEventListener('click', async (event) => {
  const button = event.target.closest('[data-act]'); if (!button) return;
  const { type, id } = button.closest('li').dataset, act = button.dataset.act;
  if (act === 'delete' && !confirm('Delete this for good?')) return;
  try {
    if (act === 'delete') await call(`/${type}/${id}`, 'DELETE');
    else await call(`/${type}/${id}`, 'PATCH', type === 'messages' ? { isRead: act === 'read' } : { status: act });
    await load();
  } catch (error) { toast(error.message); if (error.status === 401) show('login'); }
});
load();
