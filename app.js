document.documentElement.classList.add('js');

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
const storage = {
  get(key, fallback = null) { try { const value = localStorage.getItem(key); return value ? JSON.parse(value) : fallback; } catch { return fallback; } },
  set(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* Private browsing may block storage. */ } }
};

const skills = [
  { name: 'React', category: 'Frontend' }, { name: 'Next.js', category: 'Frontend' }, { name: 'TypeScript', category: 'Frontend' },
  { name: 'CSS architecture', category: 'Frontend' }, { name: 'Motion design', category: 'Frontend' }, { name: 'React Native', category: 'Frontend' },
  { name: 'Node.js', category: 'Backend' }, { name: 'Python', category: 'Backend' }, { name: 'FastAPI', category: 'Backend' },
  { name: 'PostgreSQL', category: 'Backend' }, { name: 'Drizzle ORM', category: 'Backend' }, { name: 'Redis', category: 'Backend' },
  { name: 'LLM product design', category: 'AI & Data' }, { name: 'RAG systems', category: 'AI & Data' }, { name: 'Prompt evaluation', category: 'AI & Data' },
  { name: 'Vector search', category: 'AI & Data' }, { name: 'Claude / GPT APIs', category: 'AI & Data' }, { name: 'Workflow automation', category: 'AI & Data' },
  { name: 'Figma', category: 'Workflow' }, { name: 'GitHub Actions', category: 'Workflow' }, { name: 'Docker', category: 'Workflow' },
  { name: 'Vercel', category: 'Workflow' }, { name: 'Git worktrees', category: 'Workflow' }, { name: 'Product thinking', category: 'Workflow' }
];

const projects = [
  {
    id: 'springboard', title: 'Springboard', type: 'Open-source library', category: 'Open source', visual: 'boing',
    description: 'A tiny notification library where one toast springs, squashes, and morphs in place instead of stacking up in the corner.',
    stack: ['React', 'TypeScript', 'Web Animations', 'Next.js'],
    problem: 'Most notification systems trade clarity for volume. A quick series of updates creates a stack of competing boxes and pushes the interface around.',
    approach: 'Keep one persistent toast, animate the transition between states with a spring-inspired motion curve, and make the component easy to theme and test.',
    features: ['One toast morphs in place instead of stacking', 'Spring motion with squash and stretch', 'Safe updates when async results arrive out of order', 'Small API with accessible defaults'],
    result: 'A focused, reusable interaction pattern that makes success, progress, and error states feel like one coherent conversation.'
  },
  {
    id: 'keyframe', title: 'Keyframe', type: 'Web app', category: 'Web app', visual: 'keythm',
    description: 'A browser-based typing practice room with live feedback, custom sound, and a quiet interface that makes repetition feel rewarding.',
    stack: ['Next.js', 'Web Audio API', 'PWA', 'Motion'],
    problem: 'Typing practice can feel like a spreadsheet. The product needed to make the feedback immediate without turning the experience into a noisy game.',
    approach: 'Build a responsive test loop with per-key audio, lightweight session scoring, and a distraction-free layout that stays usable offline.',
    features: ['Multiple modes with live speed and accuracy', 'Optional mechanical-key sound profiles', 'Per-second rhythm and consistency view', 'Installable and usable offline'],
    result: 'A tactile practice tool that keeps the useful numbers close and everything else out of the way.'
  },
  {
    id: 'classroom', title: 'Classroom', type: 'Product platform', category: 'Web app', visual: 'nextdemy',
    description: 'A course platform that gives learners a clear path through each lesson and gives instructors a useful view of what is working.',
    stack: ['Next.js', 'Node.js', 'PostgreSQL', 'Payments'],
    problem: 'Course platforms often make the learner journey feel fragmented, while instructor dashboards hide the few metrics that matter day to day.',
    approach: 'Treat enrollment, lesson progress, and creator earnings as one well-typed system with simple flows and clear recovery states.',
    features: ['Verified checkout and receipt flow', 'Progress saved at the lesson level', 'Creator tools for courses and earnings', 'Rate-limited, validated API endpoints'],
    result: 'A calm learning experience for students, backed by practical, trustworthy tools for the people creating the courses.'
  },
  {
    id: 'pocket-ledger', title: 'Pocket Ledger', type: 'Mobile app', category: 'Mobile', visual: 'finote',
    description: 'A personal finance companion that keeps separate wallets honest and makes it easy to understand where the month went.',
    stack: ['React Native', 'Expo', 'Firebase', 'TypeScript'],
    problem: 'A single rolled-up balance can hide the real state of cash, cards, and savings. People need a quick view without a bookkeeping chore.',
    approach: 'Model each wallet explicitly, make edits rebalance predictably, and keep the everyday interaction fast enough to use after a purchase.',
    features: ['Separate balances for each wallet', 'Live sync across devices', 'Receipt photos attached to transactions', 'Helpful currency conversion context'],
    result: 'A small daily habit becomes easier when the numbers are clear, the rules are predictable, and the app stays out of the way.'
  },
  {
    id: 'foundry', title: 'Foundry', type: 'AI product', category: 'AI', visual: 'venture',
    description: 'A pitch room where founders can share early ideas, get structured feedback, and learn from the questions a community asks.',
    stack: ['Next.js', 'Sanity', 'LLM APIs', 'Search'],
    problem: 'Early feedback is valuable but hard to compare. A blank comment box tends to invite opinions instead of useful, specific critique.',
    approach: 'Give each pitch a lightweight rubric, validate the model response into a predictable shape, and keep human reactions visible beside it.',
    features: ['Structured feedback with clear criteria', 'Validated AI output before it is saved', 'Editorial preview while content is being shaped', 'Search across pitches and notes'],
    result: 'A better starting point for discussion: specific enough to be useful, open enough to let a real community lead.'
  },
  {
    id: 'localconvert', title: 'LocalConvert', type: 'Browser tool', category: 'Open source', visual: 'flux',
    description: 'A private file converter that processes images, audio, and video locally in the browser — no upload queue, no account.',
    stack: ['Next.js', 'WebAssembly', 'FFmpeg', 'Tailwind'],
    problem: 'Simple conversion tools often ask people to hand personal files to an unknown server and wait for a round trip.',
    approach: 'Bring the conversion engine to the browser, make progress and format choices understandable, and explain the privacy tradeoffs plainly.',
    features: ['Local processing with WebAssembly', 'Image, audio, and video presets', 'Clear progress and error recovery', 'No account and no upload step'],
    result: 'A straightforward utility that can be used in a pinch without making privacy a hidden setting.'
  }
];

const experiences = [
  {
    dates: '2024 — NOW', role: 'Independent Product Engineer', company: 'Small teams · Remote',
    summary: 'Partnering with early-stage teams to take products from the first useful prototype through launch. I move between product framing, interface design, backend architecture, and the unglamorous details that keep things reliable.',
    tags: ['Product strategy', 'Full-stack', 'AI features', 'Shipping']
  },
  {
    dates: '2022 — 2024', role: 'Full-stack Engineer', company: 'Digital product studio · India',
    summary: 'Built customer-facing web experiences and internal tools across a range of industries. Learned to balance a thoughtful UI with the data model, deployment path, and team habits underneath it.',
    tags: ['React', 'Node.js', 'Design systems', 'Performance']
  },
  {
    dates: 'ALWAYS ON', role: 'Open-source & experiments', company: 'Independent practice',
    summary: 'Small libraries, useful experiments, and the occasional deep dive. Making in public is a good way to sharpen the work and leave something useful behind.',
    tags: ['Open source', 'Writing', 'Learning in public']
  }
];

const principles = [
  { n: '01', symbol: '⌕', title: 'Understand the real problem', body: 'Start with the people, constraints, and outcomes — not a tool looking for a reason to exist.' },
  { n: '02', symbol: '✳', title: 'Make the shape tangible', body: 'Use prototypes, small slices, and clear writing to make decisions visible while change is still cheap.' },
  { n: '03', symbol: '↗', title: 'Ship, observe, improve', body: 'Build for the real world, make failure legible, and keep a line open after the launch.' }
];

