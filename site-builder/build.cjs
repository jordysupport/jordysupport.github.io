const fs = require('node:fs');
const path = require('node:path');
const { load } = require('cheerio');
const { pages, header, footer, search, esc, notFoundHtml } = require('./pages.cjs');
require('./tour.cjs');

const read = f => fs.readFileSync(path.join(__dirname, f), 'utf8');
const put = (filePath, contents) => {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, contents);
};
const data = d => JSON.stringify(d).replaceAll('<', '\\u003c');

function copyDirRecursive(src, dest) {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) copyDirRecursive(s, d);
    else fs.copyFileSync(s, d);
  }
}

const site = 'https://jordysupport.com';
const repoRoot = path.resolve(__dirname, '..');
const docsRoot = path.join(repoRoot, 'docs');
const dist = path.join(repoRoot, 'site');

// Clean output directory so removed or stale artifacts never linger
fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist, { recursive: true });

// Copy visual assets, fonts, licenses, docs/assets, docs/downloads, docs/showcase/media, and root files
copyDirRecursive(path.join(__dirname, 'static-assets'), path.join(dist, 'assets'));
copyDirRecursive(path.join(docsRoot, 'assets'), path.join(dist, 'assets'));
copyDirRecursive(path.join(docsRoot, 'downloads'), path.join(dist, 'downloads'));
copyDirRecursive(path.join(docsRoot, 'showcase', 'media'), path.join(dist, 'showcase', 'media'));

for (const rootFile of ['CNAME', 'googleca7b651b5824b2d5.html', 'llms.txt', 'robots.txt']) {
  const srcFile = path.join(docsRoot, rootFile);
  if (fs.existsSync(srcFile)) {
    fs.copyFileSync(srcFile, path.join(dist, rootFile));
  }
}

// Build search index across all public pages
const maps = Object.values(pages);
const terms = {
  '/consulting/': 'contact clients hire email rates price pricing cost website design seo hosting technology consulting business services help web support',
  '/playbooks/meeting-follow-up/': 'meeting notes recap minutes summarize action items transcription meeting follow up tasks',
  '/playbooks/content-repurpose/': 'writing blog social media content rewrite announcement posts',
  '/playbooks/research-brief/': 'research compare evidence sources questions',
  '/playbooks/knowledge-base/': 'organize notes files knowledge base',
  '/playbooks/sort-inquiries/': 'sort inquiries messages inbox queue staff requests',
  '/playbooks/website-review/': 'review homepage website copy audit rewrite cta',
  '/resources/glossary/': 'definitions vocabulary glossary meaning dictionary',
  '/getting-started/': 'beginners start here introduction first lesson agent basics demo',
  '/prompting/prompt-library/': 'prompts templates examples',
  '/showcase/': 'portfolio projects customers case studies software gis video automation flood check floodcheck websites after dark',
  '/newsletter/': 'subscribe kit signup archive newsletter prompt academy'
};

const info = maps.map(({ path: p, title, desc, section, html }) => {
  const $ = load(html);
  return {
    path: p,
    title,
    desc,
    section,
    aliases: terms[p] || '',
    keywords: $('h2,h3,strong').toArray().map(el => $(el).text()).join(' ').slice(0, 600)
  };
});

// Bundle CSS and JS
const cssFiles = [
  'style.css', 'inside.css', 'reference.css', 'media.css',
  'try.css', 'tour.css', 'tour-small.css', 'projection.css',
  'runs.css', 'motion.css', 'markdown.css'
];
const css = cssFiles.map(read).join('\n');

const jsFiles = [
  'try.js', 'runs.js', 'projection.js',
  'motion-tools.js', 'motion-sort.js', 'motion-film.js', 'motion-coast.js', 'motion.js',
  'tour.js', 'ui.js'
];
const script = 'window.indexData=' + data(info) + ';\n' + jsFiles.map(read).join(';\n');

