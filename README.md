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

Everything visitors read lives in **`public/data/content.json`**. The projects, roles, and notes in it are still the sample text you started with, and the assistant repeats whatever is there, so replace them with your own first.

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
    header, hero, work, capabilities, about, setup, contact
    overlays.css       assistant, dialogs, toasts, cursor
    responsive.css     phones and tablets, reduced motion; loaded last
  js/
    main.js            starts everything
    sections/          fills in and runs parts of the page: render, projects, dialogs, forms, assistant, clocks
    effects/           cursor, headline motion, button edge light, footer name, project wheel, dropdowns
    scenes/            the four 3D scenes, and the stage they share
  assets/ fonts/       images, brand icons, typeface
  vendor/              Three.js r188 (MIT), and the React Bits licence
server/                Express API, SQLite storage, assistant, email
test/                  API tests (npm test)
storage/               your live database: messages and guestbook notes. Never commit it.
_archive/              older versions and screenshots. The site doesn't use it; delete it whenever you like.
```

- **Colours:** graphite and one blue accent, set once at the top of `public/css/base.css`. The 3D scenes read the same values, so changing `--accent` or the `--render-` greys there recolours them too. The stills in `public/assets/posters` are pictures and keep the old colours.
- **Motion:** `public/js/effects/motion.js` holds the headline and case-study motion. It stays off for visitors who ask for reduced motion.
- **Project wheel:** names, cards and filters all come from `content.json`, so adding a project there is enough. With five or more in a category the wheel goes round; with fewer it stops at the ends. `STIFFNESS` in `public/js/effects/option-wheel.js` sets how fast it turns.
- **Cursor:** `public/js/effects/cursor.js`. Add `data-cursor="Your words"` to any area to change the ring's wording there. Buttons get the outline instead; the `OUTLINED` list says which.
- **3D:** every scene is built in code, loads only when it's near the screen, and pauses when it's off it. A still image shows while it loads, or if the device can't run WebGL. Visitors who ask for reduced motion get still scenes they can turn by hand.

The footer name, the lit edge on buttons and the wheel of project names are ports of [Shape Waves, Specular Button and Option Wheel by React Bits](https://reactbits.dev) (MIT + Commons Clause). You can use them in this site freely, but not sell or redistribute the components themselves, so keep the licence file and the notice at the top of each script. To change the name, edit the text in the footer of `public/index.html`.

The font is Geist (SIL Open Font License), hosted locally.
