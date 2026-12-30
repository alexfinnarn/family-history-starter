import { defineCollection, reference } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';

// The facts are in archive/, checked by tools/check.mjs before every build. The words are in
// chapters/ and pages/.
const webURL = z.url({ protocol: /^https?$/ });
const people = defineCollection({
  loader: file('archive/people.json'),
  schema: z.strictObject({
    name: z.string(),
    /** What the family called them, when it isn't their first name. */
    called: z.string().optional(),
    /** Who they were, when their parents and spouses don't say: “Michael’s sister”. */
    relation: z.string().optional(),
    parents: z.array(z.string()).default([]),
    /** How you know, by the parent's id. Mark someone you ruled out `disproved` and leave them out of `parents`. */
    parentEvidence: z.record(z.string(), z.strictObject({
      confidence: z.enum(['record', 'published', 'family account', 'family memory', 'inferred']),
      sources: z.array(reference('sources')).default([]),
      note: z.string().optional(),
      disproved: z.boolean().optional(),
    })).default({}),
    /** Why a parent isn't named. Leave it out until somebody has looked. */
    missingParents: z.strictObject({ why: z.enum(['not-looked', 'not-found', 'cant-reach']), note: z.string().optional() }).optional(),
    /** Only one of the two has to list the other. */
    spouses: z.array(z.string()).default([]),
    born: z.coerce.string().optional(),
    died: z.coerce.string().optional(),
    living: z.boolean().optional(),
    /** Manually confirmed profiles of this deceased person on other sites. */
    sameAs: z.array(z.strictObject({
      label: z.string().trim().min(1),
      url: z.url({ protocol: /^https$/ }).refine(value => {
        const url = new URL(value);
        return !url.username && !url.password && url.pathname !== '/';
      }, 'Use a public HTTPS profile address without credentials.'),
      sources: z.array(reference('sources')).min(1),
    })).default([]),
  }),
});
const places = defineCollection({
  loader: file('archive/places.json'),
  schema: z.strictObject({ name: z.string() }),
});
const sources = defineCollection({
  loader: file('archive/sources.json'),
  schema: z.strictObject({
    title: z.string(),
    /** Where the original is, for anyone who wants to check. */
    citation: z.string().optional(),
    url: webURL.optional(),
    /** What it says, in your words. */
    note: z.string().optional(),
    links: z.array(z.strictObject({ label: z.string(), url: webURL })).default([]),
    /** Your saved copies, in records/. The first is the one a source opens. */
    files: z.array(z.strictObject({ path: z.string(), caption: z.string() })).default([]),
  }),
});
const events = defineCollection({
  loader: file('archive/events.json'),
  schema: z.strictObject({
    id: z.string(),
    people: z.array(reference('people')),
    place: reference('places'),
    from: z.coerce.string().nullish(),
    to: z.coerce.string().nullish(),
    approx: z.boolean().optional(),
    event: z.string(),
    confidence: z.enum(['record', 'published', 'family account', 'family memory', 'inferred']),
    note: z.string().optional(),
    sources: z.array(reference('sources')).default([]),
  }),
});
// Strict, so a misspelled name is caught. So is a comma in a one-line { } list, which YAML would
// take for the end of the sentence.
const chapters = defineCollection({
  loader: glob({ base: './chapters', pattern: '*.mdx' }),
  schema: z.strictObject({
    title: z.string(),
    years: z.coerce.string(),
    /** Its place in the story. */
    order: z.number(),
    /** Whose line it follows, for the front page. */
    line: z.string().optional(),
    description: z.string(),
    /** The facts it tells, listed at its end under “How we know”. */
    events: z.array(reference('events')).default([]),
    /** What you worked out yourselves, and why. */
    guesses: z
      .array(z.strictObject({ claim: z.string(), why: z.string(), sources: z.array(reference('sources')).default([]) }))
      .default([]),
    /** What a relative could send: the title of the passage it belongs to, and what's missing.
     *  The few that matter most have a place in the help page's “Most wanted”, and what to ask for there. */
    gaps: z
      .array(z.strictObject({ passage: z.string(), want: z.string(), most: z.strictObject({ place: z.number(), ask: z.string() }).optional() }))
      .default([]),
  }),
});
/** Pages that aren't chapters. Each lists itself on the front page and in the menu. */
const pages = defineCollection({
  loader: glob({ base: './pages', pattern: '*.mdx' }),
  schema: z.strictObject({
    title: z.string(),
    /** One or two words beside it on the front page. */
    aside: z.string().default(''),
    order: z.number(),
    description: z.string(),
  }),
});

export const collections = { people, places, sources, events, chapters, pages };
