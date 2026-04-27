#!/usr/bin/env node
'use strict';

const fs   = require('fs');
const path = require('path');

// ── Dependency check ──────────────────────────────────────────────────────────
let marked;
try {
  ({ marked } = require('marked'));
} catch {
  console.error('Error: marked not found.\nRun:  npm install  (inside the dev/ directory)');
  process.exit(1);
}

// ── Theme constant ────────────────────────────────────────────────────────────
const P = '#5b0f74'; // Tsinghua purple

// ── Embedded CSS ──────────────────────────────────────────────────────────────
const CSS = `
*, *::before, *::after { margin: 0; padding: 0; box-sizing: border-box; }

body {
  font-family: -apple-system, 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
  font-size: 20px;
  background: #e8e8e8;
  color: #1a1a1a;
  overflow: hidden;
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100vw;
  height: 100vh;
}

.deck {
  width: min(100vw, calc(100vh * 4 / 3));
  height: min(100vh, calc(100vw * 3 / 4));
  position: relative;
  box-shadow: 0 4px 24px rgba(0,0,0,.14);
}

.slide {
  display: none;
  position: absolute;
  inset: 0;
  padding: 52px 72px;
  flex-direction: column;
  justify-content: center;
  background: #fff;
}
.slide.active { display: flex; }

h1 {
  font-size: 2.6em;
  font-weight: 700;
  color: ${P};
  letter-spacing: .04em;
  line-height: 1.3;
}

h2 {
  font-size: 1.9em;
  font-weight: 600;
  color: ${P};
  padding-bottom: 14px;
  border-bottom: 2px solid ${P};
  margin-bottom: 32px;
}

p {
  font-size: 1.15em;
  line-height: 1.85;
  color: #333;
  margin-bottom: 14px;
}

em { font-style: normal; color: ${P}; font-weight: 600; }

ul { list-style: none; margin-top: 4px; }
ul li {
  font-size: 1.15em;
  line-height: 1.8;
  color: #333;
  margin-bottom: 16px;
  padding-left: 22px;
  position: relative;
}
ul li::before {
  content: '▸';
  color: ${P};
  position: absolute;
  left: 0;
  font-size: .85em;
  top: 3px;
}

/* Cover slide */
.slide-cover { justify-content: center; align-items: flex-start; }
.slide-cover h1 { margin-bottom: 18px; }
.meta { font-size: 1.1em; color: #888; letter-spacing: .02em; }
.accent-bar {
  width: 48px;
  height: 4px;
  background: ${P};
  margin-bottom: 28px;
  border-radius: 2px;
}

/* Funding grid  (triggered by 3-col table with 类 in headers) */
.funding-grid { display: flex; gap: 20px; margin: 24px 0 20px; }
.funding-card {
  flex: 1;
  border: 1.5px solid #e6d5ec;
  border-radius: 8px;
  padding: 20px 24px;
  text-align: center;
}
.funding-card .level { font-size: 1.4em; font-weight: 700; color: ${P}; }
.funding-card .amount { font-size: 1em; color: #555; margin-top: 6px; }

/* Warning box  (triggered by > blockquote) */
.warning {
  border-left: 3px solid ${P};
  padding: 14px 20px;
  margin-top: 24px;
  background: #fdf9ff;
  border-radius: 0 6px 6px 0;
  font-size: .98em;
  color: #555;
  line-height: 1.7;
}

/* Slide image */
.slide-img {
  max-height: 240px;
  max-width: 70%;
  margin-top: 20px;
  border-radius: 6px;
  border: 1px solid #eee;
  display: block;
}

/* Strikethrough list item  (triggered by ~~text~~ inside - list item) */
.strike { color: #ccc; text-decoration: line-through; }
.strike::before { color: #ccc; }

/* Inline code */
code {
  font-family: 'SF Mono', 'Monaco', 'Consolas', 'Courier New', monospace;
  font-size: .86em;
  background: #f0eaf5;
  color: ${P};
  padding: 2px 6px;
  border-radius: 3px;
}

/* Fenced code block */
pre {
  background: #f8f8f8;
  border: 1px solid #eee;
  border-radius: 6px;
  padding: 16px 22px;
  margin-top: 18px;
  overflow-x: auto;
  line-height: 1.65;
}
pre code {
  background: none;
  color: #333;
  padding: 0;
  font-size: .82em;
}

/* Q&A slide */
.slide-qa {
  justify-content: center;
  align-items: center;
  text-align: center;
  gap: 16px;
}
.slide-qa h2 { font-size: 3em; border-bottom: none; margin-bottom: 0; padding-bottom: 0; }
.slide-qa p { color: #aaa; }

/* Right-panel layout  (triggered by <!-- images: right --> directive) */
.right-panel { display: flex; gap: 48px; align-items: flex-start; }
.right-panel-main { flex: 1; }
.right-panel-side {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  flex-shrink: 0;
  width: 22%;
}
.right-panel-side img { width: 100%; border-radius: 6px; border: 1px solid #eee; }
.right-panel-side .img-label { font-size: .75em; color: #aaa; letter-spacing: .03em; }

/* Progress + page number */
.progress-bar {
  position: fixed;
  bottom: 0; left: 0;
  height: 3px;
  background: ${P};
  transition: width .25s ease;
  z-index: 10;
}
.slide-num {
  position: fixed;
  bottom: 14px; right: 22px;
  font-size: .82em;
  color: #bbb;
  z-index: 10;
}

/* Author footer (shown on every slide) */
.slide-author {
  position: absolute;
  bottom: 18px;
  left: 72px;
  font-size: .72em;
  color: #bbb;
  letter-spacing: .02em;
}

/* Print: one slide per page, hide UI chrome */
@media print {
  html, body { background: white; display: block; overflow: visible; width: auto; height: auto; }
  .deck { box-shadow: none; width: 100vw; height: auto; }
  .slide {
    display: flex !important;
    position: relative;
    width: 100vw;
    height: 100vh;
    page-break-after: always;
    break-after: page;
  }
  .progress-bar, .slide-num { display: none; }
}
`.trim();

