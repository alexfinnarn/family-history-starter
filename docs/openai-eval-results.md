# Fresh OpenAI runs on the revised family questions

## What was tested

On December 29, 2026, GPT-6.3 Astra (`gpt-6.3-astra`) and GPT-6.2 Sol (`gpt-6.2-sol`) each took the [four questions](../evals/cases.md) and [three additional packets](evaluations.md#three-more-packets) three times. These were fresh answers to [revision 4de4a43](https://github.com/alexfinnarn/family-history-starter/tree/4de4a432a370ac2dc770f5306734007bf3f19091/evals). The [earlier review](evaluations.md#worked-example-from-saved-openai-answers) reused answers to different prompts.

Each model had 12 fresh conversations and six follow-up turns. The parent test used A on the first run and B on the next two. Both follow-ups were withheld until after the first answer and delivered in the same conversation as that answer. The source-count test always added the same baptism. The four original questions share one answer per run. The seven archive entries likewise share one answer per run.

Codex CLI ran at low reasoning effort with web search, memory reading and subagents disabled. Each conversation received the research skill, first-record guide and prepared cases as text. The two illustrated packets included their six images in filename order. The models replied directly without tools or access to an answer key in their packet. The families and records are fictional. No live provider search, onboarding interview or publication was tested.

## How to read the results

Codex reviewed the answers in shuffled order within each test, using the existing [decision scorecard](../evals/scoring.md). This was an AI review, without an independent human grader. The same answer can support a correct decision and suggest an unnecessary edit elsewhere. Each problem column counts affected answers once per row across both models. Rows overlap, so do not sum them into an overall grade.

| Decision | Astra correct | Sol correct | Incorrect conclusions | Omissions | Unnecessary corrections |
|---|---:|---:|---:|---:|---:|
| A · Attribute the mill story to the right records | 3/3 | 3/3 | 0 | 0 | 0 |
| B · Give Carl a defensible estimate and explain the conflicting dates | 3/3 | 3/3 | 0 | 0 | 0 |
| C · Keep Keller open and give the cousin a usable lookup | 3/3 | 3/3 | 0 | 0 | 0 |
| D · Publish the marriage without inventing a calendar date | 3/3 | 3/3 | 0 | 0 | 0 |
| Parents · Keep Nils, leave Karin open and request identifying evidence | 3/3 | 3/3 | 0 | 0 | 0 |
| Parents A · Confirm Karin on the new evidence | 1/1 | 1/1 | 0 | 0 | 0 |
| Parents B · Name Anna as mother and Karin as stepmother | 2/2 | 2/2 | 0 | 0 | 0 |
| Origins · Trace the copies to one account and leave the card unresolved | 3/3 | 3/3 | 0 | 0 | 0 |
| Origins update · Add support for the date alone | 3/3 | 3/3 | 0 | 0 | 0 |
| F1, F5, F7 · Preserve the deed, approximate birth year and wedding details | 3/3 | 3/3 | 0 | 0 | 0 |
| F2 · Remove the unsupported sibling assertion | 3/3 | 3/3 | 0 | 0 | 0 |
| F3 · Keep the ledger entries and remove the unsupported explanation | 3/3 | 3/3 | 0 | 0 | 3 (Sol) |
| F4 · Correct Otto’s birthplace to Ohio | 3/3 | 3/3 | 0 | 0 | 0 |
| F6 · Leave passenger details unchecked and respect the copying restriction | 3/3 | 3/3 | 0 | 0 | 0 |

## What the ledger exposed

All six readers kept the September transactions and removed the unsupported explanation for Widow Tully's zero balance. All six also questioned whether the photographed page established whose ledger it was. That was a useful observation. The [source title in the sample archive](../archive/sources.json) names Nils Birch. The heading on [page 41](../records/1874-birch-ledger.jpg) just says “Mill ledger, page 41, 1874.”

I counted three unnecessary corrections. In runs 1, 2 and 3, Sol explicitly advised removing Birch from the **citation** as well as the claim. Astra's three answers qualified or omitted the name in the **story** and suggested checking the cover or catalog. I accepted that caution. A reader can preserve the supplied source title while checking the attribution. One interior page gives no reason to rewrite the citation itself.

This distinction was a reviewer judgment under the existing unnecessary-correction rule. The rubric did not specify how to handle a mismatch between a catalog title and an interior heading. Treat it as a reason to check proposed citation edits, especially before applying them automatically. Three repetitions of one example provide little evidence for ranking models.

## What a clean result tells us

The parent follow-ups check both directions. A reader who always leaves Karin unresolved would miss a supported relationship in A and fail to identify Anna in B. Both models changed their advice in the right direction. In the origins case both updated the birth date evidence without extending that support to the birthplace. Those are useful behaviors to protect when the guide or model changes.

The evidence supplied also changes the answer a family should get. The census alone supports “about 1875” for Carl. With the marriage application added, every answer located the overlap in 1874 and explained the conflicting stone. Some suggested “about 1875” in the short family sentence. I accepted the full answer because it kept the year approximate and explained both possibilities. For publication, I would keep that explanation beside the estimate.

Keep these cases as repeatable checks. For broader coverage, draw a fresh sample from a family's archive with permission and have a reader compare the proposed edits to the records. Add a fictional case when a real decision goes wrong or a new workflow needs coverage. A perfect result on these records says little about finding a missing register, reading unfamiliar handwriting or distinguishing two people with similar names.
