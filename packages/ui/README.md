# @semantic-components/ui

The Semantic Components library: components and utilities.

## Install

```sh
npx ng add @semantic-components/ui
```

It installs what the components need, sets Tailwind CSS up and writes the theme in
your stylesheet. It asks for the style (`--style=lyra`) and whether you use the date
components (`--temporal`); in a workspace of several apps, name yours with
`--project`. By hand: [Get started](https://semantic-components.com/docs/overview/get-started).

## Contents

- **Components**: Button, Link, Dialog, Sidebar, and many more
- **Layouts**: Auth layout, Sidebar layout, Stacked layout
- **Class merging**: the parts use shadcn's `cn` package (a peer); in your own classes, `import { cn } from 'cn'`
- **Styles**: the components' classes come from the app's style
  (`provideSemanticComponents({ preset: { style } })`, from `@semantic-components/styles`;
  nova by default)

## Usage

```ts
import { ScButton, ScLink } from '@semantic-components/ui';
import { cn } from 'cn';
```

## Entry points

The components built on another library have their own entry point, and that
library is an optional peer: install it only for the entry point you use.

| Entry point                                  | Needs                                                                                               |
| -------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| `@semantic-components/ui/barcode-scanner`    | `barcode-detector`                                                                                  |
| `@semantic-components/ui/carousel`           | `embla-carousel`                                                                                    |
| `@semantic-components/ui/charts`             | `d3-scale`, `d3-shape`                                                                              |
| `@semantic-components/ui/charts/sankey`      | `d3-sankey`, and what `charts` needs                                                                |
| `@semantic-components/ui/charts/treemap`     | `d3-hierarchy`, and what `charts` needs                                                             |
| `@semantic-components/ui/code-block`         | `shiki`                                                                                             |
| `@semantic-components/ui/confetti`           | `canvas-confetti`                                                                                   |
| `@semantic-components/ui/data-table`         | `@tanstack/angular-table`                                                                           |
| `@semantic-components/ui/editor`             | `@tiptap/core`, `@tiptap/pm`, `@tiptap/starter-kit`, `@tiptap/extensions`, `@tiptap/extension-list` |
| `@semantic-components/ui/editor/align`       | `@tiptap/extension-text-align`                                                                      |
| `@semantic-components/ui/editor/bubble-menu` | `@tiptap/extension-bubble-menu`                                                                     |
| `@semantic-components/ui/editor/highlight`   | `@tiptap/extension-highlight`                                                                       |
| `@semantic-components/ui/editor/images`      | `@tiptap/extension-image`, `@tiptap/extension-file-handler`                                         |
| `@semantic-components/ui/editor/markdown`    | `@tiptap/markdown`                                                                                  |
| `@semantic-components/ui/editor/scripts`     | `@tiptap/extension-subscript`, `@tiptap/extension-superscript`                                      |
| `@semantic-components/ui/editor/search`      | `@tiptap/extension-find-and-replace`                                                                |
| `@semantic-components/ui/editor/tables`      | `@tiptap/extension-table`                                                                           |
| `@semantic-components/ui/emoji-picker`       | `emojibase-data`                                                                                    |
| `@semantic-components/ui/i18n`               | `@angular/localize`                                                                                 |
| `@semantic-components/ui/pdf-viewer`         | `pdfjs-dist`                                                                                        |
| `@semantic-components/ui/phone-input`        | `libphonenumber-js`                                                                                 |
| `@semantic-components/ui/qr-code`            | `uqr`                                                                                               |
| `@semantic-components/ui/virtual-list`       | `@tanstack/virtual-core`                                                                            |

The `editor/…` entry points add a feature to `editor`: they need what it needs, too.

## Dates

The date components use the browser's [Temporal API](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Temporal).
Until every browser has it, install `temporal-polyfill` and add
`temporal-polyfill/global` to your build's `polyfills`; it fills in only what is
missing. More in [Get started](https://semantic-components.com/docs/overview/get-started).
