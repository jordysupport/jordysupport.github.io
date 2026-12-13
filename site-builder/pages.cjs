const fs = require('node:fs');
const path = require('node:path');
const { loadDocPage, esc } = require('./markdown.cjs');

const docsDir = path.resolve(__dirname, '../docs');

const svg = n => fs.readFileSync(path.join(__dirname, 'node_modules/lucide-static/icons', n + '.svg'), 'utf8')
  .replace(/^[\s\S]*?<svg/, '<svg aria-hidden="true"')
  .replace(/\s+/g, ' ')
  .trim();

const img = (name, alt = '', styles = '', eager = false) =>
  `<img src="/assets/${name}.webp" alt="${esc(alt)}" class="${styles}" ${eager ? '' : 'loading="lazy"'}>`;

const link = (p, label, icon = 'arrow-right', styles = 'textlink') =>
  `<a class="${styles}" href="${p}">${label}${icon ? svg(icon) : ''}</a>`;

const external = (p, label, styles = 'textlink') =>
  `<a class="${styles}" target="_blank" rel="noreferrer" href="${esc(p)}">${label}${svg('arrow-up-right')}</a>`;

const btn = (p, t, style = 'btn') => link(p, t, 'arrow-right', style);
const tag = (text, icon = 'compass') => `<span class="tag">${svg(icon)}${text}</span>`;

const brand = `<a class="brand" href="/" aria-label="JordySupport home">${img('head', '', 'ink', true)}<span>JordySupport</span></a>`;

const mainnav = {
  Learn: [
    ['/learn/', 'All guides', 'book-open'],
    ['/getting-started/', 'Your first agent', 'compass'],
    ['/fundamentals/', 'How agents work', 'bot'],
    ['/automation/', 'Automation', 'workflow'],
    ['/troubleshooting/', 'Troubleshooting', 'life-buoy']
  ],
  Tools: [
    ['/prompting/prompt-builder/', 'Prompt builder', 'pencil-ruler'],
    ['/prompting/prompt-library/', 'Prompt library', 'copy'],
    ['/downloads/', 'Downloads', 'download'],
    ['/resources/', 'Resources', 'library-big'],
    ['/newsletter/', 'Prompt Academy', 'mail']
  ]
};

function navItem(n) {
  return `<div class="menu"><button class="nav-trigger" aria-expanded="false" aria-controls="menu-${n}">${n}${svg('chevron-down')}</button><div class="flyout" id="menu-${n}" hidden>${mainnav[n].map(([p, t, i]) => `<a href="${p}">${svg(i)}${t}</a>`).join('')}</div></div>`;
}

const header = `<a href="#main" class="skip">Skip to content</a><header class="mast"><div class="wrap mast-inner">${brand}<nav id="nav" aria-label="Main">${navItem('Learn')}<a href="/playbooks/">Playbooks</a>${navItem('Tools')}<a href="/showcase/">Showcase</a><a class="mobile-service" href="/consulting/">Work with us ${svg('arrow-up-right')}</a></nav><div class="nav-actions"><button class="square" id="search" aria-label="Search Jordy Support" aria-keyshortcuts="/">${svg('search')}</button>${link('/consulting/', 'Work with us', 'arrow-up-right', 'btn nav-cta')}<button id="open-nav" class="square" aria-label="Toggle navigation" aria-controls="nav" aria-expanded="false">${svg('menu')}${svg('x')}</button></div></div></header>`;

const footer = `<footer><div class="wrap"><div class="footer-grid"><div>${brand}<p>Made in Southwest Florida.</p><a href="mailto:jordy@jordysupport.com">jordy@jordysupport.com</a></div>${[
  ['Learn', ['/learn/', 'All guides'], ['/playbooks/', 'Playbooks'], ['/resources/glossary/', 'Glossary'], ['/newsletter/', 'Prompt Academy']],
  ['Tools', ['/prompting/prompt-builder/', 'Prompt builder'], ['/prompting/prompt-library/', 'Prompt library'], ['/downloads/', 'Downloads'], ['/troubleshooting/', 'Troubleshooting']],
  ['Studio', ['/about/', 'About us'], ['/showcase/', 'Showcase'], ['/consulting/', 'Work with us'], ['https://ko-fi.com/support_jordy', 'Support the guides']]
].map(([key, ...items]) => `<div><b>${key}</b>${items.map(([p, t]) => `<a href="${p}">${t}</a>`).join('')}</div>`).join('')}</div><div class="copyright"><span>© 2026 JordySupport LLC</span><button data-top>Back to top ${svg('arrow-up')}</button></div></div></footer>`;

