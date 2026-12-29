import { Component, ViewEncapsulation } from '@angular/core';
import { DemoContainer } from '../../../../components/demo-container/demo-container';
import { RtlMessageScrollerDemo } from './rtl-message-scroller-demo';

@Component({
  selector: 'app-rtl-message-scroller-demo-container',
  imports: [DemoContainer, RtlMessageScrollerDemo],
  template: `
    <app-demo-container
      title="RTL"
      demoUrl="/demos/message-scroller/rtl-message-scroller-demo"
      [code]="code"
    >
      <app-rtl-message-scroller-demo />
    </app-demo-container>
  `,
  host: { class: 'block w-full' },
  encapsulation: ViewEncapsulation.None,
})
export class RtlMessageScrollerDemoContainer {
  private readonly code = `import { Dir } from '@angular/cdk/bidi';
import { Component, LOCALE_ID, ViewEncapsulation } from '@angular/core';
import {
  ScBubble,
  ScBubbleBody,
  ScFrame,
  ScMessage,
  ScMessageContentWrapper,
  ScMessageScroller,
  ScMessageScrollerButton,
  ScMessageScrollerContent,
  ScMessageScrollerItem,
  ScMessageScrollerViewport,
} from '@semantic-components/ui';
import { SiArrowDownIcon } from '@semantic-icons/lucide-icons';

@Component({
  selector: 'app-rtl-message-scroller-demo',
  imports: [
    Dir,
    ScFrame,
    ScBubble,
    ScBubbleBody,
    ScMessage,
    ScMessageContentWrapper,
    ScMessageScroller,
    ScMessageScrollerButton,
    ScMessageScrollerContent,
    ScMessageScrollerItem,
    ScMessageScrollerViewport,
    SiArrowDownIcon,
  ],
  template: \`
    <div dir="rtl" lang="ar">
      <div scFrame class="h-80 overflow-hidden">
        <div scMessageScroller>
          <div scMessageScrollerViewport aria-label="المحادثة">
            <div scMessageScrollerContent class="p-4">
              @for (message of messages; track message.id) {
                <div
                  scMessageScrollerItem
                  [messageId]="message.id"
                  [scrollAnchor]="message.role === 'user'"
                >
                  <div
                    scMessage
                    [alignment]="message.role === 'user' ? 'end' : 'start'"
                  >
                    <div scMessageContentWrapper>
                      <div
                        scBubble
                        [alignment]="message.role === 'user' ? 'end' : 'start'"
                        [variant]="
                          message.role === 'user' ? 'default' : 'muted'
                        "
                      >
                        <div scBubbleBody>{{ message.text }}</div>
                      </div>
                    </div>
                  </div>
                </div>
              }
            </div>
          </div>
          <button scMessageScrollerButton>
            <svg siArrowDownIcon></svg>
            <span class="sr-only">الانتقال إلى آخر رسالة</span>
          </button>
        </div>
      </div>
    </div>
  \`,
  providers: [{ provide: LOCALE_ID, useValue: 'ar' }],
  host: { class: 'mx-auto block w-full max-w-md' },
  encapsulation: ViewEncapsulation.None,
})
export class RtlMessageScrollerDemo {
  private readonly messages = [
    { id: 'q1', role: 'user', text: 'ماذا يفعل مُمرِّر الرسائل؟' },
    {
      id: 'a1',
      role: 'assistant',
      text: 'يُبقي المحادثة حيث تريد: في نهايتها عند الفتح، وعلى سؤالك أثناء وصول الجواب، وعلى الرسالة التي تقرؤها عند تحميل الرسائل الأقدم.',
    },
    { id: 'q2', role: 'user', text: 'وإذا مرّرت إلى الأعلى؟' },
    {
      id: 'a2',
      role: 'assistant',
      text: 'يتوقّف عن المتابعة. تصل الرسائل الجديدة دون أن تُحرّكك، ويظهر زرّ للعودة إلى آخر رسالة.',
    },
    { id: 'q3', role: 'user', text: 'هل يمكن التمرير بلوحة المفاتيح؟' },
    {
      id: 'a3',
      role: 'assistant',
      text: 'نعم: المحادثة منطقة تصل إليها بمفتاح Tab، وتمرّرها الأسهم و Page Up و Page Down و Home و End.',
    },
    { id: 'q4', role: 'user', text: 'وهل تسمع قارئات الشاشة الرسائل الجديدة؟' },
    {
      id: 'a4',
      role: 'assistant',
      text: 'نعم: الرسائل سجلّ، فتُعلَن كلّ رسالة جديدة عند إضافتها.',
    },
  ];
}`;
}
