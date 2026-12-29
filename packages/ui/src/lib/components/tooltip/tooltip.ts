import { Directive, computed, inject, input } from '@angular/core';
import { cn } from 'cn';
import { injectStyle } from '../../config/style';
import { SC_TOOLTIP_CONTEXT } from './tooltip-context';

/**
 * The tooltip, in the style's look: `role="tooltip"`, described by its
 * trigger while open. The pointer can move onto it (it stays open); it
 * animates in and out.
 */
@Directive({
  selector: 'div[scTooltip]',
  host: {
    'data-slot': 'tooltip',
    role: 'tooltip',
    '[id]': 'tooltip.id',
    '[attr.data-side]': 'tooltip.placedSide()',
    '[class]': 'class()',
    '(pointerenter)': 'keepOpen()',
    '(pointerleave)': 'hideSoon()',
    'animate.enter': 'animate-in fade-in-0 zoom-in-95',
    'animate.leave': 'animate-out fade-out-0 zoom-out-95',
  },
})
export class ScTooltip {
  private readonly styles = injectStyle().tooltip;
  private readonly tooltip = inject(SC_TOOLTIP_CONTEXT);
  readonly classInput = input<string>('', { alias: 'class' });

  private readonly class = computed(() =>
    cn('relative duration-100', this.styles.popup, this.classInput()),
  );

  private keepOpen(): void {
    this.tooltip.ɵkeepOpen();
  }

  private hideSoon(): void {
    this.tooltip.ɵhideSoon();
  }
}
