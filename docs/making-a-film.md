# Making a trailer or a short film

Two films came out of the family history this kit was taken from. One is a trailer, a little over a minute long, made of pictures and records the family already had, cards of words, and music. The other is a short film, just under six minutes, that acts out one court case with drawings, voices and clips made with AI. This is how they were made and what we'd do again.

You don't need a video editor. In both, a script draws every frame and mixes the sound, so a change to the cut is a change to a list. An AI coding assistant can write that script with you. [What to ask for](#what-to-ask-an-assistant-for) has the words to start with.

## Which one to make

| | Trailer | Short film |
|---|---|---|
| Tells | The whole family story, in glimpses | One record, all the way through |
| Made of | Scans and photographs you have, with cards | New drawings, clips and voices |
| Hard part | Choosing what to leave out | Making a face or a voice stay the same |
| Start here if | You have a few good pictures and some music | One record has people wanting different things |

Make the trailer first. It teaches you everything about timing, and nothing in it has to be generated.

A record is worth a film when somebody in it wants something, somebody says no, and the record gives some of the words. Ours was a young man suing for two suits of clothes he'd been promised as a child.

## The order of work

The whole method is to settle the story while changing it is free. Pictures and clips cost money and hours, so they come after the film already works without them.

1. [Say what's true](#1-say-whats-true)
2. [Write the shot list](#2-write-the-shot-list)
3. [Make the rough cut](#3-make-the-rough-cut)
4. [Make the pictures, clips and voices](#4-make-the-pictures-clips-and-voices)
5. [Stitch it together](#5-stitch-it-together)
6. [Check it, then share it](#6-check-it-then-share-it)

For a trailer, skip step 4.

## 1. Say what's true

Before any pictures, make three lists.

- **What the record says.** Copy its words exactly, with the page they're on.
- **What you'll imagine.** Lines nobody wrote down, faces, weather, a room.
- **What you mustn't suggest.** Things a viewer could take from a picture that you don't know. Ours included how the farmer treated the boy, and why no parents were there.

An imagined line can fill in what the record leaves out. It can't change what the record says: who was on whose side, what was promised, the dates, the sums and who won.

Then decide how a viewer will tell them apart. We put the record's words in quotation marks. Our own lines were a different color, with an asterisk and no quotation marks. A card said so before the first long imagined scene, and the closing card said so again.

Keep every spoken line in one file, and give each one either a page or `imagined`. Have the script stop if a line has both or neither.

```json
[
  { "id": "bound", "shot": "table", "in": 0.6, "who": "clerk", "says": "a poor boy was then and there bound", "page": "533" },
  { "id": "take", "shot": "door", "in": 1.5, "who": "farmer", "says": "I’ll take him.", "imagined": true }
]
```

`in` is when the line starts, in seconds from the start of its shot. Measuring from the shot, and not from the start of the film, is what lets you move a scene without fixing every line after it.

**Done when** every line is marked, and you've read the record's lines against the scan.

## 2. Write the shot list

One row for each shot:

| # | Time | Picture | Heard | On a card | Where it's from |
|---|---|---|---|---|---|
| 2 | 0:12–0:42 | From inside, the back of a very small boy with one hand on the glass | *The street, muffled.* / the talk we imagine | None | – |
| 3 | 0:42–0:55 | Three men at a table with a paper and an inkwell | **Clerk:** “a poor boy was then and there bound” | None | page 533 |

- Give each shot one thing to look at and one thing to learn.
- Let the picture and the voice say different things. A list of what the boy was owed plays over the work he did.
- Decide who is never seen. The young man in ours is family, so his face is never shown at any age, only his back or his hands.
- Pick one object that comes back. Ours has a window, an axe and a watch.
- Leave silence. The longest in ours is six seconds, before the answer that decides the case.

**Done when** someone who doesn't know the story can read the list and tell it back to you.

## 3. Make the rough cut

This is the whole film from beginning to end, at its real length, with stand-ins for everything:

| For | Stand in with |
|---|---|
| Pictures | Flat gray shapes: a rectangle for a window, a dark figure for a man |
| Voices | The computer's own. On a Mac, `say` reads a line into a file |
| Effects | Noise and tones made in code: a thump for an axe, a short high note for a coin |
| Music | The real piece, from the start, because the cuts depend on it |
| Cards and captions | The real words |

```bash
say -v Daniel -r 150 -o take.wav --data-format=LEI16@44100 "I’ll take him."
```

Name each sound file for its line's `id`. When a real reading arrives, it goes in under the same name and nothing else changes. Pictures work the same way: the script looks for a drawing by name, and draws the gray shape if there isn't one. So the film always plays, however much of it is finished.

**Put the times in one place,** at the top of the script: when each shot starts, and each cut inside it.

**Cut to the music.** Listen through and write down the second of every bell, swell and hit. Those don't move, so fit the shots to them. In ours the coins build toward a swell 20.6 seconds into the music, and the title cards land on the three hits after it.

**Have it stop on mistakes:** a line that runs into the next one, a line that's never spoken, a missing voice.

**Look at stills as well as the film.** Have the script save single frames at the times you name. It's the fastest way to check a card or a caption.

Watch it with someone. If the story doesn't work with gray shapes and a robot, drawings won't save it. Our shot list was on its fifth draft by the time the rough cut was built.

**Done when** you'd be happy with the film if only the pictures and voices were better.

## 4. Make the pictures, clips and voices

> **More is coming here.** This part is a start, and the person who made the pictures and clips for our films will add to it.

What the planning taught us:

- **Test the hard things first.** Before making everything, make four clips: one with movement and nobody speaking, one face speaking a line, one that starts on one picture and ends on another, and one long silence. Most of the money is spent after that, so stop and look.
- **Write one style and paste it in front of every prompt.** Say what it is, and what it isn't: “Black-and-white wood engraving … no gray wash and no color … not a photograph.”
- **Make a still picture first, then make it move.** Attach finished pictures to later prompts so rooms and people match.
- **Describe each voice once, and paste the same words every time.** A changed word can change the voice.
- **Ask for no letters or numbers at all.** Put every caption, date and sum on in the script.
- **Don't name an actor or a film,** and don't ask for a voice like a real person's. Get a relative's permission before you use their face or voice, and don't make a real person appear to say something they didn't.
- **Get more seconds than you need.** The best part of a clip is rarely its beginning.
- **Look at every clip to the end, a frame at a time.** Count the fingers. Generators like to turn people around. In one of ours the outline of a face we'd decided to hide shows as he sits up, so the film dissolves past it.

Save each clip under the name the shot list gives it. Keep the originals somewhere backed up and out of git, because they're large. Ours came to about 580 MB.

**Done when** every name in the shot list has a file, and you've watched each one through.

## 5. Stitch it together

### Keep the edit as a list

Each scene is a list of shots, and each shot is a clip, how long it lasts, and where in the clip to start:

```js
{
  id: 'window',
  shots: [
    ['window', 4, { melt: 1.3 }],            // dissolve in over 1.3 seconds
    ['trustee', 4.5, { view: [[0.5, 0.5, 1], [0.5, 0.5, 1.06]] }],  // a slow push in
    ['window', 2.5, { from: 4 }],            // the same clip again, from its fourth second
  ],
  voices: [['bound', 0.6]],                  // a reading, in seconds from the start of the scene
  cards: [[1.8, 5.4, 'Christmas Day, 1833.']],
}
```

Add up the lengths to get each start time. Then a longer shot pushes everything after it along, and nothing slides out of place.

**Time a line spoken on camera from its own clip.** Write down when the mouth starts and stops in each clip, once. The caption then follows the clip wherever you cut it.

### Make separate clips look like one film

- **Treat every frame the same way.** Ours kept only the dark ink of each frame and printed it on one paper color, which removed any gray or tint the generator had added.
- **Go in a hair closer on everything,** about 2%. It hides dark lines at a clip's edges.
- **Lay the same light grain and color over all of it.** Small differences between clips disappear.
- **Move slowly.** A push from 1 to 1.1 over four seconds is plenty.
- **Use one clip several times,** closer on a different person each time. One wide picture of a room gave us the boy, the men at the table and the farmer.

### Hide what doesn't match

Clips won't agree with each other. In ours a cigar was unlit in one, smoking in the next, and out in the third. Cut away to a face or the window between them, and nobody notices. A dissolve hides the moment a figure turns too far. Holding the last frame hides a clip that ends too soon.

### Mix the sound

- **Match how loud people are.** Clips and readings are made apart and never agree. Measure only the parts where someone is speaking, and bring them all to one level.
- **Turn other sound down under a voice,** to about a third, and bring it back after.
- **Fade each clip in and out over a few hundredths of a second.** Without that, cuts click.
- **Put very quiet room noise under everything.** Otherwise the gaps between clips drop into dead silence.
- **Place the effects yourself.** A coin should land on the count, not where it fell in the clip.

### If the script draws in a browser

Chrome can draw the frames, mix the sound and write a video that phones play, with nothing else installed. Three things took us time:

- **Seeking in a video can land a frame early or late.** Decode the clip's frames yourself, so the same moment always gives the same picture.
- **Open only the clips on screen.** Having every picture open at once crashed it.
- **Draw a long film in parts, side by side, and join them.** Ours took about two and a half minutes to make in five parts.

Our finished code shows [the edit](https://github.com/alexfinnarn/family-history/blob/main/web/trailer/bankson/cut.js), [the mix](https://github.com/alexfinnarn/family-history/blob/main/web/trailer/bankson/final-sound.js) and [the renderer](https://github.com/alexfinnarn/family-history/blob/main/web/trailer/render.mjs). [The rough cut](https://github.com/alexfinnarn/family-history/blob/41d61dd/web/trailer/bankson/shots.js) is there as it was before the clips.

**Done when** it plays from beginning to end and the script finds nothing to stop on.

## 6. Check it, then share it

- [ ] Watch it once with the sound off. Nothing melts, flickers or grows a finger.
- [ ] Listen once without the picture. Each person sounds like one person.
- [ ] Read the record's words along with the voices, word for word.
- [ ] Look for letters and numbers the generator slipped in.
- [ ] Every imagined line is marked, and the closing card says what was imagined and what was made with AI.
- [ ] The cuts still land on the music.
- [ ] Every spoken line has a caption.
- [ ] Someone in the family has seen it. Nobody living is in it without saying yes.

**Use music you have the right to share.** A piece from a film or a record needs permission before you publish with it, and a video site may block it or take it down. Settle this before the rough cut, because changing the music changes every cut.

Make two or three sizes: one to keep at 1080p, one at 720p, and one under 30 MB to send to a phone. Keep the videos and clips out of git, and put the film on a video site. Then link to it from a page in `pages/`, or from the chapter it belongs to. The kit doesn't have a player of its own yet.

## What to ask an assistant for

Paste the shot list and the lines file with this, and change what doesn't fit:

```text
Make a rough cut of this short film. Use docs/making-a-film.md as the method.

Write a script that draws every frame and mixes the sound, and saves an MP4 at 1920 × 1080 and 24 frames a second. It should also save still frames at the seconds I name.

- Draw simple gray shapes for each shot. If a picture or clip exists under the shot's name, use it instead.
- Read each line with the computer's own voice, into a file named for the line's id. Never write over a file that's there.
- Keep every time in one list at the top. Time lines from the start of their shot.
- Caption every line. Put the record's words in quotation marks. Mark the imagined ones with an asterisk, in another color.
- Stop with a clear message if two lines overlap, a line has no voice, or a line isn't marked as the record's or imagined.
- Don't make or download any pictures, clips or music.

Before you write it, tell me anything in the shot list that contradicts the record's lines. When it's done, show me a still from every shot.
```
