// The work section: a wheel of project names with the projects themselves riding its outer edge.
import { $, $$, escapeHTML as e } from '../util.js';
import { mountOptionWheel, onWheel } from '../effects/option-wheel.js';
import { watchPreviews } from '../effects/motion.js';
import { categories, filters, preview, projectLinks, stackList } from './render.js';

const GAP = 16;                               // px between one card and the next
const ALL = 'All work';

export function initProjects({ projects }) {
  const deck = $('#project-deck'), count = $('#project-count');
  deck.innerHTML = projects.map((project) => `<article class="project">${preview(project)}<div class="project-copy"><h3><button type="button" data-project="${e(project.id)}">${e(project.title)}</button></h3><span class="project-type">${e(project.type)}${project.sample ? '<span class="sample">Sample</span>' : ''}</span><p>${e(project.description)}</p>${stackList(project)}${projectLinks(project)}</div></article>`).join('');
  const cards = $$('.project', deck);
  let step = 500;

  /** Puts every card where its name is on the wheel, only further out. */
  function follow(offsetOf, presence) {
    cards.forEach((card, index) => {
      const offset = offsetOf(index), distance = Math.abs(offset ?? 9), opacity = Math.max(0, 1 - distance * 0.46) * presence;
      card.style.visibility = opacity < 0.01 ? 'hidden' : 'visible';
      if (opacity < 0.01) return;
      const { x, y, turn } = onWheel(offset, step);
      card.style.transform = distance < 0.0005 ? 'none' : `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotate(${turn.toFixed(3)}deg)`;
      card.style.opacity = opacity.toFixed(3);
    });
  }

  const wheel = mountOptionWheel($('#project-wheel'), {
    labels: projects.map((project) => project.title),
    onMove: follow,
    onSelect(index, place, total) {
      cards.forEach((card, i) => { card.inert = i !== index; card.classList.toggle('is-current', i === index); });
      count.textContent = `${place + 1} of ${total}`;
      $('#project-status').textContent = `${projects[index].title}, project ${place + 1} of ${total}`;
      $$('#project-steps button').forEach((button) => { button.disabled = total < 2; });
    }
  });
  new ResizeObserver(() => { step = cards[0].offsetHeight + GAP; wheel.redraw(); }).observe(cards[0]);
  watchPreviews(deck);

  filters($('#project-filters'), [ALL, ...categories(projects)], (name) => {
    wheel.show(projects.map((_, index) => index).filter((index) => name === ALL || projects[index].category === name));
  });
  $('#project-previous').addEventListener('click', () => wheel.turn(-1));
  $('#project-next').addEventListener('click', () => wheel.turn(1));

  // The edges of the neighbouring cards are buttons too: press above or below to bring one in.
  deck.addEventListener('click', (event) => {
    if (event.target.closest('.project')) return;
    const box = deck.getBoundingClientRect();
    wheel.turn(event.clientY < box.top + box.height / 2 ? -1 : 1);
  });
  // On a touch screen, swipe the card sideways. Up and down still scrolls the page.
  let from = null, swiped = false;
  deck.addEventListener('pointerdown', (event) => { swiped = false; from = event.pointerType === 'mouse' ? null : { x: event.clientX, y: event.clientY }; });
  deck.addEventListener('pointerup', (event) => {
    if (!from) return;
    const across = event.clientX - from.x;
    swiped = Math.abs(across) > 44 && Math.abs(across) > Math.abs(event.clientY - from.y) * 1.4;
    from = null;
    if (swiped) wheel.turn(across < 0 ? 1 : -1);
  });
  deck.addEventListener('click', (event) => { if (swiped) { event.stopPropagation(); event.preventDefault(); } swiped = false; }, true);
}
