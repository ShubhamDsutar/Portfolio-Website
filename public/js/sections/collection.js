// The Work tab: every project at once, two to a row, each with its title above the card and its details below.
import { $, escapeHTML as e } from '../util.js';
import { watchPreviews } from '../effects/motion.js';
import { preview, toneOf } from './art.js';
import { projectLinks, stackList } from './render.js';

const card = (project) => `<article class="feature ${toneOf(project)}">
  <h3><button type="button" data-project="${e(project.id)}">${e(project.title)}</button></h3>
  <div class="feature-card">${preview(project)}</div>
  <div class="feature-copy">
    <p class="feature-type">${e(project.type)}${project.sample ? '<span class="sample">Sample</span>' : ''}</p>
    <p class="feature-lede">${e(project.description)}</p>
    ${stackList(project)}${projectLinks(project)}
    <span class="more feature-go" aria-hidden="true">View project<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span>
  </div>
</article>`;

export function initCollection({ projects }) {
  const host = $('#features');
  host.innerHTML = projects.map(card).join('');
  watchPreviews(host);
}
