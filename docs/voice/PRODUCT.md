# Product voice

How structural copy should read. Structural copy is the product copy that
makes no per-hero claim. It includes the methodology page, glossary
definitions, section descriptions and kickers, the directory blurb, the
footer tagline, and the page and share descriptions. CLAUDE.md's Structural
copy entry and ADR-0071 define the class.

Structural copy has two disciplines, in this order. The first is claim
verification (ADR-0071 as amended), which checks every claim against the
code, the constants, and the deployed payloads. The second is this file. Cadence never
outranks a claim, so a cadence edit that changes what a sentence says goes
back through verification.

The rules are the unslop skill's, kept under the skill's ids and restated
here so this file reads without the skill. The skill lives at
`.claude/skills/unslop/SKILL.md`, gitignored like the repo's other
third-party skills, and `/unslop` runs it. Where this file and the skill
disagree, this file wins. The skill's ids are stable, so the missing numbers
(1, 2, 4, 6, 21) are gaps in the skill itself.

## Scope

Unslop runs on structural copy only. It never runs on these:

- Authored hero copy (verdicts, why-sentences, line-sentences,
  growth-sentences, banner alt text and credit lines), which
  `docs/voice/VOICE.md` and its samples govern.
- The report card's computed copy (`src/teams/computedCopy.ts`), which
  VOICE.md's Computed copy section governs. Its answer words are drawn into
  every game's share card.
- Internal docs and code comments.

Four unslop rules contradict the author's voice. Rule 11 says one name per
thing, and VOICE.md rotates the comparison class. Rules 24 and 30 would cut
the verdict ladder's magnitude words ("a bit", "well", "far"). Rule 32 would
cut the ledger family ("the cheapest points available", "breaks even"). A
pass over a verdict would undo the author's red pen.

## The rails

These hold before any rule below.

- **An edit that adds a fact adds a claim.** Rules 27 and 30 ask for the
  number. In structural copy that number must be league-wide arithmetic,
  checked against the code, and never one hero's figure. The PPS example in
  the glossary is the precedent.
- **Load-bearing qualifiers stay.** Source comments mark them, for example
  `Load-bearing: "to date" and "priced"` in `src/teams/copy.ts`. Rule 23's
  filler cut and rule 30's adverb cut never remove one. Before trimming any
  qualifier, check what it scopes. VOICE.md's scope-word rail holds here too.
- **The guards still pin the copy.** `glossary.test.ts`, `teamCopy.test.ts`
  (its list of argument words a tool must not use), `MethodologyPage.test.tsx`,
  and `shareCards.test.ts` (two descriptions pinned exactly) change with the
  copy they assert. Never weaken one to admit an edit.
- **Rules 7, 13, 19, and 26 are enforced.** `src/app/productVoice.test.ts`
  fails the suite on any rule 7 word, in any inflection, any rule 26 noun, any
  curly quote, or any em dash in rendered structural copy: `index.html`'s
  meta, the share descriptions, and every string the `src/app` and `src/chart`
  modules render. The one em dash it allows is the bare "—" no-data glyph,
  alone in its string. It reads both word lists from the rules table below, so
  a list changes there and nowhere else, and each row keeps its "None of these
  ...: a, b, c." form. Comments are never read. Hero copy, computed copy, and
  the README are outside the scan. The other rules have no mechanical test, so
  new copy still needs the workflow below.

## The rules

| Id | Rule |
|---|---|
| 3 | No trailing "-ing" phrase that adds no fact ("highlighting...", "ensuring..."). |
| 5 | No vague attribution ("experts believe"). Name the source or cut the sentence. |
| 7 | None of these words: additionally, crucial, delve, enhance, foster, landscape, pivotal, showcase, testament, underscore, vibrant. |
| 8 | "Is" or "has", not "serves as", "stands as", "boasts", or "features". |
| 9 | No "not just X, but Y". State the point. |
| 10 | Don't force ideas into threes. |
| 11 | One name per thing, repeated. See the house readings. |
| 12 | "From X to Y" only when X and Y sit on a real scale. |
| 13 | No dashes as punctuation, and no parentheses in their place. Use a period or a comma. See the house readings. |
| 14 | A colon goes before a list or an example, never mid-sentence as a connector. See the house readings. |
| 15 | Don't bold every proper noun or acronym. |
| 16 | No bold label that restates its line. A bold lead-in that ends in a period and adds detail is fine. |
| 17 | Sentence case headings. See the house readings. |
| 18 | No decorative emoji. |
| 19 | Straight quotes. See the house readings. |
| 20 | No chatbot phrases ("I hope this helps!"). |
| 22 | No praise or agreement openers. |
| 23 | Cut filler. "In order to" becomes "to". See the rails. |
| 24 | One hedge at most, and the hedge is "may". See the house readings. |
| 25 | No generic conclusion. End on a specific fact. |
| 26 | None of these abstract nouns: substrate, wedge, vector, nexus, primitive, harness, surface, scaffolding, paradigm, ratchet, north star, flywheel. Use the concrete word. See the house readings. |
| 27 | Say what it does, with the mechanism or the number. Cut a sentence that could appear unchanged in another project's docs. |
| 28 | One idea per sentence. Split a sentence the reader has to reread. |
| 29 | Active voice. Name the actor unless it is unknown or doesn't matter. |
| 30 | Cut the adverb or use a stronger verb. Give the number. See the rails. |
| 31 | The plain word. "Use", not "utilize" or "leverage". |
| 32 | No metaphor or figurative verb where a literal phrase exists. See the house readings. |
| 33 | Whole sentences, with their articles and verbs. Spell out arrows and abbreviations. See the house readings. |

