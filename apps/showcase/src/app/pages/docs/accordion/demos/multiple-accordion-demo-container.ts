import { Component, ViewEncapsulation } from '@angular/core';
import { DemoContainer } from '../../../../components/demo-container/demo-container';
import { MultipleAccordionDemo } from './multiple-accordion-demo';

@Component({
  selector: 'app-multiple-accordion-demo-container',
  imports: [DemoContainer, MultipleAccordionDemo],
  template: `
    <app-demo-container
      title="Multiple"
      demoUrl="/demos/accordion/multiple-accordion-demo"
      [code]="code"
    >
      <app-multiple-accordion-demo />
    </app-demo-container>
  `,
  host: { class: 'block w-full' },
  encapsulation: ViewEncapsulation.None,
})
export class MultipleAccordionDemoContainer {
  private readonly code = `import { Component, ViewEncapsulation, signal } from '@angular/core';
import {
  ScAccordion,
  ScAccordionHeader,
  ScAccordionItem,
  ScAccordionPanel,
  ScAccordionPanelBody,
  ScAccordionPanelContent,
  ScAccordionTrigger,
  ScAccordionTriggerIcon,
  ScButton,
} from '@semantic-components/ui';
import { SiChevronDownIcon } from '@semantic-icons/lucide-icons';

/** multiple: several open at once. Set the value to open or close them all: (valueChange) tells only what is opened or closed by hand. */
@Component({
  selector: 'app-multiple-accordion-demo',
  imports: [
    ScAccordion,
    ScAccordionItem,
    ScAccordionHeader,
    ScAccordionTrigger,
    ScAccordionTriggerIcon,
    ScAccordionPanel,
    ScAccordionPanelBody,
    ScAccordionPanelContent,
    ScButton,
    SiChevronDownIcon,
  ],
  template: \`
    <div class="w-full max-w-lg space-y-4">
      <div class="flex gap-2">
        <button scButton variant="outline" size="sm" (click)="open.set(all)">
          Expand all
        </button>
        <button scButton variant="outline" size="sm" (click)="open.set([])">
          Collapse all
        </button>
      </div>
      <div scAccordion multiple [(value)]="open" (valueChange)="count()">
        <div scAccordionItem value="notifications">
          <h3 scAccordionHeader>
            <button scAccordionTrigger>
              Notification Settings
              <svg siChevronDownIcon scAccordionTriggerIcon></svg>
            </button>
          </h3>
          <div scAccordionPanel>
            <ng-template scAccordionPanelContent>
              <div scAccordionPanelBody>
                Manage how you receive notifications. You can enable email
                alerts for updates or push notifications for mobile devices.
              </div>
            </ng-template>
          </div>
        </div>
        <div scAccordionItem value="privacy">
          <h3 scAccordionHeader>
            <button scAccordionTrigger>
              Privacy & Security
              <svg siChevronDownIcon scAccordionTriggerIcon></svg>
            </button>
          </h3>
          <div scAccordionPanel>
            <ng-template scAccordionPanelContent>
              <div scAccordionPanelBody>
                Control your privacy settings and security preferences. Enable
                two-factor authentication, manage connected devices, review
                active sessions, and configure data sharing preferences. You can
                also download your data or delete your account.
              </div>
            </ng-template>
          </div>
        </div>
        <div scAccordionItem value="billing">
          <h3 scAccordionHeader>
            <button scAccordionTrigger>
              Billing & Subscription
              <svg siChevronDownIcon scAccordionTriggerIcon></svg>
            </button>
          </h3>
          <div scAccordionPanel>
            <ng-template scAccordionPanelContent>
              <div scAccordionPanelBody>
                View your current plan, payment history, and upcoming invoices.
                Update your payment method, change your subscription tier, or
                cancel your subscription.
              </div>
            </ng-template>
          </div>
        </div>
      </div>
      <p class="text-muted-foreground text-sm">
        Opened or closed by hand: {{ changes() }}
      </p>
    </div>
  \`,
  host: { class: 'flex w-full justify-center' },
  encapsulation: ViewEncapsulation.None,
})
export class MultipleAccordionDemo {
  private readonly all = ['notifications', 'privacy', 'billing'];
  private readonly open = signal<readonly string[]>(['notifications']);
  private readonly changes = signal(0);

  private count(): void {
    this.changes.update((changes) => changes + 1);
  }
}`;
}
