// The About page: a timeline you open role by role, the way I work as three panels that trade places,
// and a day you can slide through to compare hours (that part is in clocks.js).
import { $, $$, escapeHTML as e } from '../util.js';
import { logo } from './render.js';

const years = (dates) => (/\d/.test(dates) ? dates.replace('NOW', 'present').replace(' — ', ' to ') : 'Ongoing');
const plus = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/><path class="bar" d="M12 5v14"/></svg>';

export function initAbout({ experiences, principles }) {
  const list = $('#experience-list'), steps = $('#steps');
  list.innerHTML = experiences.map((item, index) => `<li class="role${index ? '' : ' is-open'}">
    <time>${e(years(item.dates))}</time><i class="role-dot" aria-hidden="true"></i>
    <div class="role-card"><h3><button type="button" aria-expanded="${!index}" aria-controls="role-${index}"><span>${e(item.role)}<small>${e(item.company.replace(' · ', ', '))}</small></span>${plus}</button></h3>
      <div class="role-more" id="role-${index}"><div><p>${e(item.summary)}</p><ul class="stack" aria-label="Focus">${item.tags.map((tag) => `<li>${logo(tag)}${e(tag)}</li>`).join('')}</ul></div></div></div></li>`).join('');
  list.addEventListener('click', (event) => {
    const button = event.target.closest('.role button');
    if (!button) return;
    const open = button.getAttribute('aria-expanded') !== 'true';
    button.setAttribute('aria-expanded', open); button.closest('.role').classList.toggle('is-open', open);
  });

  steps.innerHTML = principles.map((item, index) => `<li class="step"><h3><button type="button" aria-expanded="${!index}" aria-controls="step-${index}"><b aria-hidden="true">${index + 1}</b>${e(item.title)}</button></h3><div class="step-more" id="step-${index}"><p>${e(item.body)}</p></div></li>`).join('');
  const cards = $$('.step', steps);
  const choose = (chosen) => cards.forEach((card) => $('button', card).setAttribute('aria-expanded', card === chosen));
  steps.addEventListener('click', (event) => { const card = event.target.closest('.step'); if (card) choose(card); });
  steps.addEventListener('pointerover', (event) => { const card = event.pointerType === 'mouse' && event.target.closest('.step'); if (card) choose(card); });

  // The timeline fills as you read down it, and each year lights up as the line reaches it.
  let raf = 0;
  const fill = () => {
    raf = 0;
    const box = list.getBoundingClientRect();
    if (!box.height || box.top > innerHeight || box.bottom < 0) return;
    const line = innerHeight * 0.62;
    list.style.setProperty('--read', Math.max(0, Math.min(1, (line - box.top) / box.height)).toFixed(3));
    for (const role of list.children) role.classList.toggle('is-read', role.getBoundingClientRect().top + 30 < line);
  };
  const queue = () => { raf ||= requestAnimationFrame(fill); };
  addEventListener('scroll', queue, { passive: true }); addEventListener('resize', queue);
  new ResizeObserver(queue).observe(list);
}