const search = `<dialog id="finder" aria-labelledby="search-title"><div class="findtop"><h2 id="search-title">Search the field guide</h2><button class="square" data-close aria-label="Close search">${svg('x')}</button></div><label class="findbar">${svg('search')}<input type="search" id="term" aria-label="Search guides, tools and playbooks" autocomplete="off" placeholder="Try “meeting notes” or “automation”"></label><div id="results" aria-live="polite"></div></dialog>`;

const pages = {};
function add(pagePath, title, desc, html, section = 'Jordy Support', softwareSchema = null) {
  if (pages[pagePath]) throw new Error('Duplicate page route: ' + pagePath);
  pages[pagePath] = { path: pagePath, title, desc, html, section, softwareSchema };
}

const sectionHead = (title, action = '') => `<div class="section-head"><h2>${title}</h2>${action}</div>`;
const demo = `<button data-lesson class="demo">${svg('circle-play')}Try a demo</button>`;
function field(key, title, value, placeholder = '') {
  return `<label>${title}<textarea rows="1" name="${key}" maxlength="240" placeholder="${esc(placeholder)}">${esc(value)}</textarea></label>`;
}
function copy(id, t = 'Copy prompt') {
  return `<button class="copy btn small" data-copy="${id}">${svg('copy')}${t}</button>`;
}
function builder() {
  return `<div class="builder"><div><div class="presets" role="group" aria-label="Start with an example">${['Research', 'Writing', 'Planning'].map((s, i) => `<button data-preset="${i}" aria-pressed="${!i}">${s}</button>`).join('')}</div>${field('task', 'What do you need?', 'Compare three print shops for an event')}${field('context', 'What matters most?', 'We need 120 posters delivered by Friday')}${field('format', 'What should you get back?', 'A cost table and one recommendation')}</div><div class="built"><div class="kicker">${svg('square-pen')} Your prompt</div><p id="prompt-text">Compare three print shops for an event.</p><div>${copy('prompt-text')}<button class="textlink" data-clear>Clear</button></div></div></div>`;
}
const invite = `<div class="invite">${img('letter', '', 'ink', true)}<div><h2>Prompt Academy</h2><p>Short letters about getting better answers from AI.</p></div>${btn('/newsletter/', 'Read the letters', 'btn light')}</div>`;
const shore = `<div class="landscape" aria-hidden="true"><picture><source media="(max-width:760px)" srcset="/assets/shore-small.webp"><img alt="" src="/assets/shore.webp" fetchpriority="high" width="1983" height="793"></picture><div class="glints">${[[8, 91], [18, 96], [33, 90], [45, 94], [71, 97], [84, 95], [95, 91]].map(([x, y], i) => `<i style="left:${x}%;top:${y}%;animation-delay:-${i * .93}s"></i>`).join('')}</div></div>`;
const brush = `<svg class="brush" viewBox="0 0 300 23" preserveAspectRatio="none" aria-hidden="true"><path d="M2 17Q103 -5 264 5L292 9L270 10L296 14Q183 7 112 15L50 20L68 16L0 21L14 17Z" fill="currentColor"/></svg>`;

function pageHead(title, desc, stamp = '', art = 'map', actions = '', titleId = '') {
  return `<div class="page-head"><div class="wrap"><div>${stamp}<h1${titleId ? ` id="${esc(titleId)}"` : ''}>${esc(title)}</h1>${desc ? `<p>${esc(desc)}</p>` : ''}${actions ? `<div class="actions">${actions}</div>` : ''}</div>${art ? img(art, '', 'ink', true) : ''}</div></div>`;
}
const back = (p, t) => `<a class="back" href="${p}">${svg('arrow-left')}${t}</a>`;
function row(p, t, d = '', icon = 'arrow-right') {
  return `<a class="row" href="${p}"><span><strong>${esc(t)}</strong>${d ? `<small>${esc(d)}</small>` : ''}</span>${svg(icon)}</a>`;
}
function menuList(links, here) {
  return links.map(l => `<a href="${l.path}" ${l.path === here ? 'aria-current="page"' : ''}>${esc(l.title)}</a>`).join('');
}
const paper = (mainHtml, sidebarHtml) =>
  `<div class="wrap paper"><div class="content">${mainHtml}</div><aside>${sidebarHtml}</aside></div>`;

const supportOutro = `<aside class="support-outro"><p>All guides and downloads are free, with no signup required. <a href="/playbooks/">Find a task to try</a> or <a href="mailto:jordy@jordysupport.com">send us a correction</a>.</p></aside>`;

