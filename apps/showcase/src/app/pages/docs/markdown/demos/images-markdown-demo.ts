import { Component, ViewEncapsulation } from '@angular/core';
import { ScMarkdown } from '@semantic-components/ui/markdown';

/** `images`: shown, for text you trust. */
@Component({
  selector: 'app-images-markdown-demo',
  imports: [ScMarkdown],
  template: `<div [scMarkdown]="source" images></div>`,
  host: { class: 'block w-full max-w-md' },
  encapsulation: ViewEncapsulation.None,
})
export class ImagesMarkdownDemo {
  private readonly source = `The view from the hut:

![Snowy mountains above a lake](/images/cropper-mountains.jpg)`;
}
