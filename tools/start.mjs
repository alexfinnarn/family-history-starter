// Local intake only. Never open raw family files or contact an external service.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { changedFiles } from './sample.mjs';

const root = new URL('../', import.meta.url);
const changed = await changedFiles(import.meta.dirname + '/..');
await mkdir(new URL('private/', root), { recursive: true });
await writeFile(new URL('private/research-log.md', root), `# Private research notes

## First question

- Deceased person, name variants, approximate years and place
- What we remember and who told us
- One claim to check and the record most likely to answer it

## Search log

- Date, repository, collection, locality, years, search terms and URL
- Result (including no match, unavailable image or conflicting identities)
- What I read, page or image number, lines and stable permalink
- What identifies this person, what conflicts and what remains uncertain
- Permission to share, redactions needed and next search
`, { flag: 'wx' }).catch(error => {
  if (error.code !== 'EEXIST') throw error;
});
const steps = [
  'Identify a name or a place to start from',
  'Narrow the time period or note a clue that could date it',
  'Check living status or keep the search place-only',
  'Choose one question and a clue to distinguish possible matches',
  'Inventory memories, records and existing library or site access',
  'Choose a collection that covers this place, period and question',
  'Check sign-in for the chosen source or confirm public or offline access',
  'Verify what opens and record any restrictions or alternative',
  'Log the first search, evidence level and next step',
];
const checklist = new URL('private/onboarding.md', root);
const rows = steps.map(step => '- [ ] ' + step);
await writeFile(checklist, `# First search

Check each step with [x] as you go. Put answers on separate lines. Keep unknowns open and continue where you can.

${rows.join('\n')}

## Starting clues

- Name or historical location and alternate spellings
- Time window, event and identifying detail
- Privacy decision and question
- Material already available

## Source access

One row per collection. Record public, offline, signed in, needed or skipped. Distinguish an index from a readable original. Include who checked and when. Never save credentials, account identifiers, tokens or session links.

| Collection and public link | Why it fits | Sign-in | What opened | Checked by and when | Next step |
|---|---|---|---|---|---|
| | | | | | |
`, { flag: 'wx' }).catch(error => {
  if (error.code !== 'EEXIST') throw error;
});

await writeFile(new URL('private/ready-to-share.md', root), `# Ready to share?

Check each line with [x] when it is true, and add the date. There is no score, and a line of the family can stop early as long as it says why. If a chapter changes later, uncheck its line and check it again.

## The family lines

Run \`npm run eval\` and read “Going back” for each line.

- [ ] Every line reaches three generations back, or \`missingParents\` in \`archive/people.json\` says why it stops
- [ ] Every parent link says how we know, in \`parentEvidence\`
- [ ] A fresh reader compared some facts with their scans. Run \`node evals/draw.mjs ../fact-check 6 . PERSON_ID\` with the ids in \`tree\` in \`family.config.ts\`

## The stories

Run \`node evals/chapter.mjs ../chapter-check-ash chapters/ash.mdx\` with your own chapter's name. Start a new conversation in the folder it makes and ask for \`cases.md\` to be followed, with nothing read outside the folder. Copy the first line below for each chapter.

- [ ] Chapter NAME was checked against its records on DATE
- [ ] There are at least two chapters worth sharing

## The empty frames

- [ ] Every frame has a real picture, a labeled drawing, a note on a record we can't show, or a request on “Help fill the gaps”. \`npm run eval\` lists the open ones

## The automatic checks

- [ ] \`npm run check\`, \`npm run build\` and \`npm test\` all pass

## Only a person can answer these

Leave these until most of the lines above are checked.

- [ ] I read everything the chapter and fact checks flagged, and fixed it or decided it can stay
- [ ] Someone who didn't know the story filled in \`evals/chapter-review.md\` for each chapter, and could tell it back
- [ ] A relative who knows the story filled one in too
- [ ] I decided what to change from their answers, and made those changes
- [ ] Every open request on “Help fill the gaps” is there on purpose
- [ ] I'm happy for the family to see this

Signed off by:
Date:
`, { flag: 'wx' }).catch(error => {
  if (error.code !== 'EEXIST') throw error;
});

// Only print the fixed prompts. Answers and account notes stay out of terminal logs.
const lines = new Set((await readFile(checklist, 'utf8')).split(/\r?\n/).map(line => line.trim().replace('[X]', '[x]')));
const done = rows.map(row => lines.has(row.replace('[ ]', '[x]')));
console.log(changed.length
  ? 'Existing work detected. Continue in place. Do not reset.'
  : 'Original sample intact. Run npm run reset only when ready to replace it.');
console.log(`First search — ${done.filter(Boolean).length}/${steps.length} checked`);
steps.forEach((step, i) => console.log(`[${done[i] ? 'x' : ' '}] ${step}`));
const next = done.indexOf(false);
console.log(next < 0 ? 'Checklist complete. Recheck access when resuming a search.' : 'Next suggestion — ' + steps[next]);
console.log(`Ask your assistant to use start-family or edit private/onboarding.md yourself.
When the story is nearly done, private/ready-to-share.md lists what is left to check.
Keep originals in private/ and search results in private/research-log.md.
See docs/first-record.md. This command does not check live sign-ins or send data.`);
