// Dropdowns in the site's own style. Each one still has its <select> underneath, which keeps the
// value, sends it with the form, and fires `change`, so the rest of the code doesn't know the difference.
import { $$ } from '../util.js';

const TICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5.500 12.500 4.200 4.200 8.800-9.400"/></svg>';
const CHEVRON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 9.500 5 5 5-5"/></svg>';

/** One highlight that slides from row to row, following the pointer or the keyboard. */
export function addGlide(menu) {
  const glide = document.createElement('i');
  glide.className = 'menu-glide';
  menu.prepend(glide);
  const move = (row) => {
    if (!row) { menu.classList.remove('is-gliding'); return; }
    // The first time it just appears in place. After that it slides.
    if (!menu.classList.contains('is-gliding')) glide.style.transition = 'opacity .15s';
    glide.style.transform = `translateY(${row.offsetTop}px)`; glide.style.height = `${row.offsetHeight}px`;
    menu.classList.add('is-gliding');
    void glide.offsetHeight; glide.style.transition = '';
  };
  return move;
}

function enhance(select) {
  const wrap = document.createElement('div'), button = document.createElement('button'), menu = document.createElement('div');
  const label = document.querySelector(`label[for="${select.id}"]`);
  wrap.className = 'select'; button.className = 'select-button'; menu.className = 'menu select-menu';
  button.type = 'button'; button.id = `${select.id}-button`; menu.id = `${select.id}-menu`;
  button.innerHTML = `<span></span>${CHEVRON}`;
  for (const [name, value] of Object.entries({ role: 'combobox', 'aria-haspopup': 'listbox', 'aria-expanded': 'false', 'aria-controls': menu.id })) button.setAttribute(name, value);
  menu.setAttribute('role', 'listbox');
  if (label) { label.id ||= `${select.id}-label`; label.htmlFor = button.id; button.setAttribute('aria-labelledby', label.id); menu.setAttribute('aria-labelledby', label.id); }
  select.before(wrap); wrap.append(select, button, menu);
  select.classList.add('sr-only'); select.tabIndex = -1; select.setAttribute('aria-hidden', 'true');
  select.addEventListener('focus', () => button.focus());

  const glideTo = addGlide(menu);
  let rows = [], active = -1, typed = '', typedAt = 0;
  const isOpen = () => button.getAttribute('aria-expanded') === 'true';

  const sync = () => { button.firstElementChild.textContent = select.selectedOptions[0]?.textContent ?? ''; };
  function point(index) {
    active = (index + rows.length) % rows.length;
    rows.forEach((row, i) => row.classList.toggle('is-active', i === active));
    button.setAttribute('aria-activedescendant', rows[active].id);
    // Scroll the list only, never the page behind it.
    const row = rows[active], top = row.offsetTop - 6, bottom = row.offsetTop + row.offsetHeight + 6;
    if (top < menu.scrollTop) menu.scrollTop = top; else if (bottom > menu.scrollTop + menu.clientHeight) menu.scrollTop = bottom - menu.clientHeight;
    glideTo(rows[active]);
  }
  function open() {
    rows.forEach((row) => row.remove());
    rows = [...select.options].map((option, index) => {
      const row = document.createElement('div'), name = document.createElement('span');
      row.id = `${menu.id}-${index}`; row.className = 'menu-row'; row.setAttribute('role', 'option');
      row.setAttribute('aria-selected', String(option.selected));
      name.textContent = option.textContent; row.append(name);
      if (option.dataset.hint) { const hint = document.createElement('span'); hint.className = 'menu-hint'; hint.textContent = option.dataset.hint; row.append(hint); }
      row.insertAdjacentHTML('beforeend', TICK);
      menu.append(row);
      return row;
    });
    // Opens upwards when there isn't room below.
    const box = button.getBoundingClientRect(), below = innerHeight - box.bottom, height = menu.offsetHeight + 12;
    wrap.classList.toggle('is-above', below < height && box.top - 68 > below);
    menu.classList.add('is-open'); button.setAttribute('aria-expanded', 'true');
    menu.classList.remove('is-gliding'); point(select.selectedIndex);
  }
  function close() {
    menu.classList.remove('is-open'); button.setAttribute('aria-expanded', 'false'); button.removeAttribute('aria-activedescendant');
  }
  function choose(index) {
    close();
    if (index === select.selectedIndex) return;
    select.selectedIndex = index;
    select.dispatchEvent(new Event('change', { bubbles: true }));
  }

  button.addEventListener('click', () => { if (isOpen()) close(); else open(); });
  menu.addEventListener('pointerdown', (event) => event.preventDefault());       // focus stays on the button
  menu.addEventListener('click', (event) => { const index = rows.indexOf(event.target.closest('.menu-row')); if (index >= 0) choose(index); });
  menu.addEventListener('pointermove', (event) => { const index = rows.indexOf(event.target.closest('.menu-row')); if (index >= 0 && index !== active) point(index); });
  button.addEventListener('blur', close);
  button.addEventListener('keydown', (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const { key } = event, step = { ArrowDown: 1, ArrowUp: -1 }[key];
    if (key === 'Tab') { if (isOpen()) choose(active); return; }
    if (key === 'Escape') { if (!isOpen()) return; close(); }
    else if (key === 'Enter' || (key === ' ' && !typed)) { if (isOpen()) choose(active); else open(); }
    else if (step || key === 'Home' || key === 'End') {
      if (!isOpen()) open(); else point(step ? active + step : key === 'Home' ? 0 : rows.length - 1);
    } else if (key.length === 1) {
      // Typing jumps to a name, as it does in the browser's own list.
      if (!isOpen()) open();
      typed = event.timeStamp - typedAt > 700 ? key : typed + key; typedAt = event.timeStamp;
      const found = rows.findIndex((row) => row.textContent.toLowerCase().startsWith(typed.toLowerCase()));
      if (found >= 0) point(found);
    } else return;
    event.preventDefault(); event.stopPropagation();
  });
  select.addEventListener('change', sync);
  sync();
}

export function initDropdowns() { $$('select').forEach(enhance); }
