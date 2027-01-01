import { $, $$, api, escapeHTML as e, toast } from '../util.js';

/** Shows one clear error next to the form and marks the field it belongs to. */
function report(form, error) {
  const box = $('.form-error', form);
  $$('[aria-invalid]', form).forEach((field) => field.removeAttribute('aria-invalid'));
  box.hidden = !error;
  if (!error) return;
  box.textContent = error.message;
  const field = error.field && form.elements[error.field];
  if (field) { field.setAttribute('aria-invalid', 'true'); field.focus(); }
}
const required = (form, rules) => { for (const [name, message] of rules) if (!form.elements[name].value.trim()) return { field: name, message }; return null; };

async function submit(form, busyLabel, send) {
  const button = $('[type="submit"]', form), label = button.textContent;
  report(form, null); button.disabled = true; button.textContent = busyLabel;
  try { return await send(Object.fromEntries(new FormData(form))); } catch (error) { report(form, error); return null; } finally { button.disabled = false; button.textContent = label; }
}

export async function initGuestbook(content) {
  const form = $('#guestbook-form'), wall = $('#wall'), count = $('#wall-count');
  const pinned = content.pinnedNotes.map((note) => ({ ...note, pinned: true }));
  let notes = [];
  const when = (note) => (note.pinned ? 'host' : new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(note.createdAt)));
  const draw = (fresh) => {
    const all = [...notes, ...pinned];
    wall.innerHTML = all.map((note) => `<li class="guest-note${note.id && note.id === fresh ? ' is-new' : ''}"><p>${e(note.message)}</p><footer><strong>${e(note.name)}</strong>, ${e(when(note))}</footer></li>`).join('');
    count.textContent = `${all.length} ${all.length === 1 ? 'note' : 'notes'}`;
  };
  draw();
  api('/guestbook').then((data) => { notes = data.notes; draw(); }).catch(() => {});

  $('#guest-message').addEventListener('input', (event) => { $('#guest-count').textContent = `${180 - event.target.value.length} left`; });
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const missing = required(form, [['name', 'Please enter your name.'], ['message', 'Please write a note first.']]);
    if (missing) { report(form, missing); return; }
    const data = await submit(form, 'Posting', (body) => api('/guestbook', { method: 'POST', body: JSON.stringify(body) }));
    if (!data) return;
    form.reset(); $('#guest-count').textContent = '180 left';
    if (data.note) { notes = [data.note, ...notes]; draw(data.note.id); toast('Your note has been added. Thank you.'); } else toast('Thank you. Your note will appear once it has been reviewed.');
  });
}

export function initContact(content) {
  const form = $('#contact-form'), kind = $('#contact-kind'), callField = $('#call-field');
  let done = null;
  /** Puts the empty form back after a message has gone. */
  const again = () => { if (!done) return; done.replaceWith(form); done = null; form.reset(); kind.dispatchEvent(new Event('change')); };
  const sync = () => { callField.hidden = kind.value !== 'call'; };
  kind.addEventListener('change', sync); sync();
  document.addEventListener('click', (event) => { if (event.target.closest('[data-book-call]')) { again(); kind.value = 'call'; kind.dispatchEvent(new Event('change')); } });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    let problem = required(form, [['name', 'Please enter your name.'], ['email', 'Please enter your email so I can reply.'], ['message', 'Please write a short message.']]);
    if (!problem && !$('#contact-email').checkValidity()) problem = { field: 'email', message: 'That email address looks incomplete. Please check it.' };
    if (problem) { report(form, problem); return; }
    const name = form.elements.name.value.trim().split(/\s+/)[0], email = form.elements.email.value.trim();
    const data = await submit(form, 'Sending', (body) => api('/contact', { method: 'POST', body: JSON.stringify(body) }));
    if (!data) return;
    done = document.createElement('div');
    done.className = 'sent'; done.tabIndex = -1;
    done.innerHTML = `<h3>Message sent.</h3><p>Thank you, ${e(name)}. I will reply to ${e(email)}.</p><button class="button" type="button">Write another message</button>`;
    $('button', done).addEventListener('click', () => { again(); form.elements.name.focus(); });
    form.replaceWith(done); done.focus();
  });

  document.addEventListener('click', async (event) => {
    if (!event.target.closest('#copy-email')) return;
    try { await navigator.clipboard.writeText(content.profile.email); toast('Email address copied'); } catch { toast(content.profile.email); }
  });
}
