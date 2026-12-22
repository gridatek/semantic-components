import { Directive, computed, input } from '@angular/core';
import { cn } from 'cn';
import { injectStyle } from '../../config/style';

/**
 * What a panel shows, inside its `ng-template scAccordionPanelContent`: its
 * padding and text. Its own element because the panel's height animates —
 * shadcn's inner div.
 */
@Directive({
  selector: 'div[scAccordionPanelBody]',
  host: {
    '[class]': 'class()',
  },
})
export class ScAccordionPanelBody {
  private readonly styles = injectStyle().accordion;

  readonly classInput = input<string>('', { alias: 'class' });

  private readonly class = computed(() =>
    cn(this.styles.body, this.classInput()),
  );
}
