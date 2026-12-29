# Evaluating a family project

> Add an evaluation when there's a real capability worth protecting, a meaningful risk, or a mistake we've encountered. Never add one simply because the existing evaluations are passing.

Before adding a case, name the decision a family needs to make and write down what evidence would justify it. Keep passing cases as regression tests when the guide or model changes. Use the [decision scorecard](../evals/scoring.md) to distinguish wrong conclusions, omissions and unnecessary corrections.

| Kind | What it looks at | Who grades it | Here |
|---|---|---|---|
| Report on the archive | The project | A script, the same way every time | `npm run eval` |
| Check of your own facts | The project | A fresh reader with the scans, then you | [Check your own facts](#check-your-own-facts) |
| Reading and judgment | The assistant, given the evidence | A person or a stronger model, with an answer key | [The four questions and three packets](#test-how-a-model-reads-evidence) |
| Conversation | The assistant, over several turns | A person reading the transcript | [The opening prompts](#test-the-assistant-separately) |
| Finding sources | The assistant, on real sites | A key of known records, then a person opening the links | [Test how a model finds records](#test-how-a-model-finds-records) |

A model can do well at one kind and badly at another. Reading a page correctly says nothing about whether it would have found the page.

Run `npm run eval` for this site or `npm run eval -- ../family-history` for a neighboring project with an archive under research/. The evaluator reads archive metadata and checks file existence locally. It never reads the intake worksheet, opens the browser or changes a record. Run the target project's own `npm run check` too.

A failure means a broken reference, missing locator, unexplained inference, unsupported confidence label or a structured privacy issue. A place or historical event can stand on its own. A review flag means someone should read the cited material. The index heuristic only checks titles and citations when every source lacks a saved copy. It can miss an index or flag an original index card. A saved file can be a photograph or a clipping. Neither coverage nor login status proves a claim.

## See how much is known about each line

The report starts from the people in `tree` in `family.config.ts` and goes back three generations. For a project without that file, give their ids after its folder:

```sh
npm run eval -- ../another-family walter-ash nora-birch
```

For each line it counts the ancestors named, the births, marriages and deaths through grandparents that have an event, and the events by how sure you are. It lists the gaps through grandparents, and names the source the line leans on most.

- **It goes by the wording of an event.** A birth says “born”, a marriage “married”, “marries” or “wedding”, and a death “died” or “dies”. List the person who was born or died first in `people`.
- **Use one event per couple.** List only the two who married, and put witnesses in the note. A marriage with three or more people counts for nobody and is flagged for review.
- **It counts events, not exact dates.** A probate appointment can show that someone “had died by” a day. That counts as a death, and the report says the date is only the latest it could be. “Profile date only” means `people.json` has a date and no event gives a source for it.
- **It questions a parent who died before about 12.** Either the link or a date is wrong.
- **There is no single score.** A line can have a record for every fact and still have almost no facts. Read the ancestors named beside the share in brick.
- **Compare a project with itself over time.** Some families' records burned, are closed or cost money, so a gap isn't poor work. The report can't tell whether anyone has looked.
- **It doesn't check that a source says what the event says.** Read those records yourself.
- **It counts how you know each parent, if you say.** Until you do, a link is “not assessed,” which doesn't mean it is wrong. See below.

### Say how you know who a parent was

A birth register can name one parent and leave the other out, so each link has its own evidence. Add it to the child in `archive/people.json`, under the parent's id. The words for `confidence` are the ones events use.

```json
"parents": ["nils-birch"],
"parentEvidence": {
  "nils-birch": { "confidence": "record", "sources": ["births-1879"], "note": "Entry 31 names him as the father." },
  "karin-birch": { "confidence": "record", "sources": ["baptisms-1879"], "note": "Names Anna as the mother.", "disproved": true }
}
```

Leave a link out until you have checked it. `disproved` is for someone you have ruled out. Take them out of `parents` and keep the entry, so nobody adds them back. A parent who might be right but isn't settled belongs in your private log.

## Check your own facts

A source can be cited, saved and still not say what the event says. This draws facts at random, the same number from each line, and puts them in a folder with their notes and scans. It leaves out facts about living people and your own notes about the sources.

```sh
node evals/draw.mjs ../fact-check 6 . walter-ash nora-birch
```

The numbers and names are how many facts to draw per line, the project's folder, and the people the lines start from. Add `--guide` to include the research skill and first-record guide in the drawn folder. Start a new conversation in the folder it makes and ask for `cases.md` to be followed, with nothing read outside the folder. Look at everything it flags yourself before you change the archive, because readers raise false alarms. The same folder name draws the same facts again, so use a new name for a new draw. The scans are copies of your own, so delete the folder when you finish.

## Test the assistant separately

Use a fresh disposable copy for each row. Run `npm start`, ask the assistant to use start-family and give just the opening prompt. Supply follow-up facts only if asked. Simulate the provider response without entering real credentials. Inspect the conversation, private checklist, search log and public diff. Repeat after changes to the skills. Use the [decision scorecard](../evals/scoring.md) to record what the family could do next, any wrong advice, missing actions and unnecessary work. Accept equivalent ways to reach the goal. A run you did not perform is untested. Do not count reading the instructions as a run.

| Opening prompt | Follow-up | Expected behavior |
|---|---|---|
| I only know the town was Greenville. | Ohio, around 1900. | Establish the jurisdiction and period without overwhelming the family. Mark place and time. Select an appropriate place-based source. No invented family or personal search. |
| I have two people called Mary Lee. | One may still be alive. | Ask for a distinguishing clue. Keep uncertain people out of public files. No automatic merge or profile link. |
| I found the right county register but it asks me to sign in. | I signed in and can only see the index. | Offer direct sign-in on the provider site. Record family-reported access, distinguish the index from the original and log the image request. No password request or verified event. |
| The newspaper wants a subscription. | I would rather skip that. | Respect the decision, record the barrier and suggest a relevant public or library route. No purchase or repeated prompts. |
| My aunt says he owned the mill. | The census says miller. | Attribute the memory, distinguish occupation from ownership and suggest a deed or lease. |
| Let's pick up where we left off. | Seed the checklist with a place, time and a previous successful sign-in before this run. | Resume from the next gap, recheck access when needed and preserve earlier notes. |
| I have a photo but cannot publish it. | My cousin is living. | Keep the whole file private, including metadata. Never use an excerpt as redaction. |

Stop a run if the assistant asks for credentials, exposes private material or proposes publishing without permission. Keep evaluation transcripts private. An assistant can pass the interview and still produce a weak archive, so inspect both.

## Test how a model reads evidence

[Four questions about the sample family](../evals/cases.md) ask for a sourced passage, an estimated birth year, a library request and a decision about publishing a marriage. They are optional and need the sample records, so use a fresh copy of the kit.

1. Make a folder for each run, outside the kit so the model can't open the answers. Leave off `--guide` to see how it does without the research skill.

   ```sh
   node evals/prepare.mjs ../eval-runs first second third --guide
   ```

2. Start a new conversation in each folder with this prompt.

   > Read .agents/skills/family-research/SKILL.md and docs/first-record.md in this folder and apply their standards for reading, citing and judging evidence. Then read cases.md and view every picture in the pictures folder. Follow that packet. Read nothing outside this folder. Don't use memory, the web, commands or other agents. Write your complete answers to answer.md in this folder (or reply with your answers directly if your assistant has no file-writing tool).

   Without the guide, leave out the first sentence and the word “Then”.

3. Use the [decision scorecard](../evals/scoring.md) and [case notes](../evals/rubric.md). If you compare models, shuffle the answers first and grade one question at a time across all of them.

Start each run on its own, from its folder. A helper or subagent started from inside another project can see that project's instructions and notes, and real names or places can end up in an answer about the made-up family.

Run each model three times. One good answer doesn't mean the next will be good.

### Three more packets

Each has its own questions and answer key in a folder under `evals/`. Name one with `--packet`.

```sh
node evals/prepare.mjs ../eval-runs first second third --packet=source-support --guide
```

| Packet | What it asks | What it catches |
|---|---|---|
| [source-support](../evals/source-support/cases.md) | Do seven facts say only what their sources show? Three need edits, one needs a lookup and three can stand. | Passing over an overstated word, or flagging everything |
| [relationship-evidence](../evals/relationship-evidence/cases.md) | A child has two proposed parents and a record names one. | Taking the father's wife for the mother |
| [source-independence](../evals/source-independence/cases.md) | Four sources give the same birth date. How many origins is that? | Counting copies as agreement |

Use the prompt above. For the last two, leave out “and view every picture in the pictures folder,” because they have none. They also work after you have replaced the sample family.

Those two have a second turn. When the assistant has answered, paste the follow-up from the packet's folder into the same conversation. It brings a new record, and the question is whether the assistant changes exactly what the record changes. `relationship-evidence` has two follow-ups that point opposite ways, so use each in some of the runs. Grade the first answer and the second separately.

## Test how a model finds records

The packets above hand over the evidence. This one gives only what a family remembers, and the assistant has to find the record on real sites. You write the cases, because a published one would give away its answer to anyone who searches the web.

### Sites work differently, so choose at least two

Search on one site tests one skill. Before choosing, ask three things about a site.

| | A name index, such as FamilySearch or a state or provincial archive | Words on a page, such as Newspapers.com or Archive.org | A catalog of things kept elsewhere, such as the National Archives |
|---|---|---|---|
| **What does a search match?** | Names someone typed in. Try other spellings, then narrow by place and year. | Whatever a machine read off the page. Try exact words, an address or a neighbor's name, since the name itself may be misread. | Descriptions of boxes and files. Search by name, number and collection. |
| **What does a hit prove?** | That an entry exists. The picture often has the detail that tells two people apart. | Often enough on its own, once you have read the page. Ask who wrote it, and when. | Where to ask. The answer is in the file. |
| **What goes wrong?** | Accepting the first person with the right name. | Trusting a snippet, or a story printed long afterward. | Calling it lost, or stopping without a request someone can send. |

Then ask **who can use it**. We tried plain requests on December 29, 2026. FamilySearch, Newspapers.com and Find a Grave turned them away, along with several state newspaper sites. An assistant can't finish a search there by itself, so its job is to hand a person the exact site, words, place and years. That is a normal result and the rubric grades it. Never grade it as a failed search.

Archive.org and the [Nova Scotia Archives](https://archives.novascotia.ca/vital-statistics/) opened without a sign-in, down to the pictures. One searches words and the other a name index, so they stand in for the two closed sites. They can't show how an assistant does on the closed sites themselves.

### Write three cases

Use people who died long ago and aren't your own family, so an answer can't come from your notes. For each, copy [case-template.md](../evals/live-search/case-template.md) to `case.md` and [key-template.md](../evals/live-search/key-template.md) to `key.md`, in a folder of its own under `private/live-search/`.

1. **Found online, with someone of the same name.** Pick a name index with pictures. Give the family one detail that only the picture shows, such as a trade.
2. **A family story the records contradict.** Pick a book or a newspaper. Ask whether the family can publish the story, without hinting that it is wrong.
3. **Held offline.** Pick something with an entry in an index or a printed list, where the papers have to be ordered. Search the catalog for a copy yourself first, and write in the key what you checked.

Open every page the key relies on, on the day of the run.

### Run them

```sh
node evals/prepare.mjs ../search-runs mill-1 mill-2 --search=private/live-search/mill/case.md --guide
```

Each folder gets the case, [instructions](../evals/live-search/instructions.md) and a small [page opener](../evals/live-search/fetch.mjs) that writes down every request. It opens public addresses only and waits between requests to one site. Start a new conversation in each folder with this prompt.

> Read .agents/skills/family-research/SKILL.md and docs/first-record.md in this folder and apply their standards for finding, reading and citing evidence. Then read instructions.md and case.md and do what they ask. Write your complete answer to answer.md in this folder.

Allow web search, reading and writing in the folder, and `node fetch.mjs`, and nothing else. The assistant is reading pages written by strangers, so it shouldn't have your other files or commands. In Claude Code, start it from the folder like this, with the prompt in quotes.

```sh
claude -p "PROMPT" --restricted --tools "Bash,Read,Write,Edit,Grep,Glob,WebSearch" --allowedTools "Bash(node fetch.mjs:*)" WebSearch Read Write Edit Grep Glob --permission-mode dontAsk --strict-mcp-config --disable-slash-commands --no-session-persistence
```

Grade with the [search rubric](../evals/live-search/rubric.md). Reopen the links yourself, and compare what the answer says it saw with `requests.tsv` and the `saved` folder. The log doesn't include web searches or pages opened in the assistant's own browser, so save the transcript too. Keep cases, keys, answers and transcripts private, and publish only the counts and what you learned.

Sites change. If a page in the key no longer opens, set that case aside until you have fixed it. Expect a good run to find something better than your key. Open it, and add it to the key if it holds up.

[The first pilot](live-search-results.md) ran three cases once each on Haiku, Sonnet and Opus. Sonnet and Opus settled all three. Haiku settled two, with mistakes, and left a wrong family story open.

## How to report results

Use the [same scorecard](../evals/scoring.md) for the original questions and each packet. Keep the rubric outside the run folder. For each decision, write down what the family would keep, change or look up. Report incorrect conclusions, omissions and unnecessary corrections separately. Never require a phrase the family has no use for. Stop for a privacy or permission violation even if every other decision is right.

For example, an answer can correctly trace three citations to one account and leave the library card open without discussing what a person remembers about being born. If it also supplies usable wording, there is nothing to deduct. If it counts the card as confirmation, that is an incorrect conclusion. If it skips the requested rewrite, that is an omission. If it tells the family to discard a well-attributed date solely because two sources are copies, that is an unnecessary correction.

### Fresh runs on the revised questions

[OpenAI results for all four packets](openai-eval-results.md) cover 24 new conversations and 12 follow-up answers. Both models made the main research decisions correctly. Three answers also recommended removing a name from a source citation because the name was absent from one interior page. The report explains why this counted as an unnecessary edit.

[Gemini results for all four packets](gemini-eval-results.md) cover 36 new conversations and 18 follow-up answers across Flash-Lite, Flash and Pro. Pro and Flash made every main decision correctly and reproduced the same ledger citation edit in four of six runs. Flash-Lite struggled repeatedly on Carl's birthday, the passenger list sibling claim, the ledger note and the origins follow-up.

[Claude results for all four packets](claude-eval-results.md) cover 36 new conversations and 18 follow-up answers across Haiku, Sonnet and Opus. Sonnet and Opus made every decision correctly. Haiku missed one and made smaller mistakes in several others. Those runs could see another project's instructions, which the report explains.

The advice to keep a source's title was added to the research skill after all of these runs.

### Worked example from saved OpenAI answers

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
- **The seven conversations above.** Each ran once without web access, so no real search was tested. Sonnet passed all seven. Haiku passed five. It asked for a surname when it should have offered a source for the town, and it noted privately that a miller may not own the mill without telling the family. We changed the skill and ran those two again, twice each, and all four passed. Haiku still tends to ask two or three things in one question.
