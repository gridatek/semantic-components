import { Component, ViewEncapsulation } from '@angular/core';
import { DemoContainer } from '../../../../components/demo-container/demo-container';
import { AlignmentBubbleDemo } from './alignment-bubble-demo';

@Component({
  selector: 'app-alignment-bubble-demo-container',
  imports: [DemoContainer, AlignmentBubbleDemo],
  template: `
    <app-demo-container
      title="Alignment"
      demoUrl="/demos/bubble/alignment-bubble-demo"
      [code]="code"
    >
      <app-alignment-bubble-demo />
    </app-demo-container>
  `,
  host: { class: 'block w-full' },
  encapsulation: ViewEncapsulation.None,
})
export class AlignmentBubbleDemoContainer {
  private readonly code = `import { Component, ViewEncapsulation } from '@angular/core';
import { ScBubble, ScBubbleBody } from '@semantic-components/ui';

/** alignment: start (default) or end, for your own messages. Inline: it follows the direction. */
@Component({
  selector: 'app-alignment-bubble-demo',
  imports: [ScBubble, ScBubbleBody],
  template: \`
    <div class="flex w-full max-w-sm flex-col gap-8 py-6">
      <div scBubble variant="muted">
        <div scBubbleBody>
          This bubble is aligned to the start. This is the default alignment.
        </div>
      </div>
      <div scBubble alignment="end">
        <div scBubbleBody>
          This bubble is aligned to the end. Use this for user messages.
        </div>
      </div>
    </div>
  \`,
  host: { class: 'flex w-full justify-center' },
  encapsulation: ViewEncapsulation.None,
})
export class AlignmentBubbleDemo {}`;
}
