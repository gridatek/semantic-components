import { Component, ViewEncapsulation } from '@angular/core';
import { ScMarker, ScMarkerBody } from '@semantic-components/ui';

/** variant: default (inline notes), separator (a label between lines), border (a row with a line under it). */
@Component({
  selector: 'app-variants-marker-demo',
  imports: [ScMarker, ScMarkerBody],
  template: `
    <div class="flex w-full max-w-sm flex-col gap-8 py-6">
      <div scMarker>
        <span scMarkerBody>A default marker for inline notes.</span>
      </div>
      <div scMarker variant="separator">
        <span scMarkerBody>A separator marker</span>
      </div>
      <div scMarker variant="border">
        <span scMarkerBody>A border marker for row boundaries.</span>
      </div>
    </div>
  `,
  host: { class: 'flex w-full justify-center' },
  encapsulation: ViewEncapsulation.None,
})
export class VariantsMarkerDemo {}
