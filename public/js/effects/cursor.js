// The pointer. At rest it is a solid ring of text turning round the site's loop mark. Over anything you can
// press, the ring gives way to a folded arrow and a thin outline settles round the control, so
// its label stays readable. Over cards and 3D scenes the ring says what will happen.
// Mouse and pen only; touch and keyboard users keep native behaviour, and text fields keep the I-beam.
import { $, reducedMotion } from '../util.js';

const RESTING = 'Shubham Sutar';
const PRESSABLE = 'a[href], button:not(:disabled), summary, [role="option"], [role="combobox"]';
const OUTLINED = '.button, .nav > a, .nav-more > button, .wordmark, .search-button, .menu-toggle, .chips button, .wheel-steps button, .ask-toggle, .ask-ideas button, .tool-list a, .driver-list button, .select-button, .reader-close, #ask-close';
const WIDEST = 380, GAP = 3.5;                // px: wider controls get the arrow alone; space round a control

export function initCursor() {
  const cursor = $('#cursor');
  if (!cursor || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const ring = $('.cursor-ring', cursor), core = $('.cursor-core', cursor), outline = $('.cursor-outline', cursor), arrow = $('.cursor-arrow', cursor), path = $('textPath', cursor);
  const root = document.documentElement;
  let label = '', mode = '', held = null, x = 0, y = 0, ringX = 0, ringY = 0, angle = 0, boost = 0, lean = 0, beforeX = 0, last = 0, raf = 0, idleTimer = 0, sinceRead = 0, down = false;
  const box = { x: 0, y: 0, w: 12, h: 12, r: 6 };   // the outline as drawn, easing towards the control

  function setLabel(next) {
    if (next === label) return;
    label = next;
    // Repeat the phrase; textLength on the ring then spaces the letters so the two ends meet.
    const unit = `${next}\u00a0•\u00a0`;
    path.textContent = unit.repeat(Math.max(1, Math.round(33 / unit.length)));
  }

  /** What the pointer should be over this element: [mode, label, control to outline]. */
  function look(target) {
    if (target.closest('input, textarea, select')) return ['text'];
    const control = target.closest(PRESSABLE), named = target.closest('[data-cursor]');
    if (control?.closest('.project') && !control.matches('a')) return ['label', 'View project'];
    if (control) return control.matches(OUTLINED) && control.offsetWidth <= WIDEST ? ['outline', '', control] : ['point'];
    return named ? ['label', named.dataset.cursor] : ['rest', RESTING];
  }
  function read(target) {
    if (!(target instanceof Element)) return;
    const [next, text, control = null] = look(target);
    if (text) setLabel(text);
    if (control && !held) Object.assign(box, { x, y, w: 12, h: 12, r: 6 });      // it grows out of the pointer
    if (control !== held) { held = control; box.radius = control ? parseFloat(getComputedStyle(control).borderTopLeftRadius) || 8 : 6; }
    if (next !== mode) { cursor.dataset.mode = mode = next; }
  }

  function frame(now) {
    const delta = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;
    const still = reducedMotion.matches, ease = (rate) => (still ? 1 : 1 - Math.exp(-delta * rate));
    ringX += (x - ringX) * ease(17); ringY += (y - ringY) * ease(17);
    boost *= Math.exp(-delta * 3);
    if (!still) angle = (angle + delta * (mode === 'label' ? 44 : 22) + boost * delta) % 360;
    // The page can change under a pointer that isn't moving, so look again now and then.
    if ((sinceRead += 1) > 12 || (held && !held.isConnected)) { sinceRead = 0; const under = document.elementFromPoint(x, y); if (under) read(under); }

    // The outline leans a little towards the pointer, and tightens while pressed.
    let to = { x, y, w: 12, h: 12, r: 6 };
    if (held) {
      const at = held.getBoundingClientRect(), gap = down ? 1 : GAP, midX = at.left + at.width / 2, midY = at.top + at.height / 2;
      to = { x: midX + (x - midX) * 0.05, y: midY + (y - midY) * 0.08, w: at.width + gap * 2, h: at.height + gap * 2, r: Math.min(box.radius, at.height / 2) + gap };
    }
    const pull = ease(20);
    for (const key of ['x', 'y', 'w', 'h', 'r']) box[key] += (to[key] - box[key]) * pull;
    outline.style.width = `${box.w.toFixed(2)}px`; outline.style.height = `${box.h.toFixed(2)}px`; outline.style.borderRadius = `${box.r.toFixed(2)}px`;
    outline.style.translate = `${(box.x - box.w / 2).toFixed(2)}px ${(box.y - box.h / 2).toFixed(2)}px`;

    // Individual transform properties, so the CSS scale never multiplies the position.
    ring.style.translate = `${ringX.toFixed(2)}px ${ringY.toFixed(2)}px`; ring.style.rotate = `${angle.toFixed(2)}deg`;
    core.style.translate = `${x}px ${y}px`;
    // The arrow leans into sideways movement and swings back upright.
    const sideways = Math.max(-22, Math.min(22, ((x - beforeX) / (delta * 1000)) * 11)); beforeX = x;
    lean += ((still ? 0 : sideways) - lean) * ease(9);
    arrow.style.rotate = `${lean.toFixed(2)}deg`;
    raf = root.classList.contains('has-cursor') && !document.hidden ? requestAnimationFrame(frame) : 0;
  }
  const run = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };

  /** The popover lives in the top layer; reopening it puts it above a dialog that just opened. */
  function raise() {
    if (!cursor.showPopover) return;
    if (cursor.matches(':popover-open')) cursor.hidePopover();
    cursor.showPopover();
  }
  function show() {
    if (root.classList.contains('has-cursor')) return;
    root.classList.add('has-cursor');
    raise();
    ringX = beforeX = x; ringY = y; label = '';
    run();
  }
  const hide = () => { root.classList.remove('has-cursor'); held = null; if (cursor.hidePopover && cursor.matches(':popover-open')) cursor.hidePopover(); };

  document.addEventListener('pointermove', (event) => {
    if (event.pointerType === 'touch') { hide(); return; }
    boost = Math.min(200, boost + Math.hypot(event.clientX - x, event.clientY - y) * 1.4);
    x = event.clientX; y = event.clientY;
    show();
    cursor.classList.remove('is-gone', 'is-idle');
    read(event.target);
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => cursor.classList.add('is-idle'), 1400);
  }, { passive: true });
  addEventListener('scroll', () => { sinceRead = 12; }, { passive: true });

  const press = (on) => { down = on; cursor.classList.toggle('is-down', on); };
  document.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'touch') return;
    press(true);
    if (reducedMotion.matches || mode === 'text') return;
    const wave = document.createElement('i');
    wave.className = 'cursor-wave'; wave.style.translate = `${event.clientX}px ${event.clientY}px`;
    wave.addEventListener('animationend', () => wave.remove());
    cursor.append(wave);
  });
  document.addEventListener('pointerup', () => press(false));
  document.addEventListener('pointercancel', () => press(false));
  root.addEventListener('pointerleave', () => cursor.classList.add('is-gone'));
  document.addEventListener('visibilitychange', () => { if (!document.hidden && root.classList.contains('has-cursor')) run(); });
  document.addEventListener('dialogopen', () => { if (root.classList.contains('has-cursor')) raise(); });
}
