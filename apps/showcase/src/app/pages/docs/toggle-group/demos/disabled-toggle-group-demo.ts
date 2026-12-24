import { Component, ViewEncapsulation } from '@angular/core';
import { ScToggleGroup, ScToggleGroupItem } from '@semantic-components/ui';
import {
  SiItalicIcon,
  SiLetterBIcon,
  SiUnderlineIcon,
} from '@semantic-icons/lucide-icons';

/** A disabled group: every item dimmed, out of the Tab order. */
@Component({
  selector: 'app-disabled-toggle-group-demo',
  imports: [
    ScToggleGroup,
    ScToggleGroupItem,
    SiLetterBIcon,
    SiItalicIcon,
    SiUnderlineIcon,
  ],
  template: `
    <div scToggleGroup disabled aria-label="Text formatting">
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
export class DisabledToggleGroupDemo {}
