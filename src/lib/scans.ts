import type { ImageMetadata } from 'astro';
import { getEntry } from 'astro:content';

const scans = import.meta.glob<{ default: ImageMetadata }>('../../records/**/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}');

/** What a link needs to open a saved page in the viewer, with a way on to its source. */
export const openPage = (image: ImageMetadata, title: string, original?: string): Record<string, string> => {
  const attrs: Record<string, string> = { href: image.src, 'data-zoom': image.src, 'data-title': title };
  if (original) attrs['data-original'] = original;
  return attrs;
};

/** Your own copy of a page, if one is saved. Takes a path like records/1880-census.jpg. */
export const scan = async (path?: string) => (path ? (await scans[`../../${path}`]?.())?.default : undefined);

/** A source by its id, and the page of it to show: the first, or the one named. */
export async function pageOf(id: string, page?: string) {
  const source = await getEntry('sources', id);
  if (!source) throw new Error(`No source is called “${id}”.`);
  const { files } = source.data;
  const file = page ? files.find(({ path }) => path.replace(/^records\//, '').replace(/\.[^.]+$/, '') === page) : files[0];
  if (page && !file) throw new Error(`“${id}” doesn’t list records/${page} in its files, so it can’t open it.`);
  return { source: source.data, file, image: await scan(file?.path) };
}
