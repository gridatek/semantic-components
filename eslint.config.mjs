import nx from '@nx/eslint-plugin';

export default [
  ...nx.configs['flat/base'],
  ...nx.configs['flat/typescript'],
  ...nx.configs['flat/javascript'],
  {
    ignores: ['**/dist', '**/out-tsc'],
  },
  {
    files: ['**/*.ts', '**/*.tsx', '**/*.js', '**/*.jsx'],
    rules: {
      '@nx/enforce-module-boundaries': [
        'error',
        {
          enforceBuildableLibDependency: true,
          allow: ['^.*/eslint(\\.base)?\\.config\\.[cm]?[jt]s$'],
          depConstraints: [
            {
              sourceTag: '*',
              onlyDependOnLibsWithTags: ['*'],
            },
          ],
        },
      ],
    },
  },
  {
    files: [
      '**/*.ts',
      '**/*.tsx',
      '**/*.cts',
      '**/*.mts',
      '**/*.js',
      '**/*.jsx',
      '**/*.cjs',
      '**/*.mjs',
    ],
    // Override or add rules here
    rules: {
      // Angular Aria's public API only: its internals change without notice.
      'no-restricted-properties': [
        'error',
        {
          property: '_pattern',
          message:
            "Angular Aria's internals: use the directive's public members.",
        },
      ],
      // Signal Forms (`@angular/forms/signals`) is the only forms API used in
      // this repo. Template-driven and reactive forms must not come back.
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: '@angular/aria/private',
              message: "Use Angular Aria's public entry points.",
            },
            {
              name: '@angular/forms',
              message:
                'Use Signal Forms from `@angular/forms/signals` instead of template-driven or reactive forms.',
            },
            {
              name: '@angular/common',
              importNames: ['NgClass', 'NgStyle'],
              message: 'Use `[class]` and `[style]` bindings.',
            },
          ],
        },
      ],
      // The Angular rules of .claude/CLAUDE.md that a linter can see.
      'no-restricted-syntax': [
        'error',
        {
          selector: "Decorator > CallExpression[callee.name='Injectable']",
          message:
            'Use `@Service()`, or `@Service({ autoProvided: false })` for a service a component provides.',
        },
        {
          selector:
            'Decorator > CallExpression[callee.name=/^Host(Binding|Listener)$/]',
          message: "Put it in the decorator's `host` object.",
        },
        {
          selector:
            "Decorator > CallExpression[callee.name=/^(Component|Directive|Pipe)$/] > ObjectExpression > Property[key.name='standalone']",
          message: 'Standalone is the default: remove it.',
        },
        {
          selector:
            "Decorator > CallExpression[callee.name='Component'] > ObjectExpression > Property[key.name='changeDetection']",
          message: '`OnPush` is the default: remove it.',
        },
        {
          selector:
            "Decorator > CallExpression[callee.name='Component'] > ObjectExpression:not(:has(> Property[key.name='encapsulation'][value.property.name='None']))",
          message: 'Set `encapsulation: ViewEncapsulation.None`.',
        },
        {
          selector:
            'MethodDefinition[key.name=/^ng(OnInit|OnChanges|OnDestroy|DoCheck|After(Content|View)(Init|Checked))$/]',
          message:
            'No lifecycle hooks: the constructor, `computed()` / `effect()`, `afterNextRender()` or `DestroyRef`.',
        },
      ],
    },
  },
];
