---
name: start-family
description: >-
  Set up this family history starter kit for a new family on Day 1. Use when replacing
  the made-up Fourways sample family with real people, records, a GEDCOM (.ged) export,
  or family memories, and getting a working first chapter and site preview running.
---

# Start your family’s site

Replace the Fourways sample family with the user’s real family, meeting them wherever they are today—whether they have a folder of scans, a `.ged` export, or just a few names and memories. Keep the conversation plain and free of code jargon.

## 1. Check the current state

Inspect `family.config.ts`, `chapters/`, `records/`, and `archive/people.json`. If the Fourways sample (`walter-ash`, `nora-birch`, `frank-hazel`, `elsie-rowan`) is already gone, skip the reset step below and build on what is there.

## 2. Run a short interview

Ask only what you need to build a working first version:

- **Title and scope:** What should the site be called, and where does the story stop (for example, the four grandparents, or one branch)?
- **Contact and publishing details:** What email should reader emails go to? Do they already have a published URL or GitHub repo? Should search engines stay blocked (`searchEngines: false`, the safe default)?
- **Starting people for the tree:** Who should `family.config.ts`'s `tree` start from? Remind them that nobody living gets a page, so `tree` should start from people who have died (usually grandparents). Ask explicitly whether anyone they mention is living so `"living": true` is set from minute one.
- **What they have today:**
  - **Path A — Scans or photographs on hand:** Ask them to drop files into `records/` (subfolders and `.JPG`/`.PNG`/`.webp` are fine).
  - **Path B — A `.ged` export (Ancestry, FamilySearch, etc.):** Ask them to drop it into `private/` (gitignored).
  - **Path C — Just names and memories:** No records needed yet. Build an honest starting skeleton with a family tree and `<Wanted>` frames so they can email relatives the same day.

If they aren’t sure about a date or spelling, leave it blank or mark it `family memory` instead of guessing.

## 3. Clear the Fourways sample

Once the user confirms they want to replace the sample family, run:

```bash
node tools/reset.mjs --yes
```

That removes the sample chapters, sample `records/`, and `tools/make-samples.mjs`, removes the sample excerpt from `pages/how-we-found-it.mdx`, resets `archive/*.json`, and creates a clean `chapters/start.mdx`. It leaves any non-sample files already placed in `records/` untouched.

## 4. Seed the archive and first chapter

Populate `family.config.ts` with their title, description, email, address (leave `https://example.com` only if unpublished yet and let them know), optional `repo`, `scope`, `tree`, and `searchEngines`.

Follow the path that matches what they have:

### Path A — Scans or photographs on hand

1. Inspect each image in `records/` before describing it.
2. Ask who is in each image, roughly when it was taken/created, where the original is, and whether they have permission to publish it on a public site. If not, move it to `private/` and list the source with a `note` and `url` instead (for `<Noted>`).
3. Add entries to `archive/sources.json`, `archive/places.json`, `archive/people.json`, and `archive/events.json`. Use kebab-case ids (e.g., `mary-smith`, `census-smith-1900`).
4. Write their first real chapter in `chapters/<slug>.mdx` (removing `chapters/start.mdx`), using `<Excerpt>` with `box` / `marks` measured from the image’s pixel dimensions (or full-frame with `alt` and `more="See full size"` for photographs).

### Path B — A GEDCOM (`.ged`) export

1. Inspect the `.ged` file inside `private/` using a short Node script to list individuals, parent-child links, spouses, and basic years/places. Do not commit the `.ged` file or copy raw exports outside `private/`.
2. Ask the user to confirm who is living (if uncertain, mark `"living": true` and keep only a 4-digit year or omit dates entirely) and which deceased people `tree` should start from.
3. Import deceased ancestors (and minimal year-only living entries only if needed for context—otherwise omit living people completely) into `archive/people.json`, avoiding speculative parent links or implausible parent ages.
4. Create `chapters/<slug>.mdx` (replacing `chapters/start.mdx`) with one or two honest introductory `<Scene>` passages and `<Wanted>` frames for the first photos or records they want from relatives. Remind them to keep or delete the raw `.ged` strictly inside `private/`.

### Path C — Names and memories only

1. Add the starting people (and any known deceased parents/spouses) to `archive/people.json` and any mentioned towns to `archive/places.json`.
2. Add any remembered milestones to `archive/events.json` with `"confidence": "family memory"` and `"approx": true` when dates are approximate.
3. Replace `chapters/start.mdx` with `chapters/<slug>.mdx` containing 1–3 short `<Scene>` passages saying plainly what the family remembers and what hasn’t been confirmed in records yet, paired with `<Wanted>` frames listed in `gaps` (and `most` for the top 1–3 asks).

## 5. Verify and hand over

Run the checks and build:

```bash
npm run check
npm run build
npm test
```

Fix any archive, privacy, link, accessibility, or Playwright failure before finishing. Then tell the user:

- To preview their site with `npm run dev` and open `http://localhost:4321` (desktop and phone).
- Which facts are marked `record` vs `family memory` or `guesses`, and what is still missing on `/help/`.
- A reminder to double-check privacy for living people before publishing anywhere public, and an offer to walk through the GitHub Pages setup in `README.md` when they’re ready.
