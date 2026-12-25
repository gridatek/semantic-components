import { Component, ViewEncapsulation, signal } from '@angular/core';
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

/** The open item saved on each change, by (valueChange): once, also when one opens in place of another. */
@Component({
  selector: 'app-save-accordion-demo',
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
  template: `
    <div class="w-full max-w-lg space-y-4">
      <div scAccordion [value]="saved()" (valueChange)="save($event)">
        @for (topic of topics; track topic.id) {
          <div scAccordionItem [value]="topic.id">
            <h3 scAccordionHeader>
              <button scAccordionTrigger>
                {{ topic.name }}
                <svg siChevronDownIcon scAccordionTriggerIcon></svg>
              </button>
            </h3>
            <div scAccordionPanel>
              <ng-template scAccordionPanelContent>
                <div scAccordionPanelBody>{{ topic.text }}</div>
              </ng-template>
            </div>
          </div>
        }
      </div>
      <p class="text-muted-foreground text-sm">Saves: {{ saves() }}</p>
    </div>
  `,
  host: { class: 'flex w-full justify-center' },
  encapsulation: ViewEncapsulation.None,
})
export class SaveAccordionDemo {
  private readonly saved = signal<readonly string[]>(['returns']);
  private readonly saves = signal(0);

  private readonly topics = [
    {
      id: 'delivery',
      name: 'Delivery',
      text: 'Two to four days, free from 50 euros.',
    },
    {
      id: 'returns',
      name: 'Returns',
      text: 'Within 30 days, with the label in the box.',
    },
    {
      id: 'warranty',
      name: 'Warranty',
      text: 'Two years on every part.',
    },
  ];

  /** Yours: to your server, or the browser's storage. */
  private save(open: readonly string[]): void {
    this.saved.set(open);
    this.saves.update((saves) => saves + 1);
  }
}
