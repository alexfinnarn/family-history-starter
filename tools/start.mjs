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
Keep originals in private/ and search results in private/research-log.md.
See docs/first-record.md. This command does not check live sign-ins or send data.`);
