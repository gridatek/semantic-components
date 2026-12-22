import { Component, ViewEncapsulation } from '@angular/core';
import { DemoContainer } from '../../../../components/demo-container/demo-container';
import { CardAccordionDemo } from './card-accordion-demo';

@Component({
  selector: 'app-card-accordion-demo-container',
  imports: [DemoContainer, CardAccordionDemo],
  template: `
    <app-demo-container
      title="Card"
      demoUrl="/demos/accordion/card-accordion-demo"
      [code]="code"
    >
      <app-card-accordion-demo />
    </app-demo-container>
  `,
  host: { class: 'block w-full' },
  encapsulation: ViewEncapsulation.None,
})
export class CardAccordionDemoContainer {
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
  ScCard,
  ScCardBody,
  ScCardDescription,
  ScCardHeader,
  ScCardTitle,
} from '@semantic-components/ui';
import { SiChevronDownIcon } from '@semantic-icons/lucide-icons';

/** In a card. */
@Component({
  selector: 'app-card-accordion-demo',
  imports: [
    ScAccordion,
    ScAccordionItem,
    ScAccordionHeader,
    ScAccordionTrigger,
    ScAccordionTriggerIcon,
    ScAccordionPanel,
    ScAccordionPanelBody,
    ScAccordionPanelContent,
    ScCard,
    ScCardHeader,
    ScCardTitle,
    ScCardDescription,
    ScCardBody,
    SiChevronDownIcon,
  ],
  template: \`
    <div scCard class="w-full max-w-sm">
      <div scCardHeader>
        <div scCardTitle>Subscription &amp; Billing</div>
        <p scCardDescription>
          Common questions about your account, plans, payments and
          cancellations.
        </p>
      </div>
      <div scCardBody>
        <div scAccordion [value]="['plans']">
          <div scAccordionItem value="plans">
            <h3 scAccordionHeader>
              <button scAccordionTrigger>
                What subscription plans do you offer?
                <svg siChevronDownIcon scAccordionTriggerIcon></svg>
              </button>
            </h3>
            <div scAccordionPanel>
              <ng-template scAccordionPanelContent>
                <div scAccordionPanelBody>
                  We offer three subscription tiers: Starter ($9/month),
                  Professional ($29/month), and Enterprise ($99/month). Each
                  plan includes increasing storage limits, API access, priority
                  support, and team collaboration features.
                </div>
              </ng-template>
            </div>
          </div>
          <div scAccordionItem value="billing">
            <h3 scAccordionHeader>
              <button scAccordionTrigger>
                How does billing work?
                <svg siChevronDownIcon scAccordionTriggerIcon></svg>
              </button>
            </h3>
            <div scAccordionPanel>
              <ng-template scAccordionPanelContent>
                <div scAccordionPanelBody>
                  Billing occurs automatically at the start of each billing
                  cycle. We accept all major credit cards, PayPal, and ACH
                  transfers for enterprise customers. You'll receive an invoice
                  via email after each payment.
                </div>
              </ng-template>
            </div>
          </div>
          <div scAccordionItem value="cancel">
            <h3 scAccordionHeader>
              <button scAccordionTrigger>
                How do I cancel my subscription?
                <svg siChevronDownIcon scAccordionTriggerIcon></svg>
              </button>
            </h3>
            <div scAccordionPanel>
              <ng-template scAccordionPanelContent>
                <div scAccordionPanelBody class="pb-0">
                  You can cancel your subscription anytime from your account
                  settings. There are no cancellation fees or penalties. Your
                  access will continue until the end of your current billing
                  period.
                </div>
              </ng-template>
            </div>
          </div>
        </div>
      </div>
    </div>
  \`,
  host: { class: 'flex w-full justify-center' },
  encapsulation: ViewEncapsulation.None,
})
export class CardAccordionDemo {}`;
}
