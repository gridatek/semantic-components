import { Marked, type Token, type Tokens } from 'marked';
import { finishMarkdown, isClosedFence } from './markdown-finish';

/** A run of text and what it holds. */
export type ScMarkdownInline =
  | { readonly kind: 'text' | 'code'; readonly text: string }
  | {
      readonly kind: 'strong' | 'em' | 'del';
      readonly children: readonly ScMarkdownInline[];
    }
  | {
      readonly kind: 'link';
      readonly href: string;
      readonly title: string | null;
      readonly children: readonly ScMarkdownInline[];
    }
  | { readonly kind: 'image'; readonly src: string; readonly alt: string }
  | { readonly kind: 'break' };

export interface ScMarkdownItem {
  /** A task's state; `null`: not a task. */
  readonly checked: boolean | null;
  /** A task's text, its checkbox's name. */
  readonly label: readonly ScMarkdownInline[];
  readonly blocks: readonly ScMarkdownBlock[];
}

export interface ScMarkdownCell {
  readonly alignment: string | null;
  readonly children: readonly ScMarkdownInline[];
}

export type ScMarkdownBlock =
  | {
      readonly kind: 'heading';
      readonly level: number;
      readonly children: readonly ScMarkdownInline[];
    }
  | {
      /** `text`: a tight list's item, no paragraph around it. */
      readonly kind: 'paragraph' | 'text';
      readonly children: readonly ScMarkdownInline[];
    }
  | {
      readonly kind: 'list';
      /** An ordered list's first number; `null`: bullets. */
      readonly start: number | null;
      readonly tasks: boolean;
      readonly items: readonly ScMarkdownItem[];
    }
  | { readonly kind: 'quote'; readonly blocks: readonly ScMarkdownBlock[] }
  | {
      readonly kind: 'code';
      readonly text: string;
      readonly language: string;
      readonly complete: boolean;
    }
  | {
      readonly kind: 'table';
      readonly header: readonly ScMarkdownCell[];
      readonly rows: readonly (readonly ScMarkdownCell[])[];
    }
  | { readonly kind: 'rule' };

/**
 * Markdown (GitHub's) as the elements to draw. Nothing of it is trusted: its
 * HTML is text, shown as it is written. `streaming`: what is half written is
 * finished first.
 */
export function markdownBlocks(
  source: string,
  streaming: boolean,
): ScMarkdownBlock[] {
  // An instance of its own: an app's `marked.use()` doesn't change it.
  const markdown = new Marked({ gfm: true });
  return blocks(
    markdown.lexer(streaming ? finishMarkdown(source) : source),
    streaming,
  );
}

function blocks(
  tokens: readonly Token[],
  streaming: boolean,
): ScMarkdownBlock[] {
  return tokens.flatMap((token) => block(token as Tokens.Generic, streaming));
}

function block(token: Tokens.Generic, streaming: boolean): ScMarkdownBlock[] {
  switch (token.type) {
    case 'heading':
      return [
        {
          kind: 'heading',
          level: token['depth'] as number,
          children: inlines(token.tokens),
        },
      ];
    case 'paragraph':
      return [{ kind: 'paragraph', children: inlines(token.tokens) }];
    case 'text':
      return [
        {
          kind: 'text',
          children: inlines(token.tokens ?? [token]),
        },
      ];
    case 'list': {
      const list = token as Tokens.List;
      return [
        {
          kind: 'list',
          start: list.ordered ? Number(list.start) : null,
          tasks: list.items.some((item) => item.task),
          items: list.items.map((item) => listItem(item, streaming)),
        },
      ];
    }
    case 'blockquote':
      return [{ kind: 'quote', blocks: blocks(token.tokens ?? [], streaming) }];
    case 'code': {
      const code = token as Tokens.Code;
      return [
        {
          kind: 'code',
          text: code.text,
          // `ts title="a.ts"`: its first word.
          language: code.lang?.split(/\s/)[0] ?? '',
          complete: !streaming || isClosedFence(code.raw),
        },
      ];
    }
    case 'table': {
      const table = token as Tokens.Table;
      const cell = ({ tokens, align }: Tokens.TableCell): ScMarkdownCell => ({
        alignment: align,
        children: inlines(tokens),
      });
      return [
        {
          kind: 'table',
          header: table.header.map(cell),
          rows: table.rows.map((row) => row.map(cell)),
        },
      ];
    }
    case 'hr':
      return [{ kind: 'rule' }];
    case 'html': {
      const text = withoutComments(token.raw).trim();
      return text
        ? [{ kind: 'paragraph', children: [{ kind: 'text', text }] }]
        : [];
    }
    default:
      // Blank lines, link definitions, a task's box (its item has it).
      return [];
  }
}

function listItem(item: Tokens.ListItem, streaming: boolean): ScMarkdownItem {
  const content = blocks(item.tokens, streaming);
  const [first, ...rest] = content;
  if (!item.task) return { checked: null, label: [], blocks: content };
  const named = first?.kind === 'text' || first?.kind === 'paragraph';
  return {
    checked: !!item.checked,
    label: named ? first.children : [],
    blocks: named ? rest : content,
  };
}

function inlines(tokens: readonly Token[] = []): ScMarkdownInline[] {
  return tokens.flatMap((token) => inline(token as Tokens.Generic));
}

function inline(token: Tokens.Generic): ScMarkdownInline[] {
  switch (token.type) {
    case 'strong':
    case 'em':
    case 'del':
      return [{ kind: token.type, children: inlines(token.tokens) }];
    case 'codespan':
      return [{ kind: 'code', text: token['text'] as string }];
    case 'br':
      return [{ kind: 'break' }];
    case 'link': {
      const children = inlines(token.tokens);
      const href = token['href'] as string;
      if (!isSafe(href)) return children;
      const title = (token['title'] as string | null) ?? null;
      return [{ kind: 'link', href, title, children }];
    }
    case 'image': {
      const src = token['href'] as string;
      const alt = token['text'] as string;
      return isSafe(src) ? [{ kind: 'image', src, alt }] : text(alt);
    }
    case 'html':
      if (/^<br\s*\/?>$/i.test(token.raw)) return [{ kind: 'break' }];
      return text(withoutComments(token.raw));
    case 'text':
    case 'escape':
      return token.tokens
        ? inlines(token.tokens)
        : text(characters(token['text'] as string));
    default:
      return [];
  }
}

const text = (value: string): ScMarkdownInline[] =>
  value ? [{ kind: 'text', text: value }] : [];

/** A page's address, an email's, a phone's, or one of this site: not `javascript:`. */
const isSafe = (address: string) =>
  /^(?:(?:https?|mailto|tel):|[^:/?#]*(?:[/?#]|$))/i.test(
    // Browsers skip these characters: `java\nscript:` runs.
    [...address].filter((character) => character > ' ').join(''),
  );

const withoutComments = (html: string) => html.replace(/<!--[\s\S]*?-->/g, '');

const NAMED: Readonly<Record<string, string>> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: '\u00a0',
  copy: '©',
  hellip: '…',
  mdash: '—',
  ndash: '–',
};

/** `&amp;` and the like as their characters: Angular shows a text as it is. */
function characters(value: string): string {
  return value.replace(
    /&(?:#x([\da-f]{1,6})|#(\d{1,7})|([a-z]+));/gi,
    (whole, hex?: string, decimal?: string, name?: string) => {
      if (name) return NAMED[name] ?? whole;
      const code = hex ? parseInt(hex, 16) : Number(decimal);
      return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : whole;
    },
  );
}
