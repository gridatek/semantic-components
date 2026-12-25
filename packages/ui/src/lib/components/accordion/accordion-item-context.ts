import type { AccordionPanel, AccordionTrigger } from '@angular/aria/accordion';
import { InjectionToken, type Signal } from '@angular/core';

/** An item, for its trigger and panel to register as they are created. */
export interface ScAccordionItemContext {
  /** Open: its panel shows, its trigger there or not. */
  readonly open: Signal<boolean>;
  registerTrigger(trigger: AccordionTrigger): void;
  unregisterTrigger(trigger: AccordionTrigger): void;
  registerPanel(panel: AccordionPanel): void;
}

export const SC_ACCORDION_ITEM = new InjectionToken<ScAccordionItemContext>(
  'ScAccordionItem',
);
