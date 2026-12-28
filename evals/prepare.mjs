// Makes one folder per run, outside the kit, so a model can't open the rubric or the archive.
//
//   node evals/prepare.mjs OUT_FOLDER RUN_NAME... [--guide]
import { cpSync, existsSync, mkdirSync, realpathSync } from 'node:fs';
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';

const root = realpathSync(join(import.meta.dirname, '..'));
const guide = process.argv.includes('--guide');
const [out, ...runs] = process.argv.slice(2).filter(arg => arg !== '--guide');
const pictures = ['1871-birch-notice', '1874-birch-ledger', '1880-hazel-census', '1900-hazel-census', '1946-wedding-notices', '1952-supper-program'];
const guides = ['.agents/skills/family-research/SKILL.md', 'docs/first-record.md'];
// Follow symlinks in the part of the path that already exists.
const real = path => (existsSync(path) ? realpathSync(path) : dirname(path) === path ? path : join(real(dirname(path)), basename(path)));
const isOutside = target => {
  const rel = relative(root, real(target));
  return isAbsolute(rel) || rel === '..' || rel.startsWith('..' + sep);
};
const stop = message => {
  console.error(message);
  process.exit(1);
};

if (!out || !runs.length) stop('Usage: node evals/prepare.mjs OUT_FOLDER RUN_NAME... [--guide]');
if (!isOutside(resolve(out))) stop('Choose a folder outside the kit, so the model can’t read the answers.');
const missing = pictures.filter(name => !existsSync(join(root, 'records', name + '.jpg')));
if (missing.length) stop('These questions need the sample family’s records. Run this from a fresh copy of the kit.');

for (const run of runs) {
  const folder = resolve(out, run);
  if (!isOutside(folder)) stop('Choose a folder outside the kit, so the model can’t read the answers.');
  if (existsSync(folder)) stop(folder + ' is already there. Choose another name.');
  mkdirSync(join(folder, 'pictures'), { recursive: true });
  cpSync(join(root, 'evals/cases.md'), join(folder, 'cases.md'));
  for (const name of pictures) cpSync(join(root, 'records', name + '.jpg'), join(folder, 'pictures', name + '.jpg'));
  for (const file of guide ? guides : []) {
    mkdirSync(dirname(join(folder, file)), { recursive: true });
    cpSync(join(root, file), join(folder, file));
  }
  console.log(folder);
}
