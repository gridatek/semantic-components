import { Directive, ElementRef, effect, inject } from '@angular/core';
import { PageMeta } from '../../services/page-meta';

/**
 * The page's lead paragraph, under its heading: its text is the page's
 * description — the `description` meta tag and the preview tags (PageMeta,
 * docs/seo.md). One text, written once, on the page.
 */
@Directive({
  selector: 'p[appPageDescription]',
})
export class PageDescription {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly pageMeta = inject(PageMeta);

  constructor() {
    // Once its text is in: the paragraph's children are made after it.
    effect(() => {
      const text = (this.host.nativeElement.textContent ?? '')
        .replace(/\s+/g, ' ')
        .trim();
      if (text) this.pageMeta.describe(text);
    });
  }
}
