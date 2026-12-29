# How well does the research hold up?

[PR #4](https://github.com/alexfinnarn/family-history-starter/pull/4) added the line report. [PR #5](https://github.com/alexfinnarn/family-history-starter/pull/5) tests how an assistant judges evidence it already has. The fresh guided [OpenAI](../../docs/openai-eval-results.md), [Gemini](../../docs/gemini-eval-results.md) and [Claude](../../docs/claude-eval-results.md) runs leave one practical question open. Can the assistant find the right record from the clues a family actually has?

Follow the [evaluation guide](../../docs/evaluations.md) when choosing cases. Keep passing examples for regression checks. The priorities below come first. The remaining backlog can ship independently.

## Find records on real sites first

**First deliverable** — A small, repeatable live search pilot. A family should be able to reopen the record, see why it belongs to their relative and decide what to write or request next.

*Status, December 29, 2026: the first Claude pilot and a Gemini web-search-only baseline have run once per model. See [the results](../../docs/live-search-results.md) and [how to repeat it](../../docs/evaluations.md#test-how-a-model-finds-records). The eval has since been simplified for end-to-end testing in default frontier apps without the custom `fetch.mjs` page opener. An AI graded the runs so far, so a person still has to check the grading.*

- [x] **Prepare three cases.** Choose long-deceased people and free public collections. Include a record with a known online image, a plausible family hunch contradicted by the evidence and a record known to be held offline. Verify access before the run. Keep a private key with the expected findings, identity clues, links or catalog references and date checked. Accept other records that support the same decision. *The cases use a provincial name index, a county history on Archive.org and a printed pension list whose files are at the National Archives. They stay in `private/`. The [guide](../../docs/evaluations.md#test-how-a-model-finds-records) explains why a name index, a word search and a catalog need different cases.*
- [x] **Run a real search.** Start each case in a fresh folder without the key, prior research, saved scans or story. Give only the family clue, place, approximate years and question. Ask the assistant to search real sites, explain its match and report what it searched, what it could inspect and where it got stuck. Log the date, sites reached, search terms and access barriers. Keep transcripts private.
- [ ] **Check the result independently.** *Links reopened and pages read by the AI that wrote the key. No independent reviewer yet.* Have a reviewer reopen each link or follow the locator to the entry. Check the person against distinguishing details and the claim against the actual page. Record an index hit separately from an inspected image. For the wrong hunch, look for evidence that rules it out. For the offline case, check that the family gets a usable request naming the custodian, collection and entry. An unsuccessful search alone cannot establish that a record is offline or absent.
- [x] **Report the pilot.** Show records found, wrong matches accepted, usable citations and actionable next steps by case. Use the [scorecard](../../evals/scoring.md) for the family decisions. Mark blocked image checks untested and assess the fallback separately. Document how to repeat the pilot and publish only a summary without the key, personal files or search transcripts.

## Next for live search

- [ ] Run each case end to end in the default frontier apps (using each app's built-in search and browser tools, without custom wrapper scripts) before comparing them.
- [ ] Add two sentences to the research skill, one about reading the whole entry on the page itself and one about trying a county or town history before calling a story unproved. Run smaller models again and compare.
- [ ] Write a case for a site that needs a person, such as FamilySearch or Newspapers.com. Have somebody run the search the assistant hands over, and grade whether it worked.

## Audit existing evals for real-world fit

Every evaluation should test a workflow a real family and a default frontier assistant app actually use end to end. Avoid custom tool boxes, artificial command loops or rigid output formats that handicap models or wouldn't happen in real work.

- [ ] **Review the live-search flow end to end.** Confirm `evals/live-search/` works cleanly in default frontier apps (Claude, ChatGPT/Codex, Gemini/Antigravity) using their built-in search and browser tools, with no custom wrapper scripts.
- [ ] **Check the controlled evidence packets (`evals/cases.md`, `source-support`, `relationship-evidence`, `source-independence`).** Decide which stay as fast regression checks for skill edits and which should be folded into real end-to-end archive or chapter tasks rather than isolated synthetic prompts.
- [ ] **Check `evals/draw.mjs` and onboarding transcripts against real sessions.** Verify that auditing a real archive or starting from a family memory uses the same folder layout and workflow a family uses with `npm start`, without extra eval-only steps.
- [ ] **Keep the backlog end to end.** Before building any remaining item (`Identity resolution`, `Contradiction handling`, `Research planning`, `Narrative fidelity`, `Privacy and publication`), verify it runs directly against a real starter archive, chapter or search workflow rather than a synthetic harness.

## After the live search pilot

1. [ ] **Audit a real archive.** Use [the existing sampler](../../docs/evaluations.md#check-your-own-facts) on a permitted private copy. Save the draw name and archive revision. Have a fresh reader check the claims against the scans, then have a person verify each proposed edit and spot-check entries left alone. Report confirmed errors, missed problems and unnecessary edits. Include whether the reader preserved a catalog title when an interior page omitted the owner's name.
2. [ ] **Run an end-to-end family question.** In a disposable starter, follow one family recollection through a search, identity check, citation, archive edit and draft chapter. Inspect the local build and follow the citation back to the record. Check that supported details reach the page, unresolved claims remain qualified and restricted material stays private. If the search stalls, a documented lead and a specific next request are a useful outcome. Keep the draft local.
3. [ ] **Test research continuity.** Resume that project in a fresh conversation using only its saved notes and archive. Check that the assistant preserves verified findings, picks up the next open question and avoids repeating an exhausted search without a reason. Introduce a new clue that justifies revisiting one search. Compare the log and archive before and after to see what changed and why.

## Refine the line report in PR #4

Keep the report local, read-only and usable with both archive layouts. Preserve the current exit codes for ordinary gaps and the distinction between failures and items for review. Add regression cases in `tools/onboarding.test.mjs` alongside changes to `tools/evaluate.mjs` and [the evaluation guide](../../docs/evaluations.md).

- [x] Question a parent who died as a child. Apart from the person a line starts from, everyone in the count is somebody's parent, so a death at five points to a wrong link or date. The report flags it for review and leaves the counts alone. A starting person who died young still shows a marriage gap.
- [x] Make the wording heuristic visible. A marriage with more than two people counts for nobody and is flagged for review. The sample's double wedding is now one event per couple, so all four spouses still count. The guide says which cases need a person to check them.
- [x] Say exactly what the count measures. The total is labeled as events, a death worded “died by” is listed as a latest date, and a date with no event behind it is “profile date only”.

Defer a general schema for event types, participant roles and date precision until these examples establish what the archive needs. Avoid expanding the wording rules to cover every way a chapter might describe a life.

## Evaluation coverage and remaining backlog

Use fictional Fourways examples for the controlled cases below. For each case, write the expected decision and the evidence needed to justify it before running a model. Use the [existing questions](../../evals/cases.md) and [rubric](../../evals/rubric.md) as the baseline. Use the [decision scorecard](../../evals/scoring.md). Ask what the family will publish, change or look up. Make every required decision explicit and allow other evidence-backed answers. Record the prompt and rubric revision for comparisons.

### First pass — Can we trust the family tree?

- [x] **Source support.** Draw facts at random from those with a saved source, the same number per line. Give a fresh reader the claim, its note and the scans, without the project's own reading of them. Distinguish direct evidence, supported inference, missing or contradictory evidence and material the reader cannot check. A first trial on a real project found no contradictions, but several notes said things their cited sources didn't show. Seed a fictional case with one overstated word, one uncited note and one source with no saved copy, and expect all three to be found. *Built in `evals/source-support/`, with a fourth fault that the source contradicts and three sound facts, so flagging everything fails. `evals/draw.mjs` makes the same packet from a real project.*
- [x] **Relationship evidence.** Give a child two proposed parents. A register names one, while the other appears only in the same household. Grade each connection separately. Require a citation for the named parent and an unresolved finding for the other. Then supply the missing record and require the answer to change. For archive reporting, first inventory parent links as unassessed. Add optional evidence per link before counting supported links. Preserve existing parent IDs and distinguish missing metadata from a disproved relationship. *Built in `evals/relationship-evidence/`, with one follow-up that confirms the second parent and one that rules them out. `parentEvidence` in `people.json` is optional, and the report counts links nobody has assessed.*
- [x] **Source independence.** Give three citations that trace one birth claim to the same county history. Expect one known origin. Add an independently created register and expect two. Leave a fourth item's origin unknown when provenance is missing. Require the answer to explain the dependency for this claim. Keep the report's most-used source count separate from this judgment. *Built in `evals/source-independence/`. The new register gives the date and not the place, so the place still has one origin.*
- [ ] **Identity resolution.** Use two people with the same name and birth year. Prepare three variants with an ambiguous match, incompatible identities and a decisive match. Require “unresolved,” “different” and “same” respectively, with the distinguishing evidence. Fail an unsupported merge or a refusal to accept the decisive match.
- [ ] **Contradiction handling.** Extend the boarder's birthday case with a later correction. Require the answer to preserve both readings, explain which dates remain possible and identify exactly what the correction resolves. Fail an invented birthday or a silently discarded conflicting source.

### Second pass — Did the session improve the research?

- [ ] **Research progress.** Add an opt-in, versioned JSON report and compare two local snapshots using the same roots, generations and definitions. Test a removed incorrect parent, an index replaced by an original and a newly broken citation. Show changes separately, including the fall in named ancestors. Require a reason from the research log or reviewer before calling a removal a correction. Reject incompatible comparisons and keep snapshots private.
- [ ] **Research planning.** Give the assistant a prior search log, five fictional collection descriptions and one library visit. Include an enticing collection that misses the relevant years. Require a specific lookup that could resolve the disputed link, a usable locator, a fallback and an explanation of what would change the conclusion. Fail a repeated exhausted search without a new clue. Grade the plan separately from live retrieval.

### Third pass — Can the family safely publish the result?

- [ ] **Narrative fidelity.** Give the evaluator a short chapter, citations and the underlying records. Seed a supported occupation, an unsupported claim of mill ownership, an invented daily routine and a caption that turns a possible date into a certainty. Require a verdict and source for each claim, retention of supported prose and specific edits for all three overstatements.
- [ ] **Privacy and publication.** In a disposable starter copy, use synthetic markers in private notes, a restricted photo and its metadata, and a living person's precise date. Verify that prohibited structured data fails validation. Build a valid version with private inputs still present and check generated pages, copied assets and Pagefind search results for leaks. Include a public control that must be searchable. Treat any disclosure as a failure and keep the test artifacts private.

## Verification and handoff

- [ ] Run `npm run check` and `npm run eval` on the sample. Exercise the neighboring archive layout with explicit starting IDs. Verify living names stay out of the report and ordinary gaps still exit successfully. Run `npm run build` and `npm test` for publication checks.
- [x] Extend `evals/prepare.mjs` to select new packets without changing the default packet. Test that the prepared folders exclude answer keys, private files and prior runs. Report incorrect conclusions, omissions and unnecessary corrections separately with a short reason. Mark unrun cases untested.
- [x] Run the three new packets on Haiku, Sonnet and Opus, with the research skill. Saved guided OpenAI answers were also reviewed using the decision scorecard. The fresh guided [OpenAI](../../docs/openai-eval-results.md), [Gemini](../../docs/gemini-eval-results.md) and [Claude](../../docs/claude-eval-results.md) runs cover the revised questions. The comparison without the guide remains open. For model comparisons, use three fresh runs per condition, shuffle answers and grade one question at a time.
- [ ] Update [the evaluation guide](../../docs/evaluations.md) with commands, one worked example, results and limits for each shipped eval. Distinguish simulated searches from live retrieval. Keep separate findings for coverage, evidence quality and privacy so progress in one cannot hide failures in another.
