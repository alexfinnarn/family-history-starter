---
name: family-chapter
description: >-
  Write, design, and test a chapter in chapters/ for this family history site.
  Use when adding a new chapter, expanding a draft chapter, or revising a chapter’s
  passages, sources, gaps, or layout after receiving notes from relatives.
---

# Writing a chapter

A chapter covers a stretch of someone’s life through real records or photographs, with the story on one side and the documents on the other. Read `docs/writing-a-chapter.md` for every component option.

## 1. Read the source itself

When available, open the scan or photograph directly and zoom in until every word or detail is readable.

- Write down what it says, what it leaves out, and what it gets wrong. Gaps and contradictions often carry the story.
- Check what `archive/people.json`, `archive/places.json`, `archive/sources.json`, and `archive/events.json` already have on the same people and years.
- Confirm you have permission to repost each scan. If not, leave out `files` in `archive/sources.json`, write your own summary in `note`, link to `url`, and show it with `<Noted>`.

## 2. Look for a second source

Look for something from the same place and time that shows what the first record can’t: a census page, directory, deed, map, or newspaper notice. Prefer public-domain scans. Log negative searches in `private/research-log.md` (gitignored) so nobody repeats them or lets the chapter imply something unproved.

## 3. Decide whether it’s a chapter

A first chapter can start with one passage, even a memory and a request for a photograph. For later chapters, use the following as guidance. A chapter works best when it has:

- **Something that changes** between its start and its end (a move, a job, a marriage, a loss).
- **At least three different documents or photographs**, not three quotes from one page.
- **Different things to look at** for most passages.

For a later chapter with less material, make it a passage inside the chapter before or after, or keep working until you have more records. Show the proposed list of passages and visuals to the user before writing the full chapter.

## 4. Sort what you know from what you think

| It is | Write it as | Where it goes |
|---|---|---|
| In a primary record or published notice | Plain fact | `events`, `confidence`: `record` or `published` |
| In a published family/county history | Plain fact, or “the history says” | `events`, `confidence`: `family account` |
| Remembered by family | “The family says” | `events`, `confidence`: `family memory` |
| Worked out from other records | “Most likely” with the reason | `guesses` (`claim`, `why`, `sources`) |
| Unknown | Say you don’t know | The closing passage and `gaps` |

## 5. Choose what the reader looks at

- `<Excerpt slot="show" source="…" box={[x, y, w, h]} marks={[[x, y, w, h]]} words="…" />` — part of a saved page with one highlighted phrase. For plain photographs, omit `box`/`marks`, use `alt="…"`, and pass `more="See full size"`.
- `<Noted slot="show" source="…" title="…" />` — your notes from a record you read but can’t repost. Switches to the scan automatically if you later add `files`.
- `<Wanted slot="show" chapter="…" passage="…" />` — an empty album frame for something only a relative could have. Requires a matching entry in the chapter’s `gaps`.
- On a phone, the words fill the screen first and the picture comes after. Give every `<Scene>` that has `slot="show"` a short `turn` (two to six words, like `"The census, 1900"`). Write `"This is the mill"`, never `"beside this"` or `"above"`.

## 6. Write the passages

- One idea per passage, 40 to 90 words, present tense, short plain sentences.
- Title a passage with the document’s own words in quotation marks when they’re good.
- A passage’s title becomes its `#anchor` address, and reader emails link to it. Avoid renaming it after publishing.
- Link every claim to its record with `<Source id="…">` (add `page="…"` for multi-page sources or `link="…"` for extra links).
- Say what the document shows first, then what you make of it.
- Never fake a document, never let your words pass for a record’s, and keep a passage’s `marks` to one phrase so it stands out.
- List everyone the passage names in `<Scene people="id-one id-two">` so their family tree pages link back to it. Living people are skipped automatically in links and never get pages.

## 7. Finish frontmatter

In `chapters/<id>.mdx`:

- `title`, `years`, `order`, `description`, and optional `line`.
- `events`: ids of the facts in `archive/events.json` to show under “How we know”.
- `guesses`: things you worked out, with `claim`, `why`, and `sources`.
- `gaps`: `passage` (exact match to a `<Scene title="…">`) and `want`. Add `most: { place: 1, ask: "…" }` for the few that matter most on `/help/`.

## 8. When a relative sends notes on a finished chapter

1. Check every new claim against primary records when possible, and log searches in `private/research-log.md`.
2. Update the passages the findings change while keeping their titles intact so existing links keep working.
3. Put a relative’s “I’m pretty sure” in as `family memory`, in their words, beside what the records say.
4. Update `archive/`, `gaps`, and any other chapter affected by the new fact.

## 9. Verify

```bash
npm run check
npm run build
npm test
```

Inspect the chapter at both desktop (`1280×800`) and phone (`390×844`) widths: confirm excerpts are crisp, highlight boxes sit accurately on the intended words, captions don’t repeat punctuation, and the story still reads clearly without JavaScript.