// Playbooks catalog (6 playbooks with permanent /downloads/<slug>-skill.zip URLs)
const playbooksMeta = [
  { slug: 'research-brief', image: 'research', title: 'Research a topic', description: 'Compare sources and make a decision.' },
  { slug: 'meeting-follow-up', image: 'meeting', title: 'Sum up a meeting', description: 'Pull out decisions, owners, and deadlines.' },
  { slug: 'content-repurpose', image: 'content', title: 'Repurpose content', description: 'Turn one announcement into two useful drafts.' },
  { slug: 'knowledge-base', image: 'notes', title: 'Organize notes', description: 'Build a library you can ask questions about.' },
  { slug: 'sort-inquiries', image: 'letter', title: 'Sort inquiries', description: 'Give your team a clear order for replies.' },
  { slug: 'website-review', image: 'map', title: 'Review a homepage', description: 'Find gaps in your message before launch.' }
].map(b => ({
  ...b,
  path: `/playbooks/${b.slug}/`,
  examplePath: `/playbooks/${b.slug}-example/`,
  zipPath: `/downloads/${b.slug}-skill.zip`,
  zipName: `${b.slug}-skill.zip`
}));

const cards = (count = 6) =>
  `<div class="books ${count === 4 ? 'four' : ''}">${playbooksMeta.slice(0, count).map((b, i) => `<a class="playcard color-${i}" href="${b.path}"><div>${img(b.image, '', 'ink', true)}${svg('arrow-up-right')}</div><${count === 4 ? 'h3' : 'h2'}>${b.title}</${count === 4 ? 'h3' : 'h2'}><p>${b.description}</p></a>`).join('')}</div>`;

// 1. Homepage (/)
add('/', 'Learn to put AI agents to work', 'Free, practical lessons on AI agents. Build a prompt, try an interactive exercise, and take a playbook into your everyday work.', `
<section class="hero">${shore}<div class="wrap"><div class="intro"><h1>Put AI agents<br>to <span>work.${brush}</span></h1><p>Learn to research, write, and automate everyday tasks with free guides and interactive lessons.</p><div class="actions">${btn('/getting-started/', 'Start learning')}${demo}</div></div></div></section>
<section class="wrap section task-section">${sectionHead('Pick a playbook', link('/playbooks/', 'All playbooks'))}${cards(4)}</section>
<section class="builder-area"><div class="wrap section">${tag('Prompt builder', 'pencil-ruler')}<h2>Give your agent a clear job.</h2><p class="lead">Change any detail below. Copy the finished prompt into your AI tool.</p>${builder()}</div></section>
<section class="wrap section" id="showcase"><div class="t-banner">${img('scene-0', '')}<div><div class="t-label">${svg('moon')} Studio showcase</div><h2>The studio<br><em>after dark.</em></h2><p>Tour eight websites, run a sample job, and see how a short film gets made.</p><a class="t-cta" href="/showcase/">Enter the studio ${svg('arrow-right')}</a></div></div><div class="endline">Have a project in mind? ${link('/consulting/', 'Work with us', 'arrow-up-right')}</div></section>
<section class="wrap foot-invite">${invite}</section>`);

