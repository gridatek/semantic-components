import { Component, ViewEncapsulation } from '@angular/core';
import {
  ScAvatar,
  ScAvatarFallback,
  ScBubble,
  ScBubbleBody,
  ScMessage,
  ScMessageAvatar,
  ScMessageContentWrapper,
  ScMessageFooter,
  ScMessageHeader,
} from '@semantic-components/ui';

@Component({
  selector: 'app-message-usage-demo',
  imports: [
    ScAvatar,
    ScAvatarFallback,
    ScBubble,
    ScBubbleBody,
    ScMessage,
    ScMessageAvatar,
    ScMessageContentWrapper,
    ScMessageFooter,
    ScMessageHeader,
  ],
  template: `
    <div class="flex w-full max-w-sm flex-col gap-6 py-6">
      <div scMessage>
        <div scMessageAvatar>
          <span scAvatar><span scAvatarFallback>OM</span></span>
        </div>
        <div scMessageContentWrapper>
          <div scMessageHeader>Olivia</div>
          <div scBubble variant="muted">
            <div scBubbleBody>
              The build failed during dependency installation.
            </div>
          </div>
        </div>
      </div>
      <div scMessage alignment="end">
        <div scMessageAvatar>
          <span scAvatar><span scAvatarFallback>ME</span></span>
        </div>
        <div scMessageContentWrapper>
          <div scBubble>
            <div scBubbleBody>Can you share the exact error?</div>
          </div>
          <div scMessageFooter>Read 10:42</div>
        </div>
      </div>
    </div>
  `,
  host: { class: 'flex w-full justify-center' },
  encapsulation: ViewEncapsulation.None,
})
export class MessageUsageDemo {}
