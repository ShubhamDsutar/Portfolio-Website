import { $, $$ } from './util.js';
import { renderAll, initDrivers } from './sections/render.js';
import { initProjects } from './sections/projects.js';
import { initDialogs } from './sections/dialogs.js';
import { initGuestbook, initContact } from './sections/forms.js';
import { initAssistant } from './sections/assistant.js';
import { initClocks } from './sections/clocks.js';
import { initCursor } from './effects/cursor.js';
import { initMotion } from './effects/motion.js';
import { addGlide, initDropdowns } from './effects/dropdown.js';
import { initSpecular } from './effects/specular.js';

function initHeader() {
  const more = $('#more-toggle'), menu = $('#more-menu'), burger = $('#menu-toggle'), mobile = $('#mobile-menu');
  const isMoreOpen = () => menu.classList.contains('is-open'), glideTo = addGlide(menu);
  const setMore = (open) => { menu.classList.toggle('is-open', open); more.setAttribute('aria-expanded', String(open)); if (!open) glideTo(null); };
  const setMobile = (open) => { mobile.hidden = !open; burger.setAttribute('aria-expanded', String(open)); burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu'); };
  more.addEventListener('click', () => setMore(!isMoreOpen()));
  for (const type of ['pointerover', 'focusin']) menu.addEventListener(type, (event) => { const row = event.target.closest('.menu-row'); if (row) glideTo(row); });
  menu.addEventListener('pointerleave', () => glideTo(null));
  burger.addEventListener('click', () => setMobile(mobile.hidden));
  document.addEventListener('click', (event) => {
    if (!event.target.closest('.nav-more') || event.target.closest('.more-menu a')) setMore(false);
    if (event.target.closest('.mobile-menu a') || !event.target.closest('.mobile-menu, .site-header')) setMobile(false);
  });
  $('.nav-more').addEventListener('focusout', (event) => { if (!event.currentTarget.contains(event.relatedTarget)) setMore(false); });
  addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    if (isMoreOpen()) { setMore(false); more.focus(); }
    if (!mobile.hidden) { setMobile(false); burger.focus(); }
  });

  // Highlight whichever section crosses the upper third of the screen.
  const links = $$('[data-nav]');
  const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    const id = entry.target.id;
    links.forEach((link) => { const on = link.dataset.nav === id && !link.matches('.nav-book'); link.classList.toggle('is-active', on); if (on) link.setAttribute('aria-current', 'location'); else link.removeAttribute('aria-current'); });
    more.classList.toggle('is-active', ['experience', 'process', 'uses', 'guestbook'].includes(id));
  }), { rootMargin: '-33% 0px -66% 0px' });
  $$('main section[id]').forEach((section) => observer.observe(section));

  const header = $('#site-header');
  const mark = () => header.classList.toggle('is-scrolled', scrollY > 24);
  addEventListener('scroll', mark, { passive: true }); mark();
}

/** Three.js and each scene load only as they're about to be seen. Stills cover the wait. */
function initScenes(content) {
  const drivers = initDrivers(content);
  const probe = document.createElement('canvas').getContext('webgl2');
  if (!probe) return;                                     // the stills stay up instead
  probe.getExtension('WEBGL_lose_context')?.loseContext();
  // The hero lays itself tile by tile, so its finished still would spoil the entrance.
  const hero = $('#stage-mobius'); hero.classList.add('is-building');
  const scenes = {
    'stage-mobius': (host) => import('./scenes/mobius.js').then((m) => m.mountMobius(host)),
    'stage-keycaps': (host) => import('./scenes/keycaps.js').then((m) => m.mountKeycaps(host, drivers)),
    'stage-record': (host) => import('./scenes/record.js').then((m) => m.mountRecord(host)),
    'stage-desk': (host) => import('./scenes/desk.js').then((m) => m.mountDesk(host))
  };
  const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    observer.unobserve(entry.target);
    scenes[entry.target.id](entry.target).catch((error) => { entry.target.classList.remove('is-building'); console.warn('3D scene unavailable, keeping the still image.', error); });
  }), { rootMargin: '500px' });
  Object.keys(scenes).forEach((id) => observer.observe(document.getElementById(id)));
}

/** The name in the footer, open in a field of small shapes. Loads as the footer gets close. */
function initFooterName() {
  const host = $('#footer-name');
  const near = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    near.disconnect();
    import('./effects/shape-waves.js').then((m) => m.mountShapeWaves(host, { text: $('p', host).textContent })).catch((error) => { host.classList.remove('is-live'); console.warn('Footer animation unavailable, keeping the plain name.', error); });
  }, { rootMargin: '400px' });
  near.observe(host);
  // The Ask button would sit on top of the last letters, so it steps aside here.
  new IntersectionObserver(([entry]) => $('#ask-toggle').classList.toggle('is-tucked', entry.isIntersecting), { rootMargin: '0px 0px -24px' }).observe(host);
}

initHeader();
initCursor();
$('#year').textContent = new Date().getFullYear();

const content = await fetch('data/content.json').then((response) => { if (!response.ok) throw new Error(`content.json: ${response.status}`); return response.json(); });
renderAll(content);
initProjects(content);
initMotion();
initClocks();
initDialogs(content);
initGuestbook(content);
initContact(content);
initAssistant();
initDropdowns();
initSpecular();
initScenes(content);
initFooterName();
// Sections grew after the browser first tried the hash, so line it up again.
if (/^#[\w-]+$/.test(location.hash)) document.getElementById(location.hash.slice(1))?.scrollIntoView();
