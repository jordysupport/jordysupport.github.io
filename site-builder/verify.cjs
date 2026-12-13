const fs = require('node:fs');
const path = require('node:path');
const { unzipSync, strFromU8 } = require('fflate');
const { load } = require('cheerio');

const repoRoot = path.resolve(__dirname, '..');
const siteDir = path.join(repoRoot, 'site');
const docsDir = path.join(repoRoot, 'docs');

const requiredRoutes = [
  '/',
  '/learn/',
  '/getting-started/',
  '/getting-started/choose-a-setup/',
  '/getting-started/first-agent/',
  '/fundamentals/',
  '/fundamentals/agent-loop/',
  '/fundamentals/context-memory/',
  '/fundamentals/obsidian-vaults/',
  '/fundamentals/subagents/',
  '/fundamentals/tools-mcp/',
  '/fundamentals/safety-permissions/',
  '/fundamentals/is-it-safe-to-let-ai-read-your-files/',
  '/fundamentals/why-ai-makes-things-up/',
  '/prompting/',
  '/prompting/prompt-builder/',
  '/prompting/system-instructions/',
  '/prompting/prompt-library/',
  '/prompting/ai-answers-with-sources/',
  '/automation/',
  '/automation/workflow-blueprint/',
  '/automation/reliability/',
  '/automation/ideas/',
  '/troubleshooting/',
  '/troubleshooting/terminal-basics/',
  '/troubleshooting/windows/',
  '/troubleshooting/macos/',
  '/troubleshooting/git-codespaces/',
  '/tokenomics/',
  '/resources/',
  '/resources/glossary/',
  '/resources/learning-links/',
  '/playbooks/',
  '/playbooks/research-brief/',
  '/playbooks/research-brief-example/',
  '/playbooks/meeting-follow-up/',
  '/playbooks/meeting-follow-up-example/',
  '/playbooks/content-repurpose/',
  '/playbooks/content-repurpose-example/',
  '/playbooks/knowledge-base/',
  '/playbooks/knowledge-base-example/',
  '/playbooks/sort-inquiries/',
  '/playbooks/sort-inquiries-example/',
  '/playbooks/website-review/',
  '/playbooks/website-review-example/',
  '/downloads/',
  '/tusk/',
  '/vale/',
  '/vale/demo/',
  '/newsletter/',
  '/newsletter/001/',
  '/newsletter/002/',
  '/newsletter/003/',
  '/about/',
  '/consulting/',
  '/showcase/'
];

const errors = [];
const assert = (cond, msg) => {
  if (!cond) errors.push(msg);
};

// 1. Required routes exist
for (const r of requiredRoutes) {
  const file = r === '/'
    ? path.join(siteDir, 'index.html')
    : path.join(siteDir, r.slice(1), 'index.html');
  assert(fs.existsSync(file), `Missing rendered route: ${r}`);
}

// 2. Root files & media exist
for (const rf of ['CNAME', 'googleca7b651b5824b2d5.html', 'llms.txt', 'robots.txt', 'sitemap.xml', '404.html', '.nojekyll']) {
  assert(fs.existsSync(path.join(siteDir, rf)), `Missing root file: ${rf}`);
}
for (const mf of [
  'assets/vale-demo/vale-cosmos-demo-silent.mp4',
  'assets/vale-demo/vale-cosmos-hero.webp',
  'assets/tusk/tusk-01-dashboard.webp',
  'showcase/media/aristotle.mp4'
]) {
  assert(fs.existsSync(path.join(siteDir, mf)), `Missing media file: ${mf}`);
}

