// The pointer. Everywhere on the page it is the visitor's own, and scrolling always brings that back.
// Over something you can press, open or turn, it becomes a turning ring of text that names it.
// Mouse and pen only; touch and keyboard users keep native behaviour.
import { $, reducedMotion } from '../util.js';

const PRESSABLE = 'a[href], button:not(:disabled), summary, .project[data-project], [role="combobox"]';
// Rows and running text sit too close together for a ring: it would cover the choices next to them.
const PLAIN = 'input, textarea, select, .menu-row, #search-results, #reader-body, .skip-link';
const LONGEST = 24, TALL = 90;                // letters that fit round the ring; px from which a control gets the full size

export function initCursor() {
  const cursor = $('#cursor');
  if (!cursor || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const ring = $('.cursor-ring', cursor), core = $('.cursor-core', cursor), path = $('textPath', cursor), root = document.documentElement;
  let label = '', mode = 'none', x = -1, y = -1, ringX = 0, ringY = 0, angle = 0, boost = 0, last = 0, raf = 0, scrolledAt = -1e4;

  function setLabel(next) {
    if (next === label) return;
    label = next;
    // Repeat the phrase; textLength on the ring then spaces the letters so the two ends meet.
    const unit = `${next}\u00a0•\u00a0`;
    path.textContent = unit.repeat(Math.max(1, Math.round(33 / unit.length)));
  }

  /** What the ring says over this element, and whether it is a card or a small control. Nothing: the normal pointer. */
  function look(target) {
    if (target.closest(PLAIN)) return ['none'];
    const control = target.closest(PRESSABLE), named = target.closest('[data-cursor]');
    if (!control) return named ? ['card', named.dataset.cursor] : ['none'];
    if (control.matches('[data-project]')) return ['card', 'View project'];
    if (control.matches('[data-article]')) return ['card', 'Read article'];
    if (control.matches('[role="combobox"]')) return ['control', 'Choose'];
    const name = (control.dataset.cursor ?? control.getAttribute('aria-label') ?? $('strong', control)?.textContent ?? control.innerText).replace(/\s+/g, ' ').trim();
    return [control.offsetHeight >= TALL ? 'card' : 'control', name && name.length <= LONGEST ? name : 'Open'];
  }

  function set(next, text) {
    if (text) setLabel(text);
    if (next === mode) return;
    if (mode === 'none') { ringX = x; ringY = y; raise(); }
    cursor.dataset.mode = mode = next;
    root.classList.toggle('has-ring', next !== 'none');
    if (next !== 'none' && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
  }

  function frame(now) {
    if (mode === 'none') { raf = 0; return; }
    const delta = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;
    const still = reducedMotion.matches, pull = still ? 1 : 1 - Math.exp(-delta * 26);
    ringX += (x - ringX) * pull; ringY += (y - ringY) * pull;
    boost *= Math.exp(-delta * 3);
    if (!still) angle = (angle + (40 + boost) * delta) % 360;
    // Individual transform properties, so the CSS scale never multiplies the position.
    ring.style.translate = `${ringX.toFixed(2)}px ${ringY.toFixed(2)}px`; ring.style.rotate = `${angle.toFixed(2)}deg`;
    core.style.translate = `${x}px ${y}px`;
    // The page can change under a pointer that isn't moving: a card slides away, a menu closes.
    const under = document.elementFromPoint(x, y);
    if (under) set(...look(under));
    raf = requestAnimationFrame(frame);
  }

  /** The popover lives in the top layer; reopening it puts it above a dialog that just opened. */
  function raise() {
    if (!cursor.showPopover) return;
    if (cursor.matches(':popover-open')) cursor.hidePopover();
    cursor.showPopover();
  }

  document.addEventListener('pointermove', (event) => {
    if (event.pointerType === 'touch') { set('none'); return; }
    const moved = Math.hypot(event.clientX - x, event.clientY - y);
    if (!moved) return;                       // browsers repeat the last position after a scroll
    boost = Math.min(160, boost + moved); x = event.clientX; y = event.clientY;
    if (performance.now() - scrolledAt > 160 && event.target instanceof Element) set(...look(event.target));
  }, { passive: true });
  const scrolling = () => { scrolledAt = performance.now(); set('none'); };
  addEventListener('wheel', scrolling, { passive: true, capture: true });
  addEventListener('scroll', scrolling, { passive: true, capture: true });

  document.addEventListener('pointerdown', () => cursor.classList.add('is-down'));
  for (const name of ['pointerup', 'pointercancel']) document.addEventListener(name, () => cursor.classList.remove('is-down'));
  root.addEventListener('pointerleave', () => set('none'));
  document.addEventListener('dialogopen', () => { if (mode !== 'none') raise(); });
}