const articles = [
  {
    id: 'small-details', date: 'NOV 12, 2026', read: '6 MIN READ', title: 'The small details that make software feel fast',
    excerpt: 'Perceived speed is a product decision. A few notes on feedback, waiting states, and the quiet work of making a system feel responsive.',
    tags: ['Product craft', 'Frontend'], art: 'art-lime', symbol: '↗', featured: true,
    body: [
      'A fast product is not only a product with a low number in a performance report. It is one that keeps the user oriented while work is happening and lets them feel the system responding to them.',
      'That feeling comes from details: a button acknowledging a click immediately, a skeleton that reflects the shape of the content, a save state that does not interrupt a thought, and a useful explanation when something takes longer than expected.',
      'The goal is not to hide latency with a spinner. It is to make the time meaningful. Show what is happening, preserve the user’s intent, and give the interface a clear next state.',
      'When I work on a product, I like to look for these moments before reaching for another optimization. They are small, but they compound into trust.'
    ]
  },
  {
    id: 'llm-interfaces', date: 'OCT 28, 2026', read: '8 MIN READ', title: 'Designing interfaces around uncertain AI',
    excerpt: 'A model response is not a deterministic API response. The UI should make room for confidence, correction, and human judgment.',
    tags: ['AI', 'Interface design'], art: 'art-blue', symbol: '◌',
    body: [
      'The most important interaction in an AI feature is rarely the prompt box. It is the moment after the model has answered and the person has to decide what to do with it.',
      'Good interfaces make uncertainty legible. They separate generated suggestions from saved facts, explain what context was used, and give people an easy way to correct a result without starting over.',
      'A useful AI product gives the user control over the boundary between automation and judgment. That boundary should be designed, not left to a disclaimer.'
    ]
  },
  {
    id: 'good-defaults', date: 'SEP 09, 2026', read: '5 MIN READ', title: 'Good defaults are a form of kindness',
    excerpt: 'Defaults carry the weight of a product’s assumptions. Thoughtful ones help people make progress before they know every setting.',
    tags: ['Product thinking', 'Systems'], art: 'art-coral', symbol: '✳',
    body: [
      'Every product has defaults, whether or not anyone chose them intentionally. They decide what happens when a person is in a hurry, unsure, or simply trying the product for the first time.',
      'A good default is not a universal answer. It is a careful starting point: easy to understand, safe to change, and aligned with the most common useful path.',
      'I think of defaults as a small act of hospitality. They make the first visit feel considered while keeping the door open for a different way of working.'
    ]
  },
  {
    id: 'docs-as-product', date: 'AUG 14, 2026', read: '7 MIN READ', title: 'Documentation is part of the product',
    excerpt: 'Notes, examples, and runbooks shape the experience of the next person who has to understand what you shipped.',
    tags: ['Engineering', 'Collaboration'], art: 'art-lavender', symbol: 'Aa',
    body: [
      'Documentation is often treated like a receipt for work that has already happened. I find it more useful to treat writing as one of the tools that makes the work possible.',
      'A short decision note can reveal a hidden assumption. A good example can expose an awkward API before it becomes permanent. A runbook can turn an incident from a mystery into a sequence of clear actions.',
      'Write for the person who will arrive later — including future you. Keep the useful context close to the work, and let the document evolve with the system.'
    ]
  }
];

const tools = [
  { name: 'Next.js', category: 'Build', icon: 'N', color: '#dfe1d8', description: 'A pragmatic framework for product interfaces and full-stack web apps.', url: 'https://nextjs.org/' },
  { name: 'React', category: 'Build', icon: '◉', color: '#cce4ec', description: 'Composable interfaces with a strong ecosystem and a clear mental model.', url: 'https://react.dev/' },
  { name: 'TypeScript', category: 'Build', icon: 'TS', color: '#c9d8f0', description: 'Useful constraints that make changes safer across a codebase.', url: 'https://www.typescriptlang.org/' },
  { name: 'Figma', category: 'Design', icon: '◈', color: '#f2d6cf', description: 'Where I explore the shape of an interaction before it becomes code.', url: 'https://www.figma.com/' },
  { name: 'Zed', category: 'Design', icon: 'Z', color: '#ded7ee', description: 'A fast, focused editor for long stretches of deep work.', url: 'https://zed.dev/' },
  { name: 'Linear', category: 'Plan', icon: 'L', color: '#ded6f2', description: 'Project tracking that stays close to the pace of a small team.', url: 'https://linear.app/' },
  { name: 'PostgreSQL', category: 'Build', icon: 'PG', color: '#d8e2ee', description: 'A reliable relational foundation for the things that matter.', url: 'https://www.postgresql.org/' },
  { name: 'Claude Code', category: 'AI', icon: '✳', color: '#f3dfcb', description: 'A pair-programming tool for exploring and moving through code.', url: 'https://claude.ai/code' },
  { name: 'GitHub', category: 'Plan', icon: '⌘', color: '#dfe1d8', description: 'The home for version history, reviews, and small open-source ideas.', url: 'https://github.com/' },
  { name: 'Ghostty', category: 'Build', icon: '⌁', color: '#d3dff2', description: 'A terminal that feels quick and stays out of the way.', url: 'https://ghostty.org/' },
  { name: 'Docker', category: 'Build', icon: '▣', color: '#d3e8ec', description: 'Reproducible environments for local work and deployments.', url: 'https://www.docker.com/' },
  { name: 'Notion', category: 'Plan', icon: 'N', color: '#e5e3db', description: 'Shared notes and project context when a team needs a common page.', url: 'https://www.notion.so/' },
  { name: 'Vercel', category: 'Ship', icon: '▲', color: '#e2e1da', description: 'A smooth path from a pull request to a production preview.', url: 'https://vercel.com/' },
  { name: 'Playwright', category: 'Ship', icon: '◌', color: '#d8e8cd', description: 'Browser tests that protect the important user journeys.', url: 'https://playwright.dev/' },
  { name: 'Obsidian', category: 'Plan', icon: '⬡', color: '#e6d9f0', description: 'Local-first notes for thoughts that should stay connected.', url: 'https://obsidian.md/' },
  { name: 'Raycast', category: 'Plan', icon: '✳', color: '#f0dacf', description: 'A keyboard-first launcher for the little things I repeat all day.', url: 'https://www.raycast.com/' },
  { name: 'Spotify', category: 'Reset', icon: '♫', color: '#d8e9d6', description: 'A low-key soundtrack for the parts that need focus.', url: 'https://open.spotify.com/' },
  { name: '1Password', category: 'Ship', icon: '▣', color: '#d8e1f2', description: 'A calmer way to keep credentials and keys where they belong.', url: 'https://1password.com/' }
];

const brandLogoMap = {
  'React': 'react', 'React Native': 'react', 'Next.js': 'nextdotjs', 'TypeScript': 'typescript',
  'CSS architecture': 'css3', 'Node.js': 'nodedotjs', 'Python': 'python', 'FastAPI': 'fastapi',
  'PostgreSQL': 'postgresql', 'Drizzle ORM': 'drizzle', 'Redis': 'redis',
  'Claude Code': 'anthropic', 'Claude / GPT APIs': ['anthropic', 'openai'],
  'Figma': 'figma', 'GitHub Actions': 'githubactions', 'Docker': 'docker', 'Vercel': 'vercel',
  'Git worktrees': 'git', 'Zed': 'zedindustries', 'Linear': 'linear', 'GitHub': 'github',
  'Ghostty': 'ghostty', 'Notion': 'notion', 'Playwright': 'playwright', 'Obsidian': 'obsidian',
  'Raycast': 'raycast', 'Spotify': 'spotify', '1Password': '1password', 'Expo': 'expo',
  'Firebase': 'firebase', 'Sanity': 'sanity', 'WebAssembly': 'webassembly', 'FFmpeg': 'ffmpeg',
  'Tailwind': 'tailwindcss', 'LLM APIs': ['anthropic', 'openai']
};

function brandLogoMarkup(name, className = 'brand-logo', withLightBadge = true) {
  const mapped = brandLogoMap[name];
  const slugs = Array.isArray(mapped) ? mapped : mapped ? [mapped] : [];
  return slugs.map((slug) => {
    const image = `<img class="${className}" src="assets/brands/${slug}.svg" alt="" aria-hidden="true" loading="lazy" decoding="async">`;
    return withLightBadge ? `<span class="logo-badge">${image}</span>` : image;
  }).join('');
}

const pinnedNotes = [
  { name: 'Shubham', message: 'Good work grows in good company. Thanks for stopping by.', date: 'PINNED', color: '#a86bff' },
  { name: 'Shubham', message: 'Leave a note for the next curious person who finds this corner.', date: 'PINNED', color: '#45e3cc' }
];

const skillFilterNames = ['All', 'Frontend', 'Backend', 'AI & Data', 'Workflow'];
const projectFilterNames = ['All work', 'Web app', 'Open source', 'Mobile', 'AI'];
const toolFilterNames = ['All tools', 'Build', 'Design', 'AI', 'Plan', 'Ship', 'Reset'];
let activeSkillFilter = 'All';
let activeProjectFilter = 'All work';
let activeToolFilter = 'All tools';
let lastFocusedElement = null;
let lastSearchFocus = null;
let activeSearchIndex = 0;
let toastTimer;
const scenePointer = { x: 0, y: 0, active: false };

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
}

function renderFilterButtons(container, items, active, onClickName) {
  container.innerHTML = items.map((name) => `<button class="filter-chip${name === active ? ' is-active' : ''}" type="button" data-filter-value="${escapeHTML(name)}" aria-pressed="${name === active}">${escapeHTML(name)}</button>`).join('');
  container.dataset.filterName = onClickName;
}

function renderSkills() {
  const filtered = activeSkillFilter === 'All' ? skills : skills.filter((skill) => skill.category === activeSkillFilter);
  $('#skill-list').innerHTML = filtered.map((skill, index) => `<span class="skill-chip" style="animation-delay:${Math.min(index * 18, 220)}ms">${brandLogoMarkup(skill.name)}<span class="skill-chip-name">${escapeHTML(skill.name)}</span></span>`).join('');
  $('#skill-count').textContent = `${String(filtered.length).padStart(2, '0')} SKILLS`;
  $$('#skill-filters .filter-chip').forEach((button) => {
    const active = button.dataset.filterValue === activeSkillFilter;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', String(active));
  });
}

