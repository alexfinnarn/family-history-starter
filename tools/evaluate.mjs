// Read-only checks for both archive layouts. No private files or remote requests.
//
//   node tools/evaluate.mjs [PROJECT_FOLDER] [PERSON_ID...]
//
// The report on each line starts from the people named, or from `tree` in family.config.ts.
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';

const root = resolve(process.argv[2] ?? join(import.meta.dirname, '..'));
const base = existsSync(join(root, 'research/archive/events.json')) ? join(root, 'research') : root;
const load = name => JSON.parse(readFileSync(join(base, 'archive', name + '.json'), 'utf8'));
const people = load('people'), places = load('places'), events = load('events'), sources = load('sources');
const failures = [], reviews = [];
const present = value => typeof value === 'string' && value.trim().length > 0;
const indexHint = s => !s.files?.length && /\b(index|transcript|transcription|OCR)\b/i.test([s.title, s.citation].join(' '));
const saved = new Set();
for (const [id, source] of Object.entries(sources)) {
  for (const file of source.files ?? []) {
    const path = join(base, file.path);
    if (existsSync(path) && statSync(path).isFile()) saved.add(id);
    else failures.push(id + ' — missing local file');
  }
}
const documented = events.filter(e => ['record', 'published'].includes(e.confidence));
const inferred = events.filter(e => e.confidence === 'inferred');
const classified = new Set(['record','published','inferred','family memory','family account']);
const cited = e => (e.sources ?? []).filter(id => Object.hasOwn(sources, id)).map(id => sources[id]);
const located = s => present(s.citation) || /^https?:\/\//.test(s.url ?? '');
const hasLocator = e => cited(e).some(located) || Boolean(e.sources?.some(id => saved.has(id)));
for (const e of events) {
  const fail = reason => failures.push(e.id + ' — ' + reason);
  if (!classified.has(e.confidence)) fail('unknown confidence');
  if (!Object.hasOwn(places, e.place) || !Array.isArray(e.people) || e.people.some(id => !Object.hasOwn(people, id))) fail('missing person or place');
  if (cited(e).length !== (e.sources ?? []).length) fail('unresolved source');
  if (e.confidence === 'inferred' && !present(e.note)) fail('missing reasoning');
  if (e.people?.some(id => people[id]?.living) && [e.from, e.to].some(d => d != null && !/^\d{4}$/.test(d))) fail('living person date');
}
for (const [id, p] of Object.entries(people)) {
  if (p.living && ([p.born, p.died].some(d => d != null && !/^\d{4}$/.test(d)) || p.sameAs?.length)) failures.push(id + ' — living person details');
}
// Parent links are optional to assess. One nobody has assessed isn't wrong, only unknown.
for (const [id, p] of Object.entries(people)) {
  for (const [parent, link] of Object.entries(p.parentEvidence ?? {})) {
    const fail = reason => failures.push(id + ', parent ' + parent + ' — ' + reason);
    if (!Object.hasOwn(people, parent)) fail('missing person');
    if (!classified.has(link.confidence)) fail('unknown confidence');
    const refs = cited(link);
    if (refs.length !== (link.sources ?? []).length) fail('unresolved source');
    if (['record', 'published'].includes(link.confidence) && !hasLocator(link)) fail('no citation, URL or file');
    if (link.confidence === 'inferred' && !present(link.note)) fail('missing reasoning');
    if (Boolean(link.disproved) === Boolean(p.parents?.includes(parent))) fail(link.disproved ? 'disproved but still listed as a parent' : 'evidence for someone who isn’t listed as a parent');
    if (['record', 'published'].includes(link.confidence) && refs.length && refs.every(indexHint)) reviews.push(id + ', parent ' + parent + ' — all cited titles or citations suggest an index or transcript without a saved copy');
  }
}
for (const e of documented) {
  if (!hasLocator(e)) failures.push(e.id + ' — no citation, URL or file');
  const refs = cited(e);
  if (refs.length && refs.every(indexHint)) reviews.push(e.id + ' — all cited titles or citations suggest an index or transcript without a saved copy');
}
console.log('Archive evaluation (local metadata only)');
console.log(Object.keys(people).length + ' people, ' + Object.keys(places).length + ' places, ' + events.length + ' events');
console.log(saved.size + '/' + Object.keys(sources).length + ' sources with a saved file');
console.log(documented.filter(hasLocator).length + '/' + documented.length + ' record or published events with a locator');
console.log(documented.filter(e => e.sources?.some(id => saved.has(id))).length + '/' + documented.length + ' citing a source with a local file');
console.log(inferred.filter(e => present(e.note)).length + '/' + inferred.length + ' inferences with an explanation');
if (existsSync(join(base, 'archive/leads.json'))) {
  const open = load('leads').filter(l => l.status === 'open');
  console.log(open.filter(l => present(l.verify_with)).length + '/' + open.length + ' open leads with a verification step');
  for (const lead of open) if (!present(lead.verify_with)) reviews.push(lead.id + ' — check next step');
}

