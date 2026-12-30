// The order of an iteration over the library: dependencies first. Reads the
// imports between components (packages/ui's components and its entry
// points') and the showcase's docs pages (what each page's demos import),
// and writes docs/iteration-order.md. Run it again when parts change:
//
//   node scripts/component-order.mjs
import {
  existsSync,
  readFileSync,
  readdirSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join, normalize, sep } from 'node:path';

const walk = (dir, out = []) => {
  if (!existsSync(dir)) return out;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) walk(path, out);
    else if (entry.name.endsWith('.ts') && !entry.name.endsWith('.spec.ts'))
      out.push(path);
  }
  return out;
};
const folders = (dir) =>
  existsSync(dir)
    ? readdirSync(dir).filter((name) => statSync(join(dir, name)).isDirectory())
    : [];

// Components: folder → { entry, dir, files }.
const components = new Map();
const core = 'packages/ui/src/lib/components';
for (const name of folders(core))
  components.set(name, {
    entry: 'ui',
    dir: join(core, name),
    files: walk(join(core, name)),
  });
for (const entry of folders('packages/ui')) {
  const lib = join('packages/ui', entry, 'src/lib/components');
  if (entry === 'src') continue;
  for (const name of folders(lib)) {
    const key = components.has(name) ? `${entry}/${name}` : name;
    components.set(key, {
      entry: `ui/${entry}`,
      dir: join(lib, name),
      files: walk(join(lib, name)),
    });
  }
}

// Exported symbols → their component (imports through a package name).
const symbolOf = new Map();
for (const [name, component] of components)
  for (const file of component.files)
    for (const match of readFileSync(file, 'utf8').matchAll(
      /export\s+(?:abstract\s+)?(?:class|function|const|interface|type|enum)\s+([\wɵ$]+)/g,
    ))
      if (!symbolOf.has(match[1])) symbolOf.set(match[1], name);

/** The components a file's imports name: package imports, and (inside the library) relative ones. */
function usedBy(file, self) {
  const text = readFileSync(file, 'utf8');
  const used = new Set();
  for (const match of text.matchAll(
    /import\s*(?:type\s*)?\{([^}]*)\}\s*from\s*'@semantic-components\/ui(?:\/[\w-]+)?'/g,
  ))
    for (const raw of match[1].split(',')) {
      const symbol = raw
        .replace(/\btype\b/, '')
        .trim()
        .split(/\s+as\s+/)[0];
      const component = symbolOf.get(symbol);
      if (component && component !== self) used.add(component);
    }
  if (self)
    for (const match of text.matchAll(/from\s+'(\.\.\/[^']+)'/g)) {
      const target = normalize(join(dirname(file), match[1]));
      for (const [other, component] of components)
        if (other !== self) {
          const dir = normalize(component.dir);
          if (target === dir || target.startsWith(dir + sep)) used.add(other);
        }
    }
  return used;
}

const deps = new Map();
for (const [name, component] of components) {
  const used = new Set();
  for (const file of component.files)
    for (const other of usedBy(file, name)) used.add(other);
  deps.set(name, used);
}

// Cycles (Tarjan), then levels: 0 uses no other component; else one above
// the highest it uses.
let counter = 0;
const index = new Map();
const low = new Map();
const stack = [];
const onStack = new Set();
const groups = [];
function connect(v) {
  index.set(v, counter);
  low.set(v, counter++);
  stack.push(v);
  onStack.add(v);
  for (const w of deps.get(v)) {
    if (!index.has(w)) {
      connect(w);
      low.set(v, Math.min(low.get(v), low.get(w)));
    } else if (onStack.has(w)) low.set(v, Math.min(low.get(v), index.get(w)));
  }
  if (low.get(v) === index.get(v)) {
    const group = [];
    let w;
    do {
      w = stack.pop();
      onStack.delete(w);
      group.push(w);
    } while (w !== v);
    groups.push(group.sort());
  }
}
for (const v of deps.keys()) if (!index.has(v)) connect(v);
const groupOf = new Map();
groups.forEach((group, i) => group.forEach((v) => groupOf.set(v, i)));
const groupLevel = new Map();
function levelOf(i) {
  if (groupLevel.has(i)) return groupLevel.get(i);
  groupLevel.set(i, 0);
  let level = 0;
  for (const v of groups[i])
    for (const w of deps.get(v)) {
      const j = groupOf.get(w);
      if (j !== i) level = Math.max(level, levelOf(j) + 1);
    }
  groupLevel.set(i, level);
  return level;
}
const level = (name) => levelOf(groupOf.get(name));
const users = new Map([...components.keys()].map((k) => [k, new Set()]));
for (const [v, used] of deps) for (const w of used) users.get(w).add(v);

