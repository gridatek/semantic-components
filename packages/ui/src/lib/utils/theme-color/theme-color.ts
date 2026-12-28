/**
 * The theme's colours written into files (a PDF, an exported signature), when
 * the theme doesn't define them: pdf.js's highlight colours, orange for the
 * current search match, and black, red, blue, green, purple for the ink.
 */
const DEFAULT_COLORS: Record<string, string> = {
  '--sc-highlight-1': 'oklch(0.978 0.125 108.512)',
  '--sc-highlight-2': 'oklch(0.896 0.169 162.965)',
  '--sc-highlight-3': 'oklch(0.8831 0.1026 211.128)',
  '--sc-highlight-4': 'oklch(0.895 0.068 345.997)',
  '--sc-highlight-5': 'oklch(0.678 0.211 19.899)',
  '--sc-search-current': 'oklch(0.85 0.14 65)',
  '--sc-ink-1': 'oklch(0 0 0)',
  '--sc-ink-2': 'oklch(0.586 0.222 17.585)',
  '--sc-ink-3': 'oklch(0.546 0.215 262.881)',
  '--sc-ink-4': 'oklch(0.627 0.17 149.214)',
  '--sc-ink-5': 'oklch(0.558 0.252 302.321)',
};

/**
 * A theme colour's side. A file mustn't depend on the mode it was made in, so
 * what's written in it is the **saved** one: the variable's `:root` value,
 * read from the stylesheets (in dark mode, the variable itself reads its
 * `.dark` value). The one **shown** is its value now.
 */
export type ɵScColorSide = 'saved' | 'shown';

/** The `:root` values found in the stylesheets, until they change. */
let rootValues: { sheets: number; values: Map<string, string> } | null = null;

/**
 * A variable's value on `:root` in the page's stylesheets (the last one, as
 * the cascade), or ''. Rules in `@layer`, `@media` and `@supports` count;
 * stylesheets the page can't read (another origin) don't.
 */
function rootValue(document: Document, name: string): string {
  const sheets = Array.from(document.styleSheets);
  if (!rootValues || rootValues.sheets !== sheets.length) {
    rootValues = { sheets: sheets.length, values: new Map() };
  }
  const cached = rootValues.values.get(name);
  if (cached !== undefined) return cached;
  let value = '';
  const visit = (rules: CSSRuleList): void => {
    for (const rule of Array.from(rules)) {
      if ('selectorText' in rule && 'style' in rule) {
        const selectors = String(rule.selectorText)
          .split(',')
          .map((selector) => selector.trim());
        if (selectors.includes(':root') || selectors.includes('html')) {
          const found = (rule.style as CSSStyleDeclaration)
            .getPropertyValue(name)
            .trim();
          if (found) value = found;
        }
      }
      if ('cssRules' in rule && rule.cssRules) {
        visit(rule.cssRules as CSSRuleList);
      }
    }
  };
  for (const sheet of sheets) {
    try {
      visit(sheet.cssRules);
    } catch {
      // Another origin's stylesheet: not readable.
    }
  }
  rootValues.values.set(name, value);
  return value;
}

/**
 * A CSS colour — a var(--…) too — as sRGB #RRGGBB: the
 * variable's `saved` side (its `:root` value) or the one `shown` now (in
 * `context`, its `.dark` value in dark mode). Null when it isn't a colour, or
 * names a variable nobody defined.
 */
export function ɵresolveColor(
  value: string,
  context: Element,
  side: ɵScColorSide = 'saved',
): string | null {
  const document = context.ownerDocument;
  const view = document.defaultView;
  if (!view) return null;
  let color = value.trim();
  const variable = /^var\(\s*(--[\w-]+)\s*(?:,\s*(.+))?\)$/.exec(color);
  if (variable) {
    const [, name, fallback] = variable;
    const now = view.getComputedStyle(context).getPropertyValue(name).trim();
    color =
      (side === 'saved' ? rootValue(document, name) || now : now) ||
      fallback?.trim() ||
      DEFAULT_COLORS[name] ||
      '';
  }
  if (!color || !view.CSS?.supports('color', color)) return null;
  // The browser's colour, as sRGB pixels (oklch and the others included).
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1;
  const draw = canvas.getContext('2d', { willReadFrequently: true });
  if (!draw) return null;
  const probe = document.createElement('span');
  // The colour as written, not the system's (forced colours replace them).
  probe.style.forcedColorAdjust = 'none';
  probe.style.color = color;
  probe.hidden = true;
  context.append(probe);
  draw.fillStyle = view.getComputedStyle(probe).color;
  probe.remove();
  draw.fillRect(0, 0, 1, 1);
  const [r, g, b] = draw.getImageData(0, 0, 1, 1).data;
  const hex = [r, g, b].map((c) => c.toString(16).padStart(2, '0')).join('');
  return `#${hex}`.toUpperCase();
}