// How much is known about each line: a starting person and three generations behind them.
const GENERATIONS = ['self', 'parents', 'grandparents', 'great-grandparents'];
// An event counts by its wording, for the first person it lists. A marriage counts for the couple it lists.
const LIFE = { birth: /\bborn\b/i, marriage: /\b(married|marries|weds|weddings?)\b/i, death: /\b(died|dies)\b/i };
// “Moves in after his wife died” is about the move, so those clauses are left out.
const wording = e => (e.event ?? '').replace(/\b(after|before|when|since|until|while)\b[^,;.]*/gi, '');
const brick = e => ['record', 'published'].includes(e.confidence);
// Three or more people can include a witness, and the archive can't say who married whom.
const crowded = e => LIFE.marriage.test(wording(e)) && new Set(e.people).size > 2;
for (const e of events.filter(crowded)) reviews.push(e.id + ' — a marriage with more than two people, so it counts for nobody. Use one event per couple');
const year = value => Number(/^\d{4}/.exec(value ?? '')?.[0] ?? NaN);
for (const id of new Set(Object.values(people).flatMap(p => p.parents ?? []))) {
  if (year(people[id]?.died) - year(people[id]?.born) < 12) reviews.push(id + ' — died as a child but is listed as a parent. Check the link and the dates');
}
const config = join(root, 'family.config.ts');
const configText = existsSync(config)
  ? readFileSync(config, 'utf8').replace(/'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, m => (m.startsWith('/') ? '' : m))
  : '';
const tree = configText.match(/^\s*tree:\s*\[([^\]]*)\]/m)?.[1] ?? '';
const starts = process.argv.length > 3 ? process.argv.slice(3) : [...tree.matchAll(/['"]([^'"]+)['"]/g)].map(m => m[1]);

/** The best evidence for one part of a life: brick, weaker, profile or nothing. */
function evidence(id, part) {
  const about = events.filter(e => LIFE[part].test(wording(e)) && (part === 'marriage' ? e.people?.includes(id) && !crowded(e) : e.people?.[0] === id));
  if (about.some(brick)) return 'brick';
  if (about.length) return 'weaker';
  return present(people[id][{ birth: 'born', death: 'died' }[part]]) ? 'profile' : 'nothing';
}

