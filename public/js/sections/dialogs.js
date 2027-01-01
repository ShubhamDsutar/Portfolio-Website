// Case studies, notes, and site search, all built on the native <dialog>.
import { $, $$, escapeHTML as e } from '../util.js';
import { preview } from './art.js';
import { stackList, projectLinks, niceDate } from './render.js';
import { growFrom, watchPreviews } from '../effects/motion.js';
import { goTo, spaceAddress, spaceTitle } from '../spaces.js';

function openDialog(dialog) {
  if (!dialog.open) dialog.showModal();
  document.documentElement.style.overflow = 'hidden';
  document.dispatchEvent(new Event('dialogopen'));
}

export function initDialogs(content) {
  const reader = $('#reader'), body = $('#reader-body');

  function showProject(project) {
    body.innerHTML = `${preview(project)}<h2 id="reader-title">${e(project.title)}</h2>${project.sample ? '<p class="sample-note">This is a sample case study. It shows the format and will be replaced with finished work.</p>' : ''}<p class="lede">${e(project.description)}</p>${stackList(project)}
      <h3>The problem</h3><p>${e(project.problem)}</p><h3>The approach</h3><p>${e(project.approach)}</p>
      <h3>What it does</h3><ul class="features">${project.features.map((item) => `<li>${e(item)}</li>`).join('')}</ul>
      <h3>The outcome</h3><p>${e(project.result)}</p>${projectLinks(project)}`;
    present(project.title, `case/${project.id}`);
  }
  function showArticle(article) {
    body.innerHTML = `<h2 id="reader-title">${e(article.title)}</h2><p class="quiet" style="margin-top:16px">${e(niceDate(article.date))}, ${e(article.read.toLowerCase())}</p><div class="article">${article.body.map((text) => `<p>${e(text)}</p>`).join('')}</div>`;
    present(article.title, `note/${article.id}`);
  }
  let shrink = null, stopWatching = () => {};
  function present(title, hash) {
    openDialog(reader); reader.scrollTop = 0;
    stopWatching(); stopWatching = watchPreviews(body);
    document.title = `${title}, Shubham Sutar`;
    history.replaceState(null, '', `#${hash}`);          // a link anyone can share
  }
  /** Plays the shrink first when there is one, then really closes. */
  async function closeReader() {
    const play = shrink; shrink = null;
    if (play) { reader.classList.add('is-closing'); await play().catch(() => {}); reader.classList.remove('is-closing'); }
    reader.close();
  }
  reader.addEventListener('cancel', (event) => { event.preventDefault(); closeReader(); });
  reader.addEventListener('close', () => {
    stopWatching();
    document.documentElement.style.overflow = ''; document.title = spaceTitle();
    history.replaceState(null, '', spaceAddress());
  });

  const open = (kind, id, origin) => {
    const item = (kind === 'case' ? content.projects : content.articles).find((entry) => entry.id === id);
    if (!item) return;
    (kind === 'case' ? showProject : showArticle)(item);
    shrink = growFrom(reader, origin);
  };
  document.addEventListener('click', (event) => {
    const trigger = event.target.closest('[data-project], [data-article]');
    if (trigger) open(trigger.dataset.project ? 'case' : 'note', trigger.dataset.project || trigger.dataset.article, trigger.closest('.project, .feature') || trigger);
    if (event.target.closest('[data-close]')) closeReader();
    if (event.target instanceof HTMLDialogElement) {      // a click on the backdrop
      const box = event.target.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) { if (event.target === reader) closeReader(); else event.target.close(); }
    }
  });
  const fromHash = () => { const match = location.hash.match(/^#(case|note)\/([\w-]+)$/); if (match) open(match[1], match[2]); };
  addEventListener('hashchange', fromHash); fromHash();
  initSearch(content, open);
}

function initSearch(content, open) {
  const dialog = $('#search'), input = $('#search-input'), results = $('#search-results'), hint = $('#search-hint');
  const sections = [['home', 'Home', 'Introduction'], ['about', 'About', 'Story and working style'], ['toolbox', 'Capabilities', 'What I do, and the skills behind it'], ['work', 'Selected work', 'Projects and case studies'], ['experience', 'Experience', 'Roles so far'], ['process', 'Approach', 'Stages of an engagement'], ['writing', 'Writing', 'Articles on product and engineering'], ['uses', 'Workstation', 'Hardware and software'], ['guestbook', 'Guestbook', 'Leave a note'], ['contact', 'Contact', 'Send a message or book a call']];
  const index = [
    ...sections.map(([id, title, summary]) => ({ kind: 'section', id, title, summary, type: 'Section' })),
    ...content.projects.map((p) => ({ kind: 'case', id: p.id, title: p.title, summary: p.description, type: 'Project', extra: p.stack.join(' ') + p.category })),
    ...content.articles.map((a) => ({ kind: 'note', id: a.id, title: a.title, summary: a.excerpt, type: 'Article', extra: a.tags.join(' ') })),
    ...content.skills.map((s) => ({ kind: 'section', id: 'toolbox', title: s.name, summary: s.category, type: 'Skill' })),
    ...content.tools.map((t) => ({ kind: 'section', id: 'uses', title: t.name, summary: t.description, type: 'Tool' })),
    ...content.experiences.map((x) => ({ kind: 'section', id: 'experience', title: x.role, summary: x.summary, type: 'Experience', extra: x.tags.join(' ') }))
  ];
  let matches = [], selected = 0;

  function select(next) {
    selected = matches.length ? (next + matches.length) % matches.length : 0;
    $$('button', results).forEach((button, i) => { button.setAttribute('aria-selected', String(i === selected)); if (i === selected) button.scrollIntoView({ block: 'nearest' }); });
    if (matches.length) input.setAttribute('aria-activedescendant', `result-${selected}`); else input.removeAttribute('aria-activedescendant');
  }
  function draw() {
    const words = input.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const score = (entry) => {
      const title = entry.title.toLowerCase(), all = `${title} ${entry.summary} ${entry.type} ${entry.extra || ''}`.toLowerCase();
      if (!words.every((word) => all.includes(word))) return 0;
      return words.reduce((sum, word) => sum + (title.startsWith(word) ? 6 : title.includes(word) ? 4 : 1), 0);
    };
    matches = words.length ? index.map((entry) => [score(entry), entry]).filter(([s]) => s).sort((a, b) => b[0] - a[0]).slice(0, 8).map(([, entry]) => entry) : [];
    results.innerHTML = matches.map((entry, i) => `<button type="button" role="option" tabindex="-1" id="result-${i}" data-result="${i}"><strong>${e(entry.title)}</strong><span>${e(entry.type)}</span><small>${e(entry.summary)}</small></button>`).join('');
    input.setAttribute('aria-expanded', String(matches.length > 0));
    hint.hidden = matches.length > 0;
    hint.textContent = words.length ? 'No results. Try a shorter term.' : 'For example, “React”, “AI”, or “experience”.';
    select(0);
  }
  function go(entry) {
    if (!entry) return;
    dialog.close();
    if (entry.kind === 'section') goTo(entry.id); else open(entry.kind, entry.id);
  }
  function show() { input.value = ''; draw(); openDialog(dialog); input.focus(); }

  $('#search-toggle').addEventListener('click', show);
  addEventListener('keydown', (event) => {
    const typing = event.target.closest?.('input, textarea, select');
    if ((event.key.toLowerCase() === 'k' && (event.ctrlKey || event.metaKey)) || (event.key === '/' && !typing)) { if ($('#reader').open) return; event.preventDefault(); if (!dialog.open) show(); }
  });
  dialog.addEventListener('close', () => { document.documentElement.style.overflow = ''; });
  input.addEventListener('input', draw);
  input.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') { event.preventDefault(); select(selected + (event.key === 'ArrowDown' ? 1 : -1)); }
    if (event.key === 'Enter') { event.preventDefault(); go(matches[selected]); }
  });
  results.addEventListener('click', (event) => go(matches[event.target.closest('[data-result]')?.dataset.result]));
  results.addEventListener('pointermove', (event) => { const button = event.target.closest('[data-result]'); if (button && Number(button.dataset.result) !== selected) select(Number(button.dataset.result)); });
}
