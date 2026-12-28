// Who is related to whom, and where each of them comes into the story. The archive says who
// their parents and spouses were, and each passage says who it names.
import { getCollection, type CollectionEntry } from 'astro:content';
import config from '../../family.config';
import { chapters, scenesOf } from './chapters';
import { day } from './dates';
import { at } from './site';

const archive = await getCollection('people');
const allIds = new Set(archive.map(p => p.id));
/** Nobody living has a page, or a link to one. */
const entries = archive.filter(p => !p.data.living);

/** “Walter Ash” is Walter, and “Nora J. (Birch) Ash” is Nora. */
const firstName = ({ name, called }: CollectionEntry<'people'>['data']) =>
  called ??
  name
    .replace(/,.*$/, '')
    .replace(/\s*\([^)]*\)/, '')
    .replace(/\s+\S+$/, '')
    .replace(/(\s+[A-Z]\.)+$/, '');

const years = ({ born, died }: { born?: string; died?: string }) =>
  born && died ? `${day(born)} to ${day(died)}` : born ? `Born ${day(born)}` : died ? `Died ${day(died)}` : '';

const nodes = new Map(entries.map(({ id, data }) => [id, { ...data, id, first: firstName(data), years: years(data), href: at(`/family/${id}/`) }]));
export type Person = NonNullable<ReturnType<typeof nodes.get>>;

const find = (ids: string[]) => ids.flatMap(id => nodes.get(id) ?? []);
export const everyone = [...nodes.values()];
export const parentsOf = (person: Person) => find(person.parents);
/** A marriage counts from either side, so it only has to be written down once. */
export const spousesOf = (person: Person) => everyone.filter(p => person.spouses.includes(p.id) || p.spouses.includes(person.id));
export const childrenOf = (person: Person) =>
  everyone.filter(p => p.parents.includes(person.id)).sort((a, b) => (a.born ?? '9999').localeCompare(b.born ?? '9999'));

/** Where the tree starts. Everyone else is behind them. */
export const starts = config.tree.map(id => {
  const person = nodes.get(id);
  if (person) return person;
  throw new Error(
    archive.some(p => p.id === id)
      ? `family.config.ts starts the tree at “${id}”, who is living and so has no page. Start from their parents instead.`
      : `family.config.ts starts the tree at “${id}”, but nobody in archive/people.json has that id.`,
  );
});

/** The way back to each ancestor from the person they are behind, ending with them. */
const trails = new Map(starts.map(p => [p.id, [p]]));
for (const [id, trail] of trails) {
  // Parents join the end of the map, so this reaches them too.
  for (const parent of parentsOf(nodes.get(id)!)) if (!trails.has(parent.id)) trails.set(parent.id, [...trail, parent]);
}
export const isAncestor = (person: Person) => trails.has(person.id);
/** Generations in the longest direct line, counting the person it starts from. */
export const maxDepth = Math.max(1, ...[...trails.values()].map(trail => trail.length));

/** The relative who ties someone to the direct line. Walks up parents (BFS) before checking spouses. */
const tie = (person: Person) => {
  const queue = [...parentsOf(person)];
  const seen = new Set([person.id]);
  while (queue.length) {
    const candidate = queue.shift()!;
    if (seen.has(candidate.id)) continue;
    seen.add(candidate.id);
    if (isAncestor(candidate)) return candidate;
    queue.push(...parentsOf(candidate));
  }
  return spousesOf(person).find(isAncestor);
};

/** The breadcrumb. Anyone off the direct line follows the relative who connects them to it. */
export function trailTo(person: Person): Person[] {
  const link = tie(person);
  return trails.get(person.id) ?? [...(link ? trails.get(link.id)! : []), person];
}

/** How they fit in, without guessing anything the archive doesn't say. */
export function relation(person: Person): string {
  if (person.relation) return person.relation;
  const trail = trails.get(person.id);
  if (trail) {
    const back = trail.length - 1;
    if (!back) return '';
    return `${trail[0].first}’s ${'great-'.repeat(Math.max(0, back - 2))}${back > 1 ? 'grand' : ''}parent`;
  }
  const parents = parentsOf(person);
  if (parents.length) return `Child of ${parents.map(p => p.first).join(' and ')}`;
  const spouses = spousesOf(person);
  return spouses.length ? `Married to ${spouses.map(p => p.name).join(' and ')}` : '';
}

/** Each chapter's passages, and who each one names: <Scene title="…" people="michael-ash honora-ash">. */
const story = chapters.map(({ id, body, data }) => ({
  id,
  title: data.title,
  years: data.years,
  href: at(`/chapters/${id}/`),
  passages: scenesOf(body ?? '').map(({ title, who, slug }) => {
    const stranger = who.find(person => !allIds.has(person));
    if (stranger) throw new Error(`“${id}” names “${stranger}” in “${title}”, but nobody in archive/people.json has that id.`);
    return { title, who: who.filter(person => nodes.has(person)), href: at(`/chapters/${id}/#${slug}`) };
  }),
}));

/** Every passage that names someone, by chapter. */
export const storyOf = (person: Person) =>
  story.map(chapter => ({ ...chapter, passages: chapter.passages.filter(({ who }) => who.includes(person.id)) })).filter(({ passages }) => passages.length);

/** Everyone a chapter names, in the order they come into it. */
export const peopleIn = (chapter: string) => find([...new Set(story.find(({ id }) => id === chapter)?.passages.flatMap(({ who }) => who))]);
