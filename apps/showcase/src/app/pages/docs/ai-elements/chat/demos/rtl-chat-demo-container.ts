import { Component, ViewEncapsulation } from '@angular/core';
import { DemoContainer } from '../../../../../components/demo-container/demo-container';
import { RtlChatDemo } from './rtl-chat-demo';

@Component({
  selector: 'app-rtl-chat-demo-container',
  imports: [DemoContainer, RtlChatDemo],
  template: `
    <app-demo-container
      title="RTL"
      demoUrl="/demos/ai-elements/rtl-chat-demo"
      [code]="code"
    >
      <app-rtl-chat-demo />
    </app-demo-container>
  `,
  host: { class: 'block w-full' },
  encapsulation: ViewEncapsulation.None,
})
export class RtlChatDemoContainer {
  private readonly code = `import { Dir } from '@angular/cdk/bidi';
import { Component, LOCALE_ID, ViewEncapsulation } from '@angular/core';
import {
  ScBubble,
  ScBubbleBody,
  ScMessage,
  ScMessageContentWrapper,
  ScMessageScroller,
  ScMessageScrollerButton,
  ScMessageScrollerContent,
  ScMessageScrollerItem,
  ScMessageScrollerViewport,
  ScTrace,
  ScTraceIcon,
  ScTraceLine,
  ScTraceTitle,
} from '@semantic-components/ui';
import { SiArrowDownIcon, SiTerminalIcon } from '@semantic-icons/lucide-icons';

/** Right to left: your turns on the left, the agent's on the right. */
@Component({
  selector: 'app-rtl-chat-demo',
  imports: [
    Dir,
    ScBubble,
    ScBubbleBody,
    ScMessage,
    ScMessageContentWrapper,
    ScMessageScroller,
    ScMessageScrollerButton,
    ScMessageScrollerContent,
    ScMessageScrollerItem,
    ScMessageScrollerViewport,
    ScTrace,
    ScTraceIcon,
    ScTraceLine,
    ScTraceTitle,
    SiArrowDownIcon,
    SiTerminalIcon,
  ],
  template: \`
    <div dir="rtl" lang="ar" class="h-80 w-full max-w-md">
      <div scMessageScroller>
        <div scMessageScrollerViewport aria-label="المحادثة">
          <div scMessageScrollerContent class="gap-6 p-4">
            <div scMessageScrollerItem messageId="q1" scrollAnchor>
              <div scMessage alignment="end">
                <div scMessageContentWrapper>
                  <div scBubble alignment="end" variant="muted">
                    <div scBubbleBody>شغّل البناء قبل أن أنشره.</div>
                  </div>
                </div>
              </div>
            </div>
            <div scMessageScrollerItem messageId="a1">
              <div scMessage>
                <div scMessageContentWrapper class="gap-3">
                  <div scTrace>
                    <span scTraceLine>
                      <span scTraceIcon><svg siTerminalIcon></svg></span>
                      <span scTraceTitle>شغّل pnpm build</span>
                    </span>
                  </div>
                  <p>
                    نجح البناء، فهو جاهز للنشر: لا أخطاء في الأنواع، وأُنشئت كل
                    الصفحات الثابتة الاثنتي عشرة.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
        <button scMessageScrollerButton>
          <svg siArrowDownIcon></svg>
          <span class="sr-only">الانتقال إلى آخر رسالة</span>
        </button>
      </div>
    </div>
  \`,
  providers: [{ provide: LOCALE_ID, useValue: 'ar' }],
  host: { class: 'flex w-full justify-center' },
  encapsulation: ViewEncapsulation.None,
})
export class RtlChatDemo {}`;
}
