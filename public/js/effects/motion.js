// The page's quiet motion: headlines rise in once, illustrations play while visible, and case
// studies open from their card. None of it runs for visitors who ask for reduced motion.
import { $, $$, reducedMotion } from '../util.js';

export function initMotion() {
  if (reducedMotion.matches) return;
  document.documentElement.classList.add('motion');

  const once = new IntersectionObserver((entries) => entries.forEach((entry) => {
    if (entry.isIntersecting) { entry.target.classList.add('is-in'); once.unobserve(entry.target); }
  }), { rootMargin: '0px 0px -12% 0px' });
  $$('.lines').forEach((node) => once.observe(node));
}

/** Plays each small illustration while it's properly in view. */
export function watchPreviews(root) {
  const observer = new IntersectionObserver((entries) => entries.forEach((entry) => entry.target.classList.toggle('is-playing', entry.isIntersecting)), { threshold: 0.6 });
  $$('.preview, .vignette', root).forEach((node) => observer.observe(node));
  return () => observer.disconnect();
}

/** Opens a dialog out of the element that triggered it, and returns the closing animation. */
export function growFrom(dialog, origin) {
  if (reducedMotion.matches || !origin?.isConnected) return null;
  const from = origin.getBoundingClientRect(), to = dialog.getBoundingClientRect();
  if (!from.width || !to.width || from.bottom < 0 || from.top > window.innerHeight) return null;
  const start = { transform: `translate(${from.left + from.width / 2 - to.left - to.width / 2}px, ${from.top + from.height / 2 - to.top - to.height / 2}px) scale(${from.width / to.width}, ${from.height / to.height})`, opacity: 0.4 };
  dialog.animate([start, { transform: 'none', opacity: 1 }], { duration: 480, easing: 'cubic-bezier(.2, .8, .2, 1)' });
  dialog.lastElementChild?.animate([{ opacity: 0 }, { opacity: 0, offset: 0.35 }, { opacity: 1 }], { duration: 540 });
  return () => dialog.animate([{ transform: 'none', opacity: 1 }, { ...start, opacity: 0 }], { duration: 240, easing: 'cubic-bezier(.5, 0, .8, .4)' }).finished;
}
