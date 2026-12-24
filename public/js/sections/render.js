// Turns data/content.json into the page.
import { $, $$, escapeHTML as e, safeUrl } from '../util.js';
import { watchPreviews } from '../effects/motion.js';

let logos = {};
export function logo(name) {
  return [logos[name] ?? []].flat().map((slug) => `<span class="logo"><img src="assets/brands/${e(slug)}.svg" alt="" loading="lazy" width="20" height="20"></span>`).join('');
}
const slugFor = (name) => [logos[name] ?? []].flat()[0];
/** "NOV 12, 2026" → "12 November 2026" */
export function niceDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }).format(date);
}
const readTime = (value) => value.toLowerCase();

const previews = {
  toast: '<div class="pv-toast"><div class="busy"><i></i>Saving your changes</div><div class="done"><i></i>Changes saved</div></div>',
  typing: `<div class="window pv-typing"><header><strong>84 wpm</strong><span>98% accurate</span></header>${['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'].map((row) => `<div class="pv-row">${[...row].map((letter) => `<b style="--i:${'SHIPQUALTYDWROKENBGMCVJXFZ'.indexOf(letter)}">${letter}</b>`).join('')}</div>`).join('')}</div>`,
  course: '<div class="window pv-course"><strong>Keep going.</strong><svg viewBox="0 0 180 56" aria-hidden="true"><path pathLength="1" d="M2 50C20 47 22 41 35 43S53 28 70 35 91 24 106 27 130 12 144 20 164 9 178 5"/></svg><div class="pv-steps"><i></i><i></i><i></i><i></i><i></i></div></div>',
  ledger: `<div class="window pv-ledger"><span>All wallets</span><strong>$2,480.40</strong><div class="pv-bars">${[34, 62, 46, 82, 56, 96, 70].map((height, index) => `<i style="--h:${height}%;--i:${index}"></i>`).join('')}</div><div class="pv-line"><span>Coffee</span><span>−$18.40</span></div></div>`,
  pitch: `<div class="window pv-pitch"><strong>An idea worth testing.</strong>${[['Problem', 9], ['Market', 7], ['Clarity', 8]].map(([name, score]) => `<div class="pv-score"><span>${name}</span><i style="--v:${score * 10}%"></i><span>${score}</span></div>`).join('')}</div>`,
  convert: '<div class="pv-convert"><div class="pv-file">WEBM</div><div class="pv-track"></div><div class="pv-file">MP4</div></div>'
};
export const preview = (project) => `<div class="preview" data-visual="${e(project.visual)}" aria-hidden="true">${previews[project.visual] || ''}</div>`;
export const stackList = (project) => `<ul class="stack" aria-label="Built with">${project.stack.map((name) => `<li>${logo(name)}${e(name)}</li>`).join('')}</ul>`;
export function projectLinks(project) {
  const links = [['See it live', project.previewUrl], ['View source', project.sourceUrl]].map(([label, url]) => [label, safeUrl(url)]).filter(([, url]) => url);
  return links.length ? `<div class="project-links">${links.map(([label, url]) => `<a href="${e(url)}" target="_blank" rel="noreferrer">${label}</a>`).join('')}</div>` : '';
}

/** Small working illustrations of each capability. They play while they're on screen. */
const node = (x, y, w, label) => `<g transform="translate(${x} ${y})"><rect width="${w}" height="44" rx="9"/><text x="${w / 2}" y="27">${label}</text></g>`;
const vignettes = {
  interface: '<div class="vg-ui"><div class="vg-row"><span>Email updates</span><i class="vg-switch"></i></div><div class="vg-row"><span>Weekly summary</span><i class="vg-switch"></i></div><div class="vg-row"><span>Product news</span><i class="vg-switch"></i></div><div class="vg-save"><b>Save changes</b><b>Saved</b></div></div>',
  system: `<svg class="vg-system" viewBox="0 0 460 230"><g class="wire"><path id="w1" d="M96 62H168"/><path id="w2" d="M246 62H318"/><path id="w3" d="M207 84V146"/><path id="w4" d="M246 168H318"/><path id="w5" d="M357 146V84"/></g><g class="pulse"><path d="M96 62H168"/><path d="M246 62H318"/><path d="M207 84V146"/><path d="M246 168H318"/><path d="M357 146V84"/></g><g class="nodes">${node(18, 40, 78, 'Client')}${node(168, 40, 78, 'API')}${node(318, 40, 118, 'PostgreSQL')}${node(168, 146, 78, 'Queue')}${node(318, 146, 78, 'Worker')}</g></svg>`,
  ai: '<div class="vg-ai"><p class="vg-q">Which plan includes audit logs?</p><div class="vg-src"><span>Pricing.md</span><span>Security.md</span><span>Changelog.md</span></div><p class="vg-a"><span>Audit logs are part of the Team plan</span> <sup>1</sup> <span>and are kept for 90 days.</span> <sup>2</sup></p></div>',
  delivery: `<ol class="vg-ci">${['Type check', 'Unit tests', 'Browser tests', 'Review', 'Release'].map((name) => `<li><i></i>${name}</li>`).join('')}</ol>`
};

/** A row of single-choice filter buttons. */
function filters(host, names, onChange) {
  host.innerHTML = names.map((name, index) => `<button type="button" aria-pressed="${index === 0}">${e(name)}</button>`).join('');
  host.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    $$('button', host).forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
    onChange(button.textContent);
  });
}
const categories = (items) => [...new Set(items.map((item) => item.category))];

