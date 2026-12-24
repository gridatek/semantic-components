import { Component, ViewEncapsulation, signal } from '@angular/core';
import { ScToggleGroup, ScToggleGroupItem } from '@semantic-components/ui';
import {
  SiItalicIcon,
  SiLetterBIcon,
  SiUnderlineIcon,
} from '@semantic-icons/lucide-icons';

/** Several pressed at a time (multiple): bold, italic, underline. */
@Component({
  selector: 'app-toggle-group-usage-demo',
  imports: [
    ScToggleGroup,
    ScToggleGroupItem,
    SiLetterBIcon,
    SiItalicIcon,
    SiUnderlineIcon,
  ],
  template: `
    <div
      scToggleGroup
      variant="outline"
      multiple
      aria-label="Text formatting"
      [(value)]="formatting"
    >
      <button scToggleGroupItem value="bold">
        <svg siLetterBIcon></svg>
        <span class="sr-only">Bold</span>
      </button>
      <button scToggleGroupItem value="italic">
        <svg siItalicIcon></svg>
        <span class="sr-only">Italic</span>
      </button>
      <button scToggleGroupItem value="underline">
        <svg siUnderlineIcon></svg>
        <span class="sr-only">Underline</span>
      </button>
    </div>
  `,
  host: { class: 'flex w-full justify-center' },
  encapsulation: ViewEncapsulation.None,
})
export class ToggleGroupUsageDemo {
  private readonly formatting = signal<string[]>([]);
}
