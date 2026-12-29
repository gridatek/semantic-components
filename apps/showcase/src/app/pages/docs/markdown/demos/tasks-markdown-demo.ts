import { Component, ViewEncapsulation } from '@angular/core';
import { ScMarkdown } from '@semantic-components/ui/markdown';

/** GitHub's task list: each checkbox shows a state, named by its text. */
@Component({
  selector: 'app-tasks-markdown-demo',
  imports: [ScMarkdown],
  template: `<div [scMarkdown]="source"></div>`,
  host: { class: 'block w-full max-w-md' },
  encapsulation: ViewEncapsulation.None,
})
export class TasksMarkdownDemo {
  private readonly source = `Before the release:

- [x] Run the tests
- [x] Update the **changelog**
- [ ] Publish the packages
  - \`ui\` first
  - \`styles\` next`;
}