// 2. Guides rendered directly from docs/
const guideSpecs = [
  { path: '/getting-started/', file: 'getting-started/index.md', group: 'Getting started', title: 'Start here', art: 'map', hasDemo: true },
  { path: '/getting-started/choose-a-setup/', file: 'getting-started/choose-a-setup.md', group: 'Getting started', title: 'Choose your setup', art: 'map' },
  { path: '/getting-started/first-agent/', file: 'getting-started/first-agent.md', group: 'Getting started', title: 'Your first agent', art: 'map' },

  { path: '/fundamentals/', file: 'fundamentals/index.md', group: 'How agents work', title: 'How agents work', art: 'map' },
  { path: '/fundamentals/agent-loop/', file: 'fundamentals/agent-loop.md', group: 'How agents work', title: 'The agent loop', art: 'map' },
  { path: '/fundamentals/context-memory/', file: 'fundamentals/context-memory.md', group: 'How agents work', title: 'Context and memory', art: 'map' },
  { path: '/fundamentals/obsidian-vaults/', file: 'fundamentals/obsidian-vaults.md', group: 'How agents work', title: 'A vault for your agent', art: 'notes' },
  { path: '/fundamentals/subagents/', file: 'fundamentals/subagents.md', group: 'How agents work', title: 'Subagents', art: 'map' },
  { path: '/fundamentals/tools-mcp/', file: 'fundamentals/tools-mcp.md', group: 'How agents work', title: 'Tools and connections', art: 'map' },
  { path: '/fundamentals/safety-permissions/', file: 'fundamentals/safety-permissions.md', group: 'How agents work', title: 'Permissions and safety', art: 'map' },
  { path: '/fundamentals/is-it-safe-to-let-ai-read-your-files/', file: 'fundamentals/is-it-safe-to-let-ai-read-your-files.md', group: 'How agents work', title: 'Sharing files with AI', art: 'map' },
  { path: '/fundamentals/why-ai-makes-things-up/', file: 'fundamentals/why-ai-makes-things-up.md', group: 'How agents work', title: 'Why AI makes things up', art: 'research' },

  { path: '/prompting/', file: 'prompting/index.md', group: 'Prompting', title: 'Write a clear prompt', art: 'meeting' },
  { path: '/prompting/system-instructions/', file: 'prompting/system-instructions.md', group: 'Prompting', title: 'Project instructions', art: 'meeting' },
  { path: '/prompting/ai-answers-with-sources/', file: 'prompting/ai-answers-with-sources.md', group: 'Prompting', title: 'Answers with sources', art: 'research' },
  { path: '/prompting/prompt-library/', file: 'prompting/prompt-library.md', group: 'Prompting', title: 'Prompt library', art: 'notes' },

  { path: '/automation/', file: 'automation/index.md', group: 'Automation', title: 'Automation basics', art: 'map' },
  { path: '/automation/workflow-blueprint/', file: 'automation/workflow-blueprint.md', group: 'Automation', title: 'Plan a workflow', art: 'map' },
  { path: '/automation/reliability/', file: 'automation/reliability.md', group: 'Automation', title: 'Make it reliable', art: 'map' },
  { path: '/automation/ideas/', file: 'automation/ideas.md', group: 'Automation', title: 'Workflow ideas', art: 'map' },

  { path: '/troubleshooting/', file: 'troubleshooting/index.md', group: 'Troubleshooting', title: 'Fix it in order', art: 'research' },
  { path: '/troubleshooting/terminal-basics/', file: 'troubleshooting/terminal-basics.md', group: 'Troubleshooting', title: 'Terminal basics', art: 'research' },
  { path: '/troubleshooting/windows/', file: 'troubleshooting/windows.md', group: 'Troubleshooting', title: 'Windows guide', art: 'research' },
  { path: '/troubleshooting/macos/', file: 'troubleshooting/macos.md', group: 'Troubleshooting', title: 'macOS guide', art: 'research' },
  { path: '/troubleshooting/git-codespaces/', file: 'troubleshooting/git-codespaces.md', group: 'Troubleshooting', title: 'Git and Codespaces', art: 'research' },

  { path: '/tokenomics/', file: 'tokenomics.md', group: 'Reference', title: 'Tokens and limits', art: 'notes' },
  { path: '/resources/glossary/', file: 'resources/glossary.md', group: 'Reference', title: 'Glossary', art: 'notes' }
];

const guideGroups = [...new Set(guideSpecs.map(g => g.group))];
const loadedGuides = guideSpecs.map(spec => ({
  ...spec,
  doc: loadDocPage(docsDir, spec.file)
}));

const topicSidebar = (group, here) =>
  `<h2>${esc(group)}</h2>${menuList(loadedGuides.filter(g => g.group === group), here)}${link('/learn/', 'All guides')}`;

const footerAction = guidePath =>
  `<button data-finish="${guidePath}" class="btn light small" aria-pressed="false">${svg('check')}<span>Mark complete</span></button>`;

for (let i = 0; i < loadedGuides.length; i++) {
  const g = loadedGuides[i];
  const next = loadedGuides[i + 1];
  const doc = g.doc;
  const pageTitle = doc.title || g.title;
  const desc = doc.description || '';
  const leadSubtitle = doc.leadHtml ? '' : desc;
  const headHtml = doc.leadHtml
    ? `<div class="page-head"><div class="wrap"><div>${back('/learn/', g.group)}<h1${doc.titleId ? ` id="${esc(doc.titleId)}"` : ''}>${esc(pageTitle)}</h1>${doc.leadHtml}${doc.actionsHtml || g.hasDemo ? `<div class="actions">${doc.actionsHtml}${g.hasDemo ? demo : ''}</div>` : ''}</div>${img(g.art, '', 'ink', true)}</div></div>`
    : pageHead(pageTitle, leadSubtitle, back('/learn/', g.group), g.art, g.hasDemo ? demo : '', doc.titleId);

  const outroHtml = doc.meta.hide_support_outro ? '' : supportOutro;
  const bodyHtml = doc.contentHtml + outroHtml +
    `<div class="next">${footerAction(g.path)}${next ? link(next.path, 'Next guide') : link('/playbooks/', 'Try a playbook')}</div>`;

  add(g.path, pageTitle, desc, headHtml + paper(bodyHtml, topicSidebar(g.group, g.path)), 'Guide · ' + g.group, doc.meta.software_schema || null);
}

