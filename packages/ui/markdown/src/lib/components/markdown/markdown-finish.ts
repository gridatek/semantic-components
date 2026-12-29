/**
 * Markdown cut anywhere, as it streams, made whole: what is open is closed,
 * and a mark with nothing after it yet waits. So a word turns bold as it
 * comes, its `**` never shown, and the text above never changes its shape.
 */
export function finishMarkdown(source: string): string {
  // Its closing fence comes a character at a time: not a line of the code.
  if (isInCode(source))
    return source.replace(/\n[ \t>]*(?:`{1,2}|~{1,2})$/, '');
  // A comment that isn't whole, or what may become one, or a line break.
  const text = withoutOpenTable(
    withoutLoneMark(
      source.replace(/<!--(?![\s\S]*-->)[\s\S]*$|<(?:!-?|br?|br\s*\/?)?$/i, ''),
    ),
  );
  const start = lastTextStart(text);
  const last = closeMarks(withoutOpenLink(text.slice(start)));
  // Its text may have been a mark only: its item waits too.
  return last
    ? text.slice(0, start) + last
    : withoutLoneMark(text.slice(0, start));
}

/** Without a last line that is a mark only: a list's "-" under a text would make it a title. */
function withoutLoneMark(source: string): string {
  return source.replace(
    /(^|\n)[ \t]*(?:[-*+=_]+|#{1,6}|>|\d+[.)]?|[-*+] \[[ x]?\]?)[ \t]*$/i,
    '$1',
  );
}

/** Whether a code block's own text ends with its closing fence (one indented has none). */
export function isClosedFence(raw: string): boolean {
  const lines = raw.trimEnd().split('\n');
  const fence = /^\s*(`{3,}|~{3,})/.exec(lines[0])?.[1];
  if (!fence) return true;
  const last = lines[lines.length - 1].trim();
  return (
    lines.length > 1 &&
    last.length >= fence.length &&
    [...last].every((character) => character === fence[0])
  );
}

const FENCE = /^[ \t>]*(?:[-*+] +|\d+[.)] +)?(`{3,}|~{3,})(.*)$/;

/** Whether the text ends inside a fenced code block. */
function isInCode(source: string): boolean {
  let open = '';
  for (const line of source.split('\n')) {
    const [, fence, rest] = FENCE.exec(line) ?? [];
    if (!fence) continue;
    if (!open) open = fence;
    else if (fence.startsWith(open) && !rest.trim()) open = '';
  }
  return open !== '';
}

/** Without a table whose second row, the one that makes it a table, isn't whole. */
function withoutOpenTable(source: string): string {
  const lines = source.replace(/\n$/, '').split('\n');
  let first = lines.length;
  while (first > 0 && /^\s*\|/.test(lines[first - 1])) first--;
  const [header, rule, ...rows] = lines.slice(first);
  if (header === undefined || rows.length) return source;
  const cells = (row: string) => row.split('|').length;
  const whole =
    rule !== undefined &&
    /^\s*\|[\s:|-]+\|\s*$/.test(rule) &&
    cells(rule) >= cells(header);
  return whole ? source : lines.slice(0, first).join('\n');
}

/**
 * Where the last run of text starts: a mark open in a list's item, a title or
 * a table's cell ends with it, never in the next one.
 */
function lastTextStart(source: string): number {
  let start = 0;
  let at = 0;
  for (const line of source.split('\n')) {
    const marker = /^[ \t>]*(?:[-*+]|\d+[.)]|#{1,6})[ \t]+/.exec(line)?.[0];
    if (!line.trim() || FENCE.test(line)) start = at + line.length;
    else if (/^\s*\|/.test(line)) start = at + line.lastIndexOf('|') + 1;
    else if (marker) start = at + marker.length;
    at += line.length + 1;
  }
  return start;
}

/** `[a page](https://exam`: its text only, until its address is whole. */
function withoutOpenLink(text: string): string {
  return text
    .replace(/!(?:\[[^\]\n]*(?:\](?:\([^)\n]*)?)?)?$/, '')
    .replace(/\[([^\]\n]*)(?:\](?:\([^)\n]*)?)?$/, (_, label: string) =>
      // "[1]" is a note's number as often as a link: it waits.
      /^\^?\d*$/.test(label) ? '' : label,
    );
}

/** Closes the code, bold, italic and struck text left open; drops a mark with nothing in it yet. */
function closeMarks(text: string): string {
  let whole = text.trimEnd();
  const open: { readonly mark: string }[] = [];
  // An escaped character and an address hold no mark.
  const marks = /\\.|\]\([^)\n]*\)|https?:\/\/[^\s)*]+|`+|\*+|_+|~+/g;
  for (let match = marks.exec(text); match; match = marks.exec(text)) {
    const mark = match[0];
    if (!/^[`*_~]/.test(mark)) continue;
    const end = match.index + mark.length;
    const before = text[match.index - 1] ?? ' ';
    const last = end >= whole.length;
    const inCode = open[open.length - 1]?.mark.startsWith('`');
    if (inCode && mark[0] !== '`') continue;

    let left = mark.length;
    if (inCode || !/\s/.test(before)) {
      while (left > 0) {
        const same = open
          .filter((other) => other.mark[0] === mark[0])
          .reverse();
        const closed =
          same.find((other) => other.mark.length === left) ??
          (inCode ? undefined : same.find((other) => other.mark.length < left));
        if (!closed) break;
        open.splice(open.indexOf(closed), 1);
        left -= closed.mark.length;
      }
      // Half of a closing mark: the other half is coming.
      if (left > 0 && last && open.some((other) => other.mark[0] === mark[0])) {
        whole = whole.slice(0, whole.length - left);
        break;
      }
    }
    if (left === 0 || inCode || /^\s/.test(text.slice(end))) continue;
    if (last) {
      whole = whole.slice(0, whole.length - left).trimEnd();
      break;
    }
    for (const opened of opening(mark.slice(0, left), before))
      open.push({ mark: opened });
  }
  return whole + open.reverse().reduce((all, { mark }) => all + mark, '');
}

/** What a run of marks opens: `***` is bold and italic; "2*3" and `a_name` are neither. */
function opening(run: string, before: string): string[] {
  if (run[0] === '`') return [run];
  if (run[0] === '~') return run === '~~' ? [run] : [];
  if (run !== '**' && /[\p{L}\d]/u.test(before)) return [];
  if (run.length === 3) return [run.slice(0, 2), run[0]];
  return run.length < 3 ? [run] : [];
}
