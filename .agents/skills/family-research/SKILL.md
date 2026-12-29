---
name: family-research
description: >-
  Find, verify, and archive primary genealogy records for this family history site.
  Use when checking vital records, censuses, directories, newspapers, or family
  clippings, extracting GEDCOM exports, or promoting verified facts into archive/.
---

# Family research workflow

Find original records, read the pages yourself, and promote verified facts into `archive/` without mixing guesses into records.

## 1. Check rules before searching

- **Original page before promotion:** Indexes, OCR transcriptions, and other people’s online trees are leads, not proof. Don’t add them to `archive/events.json` as `record` until you have read the original image.
- **Confidence levels** (enforced by `tools/check.mjs`):
  - `record` — written down at the time by someone outside the family (vital certificate, census page, deed, draft card, passenger list).
  - `published` — printed later (newspaper notice, obituary).
  - `family account` — the family’s own telling, written down.
  - `family memory` — remembered without a written record yet.
  - `inferred` — worked out from other records; explain why in `note`.
- **Keep negative searches and open leads private:** Log what you checked, what came up empty, and URLs to re-check in `private/research-log.md` (gitignored) so nobody repeats the same dead end.
- **Privacy:** Keep raw `.ged` exports and unredacted originals in `private/`. Never commit SSNs, private addresses, or anything more exact than a 4-digit year for people with `"living": true`.

## Check source access

1. When onboarding, read the source table in `private/onboarding.md`. Ask what family files, library access or subscriptions are already available. Choose one or two worthwhile collections by verifying coverage of the jurisdiction, dates and record type. Prefer an accessible free original. Explain why each choice helps. Do not require accounts for public collections or local scans.
2. Check the relevant public catalog or collection page. If signing in is useful, ask directly, for example “FamilySearch lists the county marriage register for that year. Would you like to sign in there now, use your library access, or skip it?” Offer to open the official page. Hand control to the user for sign-in or provide the official link when browser access is unavailable. Never request, enter or save passwords, codes, cookies or account details. Respect a decline. No purchases or account creation on the user's behalf.
3. Resume at the chosen collection. Check whether the image itself opens, only the index opens, or access is restricted. A signed-in homepage proves no image access. Ask the family what they can see if you cannot inspect the session. Record the source, coverage, public locator, sign-in state, observed access, date, observer (family or assistant) and next action in the table. Mark untested routes unknown. Recheck on return. Do not treat an earlier session as current access.
4. If restricted, try a free equivalent, a library, a record office or a family-held copy. Record the blocker and exact next step privately. Continue other work without forcing login. Never turn an index into a verified event.

## 2. Search order

Use [the first record guide](../../../docs/first-record.md) to select a repository for the question, place and period. Log the precise page, access date, what was actually seen and any conflicting evidence. Confirm a second profile manually before adding a sameAs link.

Work highest-leverage records first—one marriage or death record often unlocks one or two generations faster than browsing censuses.

- **Public catalogs and collections (check rights item by item):**
  - Internet Archive (`archive.org`) and HathiTrust for county histories, city directories, and microfilm scans.
  - National Archives (`1950census.archives.gov` in the U.S.) and Library of Congress (`loc.gov`) for censuses, newspapers, and historic maps.
- **Free login archives (e.g., FamilySearch):**
  - Read the page image rather than relying on an index snippet.
  - Check terms of service before saving or reposting images. Where reposting isn’t allowed, leave out `files` in `archive/sources.json`, summarize what you read in `note`, link to `url`, and display it with `<Noted>`.
- **Paid or bot-checked sites:**
  - Never try to bypass CAPTCHAs or bot checks. Save the exact search words, date range, and URL in `private/research-log.md` so a family member can run it in their own browser.
- **Search sideways:**
  - Look for siblings, in-laws, witnesses, neighbors, and business partners. A relative’s petition for citizenship, estate file, or obituary often answers what the person’s own record doesn’t.
  - Search deliberate misspellings of the surname, plus street addresses, farms, and businesses.
  - Match people by numbers (street address, certificate number, service number) rather than name alone.

## Before you write what a source says

- **Find the words.** Before saying a source states something, find the words in that source that say it. Credit only the source that has them, even when another one agrees with the rest. A census that gives relationships gives them to the head of the household and to nobody else. An age on a certain date allows two birth years, unless the record says that date was the birthday.
- **Keep the source’s title.** A title can come from the cover, the catalog or whoever holds the item, so one page may not show all of it. If a name in the title isn’t on the page you can see, say so and ask how it is known. Don’t take it out of the citation for that reason alone.
- **Ask for a record so that someone else can find it.** When a relative or a library has to look, give them the place, year, collection and full reference. Add other ways the name might be spelled, and the chance that a child was entered without a name. List what to compare, such as the exact date, ages, birthplaces, parents and spouse. Say what to do if the page won’t open or doesn’t match.

## 3. Verify clippings and recordings

### Newspaper clippings
1. Open the page image itself and read the surrounding lines, not just the OCR snippet.
2. Record the paper, date, and page from the image. Confirm that the day of the week matches the calendar date.
3. Crop or omit any portion that lists living people’s private details before saving to `records/`. Keep the original in `private/`.

### Family recordings
1. Transcribe locally on your own computer when possible, and note in the source that the transcript hasn’t been checked by ear.
2. Check for living people’s birthdays, addresses, or health details; keep the full file in `private/` and remove those seconds from any copy you share.
3. Cross-check names, places, and dates against newspapers and directories.

## 4. Promote verified facts

1. Keep originals in `private/`. Save only cleared copies to `records/` using descriptive kebab-case names (e.g., `1900-hazel-census.jpg`). Subfolders and `.jpg`/`.jpeg`/`.png`/`.webp` (any case) are supported.
2. For record and published events, cite at least one source. Give each source a precise citation and the item permalink if available. Explain inferred events in `note`. When a record names someone's parent, say so under `parentEvidence` on the child, one parent at a time. Add entries to `archive/sources.json` (always include a `caption` on every file), `archive/places.json`, `archive/people.json`, and `archive/events.json`.
3. Run:

```bash
npm run check
```

Confirm exit code 0 before finishing (`The archive is sound.` and zero Astro/TypeScript errors).
