import { Component, ViewEncapsulation } from '@angular/core';
import { DemoContainer } from '../../../../components/demo-container/demo-container';
import { AvatarMessageDemo } from './avatar-message-demo';

@Component({
  selector: 'app-avatar-message-demo-container',
  imports: [DemoContainer, AvatarMessageDemo],
  template: `
    <app-demo-container
      title="Avatar"
      demoUrl="/demos/message/avatar-message-demo"
      [code]="code"
    >
      <app-avatar-message-demo />
    </app-demo-container>
  `,
  host: { class: 'block w-full' },
  encapsulation: ViewEncapsulation.None,
})
export class AvatarMessageDemoContainer {
  private readonly code = `import { Component, ViewEncapsulation } from '@angular/core';
import {
  ScAvatar,
  ScAvatarFallback,
  ScBubble,
  ScBubbleBody,
  ScBubbleGroup,
  ScMessage,
  ScMessageAvatar,
  ScMessageContentWrapper,
} from '@semantic-components/ui';

/** scMessageAvatar beside the content, at its bottom; align="end" puts it at the end. */
@Component({
  selector: 'app-avatar-message-demo',
  imports: [
    ScAvatar,
    ScAvatarFallback,
    ScBubble,
    ScBubbleBody,
    ScBubbleGroup,
    ScMessage,
    ScMessageAvatar,
    ScMessageContentWrapper,
  ],
  template: \`
    <div class="flex w-full max-w-sm flex-col gap-6 py-6">
      <div scMessage>
        <div scMessageAvatar>
          <span scAvatar><span scAvatarFallback>OM</span></span>
        </div>
        <div scMessageContentWrapper>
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
        </div>
      </div>
      <div scMessage>
        <div scMessageAvatar>
          <span scAvatar><span scAvatarFallback>OM</span></span>
        </div>
        <div scMessageContentWrapper>
          <div scBubbleGroup>
            <div scBubble variant="muted">
              <div scBubbleBody>Here&apos;s the error from the logs</div>
            </div>
            <div scBubble variant="muted">
              <div scBubbleBody>
                Something went wrong with the build. The libraries are not
                installed correctly.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  \`,
  host: { class: 'flex w-full justify-center' },
  encapsulation: ViewEncapsulation.None,
})
export class AvatarMessageDemo {}`;
}
