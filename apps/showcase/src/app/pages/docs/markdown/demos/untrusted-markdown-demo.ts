import { Component, ViewEncapsulation } from '@angular/core';
import { ScMarkdown } from '@semantic-components/ui/markdown';

/** A model's reply: its HTML is text, its image a link, a link that runs a script no link. */
@Component({
  selector: 'app-untrusted-markdown-demo',
  imports: [ScMarkdown],
  template: `<div [scMarkdown]="source"></div>`,
  host: { class: 'block w-full max-w-md' },
  encapsulation: ViewEncapsulation.None,
})
export class UntrustedMarkdownDemo {
  private readonly source = `HTML is shown as it is written: <b onclick="alert(1)">press me</b>.

An image waits for a click: ![A tracking pixel](https://example.com/pixel.png)

A script is never a link: [press me](javascript:alert(1)).`;
}