function projectVisual(project) {
  const commonTop = '<div class="mock-topbar"><i></i><i></i><i></i><span>PRODUCT PREVIEW</span></div>';
  const visuals = {
    boing: `${commonTop}<div class="mock-content"><span class="mock-kicker">A BETTER KIND OF NOTIFICATION</span><div class="mock-title">One at a time.</div><div class="mock-subtitle">Small signals. No pile-up.</div><div class="toast-demo"><span>✓</span>Changes saved, beautifully.</div></div>`,
    keythm: `${commonTop}<div class="keyboard-demo"><div class="key-score"><strong>84 <small>WPM</small></strong><span>ACCURACY 98%</span></div><div class="key-rows"><div class="key-row">${'QWERTYUIOP'.split('').map((letter, index) => `<i class="${index < 6 ? 'key-hit' : ''}">${letter}</i>`).join('')}</div><div class="key-row">${'ASDFGHJKL'.split('').map((letter, index) => `<i class="${index < 5 ? 'key-hit' : ''}">${letter}</i>`).join('')}</div><div class="key-row">${'ZXCVBNM'.split('').map((letter, index) => `<i class="${index < 3 ? 'key-hit' : ''}">${letter}</i>`).join('')}</div></div></div>`,
    nextdemy: `<div class="dashboard-demo"><div class="dashboard-sidebar"><i></i><i></i><i></i><i></i><i></i></div><div class="dashboard-main"><small>YOUR LEARNING</small><div class="dashboard-metric">Keep going.</div><div class="dashboard-chart"><svg viewBox="0 0 180 50" preserveAspectRatio="none" aria-hidden="true"><path d="M2 42 C20 39 22 35 35 37 S53 24 70 31 S91 22 106 25 S130 10 144 18 S164 9 178 5"/></svg></div><small>3 COURSES IN PROGRESS</small></div></div>`,
    finote: `<div class="expense-demo"><div class="expense-top"><span>MY OVERVIEW</span><span>•••</span></div><div class="expense-balance">$2,480.40</div><div class="expense-caption">TOTAL ACROSS 3 WALLETS</div><div class="expense-chart"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div><div class="expense-row"><span>Food &amp; coffee</span><b>− $18.40</b></div></div>`,
    venture: `${commonTop}<div class="pitch-demo"><span class="pitch-kicker">COMMUNITY PITCH ROOM</span><div class="pitch-head">An idea worth testing.</div><div class="pitch-cards"><div class="pitch-card"><i></i><span></span><span></span></div><div class="pitch-card"><i></i><span></span><span></span></div><div class="pitch-card"><i></i><span></span><span></span></div></div><span class="pitch-score">✳ 8.7 / 10 · CLEAR PROBLEM</span></div>`,
    flux: `<div class="convert-demo"><div class="convert-file">▧<span>WEBM</span></div><span class="convert-arrow">→</span><div class="convert-ready"><strong>✓ READY</strong>Processed on device<br>MP4 · 18.6 MB</div></div>`
  };
  return `<div class="project-visual" aria-hidden="true" data-visual="${project.visual}"><span class="visual-label">${escapeHTML(project.type.toUpperCase())} / 2026</span><span class="project-open">↗</span><div class="mock-window">${visuals[project.visual]}</div></div>`;
}

function renderProjects() {
  const filtered = activeProjectFilter === 'All work' ? projects : projects.filter((project) => project.category === activeProjectFilter);
  $('#project-count').textContent = `${String(filtered.length).padStart(2, '0')} PROJECT${filtered.length === 1 ? '' : 'S'}`;
  $('#project-grid').innerHTML = filtered.length ? filtered.map((project, index) => `
    <article class="project-card" data-visual="${project.visual}" data-project-id="${project.id}" style="animation-delay:${index * 45}ms">
      ${projectVisual(project)}
      <div class="project-info">
        <div class="project-info-top"><h3>${escapeHTML(project.title)}</h3><span class="project-type">${escapeHTML(project.type)}</span></div>
        <p>${escapeHTML(project.description)}</p>
        <div class="project-tags">${project.stack.map((tag) => `<span>${brandLogoMarkup(tag, 'tech-logo')}${escapeHTML(tag)}</span>`).join('')}</div>
        <div class="project-info-bottom"><button class="case-study-button" type="button" data-open-project="${project.id}">Read the case study <span>↗</span></button><div class="project-links"><button type="button" class="placeholder-link" data-placeholder-action="preview">Preview</button><button type="button" class="placeholder-link" data-placeholder-action="source">Source</button></div></div>
      </div>
    </article>`).join('') : '<div class="empty-state">No projects in this category yet.</div>';
  $$('#project-filters .filter-chip').forEach((button) => {
    const active = button.dataset.filterValue === activeProjectFilter;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', String(active));
  });
  initCardEffects($('#project-grid'));
}

function renderExperiences() {
  $('#experience-list').innerHTML = experiences.map((item, index) => `
    <article class="experience-item" data-reveal data-reveal-delay="${index === 1 ? '70' : index === 2 ? '140' : '0'}">
      <div class="experience-dates">${escapeHTML(item.dates)}</div>
      <div class="experience-main"><h3>${escapeHTML(item.role)}</h3><span class="experience-company">${escapeHTML(item.company)}</span><p>${escapeHTML(item.summary)}</p></div>
      <div class="experience-tags">${item.tags.map((tag) => `<span>${escapeHTML(tag)}</span>`).join('')}</div>
    </article>`).join('');
}

function renderPrinciples() {
  $('#process-grid').innerHTML = principles.map((item, index) => `
    <article class="process-card" data-reveal data-reveal-delay="${index === 1 ? '70' : index === 2 ? '140' : '0'}"><span class="process-number">${item.n} / 03</span><span class="process-symbol">${item.symbol}</span><h3>${escapeHTML(item.title)}</h3><p>${escapeHTML(item.body)}</p></article>`).join('');
}

function renderFeaturedArticle() {
  const article = articles.find((item) => item.featured);
  if (!article) return;
  $('#featured-article').innerHTML = `
    <div class="featured-visual" aria-hidden="true"><div class="featured-orbit"><span>${article.symbol}</span></div><span class="featured-visual-tag">FIELD NOTES / ${article.date.split(' ')[2]}</span></div>
    <div class="featured-copy"><div class="featured-meta"><span>FEATURED NOTE</span><i>·</i><span>${escapeHTML(article.date)}</span><i>·</i><span>${escapeHTML(article.read)}</span></div><h3>${escapeHTML(article.title)}</h3><p>${escapeHTML(article.excerpt)}</p><span class="featured-read">Read the note <span>↗</span></span></div>`;
  $('#featured-article').dataset.articleId = article.id;
}

function renderArticles(query = '') {
  const normalized = query.trim().toLowerCase();
  const list = articles.filter((article) => !article.featured).filter((article) => {
    const searchable = [article.title, article.excerpt, ...article.tags].join(' ').toLowerCase();
    return searchable.includes(normalized);
  });
  $('#article-grid').innerHTML = list.length ? list.map((article, index) => `
    <article class="article-card" tabindex="0" role="button" aria-label="Read: ${escapeHTML(article.title)}" data-article-id="${article.id}" style="animation-delay:${index * 45}ms">
      <div class="article-art ${article.art}" aria-hidden="true"><span>${escapeHTML(article.symbol)}</span></div>
      <span class="article-date">${escapeHTML(article.date)} · ${escapeHTML(article.read)}</span>
      <h3>${escapeHTML(article.title)}</h3><p>${escapeHTML(article.excerpt)}</p>
      <div class="article-tags">${article.tags.map((tag) => `<span>${escapeHTML(tag)}</span>`).join('')}</div>
    </article>`).join('') : '<div class="empty-state">No notes match that search. Try another phrase.</div>';
  initCardEffects($('#article-grid'));
}

function renderTools() {
  const list = activeToolFilter === 'All tools' ? tools : tools.filter((tool) => tool.category === activeToolFilter);
  $('#tool-total').textContent = `${String(list.length).padStart(2, '0')} TOOLS`;
  $('#tools-grid').innerHTML = list.map((tool, index) => `
    <a class="tool-card" href="${escapeHTML(tool.url)}" target="_blank" rel="noreferrer" style="animation-delay:${index * 28}ms">
      <span class="tool-icon" style="--tool-color:${tool.color}">${brandLogoMarkup(tool.name, 'tool-brand-logo', false) || `<span aria-hidden="true">${escapeHTML(tool.icon)}</span>`}</span>
      <span class="tool-info"><h3>${escapeHTML(tool.name)}</h3><p>${escapeHTML(tool.description)}</p></span>
      <span class="tool-category">${escapeHTML(tool.category)}</span>
    </a>`).join('');
  $$('#tool-filters .filter-chip').forEach((button) => {
    const active = button.dataset.filterValue === activeToolFilter;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', String(active));
  });
  initCardEffects($('#tools-grid'));
}

