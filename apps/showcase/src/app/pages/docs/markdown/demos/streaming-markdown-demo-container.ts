import { Component, ViewEncapsulation } from '@angular/core';
import { DemoContainer } from '../../../../components/demo-container/demo-container';
import { StreamingMarkdownDemo } from './streaming-markdown-demo';

@Component({
  selector: 'app-streaming-markdown-demo-container',
  imports: [DemoContainer, StreamingMarkdownDemo],
  template: `
    <app-demo-container
      title="Streaming"
      demoUrl="/demos/markdown/streaming-markdown-demo"
      [code]="code"
    >
      <app-streaming-markdown-demo />
    </app-demo-container>
  `,
  host: { class: 'block w-full' },
  encapsulation: ViewEncapsulation.None,
})
export class StreamingMarkdownDemoContainer {
  private readonly code = `import {
  Component,
  DestroyRef,
  ViewEncapsulation,
  inject,
  signal,
} from '@angular/core';
import { ScButton } from '@semantic-components/ui';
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

const REPLY = \`Wrap the value in a **debounced signal**: it follows the value once it has *stopped changing*, as [its guide](https://example.com/debounce) says.

\\\`\\\`\\\`ts
export function debounced<T>(value: Signal<T>, delay = 300) {
  const settled = signal(value());
  effect((onCleanup) => {
    const next = value();
    const timer = setTimeout(() => settled.set(next), delay);
    onCleanup(() => clearTimeout(timer));
  });
  return settled.asReadonly();
}
\\\`\\\`\\\`

1. Call \\\`debounced()\\\` with the field's value.
2. Load the results from it, **not** from the raw value.\`;

/** A reply a few characters at a time; a code block is copied once whole. */
@Component({
  selector: 'app-streaming-markdown-demo',
  imports: [
    ScButton,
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
    <div class="flex min-h-128 flex-col gap-4 text-sm">
      <div [scMarkdown]="text()" [streaming]="streaming()">
        <ng-template
          scMarkdownCode
          let-code
          let-language="language"
          let-complete="complete"
        >
          <div scCodeBlock>
            <div scCodeBlockHeader>
              <div scCodeBlockTitle>{{ language }}</div>
              <div scCodeBlockActions>
                <button
                  [scCodeBlockCopy]="code"
                  #copy="scCodeBlockCopy"
                  [disabled]="!complete"
                >
                  @if (copy.copied()) {
                    <svg siCheckIcon></svg>
                  } @else {
                    <svg siCopyIcon></svg>
                  }
                  <span class="sr-only">Copy code</span>
                </button>
              </div>
            </div>
            <pre scCodeBlockContent [code]="code" [language]="language"></pre>
          </div>
        </ng-template>
      </div>
      <button
        scButton
        variant="outline"
        size="sm"
        class="mt-auto self-start"
        [disabled]="streaming()"
        (click)="replay()"
      >
        Replay
      </button>
    </div>
  \`,
  host: { class: 'block w-full max-w-md' },
  encapsulation: ViewEncapsulation.None,
})
export class StreamingMarkdownDemo {
  private readonly text = signal(REPLY);
  private readonly streaming = signal(false);
  private timer: ReturnType<typeof setInterval> | undefined;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearInterval(this.timer));
  }

  private replay(): void {
    this.text.set('');
    this.streaming.set(true);
    this.timer = setInterval(() => {
      this.text.set(REPLY.slice(0, this.text().length + 4));
      if (this.text().length < REPLY.length) return;
      clearInterval(this.timer);
      this.streaming.set(false);
    }, 20);
  }
}`;
}
