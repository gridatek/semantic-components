import { Directive, computed, input } from '@angular/core';
import { cn } from 'cn';
import { injectStyle } from '../../config/style';

@Directive({
  selector: 'div[scAttachmentBody]',
  host: {
    'data-slot': 'attachment-body',
    '[class]': 'class()',
  },
})
export class ScAttachmentBody {
  private readonly styles = injectStyle().attachment;
  readonly classInput = input<string>('', { alias: 'class' });

  private readonly class = computed(() =>
    cn(this.styles.body, this.classInput()),
  );
}
