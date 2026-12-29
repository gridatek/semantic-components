import { Component, ViewEncapsulation } from '@angular/core';
import { DemoContainer } from '../../../../components/demo-container/demo-container';
import { GroupMessageDemo } from './group-message-demo';

@Component({
  selector: 'app-group-message-demo-container',
  imports: [DemoContainer, GroupMessageDemo],
  template: `
    <app-demo-container
      title="Group"
      demoUrl="/demos/message/group-message-demo"
      [code]="code"
    >
      <app-group-message-demo />
    </app-demo-container>
  `,
  host: { class: 'block w-full' },
  encapsulation: ViewEncapsulation.None,
})
export class GroupMessageDemoContainer {
  private readonly code = `import { Component, ViewEncapsulation } from '@angular/core';
import {
  ScAvatar,
  ScAvatarFallback,
  ScBubble,
  ScBubbleBody,
  ScMessage,
  ScMessageAvatar,
  ScMessageContentWrapper,
  ScMessageGroup,
} from '@semantic-components/ui';

/** Consecutive messages from one sender in a scMessageGroup: an empty avatar on the earlier ones keeps them in line with the last. */
@Component({
  selector: 'app-group-message-demo',
  imports: [
    ScAvatar,
    ScAvatarFallback,
    ScBubble,
    ScBubbleBody,
    ScMessage,
    ScMessageAvatar,
    ScMessageContentWrapper,
    ScMessageGroup,
  ],
  template: \`
    <div class="flex w-full max-w-sm flex-col gap-6 py-6">
      <div scMessageGroup>
        <div scMessage>
          <div scMessageAvatar></div>
          <div scMessageContentWrapper>
            <div scBubble variant="muted">
              <div scBubbleBody>I pushed a fix for the install step.</div>
            </div>
          </div>
        </div>
        <div scMessage>
          <div scMessageAvatar></div>
          <div scMessageContentWrapper>
            <div scBubble variant="muted">
              <div scBubbleBody>
                It pins the workspace package to the lockfile version.
              </div>
            </div>
          </div>
        </div>
        <div scMessage>
          <div scMessageAvatar>
            <span scAvatar><span scAvatarFallback>OM</span></span>
          </div>
          <div scMessageContentWrapper>
            <div scBubble variant="muted">
              <div scBubbleBody>Can you run the build again?</div>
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
            <div scBubbleBody>Running it now.</div>
          </div>
        </div>
      </div>
    </div>
  \`,
  host: { class: 'flex w-full justify-center' },
  encapsulation: ViewEncapsulation.None,
})
export class GroupMessageDemo {}`;
}
