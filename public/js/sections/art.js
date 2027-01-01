// The picture on each project: a small working scene of the product, drawn in HTML so it stays sharp
// at any size. Everything inside is sized in em, and css/art.css sets the em from the space available.
// To add one, write a scene here and use its name as "visual" in data/content.json.
import { escapeHTML as e } from '../util.js';

const windowed = (name, title, body) => `<div class="art art-${name}"><div class="art-window"><div class="art-bar"><i></i><i></i><i></i><span>${title}</span></div>${body}</div></div>`;
const KEYS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'], TYPED = 'SMALTEPDIYBCONRWHU';
const row = (left, right, extra = '') => `<div class="art-row"${extra}><span>${left}</span><b>${right}</b></div>`;

const scenes = {
  toast: `<div class="art art-toast">
    <div class="art-window"><div class="art-bar"><i></i><i></i><i></i><span>Workspace settings</span></div>
      <div class="art-split"><ul class="art-side"><li class="on">General</li><li>Members</li><li>Billing</li><li>Security</li></ul>
        <div class="art-main"><strong>General</strong>${row('Workspace name', 'Northwind')}${row('Default role', 'Editor')}${row('Weekly summary', '<i class="art-switch"></i>')}<div class="art-actions"><u>Cancel</u><u class="go">Save changes</u></div></div></div></div>
    <div class="art-toast-pill"><div class="busy"><i></i>Saving your changes</div><div class="done"><i></i>Changes saved</div></div></div>`,
  typing: `<div class="art art-typing"><div class="art-score"><span><strong>84</strong> wpm</span><span><strong>98%</strong> accurate</span><span><strong>0:42</strong> left</span></div>
    <p><b>small steps, taken daily, bec</b><i></i>ome second nature</p>
    <div class="art-keys">${KEYS.map((keys) => `<div>${[...keys].map((key) => `<b${TYPED.includes(key) ? ` class="hit" data-key="${key}" style="--i:${TYPED.indexOf(key)}"` : ''}>${key}</b>`).join('')}</div>`).join('')}<div><b class="space"></b></div></div></div>`,
  course: windowed('course', 'Type for the web', `<div class="art-split"><div class="art-player"><svg viewBox="0 0 200 110" preserveAspectRatio="none"><path pathLength="1" d="M0 92C22 88 26 74 44 77S66 48 86 56 112 36 130 40 156 18 172 26 190 12 200 8"/></svg><em></em><div class="art-scrub"></div></div>
    <ol class="art-lessons"><li class="did">Reading rhythm</li><li class="did">Choosing a scale</li><li class="did">Line length</li><li class="on">Setting headings</li><li>Text on images</li></ol></div><div class="art-foot"><span>3 of 5 lessons</span><i style="--v:60%"></i></div>`),
  ledger: `<div class="art art-ledger"><div class="art-phone back"><small>Wallets</small>${[['Cash', '$140.00'], ['Card', '$860.40'], ['Savings', '$1,480.00']].map(([name, sum]) => `<div class="art-wallet"><span>${name}</span><strong>${sum}</strong></div>`).join('')}</div>
    <div class="art-phone"><small>All wallets</small><strong class="sum">$2,480.40</strong><div class="art-bars">${[34, 62, 46, 82, 56, 96, 70].map((height, index) => `<i style="--h:${height}%;--i:${index}"></i>`).join('')}</div>${row('Groceries', '−$42.10')}${row('Coffee', '−$18.40')}${row('Refund', '+$25.00')}</div></div>`,
  pitch: windowed('pitch', 'Pitch room', `<div class="art-split"><div class="art-idea"><small>Tiffin, for offices</small><strong>Home-cooked lunch, shared by the building.</strong><p>One order for each floor, one drop-off, no packaging.</p></div>
    <div class="art-marks">${[['Problem', 9], ['Market', 7], ['Clarity', 8]].map(([name, mark]) => `<div><span>${name}</span><b>${mark}</b><i style="--v:${mark * 10}%"></i></div>`).join('')}</div></div><div class="art-ask"><small>Ask next</small>Who pays when a floor is only half full?</div>`),
  convert: windowed('convert', 'On this device', `<div class="art-files">${[['interview.webm', 'MP4', 100, 'Done'], ['cover.heic', 'JPG', 100, 'Done'], ['field-notes.wav', 'MP3', 64, '64%'], ['walkthrough.mov', 'GIF', 12, 'Waiting']].map(([name, to, value, state], index) => `<div class="art-file" style="--v:${value}%;--i:${index}"><span>${name}</span><b>${to}</b><i></i><small>${state}</small></div>`).join('')}</div><div class="art-foot"><span>Nothing leaves your browser</span></div>`)
};
const TONES = ['blue', 'amber', 'violet', 'green', 'rose', 'steel'];
/** The project's colour, as a class. Set "tone" in content.json. */
export const toneOf = (project) => `tone-${TONES.includes(project.tone) ? project.tone : 'blue'}`;
export const preview = (project) => `<div class="preview ${toneOf(project)}" data-visual="${e(project.visual)}" aria-hidden="true">${scenes[project.visual] || ''}</div>`;
