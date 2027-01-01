# Shubham Sutar, portfolio

A full-stack portfolio: a 3D front end, a contact inbox, a shared guestbook, and an assistant that answers questions about your work.

## Run it

You need [Node.js](https://nodejs.org) 22.13 or newer.

```powershell
npm install
npm start
```

Open <http://localhost:4173>. `npm run dev` restarts the server when server files change, and `npm test` checks the API.

## Before you publish

Everything visitors read lives in **`public/data/content.json`**. The projects, roles, and notes in it are still the sample text you started with, and the assistant repeats whatever is there, so replace them with your own first. Save the file and reload the page: the assistant picks up the change too, with no restart.

- Every project is marked `"sample": true`, which shows a "Sample" tag and stops the assistant presenting it as your work. When you replace one with a real project, set it to `false`.
- `profile.email` and `profile.links` are empty. Fill them in and the contact links appear in the hero and contact sections. Empty ones stay hidden.
- Add `previewUrl` or `sourceUrl` to a project and its links appear on the card.
- The page title, description, and the short lines under the hero are in `public/index.html`.

## Switch on the extras

Copy `.env.example` to `.env`, fill in what you want, and restart. The server prints what is on.

| Setting | What it does |
| --- | --- |
| `ADMIN_PASSWORD` | Opens the inbox at `/admin`, where you read messages and approve notes. 12 characters or more. |
| `ANTHROPIC_API_KEY` | The assistant answers with Claude. Without it, a keyword index of the site answers instead. |
| `AI_DAILY_LIMIT` | Caps AI answers per day so the bill can't run away. |
| `SMTP_HOST`, `MAIL_TO` and friends | Emails you each contact message as well as storing it. |
| `SITE_URL`, `TRUST_PROXY` | Correct link previews and rate limits once you deploy. |

## Deploy

Use a host that runs a Node server and keeps files on disk (Render or Railway with a volume, Fly.io, or a VPS). The database is `storage/portfolio.db`; set `STORAGE_DIR` to the persistent disk and back it up. A static host will show the site, but the forms and assistant need the server.

## Where things are

```
public/                what the browser loads
  index.html           the page; admin.html is your inbox, 404.html the error page
  data/content.json    all your content: projects, jobs, articles, skills, tools
  css/                 one file per part of the page
    base.css           colours, font, page defaults (start here)
    components.css     buttons, panels, filters: anything used in several sections
    art.css            project pictures and colours
    header, hero, home, work, collection, capabilities, about, setup, contact
    overlays.css       assistant, dialogs, toasts, cursor
    responsive.css     phones and tablets, reduced motion; loaded last
  js/
    main.js            starts everything
    spaces.js          shows one space at a time (Work, About, Writing…) between the same header and footer
    sections/          fills in and runs parts of the page: render, home, projects, collection, about, art, dialogs, forms, assistant, clocks
    effects/           cursor, headline motion, button edge light, footer name, dropdowns, card tilt, the sea on the landing screen
    scenes/            the three 3D scenes, and the stage they share
  assets/ fonts/       images, brand icons, typeface
  vendor/              Three.js r188 (MIT), and the React Bits licence
server/                Express API, SQLite storage, assistant, email
test/                  API tests (npm test)
storage/               your live database: messages and guestbook notes. Never commit it.
_archive/              older versions and screenshots. The site doesn't use it; delete it whenever you like.
```

- **Colours:** graphite and one blue accent, set once at the top of `public/css/base.css`. The 3D scenes read the same values, so changing `--accent` or the `--render-` greys there recolours them too. The stills in `public/assets/posters` are pictures and keep the old colours.
- **Motion:** `public/js/effects/motion.js` holds the headline and case-study motion. It stays off for visitors who ask for reduced motion.
- **Landing sea:** colours, camera angle and distance are set in `initSea()` in `public/js/main.js`. If you change them much, replace the still in `public/assets/posters/sea.webp` too.
- **Landing page:** the selected work holds still while you scroll through it; under it, the large panels fill from `content.json` too, apart from their headings, which are in `public/index.html`.
- **Work tab:** every project, two to a row, in the order they have in `content.json`. The title sits above each card and the details below it. Phones show one to a row.
- **Project colours and pictures:** `"tone"` in `content.json` is one of `blue`, `amber`, `violet`, `green`, `rose` or `steel` (defined at the top of `public/css/art.css`). `"visual"` names a scene in `public/js/sections/art.js`.
- **Selected work (landing page):** the pictures, words, lines and filters all come from `content.json`, so adding a project there is enough. One scroll, swipe or Page Down moves one project. `REST` in `public/js/sections/projects.js` is how long the wheel must pause before the next one counts; raise it if a mouse still skips. Screens too short to hold the section scroll normally, with a sideways swipe between projects.
- **New script files:** if you add one that `main.js` imports, add its `modulepreload` line in `public/index.html`. `npm test` tells you if the list is out of date.
- **Spaces:** each section in `public/index.html` has a `data-space`; sections that share one appear together. To add a space, give a section a new `data-space`, a `data-title` and an `id`, then link to `#id` in the menu.
- **Depth:** the card and button surfaces, edges, shadows and diagonal lines are set once in `public/css/base.css` (`--face`, `--rim`, `--slab`, `--key-face`, `--key-blue`, `--key`, `--well`, `--hatch`). The line under a heading is `<div class="rule">`.
- **Pointer:** `public/js/effects/cursor.js`. The visitor's own pointer everywhere, and a ring of text over things you can press, open or turn. The ring says the control's name; add `data-cursor="Your words"` to change it. The `PLAIN` list names the places that never get the ring.
- **3D:** every scene is built in code, loads only when it's near the screen, and pauses when it's off it. A still image shows while it loads, or if the device can't run WebGL. Visitors who ask for reduced motion get still scenes they can turn by hand.

The sea on the landing screen, the footer name and the lit edge on buttons are ports of [Gradient Waves, Shape Waves and Specular Button by React Bits](https://reactbits.dev) (MIT + Commons Clause). You can use them in this site freely, but not sell or redistribute the components themselves, so keep the licence file and the notice at the top of each script. To change the name, edit the text in the footer of `public/index.html`.

The font is Geist (SIL Open Font License), hosted locally.
