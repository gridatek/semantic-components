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
          ],
        },
      ],
    },
  },
];
