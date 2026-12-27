// Everything the site says about whose family it is. Start here.
export default {
  /** The name of the whole story. It is on every page. */
  title: 'How we got to Fourways',
  /** One or two sentences under the title on the front page. */
  description:
    'The Ash, Birch, Hazel and Rowan families, and the records that show how they came to one town. They are made up, and so are their records. Put your own here.',
  /** Where readers write to you. Anyone can see it on the site. */
  email: 'you@example.com',
  /** Where the site is published, with no slash at the end. Emails from readers link back to it. */
  address: 'https://example.com',
  /** The project's page on GitHub, if you want readers to be able to report mistakes there. */
  repo: '',
  /** Who the story stops with, so readers know what to send. Leave it empty to say nothing. */
  scope: 'This is the story of how four families came to the same town, so it stops with the four grandparents.',
  /** Who the family tree starts from, by their ids in archive/people.json. It goes back from them.
   *  Nobody living has a page, so start from people who have died. */
  tree: ['walter-ash', 'nora-birch', 'frank-hazel', 'elsie-rowan'],
  /** Whether search engines may list the site. */
  searchEngines: false,
};
