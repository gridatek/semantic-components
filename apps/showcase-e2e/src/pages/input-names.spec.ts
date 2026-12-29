import { expect, test } from '@playwright/test';
import { globSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * An input is never named like an attribute its element has: written in a
 * template it stays in the DOM, and the browser reads it as HTML's
 * (docs/principles/component-design-principles.md, "Input Names Aren't HTML
 * Attributes"). Plain files: no page.
 */
const root = join(__dirname, '../../../../packages/ui');

/** Every element's. */
const GLOBAL =
  'accesskey autocapitalize autofocus contenteditable dir draggable enterkeyhint exportparts hidden inert inputmode is itemid itemprop itemref itemscope itemtype lang nonce part popover role slot spellcheck style tabindex title translate writingsuggestions';

/** An element's own, less those a part takes to mean the same (a slider's `step`). */
const OWN: Record<string, string> = {
  a: 'download hreflang ping referrerpolicy rel target',
  audio: 'autoplay controls loop muted preload',
  button: 'command commandfor form popovertarget popovertargetaction',
  canvas: 'height width',
  caption: 'align',
  col: 'align span width',
  colgroup: 'align span width',
  details: 'open',
  dialog: 'closedby open',
  div: 'align',
  fieldset: 'form',
  form: 'action autocomplete enctype method novalidate target',
  h1: 'align',
  h2: 'align',
  h3: 'align',
  h4: 'align',
  hr: 'align color noshade size width',
  iframe: 'align allow frameborder height loading scrolling width',
  img: 'align border crossorigin decoding fetchpriority height hspace ismap loading sizes srcset usemap vspace width',
  input: 'align capture dirname form height list popovertarget size width',
  legend: 'align',
  li: 'type',
  meter: 'high low optimum',
  ol: 'compact reversed start type',
  option: 'label selected',
  p: 'align',
  pre: 'width',
  select: 'form size',
  svg: 'fill height stroke viewbox width',
  table: 'align border cellpadding cellspacing frame rules summary width',
  tbody: 'align valign',
  td: 'align axis colspan headers height nowrap rowspan scope valign width',
  textarea: 'cols dirname form rows wrap',
  th: 'abbr align axis colspan headers height nowrap rowspan scope valign width',
  tr: 'align valign',
  ul: 'compact type',
  video:
    'autoplay controls crossorigin height loop muted playsinline poster preload width',
};

/** `input()` and `model()` fields: the name the template writes. */
function inputNames(source: string): string[] {
  const fields =
    /readonly (\w+)\s*=\s*(?:input|model)\b(?:\.required)?([\s\S]*?);\n/g;
  return [...source.matchAll(fields)].map(
    ([, name, rest]) => /alias:\s*'([^']+)'/.exec(rest)?.[1] ?? name,
  );
}

test('no input is named like an attribute of its element', () => {
  const found: string[] = [];
  for (const file of globSync('**/src/lib/components/**/*.ts', { cwd: root })) {
    const source = readFileSync(join(root, file), 'utf8');
    const selector = /selector:\s*(['"`])([\s\S]*?)\1/.exec(source)?.[2];
    if (!selector) continue;
    for (const part of selector.split(',').map((one) => one.trim())) {
      const element = /^[a-z][a-z0-9]*/.exec(part)?.[0] ?? '';
      const taken = new Set(`${GLOBAL} ${OWN[element] ?? ''}`.split(' '));
      for (const name of inputNames(source)) {
        if (taken.has(name.toLowerCase())) found.push(`${part} ${name}`);
      }
    }
  }
  expect(found.sort()).toEqual([]);
});
