import { Directive, computed, input } from '@angular/core';
import type { ScItemSize, ScItemVariant } from '@semantic-components/styles';
import { cn } from 'cn';
import { injectStyle } from '../../config/style';

/**
 * A row of content — media, a title and description, actions — in the
 * style's look. On a link or a button the whole item does what it says,
 * named by its text.
 */
@Directive({
  selector: 'div[scItem], a[scItem], button[scItem]',
  host: {
    'data-slot': 'item',
    '[attr.data-variant]': 'variant()',
    '[attr.data-size]': 'size()',
    '[class]': 'class()',
  },
})
export class ScItem {
  private readonly styles = injectStyle().item;
  readonly classInput = input<string>('', { alias: 'class' });
  readonly variant = input<ScItemVariant>('default');
  readonly size = input<ScItemSize>('default');

  private readonly class = computed(() =>
    cn(
      this.styles.root({ variant: this.variant(), size: this.size() }),
      // A bare icon at its end (a chevron), sized.
      "[&>svg]:shrink-0 [&>svg:not([class*='size-'])]:size-4",
      '[button]:cursor-pointer [button]:text-start [button]:transition-colors [button]:hover:bg-muted',
      this.classInput(),
    ),
  );
}
