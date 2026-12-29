import { Directive, computed, input } from '@angular/core';
import { cn } from 'cn';
import { injectStyle } from '../../config/style';

@Directive({
  selector: 'div[scMessageContentWrapper]',
  host: {
    'data-slot': 'message-content-wrapper',
    '[class]': 'class()',
  },
})
export class ScMessageContentWrapper {
  private readonly styles = injectStyle().message;
  readonly classInput = input<string>('', { alias: 'class' });

  private readonly class = computed(() =>
    cn(this.styles.contentWrapper, this.classInput()),
  );
}