function initCardEffects(root = document) {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  $$('.project-card, .article-card, .tool-card', root).forEach((card) => {
    if (card.dataset.spotlightReady) return;
    card.dataset.spotlightReady = 'true';
    card.addEventListener('pointermove', (event) => {
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;
      card.style.setProperty('--spot-x', `${x * 100}%`);
      card.style.setProperty('--spot-y', `${y * 100}%`);
      if (card.classList.contains('project-card')) {
        card.style.setProperty('--tilt-x', `${(x - .5) * 2.2}deg`);
        card.style.setProperty('--tilt-y', `${(.5 - y) * 2.2}deg`);
      }
    });
    card.addEventListener('pointerleave', () => {
      card.style.setProperty('--spot-x', '50%');
      card.style.setProperty('--spot-y', '50%');
      card.style.setProperty('--tilt-x', '0deg');
      card.style.setProperty('--tilt-y', '0deg');
    });
  });
}

function initAmbientEffects() {
  const hero = $('.immersive-hero');
  const orb = $('#orb-stage');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (hero && orb) {
    hero.addEventListener('pointermove', (event) => {
      if (reducedMotion || event.pointerType === 'touch') return;
      const rect = hero.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;
      orb.style.setProperty('--orb-x', `${(x - .5) * 18}px`);
      orb.style.setProperty('--orb-y', `${(y - .5) * 13}px`);
    }, { passive: true });
    hero.addEventListener('pointerleave', () => {
      orb.style.setProperty('--orb-x', '0px');
      orb.style.setProperty('--orb-y', '0px');
    });
  }

  const canvas = $('#hero-canvas');
  if (!canvas) return;
  const context = canvas.getContext('2d', { alpha: true });
  if (!context) return;
  const pointer = { x: 0, y: 0, active: false };
  let width = 0;
  let height = 0;
  let ratio = 1;
  let particles = [];
  let rafId = 0;

  function resizeCanvas() {
    const rect = hero.getBoundingClientRect();
    width = rect.width;
    height = rect.height;
    ratio = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.max(1, Math.round(width * ratio));
    canvas.height = Math.max(1, Math.round(height * ratio));
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    const count = Math.max(34, Math.min(92, Math.round((width * height) / 14500)));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - .5) * .12,
      vy: (Math.random() - .5) * .12,
      r: Math.random() * 1.4 + .35,
      tone: Math.random()
    }));
    if (pointer.x === 0 && pointer.y === 0) { pointer.x = width * .66; pointer.y = height * .43; }
    drawFrame(0, true);
  }

  function drawFrame(time = 0, staticFrame = false) {
    context.clearRect(0, 0, width, height);
    const glow = context.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, Math.max(width, height) * .54);
    glow.addColorStop(0, 'rgba(168, 107, 255, 0.075)');
    glow.addColorStop(.42, 'rgba(69, 227, 204, 0.045)');
    glow.addColorStop(1, 'rgba(5, 6, 8, 0)');
    context.fillStyle = glow;
    context.fillRect(0, 0, width, height);

    if (!staticFrame && !reducedMotion) {
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < -4) p.x = width + 4;
        if (p.x > width + 4) p.x = -4;
        if (p.y < -4) p.y = height + 4;
        if (p.y > height + 4) p.y = -4;
      });
    }

    const linkDistance = 112;
    for (let i = 0; i < particles.length; i++) {
      const a = particles[i];
      for (let j = i + 1; j < particles.length; j++) {
        const b = particles[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const distance = Math.hypot(dx, dy);
        if (distance < linkDistance) {
          context.strokeStyle = `rgba(75, 184, 255, ${(1 - distance / linkDistance) * .12})`;
          context.lineWidth = .55;
          context.beginPath();
          context.moveTo(a.x, a.y);
          context.lineTo(b.x, b.y);
          context.stroke();
        }
      }
      const alpha = .23 + a.tone * .45;
      context.fillStyle = a.tone > .75 ? `rgba(255,77,207,${alpha})` : `rgba(168,107,255,${alpha})`;
      context.beginPath();
      context.arc(a.x, a.y, a.r, 0, Math.PI * 2);
      context.fill();
    }

    if (!staticFrame && !reducedMotion && !document.hidden) rafId = window.requestAnimationFrame((nextTime) => drawFrame(nextTime));
  }

  hero?.addEventListener('pointermove', (event) => {
    const rect = hero.getBoundingClientRect();
    pointer.x = event.clientX - rect.left;
    pointer.y = event.clientY - rect.top;
    pointer.active = true;
  }, { passive: true });
  hero?.addEventListener('pointerleave', () => { pointer.active = false; });
  window.addEventListener('resize', () => {
    window.cancelAnimationFrame(rafId);
    resizeCanvas();
    if (!reducedMotion) rafId = window.requestAnimationFrame((time) => drawFrame(time));
  }, { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) window.cancelAnimationFrame(rafId);
    else if (!reducedMotion) rafId = window.requestAnimationFrame((time) => drawFrame(time));
  });
  resizeCanvas();
  if (!reducedMotion) rafId = window.requestAnimationFrame((time) => drawFrame(time));
}

function initHoverCursor() {
  const cursor = $('#hover-cursor');
  const cursorLabel = $('#hover-cursor-label');
  if (!cursor || !cursorLabel) return;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!finePointer || reducedMotion) return;

  const root = document.documentElement;
  let activeTarget = null;
  let targetX = -100;
  let targetY = -100;
  let ringX = -100;
  let ringY = -100;
  let frameId = 0;

  function findHoverTarget(node) {
    let element = node;
    if (element && element.nodeType !== 1) element = element.parentElement;
    if (!element || typeof element.closest !== 'function') return null;
    if (element.closest('input, textarea, select, [contenteditable="true"]')) return null;
    return element.closest('.project-card, .article-card, .tool-card, .orb-stage, [data-cursor-label]')
      || element.closest('a[href], button:not(:disabled), [role="button"]');
  }

  function labelFor(target) {
    if (target.dataset.cursorLabel) return target.dataset.cursorLabel;
    if (target.matches('.project-card')) return 'VIEW';
    if (target.matches('.article-card')) return 'READ';
    if (target.matches('.tool-card')) return 'OPEN';
    if (target.matches('.orb-stage')) return 'ORBIT';
    if (target.matches('#site-search-toggle')) return 'SEARCH';
    if (target.matches('a[href^="mailto:"]')) return 'EMAIL';
    if (target.matches('a[target="_blank"]')) return 'VISIT';
    return target.matches('a[href^="#"]') ? 'GO' : 'CLICK';
  }

  function setTarget(next) {
    if (next === activeTarget) return;
    const wasActive = Boolean(activeTarget);
    activeTarget = next;
    cursor.classList.toggle('is-active', Boolean(next));
    cursor.classList.toggle('is-card', Boolean(next?.matches('.project-card, .article-card, .tool-card')));
    cursor.classList.toggle('is-model', Boolean(next?.matches('.orb-stage')));
    cursor.classList.remove('is-pressed');
    cursorLabel.textContent = next ? labelFor(next) : '';
    if (next && !wasActive) {
      ringX = targetX;
      ringY = targetY;
      cursor.style.setProperty('--cursor-ring-x', '0px');
      cursor.style.setProperty('--cursor-ring-y', '0px');
    }
    if (!next && frameId) {
      window.cancelAnimationFrame(frameId);
      frameId = 0;
      ringX = targetX;
      ringY = targetY;
      cursor.style.setProperty('--cursor-ring-x', '0px');
      cursor.style.setProperty('--cursor-ring-y', '0px');
    }
  }

  function animateRing() {
    frameId = 0;
    if (!activeTarget) return;
    const dx = targetX - ringX;
    const dy = targetY - ringY;
    ringX += dx * .22;
    ringY += dy * .22;
    cursor.style.setProperty('--cursor-ring-x', `${ringX - targetX}px`);
    cursor.style.setProperty('--cursor-ring-y', `${ringY - targetY}px`);
    if (Math.abs(dx) + Math.abs(dy) > .3) frameId = window.requestAnimationFrame(animateRing);
    else {
      ringX = targetX;
      ringY = targetY;
      cursor.style.setProperty('--cursor-ring-x', '0px');
      cursor.style.setProperty('--cursor-ring-y', '0px');
    }
  }

  function handlePointerMove(event) {
    if (event.pointerType === 'touch') { hideCursor(); return; }
    if (event.pointerType && event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;
    root.classList.add('custom-cursor-enabled');
    root.classList.remove('keyboard-cursor');
    targetX = event.clientX;
    targetY = event.clientY;
    cursor.style.setProperty('--cursor-x', `${targetX}px`);
    cursor.style.setProperty('--cursor-y', `${targetY}px`);
    setTarget(findHoverTarget(event.target));
    if (activeTarget && !frameId) frameId = window.requestAnimationFrame(animateRing);
  }

  function hideCursor() {
    setTarget(null);
    root.classList.remove('custom-cursor-enabled');
  }

  document.addEventListener('pointermove', handlePointerMove, { passive: true });
  window.addEventListener('pointerout', (event) => { if (!event.relatedTarget) hideCursor(); }, { passive: true });
  window.addEventListener('blur', hideCursor);
  document.addEventListener('pointerdown', () => cursor.classList.add('is-pressed'), { passive: true });
  document.addEventListener('pointerup', () => cursor.classList.remove('is-pressed'), { passive: true });
  document.addEventListener('keydown', () => {
    root.classList.add('keyboard-cursor');
    hideCursor();
  }, { passive: true });
}

