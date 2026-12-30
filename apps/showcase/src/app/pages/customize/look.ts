/**
 * The look picked on /customize, beside the style and the mode: words of the
 * theme `ScPresetManager` keeps (`base-stone theme-rose radius-large`), each
 * with its variables in themes.css.
 */
export type LookPart =
  'base' | 'theme' | 'chart' | 'radius' | 'font' | 'heading';

export interface LookOption {
  /** Its name in themes.css; `default`: the site's own, no word. */
  readonly value: string;
  readonly label: string;
}

/** What's picked for each part. */
export type Look = Readonly<Record<LookPart, string>>;

const titled = (values: string): LookOption[] =>
  values.split(' ').map((value) => ({
    value,
    label: value[0].toUpperCase() + value.slice(1),
  }));

const DEFAULT: LookOption = { value: 'default', label: 'Default' };
const NEUTRAL: LookOption = { value: 'default', label: 'Neutral' };
const COLORS = titled(
  'amber blue cyan emerald fuchsia green indigo lime orange pink purple red rose sky teal violet yellow',
);
const FONTS: readonly LookOption[] = [
  { value: 'default', label: 'Geist' },
  { value: 'inter', label: 'Inter' },
  { value: 'noto-sans', label: 'Noto Sans' },
  { value: 'figtree', label: 'Figtree' },
  { value: 'jetbrains-mono', label: 'JetBrains Mono' },
  { value: 'playfair-display', label: 'Playfair Display' },
];

/** shadcn's Create's, in the words' order. */
export const LOOK_OPTIONS: Readonly<Record<LookPart, readonly LookOption[]>> = {
  base: [NEUTRAL, ...titled('stone zinc mauve olive mist taupe')],
  theme: [NEUTRAL, ...COLORS],
  chart: [NEUTRAL, ...COLORS],
  radius: [DEFAULT, ...titled('none small medium large')],
  font: FONTS,
  heading: [
    { value: 'default', label: "The text's" },
    { value: 'geist', label: 'Geist' },
    ...FONTS.slice(1),
  ],
};

const PARTS = Object.keys(LOOK_OPTIONS) as LookPart[];

/** The look a theme's words say; what they don't is the default. */
export function lookOf(theme: string): Look {
  const words = theme.split(' ');
  const picked = (part: LookPart) =>
    LOOK_OPTIONS[part].find(({ value }) => words.includes(`${part}-${value}`))
      ?.value ?? 'default';
  return {
    base: picked('base'),
    theme: picked('theme'),
    chart: picked('chart'),
    radius: picked('radius'),
    font: picked('font'),
    heading: picked('heading'),
  };
}

/** Its words, for `setTheme()`. */
export function themeOf(look: Look): string {
  return (
    PARTS.filter((part) => look[part] !== 'default')
      .map((part) => `${part}-${look[part]}`)
      .join(' ') || 'default'
  );
}

/** One of each, at random; the headings keep the text's font half the time. */
export function randomLook(): Look {
  const any = (part: LookPart) => {
    const options = LOOK_OPTIONS[part];
    return options[Math.floor(Math.random() * options.length)].value;
  };
  return {
    base: any('base'),
    theme: any('theme'),
    chart: any('chart'),
    radius: any('radius'),
    font: any('font'),
    heading: Math.random() < 0.5 ? 'default' : any('heading'),
  };
}
