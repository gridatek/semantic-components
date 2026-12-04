/**
 * A series' or a category's colour variable, `--color-<key>`, in lowercase:
 * a server renderer lowercases a CSS variable's name when it writes the
 * chart's style (`--color-Dec` becomes `--color-dec`), and a variable's name
 * is case-sensitive — a prerendered bar would find no colour. The chart sets
 * it (`colors`), its parts read it.
 */
export function ɵchartColorName(key: string): string {
  return `--color-${key.toLowerCase()}`;
}

/** `var(--color-<key>)`, the key in lowercase (`ɵchartColorName`). */
export function ɵchartColor(key: string): string {
  return `var(${ɵchartColorName(key)})`;
}