function init3DWaveScenes() {
  const scenes = [
    { canvas: $('#site-wave-canvas'), kind: 'ambient' },
    { canvas: $('#hero-model-canvas'), kind: 'hero' },
    { canvas: $('#footer-model-canvas'), kind: 'footer' }
  ].filter((scene) => scene.canvas).map((scene) => ({ ...scene, ctx: scene.canvas.getContext('2d', { alpha: true }), width: 0, height: 0, ratio: 1 }));
  const activeScenes = scenes.filter((scene) => scene.ctx);
  if (!activeScenes.length) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const accentVars = ['--accent', '--accent-2', '--accent-3', '--accent-4'];
  const accents = accentVars.map((name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim());
  const fallbackAccents = ['#a86bff', '#ff4dcf', '#45e3cc', '#4bb8ff'];
  const palette = accents.every((color) => /^#[\da-f]{6}$/i.test(color)) ? accents : fallbackAccents;
  let frameId = 0;
  let lastFrame = 0;

  if (!reducedMotion) {
    window.addEventListener('pointermove', (event) => {
      if (event.pointerType === 'touch') { scenePointer.active = false; return; }
      scenePointer.x = event.clientX;
      scenePointer.y = event.clientY;
      scenePointer.active = true;
    }, { passive: true });
    window.addEventListener('pointerout', (event) => {
      if (!event.relatedTarget) scenePointer.active = false;
    }, { passive: true });
  }

  function rgba(hex, alpha) {
    const value = hex.replace('#', '');
    const number = Number.parseInt(value, 16);
    return `rgba(${(number >> 16) & 255},${(number >> 8) & 255},${number & 255},${alpha})`;
  }

  function resize(scene) {
    const rect = scene.canvas.getBoundingClientRect();
    const width = scene.kind === 'ambient' ? window.innerWidth : rect.width;
    const height = scene.kind === 'ambient' ? window.innerHeight : rect.height;
    if (!width || !height) return;
    scene.width = width;
    scene.height = height;
    scene.ratio = Math.min(window.devicePixelRatio || 1, 1.5);
    scene.canvas.width = Math.max(1, Math.round(width * scene.ratio));
    scene.canvas.height = Math.max(1, Math.round(height * scene.ratio));
    scene.ctx.setTransform(scene.ratio, 0, 0, scene.ratio, 0, 0);
  }

  function isVisible(scene) {
    if (scene.kind === 'ambient') return true;
    const rect = scene.canvas.getBoundingClientRect();
    return rect.bottom > -80 && rect.top < window.innerHeight + 80;
  }

  function drawAmbient(scene, phase) {
    const { ctx, width, height } = scene;
    ctx.clearRect(0, 0, width, height);
    const horizon = height * .34;
    const rows = 15;
    const columns = 58;
    const amplitude = Math.min(height * .065, 48);
    const rippleRadius = Math.max(70, Math.min(width, height) * .34);
    const rippleAt = (x, y) => {
      if (reducedMotion || !scenePointer.active) return 0;
      const distance = Math.hypot(x - scenePointer.x, y - scenePointer.y);
      return Math.sin(distance * .044 - phase * 2.8) * Math.exp(-distance / rippleRadius) * Math.min(17, amplitude * .48);
    };
    ctx.lineWidth = .72;
    ctx.lineCap = 'round';

    for (let row = 0; row <= rows; row++) {
      const depth = row / rows;
      ctx.beginPath();
      for (let column = 0; column <= columns; column++) {
        const nx = -.08 + (column / columns) * 1.16;
        const x = nx * width;
        const wave = Math.sin(nx * 8 + phase * .54 + depth * 4.4) * amplitude * (.42 + depth * .8)
          + Math.sin(nx * 3.1 - phase * .34 + depth * 7.2) * amplitude * .24;
        const baseY = horizon + depth * height * .7 + wave;
        const y = baseY + rippleAt(x, baseY);
        if (column === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = rgba(palette[row % 4], .055 + depth * .1);
      ctx.stroke();
    }

    const depthSteps = 22;
    const crossLines = 16;
    for (let col = 0; col <= crossLines; col++) {
      const baseX = (col / crossLines) * width;
      ctx.beginPath();
      for (let step = 0; step <= depthSteps; step++) {
        const depth = step / depthSteps;
        const ripple = Math.sin(depth * 8 + phase * .5 + col * .46) * amplitude * depth * .62;
        const x = baseX + Math.cos(depth * 6 + phase * .24 + col) * (1 - depth) * 22 + ripple * .24;
        const baseY = horizon + depth * height * .7 + Math.sin((baseX / Math.max(width, 1)) * 8 + phase * .54 + depth * 4.4) * amplitude * (.42 + depth * .8)
          + Math.sin((baseX / Math.max(width, 1)) * 3.1 - phase * .34 + depth * 7.2) * amplitude * .24;
        const y = baseY + rippleAt(x, baseY);
        if (step === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = rgba(palette[(col + 1) % 4], .045 + (col % 4) * .01);
      ctx.stroke();
    }
  }

  function surfacePoint(theta, phi, phase) {
    const travelingWave = Math.sin(theta * 5 + phase) * .17 + Math.cos(theta * 3 - phase * .7) * .075;
    const major = 1.08 + travelingWave;
    const tube = .36 + .105 * Math.sin(theta * 4 + phase * .8);
    const radius = major + tube * Math.cos(phi);
    return {
      x: radius * Math.cos(theta),
      y: tube * Math.sin(phi) + .27 * Math.sin(theta * 3 + phase) + .075 * Math.sin(phi * 2 + phase),
      z: radius * Math.sin(theta)
    };
  }

  function project(point, width, height, rotateX, rotateY, focal, camera) {
    const cosY = Math.cos(rotateY), sinY = Math.sin(rotateY);
    const cosX = Math.cos(rotateX), sinX = Math.sin(rotateX);
    const x = point.x * cosY + point.z * sinY;
    const z = -point.x * sinY + point.z * cosY;
    const y = point.y * cosX - z * sinX;
    const depth = point.y * sinX + z * cosX;
    const perspective = focal / Math.max(1.2, camera - depth);
    return { x: width * .5 + x * perspective, y: height * .5 + y * perspective, z: depth };
  }

  function drawTorus(scene, phase) {
    const { ctx, width, height, kind } = scene;
    ctx.clearRect(0, 0, width, height);
    const hero = kind === 'hero';
    const focal = Math.min(width, height) * (hero ? .76 : .68);
    let pointerTiltX = 0;
    let pointerTiltY = 0;
    if (hero && scenePointer.active && !reducedMotion) {
      const rect = scene.canvas.parentElement?.getBoundingClientRect();
      if (rect?.width && rect.height) {
        const localX = (scenePointer.x - rect.left) / rect.width;
        const localY = (scenePointer.y - rect.top) / rect.height;
        if (localX >= 0 && localX <= 1 && localY >= 0 && localY <= 1) {
          pointerTiltX = (localY - .5) * .3;
          pointerTiltY = (localX - .5) * .44;
        }
      }
    }
    const rotateX = (hero ? .92 + Math.sin(phase * .28) * .08 : .84 + Math.sin(phase * .22) * .07) + pointerTiltX;
    const rotateY = phase * (hero ? .19 : .14) + (hero ? -.26 : .18) + pointerTiltY;
    const compact = width < 480;
    const segments = hero ? (compact ? 42 : 58) : (compact ? 34 : 44);
    const tubes = hero ? (compact ? 10 : 14) : (compact ? 9 : 12);
    const camera = 4.15;
    const grid = [];

    for (let i = 0; i <= segments; i++) {
      const theta = (i / segments) * Math.PI * 2;
      const row = [];
      for (let j = 0; j <= tubes; j++) {
        const phi = (j / tubes) * Math.PI * 2;
        const point = surfacePoint(theta, phi, phase * .9);
        row.push({ world: point, screen: project(point, width, height, rotateX, rotateY, focal, camera) });
      }
      grid.push(row);
    }

    const faces = [];
    const light = { x: -.4, y: -.8, z: .7 };
    const lightLength = Math.hypot(light.x, light.y, light.z);
    for (let i = 0; i < segments; i++) {
      for (let j = 0; j < tubes; j++) {
        const a = grid[i][j], b = grid[i + 1][j], c = grid[i + 1][j + 1], d = grid[i][j + 1];
        const e1 = { x: b.world.x - a.world.x, y: b.world.y - a.world.y, z: b.world.z - a.world.z };
        const e2 = { x: d.world.x - a.world.x, y: d.world.y - a.world.y, z: d.world.z - a.world.z };
        let nx = e1.y * e2.z - e1.z * e2.y;
        let ny = e1.z * e2.x - e1.x * e2.z;
        let nz = e1.x * e2.y - e1.y * e2.x;
        const norm = Math.max(.001, Math.hypot(nx, ny, nz));
        nx /= norm; ny /= norm; nz /= norm;
        const diffuse = Math.max(0, (nx * light.x + ny * light.y + nz * light.z) / lightLength);
        const rim = Math.pow(1 - Math.abs(nz), 2) * .24;
        const lit = Math.min(1, diffuse * .82 + rim);
        faces.push({ points: [a.screen, b.screen, c.screen, d.screen], depth: (a.screen.z + b.screen.z + c.screen.z + d.screen.z) * .25, color: palette[Math.floor((i / segments) * 3.9) % 4], lit });
      }
    }
    faces.sort((a, b) => a.depth - b.depth);
    ctx.lineJoin = 'round';
    ctx.lineWidth = hero ? .72 : .62;
    for (const face of faces) {
      const alpha = (hero ? .105 : .09) + face.lit * (hero ? .16 : .13);
      ctx.beginPath();
      ctx.moveTo(face.points[0].x, face.points[0].y);
      for (let k = 1; k < face.points.length; k++) ctx.lineTo(face.points[k].x, face.points[k].y);
      ctx.closePath();
      ctx.fillStyle = rgba(face.color, alpha * (hero ? .78 : .65));
      ctx.fill();
      ctx.strokeStyle = rgba(face.color, alpha * (hero ? .9 : .72));
      ctx.stroke();
    }

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.shadowBlur = hero ? 14 : 10;
    ctx.shadowColor = rgba(palette[0], .24);
    ctx.strokeStyle = rgba(palette[2], hero ? .44 : .28);
    ctx.lineWidth = hero ? 1.05 : .82;
    for (let j = 0; j <= tubes; j += 3) {
      ctx.beginPath();
      for (let i = 0; i <= segments; i++) {
        const p = grid[i][j].screen;
        if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawScene(scene, phase) {
    if (scene.kind === 'ambient') drawAmbient(scene, phase);
    else drawTorus(scene, phase);
  }

  function drawAll(phase) {
    activeScenes.forEach((scene) => {
      if (isVisible(scene)) drawScene(scene, phase);
    });
  }

  function frame(now) {
    frameId = 0;
    if (document.hidden) return;
    if (now - lastFrame > 32) {
      lastFrame = now;
      drawAll(now * .001);
    }
    if (!reducedMotion) frameId = window.requestAnimationFrame(frame);
  }

  function start() {
    if (reducedMotion) { drawAll(0); return; }
    if (!frameId && !document.hidden) frameId = window.requestAnimationFrame(frame);
  }

  activeScenes.forEach((scene) => resize(scene));
  drawAll(0);
  if (reducedMotion) {
    const staticScenes = activeScenes.filter((scene) => scene.kind !== 'ambient');
    if ('IntersectionObserver' in window) {
      const staticSceneObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const scene = staticScenes.find((candidate) => candidate.canvas === entry.target);
          if (scene) drawScene(scene, 0);
        });
      }, { rootMargin: '80px' });
      staticScenes.forEach((scene) => staticSceneObserver.observe(scene.canvas));
    } else {
      window.addEventListener('scroll', () => {
        staticScenes.forEach((scene) => { if (isVisible(scene)) drawScene(scene, 0); });
      }, { passive: true });
    }
  }
  window.addEventListener('resize', () => {
    activeScenes.forEach((scene) => resize(scene));
    drawAll(0);
  }, { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      scenePointer.active = false;
      if (frameId) { window.cancelAnimationFrame(frameId); frameId = 0; }
    } else start();
  });
  if (!reducedMotion) start();
}

function formatDateShort(date) {
  return new Intl.DateTimeFormat('en', { month: 'short', day: '2-digit' }).format(date).toUpperCase();
}

function renderGuestbook() {
  const saved = storage.get('portfolio-guestbook', []);
  const allNotes = [...saved.slice().reverse(), ...pinnedNotes];
  const visible = allNotes.slice(0, 4);
  $('#guestbook-count').textContent = String(pinnedNotes.length + saved.length).padStart(2, '0');
  $('#pinned-notes').innerHTML = visible.map((note) => {
    const initial = escapeHTML((note.name || '?').trim().charAt(0).toUpperCase());
    const date = note.date === 'PINNED' ? 'PINNED' : formatDateShort(new Date(note.date));
    return `<article class="guest-note" style="--avatar-color:${escapeHTML(note.color || '#a86bff')}"><p class="guest-note-text">“${escapeHTML(note.message)}”</p><div class="guest-note-author"><span class="guest-avatar">${initial}</span><span>${escapeHTML(note.name)}</span><span class="guest-note-date">${escapeHTML(date)}</span></div></article>`;
  }).join('');
}

const modalBackdrop = $('#content-modal');
const modalDialog = $('.content-modal', modalBackdrop);
const modalContent = $('#modal-content');
const siteSearchBackdrop = $('#site-search-backdrop');
const siteSearchPanel = $('.site-search-panel', siteSearchBackdrop);

function showToast(message, icon = '✳') {
  const region = $('#toast-region');
  const toast = document.createElement('div');
  toast.className = 'toast-message';
  toast.innerHTML = `<span>${escapeHTML(icon)}</span>${escapeHTML(message)}`;
  region.appendChild(toast);
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(6px)';
    window.setTimeout(() => toast.remove(), 220);
  }, 3000);
}

function openContentModal(html) {
  lastFocusedElement = document.activeElement;
  modalContent.innerHTML = html;
  modalBackdrop.classList.add('is-open');
  modalBackdrop.setAttribute('aria-hidden', 'false');
  document.body.classList.add('modal-open');
  window.setTimeout(() => modalDialog.focus(), 20);
}

function closeContentModal() {
  modalBackdrop.classList.remove('is-open');
  modalBackdrop.setAttribute('aria-hidden', 'true');
  document.body.classList.toggle('modal-open', siteSearchBackdrop.classList.contains('is-open'));
  if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') lastFocusedElement.focus();
}

function projectModal(project) {
  const tags = project.stack.map((tag) => `<span>${brandLogoMarkup(tag, 'tech-logo')}${escapeHTML(tag)}</span>`).join('');
  const features = project.features.map((feature) => `<li>${escapeHTML(feature)}</li>`).join('');
  return `<div class="modal-content-inner">
    <div class="modal-eyebrow">CASE STUDY / ${escapeHTML(project.type)}</div>
    <h2 id="modal-title">${escapeHTML(project.title)}<em>.</em></h2>
    <p class="modal-lede">${escapeHTML(project.description)}</p>
    <div class="modal-tags">${tags}</div>
    <h3>The problem</h3><p>${escapeHTML(project.problem)}</p>
    <h3>The approach</h3><p>${escapeHTML(project.approach)}</p>
    <h3>What shipped</h3><ul class="modal-feature-list">${features}</ul>
    <h3>The outcome</h3><p>${escapeHTML(project.result)}</p>
    <div class="modal-actions"><button class="button button-dark" type="button" data-placeholder-action="preview">Live preview <span class="arrow">↗</span></button><button class="button button-outline" type="button" data-placeholder-action="source">View source <span class="arrow">↗</span></button></div>
    <div class="modal-footer-note">Demo case-study content — replace with your own project story and links in <code>app.js</code>.</div>
  </div>`;
}

function articleModal(article) {
  return `<div class="article-modal-top"><div class="modal-eyebrow">FIELD NOTES / ${escapeHTML(article.tags.join(' · '))}</div><h2 id="modal-title">${escapeHTML(article.title)}</h2><div class="article-modal-meta">${escapeHTML(article.date)} &nbsp;·&nbsp; ${escapeHTML(article.read)}</div></div>
    <div class="article-body">${article.body.map((paragraph, index) => index === 2 ? `<blockquote>“Make the useful thing feel obvious. Make the uncertain thing feel honest.”</blockquote><p>${escapeHTML(paragraph)}</p>` : `<p>${escapeHTML(paragraph)}</p>`).join('')}<div class="modal-footer-note">Written as sample portfolio content. Add or edit notes in <code>app.js</code>.</div></div>`;
}

function openProject(id) {
  const project = projects.find((item) => item.id === id);
  if (project) openContentModal(projectModal(project));
}

function openArticle(id) {
  const article = articles.find((item) => item.id === id);
  if (article) openContentModal(articleModal(article));
}

function getSiteSearchEntries() {
  const sections = [
    { kind: 'section', id: 'home', title: 'Home', type: 'SECTION', summary: 'The landing page and introduction.', keywords: 'Shubham Sutar product engineer' },
    { kind: 'section', id: 'about', title: 'About', type: 'SECTION', summary: 'Story, experience, and working style.' },
    { kind: 'section', id: 'work', title: 'Selected work', type: 'SECTION', summary: 'Projects, prototypes, and case studies.' },
    { kind: 'section', id: 'writing', title: 'Blog and notes', type: 'SECTION', summary: 'Writing on product craft and engineering.' },
    { kind: 'section', id: 'uses', title: 'Tools and setup', type: 'SECTION', summary: 'Software, desk gear, and daily drivers.', keywords: 'Uses gear workstation' },
    { kind: 'section', id: 'guestbook', title: 'Guestbook', type: 'SECTION', summary: 'Leave a note on the wall.' },
    { kind: 'section', id: 'process', title: 'How I work', type: 'SECTION', summary: 'A clear, collaborative product process.' },
    { kind: 'section', id: 'contact', title: 'Contact', type: 'SECTION', summary: 'Start a conversation or project.', keywords: 'Book a Call email' }
  ];
  return [
    ...sections,
    ...projects.map((item) => ({ kind: 'project', id: item.id, title: item.title, type: item.type, summary: item.description, keywords: item.stack.join(' ') })),
    ...articles.map((item) => ({ kind: 'article', id: item.id, title: item.title, type: 'NOTE', summary: item.excerpt, keywords: item.tags.join(' ') })),
    ...skills.map((item) => ({ kind: 'section', id: 'toolbox', title: item.name, type: item.category.toUpperCase(), summary: 'Skill and capability', keywords: item.category })),
    ...tools.map((item) => ({ kind: 'section', id: 'uses', title: item.name, type: item.category.toUpperCase(), summary: item.description, keywords: 'tool setup software' })),
    ...experiences.map((item) => ({ kind: 'section', id: 'experience', title: item.role, type: 'EXPERIENCE', summary: item.summary, keywords: `${item.company} ${item.tags.join(' ')}` }))
  ]; 
}

function setSearchSelection(index) {
  const results = $$('.search-result', siteSearchBackdrop);
  if (!results.length) return;
  activeSearchIndex = (index + results.length) % results.length;
  results.forEach((result, resultIndex) => {
    const selected = resultIndex === activeSearchIndex;
    result.classList.toggle('is-selected', selected);
    result.setAttribute('aria-selected', String(selected));
  });
  const activeResult = results[activeSearchIndex];
  $('#site-search-input').setAttribute('aria-activedescendant', activeResult.id);
  activeResult.scrollIntoView({ block: 'nearest' });
}

function renderSiteSearch(query = '') {
  const input = $('#site-search-input');
  const container = $('#site-search-results');
  const normalized = query.trim().toLowerCase();
  input.removeAttribute('aria-activedescendant');
  if (!normalized) {
    activeSearchIndex = 0;
    input.setAttribute('aria-expanded', 'false');
    container.innerHTML = '<div class="search-empty"><span>✳</span> Search projects, notes, skills, tools, and sections.</div>';
    return;
  }
  const matches = getSiteSearchEntries().filter((entry) => `${entry.title} ${entry.summary} ${entry.type} ${entry.keywords || ''}`.toLowerCase().includes(normalized)).slice(0, 10);
  if (!matches.length) {
    activeSearchIndex = 0;
    input.setAttribute('aria-expanded', 'false');
    container.innerHTML = '<div class="search-empty">No matches yet. Try another search.</div>';
    return;
  }
  activeSearchIndex = Math.min(activeSearchIndex, matches.length - 1);
  input.setAttribute('aria-expanded', 'true');
  container.innerHTML = matches.map((entry, index) => `
    <button class="search-result${index === activeSearchIndex ? ' is-selected' : ''}" id="site-search-option-${index}" role="option" aria-selected="${index === activeSearchIndex}" type="button" data-search-kind="${entry.kind}" data-search-id="${escapeHTML(entry.id)}" data-search-index="${index}">
      <span class="search-result-icon">${entry.kind === 'project' ? '↗' : entry.kind === 'article' ? 'Aa' : '⌕'}</span>
      <span class="search-result-copy"><strong>${escapeHTML(entry.title)}</strong><small>${escapeHTML(entry.summary)}</small></span>
      <span class="search-result-type">${escapeHTML(entry.type)}</span>
    </button>`).join('');
  input.setAttribute('aria-activedescendant', `site-search-option-${activeSearchIndex}`);
}

function openSiteSearch() {
  lastSearchFocus = document.activeElement;
  closeMoreMenu();
  closeMobileMenu();
  siteSearchBackdrop.classList.add('is-open');
  siteSearchBackdrop.setAttribute('aria-hidden', 'false');
  document.body.classList.add('modal-open');
  $('#site-search-input').value = '';
  renderSiteSearch('');
  $('#site-search-input').focus();
}

function closeSiteSearch() {
  if (!siteSearchBackdrop.classList.contains('is-open')) return;
  siteSearchBackdrop.classList.remove('is-open');
  siteSearchBackdrop.setAttribute('aria-hidden', 'true');
  $('#site-search-input').setAttribute('aria-expanded', 'false');
  $('#site-search-input').removeAttribute('aria-activedescendant');
  document.body.classList.toggle('modal-open', modalBackdrop.classList.contains('is-open'));
  const focusTarget = lastSearchFocus;
  lastSearchFocus = null;
  if (focusTarget && typeof focusTarget.focus === 'function') focusTarget.focus();
}

function activateSiteSearchResult(button) {
  if (!button) return;
  const { searchKind, searchId } = button.dataset;
  closeSiteSearch();
  if (searchKind === 'project') { openProject(searchId); return; }
  if (searchKind === 'article') { openArticle(searchId); return; }
  const target = document.getElementById(searchId);
  if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function formatClock(timeZone, options = {}) {
  return new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone, ...options }).format(new Date());
}

function getClockParts(timeZone) {
  const parts = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone }).formatToParts(new Date());
  return Object.fromEntries(parts.filter((part) => part.type !== 'literal').map((part) => [part.type, Number(part.value)]));
}

