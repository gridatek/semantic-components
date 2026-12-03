// A docs page's Markdown version, from its prerendered HTML (for llms.txt,
// as Base UI's: docs/seo.md). The page's own content — what the router
// outlet shows — as Markdown: headings, text, lists, tables, code. A demo
// becomes its title, its description and its whole code, read from its
// container file (the page shows a long one's first lines only). What only
// works on the page (buttons, icons, badges, the previous / next links) is
// left out.
import { parseDocument } from 'htmlparser2';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const BLOCK = new Set(
  'address article aside blockquote details dd div dl dt fieldset figcaption figure footer form h1 h2 h3 h4 h5 h6 header hr li main nav ol p pre section summary table ul'.split(
    ' ',
  ),
);
const SKIP = new Set(
  'button svg script style template noscript iframe input select textarea canvas video audio img app-page-nav app-component-badges app-dev-only'.split(
    ' ',
  ),
);
const LANGUAGES = {
  typescript: 'ts',
  'angular-ts': 'ts',
  'angular-html': 'html',
  javascript: 'js',
  shell: 'sh',
  bash: 'sh',
};

/** Each demo container's code, by its selector (`app-…-demo-container`). */
export function demoCodes(pagesDir) {
  const codes = new Map();
  const walk = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) walk(path);
      else if (entry.name.endsWith('-container.ts')) {
        const source = readFileSync(path, 'utf8');
        const selector = source.match(
          /selector: '(app-[\w-]+-container)'/,
        )?.[1];
        const code = templateLiteral(source, 'readonly code = `');
        if (selector && code) codes.set(selector, code);
      }
    }
  };
  walk(pagesDir);
  return codes;
}

/** The template literal after `start` (as scripts/sync-demo-code.mjs escapes it). */
function templateLiteral(source, start) {
  const at = source.indexOf(start);
  if (at < 0) return null;
  let out = '';
  for (let i = at + start.length; i < source.length; i++) {
    const char = source[i];
    if (char === '\\') {
      out += source[++i];
      continue;
    }
    if (char === '`') return out;
    out += char;
  }
  return null;
}

/** The page's Markdown, with a front matter (title, description, url). */
export function pageMarkdown(html, { url, origin, codes }) {
  const document = parseDocument(html);
  const outlet = find(
    document,
    (node) => node.name === 'router-outlet' && within(node, 'main'),
  );
  const content = outlet && nextElement(outlet);
  if (!content) return null;

  const meta = (name) =>
    find(document, (node) => node.name === 'meta' && node.attribs.name === name)
      ?.attribs.content ?? '';
  const title = text(find(content, (node) => node.name === 'h1')).trim();
  const context = { url, origin, codes };
  const body = blocks(content, context).join('\n\n');
  const front = [
    '---',
    `title: ${title}`,
    `description: ${meta('description')}`,
    `url: ${url}`,
    '---',
  ].join('\n');
  return `${front}\n\n${body.replace(/\n{3,}/g, '\n\n').trim()}\n`;
}

// --- The DOM ---

const elements = (node) =>
  (node.children ?? []).filter(
    (child) =>
      child.type === 'tag' || child.type === 'script' || child.type === 'style',
  );

function find(node, test) {
  for (const child of node.children ?? []) {
    if (child.type === 'tag' && test(child)) return child;
    const found = find(child, test);
    if (found) return found;
  }
  return null;
}

function within(node, name) {
  for (let parent = node.parent; parent; parent = parent.parent) {
    if (parent.name === name) return true;
  }
  return false;
}

function nextElement(node) {
  for (let next = node.next; next; next = next.next) {
    if (next.type === 'tag') return next;
  }
  return null;
}

function text(node) {
  if (!node) return '';
  if (node.type === 'text') return node.data;
  return (node.children ?? []).map(text).join('');
}

const hidden = (node) =>
  SKIP.has(node.name) ||
  node.attribs['aria-hidden'] === 'true' ||
  'hidden' in node.attribs ||
  /(^|\s)sr-only(\s|$)/.test(node.attribs.class ?? '');

const isBlock = (node) =>
  node.type === 'tag' && (BLOCK.has(node.name) || node.name.includes('-'));

// --- Blocks ---

function blocks(node, context) {
  const out = [];
  let inline = '';
  const flush = () => {
    const paragraph = inline.replace(/\s+/g, ' ').trim();
    if (paragraph) out.push(paragraph);
    inline = '';
  };
  for (const child of node.children ?? []) {
    if (child.type === 'text') inline += child.data;
    else if (child.type !== 'tag' || hidden(child)) continue;
    else if (isBlock(child)) {
      flush();
      out.push(...block(child, context));
    } else inline += inlines(child, context);
  }
  flush();
  return out.filter(Boolean);
}

function block(node, context) {
  const name = node.name;
  // A demo: its title, its description, its whole code.
  const code = context.codes.get(name);
  if (code !== undefined) return demo(node, code, context);
  // An install command: its tabs fill in in the browser only. Its packages:
  // its attribute, or an entry point's library (bound, not an attribute).
  if (name === 'app-package-manager-install') {
    let packages = node.attribs.packages;
    for (let parent = node.parent; !packages && parent; parent = parent.parent)
      if (parent.name === 'app-entry-install')
        packages = parent.attribs.library;
    return packages ? ['```sh\nnpm install ' + packages + '\n```'] : [];
  }

  if (/^h[1-6]$/.test(name)) {
    const heading = inlineText(node, context);
    return heading ? [`${'#'.repeat(Number(name[1]))} ${heading}`] : [];
  }
  if (
    name === 'p' ||
    name === 'summary' ||
    name === 'dt' ||
    name === 'figcaption'
  ) {
    const paragraph = inlineText(node, context);
    return paragraph ? [paragraph] : [];
  }
  if (name === 'pre') return [fence(node)];
  if (name === 'ul' || name === 'ol') return [list(node, context)];
  if (name === 'table') return [table(node, context)];
  if (name === 'hr') return ['---'];
  if (name === 'blockquote')
    return [blocks(node, context).join('\n\n').replace(/^/gm, '> ')];
  return blocks(node, context);
}

