import { Component, ViewEncapsulation } from '@angular/core';
import { DemoContainer } from '../../../../components/demo-container/demo-container';
import { AspectRatioImageCropperDemo } from './aspect-ratio-image-cropper-demo';

@Component({
  selector: 'app-aspect-ratio-image-cropper-demo-container',
  imports: [DemoContainer, AspectRatioImageCropperDemo],
  template: `
    <app-demo-container
      title="Aspect ratio"
      [code]="code"
      demoUrl="/demos/image-cropper/aspect-ratio-image-cropper-demo"
    >
      <app-aspect-ratio-image-cropper-demo />
    </app-demo-container>
  `,
  host: { class: 'block w-full' },
  encapsulation: ViewEncapsulation.None,
})
export class AspectRatioImageCropperDemoContainer {
  private readonly code = `import { Component, ViewEncapsulation, computed, signal } from '@angular/core';
import {
  ScFrame,
  ScImageCropper,
  ScImageCropperFlip,
  ScImageCropperGrid,
  ScImageCropperHandle,
  ScImageCropperImage,
  ScImageCropperSelection,
  ScImageCropperViewport,
  ScToggleGroup,
  ScToggleGroupItem,
} from '@semantic-components/ui';
import {
  SiCaretsToAxisDashedHorizontalIcon,
  SiCaretsToAxisDashedVerticalIcon,
} from '@semantic-icons/lucide-icons';

/**
 * The ratio from your own control, a toggle group here: the crop refits
 * about its middle. No less than 64 px either way; flips both ways.
 */
@Component({
  selector: 'app-aspect-ratio-image-cropper-demo',
  imports: [
    ScFrame,
    ScImageCropper,
    ScImageCropperViewport,
    ScImageCropperImage,
    ScImageCropperSelection,
    ScImageCropperGrid,
    ScImageCropperHandle,
    ScImageCropperFlip,
    ScToggleGroup,
    ScToggleGroupItem,
    SiCaretsToAxisDashedVerticalIcon,
    SiCaretsToAxisDashedHorizontalIcon,
  ],
  template: \`
    <div
      scImageCropper
      aria-label="Photo"
      [aspectRatio]="ratio()"
      [minWidth]="64"
      [minHeight]="64"
    >
      <div scImageCropperViewport scFrame class="h-72">
        <img
          scImageCropperImage
          src="/images/cropper-mountains.jpg"
          alt="Mountains at dawn"
        />
        <div
          scImageCropperSelection
          aria-label="Crop"
          valueText="{width} by {height} pixels, at {x}, {y}"
        >
          <div scImageCropperGrid></div>
        </div>
        @for (handle of handles; track handle.position) {
          <div
            [scImageCropperHandle]="handle.position"
            [attr.aria-label]="handle.label"
            valueText="{width} by {height} pixels"
          ></div>
        }
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <div
          scToggleGroup
          variant="outline"
          aria-label="Aspect ratio"
          [(value)]="choice"
        >
          <button scToggleGroupItem value="free">Free</button>
          <button scToggleGroupItem value="square">Square</button>
          <button scToggleGroupItem value="wide">Wide</button>
        </div>
        <button scImageCropperFlip>
          <svg siCaretsToAxisDashedVerticalIcon></svg>
          <span class="sr-only">Flip</span>
        </button>
        <button scImageCropperFlip direction="vertical">
          <svg siCaretsToAxisDashedHorizontalIcon></svg>
          <span class="sr-only">Flip vertically</span>
        </button>
      </div>
    </div>
  \`,
  host: { class: 'block w-full' },
  encapsulation: ViewEncapsulation.None,
})
export class AspectRatioImageCropperDemo {
  private readonly choice = signal(['free']);

  private readonly ratio = computed(() => {
    const choice = this.choice()[0];
    return choice === 'square' ? 1 : choice === 'wide' ? 16 / 9 : null;
  });

  private readonly handles = [
    { position: 'nw', label: 'Top left corner' },
    { position: 'n', label: 'Top edge' },
    { position: 'ne', label: 'Top right corner' },
    { position: 'e', label: 'Right edge' },
    { position: 'se', label: 'Bottom right corner' },
    { position: 's', label: 'Bottom edge' },
    { position: 'sw', label: 'Bottom left corner' },
    { position: 'w', label: 'Left edge' },
  ] as const;
}`;
}
