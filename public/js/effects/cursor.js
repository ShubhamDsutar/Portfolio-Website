// A ring of text that turns around the site's loop mark. The middle of the mark is the hotspot.
// Mouse and pen only; touch and keyboard users keep native behaviour, and text fields keep the I-beam.
import { $, reducedMotion } from '../util.js';

const RESTING = 'Shubham Sutar';
const INTERACTIVE = 'a[href], button:not(:disabled), select, summary, [role="option"]';

export function initCursor() {
  const cursor = $('#cursor');
  if (!cursor || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const ring = $('.cursor-ring', cursor), core = $('.cursor-core', cursor);
  const path = $('textPath', cursor);
  const root = document.documentElement;
  let label = '', x = 0, y = 0, ringX = 0, ringY = 0, angle = 0, boost = 0, last = 0, raf = 0, idleTimer = 0, sinceRead = 0;

  function setLabel(next) {
    if (next === label) return;
    label = next;
    // Repeat the phrase; textLength on the ring then spaces the letters so the two ends meet.
    const unit = `${next} • `;
    path.textContent = unit.repeat(Math.max(1, Math.round(41 / unit.length)));
  }

  function labelFor(target) {
    const named = target.closest('[data-cursor]');
    const control = target.closest(INTERACTIVE);
    if (!control) return named ? [named.dataset.cursor, true] : [RESTING, false];
    if (control.closest('.project')) return control.matches('a') ? ['Open link', true] : ['View case study', true];
    if (control.matches('.note')) return ['Read article', true];
    if (control.matches('[type="submit"]')) return ['Submit', true];
    if (control.matches('[data-close], #ask-close')) return ['Close', true];
    if (control.matches('#search-toggle')) return ['Search', true];
    if (control.matches('#ask-toggle, .ask-ideas *')) return ['Ask a question', true];
    if (control.closest('.chips')) return ['Filter', true];
    if (control.matches('a[target="_blank"]')) return ['Visit site', true];
    if (control.matches('a[href^="#"]')) return ['Go to section', true];
    return ['Select', true];
  }

  function read(target) {
    if (!(target instanceof Element)) return;
    cursor.classList.toggle('is-text', Boolean(target.closest('input, textarea, select')));
    const [next, active] = labelFor(target);
    setLabel(next);
    cursor.classList.toggle('is-link', active);
    cursor.classList.toggle('is-control', Boolean(target.closest(INTERACTIVE)) && !target.closest('.project, .note'));
  }

  function frame(now) {
    const delta = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;
    const follow = reducedMotion.matches ? 1 : 1 - Math.exp(-delta * 16);
    ringX += (x - ringX) * follow; ringY += (y - ringY) * follow;
    boost *= Math.exp(-delta * 3);
    if (!reducedMotion.matches) angle = (angle + delta * (cursor.classList.contains("is-link") ? 46 : 24) + boost * delta) % 360;
    // The page can change under a pointer that isn't moving, so look again now and then.
    if ((sinceRead += 1) > 12) { sinceRead = 0; const under = document.elementFromPoint(x, y); if (under) read(under); }
    // Individual transform properties, so the CSS hover scale never multiplies the position.
    ring.style.translate = `${ringX}px ${ringY}px`; ring.style.rotate = `${angle}deg`;
    core.style.translate = `${x}px ${y}px`;
    raf = root.classList.contains('has-cursor') && !document.hidden ? requestAnimationFrame(frame) : 0;
  }

  /** The popover lives in the top layer; reopening it puts it above a dialog that just opened. */
  function raise() {
    if (!cursor.showPopover) return;
    if (cursor.matches(':popover-open')) cursor.hidePopover();
    cursor.showPopover();
  }

  function show(event) {
    if (root.classList.contains('has-cursor')) return;
    root.classList.add('has-cursor');
    raise();
    ringX = event.clientX; ringY = event.clientY;
    label = ''; read(event.target);
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
  }
  const hide = () => { root.classList.remove('has-cursor'); if (cursor.hidePopover && cursor.matches(':popover-open')) cursor.hidePopover(); };

  document.addEventListener('pointermove', (event) => {
    if (event.pointerType === 'touch') { hide(); return; }
    boost = Math.min(220, boost + Math.hypot(event.clientX - x, event.clientY - y) * 1.6);
    x = event.clientX; y = event.clientY;
    show(event);
    cursor.classList.remove('is-gone', 'is-idle');
    read(event.target);
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => cursor.classList.add('is-idle'), 1400);
  }, { passive: true });
  document.addEventListener('pointerdown', () => cursor.classList.add('is-down'));
  document.addEventListener('pointerup', () => cursor.classList.remove('is-down'));
  document.addEventListener('pointercancel', () => cursor.classList.remove('is-down'));
  document.documentElement.addEventListener('pointerleave', () => cursor.classList.add('is-gone'));
  document.addEventListener('visibilitychange', () => { if (!document.hidden && root.classList.contains('has-cursor') && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); } });
  document.addEventListener('dialogopen', () => { if (root.classList.contains('has-cursor')) raise(); });
}
