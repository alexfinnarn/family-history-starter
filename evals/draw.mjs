// Draws facts from a real project at random, for a fresh reader to check against their sources.
//
//   node evals/draw.mjs OUT_FOLDER HOW_MANY PROJECT_FOLDER PERSON_ID... [--guide]
//
// Takes the same number from each person's line, back to their great-grandparents. The folder's
// name decides the draw, so the same name draws the same facts again. The scans are the project's
// own, so keep the folder private.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { baseOf, copyGuides, factText, openArchive, sourceText } from './entries.mjs';
import { isOutside, root, stop } from './outside.mjs';

const usage = 'Usage: node evals/draw.mjs OUT_FOLDER HOW_MANY PROJECT_FOLDER PERSON_ID... [--guide]';
const flags = process.argv.slice(2).filter(arg => arg.startsWith('--'));
const [out, many, project, ...starts] = process.argv.slice(2).filter(arg => !arg.startsWith('--'));
if (!starts.length || !(Number.isInteger(Number(many)) && Number(many) > 0) || flags.some(flag => flag !== '--guide')) stop(usage);
const base = baseOf(project);
if (!base) stop('There is no archive in ' + resolve(project) + '.');
const archive = openArchive(base);
const { people, events, scans } = archive;
const folder = resolve(out);
if (!isOutside(folder) || !isOutside(folder, project)) stop('Choose a folder outside the kit and the project, so the reader sees only what was drawn.');
if (existsSync(folder)) stop(folder + ' is already there. Choose another name.');
for (const id of starts) if (!Object.hasOwn(people, id)) stop('Nobody in people.json has the id “' + id + '”.');

const order = id => createHash('sha256').update(basename(folder) + ' ' + id).digest('hex');
const pools = starts.map(start => {
  const line = new Set();
  let ids = [start];
  for (let back = 0; back < 4; back++) {
    for (const id of ids) line.add(id);
    ids = ids.flatMap(id => people[id].parents ?? []).filter(id => Object.hasOwn(people, id));
  }
  const documented = events.filter(e => ['record', 'published'].includes(e.confidence) && e.people?.some(id => line.has(id)));
  const facts = documented.filter(e => e.sources?.some(id => scans(id).length));
  return { start, facts, unscanned: documented.length - facts.length };
});
// The shortest line picks first, so a fact two lines share doesn't leave it short.
const drawn = new Set();
for (const pool of [...pools].sort((a, b) => a.facts.length - b.facts.length)) {
  pool.picked = pool.facts.filter(e => !drawn.has(e.id)).sort((a, b) => (order(a.id) < order(b.id) ? -1 : 1)).slice(0, Number(many));
  for (const e of pool.picked) drawn.add(e.id);
}

const template = readFileSync(join(root, 'evals/source-support/cases.md'), 'utf8');
const instructions = template.match(/^## How to review the entries\n[\s\S]*?(?=^## F1$)/m)?.[0];
if (!instructions) stop('Missing review instructions in evals/source-support/cases.md.');
mkdirSync(folder, { recursive: true });
let text = '# Do the sources show it?\n\nBelow are facts from a family’s archive, with the note kept beside each one and the sources it cites. Open every picture yourself.\n\n' + instructions;
for (const e of events.filter(e => drawn.has(e.id))) {
  text += '## ' + e.id + '\n\n' + factText(e, archive) + e.sources.map(id => '- **Cites:** ' + sourceText(id, archive, folder) + '\n').join('') + '\n';
}
writeFileSync(join(folder, 'cases.md'), text);
if (flags.includes('--guide')) copyGuides(folder);
for (const { start, facts, unscanned, picked } of pools) {
  console.log(start + ' — ' + picked.length + ' of ' + facts.length + ' facts with a saved scan. ' + (unscanned ? unscanned + ' more ' + (unscanned > 1 ? 'have none, so a draw never checks them.' : 'has none, so a draw never checks it.') : 'None are without one.'));
}
console.log(folder);
