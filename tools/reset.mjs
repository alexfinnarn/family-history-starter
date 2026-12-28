// Clears the Fourways sample family so you can start your own site cleanly while keeping
// the site working on the very next `npm run dev` or `npm run build`.
//
//   npm run reset
//   node tools/reset.mjs --yes
//   node tools/reset.mjs --yes --dir /path/to/copy
import { existsSync } from 'node:fs';
import { readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import readline from 'node:readline/promises';
import { stdin, stdout } from 'node:process';

const SAMPLE_CHAPTERS = ['ash.mdx', 'birch.mdx', 'hazel.mdx', 'rowan.mdx', 'fourways.mdx'];
const SAMPLE_RECORDS = [
  '1848-passenger-list.jpg',
  '1856-ash-deed.jpg',
  '1871-birch-notice.jpg',
  '1874-birch-ledger.jpg',
  '1880-hazel-census.jpg',
  '1900-hazel-census.jpg',
  '1946-wedding-notices.jpg',
  '1952-supper-program.jpg',
];

const STARTER_CHAPTER = `---
title: Where we start
years: First chapter
order: 1
description: Replace this chapter with the first part of your family’s story.
events: []
gaps:
  - passage: What we’re looking for first
    want: A photograph, letter or record to start this chapter.
---

<Scene title="What we’re looking for first" turn="An empty frame">

Put your first saved scan or photograph in \`records/\`, list it in \`archive/sources.json\`, and add the people and events it shows to \`archive/\`.

Until then, this empty frame shows how the site asks relatives for what’s missing.

<Wanted slot="show" chapter="start" passage="What we’re looking for first" />

</Scene>
`;

const STARTER_CONFIG = `// Everything the site says about whose family it is. Start here.
export default {
  /** The name of the whole story. It is on every page. */
  title: 'Our family history',
  /** One or two sentences under the title on the front page. */
  description: 'The records, photographs and stories we’ve gathered so far.',
  /** Where readers write to you. Anyone can see it on the site. */
  email: 'you@example.com',
  /** Where the site is published, with no slash at the end. Emails from readers link back to it. */
  address: 'https://example.com',
  /** The project's page on GitHub, if you want readers to be able to report mistakes there. */
  repo: '',
  /** Who the story stops with, so readers know what to send. Leave it empty to say nothing. */
  scope: '',
  /** Who the family tree starts from, by their ids in archive/people.json. It goes back from them.
   *  Nobody living has a page, so start from people who have died. */
  tree: [],
  /** Whether search engines may list the site. */
  searchEngines: false,
};
`;

const args = process.argv.slice(2);
const yes = args.includes('--yes');
const dirFlag = args.indexOf('--dir');
if (dirFlag !== -1 && !args[dirFlag + 1]) {
  console.error('Usage: node tools/reset.mjs [--yes] [--dir <path>]');
  process.exit(1);
}
const root = dirFlag !== -1 ? path.resolve(args[dirFlag + 1]) : path.resolve(import.meta.dirname, '..');

if (!yes) {
  if (!stdin.isTTY) {
    console.error('Refusing to reset without confirmation. Run interactively or pass --yes.');
    process.exit(1);
  }
  const rl = readline.createInterface({ input: stdin, output: stdout });
  const answer = (await rl.question("This removes the sample family (Fourways) and resets archive/, chapters/, records/, and family.config.ts. Type 'reset' to continue: ")).trim();
  rl.close();
  if (answer !== 'reset') {
    console.log('Cancelled. Nothing was changed.');
    process.exit(0);
  }
}

const removeIfExists = async rel => {
  const full = path.join(root, rel);
  if (existsSync(full)) await rm(full, { force: true });
};

for (const file of SAMPLE_CHAPTERS) await removeIfExists(`chapters/${file}`);
for (const file of SAMPLE_RECORDS) await removeIfExists(`records/${file}`);
await removeIfExists('tools/make-samples.mjs');

await writeFile(path.join(root, 'chapters/start.mdx'), STARTER_CHAPTER, 'utf8');
await writeFile(path.join(root, 'archive/people.json'), '{}\n', 'utf8');
await writeFile(path.join(root, 'archive/places.json'), '{}\n', 'utf8');
await writeFile(path.join(root, 'archive/sources.json'), '{}\n', 'utf8');
await writeFile(path.join(root, 'archive/events.json'), '[]\n', 'utf8');
await writeFile(path.join(root, 'family.config.ts'), STARTER_CONFIG, 'utf8');

const howPath = path.join(root, 'pages/how-we-found-it.mdx');
if (existsSync(howPath)) {
  const original = await readFile(howPath, 'utf8');
  const cleaned = original
    .replace(' Ruth Hazel is under “Hazle” in 1900.', '')
    .replace(/\n?<Excerpt\s+source="census-hazel-1900"[^>]*\/>\n?/g, '\n');
  if (cleaned !== original) await writeFile(howPath, cleaned, 'utf8');
}

console.log('Sample family removed. Your site is ready to fill in.');
console.log('Next:');
console.log('  1. Edit family.config.ts with your title, email, address and tree starting people.');
console.log('  2. Add records to records/ and list them in archive/.');
console.log('  3. Replace chapters/start.mdx with your first chapter, or ask an AI assistant to use the start-family skill.');
console.log('  4. Run npm run dev to preview, or npm run check to verify.');
