import { Component, ViewEncapsulation } from '@angular/core';
import { DemoContainer } from '../../../../components/demo-container/demo-container';
import { RtlMarkdownDemo } from './rtl-markdown-demo';

@Component({
  selector: 'app-rtl-markdown-demo-container',
  imports: [DemoContainer, RtlMarkdownDemo],
  template: `
    <app-demo-container
      title="RTL"
      demoUrl="/demos/markdown/rtl-markdown-demo"
      [code]="code"
    >
      <app-rtl-markdown-demo />
    </app-demo-container>
  `,
  host: { class: 'block w-full' },
  encapsulation: ViewEncapsulation.None,
})
export class RtlMarkdownDemoContainer {
  private readonly code = `import { Dir } from '@angular/cdk/bidi';
import { Component, LOCALE_ID, ViewEncapsulation } from '@angular/core';
import { ScMarkdown } from '@semantic-components/ui/markdown';

/** Right to left: the lists, the quote and the table from the right; the code stays left to right. */
@Component({
  selector: 'app-rtl-markdown-demo',
  imports: [Dir, ScMarkdown],
  template: \`
    <div dir="rtl" lang="ar">
      <div [scMarkdown]="source"></div>
    </div>
  \`,
  providers: [{ provide: LOCALE_ID, useValue: 'ar' }],
  host: { class: 'block w-full max-w-md' },
  encapsulation: ViewEncapsulation.None,
})
export class RtlMarkdownDemo {
  private readonly source = \`## البدء

يكتب ماركداون نصًا **منسّقًا** بصيغة بسيطة.

- [الروابط](https://example.com) و\\\`الشيفرة\\\`
- القوائم والجداول

| الصيغة | النتيجة |
| --- | --- |
| \\\`**غامق**\\\` | **غامق** |

> أفضل طريقة لتعلّمه هي الكتابة به.

\\\`\\\`\\\`bash
npm install @semantic-components/ui
\\\`\\\`\\\`\`;
}`;
}
