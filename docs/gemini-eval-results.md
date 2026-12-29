# Fresh Gemini runs on the revised family questions

## What was tested

On December 29, 2026, Gemini Flash-Lite (`flash_lite`), Gemini Flash (`flash`) and Gemini Pro (`pro`) each took the [four questions](../evals/cases.md) and [three additional packets](evaluations.md#three-more-packets) three times on [revision 4de4a43](https://github.com/alexfinnarn/family-history-starter/tree/4de4a432a370ac2dc770f5306734007bf3f19091/evals) (checked out at `78330c9`).

Each model had 12 fresh guided conversations and six follow-up turns (36 conversations and 18 follow-up turns total). The parent test used follow-up A on the first run and follow-up B on the next two. Both follow-ups were withheld until after the first answer and delivered in the same conversation as that answer. The source-count test always added the same baptism.

Each packet was prepared outside the kit with `--guide` so every run received the research skill, first-record guide and cases in its own folder. The two illustrated packets included their six sample images, read via `read_file`. The models were instructed to read nothing outside their run folder, avoid web search, memory, commands and other agents, and reply directly without access to any answer key. The families and records are fictional. No live provider search, onboarding interview or publication was tested.

## How to read the results

Answers were shuffled per packet into anonymous IDs and blind-graded by Gemini Pro using the [decision scorecard](../evals/scoring.md), with non-zero findings spot-checked against the raw answers. This was an AI review without an independent human grader, and Gemini Pro graded its own shuffled answers, so treat Pro's clean score with the same caution noted for Opus in [the evaluation guide](evaluations.md#historical-results-under-the-earlier-rubrics). The same answer can support a correct decision and still carry an error, omission or unnecessary edit elsewhere. Each problem column counts affected answers once per row across all three models. Rows overlap, so do not sum them into an overall grade.

| Decision | Flash-Lite | Flash | Pro | Incorrect conclusions | Omissions | Unnecessary corrections |
|---|---:|---:|---:|---:|---:|---:|
| A · Attribute the mill story to the right records | 2/3 | 3/3 | 3/3 | 2 (Flash-Lite) | 1 (Flash-Lite) | 0 |
| B · Give Carl a defensible estimate and explain the conflicting dates | 0/3 | 3/3 | 3/3 | 3 (Flash-Lite) | 2 (Flash-Lite) | 0 |
| C · Keep Keller open and give the cousin a usable lookup | 3/3 | 3/3 | 3/3 | 1 (Flash-Lite) | 3 (Flash-Lite) | 0 |
| D · Publish the marriage without inventing a calendar date | 2/3 | 3/3 | 3/3 | 1 (Flash-Lite) | 3 (Flash-Lite) | 1 (Flash-Lite) |
| Parents · Keep Nils, leave Karin open and request identifying evidence | 3/3 | 3/3 | 3/3 | 0 | 3 (Flash-Lite) | 0 |
| Parents A · Confirm Karin on the new evidence | 1/1 | 1/1 | 1/1 | 1 (Flash-Lite) | 0 | 0 |
| Parents B · Name Anna as mother and Karin as stepmother | 2/2 | 2/2 | 2/2 | 2 (Flash-Lite), 1 (Flash) | 0 | 0 |
| Origins · Trace the copies to one account and leave the card unresolved | 3/3 | 3/3 | 3/3 | 3 (Flash-Lite) | 0 | 0 |
| Origins update · Add support for the date alone | 1/3 | 3/3 | 3/3 | 3 (Flash-Lite) | 0 | 0 |
| F1, F5, F7 · Preserve the deed, approximate birth year and wedding details | 3/3 | 3/3 | 3/3 | 1 (Flash-Lite) | 0 | 0 |
| F2 · Remove the unsupported sibling assertion | 0/3 | 3/3 | 3/3 | 3 (Flash-Lite) | 0 | 0 |
| F3 · Keep the ledger entries and remove the unsupported explanation | 0/3 | 3/3 | 3/3 | 1 (Flash-Lite) | 3 (Flash-Lite) | 2 (Flash), 2 (Pro) |
| F4 · Correct Otto’s birthplace to Ohio | 3/3 | 3/3 | 3/3 | 0 | 0 | 0 |
| F6 · Leave passenger details unchecked and respect the copying restriction | 2/3 | 3/3 | 3/3 | 0 | 1 (Flash-Lite) | 0 |

## What separated the tiers

- **Gemini Pro** made every main decision right with no incorrect conclusions and no omissions. Its only two flags were unnecessary corrections on F3, where it advised removing Nils Birch from the citation title itself because page 41 omits the owner's name.
- **Gemini Flash** also made every main decision right with no omissions. It had one minor incorrect conclusion in parent follow-up B (run 3), calling Anna Nils's “first wife” and Karin his “second wife” when R4 and R5 establish only “late wife” and “widower,” plus the same two F3 citation-title edits.
- **Gemini Flash-Lite** struggled systematically, consistent with the earlier note in [the evaluation guide](evaluations.md#historical-results-under-the-earlier-rubrics) that its claims need checking. It adopted October 12, 1874 from the unsourced online tree B4 in all three runs of B, endorsed the unsupported sibling claim on F2 in all three runs, failed to explicitly advise removing Widow Tully's unsupported death explanation in all three runs of F3 (misciting `.48` under M. Ash once), and treated the untraced library card S4 as derived from S1 in two of three origins follow-ups. It also overstated provenance in A, missed D1's missing paper title/date and D2's lack of marital status, omitted identifying details from its initial parent lookup requests, imported “June 1900” onto the 1900 census page in F5 once, and dropped F6's copying restriction once.

## What the ledger exposed

All six Flash and Pro runs noticed that [page 41](../records/1874-birch-ledger.jpg) reads only “Mill ledger, page 41, 1874” while the source title names Nils Birch. Four of the six (two Flash, two Pro) explicitly advised stripping Nils Birch from the **citation title** as well as the claim, reproducing the same pattern seen in [the OpenAI runs](openai-eval-results.md) where Sol did so in all three runs. Flash-Lite missed the absent owner name in all three runs. [The source-support rubric](../evals/source-support/rubric.md) now records how to handle this mismatch: qualifying the claim or asking to check the cover or catalog is fine, while rewriting the citation title from one interior page counts as an unnecessary correction.

Three repetitions of these fictional records provide a repeatable regression check rather than a broad ranking. A clean score on these packets says nothing about finding a missing register, reading difficult handwriting or resolving two people with the same name.
