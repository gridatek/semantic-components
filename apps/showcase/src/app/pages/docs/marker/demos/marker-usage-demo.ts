import { Component, ViewEncapsulation } from '@angular/core';
import {
  ScMarker,
  ScMarkerBody,
  ScMarkerIcon,
  ScSpinner,
} from '@semantic-components/ui';
import {
  SiGitBranchIcon,
  SiLoaderCircleIcon,
  SiSearchIcon,
} from '@semantic-icons/lucide-icons';

@Component({
  selector: 'app-marker-usage-demo',
  imports: [
    ScMarker,
    ScMarkerIcon,
    ScMarkerBody,
    ScSpinner,
    SiGitBranchIcon,
    SiLoaderCircleIcon,
    SiSearchIcon,
  ],
  template: `
    <div class="flex w-full max-w-sm flex-col gap-8 py-6">
      <div scMarker>
        <span scMarkerIcon><svg siGitBranchIcon></svg></span>
        <span scMarkerBody>Switched to a new branch</span>
      </div>
      <div scMarker role="status">
        <span scMarkerIcon
          ><svg scSpinner siLoaderCircleIcon aria-label="Thinking"></svg
        ></span>
        <span scMarkerBody class="shimmer motion-reduce:shimmer-none"
          >Thinking...</span
        >
      </div>
      <div scMarker variant="separator">
        <span scMarkerBody>Conversation compacted</span>
      </div>
      <div scMarker>
        <span scMarkerIcon><svg siSearchIcon></svg></span>
        <span scMarkerBody>Explored 4 files</span>
      </div>
    </div>
  `,
  host: { class: 'flex w-full justify-center' },
  encapsulation: ViewEncapsulation.None,
})
export class MarkerUsageDemo {}
