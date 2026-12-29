// Draws facts from a real project at random, for a fresh reader to check against their sources.
//
//   node evals/draw.mjs OUT_FOLDER HOW_MANY PROJECT_FOLDER PERSON_ID... [--guide]
//
// Takes the same number from each person's line, back to their great-grandparents. The folder's
// name decides the draw, so the same name draws the same facts again. Facts about living people
// are left out, but the scans are the project's own, so keep the folder private.
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, extname, join, resolve } from 'node:path';
import { isOutside, root, stop } from './outside.mjs';

const usage = 'Usage: node evals/draw.mjs OUT_FOLDER HOW_MANY PROJECT_FOLDER PERSON_ID... [--guide]';
const flags = process.argv.slice(2).filter(arg => arg.startsWith('--'));
const [out, many, project, ...starts] = process.argv.slice(2).filter(arg => !arg.startsWith('--'));
const guide = flags.includes('--guide');
const guides = ['.agents/skills/family-research/SKILL.md', 'docs/first-record.md'];
if (!starts.length || !(Number.isInteger(Number(many)) && Number(many) > 0) || flags.some(flag => flag !== '--guide')) stop(usage);
const base = existsSync(join(resolve(project), 'research/archive/events.json')) ? join(resolve(project), 'research') : resolve(project);
if (!existsSync(join(base, 'archive/events.json'))) stop('There is no archive in ' + resolve(project) + '.');
const load = name => JSON.parse(readFileSync(join(base, 'archive', name + '.json'), 'utf8'));
const people = load('people'), places = load('places'), events = load('events'), sources = load('sources');
const folder = resolve(out);
if (!isOutside(folder) || !isOutside(folder, project)) stop('Choose a folder outside the kit and the project, so the reader sees only what was drawn.');
if (existsSync(folder)) stop(folder + ' is already there. Choose another name.');
for (const id of starts) if (!Object.hasOwn(people, id)) stop('Nobody in people.json has the id “' + id + '”.');

const scans = id => (sources[id]?.files ?? []).map(file => join(base, file.path)).filter(path => existsSync(path));
const order = id => createHash('sha256').update(basename(folder) + ' ' + id).digest('hex');
const pools = starts.map(start => {
  const line = new Set();
  let ids = [start];
  for (let back = 0; back < 4; back++) {
    for (const id of ids) line.add(id);
    ids = ids.flatMap(id => people[id].parents ?? []).filter(id => Object.hasOwn(people, id));
  }
  const facts = events.filter(e => ['record', 'published'].includes(e.confidence) && e.people?.some(id => line.has(id))
    && !e.people.some(id => people[id]?.living) && e.sources?.some(id => scans(id).length));
  return { start, facts };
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
mkdirSync(join(folder, 'pictures'), { recursive: true });
let text = '# Do the sources show it?\n\nBelow are facts from a family’s archive, with the note kept beside each one and the sources it cites. Open every picture yourself.\n\n' + instructions;
for (const e of events.filter(e => drawn.has(e.id))) {
  const date = [e.from, e.to].filter(Boolean).join(' to ');
  text += '## ' + e.id + '\n\n- **Claim:** ' + e.event + '\n- **People:** ' + e.people.map(id => people[id]?.name ?? id).join(', ')
    + '\n- **Place:** ' + (places[e.place]?.name ?? e.place) + '\n- **Date:** ' + (date ? (e.approx ? 'About ' : '') + date : 'Not given')
    + '\n- **Kept as:** ' + e.confidence + '\n' + (e.note ? '- **Note:** ' + e.note + '\n' : '');
  for (const id of e.sources) {
    // The source's own note and captions are the project's reading of it, so they stay behind.
    const pictures = scans(id).map((path, i) => {
      const name = 'pictures/' + id + '-' + (i + 1) + extname(path).toLowerCase();
      cpSync(path, join(folder, name));
      return '`' + name + '`';
    });
    text += '- **Cites:** ' + [sources[id]?.title ?? id, sources[id]?.citation].filter(Boolean).join('. ').replace(/\.?$/, '.')
      + (pictures.length ? ' Open ' + pictures.join(', ') + '.' : ' No saved copy.') + '\n';
  }
  text += '\n';
}
writeFileSync(join(folder, 'cases.md'), text);
for (const file of guide ? guides : []) {
  mkdirSync(dirname(join(folder, file)), { recursive: true });
  cpSync(join(root, file), join(folder, file));
}
for (const { start, facts, picked } of pools) console.log(start + ' — ' + picked.length + ' of ' + facts.length + ' facts with a saved source');
console.log(folder);
