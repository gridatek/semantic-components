import { AccordionPanel } from '@angular/aria/accordion';
import { Directive, computed, inject, input } from '@angular/core';
import { cn } from 'cn';
import { injectStyle } from '../../config/style';
import { ɵinjectPanelAnimation } from '../../utils/panel-animation';
import { SC_ACCORDION_ITEM } from './accordion-item-context';

/**
 * An item's panel (role region, named by its trigger). Its content, in an `ng-template scAccordionPanelContent`, is created when it
 * first opens and kept: closed, the panel is inert, and hidden once its height
 * has animated to nothing.
 *
 * Angular Aria's panel itself (extended, not a host directive), so the item
 * can give it to its trigger.
 */
@Directive({
  selector: '[scAccordionPanel]',
  exportAs: 'scAccordionPanel',
  host: {
    '[attr.hidden]': 'animation.closed() ? "" : null',
    '[class]': 'class()',
    '(animationend)': 'animation.end($event)',
  },
})
export class ScAccordionPanel extends AccordionPanel {
  private readonly styles = injectStyle().accordion;

  private readonly item = inject(SC_ACCORDION_ITEM);

  /** As its item, not its trigger: kept while the trigger is away (a title being renamed). */
  override readonly visible = this.item.open;

  private readonly animation = ɵinjectPanelAnimation(this.visible);

  readonly classInput = input<string>('', { alias: 'class' });

  private readonly class = computed(() =>
    cn(this.styles.panel, this.animation.class(), this.classInput()),
  );

  constructor() {
    super();
    this.item.registerPanel(this);
  }
}