function updateClocks() {
  const homeZone = 'Asia/Kolkata';
  const targetZone = $('#timezone-select').value;
  $('#home-clock').textContent = formatClock(homeZone);
  $('#home-date').textContent = new Intl.DateTimeFormat('en', { weekday: 'short', month: 'short', day: 'numeric', timeZone: homeZone }).format(new Date());
  $('#target-clock').textContent = formatClock(targetZone);
  const cityNames = { 'America/New_York': 'NEW YORK', 'Europe/London': 'LONDON', 'Asia/Tokyo': 'TOKYO', 'Asia/Singapore': 'SINGAPORE', 'Australia/Sydney': 'SYDNEY' };
  $('#target-city').textContent = cityNames[targetZone] || targetZone.toUpperCase();
  const home = getClockParts(homeZone);
  const away = getClockParts(targetZone);
  const homeOpen = home.hour >= 9 && home.hour < 18;
  const awayOpen = away.hour >= 9 && away.hour < 18;
  const status = $('#overlap-status');
  status.classList.toggle('is-overlap', homeOpen && awayOpen);
  const message = homeOpen && awayOpen ? 'Both in working hours' : homeOpen || awayOpen ? 'Partial overlap right now' : 'Outside shared work hours';
  status.lastElementChild.textContent = message;
}

