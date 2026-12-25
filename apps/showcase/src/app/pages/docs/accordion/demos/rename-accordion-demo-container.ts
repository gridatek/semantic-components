import { Component, ViewEncapsulation } from '@angular/core';
import { DemoContainer } from '../../../../components/demo-container/demo-container';
import { RenameAccordionDemo } from './rename-accordion-demo';

@Component({
  selector: 'app-rename-accordion-demo-container',
  imports: [DemoContainer, RenameAccordionDemo],
  template: `
    <app-demo-container
      title="Rename"
      demoUrl="/demos/accordion/rename-accordion-demo"
      [code]="code"
    >
      <app-rename-accordion-demo />
    </app-demo-container>
  `,
  host: { class: 'block w-full' },
  encapsulation: ViewEncapsulation.None,
})
export class RenameAccordionDemoContainer {
  private readonly code = `import {
  Component,
  ElementRef,
  ViewEncapsulation,
  effect,
  signal,
  viewChild,
} from '@angular/core';
import {
  ScAccordion,
  ScAccordionHeader,
  ScAccordionItem,
  ScAccordionPanel,
  ScAccordionPanelBody,
  ScAccordionPanelContent,
  ScAccordionTrigger,
  ScAccordionTriggerIcon,
  ScButton,
  ScInput,
} from '@semantic-components/ui';
import { SiChevronDownIcon, SiPencilIcon } from '@semantic-icons/lucide-icons';

interface Step {
  readonly id: string;
  readonly name: string;
  readonly text: string;
}

/** A title renamed in place: an input takes the trigger's place, and gives it back; the item stays open. */
@Component({
  selector: 'app-rename-accordion-demo',
  imports: [
    ScAccordion,
    ScAccordionItem,
    ScAccordionHeader,
    ScAccordionTrigger,
    ScAccordionTriggerIcon,
    ScAccordionPanel,
    ScAccordionPanelBody,
    ScAccordionPanelContent,
    ScButton,
    ScInput,
    SiChevronDownIcon,
    SiPencilIcon,
  ],
  template: \`
    <div class="w-full max-w-lg space-y-4">
      <div scAccordion [(value)]="open" (valueChange)="count()">
        @for (step of steps(); track step.id) {
          <div scAccordionItem [value]="step.id">
            <div class="flex items-center gap-2">
              <h3 scAccordionHeader class="flex-1">
                @if (renaming() === step.id) {
                  <input
                    scInput
                    aria-label="Name"
                    #name
                    [value]="step.name"
                    (keydown.enter)="$event.preventDefault(); edit.focus()"
                    (keydown.escape)="renaming.set(null); edit.focus()"
                    (blur)="rename(step.id, name.value)"
                  />
                } @else {
                  <button scAccordionTrigger>
                    {{ step.name }}
                    <svg siChevronDownIcon scAccordionTriggerIcon></svg>
                  </button>
                }
              </h3>
              <button
                scButton
                variant="ghost"
                size="icon-sm"
                #edit
                (click)="renaming.set(step.id)"
              >
                <svg siPencilIcon></svg>
                <span class="sr-only">Rename {{ step.name }}</span>
              </button>
            </div>
            <div scAccordionPanel>
              <ng-template scAccordionPanelContent>
                <div scAccordionPanelBody>{{ step.text }}</div>
              </ng-template>
            </div>
          </div>
        }
      </div>
      <p class="text-muted-foreground text-sm">
        Opened or closed by hand: {{ changes() }}
      </p>
    </div>
  \`,
  host: { class: 'flex w-full justify-center' },
  encapsulation: ViewEncapsulation.None,
})
export class RenameAccordionDemo {
  private readonly open = signal<readonly string[]>(['kickoff']);
  /** Renaming is none. */
  private readonly changes = signal(0);
  /** The step whose name is being edited. */
  private readonly renaming = signal<string | null>(null);

  private readonly steps = signal<readonly Step[]>([
    {
      id: 'kickoff',
      name: 'Kick-off',
      text: 'Agree on the goals, the budget and who decides.',
    },
    {
      id: 'design',
      name: 'Design',
      text: 'Two rounds of mock-ups, then one direction.',
    },
    {
      id: 'launch',
      name: 'Launch',
      text: 'The site goes live, the old one redirects to it.',
    },
  ]);

  private readonly input = viewChild<ElementRef<HTMLInputElement>>('name');

  constructor() {
    effect(() => this.input()?.nativeElement.select());
  }

  private count(): void {
    this.changes.update((changes) => changes + 1);
  }

  /** The focus left the input: its name is kept, unless it was cancelled. */
  private rename(id: string, name: string): void {
    if (this.renaming() !== id) return;
    if (name.trim())
      this.steps.update((steps) =>
        steps.map((step) =>
          step.id === id ? { ...step, name: name.trim() } : step,
        ),
      );
    this.renaming.set(null);
  }
}`;
}
