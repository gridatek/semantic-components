import { ɵresolveColor } from '@semantic-components/ui';
import type { ScPdfPageColors } from './pdf-viewer-types';

/*
 * The viewer's colours are CSS variables, in your theme as every colour of
 * it: their value on `:root`, their dark one under `.dark` — the five
 * highlight colours (`--sc-highlight-1` to `-5`, the editor's too; search
 * matches take the first and the last) and the ink of text and drawings (`--sc-ink-1` to `-5`, for signatures too).
 *
 * In the editor they only colour the screen. Here they're written into the
 * PDF file, so a colour has two sides (ɵresolveColor):
 *
 * - **saved**: its `:root` value, always, whatever the app's mode;
 * - **shown**: its value now (the `.dark` one in dark mode) — on dark pages
 *   only (reading colours, `pageColors`, in dark mode): pdf.js's on-screen
 *   variants of its highlight colours (its `_HCM` colours), which it maps
 *   back to the saved ones when it saves. On white pages — the document's
 *   own, in dark mode too — the saved colours show.
 *
 * Text and drawings have no on-screen variant in pdf.js: they're drawn in the
 * colour saved. Their `.dark` values only colour your swatches.
 */

/**
 * The highlight colours, as pdf.js names them (its colour picker's names): its
 * last, `red`, is orange in the theme.
 */
const HIGHLIGHT_NAMES = ['yellow', 'green', 'blue', 'pink', 'red'];

/** The highlight colours' variables. */
export const HIGHLIGHT_COLORS = HIGHLIGHT_NAMES.map(
  (_, i) => `var(--sc-highlight-${i + 1})`,
);
/** The colours of text and drawings. */
export const INK_COLORS = [1, 2, 3, 4, 5].map((i) => `var(--sc-ink-${i})`);

/** Page colours with both colours real (as shown now), or null. */
export function resolvePageColors(
  colors: ScPdfPageColors | null,
  context: Element,
): ScPdfPageColors | null {
  if (!colors) return null;
  // The system's colours (forced colours) are real already.
  if (colors.foreground === 'CanvasText') return colors;
  const foreground = ɵresolveColor(colors.foreground, context, 'shown');
  const background = ɵresolveColor(colors.background, context, 'shown');
  return foreground && background ? { foreground, background } : null;
}

/** A #RRGGBB colour is dark: pages drawn in it show the colours' dark side. */
export function isDarkColor(hex: string): boolean {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 128;
}

/** pdf.js's own highlight colours, in its option's hex. */
const PDFJS_HIGHLIGHT_COLORS = [
  '#FFFF98',
  '#53FFBC',
  '#80EBFF',
  '#FFCBE6',
  '#FF4F5F',
];

/**
 * pdf.js's highlight colours option, from the theme's: `yellow=…` (saved
 * into the file), and `yellow_HCM=…` — pdf.js's on-screen variant, used
 * while the pages are drawn in other colours: the colour shown now on dark
 * pages, else the saved one again.
 */
export function highlightColorsOption(
  context: Element,
  pagesDark: boolean,
): string {
  return HIGHLIGHT_NAMES.flatMap((name, i) => {
    const saved =
      ɵresolveColor(HIGHLIGHT_COLORS[i], context, 'saved') ??
      PDFJS_HIGHLIGHT_COLORS[i];
    const shown = pagesDark
      ? (ɵresolveColor(HIGHLIGHT_COLORS[i], context, 'shown') ?? saved)
      : saved;
    return [`${name}=${saved}`, `${name}_HCM=${shown}`];
  }).join(',');
}

/** #RRGGBB as [r, g, b], 0–255. */
const channels = (hex: string): number[] =>
  [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

/** Two colours' contrast (WCAG): 1 to 21. */
function contrast(a: number[], b: number[]): number {
  const [dark, light] = [a, b]
    .map((color) => {
      const [r, g, bl] = color.map((channel) => {
        const value = channel / 255;
        return value <= 0.04045
          ? value / 12.92
          : ((value + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
    })
    .sort((x, y) => x - y);
  return (light + 0.05) / (dark + 0.05);
}

/**
 * A colour as a tint, laid over the page — where pdf.js draws its search
 * matches, over the text: the paper takes the colour, without the white (or, on
 * dark pages, the black) mixed in it, so the letters keep theirs. As strong as
 * `strength`, less where the text would fall under 4.5:1 (4.6, for the rounding).
 */
function tint(hex: string, page: ScPdfPageColors, strength: number): string {
  const paper = isDarkColor(page.background) ? 0 : 255;
  const color = channels(hex);
  const share = Math.max(...color.map((c) => Math.abs(c - paper))) / 255;
  if (!share) return 'transparent';
  const ink = color.map((c) => Math.round(paper + (c - paper) / share));
  let opacity = Math.min(share, strength);
  const under = (hex: string) =>
    channels(hex).map((c, i) => Math.round(c + (ink[i] - c) * opacity));
  while (
    opacity > 0.1 &&
    contrast(under(page.background), under(page.foreground)) < 4.6
  ) {
    opacity -= 0.05;
  }
  return `rgb(${ink.join(' ')} / ${opacity.toFixed(2)})`;
}

/**
 * The search matches' colours, as tints: the first highlight, paler, and the last
 * for the current one. As the highlights: their `:root` value on white pages,
 * whatever the mode, the one shown now on dark pages.
 */
export function searchTints(
  context: Element,
  pageColors: ScPdfPageColors | null,
): { match: string; current: string } {
  const page = {
    foreground:
      (pageColors && ɵresolveColor(pageColors.foreground, context, 'shown')) ??
      '#000000',
    background:
      (pageColors && ɵresolveColor(pageColors.background, context, 'shown')) ??
      '#FFFFFF',
  };
  const side = isDarkColor(page.background) ? 'shown' : 'saved';
  const tinted = (color: string, strength: number) => {
    const hex = ɵresolveColor(color, context, side);
    return hex ? tint(hex, page, strength) : 'transparent';
  };
  return {
    match: tinted(HIGHLIGHT_COLORS[0], 0.25),
    current: tinted(HIGHLIGHT_COLORS[4], 0.4),
  };
}

/**
 * The value a colour setting takes for a colour pdf.js reports (a selected
 * annotation's): the current one, or a palette colour, when it's the same
 * colour — either side of it — so their swatch stays pressed; else the
 * colour itself.
 */
export function colorSetting(
  reported: string,
  current: string,
  palette: string[],
  context: Element,
): string {
  const hex = ɵresolveColor(reported, context);
  if (!hex) return reported;
  for (const candidate of [current, ...palette]) {
    if (
      ɵresolveColor(candidate, context, 'saved') === hex ||
      ɵresolveColor(candidate, context, 'shown') === hex
    ) {
      return candidate;
    }
  }
  return reported;
}
