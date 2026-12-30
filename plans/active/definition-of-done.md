# When is a family history done?

A family should be able to tell when their site is ready to share. Most of `evals/` asks whether an AI model is good at family research. This plan makes the family's own project the main thing we check, and moves the model tests to one side.

## What done means

Records burn, stay closed or cost money, so done can't mean that every fact was found. It means that what the site says holds up, and what it can't say is marked as open.

1. **Every line goes back as far as it can.** Each one reaches three generations behind the person it starts from, or says why it stops. Every parent link says how the family knows.
2. **The stories hold up.** There are at least two chapters worth sharing, and nothing in them goes further than its records.
3. **Every empty frame is accounted for.** Each frame has a real picture, a labeled drawing, a note on a record you can't repost, or an open request listed on **Help fill the gaps** (`/help/`). Requests to relatives can stay open, because some of those pictures may not exist.
4. **The checks pass, and a person signs off.** Automated checks (archive links, build, SSNs and `private/` files) pass, a person has read what the record checks flagged, and once the project is far enough along, a person answers the judgment calls a script or model can't make—such as whether someone outside the family can read a chapter and tell the story back.

There is no score. A project can meet all four with a line that stops early, as long as it says why.

## What we have

| Part | Now | Still missing |
|---|---|---|
| Lines | `npm run eval` counts named people, events and unassessed parent links, and says whether each line still needs work or has stopped for a reason | |
| Facts | `evals/draw.mjs` draws facts for a fresh reader to compare with scans, and counts the ones with no saved scan | |
| Stories | `evals/chapter.mjs` puts a chapter and its records in a folder for a fresh reader | |
| Frames | `npm run eval` lists every open `<Wanted>` frame and fails one that no gap lists | |
| Sign-off | `npm start` makes `private/ready-to-share.md`, and `evals/chapter-review.md` is a form for readers | |

## Steps

Do these in order. The chapter check comes first because nothing covers it now and it is what readers see.

- [x] **1. Check a chapter against its records.** Add a script beside `evals/draw.mjs` that puts one chapter in a folder outside the project, with the events and sources it names and their scans. Leave out the project's own reading of each source, as `draw.mjs` does, but don't copy its living-person filter, which step 4 removes. Accept a chapter path directly so it works on both the starter layout (`chapters/`) and custom layouts. Audit the prose along with `<Excerpt>` labels/words, `<Noted>`, and `guesses`. The reader lists each sentence or caption that goes further than its records, with the source and a suggested edit, and says which claims it couldn't check. A person decides what to change. **Done when** a sample chapter seeded with four cases—a supported occupation, an unsupported claim of mill ownership, an invented daily routine, and a caption turning a possible date into a certainty—has all three overstatements caught and its sound prose kept, and one real chapter has been checked and its flags read by a person. This takes over “Narrative fidelity” from the [research evals plan](research-evals.md). *Built: `evals/chapter.mjs`, with the seeded chapter and its answers in `evals/chapter-support/`. A project that keeps captions in other files adds them with `--also`. On December 30, 2026, one fresh Claude reader caught all three overstatements in the seeded chapter and changed no sound sentence. Another read a real chapter with 29 facts and 37 sources, 19 of them with no saved scan. It suggested six edits. Checked against the scans, three were worth making, two were matters of taste, and one was right about the sentence but wrong to doubt who was in the fact, because the source for that was cited in another chapter. The family read the flags and chose to make the four fixes and add that source.*
- [x] **2. Say why a line stops.** Add one simple optional field on a person in `people.json` when one or both parents aren't named (`not-looked`, `not-found`, or `cant-reach`, with an optional short note). `npm run check` validates it (and rejects it if both parents are already named), and `npm run eval` shows it beside the gap alongside any unassessed parent links. A gap with no reason counts as not looked. **Done when** the report separates lines that still need work from lines that have gone as far as they can.
- [x] **3. Account for empty frames.** Have `npm run eval` list every `<Wanted>` frame by chapter so the family can see every open request in one place and verify it is listed in `gaps` (and therefore on **Help fill the gaps**). Say plainly when a project uses another layout without `chapters/`. Never treat an accounted-for `<Wanted>` as a failure. **Done when** the report lists the sample's open frames without flagging them as errors.
- [x] **4. Trim living-person filtering and report skipped facts in `draw.mjs`.** Print how many facts on each line have no saved scan alongside each draw, so nobody mistakes a clean draw for a check of the whole line. Drop the living-person filter from `evals/draw.mjs`, and remove over-strict living-person rules from `tools/check.mjs` and `tools/evaluate.mjs` while keeping practical CI safety checks (SSNs, tracked `private/` files, and `.ged` files). Update what repeats the old rules: `AGENTS.md`, the README, the [archive](../../docs/checking-your-archive.md) and [chapter](../../docs/writing-a-chapter.md) guides, the family-research skill and the tests in `tools/onboarding.test.mjs`. **Done when** `draw.mjs` prints the unscanned count and living people are no longer filtered out or blocked by date-precision rules.
- [x] **5. Add a light “ready to share” checklist.** Put one plain checklist in `private/ready-to-share.md` (alongside `private/onboarding.md`) covering the four parts above, without extra hash-tracking machinery. Group the hard-to-automate human checks together at the bottom—to ask the author only after the automated checks and record reviews are far enough along (for example: *I read what the chapter check flagged*, *someone who didn't know the story read each chapter and could tell it back*, and *every open frame on Help fill the gaps is intentional*). **Done when** a family can open one file, see what is left, and sign off in plain language. *Built, with `evals/chapter-review.md` as the form a reader fills in for each chapter.*
- [ ] **6. Update the guide.** Put the definition above and the steps for each check in [Checking your archive](../../docs/checking-your-archive.md), and point the `start-family` skill to it. Then replace the definition here with a link so it lives in one place.

## Separate the kit from the family's project

A family gets everything in this repo, and `npm run reset` leaves our results and the kit's own tests behind. These can ship on their own.

- [ ] **7. Move the model tests to `evals/models/`.** Keep the family's own project checks at the top of `evals/`, move the model questions, packets, `prepare.mjs`, scoring, and live search to `evals/models/`, and give `draw.mjs` its own copy (or shared file) of its review instructions instead of borrowing from `source-support/cases.md`. **Done when** every command in the guides works from its new place and links still resolve.
- [ ] **8. Move the kit's own tests to `tests/kit/`.** Move `tools/onboarding.test.mjs` out of `npm run check` into a separate command that CI runs, and tell Playwright to ignore `tests/kit/`. Keep browser tests as they are because they check the family's own site. **Done when** `npm run check` checks only the family's project and CI runs both.
- [ ] **9. Have reset remove what isn't the family's.** Remove `evals/results/`, `evals/models/`, `tests/kit/`, and the kit's plans on `npm run reset` (anyone wanting to benchmark models against Fourways can use a fresh copy of the kit, since the image packets need the sample records anyway), and clean up any command or link that depends on them. **Done when** `npm run check`, `npm run build`, and `npm test` pass in a reset copy with no broken links.

A script that always gives the same yes or no goes in `tests/` or `npm run check`. Anything that has to be read and judged goes in `evals/` or the human sign-off checklist.

## Try it on a real project

- [ ] **10. Run all of it on one real family's site.** Keep the drawn folders and transcripts private, and publish only counts and what we learned. **Done when** the family can say, from the checklist alone, whether their site is done and what is left. If they can't, fix the definition before adding more checks.
