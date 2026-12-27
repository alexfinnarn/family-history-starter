// Checks the archive before anything is built from it: every link between people, places,
// sources and events leads somewhere, every saved record belongs to a source, and nothing
// private about a living person is in it. `npm run build` runs this and stops if it fails.
//
//   node tools/check.mjs
import { readdir, readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = new URL('../', import.meta.url);
const CONFIDENCE = ['record', 'published', 'family account', 'family memory', 'inferred'];
const SSN = /\b\d{3}-\d{2}-\d{4}\b/;
const EXACT = /^\d{4}-\d{2}-\d{2}$/;
const year = value => (/^\d{4}/.test(value ?? '') ? Number(value.slice(0, 4)) : undefined);

/** What is in a folder. Git doesn't keep an empty one, so a missing one is empty too. */
const list = folder => readdir(new URL(`${folder}/`, ROOT)).catch(() => []);

export async function check() {
  const problems = [];
  const warnings = [];
  const load = async name => {
    const text = await readFile(new URL(`archive/${name}.json`, ROOT), 'utf8');
    try {
      return JSON.parse(text);
    } catch (error) {
      throw new Error(`archive/${name}.json isn’t valid JSON: ${error.message}`);
    }
  };
  const [people, places, sources, events] = await Promise.all(['people', 'places', 'sources', 'events'].map(load));
  const need = (kind, id, table, where) => {
    if (!Object.hasOwn(table, id)) problems.push(`${where}: no ${kind} is called “${id}”`);
  };

  const isOwnAncestor = id => {
    const behind = new Set(people[id].parents);
    for (const person of behind) for (const parent of people[person]?.parents ?? []) behind.add(parent);
    return behind.has(id);
  };
  for (const [id, { living, born, died, parents = [], spouses = [] }] of Object.entries(people)) {
    const where = `people.json “${id}”`;
    if (year(born) > year(died)) problems.push(`${where}: born after they died`);
    for (const parent of parents) {
      need('person', parent, people, where);
      const age = year(born) - year(people[parent]?.born);
      if (age < 12 || age > 80) problems.push(`${where}: “${parent}” would have been ${age} when they were born`);
    }
    for (const spouse of spouses) need('person', spouse, people, where);
    if (isOwnAncestor(id)) problems.push(`${where}: is their own ancestor`);
    if (living && [born, died].some(date => EXACT.test(date ?? ''))) problems.push(`${where}: is living, so give only the year`);
  }

  const listed = new Set();
  for (const [id, { files = [] }] of Object.entries(sources)) {
    for (const { path, caption } of files) {
      listed.add(path);
      if (!caption) problems.push(`sources.json “${id}”: “${path}” has no caption`);
      if (!existsSync(new URL(path, ROOT))) problems.push(`sources.json “${id}”: there is no file at “${path}”`);
    }
  }
  for (const name of await list('records')) {
    if (!name.startsWith('.') && !listed.has(`records/${name}`)) problems.push(`records/${name}: isn’t in the “files” of any source`);
  }

  const seen = new Set();
  for (const { id, people: who = [], place, sources: from = [], from: began, to: ended, confidence } of events) {
    const where = `events.json “${id}”`;
    if (seen.has(id)) problems.push(`${where}: two events have this id`);
    seen.add(id);
    need('place', place, places, where);
    for (const source of from) need('source', source, sources, where);
    for (const person of who) {
      need('person', person, people, where);
      if (people[person]?.living && [began, ended].some(date => EXACT.test(date ?? ''))) {
        problems.push(`${where}: gives an exact date for “${person}”, who is living`);
      }
    }
    if (!CONFIDENCE.includes(confidence)) problems.push(`${where}: “confidence” has to be one of ${CONFIDENCE.join(', ')}`);
    if (year(began) > year(ended)) problems.push(`${where}: ends before it begins`);
  }

  for (const folder of ['archive', 'chapters', 'pages']) {
    for (const name of await list(folder)) {
      if (!/\.(json|mdx?)$/.test(name)) continue;
      if (SSN.test(await readFile(new URL(`${folder}/${name}`, ROOT), 'utf8'))) problems.push(`${folder}/${name}: has what looks like a Social Security number`);
    }
  }
  try {
    const tracked = execFileSync('git', ['ls-files', '-z', '--', '.'], { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).split('\0');
    for (const path of tracked) if (/\.ged$/i.test(path) || path.startsWith('private/')) problems.push(`${path}: is private, and git is keeping it`);
  } catch {
    warnings.push('This folder isn’t in git, so private files weren’t looked for there.');
  }

  if (/email: '[^']*@example\.com'/.test(await readFile(new URL('family.config.ts', ROOT), 'utf8'))) {
    warnings.push('family.config.ts still has the sample email, so nobody can write to you.');
  }
  return { problems, warnings };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { problems, warnings } = await check();
  for (const warning of warnings) console.warn(`Note: ${warning}`);
  for (const problem of problems) console.error(problem);
  if (problems.length) process.exit(1);
  console.log('The archive is sound.');
}
