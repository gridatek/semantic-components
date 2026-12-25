import { AccordionGroup } from '@angular/aria/accordion';
import {
  Directive,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
} from '@angular/core';
import { cn } from 'cn';
import { injectStyle } from '../../config/style';
import { bindInput } from '../../utils';
import type { ScAccordionItem } from './accordion-item';

/**
 * An accordion: items whose panels open and close under their heading. Holds
 * which are open (`[(value)]`, their values).
 */
@Directive({
  selector: '[scAccordion]',
  exportAs: 'scAccordion',
  hostDirectives: [
    {
      directive: AccordionGroup,
      inputs: ['disabled'],
    },
  ],
  host: {
    '[class]': 'class()',
  },
})
export class ScAccordion {
  private readonly styles = injectStyle().accordion;

  readonly classInput = input<string>('', { alias: 'class' });
  /** Several items open at once; one at a time by default. */
  readonly multiple = input<boolean, unknown>(false, {
    transform: booleanAttribute,
  });
  /** The open items' values; `[(value)]`. `(valueChange)`: once for each change. */
  readonly value = model<readonly string[]>([]);

  /** Its items: they add and remove themselves. */
  readonly ɵitems = new Set<ScAccordionItem>();

  private readonly class = computed(() =>
    cn(this.styles.root, this.classInput()),
  );

  constructor() {
    // Aria's default is several at once: one at a time here, as Base UI.
    bindInput(inject(AccordionGroup).multiExpandable, this.multiple);
  }

  /** An item's trigger is open, or closed: the value follows, if it isn't so already. */
  ɵfollow(item: ScAccordionItem, expanded: boolean): void {
    if (item.open() === expanded) return;
    const value = item.value();
    if (expanded) {
      this.value.update((open) =>
        this.multiple() ? [...open, value] : [value],
      );
      return;
    }
    // One at a time, closed by another one opening: that one writes the value.
    const replaced =
      !this.multiple() &&
      [...this.ɵitems].some((other) => other.ɵexpanded() && !other.open());
    if (!replaced) this.value.update((open) => open.filter((v) => v !== value));
  }
}
