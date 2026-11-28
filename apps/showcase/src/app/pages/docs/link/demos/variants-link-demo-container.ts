import { Component, ViewEncapsulation } from '@angular/core';
import { DemoContainer } from '../../../../components/demo-container/demo-container';
import { VariantsLinkDemo } from './variants-link-demo';

@Component({
  selector: 'app-variants-link-demo-container',
  imports: [DemoContainer, VariantsLinkDemo],
  template: `
    <app-demo-container
      title="Variants"
      demoUrl="/demos/link/variants-link-demo"
      [code]="code"
    >
      <app-variants-link-demo />
    </app-demo-container>
  `,
  host: { class: 'block w-full' },
  encapsulation: ViewEncapsulation.None,
})
export class VariantsLinkDemoContainer {
  private readonly code = `import { Component, ViewEncapsulation } from '@angular/core';
import { ScLink } from '@semantic-components/ui';

@Component({
  selector: 'app-variants-link-demo',
  imports: [ScLink],
  template: \`
    <div class="flex flex-wrap items-center gap-2">
      <a scLink href="/docs/components/tabs">Default</a>
      <a scLink variant="link" href="/docs/components/toggle"
        >Link<span class="sr-only"> variant</span></a
      >
      <a scLink variant="button" href="/docs/components/button"
        >Button<span class="sr-only"> variant</span></a
      >
      <a scLink variant="outline" href="/docs/components/badge">Outline</a>
      <a scLink variant="secondary" href="/docs/components/card">Secondary</a>
      <a scLink variant="ghost" href="/docs/components/dialog">Ghost</a>
      <a scLink variant="destructive" href="/docs/components/alert"
        >Destructive</a
      >
    </div>
  \`,
  host: { class: 'flex w-full justify-center' },
  encapsulation: ViewEncapsulation.None,
})
export class VariantsLinkDemo {}`;
}
