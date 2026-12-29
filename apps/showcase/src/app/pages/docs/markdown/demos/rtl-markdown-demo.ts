import { Dir } from '@angular/cdk/bidi';
import { Component, LOCALE_ID, ViewEncapsulation } from '@angular/core';
import { ScMarkdown } from '@semantic-components/ui/markdown';

/** Right to left: the lists, the quote and the table from the right; the code stays left to right. */
@Component({
  selector: 'app-rtl-markdown-demo',
  imports: [Dir, ScMarkdown],
  template: `
    <div dir="rtl" lang="ar">
      <div [scMarkdown]="source"></div>
    </div>
  `,
  providers: [{ provide: LOCALE_ID, useValue: 'ar' }],
  host: { class: 'block w-full max-w-md' },
  encapsulation: ViewEncapsulation.None,
})
export class RtlMarkdownDemo {
  private readonly source = `## البدء

يكتب ماركداون نصًا **منسّقًا** بصيغة بسيطة.

- [الروابط](https://example.com) و\`الشيفرة\`
- القوائم والجداول

| الصيغة | النتيجة |
| --- | --- |
| \`**غامق**\` | **غامق** |

> أفضل طريقة لتعلّمه هي الكتابة به.

\`\`\`bash
npm install @semantic-components/ui
\`\`\``;
}
