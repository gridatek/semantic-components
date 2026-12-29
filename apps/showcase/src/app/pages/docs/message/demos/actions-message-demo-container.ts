import { Component, ViewEncapsulation } from '@angular/core';
import { DemoContainer } from '../../../../components/demo-container/demo-container';
import { ActionsMessageDemo } from './actions-message-demo';

@Component({
  selector: 'app-actions-message-demo-container',
  imports: [DemoContainer, ActionsMessageDemo],
  template: `
    <app-demo-container
      title="Actions"
      demoUrl="/demos/message/actions-message-demo"
      [code]="code"
    >
      <app-actions-message-demo />
    </app-demo-container>
  `,
  host: { class: 'block w-full' },
  encapsulation: ViewEncapsulation.None,
})
export class ActionsMessageDemoContainer {
  private readonly code = `import { Component, ViewEncapsulation } from '@angular/core';
import {
  ScBubble,
  ScBubbleBody,
  ScButton,
  ScMessage,
  ScMessageContentWrapper,
  ScMessageFooter,
} from '@semantic-components/ui';
import {
  SiCopyIcon,
  SiRefreshCcwIcon,
  SiThumbsDownIcon,
  SiThumbsUpIcon,
} from '@semantic-icons/lucide-icons';

/** The message’s actions in its footer: your buttons, each named (sr-only text). */
@Component({
  selector: 'app-actions-message-demo',
  imports: [
    ScBubble,
    ScBubbleBody,
    ScButton,
    ScMessage,
    ScMessageContentWrapper,
    ScMessageFooter,
    SiCopyIcon,
    SiThumbsUpIcon,
    SiThumbsDownIcon,
    SiRefreshCcwIcon,
  ],
  template: \`
    <div class="flex w-full max-w-sm flex-col gap-8 py-6">
      <div scMessage>
        <div scMessageContentWrapper>
          <div scBubble variant="muted">
            <div scBubbleBody>
              The install failure is coming from the workspace package.
            </div>
          </div>
          <div scMessageFooter>
            <button scButton variant="ghost" size="icon">
              <svg siCopyIcon></svg>
              <span class="sr-only">Copy</span>
            </button>
            <button scButton variant="ghost" size="icon">
              <svg siThumbsUpIcon></svg>
              <span class="sr-only">Like</span>
            </button>
            <button scButton variant="ghost" size="icon">
              <svg siThumbsDownIcon></svg>
              <span class="sr-only">Dislike</span>
            </button>
          </div>
        </div>
      </div>
      <div scMessage alignment="end">
        <div scMessageContentWrapper>
          <div scBubble>
            <div scBubbleBody>Okay, drop me a link. Taking a look...</div>
          </div>
          <div scMessageFooter class="gap-2">
            <span class="text-destructive font-normal">Failed to send</span>
            <button scButton variant="ghost" size="icon-xs">
              <svg siRefreshCcwIcon></svg>
              <span class="sr-only">Retry</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  \`,
  host: { class: 'flex w-full justify-center' },
  encapsulation: ViewEncapsulation.None,
})
export class ActionsMessageDemo {}`;
}