// 3. /learn/ index
const learnDesc = 'Pick a skill, try the prompt, then check the result. Your completed guides are saved in this browser.';
const groupsListHtml = guideGroups.map((groupName, i) =>
  `<section class="topic" id="topic-${i}"><h2>${esc(groupName)}</h2>${loadedGuides.filter(g => g.group === groupName).map(g => `<div class="learn-row" data-guide="${g.path}">${row(g.path, g.doc.title || g.title, g.doc.description)}</div>`).join('')}</section>`
).join('');
add('/learn/', 'Field guides', learnDesc,
  pageHead('Learn at your own pace.', learnDesc, tag('Field guides'), 'map', demo) +
  paper(groupsListHtml, `<h2>Your progress</h2><p id="progress-count"></p><progress id="meter" aria-label="Completed guides" max="${loadedGuides.length}" value="0"></progress>${guideGroups.map((g, i) => `<a href="#topic-${i}">${esc(g)}</a>`).join('')}`));

// 4. /prompting/prompt-builder/ (Interactive Builder + full docs/prompting/prompt-builder.md content)
{
  const pbDoc = loadDocPage(docsDir, 'prompting/prompt-builder.md');
  const pbDesc = pbDoc.description || 'Describe a real job in three lines. We’ll turn it into instructions you can paste into your AI tool.';
  add('/prompting/prompt-builder/', pbDoc.title || 'Prompt builder', pbDesc,
    pageHead('Build a prompt.', pbDesc, tag('Prompt builder', 'pencil-ruler'), 'meeting') +
    `<section class="wrap section">${builder()}<div class="endline">Looking for a starting point? ${link('/prompting/prompt-library/', 'Browse prompts')}</div><div class="builder-guide-divider content">${pbDoc.contentHtml}</div></section>`,
    'Tool');
}

// 5. /playbooks/ index + 6 Playbooks + 6 Worked Examples (full Markdown from docs/playbooks/*.md)
{
  const plDoc = loadDocPage(docsDir, 'playbooks/index.md');
  const libIntro = plDoc.description || 'Choose a task to get practical steps, a reusable prompt, and a worked example you can check.';
  add('/playbooks/', 'Playbooks', libIntro,
    pageHead('Pick a playbook.', libIntro, tag('Task library', 'book-open'), 'notes') +
    `<section class="wrap section">${cards(6)}<div class="endline">Want to keep a copy? ${link('/downloads/', 'Get the downloads')}</div></section>`);
}

const downloadBook = b =>
  `<a class="textlink" download="${b.zipName}" href="${b.zipPath}">${svg('download')}Save playbook (.zip)</a>`;

for (const b of playbooksMeta) {
  const pbDoc = loadDocPage(docsDir, `playbooks/${b.slug}.md`);
  const exDoc = loadDocPage(docsDir, `playbooks/${b.slug}-example.md`);
  const sidebar = `<h2>More playbooks</h2>${menuList(playbooksMeta, b.path)}${downloadBook(b)}`;
  const exSidebar = `<h2>More playbooks</h2>${menuList(playbooksMeta, b.examplePath)}${downloadBook(b)}`;

  const pbHead = `<div class="page-head"><div class="wrap"><div>${back('/playbooks/', 'Playbooks')}<h1${pbDoc.titleId ? ` id="${esc(pbDoc.titleId)}"` : ''}>${esc(pbDoc.title || b.title)}</h1>${pbDoc.leadHtml || `<p>${esc(pbDoc.description)}</p>`}<div class="actions">${btn(b.examplePath, 'See a worked example')}<a class="btn light" download="${b.zipName}" href="${b.zipPath}">${svg('download')}Download ZIP</a></div></div>${img(b.image, '', 'ink', true)}</div></div>`;
  const pbBody = pbDoc.contentHtml + supportOutro + `<div class="next">${downloadBook(b)}${link(b.examplePath, 'Worked example')}</div>`;
  add(b.path, pbDoc.title || b.title, pbDoc.description, pbHead + paper(pbBody, sidebar), 'Playbook', pbDoc.meta.software_schema || null);

  const exHead = `<div class="page-head"><div class="wrap"><div>${back(b.path, b.title)}<h1${exDoc.titleId ? ` id="${esc(exDoc.titleId)}"` : ''}>${esc(exDoc.title || (b.title + ' in practice'))}</h1>${exDoc.leadHtml || `<p>${esc(exDoc.description)}</p>`}<div class="actions">${btn(b.path, 'Open playbook')}</div></div>${img(b.image, '', 'ink', true)}</div></div>`;
  const exBody = exDoc.contentHtml + supportOutro + `<div class="next">${downloadBook(b)}${link(b.path, 'Back to the playbook')}</div>`;
  add(b.examplePath, exDoc.title || (b.title + ' in practice'), exDoc.description, exHead + paper(exBody, exSidebar), 'Example');
}

