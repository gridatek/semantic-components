import { Directive, computed, inject, input } from '@angular/core';
import { cn } from 'cn';
import { injectStyle } from '../../config/style';
import { ScPopoverProvider } from './popover-provider';

/**
 * The popover, in the style's look: a dialog (`role="dialog"`) named by its
 * title and described by its description. Focus moves into it as it opens
 * and back to the trigger as it closes; it animates in and out.
 */
@Directive({
  selector: 'div[scPopover]',
  host: {
    // Read by the parts inside that blend in (a calendar: no background).
    'data-slot': 'popover',
    role: 'dialog',
    '[id]': 'popover.id',
    '[attr.aria-labelledby]': 'labelledByInput() || titleId()',
    '[attr.aria-describedby]': 'descriptionId()',
    '[attr.data-side]': 'popover.placedSide()',
    '[class]': 'class()',
    '(pointerenter)': 'popover.timing.cancel()',
    '(pointerleave)': 'onPointerLeave()',
    'animate.enter': 'animate-in fade-in-0 zoom-in-95',
    'animate.leave': 'animate-out fade-out-0 zoom-out-95',
  },
})
export class ScPopover {
  private readonly styles = injectStyle().popover;
  private readonly popover = inject(ScPopoverProvider);
  private readonly titleId = this.popover.ɵtitleId.asReadonly();
  private readonly descriptionId = this.popover.ɵdescriptionId.asReadonly();
  readonly classInput = input<string>('', { alias: 'class' });
  readonly labelledByInput = input('', { alias: 'aria-labelledby' });

  private readonly class = computed(() =>
    cn(this.styles.popup, this.classInput()),
  );

  /** Opened by the pointer's hover: leaving it closes it. */
  private onPointerLeave(): void {
    if (this.popover.ɵopenedByHover)
      this.popover.timing.closeSoon(this.popover.trigger()?.closeDelay() ?? 0);
  }
}