function demo(node, code, context) {
  const out = [];
  // Its title and description: above its box (`scFrame`), not the demo's own.
  const outside = (child) => {
    for (
      let parent = child.parent;
      parent && parent !== node;
      parent = parent.parent
    ) {
      // In its box, or in what the page leaves out (the dev-only box).
      if (parent.attribs && ('scframe' in parent.attribs || hidden(parent)))
        return false;
    }
    return true;
  };
  const title = find(
    node,
    (child) => /^h[1-6]$/.test(child.name) && outside(child),
  );
  if (title) out.push(`### ${inlineText(title, context)}`);
  const description = find(
    node,
    (child) => child.name === 'p' && outside(child),
  );
  if (description) {
    const paragraph = inlineText(description, context);
    if (paragraph) out.push(paragraph);
  }
  out.push('```ts\n' + code.replace(/\n+$/, '') + '\n```');
  return out;
}

/** A code block: its lines (`code-block-line`) or its text, in a fence. */
function fence(pre) {
  const language = pre.attribs.language ?? '';
  const lang = LANGUAGES[language] ?? language;
  const lines = [];
  const collect = (node) => {
    for (const child of node.children ?? []) {
      if (
        child.type === 'tag' &&
        child.attribs['data-slot'] === 'code-block-line'
      ) {
        const content = find(
          child,
          (n) => n.attribs['data-slot'] === 'code-block-line-content',
        );
        lines.push(text(content ?? child));
      } else collect(child);
    }
  };
  collect(pre);
  const code = (lines.length ? lines.join('\n') : text(pre)).replace(
    /\n+$/,
    '',
  );
  return '```' + (lang || guess(code)) + '\n' + code + '\n```';
}

/** A code block's language when the page binds it (no attribute): a guess. */
function guess(code) {
  const start = code.trimStart();
  if (start.startsWith('<')) return 'html';
  if (/^@(import|source|theme|custom-variant|layer)\b/m.test(start))
    return 'css';
  if (/^(npm|pnpm|yarn|bun|npx|ng) /.test(start)) return 'sh';
  if (/^[{[]/.test(start)) return 'json';
  if (
    /^(import|export|const|let|readonly|@Component|@Directive|providers)\b/m.test(
      start,
    )
  )
    return 'ts';
  return '';
}

function list(node, context, depth = 0) {
  const ordered = node.name === 'ol';
  return elements(node)
    .filter((item) => item.name === 'li' && !hidden(item))
    .map((item, i) => {
      const marker = ordered ? `${i + 1}.` : '-';
      const nested = elements(item).filter(
        (child) => child.name === 'ul' || child.name === 'ol',
      );
      const own = {
        ...item,
        children: item.children.filter((child) => !nested.includes(child)),
      };
      const first = blocks(own, context).join(' ');
      const sub = nested
        .map((child) => list(child, context, depth + 1))
        .join('\n');
      const indent = '  '.repeat(depth);
      return `${indent}${marker} ${first}` + (sub ? `\n${sub}` : '');
    })
    .join('\n');
}

function table(node, context) {
  const rows = [];
  const collect = (parent) => {
    for (const child of elements(parent)) {
      if (child.name === 'tr') {
        rows.push(
          elements(child)
            .filter((cell) => cell.name === 'th' || cell.name === 'td')
            .map((cell) => inlineText(cell, context).replace(/\|/g, '\\|')),
        );
      } else collect(child);
    }
  };
  collect(node);
  if (!rows.length) return '';
  const width = Math.max(...rows.map((row) => row.length));
  const line = (row) =>
    `| ${Array.from({ length: width }, (_, i) => row[i] ?? '').join(' | ')} |`;
  return [
    line(rows[0]),
    line(rows[0].map(() => '---')),
    ...rows.slice(1).map(line),
  ].join('\n');
}

// --- Inline ---

function inlineText(node, context) {
  return (node.children ?? [])
    .map((child) =>
      child.type === 'text'
        ? child.data
        : child.type === 'tag'
          ? inlines(child, context)
          : '',
    )
    .join('')
    .replace(/\s+/g, ' ')
    .trim();
}

function inlines(node, context) {
  if (hidden(node)) return '';
  const inner = () => inlineText(node, context);
  switch (node.name) {
    case 'code':
    case 'kbd':
    case 'samp': {
      const value = text(node).replace(/\s+/g, ' ').trim();
      return value ? '`' + value + '`' : '';
    }
    case 'strong':
    case 'b': {
      const value = inner();
      return value ? `**${value}**` : '';
    }
    case 'em':
    case 'i': {
      const value = inner();
      return value ? `_${value}_` : '';
    }
    case 'br':
      return ' ';
    case 'a': {
      const value = inner();
      const href = node.attribs.href;
      if (!href || !value) return value;
      return `[${value}](${absolute(href, context)})`;
    }
    default:
      return inner();
  }
}

function absolute(href, { url, origin }) {
  if (href.startsWith('#')) return url + href;
  if (href.startsWith('/')) return origin + href;
  return href;
}
