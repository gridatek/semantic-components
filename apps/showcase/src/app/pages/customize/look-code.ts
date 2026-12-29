import type { ScStyleName } from '@semantic-components/styles';
import type { ScMode } from '@semantic-components/ui';
import type { Look } from './look';

const FONT_FALLBACK: Readonly<Record<string, string>> = {
  'jetbrains-mono': 'monospace',
  'playfair-display': 'serif',
};

/** `app.config.ts`: the style, and the mode if it isn't the system's. */
export function configCode(style: ScStyleName, mode: ScMode): string {
  const preset =
    mode === 'system'
      ? `{ style: ${style} }`
      : `{ style: ${style}, mode: '${mode}' }`;
  return `import { ApplicationConfig } from '@angular/core';
import { ${style} } from '@semantic-components/styles/${style}';
import { provideSemanticComponents } from '@semantic-components/ui';

export const appConfig: ApplicationConfig = {
  providers: [
    provideSemanticComponents({
      preset: ${preset},
    }),
  ],
};`;
}

/** `styles.css`: what the look changes, after the theme's own variables; empty for the default look. */
export function stylesCode(
  document: Document,
  theme: string,
  look: Look,
): string {
  const fonts = [...new Set([look.font, look.heading])].filter(
    (font) => font !== 'default' && font !== 'geist',
  );
  return [
    fonts.map((font) => `@import '@fontsource-variable/${font}';`).join('\n'),
    rule('@theme inline', [
      ...fontLine(
        '--font-sans',
        variables(document, theme, false),
        '--sc-customize-font',
        look.font,
      ),
      ...fontLine(
        '--font-heading',
        variables(document, theme, false),
        '--sc-customize-heading-font',
        look.heading,
      ),
    ]),
    rule(':root', shown(variables(document, theme, false))),
    rule('.dark', shown(variables(document, theme, true))),
  ]
    .filter(Boolean)
    .join('\n\n');
}

const rule = (selector: string, lines: readonly string[]) =>
  lines.length
    ? `${selector} {\n${lines.map((line) => `  ${line}`).join('\n')}\n}`
    : '';

const fontLine = (
  name: string,
  values: ReadonlyMap<string, string>,
  from: string,
  font: string,
) =>
  values.has(from)
    ? [`${name}: ${values.get(from)}, ${FONT_FALLBACK[font] ?? 'sans-serif'};`]
    : [];

const shown = (values: ReadonlyMap<string, string>) =>
  [...values]
    .filter(([name]) => !name.startsWith('--sc-'))
    .map(([name, value]) => `${name}: ${value};`);

/**
 * The variables themes.css gives a theme's words, in a mode — in dark, only
 * what dark says. Read from the page's stylesheets, their one place.
 */
function variables(
  document: Document,
  theme: string,
  dark: boolean,
): ReadonlyMap<string, string> {
  const probe = document.createElement('div');
  probe.setAttribute('data-theme', theme);
  const light = new Map<string, string>();
  const both = new Map<string, string>();
  const collect = (
    into: Map<string, string>,
    only: (selector: string) => boolean,
  ) => {
    for (const sheet of [...document.styleSheets]) {
      for (const cssRule of rulesOf(sheet)) {
        if (
          !(cssRule instanceof CSSStyleRule) ||
          !cssRule.selectorText.includes('data-theme') ||
          !probe.matches(cssRule.selectorText) ||
          !only(cssRule.selectorText)
        )
          continue;
        for (const name of [...cssRule.style])
          into.set(name, cssRule.style.getPropertyValue(name).trim());
      }
    }
  };
  collect(light, () => true);
  if (!dark) return light;
  probe.className = 'dark';
  collect(both, (selector) => selector.includes('.dark'));
  return both;
}

/** A sheet's rules; none from another origin, which the browser won't show. */
function rulesOf(sheet: CSSStyleSheet): CSSRule[] {
  try {
    return [...sheet.cssRules];
  } catch {
    return [];
  }
}
