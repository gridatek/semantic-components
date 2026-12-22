import { Component, ViewEncapsulation } from '@angular/core';
import { DemoContainer } from '../../../../components/demo-container/demo-container';
import { BasicAccordionDemo } from './basic-accordion-demo';

@Component({
  selector: 'app-basic-accordion-demo-container',
  imports: [DemoContainer, BasicAccordionDemo],
  template: `
    <app-demo-container
      title="Basic"
      demoUrl="/demos/accordion/basic-accordion-demo"
      [code]="code"
    >
      <app-basic-accordion-demo />
    </app-demo-container>
  `,
  host: { class: 'block w-full' },
  encapsulation: ViewEncapsulation.None,
})
export class BasicAccordionDemoContainer {
  private readonly code = `import { Component, ViewEncapsulation } from '@angular/core';
import {
  ScAccordion,
  ScAccordionHeader,
  ScAccordionItem,
  ScAccordionPanel,
  ScAccordionPanelBody,
  ScAccordionPanelContent,
  ScAccordionTrigger,
  ScAccordionTriggerIcon,
} from '@semantic-components/ui';
import { SiChevronDownIcon } from '@semantic-icons/lucide-icons';

/** One open at a time; [value] opens the first. */
@Component({
  selector: 'app-basic-accordion-demo',
  imports: [
    ScAccordion,
    ScAccordionItem,
    ScAccordionHeader,
    ScAccordionTrigger,
    ScAccordionTriggerIcon,
    ScAccordionPanel,
    ScAccordionPanelBody,
    ScAccordionPanelContent,
    SiChevronDownIcon,
  ],
  template: \`
    <div scAccordion [value]="['item-1']" class="max-w-lg">
      <div scAccordionItem value="item-1">
        <h3 scAccordionHeader>
          <button scAccordionTrigger>
            How do I reset my password?
            <svg siChevronDownIcon scAccordionTriggerIcon></svg>
          </button>
        </h3>
        <div scAccordionPanel>
          <ng-template scAccordionPanelContent>
            <div scAccordionPanelBody>
              Click on 'Forgot Password' on the login page, enter your email
              address, and we'll send you a link to reset your password. The
              link will expire in 24 hours.
            </div>
          </ng-template>
        </div>
      </div>
      <div scAccordionItem value="item-2">
        <h3 scAccordionHeader>
          <button scAccordionTrigger>
            Can I change my subscription plan?
            <svg siChevronDownIcon scAccordionTriggerIcon></svg>
          </button>
        </h3>
        <div scAccordionPanel>
          <ng-template scAccordionPanelContent>
            <div scAccordionPanelBody>
              Yes, you can upgrade or downgrade your plan at any time from your
              account settings. Changes will be reflected in your next billing
              cycle.
            </div>
          </ng-template>
        </div>
      </div>
      <div scAccordionItem value="item-3">
        <h3 scAccordionHeader>
          <button scAccordionTrigger>
            What payment methods do you accept?
            <svg siChevronDownIcon scAccordionTriggerIcon></svg>
          </button>
        </h3>
        <div scAccordionPanel>
          <ng-template scAccordionPanelContent>
            <div scAccordionPanelBody>
              We accept all major credit cards, PayPal, and bank transfers. All
              payments are processed securely through our payment partners.
            </div>
          </ng-template>
        </div>
      </div>
    </div>
  \`,
  host: { class: 'flex w-full justify-center' },
  encapsulation: ViewEncapsulation.None,
})
export class BasicAccordionDemo {}`;
}