// 3. Skill ZIPs exist under /downloads/<slug>-skill.zip, none under /assets/*.zip, valid structure & zero URLs
const playbookSlugs = ['research-brief', 'meeting-follow-up', 'content-repurpose', 'knowledge-base', 'sort-inquiries', 'website-review'];
for (const slug of playbookSlugs) {
  const zipPath = path.join(siteDir, 'downloads', `${slug}-skill.zip`);
  assert(fs.existsSync(zipPath), `Missing skill ZIP: downloads/${slug}-skill.zip`);
  if (fs.existsSync(zipPath)) {
    const entries = unzipSync(fs.readFileSync(zipPath));
    const names = Object.keys(entries).filter(k => !k.endsWith('/'));
    const expected = [`${slug}-skill/INSTALL.md`, `${slug}-skill/SKILL.md`].sort();
    assert(JSON.stringify(names.sort()) === JSON.stringify(expected), `Unexpected ZIP entries in ${slug}-skill.zip: ${names.join(', ')}`);
    for (const name of names) {
      const txt = strFromU8(entries[name]);
      assert(!/https?:\/\//i.test(txt), `Forbidden URL found inside ${slug}-skill.zip -> ${name}`);
      assert(!txt.includes('\u2014'), `Em dash found inside ${slug}-skill.zip -> ${name}`);
    }
  }
}

const assetsDir = path.join(siteDir, 'assets');
if (fs.existsSync(assetsDir)) {
  const badZips = fs.readdirSync(assetsDir).filter(n => n.endsWith('.zip'));
  assert(badZips.length === 0, `Forbidden ZIPs found in site/assets/: ${badZips.join(', ')}`);
}

// 4. Walk every HTML file in site/ for broken internal href/src, em-dashes, rapidapi/jord9211, and word counts
const htmlFiles = [];
function walkHtml(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walkHtml(p);
    else if (e.name.endsWith('.html')) htmlFiles.push(p);
  }
}
walkHtml(siteDir);

const brokenRefs = [];
const emDashFiles = [];
const staleBrandFiles = [];
let totalContentWords = 0;

for (const filePath of htmlFiles) {
  const rel = path.relative(siteDir, filePath).replace(/\\/g, '/');
  if (rel === 'googleca7b651b5824b2d5.html') continue;
  const html = fs.readFileSync(filePath, 'utf8');
  if (html.includes('\u2014')) emDashFiles.push(rel);
  if (/rapidapi\.com|jord9211/i.test(html)) staleBrandFiles.push(rel);

  const $ = load(html);
  const mainText = ($('#main').text() || '').replace(/\s+/g, ' ').trim();
  if (mainText) totalContentWords += mainText.split(/\s+/).length;

  $('[href], [src]').each((_, el) => {
    const attr = $(el).attr('href') !== undefined ? 'href' : 'src';
    const val = $(el).attr(attr);
    if (!val || !val.startsWith('/') || val.startsWith('//')) return;
    const clean = val.split('#')[0].split('?')[0];
    if (clean === '/') return;
    const candidateFile = path.join(siteDir, clean.slice(1));
    const candidateIndex = path.join(siteDir, clean.slice(1), 'index.html');
    if (!fs.existsSync(candidateFile) && !fs.existsSync(candidateIndex)) {
      brokenRefs.push(`${rel} [${attr}="${val}"]`);
    }
  });
}

assert(brokenRefs.length === 0, `Broken internal href/src references (${brokenRefs.length}):\n  ${brokenRefs.slice(0, 15).join('\n  ')}`);
assert(emDashFiles.length === 0, `Em dashes found in HTML: ${emDashFiles.join(', ')}`);
assert(staleBrandFiles.length === 0, `Stale rapidapi/jord9211 reference found in: ${staleBrandFiles.join(', ')}`);
assert(totalContentWords > 24000, `Content word count too low (${totalContentWords}), expected > 24,000`);

// 5. Check sitemap.xml excludes 404 and includes all required routes
const sitemap = fs.readFileSync(path.join(siteDir, 'sitemap.xml'), 'utf8');
assert(!sitemap.includes('404.html'), '404.html should not be in sitemap.xml');
for (const r of requiredRoutes) {
  assert(sitemap.includes(`<loc>https://jordysupport.com${r}</loc>`), `Route missing from sitemap.xml: ${r}`);
}

if (errors.length) {
  console.error('VERIFICATION FAILED:\n' + errors.map(e => '- ' + e).join('\n'));
  process.exit(1);
}

console.log(`VERIFICATION PASSED: ${requiredRoutes.length} routes, ${htmlFiles.length} HTML files, ${totalContentWords} total content words, 6 skill ZIPs, 0 broken links, 0 em dashes.`);
