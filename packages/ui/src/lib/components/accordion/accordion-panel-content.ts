import { AccordionContent } from '@angular/aria/accordion';
import {
  Directive,
  TemplateRef,
  ViewContainerRef,
  afterRenderEffect,
  inject,
} from '@angular/core';
import { SC_ACCORDION_ITEM } from './accordion-item-context';

/**
 * A panel's content, in a template: created when the panel first opens, then
 * kept — the close animates the content, not an empty box. Aria's own content
 * is destroyed on close, and only its internals can keep it.
 */
@Directive({
  selector: 'ng-template[scAccordionPanelContent]',
  // The content Aria's panel looks for (it warns without one).
  providers: [
    { provide: AccordionContent, useExisting: ScAccordionPanelContent },
  ],
})
export class ScAccordionPanelContent {
  constructor() {
    const item = inject(SC_ACCORDION_ITEM);
    const template = inject(TemplateRef);
    const container = inject(ViewContainerRef);
    let created = false;
    afterRenderEffect({
      write: () => {
        if (created || !item.open()) return;
        created = true;
        container.createEmbeddedView(template);
      },
    });
  }
}
