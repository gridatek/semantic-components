import { Component, ViewEncapsulation } from '@angular/core';
import { DemoContainer } from '../../../../components/demo-container/demo-container';
import { ImagesMarkdownDemo } from './images-markdown-demo';

@Component({
  selector: 'app-images-markdown-demo-container',
  imports: [DemoContainer, ImagesMarkdownDemo],
  template: `
    <app-demo-container
      title="Images"
      demoUrl="/demos/markdown/images-markdown-demo"
      [code]="code"
    >
      <app-images-markdown-demo />
    </app-demo-container>
  `,
  host: { class: 'block w-full' },
  encapsulation: ViewEncapsulation.None,
})
export class ImagesMarkdownDemoContainer {
  private readonly code = `import { Component, ViewEncapsulation } from '@angular/core';
import { ScMarkdown } from '@semantic-components/ui/markdown';

/** \`images\`: shown, for text you trust. */
@Component({
  selector: 'app-images-markdown-demo',
  imports: [ScMarkdown],
  template: \`<div [scMarkdown]="source" images></div>\`,
  host: { class: 'block w-full max-w-md' },
  encapsulation: ViewEncapsulation.None,
})
export class ImagesMarkdownDemo {
  private readonly source = \`The view from the hut:

![Snowy mountains above a lake](/images/cropper-mountains.jpg)\`;
}`;
}
