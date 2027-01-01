import { $, $$, escapeHTML } from '../util.js';

const HOME = 'Asia/Kolkata', OPEN = 9, CLOSE = 18;
const clock = (zone, date = new Date()) => new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: zone }).format(date);
const hourIn = (zone, date) => { const [h, m] = clock(zone, date).split(':').map(Number); return h + m / 60; };
const open = (hour) => hour >= OPEN && hour < CLOSE;

export function initClocks() {
  const select = $('#zone'), track = $('#overlap-track'), slider = $('#hour');
  let touched = false;                         // until someone moves the slider it follows the real time
  // Start on the visitor's own zone when it's one we list, or add it.
  const own = Intl.DateTimeFormat().resolvedOptions().timeZone;
  if (own && own !== HOME && own !== 'Asia/Calcutta' && own !== 'UTC') {
    if (![...select.options].some((option) => option.value === own)) select.add(new Option(own.split('/').pop().replaceAll('_', ' '), own), 0);
    select.value = own;
  } else select.value = 'Europe/London';
  track.innerHTML = '<i></i>'.repeat(24);

  function update() {
    const now = new Date(), away = select.value;
    $('#home-clock').textContent = clock(HOME, now);
    $('#home-date').textContent = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: HOME }).format(now);
    $('#away-clock').textContent = clock(away, now);
    for (const option of select.options) option.dataset.hint = clock(option.value, now);
    $$('[data-home-clock]').forEach((node) => { node.textContent = clock(HOME, now); });
    // Each block is an hour of the Mumbai day.
    const current = hourIn(HOME, now); let shared = 0;
    $$('i', track).forEach((block, hour) => {
      const mine = open(hour + 0.01), theirs = open(hourIn(away, new Date(now.getTime() + (hour + 0.5 - current) * 3600000)));
      block.className = mine && theirs ? 'both' : mine ? 'mine' : theirs ? 'theirs' : '';
      if (mine && theirs) shared += 1;
      block.classList.toggle('is-now', Math.floor(current) === hour);
    });
    const city = select.selectedOptions[0].textContent;
    if (!touched) slider.value = current;
    const at = Number(slider.value), then = new Date(now.getTime() + (at - current) * 3600000), there = clock(away, then);
    const here = `${String(Math.floor(at)).padStart(2, '0')}:${at % 1 ? '30' : '00'}`, said = open(at) ? (open(hourIn(away, then)) ? 'a good time for a call' : `I am working, ${city} is not`) : open(hourIn(away, then)) ? `${city} is working, I am not` : 'outside both working days';
    slider.style.setProperty('--at', at / 24); slider.setAttribute('aria-valuetext', `${here} in Mumbai, ${there} in ${city}: ${said}`);
    $('#overlap-pick').innerHTML = `<strong>${here}</strong> in Mumbai is <strong>${there}</strong> in ${escapeHTML(city)}: ${escapeHTML(said)}.`;
    const both = open(current) && open(hourIn(away, now));
    $('#overlap-text').textContent = `${shared ? `${shared} shared working hour${shared === 1 ? '' : 's'} a day with ${city}` : `There are no shared 9 to 6 hours with ${city}, so I adjust my schedule`}. ${both ? 'We are both within working hours now.' : open(current) ? 'I am within working hours now.' : 'It is outside my working hours at present.'}`;
  }
  select.addEventListener('change', update);
  slider.addEventListener('input', () => { touched = true; update(); });
  update(); setInterval(update, 15000);
}
