// What draw.mjs and chapter.mjs share: reading a project's archive, writing out its facts, and
// copying the scans they cite. A source's own note and captions are the project's reading of it,
// so they stay behind.
import { cpSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, extname, join, resolve } from 'node:path';
import { root } from './outside.mjs';

/** The folder that holds archive/ and records/: the project's own, or its research/. */
export const baseOf = project => [join(resolve(project), 'research'), resolve(project)].find(base => existsSync(join(base, 'archive/events.json')));

export function openArchive(base) {
  const [people, places, events, sources] = ['people', 'places', 'events', 'sources'].map(name => JSON.parse(readFileSync(join(base, 'archive', name + '.json'), 'utf8')));
  const scans = id => (sources[id]?.files ?? []).map(file => join(base, file.path)).filter(path => existsSync(path));
  return { people, places, events, sources, scans };
}

/** One fact, without what it cites. */
export function factText(e, { people, places }) {
  const date = [e.from, e.to].filter(Boolean).join(' to ');
  return '- **Claim:** ' + e.event + '\n- **People:** ' + e.people.map(id => people[id]?.name ?? id).join(', ')
    + '\n- **Place:** ' + (places[e.place]?.name ?? e.place) + '\n- **Date:** ' + (date ? (e.approx ? 'About ' : '') + date : 'Not given')
    + '\n- **Kept as:** ' + e.confidence + '\n' + (e.note ? '- **Note:** ' + e.note + '\n' : '');
}

/** A source's title, citation and scans, which are copied into the folder's pictures/. */
export function sourceText(id, { sources, scans }, folder) {
  const pictures = scans(id).map((path, i) => {
    const name = 'pictures/' + id + '-' + (i + 1) + extname(path).toLowerCase();
    mkdirSync(join(folder, 'pictures'), { recursive: true });
    cpSync(path, join(folder, name));
    return '`' + name + '`';
  });
  return [sources[id]?.title ?? id, sources[id]?.citation].filter(Boolean).join('. ').replace(/\.?$/, '.')
    + (pictures.length ? ' Open ' + pictures.join(', ') + '.' : ' No saved copy.');
}

export function copyGuides(folder) {
  for (const file of ['.agents/skills/family-research/SKILL.md', 'docs/first-record.md']) {
    mkdirSync(dirname(join(folder, file)), { recursive: true });
    cpSync(join(root, file), join(folder, file));
  }
}
