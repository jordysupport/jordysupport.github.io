const fs = require('node:fs');
const path = require('node:path');
const yaml = require('js-yaml');
const { Marked } = require('marked');
const { load } = require('cheerio');

const esc = s => String(s)
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;');

const svgIcon = name => fs.readFileSync(path.join(__dirname, 'node_modules/lucide-static/icons', name + '.svg'), 'utf8')
  .replace(/^[\s\S]*?<svg/, '<svg aria-hidden="true"')
  .replace(/\s+/g, ' ')
  .trim();

const PLUS_SVG = svgIcon('plus');
const COPY_SVG = svgIcon('copy');
const ARROW_RIGHT_SVG = svgIcon('arrow-right');
const ARROW_UP_RIGHT_SVG = svgIcon('arrow-up-right');
const CHECK_SVG = svgIcon('check');

function parseFrontmatter(raw) {
  const norm = raw.replace(/\r\n/g, '\n');
  const m = norm.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) return { meta: {}, body: norm };
  const meta = yaml.load(m[1]) || {};
  return { meta, body: m[2] };
}

function slugifyHeading(text) {
  return text
    .toLowerCase()
    .replace(/<[^>]+>/g, '')
    .replace(/['’`]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function splitIndentedBlocks(md) {
  const lines = md.split('\n');
  const out = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const detMatch = line.match(/^(\?\?\?\+?)\s+([a-zA-Z0-9_-]+)\s+"([^"]+)"\s*$/);
    const admMatch = line.match(/^!!!\s+([a-zA-Z0-9_-]+)\s+"([^"]+)"\s*$/);

    if (detMatch || admMatch) {
      const isDetails = Boolean(detMatch);
      const open = detMatch ? detMatch[1] === '???+' : false;
      const kind = isDetails ? detMatch[2] : admMatch[1];
      const title = isDetails ? detMatch[3] : admMatch[2];
      i++;
      const bodyLines = [];
      while (i < lines.length) {
        const cur = lines[i];
        if (cur.startsWith('    ')) {
          bodyLines.push(cur.slice(4));
          i++;
        } else if (cur.trim() === '') {
          let k = i + 1;
          while (k < lines.length && lines[k].trim() === '') k++;
          if (k < lines.length && lines[k].startsWith('    ')) {
            bodyLines.push('');
            i++;
          } else {
            break;
          }
        } else {
          break;
        }
      }
      const innerHtml = renderMarkdownBody(bodyLines.join('\n'));
      if (isDetails) {
        out.push(`<details class="md-details"${open ? ' open' : ''}><summary>${esc(title)}${PLUS_SVG}</summary><div class="md-details-body">\n${innerHtml}\n</div></details>`);
      } else {
        out.push(`<div class="md-callout md-callout-${esc(kind)}"><div class="md-callout-title">${esc(title)}</div>\n${innerHtml}\n</div>`);
      }
      continue;
    }

    const divOpen = line.match(/^<div([^>]*)\smarkdown(?:\s*=\s*"1")?([^>]*)>\s*$/i);
    if (divOpen) {
      const attrs = (divOpen[1] + divOpen[2]).trim();
      i++;
      const innerLines = [];
      let depth = 1;
      while (i < lines.length && depth > 0) {
        const cur = lines[i];
        if (/^\s*<div\b/i.test(cur)) depth++;
        if (/^\s*<\/div>\s*$/i.test(cur)) {
          depth--;
          if (depth === 0) {
            i++;
            break;
          }
        }
        innerLines.push(cur);
        i++;
      }
      const innerHtml = renderMarkdownBody(innerLines.join('\n'));
      out.push(`<div ${attrs}>\n${innerHtml}\n</div>`);
      continue;
    }

    out.push(line);
    i++;
  }

  return out.join('\n');
}

function preprocessInlineButtons(md) {
  return md.replace(/\[([^\]]+)\]\(([^)]+)\)\{\s*([^}]+)\s*\}/g, (_, label, href, attrs) => {
    return `<a href="${esc(href)}" data-md-attr="${esc(attrs)}">${esc(label)}</a>`;
  });
}

