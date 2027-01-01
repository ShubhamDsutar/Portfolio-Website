import { $ } from './util.js';
import { initSpaces } from './spaces.js';
import { renderAll, initDrivers } from './sections/render.js';
import { initHome } from './sections/home.js';
import { initProjects } from './sections/projects.js';
import { initCollection } from './sections/collection.js';
import { initDialogs } from './sections/dialogs.js';
import { initGuestbook, initContact } from './sections/forms.js';
import { initAssistant } from './sections/assistant.js';
import { initAbout } from './sections/about.js';
import { initClocks } from './sections/clocks.js';
import { initCursor } from './effects/cursor.js';
import { initMotion } from './effects/motion.js';
import { addGlide, initDropdowns } from './effects/dropdown.js';
import { initTilt } from './effects/tilt.js';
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
  const scenes = {
    'stage-keycaps': (host) => import('./scenes/keycaps.js').then((m) => m.mountKeycaps(host, drivers)),
    'stage-record': (host) => import('./scenes/record.js').then((m) => m.mountRecord(host)),
    'stage-home': (host) => import('./scenes/record.js').then((m) => m.mountRecord(host)),
    'stage-desk': (host) => import('./scenes/desk.js').then((m) => m.mountDesk(host))
  };
  const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    observer.unobserve(entry.target);
    scenes[entry.target.id](entry.target).catch((error) => console.warn('3D scene unavailable, keeping the still image.', error));
  }), { rootMargin: '500px' });
  Object.keys(scenes).forEach((id) => observer.observe(document.getElementById(id)));
}

/** The sea behind the landing screen, in the page's blues. A still stands in where WebGL is missing. */
function initSea() {
  const host = $('#hero-sea');
  const tilt = innerWidth < innerHeight ? 63 : 71;         // a tall screen looks further down, so the waves reach above the name
  import('./effects/gradient-waves.js')
    .then((m) => m.mountGradientWaves(host, { horizonColor: '#2290ff', waveColor: '#9fedff', tilt, fogDepth: 17, grain: 0.07 }))
    .catch((error) => { host.classList.remove('is-live'); $('canvas', host)?.remove(); console.warn('Sea unavailable, keeping the still image.', error); });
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
  // The Ask button would sit on top of the footer, so it steps aside here.
  new IntersectionObserver(([entry]) => $('#ask-toggle').classList.toggle('is-tucked', entry.isIntersecting), { rootMargin: '0px 0px -24px' }).observe(host.closest('.footer'));
}

initSpaces();
initHeader();
initCursor();
initSea();
$('#year').textContent = new Date().getFullYear();

const content = await fetch('data/content.json').then((response) => { if (!response.ok) throw new Error(`HTTP ${response.status}`); return response.json(); }).catch((error) => {
  // Most often a missing comma after an edit. Say so, instead of leaving an empty page.
  $('#toasts').innerHTML = '<div class="toast">This page could not load its content. Reload to try again.</div>';
  throw new Error(`data/content.json could not be read: ${error.message}`);
});
renderAll(content);
initHome(content);
initProjects(content);
initCollection(content);
initMotion();
initAbout(content);
initClocks();
initDialogs(content);
initGuestbook(content);
initContact(content);
initAssistant();
initDropdowns();
initSpecular();
initTilt();
initScenes(content);
initFooterName();
// Sections grew since the page first looked for its place, so line it up again.
if (/^#[\w-]+$/.test(location.hash) && scrollY) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
