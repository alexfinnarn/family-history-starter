// The menu every page opens, and the search inside it. It is made as plain HTML, with its
// style and script in the two files beside this one, so a page outside the site can use it too.
import { chapters, pages } from '../lib/chapters';
import { everyone } from '../lib/family';
import { at } from '../lib/site';

/** Everything that isn't a chapter. What is in pages/ lists itself. */
const PAGES = [
  ['/', 'Front page'],
  ...(everyone.length ? [['/family/', 'The family tree']] : []),
  ...pages.map(({ id, data }) => [`/${id}/`, data.title]),
  ['/help/', 'Help fill the gaps'],
];

const safe = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const link = (path: string, title: string, years = '') =>
  `<li><a href="${at(path)}">${safe(title)}</a>${years && ` <span>${safe(years)}</span>`}</li>`;

/** What the search says when it can't load. Only we see the first, in `npm run dev`. */
const BROKEN = import.meta.env.DEV
  ? 'There’s no search index yet. Run “npm run build” once, then reload.'
  : 'Search isn’t working just now. The lists below still are.';

/** The button. It stays hidden until menu.js is there to answer it. */
export const menuButton = '<button type="button" class="menu-open" data-menu aria-haspopup="dialog" hidden>Menu</button>';

export function menuDialog() {
  return `
<dialog id="menu" class="menu" aria-label="Menu" data-base="${at('')}" data-broken="${safe(BROKEN)}">
  <div class="menu-top">
    <label for="menu-search">Search names, places and words</label>
    <form role="search">
      <input type="search" id="menu-search" autocomplete="off" spellcheck="false" enterkeyhint="search">
    </form>
    <button type="button" class="menu-close">Close</button>
  </div>
  <p class="menu-status" role="status"></p>
  <ul class="menu-results" hidden></ul>
  <div class="menu-lists">
    <div>
      <nav aria-labelledby="menu-chapters">
        <p id="menu-chapters">Chapters</p>
        <ul>${chapters.map(({ id, data }) => link(`/chapters/${id}/`, data.title, data.years)).join('')}</ul>
      </nav>
      <nav class="menu-pages" aria-labelledby="menu-pages">
        <p id="menu-pages">Other ways in</p>
        <ul>${PAGES.map(([path, title]) => link(path, title)).join('')}</ul>
      </nav>
    </div>
    <nav class="menu-passages" aria-labelledby="menu-passages" hidden>
      <p id="menu-passages">In this chapter</p>
      <ul></ul>
    </nav>
  </div>
</dialog>`;
}
