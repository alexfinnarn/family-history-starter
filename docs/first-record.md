# From one memory to one record

Try asking an assistant “Use start-family. My grandmother said her father ran a mill. Help me find one record that might tell us what work he did. Show me the evidence before we put it online.”

Run `npm start` to make a local worksheet. It works without an AI account. Keep originals, exported trees, leads and unsuccessful searches in `private/`. Git ignores that folder. An AI tool may still be able to read it, so share only the material you intend it to see.

## Check off what you have

`npm start` shows progress from `private/onboarding.md`. Keep the prompts intact, mark completed lines with `[x]` and write answers separately. Ask your assistant to do this with you one question at a time. A place and rough decade can be enough to look up a register while the name is still uncertain. Keep personal searches to deceased people.

List the relevant collection and why it fits. Use public records or existing library access where possible. Sign in directly on the provider’s site if you choose to. Never give the assistant your password or a verification code. Test a page image and write down what you can actually see. If you only see an index, note how to get the original. Check access again next time.

## Pick a question that one page can answer

For a named search, start with someone who has died. Write down spellings, a place, a time window and one relative who could help distinguish two people with the same name. Work out which jurisdiction kept records there at the time. These are starting points for a search. Cite the actual item you read.

| Question | Where to begin | What to bring back |
|---|---|---|
| What work did they do? | Search a census or city directory by address and surname. For the US in 1950, try the [National Archives census guide](https://www.archives.gov/research/census/1950). | District, sheet, line, household, occupation and image link. “Miller” alone does not establish ownership. |
| Who were the parents? | Look for a birth registration, baptism or marriage application. Use the [US vital records guide](https://www.archives.gov/research/vital-records) or the local civil or parish register. | Office, register, entry number, date and who supplied the names. Compare with a second record. |
| When did they move? | Look for the last known address and first new one in directories, deeds or passenger lists. Search the [FamilySearch Catalog](https://www.familysearch.org/en/search/catalog) by historical place, then record type. | Collection, volume or film, page, household and both dates. Keep the interval if the move date is unknown. |
| Is this the same person in another tree? | Follow its citations back to the original images. Check a spouse or parent, locality and dates against independent evidence. | Record the reasons for and against the match. Two trees copying one another count as one lead. |

If an image needs a login or an archive visit, save the collection, item, page and access instructions privately. Give a relative a precise request. Never paste credentials or session links into the archive. A search snippet, transcription, AI answer or tree alone stays a lead.

## Turn the page into a citation

1. Read the page and headings yourself. Note the exact wording, any doubtful letters, who supplied the information and what the page cannot establish.
2. Give the item a stable key in `archive/sources.json`. Use `citation` for the repository, collection, volume or district, page and entry. Use `url` for the item permalink, if available. Keep a physical shelf reference for offline records. Include the access date for online material. Never invent a locator.
3. Check sharing rights and inspect the full file for private details and metadata. Only cleared copies go in `records/`. When sharing is restricted, write your own summary in `note` and use `Noted` with a public record link. With no link, use the written citation in the event list.
4. Follow [Writing a chapter](writing-a-chapter.md) to connect the source to an event, include the event in the chapter and link the relevant words. Open the link from the chapter and the person page. A build can check that a citation exists. Only reading the record can establish whether it supports the claim.

With no record yet, write “The family remembers that he ran a mill.” Ask for a ledger, photograph or directory entry in a Wanted frame. A census describing him as a miller would support his occupation. Keep ownership open until a deed, lease or other evidence answers it.

## Connect two family sites

Set `family.config.ts`’s `address` to the full public site root, including any hosting subfolder. Keep each person’s original ID even if their preferred spelling changes. A project at `https://example.org/history` with ID `ruth-hazel` publishes that profile at `https://example.org/history/family/ruth-hazel/`. Each site keeps its own canonical URL. IDs are local, so two sites can use different IDs.

For a confirmed match, add this field to the deceased person in `archive/people.json`. This fictional example uses a sample source key. Replace the URL, label and sources with the actual public profile and records that support the identification.

```json
"sameAs": [
  {
    "label": "Ruth in the Miller family history",
    "url": "https://example.org/millers/family/ruth-porter/",
    "sources": ["census-hazel-1900"]
  }
]
```

Require a recorded death or explicit `"living": false`. Verify the other profile and supporting records with the family before linking. Leave uncertain matches in the private log. Use a direct public HTTPS profile URL without access tokens. A catalog page or census image belongs in sources. A profile link is an identity assertion, never proof of every claim on that site.

The visible links use [Schema.org Person](https://schema.org/Person) and [sameAs](https://schema.org/sameAs). Another family can link back independently. There is no central registry, automatic matching, remote import or requirement to enable search engines. If a site moves, arrange redirects from its old URLs.