## House readings

**11, one name per thing.** The name is CONTEXT.md's term, and a definition
never introduces a synonym the glossary avoids (ADR-0052). A term gets its
popover once, at its first mention in reading order (CONTEXT.md, Term
popover). VOICE.md's rotation rule is for verdicts and never applies here.

**13, dashes and parentheses.** Parentheses may gloss a unit or an
abbreviation, as in "in percentage points (pp)" or "PPS (lg)". They never
hold an aside. The "—" no-data placeholder in data cells is a glyph, not
punctuation, and stays (CONTEXT.md, Punctuation style).

**14, colons.** CONTEXT.md already allowed structural copy a colon "where a
label genuinely introduces". Rule 14 draws the same line tighter. The colon
in "† flags a small sample: treat as uncertain" is the connector it removes.
Verdicts carry no colons at all (`heroCopy.test.ts`).

**17, headings.** The caps section titles ("ZONE BY ZONE", "THE MODEL") and
the numbered act kickers are set in caps on purpose (CONTEXT.md, Section
title recipe). Rule 17 governs mixed-case headings, such as the methodology
page's "What makes a good shot?".

**19, quotes.** Straight quotes and apostrophes, adopted 2026-12-10. The
passes converted every curly one in structural copy, and the guard keeps them
out. Alt text and computed copy are VOICE.md's to decide.

**24, hedges.** In structural copy the one hedge is "may". The verdict
ladder's words ("a bit", "well", "far") and the approximation bands
("nearly", "about") measure size. They are not hedges. Where the methodology
page quotes them as words, the rule doesn't apply.

**26, abstract nouns.** "Surface" is working vocabulary in CONTEXT.md, the
ADRs, and code comments ("the team surface"). It never reaches rendered copy,
and the rule 7 and 26 guard holds it there. Name the page instead, as the
methodology page's "THE TEAM PAGE" does. The verb "surfaced" is not the noun,
and the guard lets it pass.

**32, metaphor.** The product's own terms count as literal. That covers
CONTEXT.md's terms ("shot diet", "pre-game ruler") and the ledger family
VOICE.md settles ("priced", "value"). "Priced shots" is a label on the team
home. A figure of speech outside those families still goes.

**33, arrows and abbreviations.** CONTEXT.md's Abbreviation style wins. "vs",
"lg", and "PPS" keep the forms it sets, and running prose spells out
"league". An arrow that marks a link ("The card →", "↓ The latest game") is a
control, not prose. The glossary explains Δ and †. Rule 33 still catches an
arrow standing in for a verb and an abbreviation nothing defines.

**33, whole sentences in the glossary.** A definition may open in dictionary
form, with a phrase that completes its headword ("Shot diet" then "Where a
player's shots come from, counted as..."). Every sentence after the opener is
whole. Adopted in the glossary pass, 2026-12-10.

**33, whole sentences in section descriptions.** A section description is the
gray caption under a caps title (CONTEXT.md, Section title recipe), and it
may stay a lowercase phrase, as in "one row per game, newest first". Every
sentence after the caption phrase is whole. Kickers, titles, column headers,
and the footer tagline are labels, and rule 33 doesn't reach them. Adopted
in the section descriptions pass, 2026-12-10.

## Workflow

1. Find the string in source and read its comments first, for load-bearing
   notes and ADR references.
2. Run `/unslop` on the rendered strings only, never on comments or code.
3. Check each changed sentence against the code, the constants, and the
   deployed payloads. A new number or a new scope is a new claim.
4. The author red-pens the before and after. Where the red pen contradicts a
   rule here, the rule changes, and this file records the correction.
5. Run `npm test`, `npm run lint`, and `npm run build`.

Each surface ships as its own PR.
