// Selected work on the landing page. It holds still while you scroll through the projects one by one: its
// picture on the left, everything about it on the right, and the lines between them mark how far
// along you are. On screens too short to hold it, it becomes an ordinary section.
import { $, $$, escapeHTML as e, reducedMotion } from '../util.js';
import { watchPreviews } from '../effects/motion.js';
import { preview, toneOf } from './art.js';
import { categories, filters, projectLinks, stackList } from './render.js';

const ALL = 'All work';
const PER_PROJECT = 300;                      // px of page scroll for each project
const HEADER = 68;                            // px the fixed header covers
const BREATH = 20;                            // px the content needs to spare before the section may hold still
const LINES = 5, MIDDLE = 2;                  // lines drawn for each project, and which of them is its own
const SETTLE = 9, TRACK = 16;                 // how quickly the cards, and the lines, catch up
const LEAVE = 0.14, ARRIVE = 0.26;            // seconds, when the filter changes

const REST = 420, BURST = 150, LONGEST = 1100; // ms: least time between moves, a gap that ends a burst, longest burst
const SWIPE = 36;                             // px a finger travels before it counts
const GLIDE = 900;                            // ms a page may keep moving after a gesture
const NUDGE = 12;                             // px of trackpad travel before it counts

const clamp = (value, low, high) => Math.min(high, Math.max(low, value));

/** Critically damped, solved exactly: eases in and out, never overshoots, same at any frame rate. */
function glide(state, goal, rate, delta) {
  const gap = state.at - goal, pull = (state.speed + rate * gap) * delta, decay = Math.exp(-rate * delta);
  state.speed = (state.speed - rate * pull) * decay; state.at = goal + (gap + pull) * decay;
  if (Math.abs(state.at - goal) < 0.0006 && Math.abs(state.speed) < 0.005) { state.at = goal; state.speed = 0; return true; }
  return false;
}