function initRevealObserver() {
  const revealItems = $$('[data-reveal]');
  if (!('IntersectionObserver' in window)) {
    revealItems.forEach((item) => item.classList.add('is-visible'));
    return;
  }
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: .12, rootMargin: '0px 0px -28px 0px' });
  revealItems.forEach((item) => observer.observe(item));
}

function updateScrollProgress() {
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollable > 0 ? window.scrollY / scrollable : 0;
  $('#scroll-progress-bar').style.width = `${Math.min(100, progress * 100)}%`;
  $('#site-header').classList.toggle('is-scrolled', window.scrollY > 20);
}

function initActiveNavigation() {
  const sections = [
    ['home', $('.immersive-hero')], ['about', $('#about')], ['work', $('#work')],
    ['writing', $('#writing')], ['uses', $('#uses')], ['guestbook', $('#guestbook')], ['process', $('#process')], ['contact', $('#contact')]
  ].filter(([, element]) => element);
  const setActive = (id) => {
    $$('[data-nav-target]').forEach((link) => link.classList.toggle('is-active', link.dataset.navTarget === id));
    $('#nav-more-toggle').classList.toggle('is-active', ['uses', 'guestbook', 'process'].includes(id));
  }; 
  setActive('home');
  if (!('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) setActive(entry.target.dataset.navSection);
    });
  }, { rootMargin: '-30% 0px -62% 0px', threshold: 0 });
  sections.forEach(([id, element]) => {
    element.dataset.navSection = id;
    observer.observe(element);
  });
}

function setMoreMenuOpen(isOpen, focusFirst = false) {
  const menu = $('#nav-more-menu');
  const button = $('#nav-more-toggle');
  if (!menu || !button) return;
  menu.hidden = !isOpen;
  button.setAttribute('aria-expanded', String(isOpen));
  if (isOpen && focusFirst) $('a', menu)?.focus();
}

function closeMoreMenu(restoreFocus = false) {
  const menu = $('#nav-more-menu');
  const button = $('#nav-more-toggle');
  if (!menu || !button) return;
  const wasOpen = !menu.hidden;
  menu.hidden = true;
  button.setAttribute('aria-expanded', 'false');
  if (restoreFocus && wasOpen) button.focus();
}

