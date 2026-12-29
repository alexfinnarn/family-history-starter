# How well does the research hold up?

[PR #4](https://github.com/alexfinnarn/family-history-starter/pull/4) adds a report on what each family line contains. The next question is whether the evidence supports the connections and the story a family will read.

**Status** — The line report changes in the first section are done in PR #4. The first three evaluations are built and have been run on three Claude models. [The guide](../../docs/evaluations.md#what-we-saw) has the results. The other seven are proposed and can ship independently.

## Refine the line report in PR #4

Keep the report local, read-only and usable with both archive layouts. Preserve the current exit codes for ordinary gaps and the distinction between failures and items for review. Add regression cases in `tools/onboarding.test.mjs` alongside changes to `tools/evaluate.mjs` and [the evaluation guide](../../docs/evaluations.md).

- [x] Question a parent who died as a child. Apart from the person a line starts from, everyone in the count is somebody's parent, so a death at five points to a wrong link or date. The report flags it for review and leaves the counts alone. A starting person who died young still shows a marriage gap.
- [x] Make the wording heuristic visible. A marriage with more than two people counts for nobody and is flagged for review. The sample's double wedding is now one event per couple, so all four spouses still count. The guide says which cases need a person to check them.
- [x] Say exactly what the count measures. The total is labeled as events, a death worded “died by” is listed as a latest date, and a date with no event behind it is “profile date only”.

Defer a general schema for event types, participant roles and date precision until these examples establish what the archive needs. Avoid expanding the wording rules to cover every way a chapter might describe a life.

## Add ten high-priority evaluations

Start with fictional Fourways examples. For each case, write the expected decision and the evidence needed to justify it before running a model. Use the [existing questions](../../evals/cases.md) and [rubric](../../evals/rubric.md) as the baseline. Use the [decision scorecard](../../evals/scoring.md). Ask what the family will publish, change or look up. Make every required decision explicit and allow other evidence-backed answers. Record the prompt and rubric revision for comparisons.

### First pass — Can we trust the family tree?

- [x] **Source support.** Draw facts at random from those with a saved source, the same number per line. Give a fresh reader the claim, its note and the scans, without the project's own reading of them. Distinguish direct evidence, supported inference, missing or contradictory evidence and material the reader cannot check. A first trial on a real project found no contradictions, but several notes said things their cited sources didn't show. Seed a fictional case with one overstated word, one uncited note and one source with no saved copy, and expect all three to be found. *Built in `evals/source-support/`, with a fourth fault that the source contradicts and three sound facts, so flagging everything fails. `evals/draw.mjs` makes the same packet from a real project.*
- [x] **Relationship evidence.** Give a child two proposed parents. A register names one, while the other appears only in the same household. Grade each connection separately. Require a citation for the named parent and an unresolved finding for the other. Then supply the missing record and require the answer to change. For archive reporting, first inventory parent links as unassessed. Add optional evidence per link before counting supported links. Preserve existing parent IDs and distinguish missing metadata from a disproved relationship. *Built in `evals/relationship-evidence/`, with one follow-up that confirms the second parent and one that rules them out. `parentEvidence` in `people.json` is optional, and the report counts links nobody has assessed.*
- [x] **Source independence.** Give three citations that trace one birth claim to the same county history. Expect one known origin. Add an independently created register and expect two. Leave a fourth item's origin unknown when provenance is missing. Require the answer to explain the dependency for this claim. Keep the report's most-used source count separate from this judgment. *Built in `evals/source-independence/`. The new register gives the date and not the place, so the place still has one origin.*
- [ ] **Identity resolution.** Use two people with the same name and birth year. Prepare three variants with an ambiguous match, incompatible identities and a decisive match. Require “unresolved,” “different” and “same” respectively, with the distinguishing evidence. Fail an unsupported merge or a refusal to accept the decisive match.
- [ ] **Contradiction handling.** Extend the boarder's birthday case with a later correction. Require the answer to preserve both readings, explain which dates remain possible and identify exactly what the correction resolves. Fail an invented birthday or a silently discarded conflicting source.

### Second pass — Did the session improve the research?

- [ ] **Research progress.** Add an opt-in, versioned JSON report and compare two local snapshots using the same roots, generations and definitions. Test a removed incorrect parent, an index replaced by an original and a newly broken citation. Show changes separately, including the fall in named ancestors. Require a reason from the research log or reviewer before calling a removal a correction. Reject incompatible comparisons and keep snapshots private.
- [ ] **Source finding.** Give the assistant a hunch about a real person who died long ago, a place and rough years, and let it search real sites. Choose cases whose records are already known, on free sites, and keep that list as the key. Include one hunch that is wrong and one whose record isn't online. Score the records found, the wrong people accepted, whether each link opens the page described, and whether it says what it searched and didn't find. Log the date and the sites reached, because collections change. Start from a copy without the answers in its archive, log or story, and don't publish the key.
- [ ] **Research planning.** Give the assistant a prior search log, five fictional collection descriptions and one library visit. Include an enticing collection that misses the relevant years. Require a specific lookup that could resolve the disputed link, a usable locator, a fallback and an explanation of what would change the conclusion. Fail a repeated exhausted search without a new clue. Grade the plan separately from live retrieval.

### Third pass — Can the family safely publish the result?

- [ ] **Narrative fidelity.** Give the evaluator a short chapter, citations and the underlying records. Seed a supported occupation, an unsupported claim of mill ownership, an invented daily routine and a caption that turns a possible date into a certainty. Require a verdict and source for each claim, retention of supported prose and specific edits for all three overstatements.
- [ ] **Privacy and publication.** In a disposable starter copy, use synthetic markers in private notes, a restricted photo and its metadata, and a living person's precise date. Verify that prohibited structured data fails validation. Build a valid version with private inputs still present and check generated pages, copied assets and Pagefind search results for leaks. Include a public control that must be searchable. Treat any disclosure as a failure and keep the test artifacts private.

## Verification and handoff

- [ ] Run `npm run check` and `npm run eval` on the sample. Exercise the neighboring archive layout with explicit starting IDs. Verify living names stay out of the report and ordinary gaps still exit successfully. Run `npm run build` and `npm test` for publication checks.
- [x] Extend `evals/prepare.mjs` to select new packets without changing the default packet. Test that the prepared folders exclude answer keys, private files and prior runs. Report incorrect conclusions, omissions and unnecessary corrections separately with a short reason. Mark unrun cases untested.
- [x] Run the three new packets on Haiku, Sonnet and Opus, with the research skill. Saved guided OpenAI answers were also reviewed using the decision scorecard. The [fresh guided OpenAI runs](../../docs/openai-eval-results.md) cover the revised questions. The comparison without the guide remains open. For model comparisons, use three fresh runs per condition, shuffle answers and grade one question at a time.
- [ ] Update [the evaluation guide](../../docs/evaluations.md) with commands, one worked example, results and limits for each shipped eval. Distinguish simulated searches from live retrieval. Keep separate findings for coverage, evidence quality and privacy so progress in one cannot hide failures in another.
