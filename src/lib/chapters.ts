import { getCollection } from 'astro:content';
import { slug } from './site';

/** Parse every <Scene> tag in an MDX chapter, ignoring comments. */
export function scenesOf(body: string) {
  const clean = body.replace(/\{\/\*[\s\S]*?\*\/\}/g, '');
  return [...clean.matchAll(/<Scene\b[^>]*>/g)].map(([tag]) => {
    const titleMatch = tag.match(/\stitle=(?:"([^"]*)"|'([^']*)')/);
    const peopleMatch = tag.match(/\speople=(?:"([^"]*)"|'([^']*)')/);
    const title = titleMatch?.[1] ?? titleMatch?.[2] ?? '';
    const who = (peopleMatch?.[1] ?? peopleMatch?.[2] ?? '').split(/\s+/).filter(Boolean);
    return { title, who, slug: slug(title) };
  });
}

/** The chapters in the order they are told. */
export const chapters = (await getCollection('chapters')).sort((a, b) => a.data.order - b.data.order);
/** The other pages written in pages/. */
export const pages = (await getCollection('pages')).sort((a, b) => a.data.order - b.data.order);

// A gap names a passage by its title, so a passage that was renamed is caught here.
// Duplicate passage slugs in the same chapter would break links and scroll tracking.
for (const { id, body, data } of chapters) {
  const scenes = scenesOf(body ?? '');
  const seen = new Map<string, string>();
  for (const scene of scenes) {
    if (!scene.slug) throw new Error(`${id}: passage titles need a letter or number.`);
    if (seen.has(scene.slug)) {
      throw new Error(`“${id}” has two passages with the same address (#${scene.slug}): “${seen.get(scene.slug)}” and “${scene.title}”.`);
    }
    seen.set(scene.slug, scene.title);
  }
  const titles = new Set(scenes.map(s => s.title));
  for (const { passage } of data.gaps) {
    if (!titles.has(passage)) throw new Error(`“${id}” lists a gap for “${passage}”, but has no passage with that title.`);
  }
}
