<p align="center">
  <img src="logo.svg" alt="Semantic Components logo" width="96" height="96" />
</p>

# Semantic Components

A collection of accessible, customizable UI components for Angular applications, in the styles of [shadcn/ui](https://ui.shadcn.com).

**[semantic-components.com](https://semantic-components.com)** — every component, with live examples and its API.

## Quick start

1. Install the components, their styles and what they build on:

   ```sh
   npm install @semantic-components/ui @semantic-components/styles @angular/aria @angular/cdk class-variance-authority cn
   ```

2. Set up Tailwind CSS and copy the theme into your `styles.css`: [Get started](https://semantic-components.com/docs/overview/get-started) has each step and the file to copy.

3. Use a component:

   ```ts
   import { Component } from '@angular/core';
   import { ScButton } from '@semantic-components/ui';

   @Component({
     selector: 'app-save',
     imports: [ScButton],
     template: `<button scButton variant="outline">Save</button>`,
   })
   export class Save {}
   ```

The date components use the browser's Temporal API: until every browser has it, [add its polyfill](https://semantic-components.com/docs/overview/get-started).

## Packages

| Package                                                  | What it is                                                                |
| -------------------------------------------------------- | ------------------------------------------------------------------------- |
| [`@semantic-components/ui`](packages/ui)                 | The components; those built on another library have their own entry point |
| [`@semantic-components/styles`](packages/styles)         | Their classes, in eight styles                                            |
| [`@semantic-components/mcp-server`](packages/mcp-server) | The components' docs, for AI coding assistants                            |

What changed in each release: [CHANGELOG.md](CHANGELOG.md).

## Features

### Modern Angular Architecture

- **Angular** with standalone components (no NgModules)
- **Signals** for reactive state management
- **OnPush change detection** for optimal performance
- **TypeScript-first** with strict type safety

### Declarative

- **State-driven UI** - Control components through template bindings, not imperative methods
- **No .open() calls** - Use `[open]="signal()"` instead of `dialog.open()`
- **Template-based** - Everything lives in your templates, easy to see and understand
- **Reactive by default** - UI automatically updates with your state

### Composable

- **Specialized components** instead of one monolithic component with many inputs
- **Slot-based patterns** - Compose UIs by nesting components together
- **Maximum flexibility** - Build exactly what you need without prop drilling
- **Single responsibility** - Each component has one clear purpose

### Accessibility First

- **WCAG AA compliant** with full keyboard navigation
- **ARIA attributes** and semantic HTML
- **Focus management** and screen reader support
- **Color contrast** and responsive touch targets

### Modern Styling

- **Tailwind CSS 4** for utility-first styling
- **CSS custom properties** for easy theming
- **Dark mode support** built-in
- **Responsive design** with mobile-first approach

### Developer Experience

- **Comprehensive documentation** with live examples
- **Type-safe APIs** with input/output functions
- **Predictable patterns** across all components
- **Tree-shakeable** for optimal bundle sizes

## Contributing

Needs Node.js (its version is in `.nvmrc`).

```sh
npm ci
node scripts/showcase-config.mjs dev
npx nx serve showcase
```

The website then runs at http://localhost:4200. How the library is built, tested and released is in [docs](docs/README.md); its open work in [docs/todo.md](docs/todo.md).

## License

MIT
