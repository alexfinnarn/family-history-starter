# Writing a chapter

A chapter is one file in `chapters/`. Its name is its address, so `chapters/ash.mdx` is at `/chapters/ash/`. It lists itself on the front page and in the menu. If you’re using an AI coding assistant, see `.agents/skills/family-chapter/SKILL.md` for the step-by-step workflow.

## Is it a chapter?

A first chapter can start with one passage, even a memory and a request for a photograph. For later chapters, use the following as guidance. Aim for something that changes between its start and its end, at least three different documents, and something different to look at for most of its passages. For a later chapter with less material, make it a passage in the chapter before or after.

## 1. Save the record

Keep the original in `private/`. Put a cleared copy in `records/` and list it in `archive/sources.json`:

```json
"census-hazel-1880": {
  "title": "Census, Jacob and Ruth Hazel, 1880",
  "citation": "Where the original is",
  "url": "https://…",
  "note": "What it says, and what it gets wrong.",
  "files": [{ "path": "records/1880-hazel-census.jpg", "caption": "Census, Fourways Township, 1880" }]
}
```

For record and published events, list at least one source and include a citation, scan or item URL for each. A source can have several files, and opens the first. `records/` supports `.jpg`, `.jpeg`, `.png` and `.webp` (any case), including subfolders like `records/census/`. Check that you're allowed to show a scan before you publish it. If you aren't, leave out `files` and give a `note` and a `url`.

## 2. Add what it proves

People go in `archive/people.json`:

```json
"otto-hazel": { "name": "Otto Hazel", "parents": ["jacob-hazel", "ruth-hazel"], "born": "1877", "died": "1949" }
```

Only `name` is required. The family tree is made from `parents` and `spouses`, and only one of a couple has to list the other. For anyone those don't explain, such as a neighbor or a sister whose parents you haven't found, say who they were with `"relation": "Michael’s sister"`. If the family used another name, add `called`.

Places go in `archive/places.json`, and what happened goes in `archive/events.json`:

```json
{ "id": "hazel-1880", "people": ["jacob-hazel"], "place": "fourways", "from": "1880", "event": "The Hazels are counted at Fourways", "confidence": "record", "sources": ["census-hazel-1880"] }
```

Dates are `1880`, `1880-06` or `1880-06-04`. Mark anyone alive with `"living": true`. They're left out of the family tree (and `<Scene people="...">` skips their id rather than linking to a page), though their names still show in any event or chapter prose that uses them. `confidence` is one of:

- `record`: written down at the time by someone outside the family.
- `published`: printed, such as a newspaper notice or an obituary.
- `family account`: the family's own telling, written down.
- `family memory`: something remembered.
- `inferred`: worked out from other facts. Say how in the event's `note`.

For a rough date, add `"approx": true` and the site puts “About” in front of it. For something that lasted, add `to` with the date it ended.

### Say how you know who a parent was

A birth register can name one parent and leave the other out, so each link has its own evidence. Add it to the child in `archive/people.json`, under the parent's id. The words for `confidence` are the ones events use.

```json
"parents": ["nils-birch"],
"parentEvidence": {
  "nils-birch": { "confidence": "record", "sources": ["births-1879"], "note": "Entry 31 names him as the father." },
  "karin-birch": { "confidence": "record", "sources": ["baptisms-1879"], "note": "Names Anna as the mother.", "disproved": true }
}
```

Leave a link out until you have checked it. `disproved` is for someone you have ruled out. Take them out of `parents` and keep the entry, so nobody adds them back. A parent who might be right but isn't settled belongs in your private log.

When you can't name one or both parents, `missingParents` says why the line stops there. `why` is `not-looked`, `not-found` or `cant-reach`, and the note is optional.

```json
"nils-birch": { "name": "Nils Birch", "missingParents": { "why": "cant-reach", "note": "The parish books before 1850 burned." } }
```

`npm run eval` shows the reason beside the gap. Without one, it counts the search as still to do. Take it out once both parents are named.

## 3. Start the chapter

```mdx
---
title: Ruth Hazel’s boarders
years: 1880 to 1900
order: 3
line: The Hazel line
description: The census finds Ruth twice.
events: [hazel-1880, hazel-1900]
guesses:
  - claim: Ruth was born in Pennsylvania about 1850.
    why: The 1880 census says so, and the 1900 census disagrees.
    sources: [census-hazel-1880, census-hazel-1900]
gaps:
  - passage: “Boarding house”
    want: What became of Jacob, and when.
---
```

- `events` and `guesses` become “How we know” at the end of the chapter.
- `gaps` go on the “Help fill the gaps” page. Each `passage` has to match a passage's title exactly. For the few that matter most, add `most`, with a `place` in the list and an `ask`:

  ```yaml
  gaps:
    - passage: The trunk
      want: A photograph of the trunk.
      most:
        place: 1
        ask: A picture of Margaret Rowan’s trunk.
  ```

- A name the archive doesn't have stops the build. That's on purpose.
- If a line has a colon in it, put the whole line in quotation marks.

## 4. Write the passages

```mdx
<Scene title="“Boarding house”" people="ruth-hazel jacob-hazel" turn="The census, 1900">

Twenty years later Ruth <Source id="census-hazel-1900">has made the boarder into a business</Source>.

<Excerpt slot="show" source="census-hazel-1900" box={[60, 330, 1280, 400]} marks={[[84, 410, 1000, 72]]} words="Hazle, Ruth, 46, boarding house, Ohio" />

</Scene>
```

Leave the blank lines around the words, or they won't be read as paragraphs. Anything with `slot="show"` goes beside the story. A passage with nothing to show keeps the picture before it.

| Part | What it does |
|---|---|
| `<Scene title people turn>` | One passage. `people` lists the ids of everyone it names, with spaces between, so the family tree can link to it. On a phone its words come first and its picture after, so `turn` says in a few words what's coming. |
| `<Source id>` | Links words to their record. `page="…"` opens another of the source's files, and `link="…"` goes to one of its extra `links`. |
| `<Excerpt source words>` | Part of a saved page. `page="…"` picks another of the source's files, by its name without `records/` or the ending. `box` is the part to show, `marks` are the phrases to mark, `label` replaces the caption, and `more` changes the link text (default “See the whole page”). For a photograph, omit `box`/`marks` and pass `alt="…"` and `more="See full size"`. |
| `<Noted source title>` | Your notes from a record you've read but can't show. It shows the page by itself once the source has a file. |
| `<Wanted chapter passage>` | An empty frame for something only a relative could have, with a link that starts an email. The passage has to be in the chapter's `gaps`. |

Boxes and marks are `[x, y, width, height]` in the scan's own pixels, from its top left corner. Most image editors show those numbers when you drag a selection.

A passage's title is also its address, and emails from relatives link to it. Try not to rename one after you've published.

## 5. Read it back

- Keep a passage to one idea, 40 to 90 words.
- Mark one phrase in an excerpt. Mark more and none of them stand out.
- Say what the document shows, then what you make of it.
- Don't make a fake document, and don't let your words pass for a record's.
- End with what you don't know.

Then run `npm run check` and `npm test`, and look at it on a phone.