// ── Embedded JS ───────────────────────────────────────────────────────────────
const JS = `
const slides = Array.from(document.querySelectorAll('.slide'));
let cur = 0;
function show(n) {
  slides[cur].classList.remove('active');
  cur = Math.max(0, Math.min(n, slides.length - 1));
  slides[cur].classList.add('active');
  document.getElementById('bar').style.width = ((cur + 1) / slides.length * 100) + '%';
  document.getElementById('num').textContent = (cur + 1) + ' / ' + slides.length;
}
const next = () => show(cur + 1);
const prev = () => show(cur - 1);
document.addEventListener('keydown', e => {
  if (['ArrowRight', 'ArrowDown', ' ', 'PageDown'].includes(e.key)) { e.preventDefault(); next(); }
  if (['ArrowLeft',  'ArrowUp',  'PageUp'].includes(e.key))         { e.preventDefault(); prev(); }
});
document.addEventListener('click', e => {
  e.clientX > window.innerWidth / 2 ? next() : prev();
});
let tx = 0;
document.addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, { passive: true });
document.addEventListener('touchend',   e => {
  const dx = e.changedTouches[0].clientX - tx;
  if (Math.abs(dx) > 48) dx < 0 ? next() : prev();
});
show(0);
`.trim();

// ── Step 1: Split Markdown into sections ──────────────────────────────────────
//
// Conventions
//   # Title           → cover slide  (everything before the first ##)
//   ## Heading        → regular slide
//   ## Q&A / 问答     → Q&A slide    (auto-detected from heading text)
//   <!-- key: value → per-slide directive stored in section.directives
//
function splitSections(md) {
  const lines = md.split('\n');
  const sections = [];
  let cur = { title: null, type: 'normal', lines: [], directives: {} };

  for (const line of lines) {
    // HTML-comment directive  <!-- images: right -->
    const dir = line.match(/^<!--\s*([\w-]+):\s*(.+?)\s*-->$/);
    if (dir) {
      cur.directives[dir[1]] = dir[2];
      continue;
    }

    // H1 before any ## → cover (ignore leading blank lines)
    if (line.startsWith('# ') && sections.length === 0 && !cur.lines.some(l => l.trim())) {
      cur.title = line.slice(2).trim();
      cur.type  = 'cover';
      continue;
    }

    // ## → new slide
    if (line.startsWith('## ')) {
      if (cur.title !== null || cur.lines.some(l => l.trim())) sections.push(cur);
      const title = line.slice(3).trim();
      const type  = /Q\s*[&＆]\s*A|问答/i.test(title) ? 'qa' : 'normal';
      cur = { title, type, lines: [], directives: {} };
      continue;
    }

    cur.lines.push(line);
  }

  if (cur.title !== null || cur.lines.some(l => l.trim())) sections.push(cur);
  return sections;
}

