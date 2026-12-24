// A wheel of names. Whatever else belongs to each name can ride the same wheel through `onMove`.
//
// Ported to plain JavaScript from the "Option Wheel" component by React Bits
// (https://reactbits.dev), Copyright (c) 2026 David Haz, MIT + Commons Clause.
// The full licence is in vendor/react-bits-LICENSE.md. Keep both notices with this file.
//
// Different from the original: it moves on a spring, so it eases in as well as out; it can swap
// its set of names; and it only takes over scrolling when someone means to turn it.
import { reducedMotion } from '../util.js';

export const TILT = (7 * Math.PI) / 180;      // the angle between neighbours
const STIFFNESS = 10.5;                       // higher turns faster
const BLUR = 1.4, LOOP_FROM = 5;              // with fewer names than this it stops at the ends
const LEAVE = 0.16, ARRIVE = 0.34;            // seconds, when the set of names changes

const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
const mod = (value, n) => ((value % n) + n) % n;

/** Where something sits when it is `offset` places from the middle and neighbours are `step` px apart. */
export function onWheel(offset, step) {
  const radius = step / TILT, angle = clamp(offset * TILT, -Math.PI / 2, Math.PI / 2);
  return { x: -radius * (1 - Math.cos(angle)), y: radius * Math.sin(angle), turn: (angle * 180) / Math.PI };
}

/**
 * @param host    the element that holds the names
 * @param labels  every name, in order
 * @param onMove  called each frame with offsetOf(index) → places from the middle (null when not shown), and how present the set is, 0 to 1
 * @param onSelect called with (index, place, count) when another name takes the middle
 */
