// The large panels at the end of the landing page, which show a little of every other space.
// The projects above them are in projects.js.
import { $, escapeHTML as e } from '../util.js';
import { logo, niceDate } from './render.js';

export function initHome({ capabilities, skills, articles }) {
  $('#home-skills').innerHTML = capabilities.map((item) => `<li><strong>${e(item.title)}</strong><span aria-hidden="true">${skills.filter((skill) => skill.category === item.category).map((skill) => logo(skill.name)).filter(Boolean).slice(0, 4).join('')}</span><p>${e(item.body)}</p></li>`).join('');
  $('#home-notes').innerHTML = articles.slice(0, 3).map((article) => `<li><button type="button" data-article="${e(article.id)}"><strong>${e(article.title)}</strong><span class="quiet">${e(niceDate(article.date))}</span></button></li>`).join('');
}
