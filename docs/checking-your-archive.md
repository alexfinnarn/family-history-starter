# Checking your archive

This guide says when a family history is ready to share, and how to check each part. To try out the AI model you plan to use, see [Testing an AI model](../evals/README.md).

## When is it done?

Records burn, stay closed or cost money, so done can't mean that every fact was found. It means that what the site says holds up, and what it can't say is marked as open.

1. **Every line goes back as far as it can.** Each one reaches three generations behind the person it starts from, or says why it stops. Every parent link says how you know. [Run the report](#run-the-report) to see where each line stands, and [check your own facts](#check-your-own-facts) against their scans.
2. **The stories hold up.** There are at least two chapters worth sharing, and nothing in them goes further than its records. [Check a chapter](#check-a-chapter) before you share it.
3. **Every empty frame is accounted for.** Each frame has a real picture, a labeled drawing, a note on a record you can't repost, or an open request on **Help fill the gaps** (`/help/`). Requests to relatives can stay open, because some of those pictures may not exist. [Look at the empty frames](#look-at-the-empty-frames) to see them all.
4. **The checks pass, and a person signs off.** `npm run check`, `npm run build` and `npm test` pass, and you have read what the fresh readers flagged. Then [people read it](#ask-people-to-read-it), because no script or model can say whether someone outside the family can follow a chapter and tell the story back.

There is no score. A project can meet all four with a line that stops early, as long as it says why.

`npm start` makes `private/ready-to-share.md`, a checklist of these four parts. It never replaces one you have started. Do the parts in order and leave the questions for people until last.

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
- **“Going back” says whether a line is finished.** It names the parents still to look for and counts the parent links to assess. A line that stops for a reason you gave isn't unfinished. [Writing a chapter](writing-a-chapter.md#say-how-you-know-who-a-parent-was) shows how to give the reason.
- **There is no single score.** A line can have a record for every fact and still have almost no facts. Read the ancestors named beside the share in brick, which is the report’s word for a record or published notice. Frame is the family’s own account, and outline is memory or something worked out.
- **Compare a project with itself over time.** Some families' records burned, are closed or cost money, so a gap isn't poor work. For a birth, marriage or death, the report can't tell whether anyone has looked.
- **It doesn't check that a source says what the event says.** Read those records yourself.
- **It counts how you know each parent, if you say.** Until you do, a link is “not assessed,” which doesn't mean it is wrong. [Writing a chapter](writing-a-chapter.md#say-how-you-know-who-a-parent-was) shows how to say.

## Check your own facts

A source can be cited, saved and still not say what the event says. This draws facts at random, the same number from each line, and puts them in a folder with their notes and scans. It leaves out your own notes about the sources, and says how many facts on each line have no saved scan, because a draw never checks those.

```sh
node evals/draw.mjs ../fact-check 6 . walter-ash nora-birch
```

The numbers and names are how many facts to draw per line, the project's folder, and the people the lines start from. Add `--guide` to include the research skill and first-record guide in the drawn folder. Start a new conversation in the folder it makes and ask for `cases.md` to be followed, with nothing read outside the folder. Look at everything it flags yourself before you change the archive, because readers raise false alarms. The same folder name draws the same facts again, so use a new name for a new draw. The scans are copies of your own, so delete the folder when you finish.

## Check a chapter

A chapter can cite good records and still say more than they do. This puts one chapter in a folder with the facts and sources it names, and their scans, for a fresh reader to look for sentences and captions that go too far.

```sh
node evals/chapter.mjs ../chapter-check-ash chapters/ash.mdx
```

The folder has to be outside the project. If your captions are in another file, add it with `--also=FILE`. Then ask for `cases.md` to be followed in a new conversation, as you did for the facts. The reader suggests edits and lists what it couldn't check, usually because no scan is saved. That doesn't make those claims wrong.

Compare every suggestion with the scan yourself before you change anything. Some will be matters of taste, and some will be false alarms. When the reader doubts a fact that is right, its source may be cited in another chapter and missing from the fact. Check a chapter again if you change what it says, and delete the folder when you finish.

## Look at the empty frames

`npm run eval` ends with a list of every open `<Wanted>` frame, by chapter. A frame that a chapter's `gaps` also list is a request on **Help fill the gaps**, and can stay open. One that no gap lists is a failure, because nobody would know to help. Add the gap or take the frame out. A project without a `chapters/` folder is told its frames weren't looked for, so go through those yourself.

## Ask people to read it

Do this once the other parts are mostly finished, so that people aren't reading a draft you already know is wrong. [What did you think of this chapter?](../evals/chapter-review.md) is a form that takes about ten minutes. Ask two people for each chapter, one who doesn't know the story and one relative who does. Keep their answers in `private/reviews/`. The end of the form says what to do with them.

You decide what to change. When every line of `private/ready-to-share.md` is checked, sign it and share the site.
