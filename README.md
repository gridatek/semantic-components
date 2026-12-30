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

- **You write the markup.** Parts are directives on your own elements: `<button scButton>` stays a button, with your text and your icons.
- **Eight styles, or yours.** shadcn/ui's eight styles, with dark mode. Your own style is one typed object.
- **State in the template.** A dialog opens with `[(open)]` and a signal, not with a service.
- **Made for Signal Forms.** Controls take `[formField]`, and a field ties its label, description and errors to its control.
- **Accessible.** Keyboard, focus and ARIA, built on Angular Aria and the CDK, and tested with axe.
- **For every reader.** Right to left, and dates and numbers in the user's own format. Works with server rendering.
- **More than the basics.** Data table, charts, editor, PDF viewer and others, each imported on its own, so you load only what you use.

## Contributing

Needs Node.js (its version is in `.nvmrc`).

```sh
npm ci
node scripts/showcase-config.mjs dev
npx nx serve showcase
```

The website then runs at http://localhost:4200. How the library is built, tested and released is in [docs](docs/README.md); its open work in the [issues](https://github.com/gridatek/semantic-components/issues).

## License

MIT
