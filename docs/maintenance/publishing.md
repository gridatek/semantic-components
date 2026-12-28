# Publishing a Release

This guide describes how to publish a new version of the Semantic Components workspace libraries to npm.

## Libraries

All libraries are versioned together:

- `@semantic-components/ui` (with its entry points: `ui/editor`, `ui/charts`, `ui/carousel`…)
- `@semantic-components/styles`
- `@semantic-components/mcp-server`

## Automated Release (CI)

The GitHub Actions workflow at `.github/workflows/publish.yml` handles the full release process.

1. Go to **Actions** > **Publish to npm** > **Run workflow**
2. The workflow will:
   - Install dependencies
   - Build all libraries, and check that Node can load them
   - Name what is unreleased in the [changelog](#changelog) after that version
   - Bump all libraries to the next **minor** version
   - Publish all libraries to npm
   - Commit and push the version bump and the changelog with a git tag

## Changelog

[CHANGELOG.md](../../CHANGELOG.md) is written by hand, in the PR that makes the change, under **Unreleased**: a line for each change that those who use the library see, in **Added**, **Changed**, **Removed** or **Fixed** (in this order, only those needed). In plain words, what it does for them, with the names they write in `code`. Tests, refactors, CI, the docs and dependency updates aren't in it.

A release gives the list its version and date. With nothing listed, it says "Maintenance only."

The website's Changelog page shows the file.

## Manual Release (Local)

Name the release in the changelog first, with the same bump, and stage it: `nx release` commits it with the versions.

```bash
node scripts/release-changelog.mjs minor
git add CHANGELOG.md
```

### First Release

```bash
npx nx release 0.60.0 --first-release
```

### Subsequent Releases

```bash
# Minor bump (e.g., 0.60.0 → 0.61.0)
npx nx release minor

# Patch bump (e.g., 0.60.0 → 0.60.1)
npx nx release patch

# Specific version
npx nx release 1.0.0
```

Add `--yes` to skip confirmation prompts.

Add `--dry-run` to preview changes without publishing.

### After a Manual Release

Push the version commit and tag:

```bash
git push --follow-tags
```

## How `@semantic-components/ui` Is Built

It keeps one module per source file (`@nx/angular:ng-packagr-lite`), not one per entry point as `@nx/angular:package` would write. Bundlers split code by file, so what only lazy pages use stays with those pages. Built the other way, a small app's first load went from 430 kB to 534 kB.

The relative imports have no extension, as in the sources. Bundlers complete them, but Node doesn't, and `ng test` loads npm packages with Node. So two targets follow the build:

- `add-import-extensions` completes them in `dist/packages/ui`.
- `check-node-imports` runs it, then loads every entry point in Node. CI runs it, and so does a release before it bumps the versions.

`nx build ui` alone doesn't complete them: publish with `nx release`.

## Cross-Library Dependencies

Libraries that depend on `@semantic-components/ui` use an exact version in their `peerDependencies`:

```json
{
  "peerDependencies": {
    "@semantic-components/ui": "0.60.0"
  }
}
```

When `nx release` bumps versions, it automatically updates these peer dependency references across all libraries via the `updateDependents` feature.

## Prerequisites

- Node.js 26 or later
- `NPM_TOKEN` secret configured in GitHub repository settings (for CI)
- npm account with publish access to the `@semantic-components` scope
