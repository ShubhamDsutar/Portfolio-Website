// The site's spaces. One page, but only one space shows at a time: Home, Work, About and so on, all
// between the same header and footer. The address after # picks the space, so links, bookmarks,
// back and forward all work. Without JavaScript the page is simply one long page.
import { $, $$, reducedMotion } from './util.js';

const HOME = 'home';
const sections = $$('main > [data-space]');
const places = new Map();                     // how far down each space was left
let current = '', followed = false;

const spaceOf = (id) => document.getElementById(id)?.closest('main > [data-space]')?.dataset.space;
/** The part of the address that names a place on the page. Open projects and articles sit on top of one. */
function requested() {
  let hash = location.hash.slice(1);
  try { hash = decodeURIComponent(hash); } catch { return HOME; }
  if (hash.startsWith('case/')) return 'work';
  if (hash.startsWith('note/')) return 'writing';
  return spaceOf(hash) ? hash : HOME;
}
/** The address to go back to when a project or article closes. */
export const spaceAddress = () => (current === HOME ? location.pathname + location.search : `#${current}`);

export function spaceTitle() {
  const name = $(`main > [data-space="${current}"]`)?.dataset.title;
  return name ? `${name}, Shubham Sutar` : 'Shubham Sutar, AI Full-Stack Engineer';
}

function mark(id) {
  $$('[data-nav]').forEach((link) => {
    const on = (link.dataset.nav === id || (link.dataset.nav === current && !$(`.nav [data-nav="${id}"]`))) && !link.matches('.nav-book');
    link.classList.toggle('is-active', on);
    if (on) link.setAttribute('aria-current', 'page'); else link.removeAttribute('aria-current');
  });
  $('#more-toggle').classList.toggle('is-active', Boolean($(`#more-menu [data-nav="${id}"]`)));
}

function swap(space) {
  current = space;
  document.documentElement.dataset.at = space;
  sections.forEach((section) => { section.hidden = section.dataset.space !== space; });
  document.title = spaceTitle();
}

async function arrive(first = false) {
  const id = requested(), space = spaceOf(id), clicked = followed; followed = false;
  const lead = $(`main > [data-space="${space}"]`), part = lead.id === id ? null : document.getElementById(id);
  if (space === current) { mark(id); if (clicked || part) (part ?? lead).scrollIntoView(); return; }

  const quiet = first || reducedMotion.matches;
  if (!first) places.set(current, scrollY);
  const leaving = sections.filter((section) => !section.hidden);
  if (!quiet) await Promise.all(leaving.map((section) => section.animate([{ opacity: 1 }, { opacity: 0, scale: 0.985 }], { duration: 130, easing: 'ease-in', fill: 'forwards' }).finished)).catch(() => {});
  if (requested() !== id) { leaving.forEach((section) => section.getAnimations().forEach((animation) => animation.cancel())); arrive(); return; }
  swap(space); mark(id);
  leaving.forEach((section) => section.getAnimations().forEach((animation) => animation.cancel()));
  // A link starts at the top of the space. Back and forward return to where you were.
  if (part) part.scrollIntoView({ behavior: 'instant' }); else scrollTo({ top: clicked || first ? 0 : places.get(space) ?? 0, behavior: 'instant' });
  if (first) return;
  if (!quiet) sections.filter((section) => !section.hidden).forEach((section) => section.animate([{ opacity: 0, translate: '0 22px' }, { opacity: 1, translate: '0 0' }], { duration: 420, easing: 'cubic-bezier(.22, .7, .2, 1)' }));
  // Tell screen readers, and the next Tab press, where they now are.
  const heading = $('h1, h2, h3', part ?? lead); heading.tabIndex = -1; heading.focus({ preventScroll: true });
}

/** Goes to a section by its id, from anywhere. */
export function goTo(id) {
  followed = true;
  if (location.hash === `#${id}`) arrive(); else location.hash = id;
}

export function initSpaces() {
  // Each space stands alone, so the heading it opens with is the page's main heading.
  new Set(sections.map((section) => section.dataset.space)).forEach((space) => {
    const heading = $(`main > [data-space="${space}"] :is(h1, h2)`);
    if (heading.matches('h2')) { heading.setAttribute('role', 'heading'); heading.setAttribute('aria-level', '1'); }
  });
  history.scrollRestoration = 'manual';
  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (link.matches('.to-top')) { event.preventDefault(); scrollTo({ top: 0 }); return; }
    if (link.matches('.skip-link')) return;
    event.preventDefault(); goTo(link.hash.slice(1));
  });
  addEventListener('hashchange', () => arrive());
  arrive(true);
}
