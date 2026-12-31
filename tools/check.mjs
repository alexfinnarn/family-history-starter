// Checks the archive before anything is built from it: every link between people, places,
// sources and events leads somewhere, every saved record belongs to a source, and nothing
// private is in it. `npm run build` runs this and stops if it fails.
//
//   node tools/check.mjs
import { readdir, readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = new URL('../', import.meta.url);
const CONFIDENCE = ['record', 'published', 'family account', 'family memory', 'inferred'];
const SSN = /\b\d{3}-\d{2}-\d{4}\b/;
const DATE = /^\d{4}(?:-(0[1-9]|1[0-2])(?:-(0[1-9]|[12]\d|3[01]))?)?$/;
const WHY = ['not-looked', 'not-found', 'cant-reach'];
const IMAGE_EXT = /\.(?:jpe?g|png|webp)$/i;
const TEXT_EXT = /\.(?:txt|xml|csv|svg|json|md|mdx|ts|js|mjs|astro|css|yml|yaml|html)$/i;

const asText = value => (value == null ? '' : String(value));
const year = value => {
  const text = asText(value);
  return /^\d{4}/.test(text) ? Number(text.slice(0, 4)) : undefined;
};
const validDate = value => {
  const text = asText(value);
  if (!DATE.test(text) || text.startsWith('0000')) return false;
  if (text.length < 10) return true;
  const date = new Date(text + 'T00:00:00Z');
  return Number.isFinite(date.valueOf()) && date.toISOString().startsWith(text);
};
const local = path => resolve(fileURLToPath(ROOT), path);
/** True when a starts strictly after b (ignoring cases where one is a prefix like 1880 vs 1880-06). */
const isAfter = (a, b) => {
  const sa = asText(a);
  const sb = asText(b);
  if (!sa || !sb || sa.startsWith(sb) || sb.startsWith(sa)) return false;
  return sa > sb;
};

/** Files inside a folder, recursively, as paths relative to ROOT. Git doesn't keep empty folders. */
async function walk(folder) {
  const found = [];
  const entries = await readdir(local(folder), { withFileTypes: true }).catch(error => {
    if (error.code !== 'ENOENT') throw error;
    return [];
  });
  for (const entry of entries) {
    if (entry.name === '.DS_Store' || entry.name === '.git') continue;
    const rel = `${folder}/${entry.name}`;
    if (entry.isDirectory()) found.push(...(await walk(rel)));
    else if (entry.isFile()) found.push(rel);
  }
  return found;
}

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

  const requireEvidence = (source, where) => {
    need('source', source, sources, where);
    const entry = sources[source];
    if (entry && !entry.citation?.trim() && !entry.url && !entry.files?.length) {
      problems.push(`${where}: give “${source}” a citation, record URL or scan`);
    }
  };

  const isOwnAncestor = id => {
    const behind = new Set(people[id].parents ?? []);
    for (const person of behind) for (const parent of people[person]?.parents ?? []) behind.add(parent);
    return behind.has(id);
  };
  for (const [id, { living, born, died, parents = [], parentEvidence = {}, missingParents, spouses = [], sameAs = [] }] of Object.entries(people)) {
    const where = `people.json “${id}”`;
    if (born != null && !validDate(born)) problems.push(`${where}: “born” (“${born}”) isn’t a valid date (use YYYY, YYYY-MM or YYYY-MM-DD)`);
    if (died != null && !validDate(died)) problems.push(`${where}: “died” (“${died}”) isn’t a valid date (use YYYY, YYYY-MM or YYYY-MM-DD)`);
    if (born != null && died != null && isAfter(born, died)) problems.push(`${where}: born after they died`);
    for (const parent of parents) {
      need('person', parent, people, where);
      const age = year(born) - year(people[parent]?.born);
      if (age < 12 || age > 80) problems.push(`${where}: “${parent}” would have been ${age} when they were born`);
    }
    for (const [parent, { confidence, sources: from = [], note, disproved }] of Object.entries(parentEvidence)) {
      const link = `${where}, parentEvidence “${parent}”`;
      need('person', parent, people, link);
      if (disproved && parents.includes(parent)) problems.push(`${link}: is disproved, so take them out of “parents”`);
      if (!disproved && !parents.includes(parent)) problems.push(`${link}: isn’t in “parents”. Add them, or mark the link disproved`);
      if (!CONFIDENCE.includes(confidence)) problems.push(`${link}: “confidence” has to be one of ${CONFIDENCE.join(', ')}`);
      const documented = confidence === 'record' || confidence === 'published';
      if (documented && !from.length) problems.push(`${link}: ${confidence} needs at least one source`);
      if (confidence === 'inferred' && !note?.trim()) problems.push(`${link}: explain the inference in note`);
      for (const source of from) {
        if (documented) requireEvidence(source, link);
        else need('source', source, sources, link);
      }
    }
    for (const spouse of spouses) {
      if (spouse === id) problems.push(`${where}: can’t be married to themselves`);
      else need('person', spouse, people, where);
    }
    if (sameAs.length && (living || (living !== false && !died))) {
      problems.push(`${where}: confirm death with died or living: false before linking profiles`);
    }
    for (const link of sameAs) {
      if (!link.sources?.length) problems.push(`${where}: a profile match needs supporting sources`);
      for (const source of link.sources ?? []) requireEvidence(source, where);
    }
    if (isOwnAncestor(id)) problems.push(`${where}: is their own ancestor`);
    if (missingParents != null) {
      const { why, note } = missingParents;
      if (!WHY.includes(why)) problems.push(`${where}: “why” in missingParents has to be one of ${WHY.join(', ')}`);
      if (note != null && typeof note !== 'string') problems.push(`${where}: the note in missingParents has to be words`);
      if (parents.length > 1) problems.push(`${where}: both parents are named, so take out missingParents`);
    }
  }

  const listed = new Set();
  for (const [id, { files = [] }] of Object.entries(sources)) {
    for (const { path, caption } of files) {
      listed.add(path);
      if (!caption) problems.push(`sources.json “${id}”: “${path}” has no caption`);
      if (!IMAGE_EXT.test(path)) problems.push(`sources.json “${id}”: “${path}” isn’t a supported image (.jpg, .jpeg, .png or .webp)`);
      if (!path.startsWith('records/') || path.split('/').includes('..') || !existsSync(local(path))) problems.push(`sources.json “${id}”: there is no file at “${path}”`);
    }
  }
  for (const path of await walk('records')) {
    if (!listed.has(path)) problems.push(`${path}: isn’t in the “files” of any source`);
  }

  const seen = new Set();
  for (const { id, people: who = [], place, sources: from = [], from: began, to: ended, confidence, note } of events) {
    const where = `events.json “${id}”`;
    if (seen.has(id)) problems.push(`${where}: two events have this id`);
    seen.add(id);
    need('place', place, places, where);
    const documented = confidence === 'record' || confidence === 'published';
    if (documented && !from.length) problems.push(`${where}: ${confidence} needs at least one source`);
    if (confidence === 'inferred' && !note?.trim()) problems.push(`${where}: explain the inference in note`);
    for (const source of from) {
      if (documented) requireEvidence(source, where);
      else need('source', source, sources, where);
    }
    for (const person of who) {
      need('person', person, people, where);
    }
    if (!CONFIDENCE.includes(confidence)) problems.push(`${where}: “confidence” has to be one of ${CONFIDENCE.join(', ')}`);
    if (began != null && !validDate(began)) problems.push(`${where}: “from” (“${began}”) isn’t a valid date (use YYYY, YYYY-MM or YYYY-MM-DD)`);
    if (ended != null && !validDate(ended)) problems.push(`${where}: “to” (“${ended}”) isn’t a valid date (use YYYY, YYYY-MM or YYYY-MM-DD)`);
    if (began != null && ended != null && isAfter(began, ended)) problems.push(`${where}: ends before it begins`);
  }

  let tracked = null;
  try {
    tracked = execFileSync('git', ['ls-files', '-z', '--', '.'], { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })
      .split('\0')
      .filter(Boolean);
    for (const path of tracked) if (/\.ged$/i.test(path) || path.startsWith('private/')) problems.push(`${path}: is private, and git is keeping it`);
  } catch {
    warnings.push('This folder isn’t in git, so private files weren’t looked for there.');
  }

  // Astro also publishes new and ignored files, even before git add.
  const folders = ['archive', 'chapters', 'pages', 'src', 'public', 'docs'];
  const paths = (await Promise.all(folders.map(walk))).flat();
  const toScan = new Set([...(tracked ?? []), ...paths, 'family.config.ts']);
  for (const path of toScan) {
    if (path.startsWith('public/') && (/\.ged$/i.test(path) || path.includes('/private/'))) {
      problems.push(`${path}: private material would be published`);
    }
    if (!TEXT_EXT.test(path) || path === 'tools/check.mjs' || !existsSync(local(path))) continue;
    const text = await readFile(local(path), 'utf8');
    if (SSN.test(text)) problems.push(`${path}: has what looks like a Social Security number`);
  }

  const configText = await readFile(new URL('family.config.ts', ROOT), 'utf8');
  if (/email:\s*['"](?:|[^'"]*@example\.com)['"]/.test(configText)) {
    warnings.push('family.config.ts still has the sample email, so nobody can write to you.');
  }
  if (/address:\s*['"]https?:\/\/example\.com\/?['"]/.test(configText)) {
    warnings.push('family.config.ts still has the sample address, so links in reader emails won’t point to your site.');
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