export function initProjects({ projects }) {
  const track = $('#work-track'), pin = $('#work-pin'), info = $('#work-info'), ruler = $('#work-lines'), deck = $('#project-deck');
  deck.innerHTML = projects.map((project) => `<div class="project ${toneOf(project)}" data-project="${e(project.id)}">${preview(project)}</div>`).join('');
  info.innerHTML = projects.map((project) => `<article class="work-detail ${toneOf(project)}">
    <header><h3>${e(project.title)}</h3><span class="project-type">${e(project.type)}</span>${project.sample ? '<span class="sample">Sample</span>' : ''}</header>
    ${stackList(project)}<p>${e(project.description)}</p>
    <ul class="work-points">${project.features.slice(0, 4).map((point) => `<li>${e(point)}</li>`).join('')}</ul>${projectLinks(project)}
    <button class="more" type="button" data-project="${e(project.id)}" aria-label="Read the ${e(project.title)} case study">Read case study<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>
  </article>`).join('');
  const cards = $$('.project', deck), details = $$('.work-detail', info);

  let shown = projects.map((_, index) => index), next = null, lines = [];
  let wanted = 0, current = -1, presence = 1, pinned = false, height = 500, raf = 0, last = 0;
  const cardsAt = { at: 0, speed: 0 }, lineAt = { at: 0, speed: 0 };
  const lastPlace = () => shown.length - 1;
  let movedAt = 0, heardAt = 0, strength = 0, pushed = 0;   // the current burst of wheel events
  let heldAt = 0, heldUntil = 0;                            // where an arrival was stopped, and for how long that stands
  let side = 0, gestureAt = -GLIDE;                         // above (-1), inside or below (1) the section, and when the visitor last scrolled

  function draw() {
    deck.style.opacity = info.style.opacity = ruler.style.opacity = presence.toFixed(3);
    cards.forEach((card, index) => {
      const place = shown.indexOf(index), offset = place - cardsAt.at, seen = place >= 0 && offset > -1 && offset < 1;
      card.style.visibility = seen ? 'visible' : 'hidden';
      if (!seen) return;
      // The next card slides up over the current one, which sinks back beneath it.
      card.style.zIndex = place;
      card.style.transform = offset > 0 ? `translate3d(0, ${(offset * (height + 24)).toFixed(2)}px, 0)` : offset < 0 ? `scale(${(1 + offset * 0.07).toFixed(4)})` : 'none';
      card.style.opacity = offset < 0 ? clamp(1 + offset * 1.1, 0, 1).toFixed(3) : 1;
    });
    // Words can't overlap the way pictures can: one set is gone before the next arrives.
    details.forEach((detail, index) => {
      const place = shown.indexOf(index), offset = place - cardsAt.at, near = place < 0 ? 0 : clamp(1 - Math.abs(offset) * 2.2, 0, 1);
      detail.style.visibility = near ? 'visible' : 'hidden';
      detail.style.opacity = near.toFixed(3);
      detail.style.transform = near && near < 1 ? `translate3d(0, ${(offset * 44).toFixed(2)}px, 0)` : 'none';
    });
    lines.forEach((line, index) => {
      const away = (index - MIDDLE) / LINES - lineAt.at, near = Math.exp(-away * away * 9);
      line.style.setProperty('--near', near.toFixed(3));
    });
  }

  function frame(now) {
    raf = 0;
    const delta = last ? Math.min(0.064, (now - last) / 1000) : 1 / 60; last = now;
    if (next) { presence = Math.max(0, presence - delta / LEAVE); if (!presence) swap(); }
    else presence = Math.min(1, presence + delta / ARRIVE);
    const still = [glide(cardsAt, Math.round(wanted), SETTLE, delta), glide(lineAt, wanted, TRACK, delta)].every(Boolean);
    draw();
    if (!still || next || presence < 1) raf = requestAnimationFrame(frame); else last = 0;
  }
  function wake() {
    if (reducedMotion.matches) { if (next) swap(); presence = 1; cardsAt.at = lineAt.at = Math.round(wanted); cardsAt.speed = lineAt.speed = 0; draw(); return; }
    if (!raf) raf = requestAnimationFrame(frame);
  }

  function announce() {
    const place = Math.round(wanted), index = shown[place];
    if (index === current) return;
    current = index;
    for (const set of [cards, details]) set.forEach((item, i) => { item.inert = i !== index; item.classList.toggle('is-current', i === index); });
    ruler.className = `work-lines ${toneOf(projects[index])}`;
    ruler.setAttribute('aria-valuenow', place + 1); ruler.setAttribute('aria-valuemax', shown.length);
    ruler.setAttribute('aria-valuetext', projects[index].title);
    $('#project-status').textContent = `${projects[index].title}, project ${place + 1} of ${shown.length}`;
  }

  /** How far the page has scrolled since the section locked into place, in projects. */
  const travelled = () => (HEADER - track.getBoundingClientRect().top) / PER_PROJECT;
  function follow() {
    if (!pinned || next || !track.offsetHeight) return;
    let far = travelled();
    // Scrolling in from above or below stops at the nearest end, or a hard flick would carry straight past the first few.
    const now = performance.now(), from = side; side = far < -0.05 ? -1 : far > lastPlace() + 0.4 ? 1 : 0;
    const arriving = from && side !== from && now - gestureAt < GLIDE;
    // A smooth scroll already under way can keep pushing after that, so it is held until it runs out.
    if (arriving || (now < heldUntil && Math.abs(far - heldAt) > 0.02)) {
      const place = arriving ? (from < 0 ? 0 : lastPlace()) : heldAt;
      heldAt = place; heldUntil = now + 220;
      scrollTo({ top: scrollY + (place - far) * PER_PROJECT, behavior: 'instant' });
      movedAt = heardAt = now; strength = Infinity; far = place; side = 0;
    }
    track.classList.toggle('is-holding', far > -0.3 && far < lastPlace() + 0.6);
    wanted = clamp(far, 0, lastPlace());
    announce(); wake();
  }
  /** Brings a project in. While pinned the page moves with it, unseen, so the two always agree. */
  function go(place) {
    place = clamp(place, 0, lastPlace());
    if (next) return;
    if (pinned) { side = heldUntil = 0; scrollTo({ top: scrollY + (place - travelled()) * PER_PROJECT, behavior: 'instant' }); return; }
    wanted = place; announce(); wake();
  }

  function layout() {
    if (!cards[0].offsetHeight) return;                    // another space is showing
    height = cards[0].offsetHeight;
    pinned = $('.work-inner', pin).offsetHeight + BREATH <= document.documentElement.clientHeight - HEADER;
    track.classList.toggle('is-pinned', pinned);
    // A little extra at the end, so the last project gets its moment too.
    track.style.setProperty('--run', `${(lastPlace() + (lastPlace() ? 0.4 : 0)) * PER_PROJECT}px`);
    ruler.style.setProperty('--count', shown.length);
  }
  function rule() {
    ruler.innerHTML = Array.from({ length: shown.length * LINES }, (_, index) => `<i${index % LINES === MIDDLE ? ' class="is-project"' : ''} style="--at:${(index + 0.5) / (shown.length * LINES)}"></i>`).join('');
    lines = $$('i', ruler);
  }
  /** Runs while everything is faded out: the new set starts from its first project. */
  function swap() {
    const inside = pinned && travelled() > 0;
    shown = next; next = null; current = -1; wanted = 0;
    if (inside) scrollTo({ top: scrollY - travelled() * PER_PROJECT, behavior: 'instant' });
    Object.assign(cardsAt, { at: 0, speed: 0 }); Object.assign(lineAt, { at: 0, speed: 0 });
    rule(); layout(); announce();
  }

  // One gesture, one project. A flick of a wheel or trackpad arrives as a burst of events, so after
  // a move the rest of the burst is ignored. At either end the page scrolls as usual.
  const holding = () => pinned && !next && !track.closest('[hidden]') && !document.querySelector('dialog[open]') && travelled() > -0.05 && travelled() < lastPlace() + 0.05;
  addEventListener('wheel', (event) => {
    if (event.deltaY && !event.ctrlKey) gestureAt = performance.now();
    if (event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY) || !holding() || event.target.closest('.ask-panel, .menu')) return;
    const now = performance.now(), size = Math.abs(event.deltaY) * (event.deltaMode === 1 ? 30 : 1), way = Math.sign(event.deltaY);
    const sameBurst = now - heardAt < BURST && size <= strength * 1.3;
    if (now - heardAt > BURST) pushed = 0;
    heardAt = now; strength = size;
    if (now - movedAt < REST || (sameBurst && now - movedAt < LONGEST)) { event.preventDefault(); pushed = 0; return; }
    const to = Math.round(wanted) + way;
    if (to < 0 || to > lastPlace()) return;
    event.preventDefault();
    pushed += size * way;
    if (Math.abs(pushed) < NUDGE) return;                  // a resting finger isn't a gesture
    pushed = 0; movedAt = now; go(to);
  }, { passive: false });
  for (const type of ['touchmove', 'touchend']) addEventListener(type, () => { gestureAt = performance.now(); }, { passive: true });
  // The same for a finger: one swipe up or down, one project, however hard the flick.
  let touch = null;
  pin.addEventListener('touchstart', (event) => { touch = event.touches.length === 1 && holding() ? { x: event.touches[0].clientX, y: event.touches[0].clientY, ours: null, done: false } : null; }, { passive: true });
  pin.addEventListener('touchmove', (event) => {
    if (!touch) return;
    const down = touch.y - event.touches[0].clientY, across = touch.x - event.touches[0].clientX, to = Math.round(wanted) + Math.sign(down);
    // The first real movement decides whether this swipe is ours or the page's.
    if (touch.ours === null && Math.hypot(down, across) > 4) touch.ours = Math.abs(down) > Math.abs(across) && to >= 0 && to <= lastPlace();
    if (!touch.ours) return;
    if (event.cancelable) event.preventDefault();
    if (!touch.done && Math.abs(down) > SWIPE) { touch.done = true; go(to); }
  }, { passive: false });
  addEventListener('keydown', (event) => {
    if (['PageDown', 'PageUp', ' '].includes(event.key) && !event.target.closest('a, button, input, textarea, select')) gestureAt = performance.now();
    const way = { PageDown: 1, ArrowDown: 1, ' ': event.shiftKey ? -1 : 1, PageUp: -1, ArrowUp: -1 }[event.key], to = Math.round(wanted) + way;
    if (!way || event.defaultPrevented || !holding() || event.target.closest('a, button, input, textarea, select, [role="slider"]') || to < 0 || to > lastPlace()) return;
    event.preventDefault(); go(to);
  });

  filters($('#project-filters'), [ALL, ...categories(projects)], (name) => {
    const set = projects.map((_, index) => index).filter((index) => name === ALL || projects[index].category === name);
    if (String(set) !== String(next ?? shown)) { next = set; wake(); }
  });
  ruler.addEventListener('keydown', (event) => {
    const by = { ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1 }[event.key], place = Math.round(wanted);
    const to = by ? place + by : event.key === 'Home' ? 0 : event.key === 'End' ? lastPlace() : null;
    if (to === null) return;
    event.preventDefault(); go(to);
  });
  ruler.addEventListener('click', (event) => {
    const box = ruler.getBoundingClientRect(), along = box.height > box.width ? (event.clientY - box.top) / box.height : (event.clientX - box.left) / box.width;
    go(Math.floor(along * shown.length));
  });
  // On a touch screen, a sideways swipe on the card works as well.
  let from = null, swiped = false;
  deck.addEventListener('pointerdown', (event) => { swiped = false; from = event.pointerType === 'mouse' ? null : { x: event.clientX, y: event.clientY }; });
  deck.addEventListener('pointerup', (event) => {
    if (!from) return;
    const across = event.clientX - from.x;
    swiped = Math.abs(across) > 44 && Math.abs(across) > Math.abs(event.clientY - from.y) * 1.4;
    from = null;
    if (swiped) go(Math.round(wanted) + (across < 0 ? 1 : -1));
  });
  deck.addEventListener('click', (event) => { if (swiped) { event.stopPropagation(); event.preventDefault(); } swiped = false; }, true);

  rule(); layout(); announce(); draw();
  addEventListener('scroll', follow, { passive: true });
  addEventListener('resize', () => { layout(); follow(); draw(); });
  const resized = new ResizeObserver(() => { layout(); follow(); draw(); });
  resized.observe(cards[0]); resized.observe($('.work-inner', pin));
  watchPreviews(deck);
}
