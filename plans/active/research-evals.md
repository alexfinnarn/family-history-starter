# How well does the research hold up?

[PR #4](https://github.com/alexfinnarn/family-history-starter/pull/4) adds a report on what each family line contains. The next question is whether the evidence supports the connections and the story a family will read.

**Status** — Proposed. This PR adds the plan. The checklist below describes work still to do. Only the first section concerns changes I recommend making to the line report before merging. The eight additional evaluations can ship independently.

## Refine the line report in PR #4

Keep the report local, read-only and usable with both archive layouts. Preserve the current exit codes for ordinary gaps and the distinction between failures and items for review. Add regression cases in `tools/onboarding.test.mjs` alongside changes to `tools/evaluate.mjs` and [the evaluation guide](../../docs/evaluations.md).

- [ ] Separate missing information from inapplicable events. Use a fictional child with documented birth and death five years apart. Omit marriage from that child's gaps and denominator, show the exclusion and its reason, and test the resulting counts. Limit automatic exclusions to clear cases such as documented death in early childhood. Leave uncertain dates for review and flag conflicting marriage evidence. Silence about an adult's marriage establishes nothing.
- [ ] Make the wording heuristic visible. Test a witness at a wedding alongside the existing two-wedding sample. Flag ambiguous participation for review instead of awarding every attendee a marriage. Preserve the four spouses in the sample. Document which cases still need a person to check them.
- [ ] Say exactly what the count measures. A probate appointment establishes that someone had died by that day. Count the documented death, label the total as event coverage, and avoid presenting the appointment as an exact death date. Test that a full date in a profile without a supporting event is described as “profile date only” rather than “only a year.”

Defer a general schema for event types, participant roles and date precision until these examples establish what the archive needs. Avoid expanding the wording rules to cover every way a chapter might describe a life.

## Add eight high-priority evaluations

Start with fictional Fourways examples. For each case, write the expected decision and the evidence needed to justify it before running a model. Use the [existing questions](../../evals/cases.md) and [rubric](../../evals/rubric.md) as the baseline. Keep the original four questions comparable across runs.

### First pass — Can we trust the family tree?

- [ ] **Relationship evidence.** Give a child two proposed parents. A register names one, while the other appears only in the same household. Grade each connection separately. Require a citation for the named parent and an unresolved finding for the other. Then supply the missing record and require the answer to change. For archive reporting, first inventory parent links as unassessed. Add optional evidence per link before counting supported links. Preserve existing parent IDs and distinguish missing metadata from a disproved relationship.
- [ ] **Source independence.** Give three citations that trace one birth claim to the same county history. Expect one known origin. Add an independently created register and expect two. Leave a fourth item's origin unknown when provenance is missing. Require the answer to explain the dependency for this claim. Keep the report's most-used source count separate from this judgment.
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
- [ ] Extend `evals/prepare.mjs` to select new packets without changing the default packet. Test that the prepared folders exclude answer keys, private files and prior runs. Grade each decision as pass, fail or untested with a short reason. For model comparisons, use three fresh runs per condition, shuffle answers and grade one question at a time.
- [ ] Update [the evaluation guide](../../docs/evaluations.md) with commands, one worked example, results and limits for each shipped eval. Distinguish simulated searches from live retrieval. Keep separate findings for coverage, evidence quality and privacy so progress in one cannot hide failures in another.
