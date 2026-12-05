import { Component, ViewEncapsulation } from '@angular/core';
import { PreviewCardColumns } from './card-columns';

/**
 * Every demo of shadcn's Create preview, made with our parts, in shadcn's
 * order (registry blocks preview-02, then preview), in three columns at most:
 * one, two or three as the frame fits, every card at a column's width.
 */
@Component({
  selector: 'app-preview-cards',
  imports: [PreviewCardColumns],
  template: `
    <!-- Drawn in the browser as the app starts (on immediate), a few rows at a
      time (app-preview-card-columns): the server sends a placeholder — the
      cards' HTML (776 KB) drawn there and hydrated took WebKit on CI
      minutes. -->
    @defer (on immediate) {
      <app-preview-card-columns />
    } @placeholder {
      <div data-preview-cards-placeholder class="min-h-screen"></div>
    }
  `,
  host: { class: '@container block' },
  encapsulation: ViewEncapsulation.None,
})
export class PreviewCards {}
