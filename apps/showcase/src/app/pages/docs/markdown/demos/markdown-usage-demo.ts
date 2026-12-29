import { Component, ViewEncapsulation } from '@angular/core';
import { ScMarkdown } from '@semantic-components/ui/markdown';

@Component({
  selector: 'app-markdown-usage-demo',
  imports: [ScMarkdown],
  template: `<div [scMarkdown]="source"></div>`,
  host: { class: 'block w-full max-w-md' },
  encapsulation: ViewEncapsulation.None,
})
export class MarkdownUsageDemo {
  private readonly source = `## Getting started

Markdown lets you write formatted text with a simple syntax.

### Features

- **Bold** and *italic* text
- [Links](https://example.com) and \`inline code\`
- Ordered and unordered lists
- Tables, quotes and code blocks

| Syntax | Result |
| --- | --- |
| \`**bold**\` | **bold** |
| \`*italic*\` | *italic* |

> The best way to learn Markdown is to write it.

\`\`\`ts
export function greet(name: string): string {
  return 'Hello, ' + name;
}
\`\`\``;
}
