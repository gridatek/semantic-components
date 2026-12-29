# Markdown

Markdown (GitHub's) as elements — a model's reply as it streams, a comment, a release note — set by Typeset, its code in Code Blocks. Follows shadcn/ui's Markdown.

It needs `marked` (the parser), what `ui/code-block` needs, and Typeset's CSS (see its README).

## Architecture

```
div[scMarkdown]                  — the text; writes its elements
└── ng-template[scMarkdownCode]  — optional: a code block of your own, written once
```

## Usage

```html
<div [scMarkdown]="reply()" [streaming]="streaming()"></div>
```

A code block with a header, copied once it is whole:

```html
<div [scMarkdown]="reply()" [streaming]="streaming()">
  <ng-template scMarkdownCode let-code let-language="language" let-complete="complete">
    <div scCodeBlock>
      <div scCodeBlockHeader>
        <div scCodeBlockTitle>{{ language }}</div>
        <div scCodeBlockActions>
          <button [scCodeBlockCopy]="code" [disabled]="!complete">
            <svg siCopyIcon></svg>
            <span class="sr-only">Copy code</span>
          </button>
        </div>
      </div>
      <pre scCodeBlockContent [code]="code" [language]="language"></pre>
    </div>
  </ng-template>
</div>
```

## API

### ScMarkdown — `div[scMarkdown]`

| Input        | Type                | Default | Description                                                                 |
| ------------ | ------------------- | ------- | --------------------------------------------------------------------------- |
| `scMarkdown` | `string` (required) | —       | The Markdown.                                                               |
| `streaming`  | `boolean`           | `false` | More is coming: what is half written is finished instead of shown as typed. |
| `images`     | `boolean`           | `false` | Shows its images; without it, each is a link with its text.                 |

### ScMarkdownCode — `ng-template[scMarkdownCode]`

It gets the code (`let-code`), its `language` (`''` without one) and `complete`, false while its closing fence hasn't come. Without the template: a Code Block with the code only.

## While it streams

- Bold, italic, struck text and code are closed as they come; a link shows its text until its address is whole; a table waits for its second row, the one that makes it a table.
- The elements already there stay: only what changed is written again.
- A `*` in plain text can't be told from the start of an italic until its paragraph goes on: it may appear late.

## Text you don't trust

A model's reply can hold anything, so:

- HTML is shown as text, never drawn (`<br>` is a line break, a comment is left out).
- A link goes to a page, an email address or a phone number; another address (`javascript:`) leaves its text only.
- An image is a link until `images`: the browser asks for an image as soon as it is drawn, and its address, in a text made to trick the model, can carry the conversation away.

## Accessibility

- Titles, lists, quotes and tables are the native elements. A reply's titles join the page's: ask the model for ones that fit.
- A task's checkbox is disabled and named by its text.
- In a live conversation, the log around it announces (Message Scroller): the part has no live region.
- A wide table scrolls in its own box (the Table's container).
