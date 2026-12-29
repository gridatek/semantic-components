import { Component, ViewEncapsulation } from '@angular/core';
import { DemoContainer } from '../../../../components/demo-container/demo-container';
import { StatusMessageDemo } from './status-message-demo';

@Component({
  selector: 'app-status-message-demo-container',
  imports: [DemoContainer, StatusMessageDemo],
  template: `
    <app-demo-container
      title="Status"
      demoUrl="/demos/message/status-message-demo"
      [code]="code"
    >
      <app-status-message-demo />
    </app-demo-container>
  `,
  host: { class: 'block w-full' },
  encapsulation: ViewEncapsulation.None,
})
export class StatusMessageDemoContainer {
  private readonly code = `import { Component, ViewEncapsulation } from '@angular/core';
import {
  ScBubble,
  ScBubbleBody,
  ScMarker,
  ScMarkerBody,
  ScMarkerIcon,
  ScMessage,
  ScMessageContentWrapper,
  ScSpinner,
} from '@semantic-components/ui';
import { SiLoaderCircleIcon } from '@semantic-icons/lucide-icons';

/** A message in progress: a Marker with role="status", announced as it appears. */
@Component({
  selector: 'app-status-message-demo',
  imports: [
    ScBubble,
    ScBubbleBody,
    ScMarker,
    ScMarkerBody,
    ScMarkerIcon,
    ScMessage,
    ScMessageContentWrapper,
    ScSpinner,
    SiLoaderCircleIcon,
  ],
  template: \`
    <div class="flex w-full max-w-sm flex-col gap-8 py-6">
      <div scMessage alignment="end">
        <div scMessageContentWrapper>
          <div scBubble>
            <div scBubbleBody>Why did the deploy fail?</div>
          </div>
        </div>
      </div>
      <div scMessage>
        <div scMarker role="status">
          <span scMarkerIcon>
            <svg scSpinner siLoaderCircleIcon aria-label="Checking"></svg>
          </span>
          <span scMarkerBody>Checking the logs...</span>
        </div>
      </div>
    </div>
  \`,
  host: { class: 'flex w-full justify-center' },
  encapsulation: ViewEncapsulation.None,
})
export class StatusMessageDemo {}`;
}