// ── Step 2: Post-process generated HTML ───────────────────────────────────────
//
// Transformations applied after marked.parse():
//   <strong> → <em>            **bold** becomes purple highlight
//   <del> in <li> → .strike    ~~text~~ list items become grey strikethrough
//   <blockquote> → .warning    > blockquote becomes left-border warning box
//   <img> → .slide-img         images get the slide image style
//
function postProcess(html) {
  // **bold** → purple <em>
  html = html.replace(/<strong>([\s\S]*?)<\/strong>/g, '<em>$1</em>');

  // ~~del~~ inside list item → .strike (remove <del> tags, add class to <li>)
  html = html.replace(/<li>([\s\S]*?)<\/li>/g, (match, inner) => {
    if (!inner.includes('<del>')) return match;
    return `<li class="strike">${inner.replace(/<\/?del>/g, '')}</li>`;
  });

  // > blockquote → .warning
  html = html.replace(
    /<blockquote>\s*<p>([\s\S]*?)<\/p>\s*<\/blockquote>/g,
    '<div class="warning">$1</div>'
  );

  // images → .slide-img
  html = html.replace(/<img /g, '<img class="slide-img" ');

  return html;
}

// ── Step 3: Table → funding-grid (when applicable) ───────────────────────────
//
// A 3-column table whose header cells contain '类' or '级' is converted to the
// visual funding-grid component (coloured cards).
//
function processTables(html) {
  return html.replace(/<table>[\s\S]*?<\/table>/g, tbl => {
    const headers = [...tbl.matchAll(/<th[^>]*>([\s\S]*?)<\/th>/g)].map(m => m[1].trim());
    if (headers.length === 3 && headers.some(h => /[类级]/.test(h))) {
      const cells = [...tbl.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map(m => m[1].trim());
      return (
        '<div class="funding-grid">' +
        headers.map((lvl, i) =>
          `<div class="funding-card">` +
          `<div class="level">${lvl}</div>` +
          `<div class="amount">${cells[i] ?? ''}</div>` +
          `</div>`
        ).join('') +
        '</div>'
      );
    }
    return tbl;
  });
}

// ── Step 4: Right-panel image layout ─────────────────────────────────────────
//
// When a slide has <!-- images: right -->, all <img> elements are extracted and
// placed in a right-side panel next to the main text content.
// The alt text of each image is used as a caption label beneath it.
//
function applyRightPanel(html, directives) {
  if (directives['images'] !== 'right') return html;

  const imgTags = [...html.matchAll(/<img[^>]+>/g)].map(m => m[0]);
  if (!imgTags.length) return html;

  // Remove img tags from main text
  let textHtml = html;
  for (const img of imgTags) textHtml = textHtml.replace(img, '');

  const sideHtml = imgTags.map(img => {
    const alt   = (img.match(/alt="([^"]*)"/) || [])[1] || '';
    const label = alt ? `<span class="img-label">${esc(alt)}</span>` : '';
    return img + label;
  }).join('\n');

  return (
    `<div class="right-panel">` +
    `<div class="right-panel-main">${textHtml}</div>` +
    `<div class="right-panel-side">${sideHtml}</div>` +
    `</div>`
  );
}

// ── Step 5: Render one section to a <div class="slide"> ──────────────────────
function renderSection({ title, type, lines, directives }, author = '') {
  const mdBody = lines.join('\n').trim();
  let body = mdBody ? marked.parse(mdBody) : '';

  body = postProcess(body);
  body = processTables(body);
  body = applyRightPanel(body, directives);

  const authorTag = author ? `    <div class="slide-author">${esc(author)}</div>` : '';

  if (type === 'cover') {
    // First <p> in body becomes the subtitle / meta line
    const sub = (body.match(/<p>([\s\S]*?)<\/p>/) || [])[1] || '';
    return [
      `  <div class="slide slide-cover">`,
      `    <div class="accent-bar"></div>`,
      `    <h1>${esc(title)}</h1>`,
      sub ? `    <p class="meta">${sub}</p>` : '',
      authorTag,
      `  </div>`,
    ].filter(Boolean).join('\n');
  }

  if (type === 'qa') {
    return [
      `  <div class="slide slide-qa">`,
      `    <h2>${esc(title)}</h2>`,
      `    <p>欢迎提问</p>`,
      authorTag,
      `  </div>`,
    ].filter(Boolean).join('\n');
  }

  return [
    `  <div class="slide">`,
    `    <h2>${esc(title)}</h2>`,
    `    ${body.trim()}`,
    authorTag,
    `  </div>`,
  ].filter(Boolean).join('\n');
}

// ── Assemble final HTML document ──────────────────────────────────────────────
function buildHTML(sections, fm = {}) {
  const title  = fm.title  || 'Slides';
  const author = fm.author || '';
  const slideBlocks = sections.map(s => renderSection(s, author)).join('\n\n');
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  ${author ? `<meta name="author" content="${esc(author)}">` : ''}
  <title>${esc(title)}</title>
  <style>
${CSS}
  </style>
</head>
<body>

<div class="deck">

${slideBlocks}

</div>

<div class="progress-bar" id="bar"></div>
<div class="slide-num"    id="num"></div>

<script>
${JS}
</script>
</body>
</html>`;
}

// ── Frontmatter parser ────────────────────────────────────────────────────────
// Supports simple key: value YAML between --- fences at the top of the file.
// Example:
//   ---
//   title: My Talk
//   author: 赵禹晋
//   ---
function parseFrontmatter(md) {
  const match = md.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  if (!match) return { fm: {}, rest: md };
  const fm = {};
  for (const line of match[1].split(/\r?\n/)) {
    const colon = line.indexOf(':');
    if (colon < 0) continue;
    fm[line.slice(0, colon).trim()] = line.slice(colon + 1).trim();
  }
  return { fm, rest: md.slice(match[0].length) };
}

// ── Tiny HTML escaper ─────────────────────────────────────────────────────────
function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ── CLI ───────────────────────────────────────────────────────────────────────
const [,, inputFile, outputFile] = process.argv;

if (!inputFile || ['-h', '--help'].includes(inputFile)) {
  console.log(`
md2slides — Markdown → THU-style HTML presentation

Usage:
  node md2slides.js <input.md> [output.html]

Markdown conventions:
  # Title              Cover slide (content before the first ##)
  ## Heading           Regular slide
  ## Q&A / 问答        Q&A slide (auto-detected)
  **bold**             Purple highlight
  ~~text~~ in list     Strikethrough list item
  > blockquote         Warning box (left purple border)
  3-col table (类)     Funding grid cards
  <!-- images: right → Move all images in this slide to a right panel
                        (alt text becomes the caption label)
`);
  process.exit(0);
}

const absIn = path.resolve(inputFile);
if (!fs.existsSync(absIn)) {
  console.error(`File not found: ${absIn}`);
  process.exit(1);
}

const { fm, rest } = parseFrontmatter(fs.readFileSync(absIn, 'utf-8'));
const sections     = splitSections(rest);
const html         = buildHTML(sections, fm);
const absOut   = outputFile
  ? path.resolve(outputFile)
  : absIn.replace(/\.(md|markdown)$/i, '.html');

fs.writeFileSync(absOut, html, 'utf-8');
console.log(`✓  ${absOut}`);
