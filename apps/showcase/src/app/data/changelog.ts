/** A piece of a change: text, or code (between backticks). */
export interface ChangelogPart {
  readonly text: string;
  readonly code: boolean;
}

/** Changes of a kind: Added, Changed, Removed, Fixed. */
export interface ChangelogGroup {
  readonly title: string;
  readonly changes: readonly (readonly ChangelogPart[])[];
}

/** A release: its version and date, or Unreleased. */
export interface ChangelogRelease {
  readonly title: string;
  /** `2026-12-28`; null when it isn't released. */
  readonly date: string | null;
  /** A line in place of changes ("Maintenance only."). */
  readonly note: string;
  readonly groups: readonly ChangelogGroup[];
}

const parts = (text: string): ChangelogPart[] =>
  text
    .split('`')
    .map((part, i) => ({ text: part, code: i % 2 === 1 }))
    .filter((part) => part.text);

/** What comes before the first `mark`, then each text a `mark` starts. */
const split = (text: string, mark: string): string[] =>
  `\n${text}`.split(`\n${mark} `);

const firstLine = (text: string): [first: string, rest: string] => {
  const end = `${text}\n`.indexOf('\n');
  return [text.slice(0, end).trim(), text.slice(end + 1)];
};

/** Lines wrapped in the file, on one. */
const unwrap = (text: string): string => text.trim().replace(/\s*\n\s*/g, ' ');

/**
 * CHANGELOG.md's releases: `## 0.86.0 (2026-12-28)`, their groups (`### Added`)
 * and changes (`- …`). An Unreleased with nothing in it is left out.
 */
export function parseChangelog(markdown: string): ChangelogRelease[] {
  const [, ...releases] = split(markdown.replace(/\r\n/g, '\n'), '##');
  return releases
    .map((release) => {
      const [heading, body] = firstLine(release);
      const [title, date = null] = heading.split(/ \((.+)\)$/);
      const [note, ...groups] = split(body, '###');
      return {
        title,
        date,
        note: unwrap(note),
        groups: groups.map((group) => {
          const [title, list] = firstLine(group);
          const [, ...changes] = split(list, '-');
          return {
            title,
            changes: changes.map((change) => parts(unwrap(change))),
          };
        }),
      };
    })
    .filter(({ note, groups }) => note || groups.length);
}
