import { getCollection } from 'astro:content';

/** The chapters in the order they are told. */
export const chapters = (await getCollection('chapters')).sort((a, b) => a.data.order - b.data.order);
/** The other pages written in pages/. */
export const pages = (await getCollection('pages')).sort((a, b) => a.data.order - b.data.order);

// A gap names a passage by its title, so a passage that was renamed is caught here.
for (const { id, body, data } of chapters) {
  for (const { passage } of data.gaps) {
    if (!body?.includes(` title="${passage}"`)) throw new Error(`“${id}” lists a gap for “${passage}”, but has no passage with that title.`);
  }
}
