// Cards lean towards the pointer, as if it pressed on them, and a sheen follows it across the surface.
import { $$, reducedMotion } from '../util.js';

const LEAN = 4.5;                             // degrees at the edge of a card

export function initTilt(selector = '.deck > .project, .feature, .capability, .steps li, .note-list li:not(.none), .experience li') {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  let card = null, raf = 0, x = 0, y = 0;

  function lean() {
    raf = 0;
    if (!card) return;
    const box = card.getBoundingClientRect(), across = Math.max(0, Math.min(1, (x - box.left) / box.width)), down = Math.max(0, Math.min(1, (y - box.top) / box.height));
    // Wide, low cards lean less, or their far ends would swing too much.
    const amount = LEAN * Math.min(1, 420 / box.width) , upright = LEAN * Math.min(1, box.height / 260);
    card.style.setProperty('--mx', `${(across * 100).toFixed(1)}%`); card.style.setProperty('--my', `${(down * 100).toFixed(1)}%`);
    card.style.setProperty('--lean-x', (across * 2 - 1).toFixed(3)); card.style.setProperty('--lean-y', (down * 2 - 1).toFixed(3));
    card.style.rotate = turn((0.5 - down) * 2 * upright, (across - 0.5) * 2 * amount);
  }
  /** Two small turns as one, since `rotate` takes a single axis. */
  const turn = (aroundX, aroundY) => { const size = Math.hypot(aroundX, aroundY); return size < 0.01 ? 'none' : `${(aroundX / size).toFixed(3)} ${(aroundY / size).toFixed(3)} 0 ${size.toFixed(2)}deg`; };
  function release() {
    if (!card) return;
    card.classList.remove('is-tilting'); card.style.rotate = '1 0 0 0deg';
    for (const name of ['--lean-x', '--lean-y']) card.style.setProperty(name, 0);
    card = null;
  }

  document.addEventListener('pointermove', (event) => {
    if (reducedMotion.matches || event.pointerType === 'touch') return;
    const over = event.target.closest?.(selector) ?? null;
    if (over !== card) {
      release();
      if (over && !over.inert) {
        card = over;
        if (!card.querySelector(':scope > .sheen')) { const sheen = document.createElement('i'); sheen.className = 'sheen'; sheen.setAttribute('aria-hidden', 'true'); card.append(sheen); }
        card.classList.add('tilts', 'is-tilting');
      }
    }
    x = event.clientX; y = event.clientY;
    if (card && !raf) raf = requestAnimationFrame(lean);
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', release);
}
