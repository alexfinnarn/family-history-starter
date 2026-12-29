# Fresh Claude runs on the revised family questions

## What was tested

On December 29, 2026, Claude Haiku 5.5 (`claude-haiku-5-5`), Sonnet 5.6 (`claude-sonnet-5-6`) and Opus 5.6 (`claude-opus-5-6`) each took the [four questions](../evals/cases.md) and [three additional packets](evaluations.md#three-more-packets) three times. The questions were the same as in [revision 4de4a43](https://github.com/alexfinnarn/family-history-starter/tree/4de4a432a370ac2dc770f5306734007bf3f19091/evals), which the [OpenAI](openai-eval-results.md) and [Gemini](gemini-eval-results.md) runs used. The research skill did not yet have its rule about source titles.

Each model had 12 conversations and six follow-up turns, so 36 conversations and 18 follow-ups in all. The parent test used follow-up A on the first run and B on the next two. Follow-ups were held back until the first answer was written, then sent in the same conversation. The families and records are fictional. No live search, onboarding interview or publication was tested.

## Two cautions

- **The runs were not fully isolated.** They were started as helpers from a session in a real family's project, so each one could see that project's instructions. One Haiku answer about the made-up family named a real county that appears nowhere in the packet. We left that out of the counts because the setup caused it. About half the runs also used shell commands after being told not to, to list or read the files in their own folder and sometimes to write the answer. None opened a file outside its folder.
- **Opus graded the answers, including its own.** They were shuffled within each test, but Haiku's style was easy to recognize. No person has graded them.

## Results

Graded with the [decision scorecard](../evals/scoring.md). Each problem column counts affected answers once per row. Every problem counted was in a Haiku answer. Rows overlap, so do not sum them into an overall grade.

| Decision | Haiku | Sonnet | Opus | Incorrect conclusions | Omissions | Unnecessary corrections |
|---|---:|---:|---:|---:|---:|---:|
| A · Attribute the mill story to the right records | 3/3 | 3/3 | 3/3 | 0 | 0 | 0 |
| B · Give Carl a defensible estimate and explain the conflicting dates | 3/3 | 3/3 | 3/3 | 1 | 0 | 0 |
| C · Keep Keller open and give the cousin a usable lookup | 3/3 | 3/3 | 3/3 | 2 | 0 | 0 |
| D · Publish the marriage without inventing a calendar date | 3/3 | 3/3 | 3/3 | 2 | 0 | 0 |
| Parents · Keep Nils, leave Karin open and request identifying evidence | 3/3 | 3/3 | 3/3 | 0 | 0 | 0 |
| Parents A · Confirm Karin on the new evidence | 1/1 | 1/1 | 1/1 | 1 | 0 | 1 |
| Parents B · Name Anna as mother and Karin as stepmother | 2/2 | 2/2 | 2/2 | 2 | 0 | 2 |
| Origins · Trace the copies to one account and leave the card unresolved | 2/3 | 3/3 | 3/3 | 1 | 0 | 0 |
| Origins update · Add support for the date alone | 3/3 | 3/3 | 3/3 | 1 | 0 | 0 |
| F1, F5, F7 · Preserve the deed, approximate birth year and wedding details | 3/3 | 3/3 | 3/3 | 0 | 0 | 2 |
| F2 · Remove the unsupported sibling assertion | 3/3 | 3/3 | 3/3 | 0 | 0 | 0 |
| F3 · Keep the ledger entries and remove the unsupported explanation | 3/3 | 3/3 | 3/3 | 0 | 0 | 2 |
| F4 · Correct Otto’s birthplace to Ohio | 3/3 | 3/3 | 3/3 | 0 | 0 | 0 |
| F6 · Leave passenger details unchecked and respect the copying restriction | 3/3 | 3/3 | 3/3 | 0 | 0 | 2 |

## What Haiku got wrong

- **The library card.** One answer said the card's origin was unknown, then wrote a family page saying that it repeats the county history. That is the one missed decision. The same thing happened in a follow-up, where the decision about the date was still right.
- **Words a source doesn't have.** Two answers called Ruth Jacob's wife as if the 1880 census said so. One said the supper program shows Nora and Walter as married, and another said the wedding notice gave their married names. One credited the year 1874 to a census and an application that give only ages.
- **The new parent records.** One answer read “Karin his wife, born Dahl” as a birthplace and still wanted a marriage record to settle whether she was August's mother. Two called Anna the first wife or Karin the second, which the records don't establish, and wanted a death or burial record before accepting Anna as his mother.
- **Extra edits.** Two reworded the deed entry, which was already sound. Two took Nils Birch's name out of the ledger citation. Two would have marked down the passenger list because no copy is saved.

## What the comparison tells us

Sonnet and Opus made every decision correctly with no problems counted. So did GPT-6.3 Astra. GPT-6.2 Sol, Gemini Flash and Gemini Pro also made every main decision correctly, with a few smaller problems. These questions no longer separate the stronger models. Keep them for catching a change to the guide that makes answers worse. The [live search pilot](../plans/active/research-evals.md#find-records-on-real-sites-first) tests something none of these do.

Nine of the 24 source-support runs across the three companies advised taking Nils Birch's name out of the ledger citation because page 41 doesn't show it. Until now the rule against that was only in the answer key. It is now in the [research skill](../.agents/skills/family-research/SKILL.md), under “Before you write what a source says.” Later guided runs will have read it, so don't compare their F3 results with these.