function makeMarked() {
  const marked = new Marked({ gfm: true, breaks: false });
  marked.use({
    renderer: {
      heading({ tokens, depth }) {
        let html = this.parser.parseInline(tokens);
        let id = '';
        html = html.replace(/\s*\{\s*#([a-zA-Z0-9_-]+)\s*\}\s*$/, (_, customId) => {
          id = customId;
          return '';
        });
        if (!id) id = slugifyHeading(html);
        return `<h${depth}${id ? ` id="${esc(id)}"` : ''}>${html}</h${depth}>\n`;
      },
      code({ text, lang }) {
        let title = '';
        if (lang) {
          const tm = lang.match(/title="([^"]+)"/);
          if (tm) title = tm[1];
        }
        const head = `<div class="md-codeblock-head${title ? '' : ' md-codeblock-head--plain'}">${title ? `<span>${esc(title)}</span>` : ''}<button type="button" class="md-copy-btn" data-copy-code>${COPY_SVG}<span>Copy</span></button></div>`;
        return `<div class="md-codeblock">${head}<pre><code>${esc(text)}</code></pre></div>\n`;
      }
    }
  });
  return marked;
}

const markedInstance = makeMarked();

function renderMarkdownBody(md) {
  const withButtons = preprocessInlineButtons(md);
  const withBlocks = splitIndentedBlocks(withButtons);
  return markedInstance.parse(withBlocks);
}

function resolveDocHref(rawHref, relMdPath) {
  if (!rawHref) return rawHref;
  const trimmed = rawHref.trim();
  if (trimmed.startsWith('#') || trimmed.startsWith('mailto:') || trimmed.startsWith('tel:') || trimmed.startsWith('javascript:')) {
    return trimmed;
  }
  if (trimmed.startsWith('https://jordysupport.com/') || trimmed.startsWith('http://jordysupport.com/')) {
    const u = new URL(trimmed);
    return u.pathname + u.search + u.hash;
  }
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed;
  }
  const hashIdx = trimmed.indexOf('#');
  const basePart = hashIdx >= 0 ? trimmed.slice(0, hashIdx) : trimmed;
  const hashPart = hashIdx >= 0 ? trimmed.slice(hashIdx) : '';
  if (!basePart) return hashPart;

  if (basePart.startsWith('/')) {
    return basePart + hashPart;
  }

  const baseDir = path.posix.dirname(relMdPath.replace(/\\/g, '/'));
  const dirPrefix = baseDir === '.' ? '' : baseDir;
  let norm = path.posix.normalize(dirPrefix ? `${dirPrefix}/${basePart}` : basePart);
  norm = norm.replace(/^(\.\.\/)+/, '');

  if (norm === 'index.md') norm = '/';
  else if (norm.endsWith('/index.md')) norm = '/' + norm.slice(0, -'index.md'.length);
  else if (norm.endsWith('.md')) norm = '/' + norm.slice(0, -'.md'.length) + '/';
  else norm = '/' + norm;

  return norm + hashPart;
}

