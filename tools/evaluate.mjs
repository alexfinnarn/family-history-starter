// Read-only checks for both archive layouts. No private files or remote requests.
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
console.log(failures.length + ' failures, ' + reviews.length + ' for manual review');
for (const line of failures) console.log('FAIL ' + line);
for (const line of reviews) console.log('REVIEW ' + line);
console.log('Unknown without direct inspection — current sign-ins, image access, identity matches and whether claims follow from the originals.');
if (failures.length) process.exitCode = 1;
