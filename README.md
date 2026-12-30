# Family history starter kit

A website that tells a family's story through its records. The words are on one side and the real documents are on the other, and every claim links to the page it rests on.

It comes with a made-up family, the Ashes, Birches, Hazels and Rowans of Fourways, so you can see how everything works before you replace them with yours.

## Start with a question

Ask your AI coding assistant “Use start-family. Help me check one family memory against a record, then show me a private draft.” It can begin with a name, a photograph, a GEDCOM export or a record link. You can also follow [From one memory to one record](docs/first-record.md) yourself.

Run `npm start` to see a resumable first-search checklist. Ask your assistant to check off each step with you, or edit `private/onboarding.md` yourself. Start with a name or a place. The assistant helps pick a relevant collection, offers sign-in if needed and records what actually opens. The command itself never contacts a site. This step stays local. Put raw files in `private/` and keep only approved copies in `records/`. Review what your assistant can access before sharing family material.

[Connect two family sites](docs/first-record.md#connect-two-family-sites) with permanent person addresses and evidence for each confirmed match.

## See it

You need [Node](https://nodejs.org/) 22.23.4 or newer.

```bash
npm install
npm run dev
```

Then open http://localhost:4321. For search to work there, run `npm run build` once first.

## Make it yours

| What | Where |
|---|---|
| The title, your email address, the site's address, and who the family tree starts from | `family.config.ts` |
| Your scans, clippings and photographs | `records/` |
| People, places, sources and events | `archive/` |
| The chapters | `chapters/` |
| “How we found it”, and any other page | `pages/` |
| How it all looks | `src/styles/base.css` for the colors and type, and the rest of `src/` |

Start with one chapter. To clear the sample family cleanly when you’re ready:

- **With an AI coding assistant:** open this folder and ask it to run the `start-family` skill (`.agents/skills/start-family/SKILL.md`). It will interview you, clear the Fourways sample, and build your first chapter whether you have scans, a `.ged` export, or just names and memories.
- **By hand:** run `npm run reset` (or `node tools/reset.mjs --yes`) to remove the sample chapters, records, `tools/make-samples.mjs`, and sample excerpt in `pages/how-we-found-it.mdx`, leaving a clean `chapters/start.mdx` ready to edit. Even with `--yes`, reset refuses to overwrite changed sample files or an existing start chapter. Continue in place if you have already started. If you delete the sample files yourself, remove the sample excerpt from `pages/how-we-found-it.mdx` too.

[Writing a chapter](docs/writing-a-chapter.md) covers every part you can use, and [Making a trailer or a short film](docs/making-a-film.md) is for when you want to put it on a screen.

## Five chapters

The sample has one chapter for each grandparent's line, and a fifth where all four meet. It's a good shape to start from, because it tells you who each chapter is about and where the story is going.

The family tree follows the same shape. It starts from the four people in `family.config.ts`, goes back through their parents, and gives everyone who isn't living a page of their own.

Five isn't a rule. The site takes any number of chapters, in the order you give them. If one line has only a document or two, tell it inside its neighbor's chapter. If one line has a lot, give it two.

## What it holds to

- **Every claim leads back to a record.** `<Source>` links the words in a sentence to the page they rest on.
- **A guess never looks like a fact.** Each event says how sure you are, and each chapter ends by listing its guesses and the reason for each one.
- **Say what you don't know.** Empty frames and the “Help fill the gaps” page ask relatives for exactly what's missing.
- **Protect the living.** Anyone marked `"living": true` stays out of the family tree. The build stops if anything looks like a Social Security number, or if git is keeping a `.ged` file or anything in `private/`. It can't catch everything, so read before you publish.

## Commands

| To | Run |
|---|---|
| Preview while you write | `npm run dev` |
| Check the archive and the code | `npm run check` |
| Build the finished site into `dist/` | `npm run build` |
| Clear the Fourways sample family | `npm run reset` |
| Test it in a browser, desktop and phone | `npm test` (run `npx playwright install chromium` once first) |

## Publish it

The site is plain files, so any web host will do. For GitHub Pages:

1. Push the project to GitHub.
2. In the repository's settings, under Pages, set the source to GitHub Actions.
3. Put the site's address in `family.config.ts`, and push that change.

Each push to `main` then checks, builds and publishes it. A site on GitHub Pages is usually public, even when its repository isn't. The kit asks search engines not to list it unless you change `searchEngines` in `family.config.ts`, but anyone with the address can read it.

## License

The code is [MIT](LICENSE). The typeface, Libre Caslon Text, is under the SIL Open Font License. Your family's words, photographs and records stay yours.

## Evaluation

Run `npm run eval` to check evidence coverage and see how much is known about each line of the family. [Checking your archive](docs/checking-your-archive.md) explains the report, and how to have some facts checked against their scans.

[Testing an AI model](evals/README.md) has optional tests of the model you plan to use, and [the results](evals/results/README.md) say what we saw when we tried some.
