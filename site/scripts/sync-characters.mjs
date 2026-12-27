// Copy the character library from the scratch lab into the site (planning/lessons-plan.md §15).
//
// One-way and byte-for-byte: the lab's lib/*.js and icons/*.svg land in
// src/vendor/characters/{lib,icons}/, and SOURCE.json records where they came
// from (lab path, commit, copy date, sha256 per file). The build warns when a
// copied file no longer matches its fingerprint (src/lib/picture-lessons.ts).
// It also writes cast.json: the data of the lab roster characters that
// src/lib/stage/cast.ts names (`character:`), so lessons don't ship the whole roster.
// The copies are never hand-edited; a change goes to the lab as a request.
// The contract is the lab's lib/README.md.
//
//   node scripts/sync-characters.mjs                    # lab at ../scratch-explore-characters
//   node scripts/sync-characters.mjs <labDir>           # relative to the current directory
//   CHARACTERS_DIR=<labDir> node scripts/sync-characters.mjs   # relative to the rickety-yack root
//   node scripts/sync-characters.mjs --cast-only        # only rewrite cast.json, from the copy already here (after naming another animal in cast.ts)
//   node scripts/sync-characters.mjs --allow-dirty      # copy even if lib/ or icons/ have uncommitted changes
//
// No dependencies beyond Node and git.

import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..', '..');
const vendor = path.resolve(__dirname, '..', 'src', 'vendor', 'characters');
const posix = (p) => p.split(path.sep).join('/');

const args = process.argv.slice(2);
const allowDirty = args.includes('--allow-dirty');
const positional = args.filter((a) => !a.startsWith('--'));
const castOnly = args.includes('--cast-only');
const unknown = args.filter((a) => a.startsWith('--') && a !== '--allow-dirty' && a !== '--cast-only');
if (unknown.length) {
  console.error(`[sync-characters] unknown option ${unknown.join(' ')}`);
  process.exit(2);
}
const labDir = positional[0]
  ? path.resolve(process.cwd(), positional[0])
  : path.resolve(repoRoot, process.env.CHARACTERS_DIR || '../scratch-explore-characters');

const fail = (m) => {
  console.error(`[sync-characters] ${m}`);
  process.exit(1);
};
// the lesson cast's characters, picked out of the vendored roster (only animals switched on in the lab)
async function writeCast() {
  const { CHARACTERS } = await import(pathToFileURL(path.join(vendor, 'lib', 'roster.js')).href);
  const castTs = readFileSync(path.resolve(__dirname, '..', 'src', 'lib', 'stage', 'cast.ts'), 'utf8');
  const castIds = [...new Set([...castTs.matchAll(/character: '([a-z0-9-]+)'/g)].map((m) => m[1]))];
  const absent = castIds.filter((id) => !CHARACTERS[id]);
  if (absent.length) fail(`not switched on in the lab's roster (cast.html)${castOnly ? ', or switched on since the last full sync' : ''}: ${absent.join(', ')}`);
  writeFileSync(path.join(vendor, 'cast.json'), JSON.stringify(Object.fromEntries(castIds.map((id) => [id, CHARACTERS[id]])), null, 1) + '\n');
  return castIds.length;
}
if (castOnly) {
  console.log(`[sync-characters] cast.json: ${await writeCast()} characters, from the copy already in vendor/characters`);
  process.exit(0);
}

if (!existsSync(path.join(labDir, 'lib'))) fail(`no lib/ folder in ${labDir}`);

const git = (...a) => execFileSync('git', ['-C', labDir, ...a], { encoding: 'utf8' }).trim();
let commit;
try {
  commit = git('rev-parse', 'HEAD');
} catch {
  fail(`${labDir} is not a git repository with a commit; the copy has to name the commit it came from`);
}
const status = git('status', '--porcelain', '--', 'lib', 'icons');
const dirty = status.length > 0;
if (dirty && !allowDirty) {
  fail(`the lab's lib/ or icons/ have uncommitted changes; commit them in the lab first, or pass --allow-dirty\n${status}`);
}

// what to copy: folder → extension
const SETS = [
  ['lib', '.js'],
  ['icons', '.svg'],
];
const sha256 = (file) => createHash('sha256').update(readFileSync(file)).digest('hex');
const files = {};
let removed = 0;
for (const [dir, ext] of SETS) {
  const from = path.join(labDir, dir);
  const to = path.join(vendor, dir);
  mkdirSync(to, { recursive: true });
  const upstream = existsSync(from) ? readdirSync(from).filter((f) => f.endsWith(ext)).sort() : [];
  for (const f of upstream) {
    copyFileSync(path.join(from, f), path.join(to, f));
    files[`${dir}/${f}`] = sha256(path.join(to, f));
  }
  // vendored files that no longer exist upstream
  for (const f of readdirSync(to)) {
    if (!upstream.includes(f)) {
      rmSync(path.join(to, f), { recursive: true, force: true });
      removed++;
    }
  }
}

await writeCast();

// the copy date, in local time
const d = new Date();
const copied = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const source = {
  note: 'Generated by site/scripts/sync-characters.mjs. Do not edit; resync instead.',
  lab: posix(path.relative(repoRoot, labDir)) || '.',
  commit,
  dirty,
  copied,
  files,
};
writeFileSync(path.join(vendor, 'SOURCE.json'), JSON.stringify(source, null, 2) + '\n');

// Keep the bytes exact through git (core.autocrlf would otherwise rewrite line endings
// on checkout and every fingerprint would look hand-edited).
writeFileSync(path.join(vendor, '.gitattributes'), '# Generated by site/scripts/sync-characters.mjs.\n* -text\n');

writeFileSync(
  path.join(vendor, 'README.md'),
  `# Vendored character library (generated: never hand-edit)

Everything in this folder is copied from the scratch lab (\`${source.lab}\`) by
\`site/scripts/sync-characters.mjs\`. \`lib/\` holds the lab's \`lib/*.js\` and \`icons/\`
its \`icons/*.svg\`, byte for byte. \`cast.json\` holds the roster characters that
\`site/src/lib/stage/cast.ts\` names; resync after changing one there. \`SOURCE.json\` records the lab commit, the copy date
and a sha256 for each file. The site build warns when a file no longer matches its
fingerprint (\`site/src/lib/picture-lessons.ts\`).

**Resync** (from \`site/\`): \`npm run sync-characters\`, or
\`node scripts/sync-characters.mjs [labDir] [--allow-dirty]\`. The lab path defaults to
\`../scratch-explore-characters\` from the rickety-yack root; \`CHARACTERS_DIR\` (relative
to that root) or a path argument (relative to the current directory) overrides it. The
script refuses to copy while the lab's \`lib/\` or \`icons/\` have uncommitted changes,
unless \`--allow-dirty\` is given. \`--cast-only\` rewrites just \`cast.json\` from this copy. Files that no longer exist upstream are removed.

**Need a change?** Write a request in the lab; don't patch the copy here. The lab knows
nothing about grammar: the frame → face mapping lives in \`site/src/lib/frame-faces.ts\`.
The contract is the lab's \`lib/README.md\`; the plan is \`planning/lessons-plan.md\` §15.
`
);

const n = Object.keys(files).length;
console.log(`[sync-characters] ${n} files from ${source.lab} @ ${commit.slice(0, 7)}${dirty ? ' (dirty)' : ''}${removed ? `; ${removed} removed` : ''}`);