function line(start) {
  const back = [[start]];
  while (back.length < GENERATIONS.length) back.push(back.at(-1).flatMap(id => people[id].parents ?? []).filter(id => Object.hasOwn(people, id)));
  const named = back.map((ids, i) => Math.min(ids.length, 2 ** i));
  const count = { brick: 0, weaker: 0, profile: 0, nothing: 0 };
  const gaps = [], latest = [];
  // The first three generations are seven people. Someone nobody has named is missing all three parts.
  for (const [i, ids] of back.slice(0, 3).entries()) {
    count.nothing += (2 ** i - named[i]) * 3;
    for (const id of new Set(ids)) {
      if (people[id].living) continue;
      const missing = [];
      for (const part of Object.keys(LIFE)) {
        const found = evidence(id, part);
        count[found]++;
        if (found === 'nothing') missing.push(part);
        if (found === 'profile') missing.push(part + ' (profile date only)');
      }
      const deaths = events.filter(e => e.people?.[0] === id && LIFE.death.test(wording(e)));
      if (deaths.length && deaths.every(e => /\bdied by\b/i.test(e.event))) latest.push(people[id].name);
      const parents = people[id].parents?.length ?? 0;
      if (parents < 2) missing.push(parents ? 'one parent' : 'parents');
      if (missing.length) gaps.push('  ' + people[id].name + ' — ' + missing.join(', '));
    }
  }
  const everyone = new Set(back.flat());
  const links = { brick: 0, weaker: 0, unassessed: 0, disproved: 0 };
  for (const id of new Set(back.slice(0, 3).flat())) {
    const known = people[id].parentEvidence ?? {};
    for (const parent of people[id].parents ?? []) links[!known[parent] ? 'unassessed' : brick(known[parent]) ? 'brick' : 'weaker']++;
    links.disproved += Object.values(known).filter(link => link.disproved).length;
  }
  const theirs = events.filter(e => e.people?.some(id => everyone.has(id)));
  const uses = {};
  for (const id of theirs.flatMap(e => [...new Set(e.sources ?? [])])) uses[id] = (uses[id] ?? 0) + 1;
  const [most, times] = Object.entries(uses).sort((a, b) => b[1] - a[1])[0] ?? [];
  const walls = [theirs.filter(brick).length, theirs.filter(e => e.confidence === 'family account').length];
  console.log('\n' + (people[start].living ? 'Someone living' : people[start].name));
  console.log('  People named — ' + named.slice(1).map((n, i) => n + '/' + 2 ** (i + 1) + ' ' + GENERATIONS[i + 1]).join(', '));
  console.log('  Parent links — ' + links.brick + ' brick, ' + links.weaker + ' frame or outline, ' + links.unassessed + ' not assessed' + (links.disproved ? ', and ' + links.disproved + ' ruled out' : ''));
  const slots = Object.values(count).reduce((a, b) => a + b);
  console.log('  Births, marriages and deaths with an event (through grandparents) — ' + count.brick + '/' + slots + ' brick, ' + count.weaker + ' frame or outline, ' + count.profile + ' profile date only, ' + count.nothing + ' nothing');
  console.log('  Events — ' + theirs.length + ': ' + walls[0] + ' brick, ' + walls[1] + ' frame, ' + (theirs.length - walls[0] - walls[1]) + ' outline');
  console.log('  Events with a saved copy of a source — ' + theirs.filter(e => e.sources?.some(id => saved.has(id))).length + '/' + theirs.length);
  if (times > 1) console.log('  Most used source — ' + most + ', in ' + times + ' of ' + theirs.length + ' events');
  if (latest.length) console.log('  Death known only by a latest date — ' + latest.join(', '));
  if (gaps.length) console.log('  Gaps:\n' + gaps.map(g => '  ' + g).join('\n'));
}

console.log('\nWhat is known about each line');
if (!starts.length) console.log('Name the people the lines start from in family.config.ts, or after the project folder.');
for (const id of starts) {
  if (Object.hasOwn(people, id)) line(id);
  else failures.push(id + ' — a line starts here, but nobody in people.json has this id');
}
if (starts.length) {
  console.log('\nBrick is a record or published notice, frame is the family’s account, and outline is memory or our own working out.');
  console.log('A gap can mean nobody has looked, the record can’t be reached, or there is nothing to find. Compare a project with itself over time, not with another family’s.');
  console.log('“Not assessed” means nobody has said how they know who a parent was, not that the link is wrong. A year with no event has nowhere to give a source, so check those yourself.\n');
}
console.log(failures.length + ' failures, ' + reviews.length + ' for manual review');
for (const line of failures) console.log('FAIL ' + line);
for (const line of reviews) console.log('REVIEW ' + line);
console.log('Unknown without direct inspection — current sign-ins, image access, identity matches and whether claims follow from the originals.');
if (failures.length) process.exitCode = 1;
