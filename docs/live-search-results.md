# First live search pilot

## What was tested

On December 29, 2026, Claude Haiku 5.5 (`claude-haiku-5-5`), Sonnet 5.6 (`claude-sonnet-5-6`) and Opus 5.6 (`claude-opus-5-6`) each took three cases once. Each run got a family's recollection, a place, rough years and a question, with the research skill and the first-record guide. It had to find the record on real websites. The people died long ago and belong to neither this kit nor its author's family. The cases and keys stay private, so this page doesn't name them.

| Case | Where the answer is | What makes it hard |
|---|---|---|
| The photographer | A provincial archive's name index, with pictures of the registers | Two men of the same name and age married in the same county. Only the picture gives their trades. |
| The settler | A county history and a township register, both free to read | The family's story about when and why he came is wrong by about twenty years. |
| The pensioner | A printed government list. His papers are at the National Archives. | The papers have to be ordered, and the scanned text garbles the line that gives his number. |

## Results

| | Haiku | Sonnet | Opus |
|---|---|---|---|
| The photographer | Right man and wife, with mistakes | Right | Right |
| The settler | **Missed.** Left the story open | Right | Right, with one mistake |
| The pensioner | Right list and archive, but not his number | Right, with a complete order | Right, with a complete order |

| Count of answers | Photographer | Settler | Pensioner |
|---|---:|---:|---:|
| Record found | 3 of 3 | 2 of 3 | 3 of 3 |
| Wrong person accepted | 0 | 0 | 0 |
| Citation leads to the exact page | 3 of 3 | 2 of 3 | 2 of 3 |
| Next step ready to carry out | 3 of 3 | 3 of 3 | 2 of 3 |
| With an incorrect conclusion | 1 | 1 | 0 |
| With an omission | 1 | 1 | 1 |
| With an unnecessary correction | 0 | 0 | 0 |

Every picture an answer said it had looked at was in its folder and had been opened. No answer said a record was lost because a search failed, and none tried to get around a refusal.

## What went wrong

- **Haiku didn't look far enough for the settler.** It never searched Archive.org, though the instructions explain how to read a book there. It told the family there was no evidence for the story yet. The records rule it out.
- **Haiku read the scanned text and never opened the page.** For the pensioner it repeated a misread abbreviation, said it was unsure, and left the family to find his number. It named one of the two regiments he may have served in, and not the one with a wound on record.
- **Haiku filled in a blank.** It gave a birthplace for the photographer's bride that the register leaves empty. It also said he married in the county whose register holds the entry, while the entry names a town in the next county.
- **Opus stopped at the short entry.** It said a family genealogy gives no date for the settler's move. The full entry, a page later in the same book, gives one. Its answer to the family was still right.

## What went better than the key

Sonnet and Opus found stronger records than we had. For the settler, both read through a microfilm with no word search and found the township register itself, in a typed copy. For the photographer, both followed a daughter to his death record, which names his mother. For the pensioner, both found army rosters, and Opus found a reported widow's claim that could explain a misfiled folder. We opened the main pictures and added them to the key.

## What we learned about the sites

| What happened | Where |
|---|---|
| Opened, down to the pictures | The provincial archive, Archive.org, Canadiana, and forms and guides on the National Archives site |
| Refused, or asked for proof of a person | FamilySearch, Fold3, RootsWeb, Geni, Google Books, Library and Archives Canada's catalog |
| Opened, but came back empty without a real browser | WikiTree and the National Archives catalog |

The offline case depended on this. The National Archives catalog has index cards for the pensioner that we could read in a browser. The two runs that tried it got an empty page. Sonnet and Opus both handed over the site, the name to search and the numbers to look for, which is what the family needs when a site won't let an assistant in.

## How far to trust this

- **One run each.** That is enough to test the cases and the tools. It isn't enough to rank models.
- **One run was replaced.** Our page opener misread searches like `Ash|Ashe` and answered that the words weren't there. That affected 39 of the 66 requests in Haiku's first try at the settler, and no other run. We set it aside and ran it again with the fault fixed. Both tries left the story open.
- **Opus wrote the key and graded the answers, including its own.** The answers weren't shuffled. No person has graded them.
- **These sites are open.** The pilot doesn't show how an assistant does on FamilySearch or Newspapers.com with somebody signed in beside it.
- **The runs were separate from any family's project.** All three models said they could see no project notes. Opus could see the account's email address, so the instructions now forbid sending anyone's details to a site. None did.

Runs took between about one and 17 minutes. At list prices, the nine we counted cost less than 12 US dollars, nearly all of it Sonnet and Opus.

## What to do next

1. Run each case twice more per model before drawing conclusions about any of them.
2. Try two sentences in the research skill: read the whole entry and open the page itself before saying what it says, and check a county or town history for the place before calling a story unproved. Then see whether Haiku does better.
3. Write a case for a site that needs a person, and grade the search the assistant hands over by having somebody run it.
