# Checking your archive

There are two ways to see how well your research holds up. `npm run eval` counts what is known and what has a source. [Checking your own facts](#check-your-own-facts) has a fresh reader compare some of them with the scans. To try out the AI model you plan to use, see [Testing an AI model](../evals/README.md).

## Run the report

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
- **There is no single score.** A line can have a record for every fact and still have almost no facts. Read the ancestors named beside the share in brick, which is the report’s word for a record or published notice. Frame is the family’s own account, and outline is memory or something worked out.
- **Compare a project with itself over time.** Some families' records burned, are closed or cost money, so a gap isn't poor work. The report can't tell whether anyone has looked.
- **It doesn't check that a source says what the event says.** Read those records yourself.
- **It counts how you know each parent, if you say.** Until you do, a link is “not assessed,” which doesn't mean it is wrong. [Writing a chapter](writing-a-chapter.md#say-how-you-know-who-a-parent-was) shows how to say.

## Check your own facts

A source can be cited, saved and still not say what the event says. This draws facts at random, the same number from each line, and puts them in a folder with their notes and scans. It leaves out your own notes about the sources, and says how many facts on each line have no saved scan, because a draw never checks those.

```sh
node evals/draw.mjs ../fact-check 6 . walter-ash nora-birch
```

The numbers and names are how many facts to draw per line, the project's folder, and the people the lines start from. Add `--guide` to include the research skill and first-record guide in the drawn folder. Start a new conversation in the folder it makes and ask for `cases.md` to be followed, with nothing read outside the folder. Look at everything it flags yourself before you change the archive, because readers raise false alarms. The same folder name draws the same facts again, so use a new name for a new draw. The scans are copies of your own, so delete the folder when you finish.