export function mountOptionWheel(host, { labels, onMove, onSelect }) {
  const names = labels.map((label, index) => {
    const node = document.createElement('div');
    node.id = `${host.id}-${index}`; node.className = 'wheel-name'; node.role = 'option'; node.textContent = label;
    host.append(node);
    return node;
  });
  let shown = labels.map((_, index) => index), next = null;
  let position = 0, speed = 0, target = 0, presence = 1, selected = -1;
  let raf = 0, last = 0, step = 60;

  const loops = () => shown.length >= LOOP_FROM;
  const placeOf = (value) => mod(Math.round(value), shown.length);
  function offsetOf(index) {
    const place = shown.indexOf(index);
    if (place < 0) return null;
    if (!loops()) return place - position;
    const n = shown.length, offset = mod(place - position, n);
    return offset > n / 2 ? offset - n : offset;
  }

  function draw() {
    // Names fade out before the point where the loop carries them from one end to the other.
    const reach = loops() ? Math.min(3.4, shown.length / 2) : 3.4;
    names.forEach((node, index) => {
      const offset = offsetOf(index), distance = Math.abs(offset ?? 9);
      const opacity = clamp(1 - distance / reach, 0, 1) ** 1.25 * presence;
      node.style.visibility = opacity < 0.01 ? 'hidden' : 'visible';
      if (opacity < 0.01) return;
      const { x, y, turn } = onWheel(offset, step), blur = Math.round(Math.max(0, distance - 0.15) * BLUR * 4) / 4;
      node.style.transform = `translate(${x.toFixed(2)}px, calc(${y.toFixed(2)}px - 50%)) rotate(${turn.toFixed(3)}deg)`;
      node.style.opacity = opacity.toFixed(3);
      node.style.filter = blur ? `blur(${blur}px)` : 'none';
      node.style.setProperty('--near', clamp(1 - distance, 0, 1).toFixed(3));
    });
    onMove(offsetOf, presence);
  }

  function frame(now) {
    raf = 0;
    const delta = last ? Math.min(0.064, (now - last) / 1000) : 1 / 60; last = now;
    if (next) {
      presence = Math.max(0, presence - delta / LEAVE);
      if (!presence) swap();
    } else presence = Math.min(1, presence + delta / ARRIVE);
    // A critically damped spring, solved exactly, so it feels the same at any frame rate.
    const gap = position - target, pull = (speed + STIFFNESS * gap) * delta, decay = Math.exp(-STIFFNESS * delta);
    speed = (speed - STIFFNESS * pull) * decay; position = target + (gap + pull) * decay;
    const settled = Math.abs(position - target) < 0.0004 && Math.abs(speed) < 0.004;
    if (settled) { position = target; speed = 0; }
    draw();
    if (!settled || next || presence < 1) raf = requestAnimationFrame(frame); else last = 0;
  }
  function wake() {
    if (reducedMotion.matches) { if (next) swap(); position = target; speed = 0; presence = 1; draw(); return; }
    if (!raf) raf = requestAnimationFrame(frame);
  }

  function announce() {
    const place = placeOf(target), index = shown[place];
    if (index === selected) return;
    selected = index;
    names.forEach((node, i) => node.setAttribute('aria-selected', String(i === index)));
    host.setAttribute('aria-activedescendant', names[index].id);
    onSelect(index, place, shown.length);
  }
  function aim(value, snap = true) {
    if (next) return;
    target = loops() ? value : clamp(value, 0, shown.length - 1);
    if (snap) target = Math.round(target);
    announce(); wake();
  }
  /** Turns the shorter way round to a name. */
  function select(index) {
    const place = shown.indexOf(index);
    if (place < 0) return;
    let turn = place - placeOf(target);
    if (loops() && Math.abs(turn) > shown.length / 2) turn -= Math.sign(turn) * shown.length;
    aim(Math.round(target) + turn);
  }
  /** One name on or back. A short set wraps from its last name to its first. */
  const turn = (by) => aim(loops() ? Math.round(target) + by : mod(Math.round(target) + by, shown.length));

  /** Once the old set has faded, the new one rolls in from just above. */
  function swap() {
    const keep = next.indexOf(selected);
    shown = next; next = null; selected = -1;
    names.forEach((node, index) => node.toggleAttribute('hidden', !shown.includes(index)));
    target = Math.max(0, keep); position = target + 0.85; speed = 0;
    announce();
  }
  const show = (indexes) => { if (String(indexes) !== String(next ?? shown)) { next = indexes; wake(); } };

  // Scrolling. The page keeps its scroll unless the pointer has moved over the names since the page
  // last scrolled, and gets it back at the first and last name, so nobody is trapped on the way past.
  let meant = false, snapTimer = 0;
  addEventListener('scroll', () => { meant = false; }, { passive: true });
  // Browsers also send a move when the page slides under a still pointer, so compare real positions.
  let seen = '';
  addEventListener('pointermove', (event) => {
    const at = `${event.clientX},${event.clientY}`;
    if (at !== seen && host.contains(event.target)) meant = true;
    seen = at;
  }, { passive: true });
  host.addEventListener('pointerleave', () => { meant = false; });
  host.addEventListener('wheel', (event) => {
    if (!meant || event.ctrlKey || shown.length < 2) return;
    const start = Math.floor(Math.round(target) / shown.length) * shown.length, end = start + shown.length - 1;
    if (event.deltaY > 0 ? target >= end : target <= start) return;
    event.preventDefault();
    const amount = clamp((event.deltaMode === 1 ? event.deltaY * 24 : event.deltaY) / step, -1, 1);
    aim(clamp(target + amount, start, end), false);
    clearTimeout(snapTimer); snapTimer = setTimeout(() => aim(target), 130);
  }, { passive: false });

  // Dragging. A press only becomes a drag after a few pixels, so clicks still land on names.
  let drag = null, dragged = false;
  host.addEventListener('pointerdown', (event) => { if (event.button) return; drag = { y: event.clientY, from: target, id: event.pointerId }; dragged = false; });
  host.addEventListener('pointermove', (event) => {
    if (!drag || event.pointerId !== drag.id) return;
    if (!dragged && Math.abs(event.clientY - drag.y) > 5) { dragged = true; host.setPointerCapture(drag.id); host.classList.add('is-dragging'); }
    if (dragged) aim(drag.from - (event.clientY - drag.y) / step, false);
  });
  const drop = () => { if (!drag) return; drag = null; host.classList.remove('is-dragging'); if (dragged) aim(target); };
  host.addEventListener('pointerup', drop); host.addEventListener('pointercancel', drop);
  host.addEventListener('click', (event) => { const index = names.indexOf(event.target); if (index >= 0 && !dragged) select(index); });

  host.addEventListener('keydown', (event) => {
    const by = { ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1 }[event.key];
    if (by) turn(by);
    else if (event.key === 'Home') select(shown[0]);
    else if (event.key === 'End') select(shown.at(-1));
    else return;
    event.preventDefault();
  });

  const measure = () => { step = parseFloat(getComputedStyle(names[0]).fontSize) * 1.42; draw(); };
  new ResizeObserver(measure).observe(host);
  measure(); announce();
  return { show, select, turn, redraw: draw };
}