const rum = JSON.parse(read('beam.json')).token;
const bootstrap = `(()=>{if(location.protocol==='https:'&&location.hostname==='jordysupport.com'){let s=document.createElement('script');s.src='https://static.cloudflareinsights.com/beacon.min.js';s.setAttribute('data-cf-beacon',JSON.stringify({token:'${rum}'}));s.defer=true;document.head.append(s)}})()`;

put(path.join(dist, 'assets/main.css'), css);
put(path.join(dist, 'assets/site.js'), script);

function buildJsonLd(pageObj, canonical) {
  const blocks = [];
  if (pageObj.path === '/') {
    blocks.push({
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Organization',
          '@id': `${site}/#organization`,
          name: 'Jordy Support',
          url: `${site}/`,
          email: 'jordy@jordysupport.com',
          sameAs: ['https://github.com/jordysupport', 'https://ko-fi.com/support_jordy']
        },
        {
          '@type': 'WebSite',
          '@id': `${site}/#website`,
          name: 'Jordy Support',
          url: `${site}/`,
          description: pageObj.desc,
          publisher: { '@id': `${site}/#organization` }
        }
      ]
    });
  } else {
    blocks.push({
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: pageObj.title,
      description: pageObj.desc,
      url: canonical,
      publisher: { '@type': 'Organization', name: 'Jordy Support', url: `${site}/`, email: 'jordy@jordysupport.com' }
    });
  }
  if (pageObj.softwareSchema) {
    const app = pageObj.softwareSchema;
    const sw = {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: app.name,
      description: app.description || pageObj.desc,
      url: canonical,
      operatingSystem: app.operating_system,
      applicationCategory: app.category,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      publisher: { '@type': 'Organization', name: 'Jordy Support', url: `${site}/` }
    };
    if (app.download_url) sw.downloadUrl = app.download_url;
    if (app.version) sw.softwareVersion = String(app.version);
    blocks.push(sw);
  }
  return blocks.map(b => `<script type="application/ld+json">${data(b)}</script>`).join('\n');
}

function render(pageObj, { is404 = false } = {}) {
  const headline = esc(pageObj.title) + ' | Jordy Support';
  const description = esc(pageObj.desc || '');
  const canonical = site + pageObj.path;
  const body = header + '<main tabindex="-1" id="main">' + pageObj.html + '</main>' + footer + search;

  const headMeta = is404
    ? '<meta name="robots" content="noindex">'
    : `<link rel="canonical" href="${canonical}">
<meta property="og:title" content="${headline}"><meta property="og:description" content="${description}"><meta property="og:url" content="${canonical}"><meta property="og:type" content="website"><meta property="og:image" content="${site}/assets/share.jpg"><meta property="og:image:alt" content="Jordy Support, a field guide to AI agents"><meta name="twitter:card" content="summary_large_image">
${buildJsonLd(pageObj, canonical)}`;

  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${headline}</title><meta name="description" content="${description}">
<meta name="theme-color" content="#fffaf0">
<link rel="icon" type="image/webp" href="/assets/head.webp">
${headMeta}
<link rel="preload" href="/assets/bricolage-grotesque.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/main.css?v=3">
</head><body>${body}
<script src="/assets/site.js?v=3" defer></script><script>${bootstrap}</script></body></html>`;
}

for (const p of maps) {
  const outPath = p.path === '/'
    ? path.join(dist, 'index.html')
    : path.join(dist, p.path.slice(1), 'index.html');
  put(outPath, render(p));
}

put(path.join(dist, '404.html'), render({
  path: '/404.html',
  title: 'Page not found',
  desc: 'We could not find that address on Jordy Support.',
  html: notFoundHtml()
}, { is404: true }));

put(path.join(dist, 'sitemap.xml'),
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.w3.org/2000/svg">\n'.replace('http://www.w3.org/2000/svg', 'http://www.sitemaps.org/schemas/sitemap/0.9') +
  maps.map(p => '  <url><loc>' + site + p.path + '</loc></url>').join('\n') +
  '\n</urlset>\n');

put(path.join(dist, '.nojekyll'), '');

console.log(`Built ${maps.length} pages + 404.html into ${dist}`);
