import { NgTemplateOutlet } from '@angular/common';
import {
  Component,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  contentChild,
  input,
} from '@angular/core';
import { ScTableContainer } from '@semantic-components/ui';
import {
  ScCodeBlock,
  ScCodeBlockContent,
} from '@semantic-components/ui/code-block';
import { cn } from 'cn';
import { ScMarkdownCode } from './markdown-code';
import { markdownBlocks } from './markdown-nodes';

/**
 * Markdown (GitHub's) as elements, set by Typeset: `[scMarkdown]="text"`.
 * While it streams (`streaming`), what is half written is finished: no `**`
 * or half a link on the screen. Its code blocks are Code Blocks, or yours
 * (`scMarkdownCode`). For text you don't trust, a model's: its HTML is shown
 * as text, and its images as links unless you ask for them (`images`) — an
 * image is asked for as soon as it is drawn, wherever its address leads.
 */
@Component({
  selector: 'div[scMarkdown]',
  imports: [
    NgTemplateOutlet,
    ScCodeBlock,
    ScCodeBlockContent,
    ScTableContainer,
  ],
  // Its texts are inline: whitespace around them would show.
  // prettier-ignore
  template: `
    <ng-container [ngTemplateOutlet]="flow" [ngTemplateOutletContext]="{ $implicit: blocks() }" />

    <ng-template #flow let-blocks>
      @for (block of blocks; track $index) {
        @switch (block.kind) {
          @case ('text') {<ng-container [ngTemplateOutlet]="run" [ngTemplateOutletContext]="{ $implicit: block.children }" />}
          @case ('paragraph') {<p><ng-container [ngTemplateOutlet]="run" [ngTemplateOutletContext]="{ $implicit: block.children }" /></p>}
          @case ('heading') {
            @switch (block.level) {
              @case (1) {<h1><ng-container [ngTemplateOutlet]="run" [ngTemplateOutletContext]="{ $implicit: block.children }" /></h1>}
              @case (2) {<h2><ng-container [ngTemplateOutlet]="run" [ngTemplateOutletContext]="{ $implicit: block.children }" /></h2>}
              @case (3) {<h3><ng-container [ngTemplateOutlet]="run" [ngTemplateOutletContext]="{ $implicit: block.children }" /></h3>}
              @case (4) {<h4><ng-container [ngTemplateOutlet]="run" [ngTemplateOutletContext]="{ $implicit: block.children }" /></h4>}
              @case (5) {<h5><ng-container [ngTemplateOutlet]="run" [ngTemplateOutletContext]="{ $implicit: block.children }" /></h5>}
              @default {<h6><ng-container [ngTemplateOutlet]="run" [ngTemplateOutletContext]="{ $implicit: block.children }" /></h6>}
            }
          }
          @case ('list') {
            @if (block.start === null) {
              <ul [class.contains-task-list]="block.tasks"><ng-container [ngTemplateOutlet]="items" [ngTemplateOutletContext]="{ $implicit: block.items }" /></ul>
            } @else {
              <ol [attr.start]="block.start === 1 ? null : block.start"><ng-container [ngTemplateOutlet]="items" [ngTemplateOutletContext]="{ $implicit: block.items }" /></ol>
            }
          }
          @case ('quote') {<blockquote><ng-container [ngTemplateOutlet]="flow" [ngTemplateOutletContext]="{ $implicit: block.blocks }" /></blockquote>}
          @case ('code') {
            @if (codeTemplate(); as template) {
              <ng-container [ngTemplateOutlet]="template" [ngTemplateOutletContext]="{ $implicit: block.text, language: block.language, complete: block.complete }" />
            } @else {
              <div scCodeBlock><pre scCodeBlockContent [code]="block.text" [language]="block.language || 'plaintext'"></pre></div>
            }
          }
          @case ('table') {
            <div scTableContainer><table>
              <thead><tr>@for (cell of block.header; track $index) {<th [style.text-align]="cell.alignment"><ng-container [ngTemplateOutlet]="run" [ngTemplateOutletContext]="{ $implicit: cell.children }" /></th>}</tr></thead>
              <tbody>@for (row of block.rows; track $index) {<tr>@for (cell of row; track $index) {<td [style.text-align]="cell.alignment"><ng-container [ngTemplateOutlet]="run" [ngTemplateOutletContext]="{ $implicit: cell.children }" /></td>}</tr>}</tbody>
            </table></div>
          }
          @case ('rule') {<hr />}
        }
      }
    </ng-template>

    <ng-template #items let-items>
      @for (item of items; track $index) {
        @if (item.checked === null) {
          <li><ng-container [ngTemplateOutlet]="flow" [ngTemplateOutletContext]="{ $implicit: item.blocks }" /></li>
        } @else {
          <li class="task-list-item"><label><input type="checkbox" class="accent-primary me-[0.5em] align-[-0.1em]" disabled [checked]="item.checked" /><ng-container [ngTemplateOutlet]="run" [ngTemplateOutletContext]="{ $implicit: item.label }" /></label><ng-container [ngTemplateOutlet]="flow" [ngTemplateOutletContext]="{ $implicit: item.blocks }" /></li>
        }
      }
    </ng-template>

    <ng-template #run let-nodes>@for (node of nodes; track $index) {@switch (node.kind) {@case ('text') {{{ node.text }}}@case ('code') {<code>{{ node.text }}</code>}@case ('strong') {<strong><ng-container [ngTemplateOutlet]="run" [ngTemplateOutletContext]="{ $implicit: node.children }" /></strong>}@case ('em') {<em><ng-container [ngTemplateOutlet]="run" [ngTemplateOutletContext]="{ $implicit: node.children }" /></em>}@case ('del') {<del><ng-container [ngTemplateOutlet]="run" [ngTemplateOutletContext]="{ $implicit: node.children }" /></del>}@case ('link') {<a [href]="node.href" [attr.title]="node.title"><ng-container [ngTemplateOutlet]="run" [ngTemplateOutletContext]="{ $implicit: node.children }" /></a>}@case ('image') {@if (images()) {<img [src]="node.src" [alt]="node.alt" />} @else {<a [href]="node.src">{{ node.alt || node.src }}</a>}}@case ('break') {<br />}}}</ng-template>
  `,
  host: {
    '[class]': 'class()',
  },
  encapsulation: ViewEncapsulation.None,
})
export class ScMarkdown {
  readonly classInput = input<string>('', { alias: 'class' });
  /** The Markdown. */
  readonly source = input.required<string>({ alias: 'scMarkdown' });
  /** More is coming: what is half written is finished, not shown as typed. */
  readonly streaming = input(false, { transform: booleanAttribute });
  /** Shows its images. Off, each is a link with its text. */
  readonly images = input(false, { transform: booleanAttribute });

  private readonly code = contentChild(ScMarkdownCode);
  private readonly codeTemplate = computed(() => this.code()?.ɵtemplate);
  private readonly blocks = computed(() =>
    markdownBlocks(this.source(), this.streaming()),
  );

  private readonly class = computed(() =>
    cn(
      // Its place's text: a bubble's size and color. Without the page's
      // colors, Typeset takes the text's own, for titles and behind code.
      'typeset w-full min-w-0 text-[length:inherit] text-inherit [--color-foreground:initial] [--color-muted:initial]',
      this.classInput(),
    ),
  );
}
