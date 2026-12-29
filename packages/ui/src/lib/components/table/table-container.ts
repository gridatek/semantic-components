import {
  Directive,
  ElementRef,
  computed,
  contentChild,
  inject,
  input,
  signal,
} from '@angular/core';
import { cn } from 'cn';
import { ɵonContentResize } from '../../utils/content-resize';
import { ScTableCaption } from './table-caption';

/**
 * Round a table: scrolls a wide one sideways, instead of the page. While it
 * overflows it is a Tab stop, so the arrow keys scroll it. A region, named by
 * you (`aria-label`, `aria-labelledby`) — or, while it overflows, by the
 * table's caption.
 */
@Directive({
  selector: 'div[scTableContainer]',
  host: {
    '[attr.tabindex]': 'overflows() ? 0 : null',
    '[attr.role]': 'named() ? "region" : null',
    '[attr.aria-label]': 'ariaLabel()',
    '[attr.aria-labelledby]': 'labelledBy()',
    '[class]': 'class()',
  },
})
export class ScTableContainer {
  readonly classInput = input<string>('', { alias: 'class' });
  readonly ariaLabel = input<string | null>(null, { alias: 'aria-label' });
  readonly labelledByInput = input('', { alias: 'aria-labelledby' });

  private readonly caption = contentChild(ScTableCaption);
  private readonly overflows = signal(false);

  private readonly labelledBy = computed(() => {
    if (this.labelledByInput()) return this.labelledByInput();
    if (this.ariaLabel() || !this.overflows()) return null;
    return this.caption()?.id() ?? null;
  });
  private readonly named = computed(
    () => !!(this.ariaLabel() || this.labelledBy()),
  );

  private readonly class = computed(() =>
    cn(
      'relative w-full overflow-x-auto outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-1',
      this.classInput(),
    ),
  );

  constructor() {
    const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    // Over a pixel: sizes are rounded.
    ɵonContentResize(element, () =>
      this.overflows.set(
        element.scrollWidth - element.clientWidth > 1 ||
          element.scrollHeight - element.clientHeight > 1,
      ),
    );
  }
}
