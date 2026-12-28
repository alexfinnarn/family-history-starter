/** A path on this site, wherever it is hosted. GitHub Pages serves it from a folder, not the top of the address. */
export const at = (path: string) => import.meta.env.BASE_URL.replace(/\/$/, '') + path;

/** Where a passage is on its chapter's page: “Boarding house” is #boarding-house. Renaming a passage breaks links to it. */
export const slug = (title: string) =>
  title
    .normalize('NFC')
    .replace(/\p{Script=Latin}/gu, letter => letter.normalize('NFD').replace(/\p{M}/gu, ''))
    .replace(/[’']/g, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\p{M}]+/gu, '-')
    .replace(/^-|-$/g, '');