function closeMobileMenu(restoreFocus = false) {
  const menu = $('#mobile-menu');
  const button = $('#mobile-menu-toggle');
  const wasOpen = button.getAttribute('aria-expanded') === 'true';
  menu.hidden = true;
  button.setAttribute('aria-expanded', 'false');
  button.setAttribute('aria-label', 'Open navigation menu');
  if (restoreFocus && wasOpen) button.focus();
}

async function copyEmail() {
  const email = 'hello@yourname.dev';
  try {
    await navigator.clipboard.writeText(email);
  } catch {
    const helper = document.createElement('textarea');
    helper.value = email;
    helper.setAttribute('readonly', '');
    helper.style.position = 'fixed';
    helper.style.opacity = '0';
    document.body.appendChild(helper);
    helper.select();
    try { document.execCommand('copy'); } catch { /* Clipboard APIs may be disabled in preview. */ }
    helper.remove();
  }
  showToast('Email address copied — hello@yourname.dev', '⧉');
}

function init() {
  renderFilterButtons($('#skill-filters'), skillFilterNames, activeSkillFilter, 'skills');
  renderFilterButtons($('#project-filters'), projectFilterNames, activeProjectFilter, 'projects');
  renderFilterButtons($('#tool-filters'), toolFilterNames, activeToolFilter, 'tools');
  renderSkills();
  renderProjects();
  renderExperiences();
  renderPrinciples();
  renderFeaturedArticle();
  renderArticles();
  renderTools();
  renderGuestbook();
  initRevealObserver();
  initActiveNavigation();
  updateClocks();
  updateScrollProgress();
  $('#current-year').textContent = String(new Date().getFullYear());

  initAmbientEffects();
  init3DWaveScenes();
  initHoverCursor();

  document.addEventListener('click', (event) => {
    const searchToggle = event.target.closest('#site-search-toggle');
    if (searchToggle) { openSiteSearch(); return; }
    if (event.target.closest('#site-search-close')) { closeSiteSearch(); return; }
    const searchResult = event.target.closest('.search-result');
    if (searchResult) { activateSiteSearchResult(searchResult); return; }
    if (event.target === siteSearchBackdrop) { closeSiteSearch(); return; }

    const moreToggle = event.target.closest('#nav-more-toggle');
    if (moreToggle) {
      setMoreMenuOpen(moreToggle.getAttribute('aria-expanded') !== 'true');
      return;
    }
    if (event.target.closest('#nav-more-menu a')) { closeMoreMenu(true); return; }
    if (!event.target.closest('.nav-more-wrap')) closeMoreMenu();

    const filterButton = event.target.closest('.filter-chip');
    if (filterButton) {
      const value = filterButton.dataset.filterValue;
      const container = filterButton.closest('[role="group"]');
      if (container.id === 'skill-filters') { activeSkillFilter = value; renderSkills(); }
      if (container.id === 'project-filters') { activeProjectFilter = value; renderProjects(); }
      if (container.id === 'tool-filters') { activeToolFilter = value; renderTools(); }
      return;
    }

    const projectButton = event.target.closest('[data-open-project]');
    if (projectButton) { openProject(projectButton.dataset.openProject); return; }
    const projectCard = event.target.closest('.project-card');
    if (projectCard && !event.target.closest('.placeholder-link')) { openProject(projectCard.dataset.projectId); return; }
    const articleCard = event.target.closest('[data-article-id]');
    if (articleCard) { openArticle(articleCard.dataset.articleId); return; }
    const placeholder = event.target.closest('[data-placeholder-action]');
    if (placeholder) { showToast(`Add your ${placeholder.dataset.placeholderAction} URL in app.js before publishing.`, '↗'); return; }
    if (event.target.closest('.featured-article')) { openArticle(event.target.closest('.featured-article').dataset.articleId); return; }
    if (event.target.closest('#show-tools')) { document.querySelector('#uses').scrollIntoView({ behavior: 'smooth' }); return; }
    if (event.target.closest('.modal-close')) { closeContentModal(); return; }
    if (event.target === modalBackdrop) { closeContentModal(); return; }
    if (event.target.closest('#copy-email')) { copyEmail(); return; }

    if (event.target.closest('#mobile-menu-toggle')) {
      const button = $('#mobile-menu-toggle');
      const isOpen = button.getAttribute('aria-expanded') === 'true';
      button.setAttribute('aria-expanded', String(!isOpen));
      button.setAttribute('aria-label', isOpen ? 'Open navigation menu' : 'Close navigation menu');
      $('#mobile-menu').hidden = isOpen;
      return;
    }
    if (event.target.closest('#mobile-menu a')) closeMobileMenu(true);
  });

  $('.nav-more-wrap').addEventListener('focusout', (event) => {
    if (!event.currentTarget.contains(event.relatedTarget)) closeMoreMenu();
  });

  document.addEventListener('keydown', (event) => {
    const searchIsOpen = siteSearchBackdrop.classList.contains('is-open');
    if (searchIsOpen) {
      const searchInput = $('#site-search-input');
      if (event.key === 'Escape') { event.preventDefault(); closeSiteSearch(); return; }
      if (event.key === 'Tab') {
        const focusable = $$('input:not([disabled]), button:not([disabled])', siteSearchPanel);
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (!siteSearchPanel.contains(document.activeElement)) { event.preventDefault(); first?.focus(); }
        else if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
        return;
      }
      if (event.target === searchInput && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
        if ($$('.search-result', siteSearchBackdrop).length) {
          event.preventDefault();
          setSearchSelection(activeSearchIndex + (event.key === 'ArrowDown' ? 1 : -1));
        }
        return;
      }
      if (event.target === searchInput && event.key === 'Enter') {
        const selected = $$('.search-result', siteSearchBackdrop)[activeSearchIndex];
        if (selected) { event.preventDefault(); activateSiteSearchResult(selected); }
        return;
      }
      return;
    }

    if (event.key === 'Escape') {
      if (modalBackdrop.classList.contains('is-open')) { closeContentModal(); return; }
      if (!$('#nav-more-menu').hidden) { closeMoreMenu(true); return; }
      closeMobileMenu(true);
      return;
    }

    if (event.target.closest?.('#nav-more-toggle') && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
      event.preventDefault();
      const links = $$('.nav-more-menu a');
      setMoreMenuOpen(true);
      (event.key === 'ArrowDown' ? links[0] : links[links.length - 1])?.focus();
      return;
    }
    if (event.target.closest?.('#nav-more-menu')) {
      const links = $$('.nav-more-menu a');
      const current = links.indexOf(event.target.closest('a'));
      if ((event.key === 'ArrowDown' || event.key === 'ArrowUp') && links.length) {
        event.preventDefault();
        links[(current + (event.key === 'ArrowDown' ? 1 : -1) + links.length) % links.length].focus();
        return;
      }
      if (event.key === 'Home' && links.length) { event.preventDefault(); links[0].focus(); return; }
      if (event.key === 'End' && links.length) { event.preventDefault(); links[links.length - 1].focus(); return; }
    }

    const articleCard = event.target.closest?.('.article-card');
    if (articleCard && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      openArticle(articleCard.dataset.articleId);
    }
  });

  $('#site-search-input').addEventListener('input', (event) => {
    activeSearchIndex = 0;
    renderSiteSearch(event.target.value);
  });
  $('#article-search').addEventListener('input', (event) => renderArticles(event.target.value));
  $('#timezone-select').addEventListener('change', updateClocks);
  $('#guest-message').addEventListener('input', (event) => { $('#guest-char-count').textContent = `${event.target.value.length} / 180`; });

  $('#guestbook-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const name = String(formData.get('name') || '').trim();
    const message = String(formData.get('message') || '').trim();
    if (!name || !message) return;
    const saved = storage.get('portfolio-guestbook', []);
    saved.push({ name: name.slice(0, 32), message: message.slice(0, 180), date: new Date().toISOString(), color: ['#a86bff', '#ff4dcf', '#45e3cc', '#4bb8ff'][saved.length % 4] });
    storage.set('portfolio-guestbook', saved);
    event.currentTarget.reset();
    $('#guest-char-count').textContent = '0 / 180';
    renderGuestbook();
    showToast('Your note is on the wall. Thanks for leaving it here!');
  });

  $('#contact-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const name = String(formData.get('name') || '').trim();
    const email = String(formData.get('email') || '').trim();
    const kind = String(formData.get('kind') || '').trim();
    const message = String(formData.get('message') || '').trim();
    const subject = encodeURIComponent(`${kind} — from ${name}`);
    const body = encodeURIComponent(`Hi Shubham,\n\n${message}\n\n— ${name}\n${email}`);
    showToast('Opening your email app with the note ready.', '↗');
    window.location.href = `mailto:hello@yourname.dev?subject=${subject}&body=${body}`;
  });

  window.addEventListener('scroll', updateScrollProgress, { passive: true });
  window.setInterval(updateClocks, 30_000);
}

init();
