// "Ask about my work": streams answers from the server, which only knows what this site says.
import { $ } from '../util.js';

const IDEAS = ['What has he built with AI?', 'Is he available for new work?', 'Which backend tools does he use?'];

export function initAssistant() {
  const panel = $('#ask-panel'), toggle = $('#ask-toggle'), log = $('#ask-log'), form = $('#ask-form'), input = $('#ask-input'), ideas = $('#ask-ideas');
  let history = [], controller = null;

  const bubble = (text, kind) => { const node = document.createElement('div'); node.className = kind; node.textContent = text; log.append(node); log.scrollTop = log.scrollHeight; return node; };
  bubble("I can answer questions about Shubham's projects, skills, and experience, using the information on this site.", 'them');
  ideas.innerHTML = ''; IDEAS.forEach((idea) => { const button = document.createElement('button'); button.type = 'button'; button.textContent = idea; button.addEventListener('click', () => ask(idea)); ideas.append(button); });

  const setOpen = (open) => { panel.hidden = !open; toggle.setAttribute('aria-expanded', String(open)); (open ? input : toggle).focus(); };
  toggle.addEventListener('click', () => setOpen(true));
  $('#ask-close').addEventListener('click', () => setOpen(false));
  panel.addEventListener('keydown', (event) => { if (event.key === 'Escape') setOpen(false); });

  async function ask(question) {
    if (controller || !question) return;
    ideas.hidden = true; input.value = '';
    bubble(question, 'you');
    const reply = bubble('', 'them is-waiting');
    controller = new AbortController();
    let text = '';
    try {
      const response = await fetch('/api/assistant', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ messages: [...history, { role: 'user', content: question }] }), signal: controller.signal });
      const type = response.headers.get('content-type') || '';
      if (!type.includes('text/event-stream')) {
        const data = type.includes('json') ? await response.json() : null;
        throw new Error(data?.error || 'The assistant needs the portfolio server to be running. The contact form is the best way to reach Shubham.');
      }
      const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
      let buffer = '';
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += value;
        const events = buffer.split('\n\n'); buffer = events.pop();
        for (const event of events) {
          const line = event.split('\n').find((item) => item.startsWith('data: '));
          if (!line) continue;
          const data = JSON.parse(line.slice(6));
          if (data.error) throw new Error(data.error);
          if (data.text) { text += data.text; reply.classList.remove('is-waiting'); reply.textContent = text; log.scrollTop = log.scrollHeight; }
        }
      }
      if (!text) throw new Error('No answer came back. Try asking another way.');
      history = [...history, { role: 'user', content: question }, { role: 'assistant', content: text }].slice(-10);
    } catch (error) {
      reply.classList.remove('is-waiting');
      reply.textContent = error instanceof TypeError ? 'Could not reach the server. Check your connection and ask again.' : error.message;
    } finally { controller = null; }
  }
  form.addEventListener('submit', (event) => { event.preventDefault(); ask(input.value.trim()); });
}
