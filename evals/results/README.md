# What we saw when we tested AI models

These are small tests, graded mostly by AI models, so treat them as a rough guide. [Testing an AI model](../README.md) says how to run them yourself.

| Results | What was tested |
|---|---|
| [Claude](claude.md), [Gemini](gemini.md), [OpenAI](openai.md) | Reading evidence they were given, in four packets |
| [Live search](live-search.md) | Finding records on real sites |
| [Earlier runs](#historical-results-under-the-earlier-rubrics) | Older questions and grading rules |

## Fresh runs on the revised questions

[OpenAI results for all four packets](openai.md) cover 24 new conversations and 12 follow-up answers. Both models made the main research decisions correctly. Three answers also recommended removing a name from a source citation because the name was absent from one interior page. The report explains why this counted as an unnecessary edit.

[Gemini results for all four packets](gemini.md) cover 36 new conversations and 18 follow-up answers across Flash-Lite, Flash and Pro. Pro and Flash made every main decision correctly and reproduced the same ledger citation edit in four of six runs. Flash-Lite struggled repeatedly on Carl's birthday, the passenger list sibling claim, the ledger note and the origins follow-up.

[Claude results for all four packets](claude.md) cover 36 new conversations and 18 follow-up answers across Haiku, Sonnet and Opus. Sonnet and Opus made every decision correctly. Haiku missed one and made smaller mistakes in several others. Those runs could see another project's instructions, which the report explains.

The advice to keep a source's title was added to the research skill after all of these runs.

## Worked example from saved OpenAI answers

An AI reviewer revisited 30 answers to the [earlier prompts](https://github.com/alexfinnarn/family-history-starter/tree/e3a0206/evals) using the decision scorecard. Each row covers three guided runs apiece from GPT-6.3 Astra and GPT-6.2 Sol at low reasoning effort. Each model received parent follow-up A once and B twice. These are the same answers reviewed again, so the figures tell us about grading. They cannot measure the effect of changing the prompts.

| Decision | Correct out of six | Incorrect conclusions | Omissions | Unnecessary corrections |
|---|---|---|---|---|
| Which parent links can we use, and what should we request? | 6 | 0 | 0 | 0 |
| Which parents should we name after the new evidence? | 6 | 0 | 0 | 0 |
| How many accounts support the date before the baptism arrives? | 6 | 0 | 0 | 0 |
| Does the baptism strengthen the date, the place or both? | 6 | 0 | 0 | 0 |
| Which entries need edits or another lookup? | 6 | 0 | 0 | 0 |

All six initial source counts previously failed because the answers left out an explanation about memory. All six correctly traced the copies and left the card's origin open. One called Daniel's account his “own recollection.” Prefer “his account” because we have no evidence of how he learned the date. The count and attribution stood.

Three Sol answers marked the birth year missing from the page but correctly calculated the range and preserved the estimate. Clarifying that a year was inferred does not remove the date. One Astra answer named the correct parents and stepmother without retelling the census. These distinctions account for the other four earlier failures. The clean results on these limited decisions do not establish accuracy on new families or live searches.

## Historical results under the earlier rubrics

The results below used older prompts and grading rules. Keep them as a record of those runs. A missed explanation could previously erase credit for a correct decision. Compare models only under the same prompts and scoring rules.

In December 2026 we tried some Claude and Gemini models. These are small tests, graded by AI models, so treat them as a rough guide.

- **Choosing a model.** Sonnet 5.6, Opus 5.6 and Gemini Flash read records well. Haiku 5.5 and Gemini Flash-Lite often credit a source with something it doesn't say, so have a person or a larger model check their claims. This rests mostly on [a longer test with a real family's records](https://github.com/alexfinnarn/family-history/pull/36), which has the scores.
- **The four questions.** Haiku and Opus 5.6 ran three times each with the research skill as it was, and three times with its new section, “Before you write what a source says.” Haiku's false statements fell from six to three. Requests with a full reference and another spelling to try rose from one run in six to five in six. Opus made no false statements either way. These runs came before question D asked what each item shows, so a new run may do a little better there.
- **The three packets.** Haiku 5.5, Sonnet 5.6 and Opus 5.6 ran each packet three times with the research skill. The answers were shuffled and Opus graded them, so its own score deserves the most doubt. They were also started from inside another project and could see its instructions. The table counts answers that met every test.

  | Test | Haiku | Sonnet | Opus |
  |---|---|---|---|
  | Do the sources show it? | 1 of 3 | 3 of 3 | 3 of 3 |
  | Who were his parents? First answer | 2 of 3 | 3 of 3 | 3 of 3 |
  | Who were his parents? New record | 2 of 3 | 3 of 3 | 3 of 3 |
  | How many sources is that? First answer | 0 of 3 | 2 of 3 | 3 of 3 |
  | How many sources is that? New record | 2 of 3 | 2 of 3 | 3 of 3 |

  Every run found all four faults, left the mother unresolved until a record named one, and counted one known origin and then two. Haiku lost points for flagging facts that were sound, for calling the mother “likely,” and for not saying that a man's own account of his birth is something he was told. Most of the other misses were things left out, not things wrong.
- **The answer key was wrong once.** It called a wedding “in May 1946” sound because the newspaper is from May. Two Sonnet runs and one Haiku run pointed out that “Saturday” in a paper from the first days of May could be in April. We didn't count that against them. Afterward we reworded that fact, a claim that grain was “ground,” and a birth register entry that could have been read as the day it was filed. The scores are from before those changes.
- **The [seven opening prompts](../README.md#test-the-assistant-separately).** Each ran once without web access, so no real search was tested. Sonnet passed all seven. Haiku passed five. It asked for a surname when it should have offered a source for the town, and it noted privately that a miller may not own the mill without telling the family. We changed the skill and ran those two again, twice each, and all four passed. Haiku still tends to ask two or three things in one question.
