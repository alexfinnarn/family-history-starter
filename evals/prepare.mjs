// Makes one folder per run, outside the kit, so a model can't open the rubric or the archive.
//
//   node evals/prepare.mjs OUT_FOLDER RUN_NAME... [--packet=NAME] [--guide]
//   node evals/prepare.mjs OUT_FOLDER RUN_NAME... --search=FILE [--guide]
//
// Without --packet it prepares the four questions in evals/cases.md.
// --search takes a live search case you wrote, such as private/live-search/mill/case.md.
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { isOutside, root, stop } from './outside.mjs';

const packets = readdirSync(join(root, 'evals'), { withFileTypes: true }).filter(entry => entry.isDirectory() && existsSync(join(root, 'evals', entry.name, 'cases.md'))).map(entry => entry.name).sort();
const usage = 'Usage: node evals/prepare.mjs OUT_FOLDER RUN_NAME... [--packet=NAME | --search=FILE] [--guide]\nPackets: ' + packets.join(', ');
const flags = process.argv.slice(2).filter(arg => arg.startsWith('--'));
const [out, ...runs] = process.argv.slice(2).filter(arg => !arg.startsWith('--'));
const guide = flags.includes('--guide');
const packet = flags.find(flag => flag.startsWith('--packet='))?.slice('--packet='.length);
const search = flags.find(flag => flag.startsWith('--search='))?.slice('--search='.length);
const guides = ['.agents/skills/family-research/SKILL.md', 'docs/first-record.md'];

if (!out || !runs.length || flags.some(flag => flag !== '--guide' && !/^--(packet|search)=/.test(flag)) || (packet != null && search != null)) stop(usage);
if (packet != null && !packets.includes(packet)) stop('There is no packet called “' + packet + '”.\n' + usage);
if (search != null) {
  if (!existsSync(search)) stop('There is no file called ' + search + '.');
  if (basename(search) !== 'case.md') stop('Choose the file called case.md. The key stays where it is.');
}
const from = join(root, 'evals', search != null ? 'live-search' : (packet ?? ''));
const cases = search ?? join(from, 'cases.md');
// The packet names every picture it needs.
const pictures = [...new Set(readFileSync(cases, 'utf8').match(/(?<=pictures\/)[\w-]+(?=\.jpg)/g))];
if (!isOutside(resolve(out))) stop('Choose a folder outside the kit, so the model can’t read the answers.');
const missing = pictures.filter(name => !existsSync(join(root, 'records', name + '.jpg')));
if (missing.length) stop('These questions need the sample family’s records. Run this from a fresh copy of the kit.');

for (const run of runs) {
  const folder = resolve(out, run);
  if (!isOutside(folder)) stop('Choose a folder outside the kit, so the model can’t read the answers.');
  if (existsSync(folder)) stop(folder + ' is already there. Choose another name.');
  mkdirSync(folder, { recursive: true });
  cpSync(cases, join(folder, basename(cases)));
  for (const file of search != null ? ['instructions.md', 'fetch.mjs'] : []) cpSync(join(from, file), join(folder, file));
  if (pictures.length) mkdirSync(join(folder, 'pictures'));
  for (const name of pictures) cpSync(join(root, 'records', name + '.jpg'), join(folder, 'pictures', name + '.jpg'));
  for (const file of guide ? guides : []) {
    mkdirSync(dirname(join(folder, file)), { recursive: true });
    cpSync(join(root, file), join(folder, file));
  }
  console.log(folder);
}
const later = readdirSync(from).filter(name => name.startsWith('follow-up')).sort();
if (later.length) console.log('Once it has answered, paste ' + later.map(name => 'evals/' + packet + '/' + name).join(' or ') + ' into the same conversation.');