// 6. Resources (/resources/, /resources/learning-links/)
const resSidebar = `<h2>Keep exploring</h2>${menuList([
  { path: '/learn/', title: 'All guides' },
  { path: '/playbooks/', title: 'Playbooks' },
  { path: '/downloads/', title: 'Downloads' },
  { path: '/newsletter/', title: 'Prompt Academy' }
], '')}`;

{
  const resDoc = loadDocPage(docsDir, 'resources/index.md');
  add('/resources/', resDoc.title || 'Resources', resDoc.description,
    pageHead(resDoc.title || 'Resources', resDoc.description, tag('Resources', 'library-big'), 'notes', '', resDoc.titleId) +
    paper(resDoc.contentHtml + supportOutro, resSidebar),
    'Resources');
}

{
  const llDoc = loadDocPage(docsDir, 'resources/learning-links.md');
  add('/resources/learning-links/', llDoc.title || 'Learning links', llDoc.description,
    pageHead(llDoc.title || 'Learning links', llDoc.description, back('/resources/', 'Resources'), 'research', '', llDoc.titleId) +
    paper(llDoc.contentHtml + supportOutro, resSidebar),
    'Resources');
}

// 7. Downloads (/downloads/) using permanent /downloads/<slug>-skill.zip URLs
{
  const dlDoc = loadDocPage(docsDir, 'downloads/index.md');
  const dlIntro = dlDoc.description || 'Save a playbook to use in your own notes, or try a piece of software from our studio. All six playbooks are free to download without an account.';
  const filesList = playbooksMeta.map(b =>
    `<div class="ref-download"><a class="ref-book" href="${b.path}">${img(b.image, '', 'ink')}<span><strong>${esc(b.title)}</strong><small>${esc(b.description)}</small></span></a><a class="textlink" aria-label="Download ${esc(b.title)} as a ZIP file" download="${b.zipName}" href="${b.zipPath}">${svg('download')}ZIP</a></div>`
  ).join('');
  const softwareHtml = `<section class="ref-block" id="software"><h2>Software</h2><p>Check the setup guide first. Some features use outside services with their own accounts and costs.</p>${row('/vale/', 'VALE for Windows', 'Try a voice interface with captions and four visual fields.')}${row('/tusk/', 'TUSK for web studios', 'Run a sales tracker on your computer with sample businesses.')}</section>`;
  add('/downloads/', 'Downloads', dlIntro,
    pageHead('Take a copy.', dlIntro, tag('Downloads', 'download'), 'skiff') +
    paper(
      `<section class="ref-block" id="playbooks"><h2>Playbook skills</h2><p>Each ZIP contains a playbook and installation instructions. Open a title to read it here, or choose ZIP to save a copy.</p>${filesList}</section>${softwareHtml}`,
      `<h2>On this page</h2><a href="#playbooks">Playbook skills</a><a href="#software">Software</a><h2>Before you install</h2><a href="/vale/demo/">Watch the VALE demo</a><a href="/fundamentals/safety-permissions/">Review permissions</a>`),
    'Downloads');
}

// 8. Software pages (/tusk/, /vale/, /vale/demo/) rendered from full docs/*.md
{
  const tuskDoc = loadDocPage(docsDir, 'tusk/index.md');
  const tuskHead = `<div class="page-head"><div class="wrap"><div>${back('/downloads/', 'Downloads')}<h1${tuskDoc.titleId ? ` id="${esc(tuskDoc.titleId)}"` : ''}>${esc(tuskDoc.title)}</h1>${tuskDoc.leadHtml}${tuskDoc.actionsHtml ? `<div class="actions">${tuskDoc.actionsHtml}</div>` : ''}</div>${img('notes', '', 'ink', true)}</div></div>`;
  const tuskSidebar = `<h2>Related guides</h2><a href="/troubleshooting/terminal-basics/">Terminal basics</a><a href="/troubleshooting/git-codespaces/">Git and project files</a><h2>Other editions</h2>${external('https://tuskcrm.com/', 'Hosted TUSK')}`;
  add('/tusk/', tuskDoc.title, tuskDoc.description, tuskHead + paper(tuskDoc.contentHtml, tuskSidebar), 'Software', tuskDoc.meta.software_schema || null);
}

{
  const valeDoc = loadDocPage(docsDir, 'vale/index.md');
  const valeHead = `<div class="page-head"><div class="wrap"><div>${back('/downloads/', 'Downloads')}<h1${valeDoc.titleId ? ` id="${esc(valeDoc.titleId)}"` : ''}>${esc(valeDoc.title)}</h1>${valeDoc.leadHtml}${valeDoc.actionsHtml ? `<div class="actions">${valeDoc.actionsHtml}</div>` : ''}</div>${img('head', '', 'ink', true)}</div></div>`;
  const zipUrl = valeDoc.meta.software_schema?.download_url || 'https://github.com/jordysupport/jordysupport.github.io/releases/latest/download/VALE-Windows-x64.zip';
  const valeSidebar = `<h2>Release files</h2>${external('https://github.com/jordysupport/jordysupport.github.io/releases/latest', 'Latest release notes')}${external(zipUrl, 'Windows preview')}${external(zipUrl + '.sha256', 'SHA-256 checksum')}<h2>More to explore</h2><a href="/vale/demo/">Watch COSMOS</a><a href="/troubleshooting/windows/">Windows file help</a>`;
  add('/vale/', valeDoc.title, valeDoc.description, valeHead + paper(valeDoc.contentHtml + supportOutro, valeSidebar), 'Software', valeDoc.meta.software_schema || null);
}