function postprocessHtml(html, relMdPath) {
  const $ = load(html, null, false);

  // Strip inline scripts authored for old MkDocs page (handled centrally in ui.js)
  $('script').remove();

  // Normalize all links and button attr lists
  $('a[href]').each((_, el) => {
    const $a = $(el);
    const rawHref = $a.attr('href') || '';
    const resolved = resolveDocHref(rawHref, relMdPath);
    $a.attr('href', resolved);

    const isExternal = /^https?:\/\//i.test(resolved);
    if (isExternal) {
      $a.attr('target', '_blank');
      $a.attr('rel', 'noreferrer');
    }

    if (/\.zip($|[?#])/i.test(resolved) && !isExternal) {
      const filename = path.posix.basename(resolved.split('#')[0].split('?')[0]);
      if (!$a.attr('download')) $a.attr('download', filename);
    }

    const attrList = $a.attr('data-md-attr');
    if (attrList) {
      $a.removeAttr('data-md-attr');
      const isPrimary = attrList.includes('.md-button--primary');
      const isButton = attrList.includes('.md-button');
      if (isButton) {
        $a.removeClass('md-button md-button--primary');
        $a.addClass(isPrimary ? 'btn' : 'btn light');
        if (isPrimary) {
          $a.append(isExternal ? ARROW_UP_RIGHT_SVG : ARROW_RIGHT_SVG);
        }
      }
    } else if ($a.hasClass('md-button')) {
      const isPrimary = $a.hasClass('md-button--primary');
      $a.removeClass('md-button md-button--primary');
      $a.addClass(isPrimary ? 'btn' : 'btn light');
      if (isPrimary && !$a.find('svg').length) {
        $a.append(isExternal ? ARROW_UP_RIGHT_SVG : ARROW_RIGHT_SVG);
      }
    }
  });

  // Wrap tables in scrollable container
  $('table').each((_, el) => {
    const $t = $(el);
    if (!$t.parent().hasClass('md-table-wrap')) {
      $t.wrap('<div class="md-table-wrap"></div>');
    }
  });

  // Style task-list checkboxes cleanly without disabled input elements
  $('ul').each((_, ul) => {
    const $ul = $(ul);
    const checks = $ul.find('> li > input[type="checkbox"]');
    if (!checks.length) return;
    $ul.addClass('md-checklist');
    checks.each((__, inp) => {
      const $inp = $(inp);
      const checked = $inp.is('[checked]');
      $inp.replaceWith(`<span class="md-checkbox${checked ? ' is-checked' : ''}" aria-hidden="true">${CHECK_SVG}</span>`);
    });
  });

  return $.html();
}

function extractLeadSection(rawBody, relMdPath) {
  let body = rawBody.replace(/\r\n/g, '\n').trimStart();
  let kicker = '';
  let title = '';
  let titleId = '';
  let leadHtml = '';
  let actionsHtml = '';

  const heroMatch = body.match(/^<div class="([^"]*\b(?:playbook-hero|vale-hero|vale-demo-hero|tusk-hero|hero)\b[^"]*)"(?:\s+markdown)?\s*>\s*\n([\s\S]*?)\n<\/div>\s*\n*/i);
  if (heroMatch) {
    const heroMd = heroMatch[2];
    body = body.slice(heroMatch[0].length).trimStart();

    const renderedHero = postprocessHtml(renderMarkdownBody(heroMd), relMdPath);
    const $h = load(renderedHero, null, false);
    const $kicker = $h('.kicker').first();
    if ($kicker.length) {
      kicker = $kicker.text().trim();
      $kicker.remove();
    }
    const $h1 = $h('h1').first();
    if ($h1.length) {
      title = $h1.text().trim();
      titleId = $h1.attr('id') || '';
      $h1.remove();
    }
    const $btns = $h('a.btn');
    if ($btns.length) {
      actionsHtml = $btns.toArray().map(b => load(b, null, false).html()).join('');
      $btns.each((_, b) => {
        const $p = $h(b).parent();
        $h(b).remove();
        if ($p.is('p') && !$p.text().trim() && !$p.children().length) $p.remove();
      });
    }
    leadHtml = $h.html().trim();
    return { kicker, title, titleId, leadHtml, actionsHtml, restMd: body };
  }

  // No hero div: check for optional leading <span class="kicker">...</span> and # H1
  const kickerMatch = body.match(/^<span class="kicker">([^<]+)<\/span>\s*\n+/i);
  if (kickerMatch) {
    kicker = kickerMatch[1].trim();
    body = body.slice(kickerMatch[0].length).trimStart();
  }
  const h1Match = body.match(/^#\s+([^\n]+)\n+/);
  if (h1Match) {
    let rawTitle = h1Match[1].trim();
    rawTitle = rawTitle.replace(/\s*\{\s*#([a-zA-Z0-9_-]+)\s*\}\s*$/, (_, id) => {
      titleId = id;
      return '';
    });
    title = rawTitle.trim();
    body = body.slice(h1Match[0].length).trimStart();
  }

  return { kicker, title, titleId, leadHtml, actionsHtml, restMd: body };
}

function loadDocPage(docsDir, relMdPath) {
  const fullPath = path.join(docsDir, relMdPath);
  const raw = fs.readFileSync(fullPath, 'utf8');
  const { meta, body } = parseFrontmatter(raw);
  const lead = extractLeadSection(body, relMdPath);
  const contentHtml = postprocessHtml(renderMarkdownBody(lead.restMd), relMdPath);

  return {
    meta,
    kicker: lead.kicker,
    title: lead.title || meta.title || '',
    titleId: lead.titleId,
    description: meta.description || '',
    leadHtml: lead.leadHtml,
    actionsHtml: lead.actionsHtml,
    contentHtml
  };
}

module.exports = {
  loadDocPage,
  parseFrontmatter,
  renderMarkdownBody,
  postprocessHtml,
  esc
};
