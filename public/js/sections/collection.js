// The Work tab: every project at once in a zigzag, left then right, each starting halfway down the one before.
import { $, $$, escapeHTML as e, reducedMotion } from '../util.js';
import { watchPreviews } from '../effects/motion.js';
import { preview, toneOf } from './art.js';
import { categories, filters, projectLinks, stackList } from './render.js';

const ALL = 'All work';

// Every card is two rows tall and starts one row after the last, on the other side.
const card = (project, index) => `<article class="feature ${toneOf(project)}" style="--row:${index + 1};--side:${index % 2 + 1}">
  <div class="feature-card">${preview(project)}</div>
  <div class="feature-copy">
    <p class="feature-type">${e(project.type)}${project.sample ? '<span class="sample">Sample</span>' : ''}</p>
    <h3><button type="button" data-project="${e(project.id)}">${e(project.title)}</button></h3>
    <p class="feature-lede">${e(project.description)}</p>
    ${stackList(project)}${projectLinks(project)}
    <span class="more feature-go" aria-hidden="true">View project<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span>
  </div>
</article>
<i class="feature-node ${toneOf(project)}" style="--row:${index + 1};--side:${index % 2 + 1}" aria-hidden="true"></i>`;

export function initCollection({ projects }) {
  const host = $('#features'), end = $('#features-end');
  let stopWatching = () => {};

  function draw(kind) {
    const shown = projects.filter((project) => kind === ALL || project.category === kind);
    stopWatching();
    $$('.feature, .feature-node', host).forEach((node) => node.remove());
    end.insertAdjacentHTML('beforebegin', shown.map(card).join(''));
    // The corner left open at the foot: under the last card but one.
    end.style.cssText = `--row:${shown.length + 1};--side:${shown.length % 2 + 1}`;
    stopWatching = watchPreviews(host);
    return shown.length;
  }
  filters($('#work-filters'), [ALL, ...categories(projects)], (kind) => {
    const count = draw(kind);
    $('#work-status').textContent = `${count} project${count === 1 ? '' : 's'} shown`;
    if (!reducedMotion.matches) $$('.feature, .feature-node', host).forEach((node) => node.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320, easing: 'ease-out' }));
  });
  draw(ALL);
}
