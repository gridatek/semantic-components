import { Component, ViewEncapsulation } from '@angular/core';
import { DemoContainer } from '../../../../components/demo-container/demo-container';
import { AttachmentMessageDemo } from './attachment-message-demo';

@Component({
  selector: 'app-attachment-message-demo-container',
  imports: [DemoContainer, AttachmentMessageDemo],
  template: `
    <app-demo-container
      title="Attachment"
      demoUrl="/demos/message/attachment-message-demo"
      [code]="code"
    >
      <app-attachment-message-demo />
    </app-demo-container>
  `,
  host: { class: 'block w-full' },
  encapsulation: ViewEncapsulation.None,
})
export class AttachmentMessageDemoContainer {
  private readonly code = `import { NgOptimizedImage } from '@angular/common';
import { Component, ViewEncapsulation } from '@angular/core';
import {
  ScAttachment,
  ScAttachmentAction,
  ScAttachmentActions,
  ScAttachmentBody,
  ScAttachmentDescription,
  ScAttachmentMedia,
  ScAttachmentTitle,
  ScBubble,
  ScBubbleBody,
  ScMessage,
  ScMessageContentWrapper,
} from '@semantic-components/ui';
import { SiDownloadIcon, SiFileTextIcon } from '@semantic-icons/lucide-icons';

/** An Attachment among a message’s bubbles. */
@Component({
  selector: 'app-attachment-message-demo',
  imports: [
    NgOptimizedImage,
    ScAttachment,
    ScAttachmentAction,
    ScAttachmentActions,
    ScAttachmentBody,
    ScAttachmentDescription,
    ScAttachmentMedia,
    ScAttachmentTitle,
    ScBubble,
    ScBubbleBody,
    ScMessage,
    ScMessageContentWrapper,
    SiFileTextIcon,
    SiDownloadIcon,
  ],
  template: \`
    <div class="flex w-full max-w-sm flex-col gap-8 py-6">
      <div scMessage alignment="end">
        <div scMessageContentWrapper>
          <div scAttachment orientation="vertical">
            <div scAttachmentMedia variant="image">
              <img
                ngSrc="/images/gallery/cafe-thumb.jpg"
                fill
                priority
                alt="Café"
              />
            </div>
          </div>
          <div scBubble>
            <div scBubbleBody>
              Here&apos;s the image. Can you add it to the PDF, as the cover?
            </div>
          </div>
        </div>
      </div>
      <div scMessage>
        <div scMessageContentWrapper>
          <div scBubble variant="muted">
            <div scBubbleBody>
              Done. Here&apos;s the PDF with the image as its cover.
            </div>
          </div>
          <div scAttachment>
            <div scAttachmentMedia><svg siFileTextIcon></svg></div>
            <div scAttachmentBody>
              <div scAttachmentTitle>sales-dashboard.pdf</div>
              <div scAttachmentDescription>PDF · 2.4 MB</div>
            </div>
            <div scAttachmentActions>
              <button scAttachmentAction variant="secondary" size="icon-sm">
                <svg siDownloadIcon></svg>
                <span class="sr-only">Download sales-dashboard.pdf</span>
              </button>
            </div>
          </div>
        </div>
      </div>
      <div scMessage alignment="end">
        <div scMessageContentWrapper>
          <div scBubble>
            <div scBubbleBody>Thanks. Looks good.</div>
          </div>
        </div>
      </div>
    </div>
  \`,
  host: { class: 'flex w-full justify-center' },
  encapsulation: ViewEncapsulation.None,
})
export class AttachmentMessageDemo {}`;
}
