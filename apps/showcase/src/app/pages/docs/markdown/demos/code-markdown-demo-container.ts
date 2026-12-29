import { Component, ViewEncapsulation } from '@angular/core';
import { DemoContainer } from '../../../../components/demo-container/demo-container';
import { CodeMarkdownDemo } from './code-markdown-demo';

@Component({
  selector: 'app-code-markdown-demo-container',
  imports: [DemoContainer, CodeMarkdownDemo],
  template: `
    <app-demo-container
      title="Code blocks"
      demoUrl="/demos/markdown/code-markdown-demo"
      [code]="code"
    >
      <app-code-markdown-demo />
    </app-demo-container>
  `,
  host: { class: 'block w-full' },
  encapsulation: ViewEncapsulation.None,
})
export class CodeMarkdownDemoContainer {
  private readonly code = `import { Component, ViewEncapsulation } from '@angular/core';
import {
  ScCodeBlock,
  ScCodeBlockActions,
  ScCodeBlockContent,
  ScCodeBlockCopy,
  ScCodeBlockHeader,
  ScCodeBlockTitle,
} from '@semantic-components/ui/code-block';
import { ScMarkdown, ScMarkdownCode } from '@semantic-components/ui/markdown';
import { SiCheckIcon, SiCopyIcon } from '@semantic-icons/lucide-icons';

/** Your own code block, written once: its language, numbered lines, a copy button. */
@Component({
  selector: 'app-code-markdown-demo',
  imports: [
    ScCodeBlock,
    ScCodeBlockActions,
    ScCodeBlockContent,
    ScCodeBlockCopy,
    ScCodeBlockHeader,
    ScCodeBlockTitle,
    ScMarkdown,
    ScMarkdownCode,
    SiCheckIcon,
    SiCopyIcon,
  ],
  template: \`
    <div [scMarkdown]="source">
      <ng-template scMarkdownCode let-code let-language="language">
        <div scCodeBlock>
          <div scCodeBlockHeader>
            <div scCodeBlockTitle>{{ language }}</div>
            <div scCodeBlockActions>
              <button [scCodeBlockCopy]="code" #copy="scCodeBlockCopy">
                @if (copy.copied()) {
                  <svg siCheckIcon></svg>
                } @else {
                  <svg siCopyIcon></svg>
                }
                <span class="sr-only">Copy {{ language }} code</span>
              </button>
            </div>
          </div>
          <pre
            scCodeBlockContent
            lineNumbers
            [code]="code"
            [language]="language"
          ></pre>
        </div>
      </ng-template>
    </div>
  \`,
  host: { class: 'block w-full max-w-md' },
  encapsulation: ViewEncapsulation.None,
})
export class CodeMarkdownDemo {
  private readonly source = \`Install the package:

\\\`\\\`\\\`bash
npm install @semantic-components/ui
\\\`\\\`\\\`

Then add it to your app:

\\\`\\\`\\\`ts
export const appConfig: ApplicationConfig = {
  providers: [provideSemanticComponents()],
};
\\\`\\\`\\\`\`;
}`;
}
