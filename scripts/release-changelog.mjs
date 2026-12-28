// Names what is unreleased in CHANGELOG.md: the next version and today's date,
// with a new, empty Unreleased above. A release runs it before `nx release`,
// with the same bump (.github/workflows/publish.yml):
//
//   node scripts/release-changelog.mjs minor
//   node scripts/release-changelog.mjs 1.0.0
import { readFileSync, writeFileSync } from 'node:fs';

const FILE = 'CHANGELOG.md';
const UNRELEASED = '## Unreleased\n';

/** The version after `version`: `major`, `minor`, `patch`, or the one given. */
function nextVersion(version, bump) {
  const [major, minor, patch] = version.split('.').map(Number);
  if (bump === 'major') return `${major + 1}.0.0`;
  if (bump === 'minor') return `${major}.${minor + 1}.0`;
  if (bump === 'patch') return `${major}.${minor}.${patch + 1}`;
  if (/^\d+\.\d+\.\d+$/.test(bump ?? '')) return bump;
  throw new Error(`major, minor, patch or a version, not "${bump}"`);
}

const { version } = JSON.parse(
  readFileSync('packages/ui/package.json', 'utf8'),
);
const next = nextVersion(version, process.argv[2]);
const changelog = readFileSync(FILE, 'utf8').replace(/\r\n/g, '\n');
const [before, after] = changelog.split(UNRELEASED);
if (after === undefined) throw new Error(`${FILE} has no "## Unreleased"`);

const date = new Date().toISOString().slice(0, 10);
const nothing = !after.split(/^## /m)[0].trim();
writeFileSync(
  FILE,
  `${before}${UNRELEASED}\n## ${next} (${date})\n${nothing ? '\nMaintenance only.\n' : ''}${after}`,
);
console.log(`${FILE}: ${next} (${date})${nothing ? ', maintenance only' : ''}`);
