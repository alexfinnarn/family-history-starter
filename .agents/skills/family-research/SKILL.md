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

## 2. Search order

Work highest-leverage records first—one marriage or death record often unlocks one or two generations faster than browsing censuses.

- **Free, public-domain archives (no login):**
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

1. Save images to `records/` using descriptive kebab-case names (e.g., `1900-hazel-census.jpg`). Subfolders and `.jpg`/`.jpeg`/`.png`/`.webp` (any case) are supported.
2. Add entries to `archive/sources.json` (always include a `caption` on every file), `archive/places.json`, `archive/people.json`, and `archive/events.json`.
3. Run:

```bash
npm run check
```

Confirm exit code 0 before finishing (`The archive is sound.` and zero Astro/TypeScript errors).
