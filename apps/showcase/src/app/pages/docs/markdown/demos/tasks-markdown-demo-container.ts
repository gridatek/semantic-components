import { Component, ViewEncapsulation } from '@angular/core';
import { DemoContainer } from '../../../../components/demo-container/demo-container';
import { TasksMarkdownDemo } from './tasks-markdown-demo';

@Component({
  selector: 'app-tasks-markdown-demo-container',
  imports: [DemoContainer, TasksMarkdownDemo],
  template: `
    <app-demo-container
      title="Task list"
      demoUrl="/demos/markdown/tasks-markdown-demo"
      [code]="code"
    >
      <app-tasks-markdown-demo />
    </app-demo-container>
  `,
  host: { class: 'block w-full' },
  encapsulation: ViewEncapsulation.None,
})
export class TasksMarkdownDemoContainer {
  private readonly code = `import { Component, ViewEncapsulation } from '@angular/core';
import { ScMarkdown } from '@semantic-components/ui/markdown';

/** GitHub's task list: each checkbox shows a state, named by its text. */
@Component({
  selector: 'app-tasks-markdown-demo',
  imports: [ScMarkdown],
  template: \`<div [scMarkdown]="source"></div>\`,
  host: { class: 'block w-full max-w-md' },
  encapsulation: ViewEncapsulation.None,
})
export class TasksMarkdownDemo {
  private readonly source = \`Before the release:

- [x] Run the tests
- [x] Update the **changelog**
- [ ] Publish the packages
  - \\\`ui\\\` first
  - \\\`styles\\\` next\`;
}`;
}
