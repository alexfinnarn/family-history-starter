# Family History Starter Kit

A static Astro site that tells a family’s story through its records. Every claim links to the page or photograph it rests on, and every uncertainty is labeled plainly.

## Skills

Project workflows live in `.agents/skills/` (`.claude/skills` symlinks there):

- **Day-1 setup:** [`.agents/skills/start-family/SKILL.md`](.agents/skills/start-family/SKILL.md) — replacing the sample family with your own, whether you have scans, a `.ged` export, or just memories and names.
- **Writing a chapter:** [`.agents/skills/family-chapter/SKILL.md`](.agents/skills/family-chapter/SKILL.md) — turning verified records into a chapter in `chapters/`.
- **Research & verification:** [`.agents/skills/family-research/SKILL.md`](.agents/skills/family-research/SKILL.md) — finding primary records, checking sources before citing them, and promoting facts into `archive/`.

Start with `npm start` and [the first record guide](docs/first-record.md). Keep raw files private and uncertain profile matches out of the public archive. Never override reset protection.

## Layout

- `family.config.ts` — site title, description, contact email, public address, optional repo link, scope, tree starting people, and search-engine setting.
- `archive/` — canonical JSON (`people.json`, `places.json`, `sources.json`, `events.json`).
- `records/` — saved scans, clippings, and photographs (`.jpg`, `.jpeg`, `.png`, `.webp`, subfolders allowed). Every file must be listed in a source’s `files`.
- `chapters/` — one `.mdx` file per chapter. Its filename is its address (`/chapters/<name>/`).
- `pages/` — non-chapter pages such as `how-we-found-it.mdx`.
- `private/` — gitignored folder for raw `.ged` exports, unredacted originals, and private research notes.
- `src/` — Astro layouts, components, styles, scripts, and search/menu code.
- `tools/` — `check.mjs` (archive and privacy checks), `start.mjs` (the first-search and ready-to-share checklists), `evaluate.mjs` (the evidence report), `reset.mjs` (removes the sample family), and `make-samples.mjs` (draws the sample records).
- `evals/` — optional research questions about the sample family, for trying out an AI model, and two checks of the family's own work: `draw.mjs` picks facts and `chapter.mjs` takes a chapter, for a fresh reader to compare with the scans. `chapter-review.md` is the form a relative fills in after reading one. [evals/README.md](evals/README.md) says how to run them. What we found goes in [evals/results/](evals/results/README.md), never in `docs/`.
- `docs/` — guides for the family: [first-record.md](docs/first-record.md), [writing-a-chapter.md](docs/writing-a-chapter.md), [checking-your-archive.md](docs/checking-your-archive.md) and [making-a-film.md](docs/making-a-film.md).

## Commands

- `npm run dev` — preview at `http://localhost:4321` while editing.
- `npm run check` — runs `node tools/check.mjs`, the tests in `tools/onboarding.test.mjs`, and `astro check`. Run after any `archive/`, `chapters/`, or `family.config.ts` edit.
- `npm run build` — checks the archive, builds `dist/`, and builds the Pagefind search index.
- `npm run eval` — evidence coverage, and what is known and missing for each line. See [checking-your-archive.md](docs/checking-your-archive.md).
- `npm test` — Playwright desktop and phone checks (includes accessibility, overflow, links, and search).
- `npm run reset` — removes the Fourways sample family and leaves a clean working starter chapter (`node tools/reset.mjs --yes` skips the prompt).

Requires Node `>=22.23.4` (see `.node-version`).

## Guardrails

- **Protect the living:** Mark living people with `"living": true`, which keeps them out of the family tree. Naming them, dating them and thanking them for what they sent is fine. Never commit `private/`, `.ged` files, SSNs, or private details such as addresses and health. `npm run check` catches SSNs and tracked private files.
- **One home per fact:** Facts live in `archive/`. Chapters reference people, places, sources, and events by id rather than copying them into separate lists.
- **Honest records:** Never fake a document or let your own words pass for a record’s words. Check permission before putting a scan in `records/`; if you can’t repost it, leave out `files` and use `<Noted>` with a `note` and `url`.
- **Markdown:** Don’t hard-wrap lines to a fixed column width. Write each paragraph and list item on one line and let the editor wrap it.