{
  const demoDoc = loadDocPage(docsDir, 'vale/demo.md');
  const demoHead = `<div class="page-head"><div class="wrap"><div>${back('/vale/', 'VALE for Windows')}<h1${demoDoc.titleId ? ` id="${esc(demoDoc.titleId)}"` : ''}>${esc(demoDoc.title)}</h1>${demoDoc.leadHtml}${demoDoc.actionsHtml ? `<div class="actions">${demoDoc.actionsHtml}</div>` : ''}</div>${img('head', '', 'ink', true)}</div></div>`;
  const demoSidebar = `<h2>Try VALE</h2><a href="/vale/">Installation and controls</a><a href="/downloads/">All downloads</a>${external('https://github.com/jordysupport/jordysupport.github.io/releases/latest', 'Release notes')}`;
  add('/vale/demo/', demoDoc.title, demoDoc.description, demoHead + paper(demoDoc.contentHtml + supportOutro, demoSidebar), 'Software');
}

// 9. Prompt Academy (/newsletter/ & dynamic /newsletter/NNN/)
{
  const nlDir = path.join(docsDir, 'newsletter');
  const issueFiles = fs.readdirSync(nlDir)
    .filter(f => /^\d+\.md$/.test(f))
    .sort((a, b) => Number(b.replace('.md', '')) - Number(a.replace('.md', '')));

  const issues = issueFiles.map(fileName => {
    const num = fileName.replace('.md', '');
    const doc = loadDocPage(docsDir, `newsletter/${fileName}`);
    let pubDate = '';
    let bodyHtml = doc.contentHtml;
    const dateLineMatch = bodyHtml.match(/^\s*<p>Issue\s*#\d+\s*·\s*([^<]+)<\/p>\s*/i);
    if (dateLineMatch) {
      pubDate = dateLineMatch[1].trim();
      bodyHtml = bodyHtml.slice(dateLineMatch[0].length);
    }
    return {
      number: num,
      path: `/newsletter/${num}/`,
      title: doc.title,
      desc: doc.description,
      pubDate,
      bodyHtml
    };
  });

  const nlDoc = loadDocPage(docsDir, 'newsletter/index.md');
  const nlIntro = nlDoc.description || 'Short letters about getting useful answers from AI. Each recap includes a small experiment you can run in your own chat.';
  const signup = `<section id="subscribe" class="ref-signup">
    <h2>Get the next letter</h2>
    <p id="kit-info">The archive is free to read. If you subscribe, Kit receives your email address to send Prompt Academy. You can unsubscribe from any issue.</p>
    <form class="signup-form" method="post" action="https://app.kit.com/forms/9786057/subscriptions" target="_blank" rel="noreferrer noopener">
      <label for="kit-email">Email address</label>
      <div><input id="kit-email" class="signup-input" type="email" name="email_address" autocomplete="email" placeholder="you@example.com" aria-describedby="kit-info" required>
      <button type="submit" class="btn signup-button">Subscribe ${svg('arrow-up-right')}</button></div>
      <p role="status" class="signup-status" hidden></p>
    </form></section>`;

  add('/newsletter/', 'Prompt Academy', nlIntro,
    pageHead('Prompt Academy', nlIntro, tag('Newsletter', 'mail'), 'letter', link('#subscribe', 'Get letters by email', 'arrow-down')) +
    paper(
      `<section class="ref-block"><h2>Issue archive</h2>${issues.map(l => row(l.path, '#' + l.number + ' · ' + l.title, l.pubDate)).join('')}</section>${signup}`,
      `<h2>Practice between letters</h2><a href="/prompting/">Write a clearer request</a><a href="/prompting/prompt-builder/">Build your prompt</a><a href="/playbooks/">Pick a playbook</a>`),
    'Newsletter');

  for (const l of issues) {
    const issueHead = pageHead(l.title, l.desc, back('/newsletter/', 'Prompt Academy'), 'letter');
    const issueKicker = l.pubDate
      ? `<p class="kicker ref-issue">Issue #${esc(l.number)} · ${esc(l.pubDate)}</p>`
      : `<p class="kicker ref-issue">Issue #${esc(l.number)}</p>`;
    const issueSidebar = `<h2>More issues</h2>${issues.filter(k => k.number !== l.number).map(k => `<a href="${k.path}">#${esc(k.number)} · ${esc(k.title)}</a>`).join('')}${link('/newsletter/#subscribe', 'Get future letters')}`;
    add(l.path, l.title, l.desc, issueHead + paper(issueKicker + l.bodyHtml, issueSidebar), 'Prompt Academy · Issue ' + l.number);
  }
}

// 10. About (/about/) from docs/about.md
{
  const abDoc = loadDocPage(docsDir, 'about.md');
  add('/about/', abDoc.title || 'About JordySupport', abDoc.description,
    pageHead(abDoc.title || 'About Jordy Support', abDoc.description, tag('The studio', 'compass'), 'skiff', btn('/getting-started/', 'Start with a guide'), abDoc.titleId) +
    paper(abDoc.contentHtml, `<h2>Visit the studio</h2><a href="/consulting/">Work with us</a><a href="/newsletter/">Prompt Academy</a><a href="/downloads/">Free downloads</a>${external('https://ko-fi.com/support_jordy', 'Support the guides')}`),
    'Studio');
}

// 11. Consulting (/consulting/)
{
  const serviceDesc = 'We build AI workflows, websites, and tools for small businesses. Show us one task that takes too much of your day.';
  const work = [
    ['AI agents and automation', 'When the same details move from an inbox to a spreadsheet to a quote, we can build a workflow that pulls them together. You choose what needs a human check.', 'workflow'],
    ['Web design and hosting', 'We build sites around the decision a visitor needs to make. That might mean exploring a home, putting together a catering request, or finding the right service. We can also handle hosting and search visibility.', 'panels-top-left'],
    ['Technology support', 'Bring a problem with the tools you already use. We can help you compare options, fix a handoff, or plan a change with your team.', 'messages-square']
  ];
  const contact = `<section class="contact"><h2>What’s taking up your time?</h2><p>Tell us what you do now and where you get stuck. We’ll discuss scope and pricing privately by email.</p><a class="email" href="mailto:jordy@jordysupport.com">jordy@jordysupport.com ${svg('arrow-up-right')}</a><details><summary>Help me draft an inquiry ${svg('plus')}</summary><form id="inquiry"><label>What do you need help with?<select name="service">${work.map(w => `<option>${w[0]}</option>`).join('')}<option>Something else</option></select></label><label>How does it work today?<textarea maxlength="650" required name="current" rows="3" placeholder="We type every quote request into a spreadsheet by hand."></textarea></label><label>What would you like to change?<textarea maxlength="450" required name="goal" rows="2" placeholder="I’d like the team to start with a draft they can verify."></textarea></label><div class="actions"><button class="btn small">Open email draft ${svg('mail')}</button><button class="textlink" type="button" data-draft>Copy draft</button></div><small>Opens your email app. You review and send it yourself. Leave out sensitive details.</small></form></details></section>`;
  add('/consulting/', 'Work with us', serviceDesc,
    pageHead('Work with us.', serviceDesc, tag('Jordy Support studio', 'briefcase-business'), 'skiff', `<a class="btn" href="#contact">Start a conversation ${svg('arrow-down')}</a>${link('/showcase/', 'See our work')}`) +
    `<section class="wrap section service-list">${work.map(([n, d, i]) => `<article>${svg(i)}<h2>${n}</h2><p>${d}</p></article>`).join('')}</section><div class="contact-area" id="contact"><div class="wrap">${img('letter', '', 'ink')}${contact}</div></div>`,
    'Studio');
}

// 404 helper
function notFoundHtml() {
  return pageHead('Page not found', "We couldn't find that address. Try one of these pages or use the search above.", tag('404', 'compass'), 'skiff', btn('/', 'Go home')) +
    `<section class="wrap section slim">${[
      ['/', 'Home', 'Start at the main field guide and interactive demo.'],
      ['/getting-started/', 'Start here', 'Choose a setup and run your first small task.'],
      ['/playbooks/', 'Playbooks', 'Six repeatable tasks with examples and free downloads.'],
      ['/downloads/', 'Downloads', 'Save a playbook ZIP or explore VALE and TUSK.'],
      ['/troubleshooting/', 'Troubleshooting', 'Isolate what went wrong in order.']
    ].map(([p, t, d]) => row(p, t, d)).join('')}</section>`;
}

module.exports = {
  pages,
  header,
  footer,
  search,
  esc,
  svg,
  img,
  link,
  external,
  btn,
  tag,
  demo,
  add,
  sectionHead,
  builder,
  field,
  copy,
  pageHead,
  back,
  row,
  paper,
  invite,
  notFoundHtml
};
