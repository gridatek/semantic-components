import { Directive, TemplateRef, inject } from '@angular/core';

/** What a code block's template gets. */
export interface ScMarkdownCodeContext {
  /** The code. */
  readonly $implicit: string;
  /** Its language, as the fence says it; `''` without one. */
  readonly language: string;
  /** Its closing fence has come: false while it streams. */
  readonly complete: boolean;
}

/**
 * How a code block looks in a `scMarkdown`, written once inside it: your
 * header, your copy button. Without it, a plain Code Block.
 */
@Directive({ selector: 'ng-template[scMarkdownCode]' })
export class ScMarkdownCode {
  readonly ɵtemplate = inject<TemplateRef<ScMarkdownCodeContext>>(TemplateRef);

  static ngTemplateContextGuard(
    _: ScMarkdownCode,
    context: unknown,
  ): context is ScMarkdownCodeContext {
    return true;
  }
}