export function renderAll(content) {
  logos = content.logos;
  const { profile, skills, projects, experiences, principles, articles, tools } = content;

  // Hero, about, contact
  $('#hero-role').textContent = profile.role;
  $('#hero-intro').textContent = profile.intro;
  $('#about-text').innerHTML = profile.about.map((text) => `<p>${e(text)}</p>`).join('');
  $('#contact-availability').textContent = `${profile.availability.replace(/^Open/, 'I am open')} Send a few details and I will reply by email.`;
  const names = { github: 'GitHub', linkedin: 'LinkedIn', x: 'X' };
  const links = Object.entries(profile.links).map(([key, url]) => [names[key] || key, safeUrl(url)]).filter(([, url]) => url).map(([label, url]) => `<a href="${e(url)}" target="_blank" rel="noreferrer">${e(label)}</a>`).join('');
  if (links) { $('#hero-links').innerHTML = links; $('#hero-links').hidden = false; }
  if (links || profile.email) {
    $('#contact-ways').innerHTML = (profile.email ? `<a href="mailto:${e(profile.email)}">${e(profile.email)}</a><button type="button" id="copy-email">Copy</button>` : '') + links;
    $('#contact-ways').hidden = false;
  }

  // Capabilities, each with the skills behind it
  $('#capability-grid').innerHTML = content.capabilities.map((item) => `<article class="panel capability"><div class="vignette" aria-hidden="true">${vignettes[item.visual] || ''}</div><h3>${e(item.title)}</h3><p>${e(item.body)}</p><ul class="skill-list" aria-label="${e(item.title)} skills">${skills.filter((skill) => skill.category === item.category).map((skill) => `<li>${logo(skill.name)}${e(skill.name)}</li>`).join('')}</ul></article>`).join('');
  watchPreviews($('#capability-grid'));

  // Projects
  let stopWatching = () => {};
  const drawProjects = (filter) => {
    const list = filter === 'All work' ? projects : projects.filter((project) => project.category === filter);
    $('#project-grid').innerHTML = list.map((project) => `<article class="project">${preview(project)}<div class="project-copy"><h3><button type="button" data-project="${e(project.id)}">${e(project.title)}</button></h3><span class="project-type">${e(project.type)}${project.sample ? '<span class="sample">Sample</span>' : ''}</span><p>${e(project.description)}</p>${stackList(project)}${projectLinks(project)}</div></article>`).join('');
    $('#project-status').textContent = `Showing ${list.length} projects`;
    stopWatching(); stopWatching = watchPreviews($('#project-grid'));
    document.dispatchEvent(new Event('contentchange'));
  };
  filters($('#project-filters'), ['All work', ...categories(projects)], drawProjects);
  drawProjects('All work');

  // Experience and process
  $('#experience-list').innerHTML = experiences.map((item) => `<li><time>${e(/\d/.test(item.dates) ? item.dates.replace('NOW', 'present').replace(' — ', ' to ') : 'Ongoing')}</time><div><h3>${e(item.role)}</h3><span class="company">${e(item.company.replace(' · ', ', '))}</span></div><p>${e(item.summary)}</p></li>`).join('');
  $('#steps').innerHTML = principles.map((item) => `<li><h3>${e(item.title)}</h3><p>${e(item.body)}</p></li>`).join('');

  // Writing
  const drawNotes = (query = '') => {
    const words = query.trim().toLowerCase();
    const list = articles.filter((article) => [article.title, article.excerpt, ...article.tags, ...article.body].join(' ').toLowerCase().includes(words));
    $('#note-list').innerHTML = list.length
      ? list.map((article) => `<li><button type="button" class="note" data-article="${e(article.id)}"><span class="quiet">${e(niceDate(article.date))}</span><span><strong>${e(article.title)}</strong><span>${e(article.excerpt)}</span></span><span class="quiet">${e(readTime(article.read))}</span></button></li>`).join('')
      : '<li class="none">No articles match that search. Try a broader term, such as “design”.</li>';
  };
  drawNotes();
  $('#note-search').addEventListener('input', (event) => drawNotes(event.target.value));

  // Tools
  const drawTools = (filter) => {
    $('#tool-list').innerHTML = tools.filter((tool) => filter === 'All tools' || tool.category === filter).map((tool) => `<li><a href="${e(safeUrl(tool.url))}" target="_blank" rel="noreferrer" title="${e(tool.description)}">${logo(tool.name)}<span>${e(tool.name)}</span></a></li>`).join('');
  };
  filters($('#tool-filters'), ['All tools', ...categories(tools)], drawTools);
  drawTools('All tools');
}

/** Daily drivers: buttons that mirror the 3D keycaps, so they work without a mouse or WebGL. */
export function initDrivers(content) {
  const drivers = ['Zed', 'Claude Code', 'Ghostty', 'Figma', 'Linear', 'Notion'].map((name) => content.tools.find((tool) => tool.name === name)).filter(Boolean);
  $('#driver-list').innerHTML = drivers.map((tool) => `<li><button type="button" aria-pressed="false">${e(tool.name)}</button></li>`).join('');
  const buttons = $$('#driver-list button');
  const select = (index) => {
    if (index < 0) return;
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    $('#driver-text').innerHTML = `<strong>${e(drivers[index].name)}</strong> ${e(drivers[index].description)}`;
  };
  buttons.forEach((button, index) => button.addEventListener('click', () => select(index)));
  return { items: drivers.map((tool) => ({ logo: `assets/brands/${slugFor(tool.name)}.svg` })), onHover: select, onPress: select };
}