// The showcase's docs pages: each folder's demos, and what they use.
const docs = 'apps/showcase/src/app/pages/docs';
const pages = [];
for (const name of folders(docs)) {
  if (name === 'ai-elements') {
    for (const sub of folders(join(docs, name)))
      pages.push({
        page: `ai-elements/${sub}`,
        files: walk(join(docs, name, sub)),
      });
  } else pages.push({ page: name, files: walk(join(docs, name)) });
}
const listed = JSON.parse(
  readFileSync('apps/showcase/public/components.json', 'utf8'),
);
const category = new Map(listed.map((c) => [c.path, c.category]));
const route = (page) => {
  if (page.startsWith('ai-elements/')) return `/docs/${page}`;
  const c = category.get(page);
  const section =
    c === 'Charts'
      ? 'charts'
      : c === 'Utilities'
        ? 'utilities'
        : c === 'Recipes'
          ? 'recipes'
          : 'components';
  return `/docs/${section}/${page}`;
};
const pageOf = new Map();
const composed = [];
for (const { page, files } of pages) {
  const used = new Set();
  for (const file of files) for (const c of usedBy(file, null)) used.add(c);
  if (components.has(page)) pageOf.set(page, route(page));
  else if (files.length)
    composed.push({ page, route: route(page), used: [...used].sort() });
}
for (const p of composed)
  p.level = p.used.length ? Math.max(...p.used.map(level)) + 1 : 0;
composed.sort((a, b) => a.level - b.level || a.page.localeCompare(b.page));

// The document.
const byLevel = new Map();
for (const name of [...components.keys()].sort()) {
  const l = level(name);
  if (!byLevel.has(l)) byLevel.set(l, []);
  byLevel.get(l).push(name);
}
const cycles = groups.filter((g) => g.length > 1);
const list = (set) => ([...set].length ? [...set].sort().join(', ') : '—');
const rows = [];
rows.push(`# Iteration order

The order to go through the library in an iteration: **dependencies first**. A component is checked only once every component it uses is checked, so its review holds — it stands on parts that won't change under it. A change a later component needs in a part already checked goes in an [issue](https://github.com/gridatek/semantic-components/issues), not back into the iteration. Each component's docs page is checked with it; pages built from several components (recipes, AI elements) come after everything they use; the site's own pages last.

Generated by \`node scripts/component-order.mjs\` from the imports between components (the library's and its entry points') and what each docs page's demos import — run it again when parts change. ${components.size} components on ${byLevel.size} levels. Below the components: \`config\` and \`utils\` (the setup, \`cn\`, \`bindInput\`, the formatters…), which every level uses.
`);
if (cycles.length)
  rows.push(
    `**Checked together** (they use each other): ${cycles.map((g) => g.join(' + ')).join('; ')}.\n`,
  );
for (const [l, names] of [...byLevel].sort((a, b) => a[0] - b[0])) {
  rows.push(
    `## Level ${l} — ${l === 0 ? 'uses no other component' : `uses level ${l - 1} at most`} (${names.length})\n`,
  );
  rows.push('| | Component | Entry | Uses | Used by | Page |');
  rows.push('| --- | --- | --- | --- | --- | --- |');
  for (const name of names)
    rows.push(
      `| [ ] | ${name} | \`${components.get(name).entry}\` | ${list(deps.get(name))} | ${users.get(name).size} | ${pageOf.get(name) ?? '—'} |`,
    );
  rows.push('');
}
rows.push(`## Pages built from several components (${composed.length})

After everything they use (the level of what they use, plus one).
`);
rows.push('| | Page | After level | Uses |');
rows.push('| --- | --- | --- | --- |');
for (const p of composed)
  rows.push(
    `| [ ] | ${p.route} | ${p.level - 1 < 0 ? '—' : p.level - 1} | ${p.used.join(', ') || '—'} |`,
  );
rows.push(`
## The site's pages, last

The home page, Components, Customize, Charts, AI Elements, Typeset, the guides and the overview pages: each shows many components at once, so they come once every component is checked.
`);
writeFileSync('docs/iteration-order.md', rows.join('\n'));
console.log(
  `docs/iteration-order.md: ${components.size} components, ${byLevel.size} levels, ${composed.length} composed pages, cycles: ${cycles.map((g) => g.join('+')).join(' | ') || 'none'}`,
);
