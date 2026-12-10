# nba-analytics

An interactive, shareable web tool that analyzes a single NBA player's shot selection. One "hero" player at a time, on a player-agnostic data/computation engine.

_The repository is `nba-analytics`; the **product is Good Shots** (nbagoodshots.com). That is the name the navbar wordmark carries and the only name product copy should use — the repo name is engineering's, not the reader's. Every naming surface carries the bare wordmark: the navbar, the browser tab (`<title>` and the directory's `document.title`), and the iOS home-screen label. Taglines live in the meta description and the manifest, never in the tab — a tab is a label, not a sentence. Two exceptions carry their own subject, because a reader with several tabs open needs to tell them apart: hero pages replace the title outright (player · season · "shot selection"), and the methodology page prefixes it ("Methodology · Good Shots" — the wordmark stays because, unlike a player's name, a bare "Methodology" identifies nothing; ADR-0071)._

_The driving question was originally phrased in two clauses — "is this player taking good shots, **and how are they creating them?**" It was deliberately narrowed: v1 answers only the first clause. "How are they created" needs deferred Case 2/3 data and is promoted to an explicit v2 thesis (see below and ADR-0005). This note exists so the original wide phrasing isn't mistaken for the mandate._

## Language

**Good shot**:
A shot with high expected value — the points-per-shot expected from its location/context, judged *independently of whether it went in*. A made low-value shot is still a bad shot; a missed high-value shot is still a good shot.
_Avoid_: "makeable shot", "high-percentage shot" (raw FG% ignores the 3-vs-2 point difference)

**Points-per-shot (PPS)**:
The expected-value metric. `PPS = zone FG% × point value` (3 in three-point zones, 2 elsewhere). The unit in which shot quality is measured, so a 38% three (1.14 PPS) correctly outranks a 45% mid-range (0.90 PPS).

**Zone baseline**:
League-average shooting by court zone (`SHOT_ZONE_BASIC` / `SHOT_ZONE_AREA` / `SHOT_ZONE_RANGE`), used as the benchmark for evaluating a player's shots. Sourced from the `LeagueAverages` frame returned alongside the player's shots in every `shotchartdetail` pull — not a separate pull or table.

**Evaluation grain**:
The zone granularity at which v1 evaluates shots: `SHOT_ZONE_BASIC` (7 zones; 6 after excluding Backcourt). Coarse enough that a rotation player has real per-zone samples, and it already isolates the value-critical distinctions (corner-3 vs above-break-3, restricted area vs paint vs mid-range). For the launch hero, the grain is refined in two data-justified spots (ADR-0008): **Mid-Range is split by `SHOT_ZONE_RANGE` into 8–16 / 16–24 ft**, and the **corner-3s are split left/right** (from `SHOT_ZONE_AREA`). `SHOT_ZONE_RANGE` is otherwise dropped from primary evaluation.

**Zone rollup**:
Rolling the `LeagueAverages` frame (delivered at fine grain) up to the evaluation grain by **summing FGM and FGA per target zone and re-dividing** — never by averaging sub-zone FG%s. A correctness invariant: averaging rates across unequal-volume sub-zones yields a silently wrong baseline. Guarded by a reconciliation test.

**Secondary corner split**:
A left/right corner-3 view (from `SHOT_ZONE_AREA`), shown only when both corners individually clear the volume threshold — surfaces "left corner lover" insights when the data supports them, silent otherwise. **Ships for the launch hero** (both corners clear: L49 / R34); per-corner making carries the small-sample flag.

**Long two**:
A long mid-range two-pointer (~16–24 ft) — the lowest-value shot on the floor. The characteristic way a young wing's selection goes wrong. **Resolved for the launch hero (ADR-0008):** ~46% of his mid-range is long-two (33 attempts in 2025-26, clearing ≥15), so the Mid-Range range split ships. The purpose is *selection transparency*, not a making indictment — his long-two make rate (~45%) is fine; the point is to show how much of his diet sits in the lowest-value band. Band shares are stated on the **diet denominator** (share of all evaluation attempts, league compared on the same footing) — one denominator across the whole table, so parent and child rows sum.

**Shot selection** (a.k.a. **shot quality**):
The expected value of the *zones a player chooses to shoot from* — is he hunting high-PPS shots? Outcome-independent. Answers "is he taking good shots?"
_Avoid_: using "shot quality" to mean whether shots went in.

**Shot making**:
A player's *conversion relative to the zone baseline* — does he beat league expectation in the zones where he shoots? Answers "is he actually good?" Distinct from shot selection.

**Zones view**:
The court's **default** display mode (Zones / Shots toggle; the raw made/missed scatter is the secondary, look-closer view): the six evaluation-zone regions shaded by making delta (player FG% − league FG% per zone) on the **making scale**, titled "vs league average" (ADR-0002), with the scale's legend beside the toggle above the court. Display-only: it re-presents the same `ShotMetrics.zones[]` the table shows (no re-aggregation — ADR-0011), shades all six zones regardless of `included` (inclusion gates the mix view; making is flagged†, never suppressed — ADR-0008), and its drawn regions approximate the data's zone assignments without ever overriding them (ADR-0012). Each zone region is a real button: click/tap opens its **zone detail card**; hover is a visual affordance only (ADR-0027). The mid-range 8–16/16–24 band split stays table-only — no rings on the court.

**Zone detail card**:
The click-opened overlay covering the court (`ZoneDetailCard`) that carries one zone's full story — raw makes/attempts, FG% vs lg, PPS vs lg, diet share vs lg share, Making Δ (the gap of its two displayed FG% anchors — ADR-0023) with the small-sample sentence when flagged, and a mini making-scale bar marking the zone's bin. One interaction model on every device (hover tooltips are invisible to touch — ADR-0018/0027); dismissed by its close button, Escape, or the view toggle, and out of flow so opening it never shifts the page (ADR-0026). It only re-presents `ZoneMetricsRow` (ADR-0011), keyed by the clicked zone's name, never tap coordinates (ADR-0012). The home of raw FG% — the table deliberately has no FG% column (ADR-0018). The Shots view keeps a mouse-hover-only tooltip; on touch the scatter is view-only and the zone table is the accessible data twin.

**Making scale**:
The Zones view's binned diverging encoding of making delta: neutral gray band at ±2.5 pp around league average, symmetric warm (above) / cool (below) arms in 7.5 pp steps, open-ended past ±17.5 — edges are fixed absolute values so the same color means the same delta for every hero and season (ADR-0013). A zero-attempt zone renders unpainted (no data ≠ at league average), and the per-theme colors are governed by tested invariants — label contrast, monotone luminance, gray midpoint — not by fixed hexes (ADR-0014).

**Shot diet**:
The distribution of a player's shot attempts across zones — his attempt share per zone. The raw material of shot selection.
_Avoid_: "shot mix" in product copy — same concept, second name; diet is the product's word (headline labels, verdict copy, table caption).

**Attempt share** (a.k.a. **zone frequency**):
The fraction of a player's (or the league's) shots taken from a given zone. Derived from FGA per zone in the shot data / `LeagueAverages` frame. A player's per-zone attempt shares are noisy in a single player-season; the league's are stable (large N), which is why the league is the benchmark and not the reverse.

**Diet-weighted expected PPS**:
The headline selection number: a player's zone attempt shares weighted by each zone's *league* PPS (his making held at league level, isolating selection). Compared against the same weighting applied to the *league's* zone shares — so the benchmark is the league's own diet, never an arbitrary fixed bar. Surfaces in the UI as **"expected from his diet"** — deliberately the *same label in both headline blocks*, because the number is the hinge of the ADR-0016 decomposition: the output of selection (what his choices are worth) and the benchmark for making (what he should have scored from them). In UI copy, "expected" always means "at league-average shooting"; the making axis is described in prose as *conversion*, never bare "making".

**Making PPS delta**:
The headline making number: actual PPS minus diet-weighted expected PPS — what the player's conversion adds or subtracts with his diet held fixed (ADR-0016). Denominated in PPS (the whole-diet value consequence), unlike the per-zone making delta (FG% points, one zone's conversion); the headline numbers decompose exactly: league diet PPS + selection delta + making PPS delta = actual PPS. The identity also holds *as displayed*: any delta rendered beside its two anchors is the difference of the rounded anchors, never the rounded raw delta (ADR-0023).

**Combined threes**:
The three 3-point evaluation zones rolled up into one line by summing makes and attempts — player and league both, per the zone-rollup rule, never averaged rates. Exists so the making verdict can be stated at a grain the sample supports: each launch-hero 3PT zone is individually small-sample-flagged (49/34/48 attempts) while the combined 131 clear the bar (ADR-0016). Rendered in the zone table as the **3 Pointers** parent row over its three (child) zone rows (whose table labels drop the redundant "3": Left Corner / Right Corner / Above the Break); there is deliberately no paint or all-twos parent — RA vs non-RA is the value-critical distinction inside the arc, and a combined row would average across it.

**Selection benchmark**:
The league-average shot diet. Shot selection is always framed as "vs league average," never "vs positional peers." The comparison is deliberately position-blind (see ADR-0002); position/archetype-adjusted selection is a v2 concern. The tool states its comparison class plainly. Excludes Backcourt heaves (nominal 3-zones with ~0 real value that would distort the weighting).

**Term popover** (a.k.a. **dictionary popover**):
The click-opened definition card behind jargon terms in structural copy (`Term` + the `src/app/glossary.ts` registry, ADR-0052): the term renders as a dotted-underline button in its sentence's own type; click/tap opens a viewport-clamped fixed card — ADR-0027's one-interaction-model, hover affordance only. Definitions re-present this glossary's Language entries in general-reader words — structural product copy, never per-hero claims or numbers, so they carry no verdict-guard obligations. **Prose wraps a term once, at its first reading-order mention** — repeat mentions stay plain (define, don't hand-hold); table column headers are the exception, staying uniformly wrapped per table because a table is a reference surface a reader lands in cold. Wrapped surfaces: headline subtitles, act descriptions, table column headers, creation row labels, the byline's usage segment; the authored verdict stays unwrapped.

**Section title recipe**:
The one header treatment for the page's data sections: a caps title (typeset in the content, never `text-transform`) with 4px tracking, over a gray one-line description bound 4px below — the two headline cards and all four act headers (ZONE BY ZONE, SHOT CREATION, ASSISTED MAKES, FREE THROWS) use it, via one shared CSS rule (`.section-caption`, beside `.headline-banner h2` in `src/App.css`). Every act opens with this header full-width above a shared split layout — visual left, data twin right — under a numbered act kicker naming its cut of the same reconciled season of scoring — `01 · THE WHERE` / `02 · THE HOW` / `03 · THE CREDIT` (cuts of the shots: place, manner, credit) / `04 · THE LINE` (the scoring the shot record excludes) — structural copy that never changes on a hero swap (ADR-0051, as amended). Internal rhythm is a 4/16 scale: 4px binds a thing to its caption (title→subtitle, value→label), 16px separates blocks. Companion rule: dense UI text (cards, table cells, captions, notes) opts into `line-height: normal`, because `:root`'s `18px/145%` computes to a fixed ~26px line-height that inherits into everything — the single most common cause of "loose"-looking UI text here.

**Punctuation style**:
Product copy never uses em dashes — no rendered sentence (component copy, glossary definitions, authored hero copy) may contain "—" as prose punctuation; restructure with a comma, parentheses, or a new sentence instead. The rationale is voice: em-dash-laden prose reads as machine-written. Authored **verdicts** additionally carry no colons or semicolons — the "setup claim: evidence" colon reads as a house tic, and the authoring voice is commas and periods; the remedy is the **period split** (the colon becomes a full stop — "The problem is shot making." is the model), enforced beside the em-dash rule in `src/heroes/heroCopy.test.ts`. Structural copy outside verdicts may still use a colon before a list or an example, where a label genuinely introduces, never as a mid-sentence connector. Structural copy also follows the **product voice** (`docs/voice/PRODUCT.md`, ADR-0071 as amended 2026-12-10): parentheses gloss a unit or an abbreviation ("(pp)", "PPS (lg)") and never hold an aside, and quotes and apostrophes are straight. The curly ones still in structural copy convert surface by surface; authored alt text and computed copy are VOICE.md's to decide. The "—" **no-data placeholder** in data cells and court labels (`EM_DASH` in `src/format.ts`, the assisted-bounds dash) is a glyph, not prose, and stays. Internal docs and code comments are outside the rule.

**Abbreviation style**:
Product copy abbreviates without periods — "vs" (never "vs."), "lg" / "Lg share" / "PPS (lg)" — one form on every surface: headline cards, zone table, chart title, byline. "lg" is for space-constrained data labels only ("expected from lg diet", where the spelled-out word forces smaller type or a wrapped line); running prose always spells out "league". The zone table teaches "lg = league" before the reader needs it anywhere denser.

**Derived payload** (a.k.a. **the typed JSON contract**):
What Python persists and the frontend consumes: `{ enriched per-shot rows + rolled-up zone baseline }`, typed and Zod-validated at the load boundary. Notably it does *not* contain the headline metrics — those are computed from it. This payload is identical regardless of where player aggregation later runs, so the storage contract is not blocked on the compute-location question.

**Zone-point conflict**:
A raw shot row whose `SHOT_TYPE` (the scorer's point value — what the shot was actually worth) contradicts its coordinate-derived zone's point value; the NBA disagreeing with itself, typically a foot-on-the-line call. Unrepresentable at the evaluation grain (zone boundaries are point-value boundaries), so the derive step drops and counts it, and the UI reports the count whenever nonzero — dropped and reported, never guessed into a zone (ADR-0019).

**Matchup**:
A shot's game context from the hero's perspective: the opponent (team abbreviation) and whether the game was home or away. Resolved per shot at the derive step (ADR-0028) — the UI only formats it (ADR-0011), per abbreviation style: "vs OKC" at home, "@ PHX" away. Descriptive context only; evaluation (selection/making) never reads it.

**Usage rate**:
The NBA's official `USG_PCT` for the hero-season: the share of his team's possessions that end with the player's shot, drawn foul, or turnover while he is on the floor. **Sourced, never computed** (ADR-0069): conventional usage math embeds the forbidden 0.44 coefficient, so the product presents the NBA's reported number verbatim — the first number on the page the product cannot verify, fenced by the one fact that is checkable (the source row's FGA must equal the payload's pre-drop season FGA, so the usage figure and the byline's stated frontier describe the same season-to-date record). Descriptive context only, the Matchup stance: role color for reading the verdicts fairly, rendered as a bare byline segment with its definition in the term popover; "usage" is reserved vocabulary, forbidden in verdicts (no claim kind exists). Calibration is definitional only — five players share the floor, so an even share is 20 percent; a computed league-average usage would be a rate average and never ships.

**Deployed payload**:
The committed copy of the derived payload the app actually fetches: `public/data/<player-slug>/<season>.json`, refreshed by an explicit `npm run hero:sync` (ADR-0010) or, for a living season on a green day, by the season loop's data commit (ADR-0057). The third layer of the storage story — raw (append-only, gitignored) → derived (recomputed, gitignored) → deployed (committed). The app reads persisted JSON only; it never calls the NBA API (unofficial endpoint; blocks cloud IPs).

**Aggregation function**:
The single pure function that computes v1's player-side metrics (diet-weighted PPS, making deltas, suppression) over an array of enriched shots. v1 calls it once with all shots — the all-pass case of the filtered subsets v2 will pass. **Resolved (ADR-0009):** its language is TypeScript (`src/domain/aggregate.ts`), closing the call ADR-0007 deferred; as a pure, tested unit it ports back as a contained rewrite, not an architecture change. Its contents are fully specified by the ADR-0008 zone set.

**v1 thesis**:
"Is this player taking good shots?" — answered completely by the two-axis model (shot selection + shot making). This is the whole of v1's claim; the tool states this question and no more.

**Verdict**:
The few-sentence answer to the thesis, stated directly under the title — the answer before the evidence. Authored per season argument (hero copy is configuration, like the hero itself), never computed, and kept honest by committed claim guards (ADR-0017). Its creation why-sentence may use shipped vocabulary only when a matching claim is declared; Case 3 assist language became available in v2.5, free-throw line language in v2.6, and growth language with the growth coda (canonical verdict only — ADR-0061), each optional per hero and each requiring its own declared claim kind. Verdict prose is drafted in the author's voice per the committed voice guide and red-penned samples (`docs/voice/`, ADR-0070) — voice operates inside the rails, never a license for vocabulary or magnitude drift.

**Assist claim**:
An optional authored verdict assertion about assisted makes, backed by shot-context metrics and required to remain true across the full worst-case assist-share bounds. Shipping assist analysis licenses the vocabulary; it does not force every hero's verdict to use it.

**Free-throw claim**:
An optional authored verdict assertion about the hero's line (a line-sentence's backing), asserted against the free-throw aggregation's output and required to hold on both the with-technicals and without-technicals cuts against the league value (ADR-0055's both-cuts discipline). Shipping THE LINE licenses the vocabulary; it does not force every hero's verdict to use it.

**Hero banner**:
The page's poster-scale opening: a black-and-white action image of the hero player carrying the thesis question as the page's `h1` (kicker · question · "↓ the verdict" cue pinned to the banner's bottom edge as the scroll affordance), leading directly into the verdict — ADR-0018's question-first order at poster volume. Its content (image, per-layout focal points, optional `teamLogoPath` team-mark watermark for the wide layout's dark left column) is authored per hero in the hero's config module (`src/heroes/<slug>.ts`), like the verdict; the kicker is season-owned copy carried by each season argument, since it embeds the season string (ADR-0060); its treatment (grayscale filter, wide panel / narrow full-bleed layouts, the display face, the portrait full-viewport landing screen with its graded title zone and glyph halo) is product (ADR-0021, ADR-0020, ADR-0025). The committed image is always a web-sized derivative, never a full-resolution source. Its **alt text** (`imageAlt`) is authored copy in the same sense as the verdict, and takes one house form: the player as subject in the present tense (rises, hangs, extends, falls away), the action that argues the thesis, then the opponent and the jersey and number — never "image of" or "photo of" (describe the play, not the file), and a player rises over a *defender*, never over a team. It says only what the frame shows: one defender is one, and a claim the photo does not support is the same failure as an unguarded verdict claim, minus the test that would have caught it. The banner's reader-facing **credit line** (`imageCredit`, optional) renders in the methodology page's SOURCES section in two forms by what the source states: `photograph by <Name>, <Org>` where a photographer is credited, `photograph via the <Team>` where the team published it with none. A genuinely unknown credit stays absent and renders as "photograph credit pending" — stated, never blank, never guessed (ADR-0071) — while `docs/image-credits.md` keeps the engineering provenance. Team marks use a normalized 1024×1024 transparent canvas with a centered visible mark occupying 58–62% of the longest side; `ingestion/test_team_logo_assets.py` enforces that asset interface so one CSS slot styles every team without per-hero scale overrides, plus a minimum ink-edge ratio so a correctly sized, correctly centered blank (the 2026-08-09 broken-image placeholder that shipped as `was-logo.png` — the record is that asset's entry in `docs/image-credits.md`) fails as content rather than passing as interface; the threshold's derivation lives with the constant in that test, and the remedy for a failure is re-rendering the source, never weakening the bar (ADR-0014's rule, applied to marks).

**Poster banner**:
The hero banner's treatment as one shared component (`src/app/PosterBanner.tsx`, ADR-0094), rendered by every page that leads with a banner: the hero pages (markup unchanged), the team report card, the Jazz home, and the player season pages. Three forms of art: a **photograph**, the hero treatment exactly; **type**, the banner with no photograph, content height in every layout so a phone never opens on a screen of black, the team mark ghosted where the photo would sit; and the **headshot**, the type poster with a player's standard headshot standing at its right edge (ADR-0095). A tool page's banner carries no thesis: the report card's h1 is the score over the night's title, the home's is the team's name over its season and frontier (ADR-0087).
_Avoid_: borrowing a photograph from another game or season to fill the banner.

**Game photograph**:
A report card's banner photograph (ADR-0094): authored config in `src/teams/gamePhotos.ts`, keyed by game slug, never payload; optional, and only ever a frame from that game, since its alt text describes the night. Added by PR after its game publishes (`npm run game:photo`, which stubs the entry for a person to author), credited on its own card under the banner and in its share card's corner, and drawn into that share card by the one redraw a photo PR makes, which the share pages' alt text then names in the shot chart's place. Held by a tripwire (`gamePhotos.test.ts`) until authored, committed, and drawn.

**Hero index** (a.k.a. **the directory**):
The directory of arguments at `/arguments`, a reserved route (the site root until ADR-0087 gave the root to the Jazz home): the first hero as a full-width **headshot marquee** (the home team's arguments first, every hero with a season argument naming its page, then everyone else, each group in registry order — first place is the cover story) over a name-only rail of everyone else on file, each figure the player's standard NBA **headshot** (a transparent-PNG cutout on a controlled dark ground, `headshotPath` in the hero config, the committed `img/<slug>-headshot.png`) with the player's *name* as the copy — the directory answers *who is on file*; the action poster and the thesis stay the hero page's argument (ADR-0065). Each figure links its hero's canonical argument at its `/<slug>` alias (one entry per hero, however many season arguments it carries — ADR-0060), all served by one deployment (ADR-0022). A directory of *arguments*, deliberately not a switcher (ADR-0018): heroes are never view-state under one page, and navigation is plain full-page links (the marquee and rail, the site navbar's wordmark, plus the shared footer's Arguments link on every other page). Between the marquee and the rail sits the **blurb**: one line stating what the site is, closing with a cue link to the methodology page (ADR-0071) — the directory's whole self-explanation, deliberately not a deck under the wordmark. Everything reads straight off the **hero registry** (`src/heroes/registry.ts`, the single source of hero truth — the index, router, sync script, and per-hero guards all consume it), so registering a hero is what publishes its face here. The marquee's meta eyebrow (team · number · season) is derived from the authored kicker (`indexMetaOf`), never authored twice.

**Site footer**:
The shared sign-off on every page (ROADMAP launch item 4; re-formed under ADR-0071), rendered as a sibling of `<main>` so it is a real `contentinfo` landmark. Three registered zones: **utility links** left (the **Arguments** link to the directory, the methodology page), the **tagline** dead-center on every page regardless of which utilities render, and the **outward links** right (the social row and the contact address — outward links live here and never in the navbar, ADR-0065). One ring grammar carries both flanks: a 44px bordered icon target in footer gray warming to white. One adaptive rule, so a lone unlabeled glyph never floats: a utility **alone** in its zone spells itself out as a labeled pill (the ring recipe stretched), while utilities in company compress to icon rings. Which utilities render is the page's own fact: neither the directory nor the methodology page ever links to itself (ADR-0087 moved the directory to `/arguments` and turned its old way back, "All players" to the root, into the Arguments link).

**Site navbar** (a.k.a. **the wordmark**):
The one persistent chrome on every page (ADR-0065): a fixed bar carrying the site's name, **Good Shots**, as a plain anchor to the site root (the Jazz home since ADR-0087) — transparent with halo-guaranteed ink over the poster banner (the bar is fixed, never in flow, so the portrait banner still owns exactly the first viewport — ADR-0025), gaining a blurred solid ground once scrolled. Deliberately nothing more: no hero list, no menu, no view state — a navbar dropdown would be the switcher ADR-0018 forbids. The wordmark sets in the sans face (ADR-0020: the display face stays at poster scale).

**Methodology page**:
The site's one self-explanation surface (`/methodology`, ADR-0071): structural copy explaining the model, the honesty rules, the data story, and the verdict stance, re-rendering the dictionary popovers' glossary registry whole as its vocabulary section (one source, so the page can never disagree with a popover) and closing with the SOURCES image credits. Reached from the directory's **blurb** (the one line of self-explanation between the marquee and the rail) and from a Methodology link the shared footer carries on every page; the page itself never links to itself. Never per-hero claims or numbers — no verdict-guard obligations, exactly like the glossary it re-presents. `methodology` is a reserved route: a hero slug may never collide with it (registry coherence guard).

**Season argument**:
A hero-season shipped as a complete argument: its own page at its season permalink, an authored verdict with colocated guard claims, and all four deployed payloads. The unit of the directory — a hero is an ordered set of season arguments with exactly one canonical (ADR-0060). "Argued" is a real qualification: a season with data but no shipped argument (Cody's 2024-25) is not a season argument.

**Canonical season**:
The season a hero's `/<slug>` alias renders — the hero's current argument. Recorded explicitly in the hero's registry entry (`canonicalSeason`) and moved only by a flip PR (ADR-0059/0060); the season loop never touches it. The hero's directory entry links the canonical alias.

**Season permalink**:
The stable per-season URL `/<slug>/<season>`, existing from the day its season argument ships and never changing meaning afterward. `/<slug>` is the **canonical alias**: it renders the canonical season in place (never a redirect), and the flip moves which season that is (ADR-0060).

**Season-argument scaffold**:
The generated starting state of a season argument (`npm run hero:scaffold -- <slug> <season>`, ADR-0063): mechanical fields real (the slug, the player name read from the shot payload's `_meta`, the verbatim thesis, the conventional banner and headshot paths, the registry entry — a new hero module when absent, a `seasons[]` append when present), every authored field a `TODO(scaffold)` sentinel, and the season's guard file as structure only — empty claim arrays, no thresholds, nothing read from the payloads. Scaffolding removes transcription, never authorship: it drafts no verdict prose, no claim, no crop judgment (ADR-0017's boundary, extended). It hard-fails unless all four derived payloads resolve, never overwrites anything that exists, and leaves flip-PR bookkeeping (the canonical move, `season.config.json`, vocabulary graduation) human.

**Authoring tripwire**:
The guard test that keeps a scaffold unmergeable until authored (ADR-0063): one shared pure helper asserts that no `TODO(scaffold)` sentinel remains in any authored field and that every referenced image asset exists on disk — the banner photo, the directory's headshot (ADR-0065), and the optional team mark. It runs on clean clones (outside the payload `skipIf`) in every hero's guard — so an unauthored season argument, a forgotten photo, or a mistyped image path is a red suite, never a shipped page.

**Hero add** (a.k.a. **the add recipe**):
The one-command orchestration of a completed-season hero add: `npm run hero:add -- "<Player Name>" <season>` chains the standing recipe end to end — the raw pulls (shots, tracking, league totals, each skipped when its artifact exists), the four derives, completing the shared play-by-play corpus (only the missing game pairs), the season-argument scaffold, the headshot fetch, the share-card generation (ADR-0067), `hero:sync`, and the closing `hero:report` (ADR-0066). Resumable by construction: the rerun of a failed add continues where it left off, re-pulling nothing. It automates acquisition and mechanical assets only — on success the suite is deliberately red on the authoring tripwire, and the judgment work (banner, verdict, claims, credits) stays human (ADR-0063's boundary). Local-only like every pull; a living season belongs to the season loop, never this command.

**v2 thesis**:
"How does he create his shots?" — the second act, shipped: Case 2 creation contexts at the bucket grain, three families (see Context family; ADR-0030 plus the v2.1 defender fast-follow). Stretch: assisted/unassisted via Case 3 play-by-play reconstruction (v2.5).

**Shot creation**:
Assisted/unassisted + catch-and-shoot/pull-up + clock/contest context. Case 2 tracking evaluates catch/pull-up, clock, and contest at the aggregate context grain; Case 3 play-by-play adds official assist status for made shots, but does not identify Case 2 tracking contexts per shot (ADR-0033). Approximate per-shot clock was independently gated and omitted from v2.5 (ADRs 0034/0047/0050).

**Creation context**:
The pre-aggregated category describing how a shot came to be — catch-and-shoot, pull-up, a shot-clock band. The unit of v2.0's creation evaluation, assigned by the NBA's tracking dashboards, never derived per shot. v2.5 adds official assist context at the shot grain without manufacturing any of these Case 2 labels.
_Avoid_: "bucket" in product copy — engineering shorthand for the same concept, fine in code and ADRs.

**Context family**:
One partition of a player's attempts along a single tracking dimension. Three ship: **General** (product grain: two-tier — inside 10 ft, where the NBA classifies no creation, vs **jumpers** 10 ft and out, the summed catch-and-shoot / pull-up / other parent whose children refine how the jumper was created — ADR-0031), **Shot Clock** (product grain: three bands — Early 24–15 / Average 15–7 / Late 7–0), and **Closest Defender** (v2.1; product grain: Tight 0–4 / Open 4–6 / Wide open 6+ ft, from the NBA's four distances). Finer grains always roll up by summing makes and attempts, never averaging rates. A family's contexts sum to the season's attributed attempts. Dribbles and touch-time are rejected as restating General (ADR-0030).

**Product grain**:
The grain a context family renders at, computed in the aggregation by summing makes and attempts from the finer grain the payload persists — never by averaging rates (ADR-0004), and chosen so every rendered band clears the small-sample bar (the combined-threes pattern, ADR-0016). The payload always keeps the NBA's grain, so retuning a product grain is an aggregation change, never a schema bump. Current product grains: General's two tiers (inside 10 ft / jumpers), Shot Clock's three bands, Closest Defender's three bands.

**Creation diet**:
A player's attempt shares across one family's creation contexts — the creation analog of shot diet, benchmarked against the league's creation diet (the selection benchmark's stance: position-blind, comparison class stated plainly).

**Creation payload**:
The second typed contract, parallel to the derived payload: per-family player contexts plus the rolled-up league creation baseline, metric-free, with its own schema version and golden (ADR-0030). Deployed beside the shot payload and required for every registered hero.

**Shot context payload**:
The third typed contract: exactly one normalized Case 3 context row for every post-drop shot, matched by shot identity. It carries statuses, evidence kinds, and typed failure reasons—not raw NBA event prose—while keeping Case 1 shots, Case 2 creation contexts, and Case 3 reconstruction separate.

**Shot identity**:
The exact cross-source identity of a shot: NBA game ID plus game event/action number. Time, location, player, and result confirm an identity match; similarity on those facts never creates one.

**Event match status**:
The Case 3 linkage state of a shot: matched, missing game, missing event, duplicate event, or contradictory event. It is independent of assist status because a miss can lack an event while still having no applicable assist question, and a matched make can still have ambiguous assist evidence.

**Assist status**:
A four-state classification of a shot: **assisted** or **unassisted** for classified makes, **not applicable** for misses, and **unknown** when a make cannot be matched or classified safely. Unknown is a coverage failure, never evidence that the make was unassisted.

**Unassisted make**:
A made field goal for which the official scorer credited no assist. It is not synonymous with self-created, solo, or without teammate help; assist credit measures one attribution rule, not the whole possession's creation.

**Assist evidence**:
An explicit official scoring credit attached to a made-shot event, supplied by a stable structured field or a narrowly parsed NBA event description. A prior pass, nearby event, or plausible basketball sequence is not assist evidence.

**Assist reconciliation**:
The exact per-team, per-game equality between assist credits parsed from play-by-play and the official `BoxScoreTraditionalV3` assist total. The box score validates the parser but never supplies or repairs a per-shot classification.

**Assist coverage**:
The share of made shots whose assist status is classified as assisted or unassisted. Unknown makes remain in the full made-shot denominator and bound the true assisted share rather than being silently discarded.

**Assisted share of makes**:
The observed fraction of classified made field goals credited with an assist for the stated hero-season. It has no league baseline or small-sample ability claim; visible denominators and worst-case source-coverage bounds carry its honesty.

**Assisted-make zone grain**:
The existing shot-zone hierarchy reused for assist analysis: all makes, the six evaluation zones with their established refinements, and the combined 3 Pointers parent. Thin child zones remain visible with their denominators, while authored claims use a broader data-supported parent grain.

**Estimated shot-clock remaining**:
The approximate time left on the shot clock when a shot occurred, reconstructed from Case 3 event timing, possession changes, and reset rules. It ships only when the reconstruction exactly reproduces the authoritative six-band tracking totals for every current hero, and is never presented without approximation language. The completed-season Stats V3 source adopted for v2.5 does not preserve enough possession/reset state to attempt that gate safely, so estimated clock is absent from the v2.5 contract and UI (ADR-0050).

**Creation PPS**:
Points-per-shot within a creation context, computed from that context's 2PT/3PT makes and attempts — creation speaks the same value unit as everything else (PPS, never eFG%).

**Unattributed attempts**:
Attempts a context family fails to cover *within the tracking universe* (the family's sum measured against the tracking Overall). Counted and reported whenever nonzero, never guessed into a context (ADR-0030). Distinct from the tracking shortfall, which is the source-level gap between the tracking Overall and the official season; a family disagreeing with its own source's Overall is corruption and hard-fails.

**Tracking shortfall**:
The measured size of a hero-season's cross-universe gap: pre-drop season FGA (official) minus the tracking Overall. Zero for most hero-seasons; nonzero only where the season crossed an NBA tracking outage (`season.config.json`'s registry is the live list — ADR-0030, as amended). Persisted in the creation payload, reported in the UI whenever nonzero, and pinned **per outage game** in that registry — one source of truth read by the deployed-pair guard (which asserts the season sum) and by the season loop's coherence check (which needs the per-game grain at mid-season frontiers). Pins are earned only by a characterized outage and move only by PR — the loop never auto-pins or auto-unpins (ADR-0058, as amended) — and a characterization is a bisected localization to specific games (`ingestion/localize_shortfall.py`, ADR-0072), never co-occurrence with a known outage night. A negative shortfall (tracking exceeding the official record) is contradiction, not outage, and hard-fails the derive. Context shares keep the official denominator, so a gapped hero's shares visibly sum short by exactly this reported margin.

**Shot creation section**:
The hero page's second act (ADR-0031): after the court and zone table close the two-axis argument, this section backs the verdict's why-sentence. Its visual is the **creation value chart** — a PPS dumbbell per creation context, his value vs the league's on one positional axis (no color scale, no tooltips; the making palette belongs to the making axis alone); the tiny 'Other' residual is table-only — a classifier gap, not a creation category, its attempts inside the jumper parent — and a charted context under the volume gate's 15-attempt inclusion bar draws only the league dot, the table carrying its numbers. The creation table is the accessible data twin and the home of the diet shares — deliberately not charted, because the diet cut largely restates the zone story. Both real jumper-kind rows (catch-and-shoot and pull-ups) carry the **three-arrival annotation** ("N of his M threes"), the bridge between the creation story and the zone table's three-point verdict — both slices shown so the split is verifiable, not one-sided; the tiny Other residual's threes stay in the total without a line of their own.

**Assisted makes section**:
The distinct Case 3 subsection at the end of the Shot Creation second act: hero-only assisted-make evidence by the established zone hierarchy. It never shares a chart or comparison language with the league-relative Case 2 creation contexts, and per-shot assist details remain available in the Shots view.

**Assisted-share plot**:
The Assisted Makes section's bounded-share dot plot: each zone's classified assisted share is a dot, and unknown makes widen a minimum-to-maximum interval over all makes. The interval represents source coverage only, not statistical confidence; the table is the complete numerical twin.

**Assisted-makes presentation**:
The Assisted Makes product surface suppresses the Unknown / Coverage / Bounds table group when every displayed row has complete classification, and restores the whole group when any unknown make exists. Attempt-empty refinement rows are omitted until data makes them informative. The underlying coverage metrics and worst-case bounds remain part of the domain and authoring contracts in both states (ADR-0043).

**Trip** (a.k.a. **trip to the line**):
The free throws awarded to a player from a single non-technical foul, shot as one visit to the line — the unit of free-throw analysis, reconstructed from play-by-play events. A trip carries its free-throw makes and attempts and a trip class recording how it arose. Technical free throws are never trips.

**Technical free throw**:
A free throw awarded for a technical foul, shot by a designated shooter rather than earned by the shooter's own play. Excluded from trips and from all free-throw evaluation; counted and reported whenever nonzero (the backcourt pattern). Real points, never evidence about shot selection or foul generation.

**Trip class**:
The classification of how a trip arose — shooting foul (two or three free throws), bonus, and-one, flagrant, away-from-play, transition take, clear path — assigned from the causing foul event, never guessed. Every trip carries exactly one class, the classes partition non-technical free throws, and each class belongs to one of two tiers: attempt-equivalent or add-on.

**Attempt-equivalent trip**:
A trip that ends the possession in place of a field-goal attempt: the shooting-foul trips and the bonus trip. The tier a future scoring-attempt model would add to the attempt denominator alongside FGA.

**Add-on trip**:
A trip whose points land on top of a scoring attempt or possession that already stands: the and-one trip (its made shot is a counted attempt) plus the flagrant, away-from-play, transition-take, and clear-path trips (the fouled team keeps the ball). Add-on free throws raise points scored without adding an attempt.

**Shooting-foul trip**:
A trip awarded for a foul on an unmade shot: a field-goal attempt the scorer never recorded, replaced by two or three free throws. The free-throw count is the only surviving record of the denied attempt's point class (two free throws for a two-point attempt, three for a three); no zone or coordinates exist for it.

**Bonus trip**:
A trip awarded for a non-shooting foul while the fouling team is in the penalty. Attempt-equivalent on possession semantics (the possession ends at the line) even though it is drawn away from the act of shooting; whether it speaks for shot selection is a copy decision the taxonomy deliberately leaves open.

**And-one trip**:
The single free throw attached to a made, counted field-goal attempt ("and-1" acceptable in data labels). The one trip class with a shot identity: its made shot exists in the shot payload, so and-one trips inherit that shot's zone.

**Free throw payload**:
The fourth typed contract: per-trip rows (trip class, free-throw makes and attempts, the and-one's shot identity) plus the technical free-throw count and the league free-throw baseline, metric-free, with its own schema version and golden. Deployed beside its three siblings and required for every registered hero.

**FTA rate**:
Free-throw attempts per field-goal attempt — the foul-generation headline, hero vs league on identical semantics: all free throws (technicals included, because league totals cannot exclude them) over pre-drop season FGA. Coarser than the trip taxonomy but exactly comparable; a generation claim must also survive the hero's own without-technicals cut.

**Free-throw conversion**:
Hero FT% against league FT% — the making axis's analog at the line, on endpoint-parity semantics: technicals included in numerator and denominator on both sides, because league totals cannot exclude them. Carries the shared small-sample flag on free-throw attempts; per-class conversion (an and-one's single free throw) flags early and often. A conversion claim must also survive the hero's own without-technicals cut.

**Scoring attempt**:
_Future vocabulary, reserved:_ a field-goal attempt or an attempt-equivalent trip — the denominator of the eventual widened decomposition that prices free-throw generation into shot selection. Recorded now so copy never improvises a synonym; no product surface may use it until that model ships, and its league comparison requires an exact league trip count (league-wide play-by-play), never an estimator. In verdicts the reservation is enforced: the term sits in the lexicon's unshipped list (ADR-0029's tripwire), forbidden regardless of claims.

**FT points share**:
The share of a player's (or the league's) points scored at the line, technicals included on both sides. Exact from box-score arithmetic; the plainest statement of how much scoring the shot chart cannot see.

**Expected points per trip**:
A trip's value at a stated conversion: two (or three) free throws times free-throw percentage. At league conversion a two-shot trip prices at more points than any zone on the floor — the number that lets copy weigh a drawn foul against a taken shot in the product's one value unit.

**Free-throw section** (a.k.a. **THE LINE**):
The hero page's fourth act (04 · THE LINE): the points his fouls created, on attempts the shot chart never counted. Its visual column carries the **line-vs-floor chart** — the creation act's dumbbell grammar on the points-per-attempt axis: points per trip for the two-shot and three-shot trip classes, his conversion vs the league's, with the league zone-baseline PPS drawn as labeled reference ticks so a trip's value reads against the floor's — over the **season line** (FTA rate, FT points share, free-throw conversion, each vs league) as a border-separated stat coda, so chart and table share the acts' common top register. The dot floor and the small-sample flag count free-throw attempts, at the shared constants. The table twin is the tier-grouped trip taxonomy, whose per-class statements stay hero-descriptive; classes the hero never drew are omitted until data arrives, with a charted class at zero disclosed in a note. No fifth headline card; a hero's verdict may add a guarded line-sentence, never must.

**Growth**:
Season-over-season movement in a hero's vs-league residuals — selection Δ, making PPS Δ, per-zone diet-share gap and making Δ — each season measured against its own season's league baseline, so league drift nets out (ADR-0061). Never movement in raw rates: a raw cross-season comparison conflates player change with league change.
_Avoid_: reading "growth" as necessarily positive — the coda shows movement in either direction; the authored growth-sentence says which.

**Growth coda** (a.k.a. **SEASON OVER SEASON section**):
The canonical page's closing cross-season section — deliberately outside the numbered acts, whose kickers name cuts of one reconciled season (ADR-0051); the coda is the one thing on the page that is not. Rendered iff the canonical season has a prior argued season, from flip day, with no added maturity bar (gate-pass is the bar; † flags and the frontier byline carry thin-sample honesty). Scope: the two-axis spine plus the zone grain, which also bounds what a growth-sentence may claim. Form (ADR-0062): a season-pair dumbbell per zone on the diet-share-gap-vs-league axis, over the spine movement as a border-separated stat line, with a table twin carrying both seasons' full zone grain. Structural copy only; it links the prior season argument.

**Growth claim**:
The claim kind backing a growth-sentence (the verdict's optional cross-season sentence): assertions consume both seasons' deployed payloads and assert the movement itself, never two static per-season facts a reader must subtract (ADR-0023's displayed-anchor discipline applies to the movement). Legal, never mandatory; canonical verdict only — the prior season's verdict stays frozen verbatim at the flip, present tense and all. On a living season growth claims move daily and live under claim headroom and halt-and-rewrite.

**Prior argued season**:
The growth coda's comparison side: the hero's most recent earlier season argument. Both sides of the comparison passed all five gates by construction — argued status is the gate provenance; an unargued season never qualifies, however its data looks.

**Comparison window**:
One side of a comparison: a player-season constrained to an inclusive date interval — a full season is the unconstrained case. Windows do not inherit hero eligibility (ADR-0075): a non-empty window renders, with honesty carried locally — a zone below 15 attempts is marked too thin for a stable selection reading, making below 50 attempts keeps the standard uncertainty flag, and attempts stay visible beside every flagged value. A flag never deletes a zone or vetoes the comparison.

**Comparison**:
A side-by-side shot-profile evaluation of two comparison windows — how the windows differ in shot selection and shot making, never why they differ, who is better overall, or what caused a change. Two modes over one model: player comparison and within-season comparison (UI mode labels **Players** and **Before & since**). Every included section evaluates both sides over the exact comparison windows, deferring a section until its source contract is date-grained rather than falling back to season totals (ADR-0073); free throws ship in Players mode only, where the full-season windows are exactly the season-total contract, and stay deferred in split mode until a date-grained free-throw contract exists (ADR-0079); a valid comparison is fully reproducible from its URL with no server state (ADR-0076).
_Avoid_: "Timeline" as a mode label (the page shows no chronological series), and causal event labels ("before/after the trade") in product claims.

**Player comparison**:
Two distinct registered players in one shared NBA season — each side's full-season window over its own deployed shot payload, plus its deployed free-throw payload for THE LINE section (ADR-0079). Their evaluation-zone league baselines — and their league free-throw lines — must be identical before one is shared; a mismatch is a plain contradiction, never permission to choose one silently.

**Within-season comparison**:
One player in two non-overlapping windows from one season, partitioned at a split date. Both windows keep every available game — complete natural windows, never trimmed to matched game counts, with visible game/shot/attempt counts disclosing unequal precision (ADR-0077) — and both are measured against the same full-season league baseline, labeled with its season, so residual differences are attributable to the player's two windows rather than a moving ruler (ADR-0074).

**Split date**:
The first date in the right-side window of a within-season comparison; the left window ends the day before it. The partition is exact: left is `gameDate < split`, right is `gameDate >= split`, both sides non-empty, together reproducing the payload's complete shot set.

**Zone call** (**Diet lean** / **Making edge**):
The comparison scoreboard's per-zone, per-axis statement of which window a zone favors (ADR-0078). **Diet lean** names the window taking the larger displayed attempt share (a preference); **Making edge** names the window with the higher displayed making Δ (a result against the league) — "edge" is never claimed on the diet axis. A call decides and prices its margin on the gap of the two displayed anchors (ADR-0023), reads as **even** under 1.0 display units, and inherits † from either window's corresponding flag (ADR-0075). Margins render unitless beside the anchors they subtract; the notes name the units (share points, FG percentage points — never "%", which would misstate a point difference as a relative change). Calls are zone-and-axis scoped: no surface aggregates them into an overall grade.
_Avoid_: "winner", "better", or any whole-comparison framing — the page is a tool, not an argument.

**Line call** (**Draw edge** / **Conversion edge** / **Reliance lean**):
The zone call's grammar at the free-throw line (ADR-0079), one call per season-line card in a player comparison. **Draw edge** names the side with the higher FTA rate and **Conversion edge** the side with the higher FT% — both results against the league — while **Reliance lean** names the side with the larger FT share of points, a scoring mix with no better direction, so it never claims an edge. Same mechanics as every call: decided and priced on displayed anchors, even under 1.0 display units, † inherited from either side. Calls live only at the season line, where full-season free-throw samples support them; the trip taxonomy carries no per-class calls (most classes sit under the 50-FTA bar, and flagged chips everywhere would be noise, not answers).

**Split trip**:
A single foul's free throws divided between players — injury or ejection mid-trip, or a substitute shooting for a hurt teammate (ADR-0053 as amended). Neither fragment is a trip: a fragment is not a complete visit, and a substitute's free throws are not earned by his own play, so split free throws are counted and reported beside technicals and never price into points per trip or foul generation.
_Avoid_: calling a fragment a trip, or labeling substitute free throws technical.

**Fouled during a make**:
The earned one-free-throw trip class (ADR-0053 as amended): a player fouled by a common foul during a teammate's successful field goal shoots one free throw. Add-on tier — its point lands on a possession that already scored — and never linked to a shot: the make belongs to the teammate.

**Game card**:
A retired per-game tool page (`/game/<player-slug>/<date>`, ADR-0086) that presented one player's night as priced facts: expected points from his diet (his attempts priced at the season's league zone rates), points scored on those attempts, and their difference as conversion, with THE CREDIT and THE LINE as chips and a drill-in **receipt** itemizing every attempt and trip down to the box total (technical free throws as their own line whenever nonzero, so the receipt always reconciles). A tool, not an argument: computed numbers and structural copy only — no verdict, no grades, and no ability estimate; selection is priced, conversion is what happened. Creation never appears at game grain. Status: unlinked from the directory since the Jazz-site integration (2026-09-24), replaced by the **player's night** (ADR-0096, 2026-10-31), which keeps the receipt and the two chips, and retired 2026-11-01 (Stage 4's second PR, `docs/plans/jazz-home-transition.md` decision 9): the card page, the landing, and the game-log contract are deleted, and `vercel.json` forwards `/game` to the site root and the three Jazz heroes' 188 card URLs to their nights. The other eight heroes' card URLs fall to the directory's unknown-path note, since the game files cover Jazz games only. Only the registered heroes' game-log files ever merged; they remain in git history, and the league card roster's files are preserved under the git tag `archive/proto_GameCard`.
_Avoid_: "game grade" — no surface grades a game, and no card aggregates its facts into one mark.

**Game-log payload**:
The retired game cards' typed contract (ADR-0086, retired with them by ADR-0096 on 2026-11-01): one committed file per card-roster player-season, carrying each game's shots (zone, point value, made, period, assist status), trips, technical free-throw count, and box-line subset, with the season's league zone-PPS table embedded so every file is self-contained. Born DB-native, exported from the record store with no file derive; for registered heroes it had to agree at game grain with the three deployed siblings. The night reads the game file instead (ADR-0088), so nothing replaced it.

**Card roster**:
The retired membership rule for game cards (ADR-0086, retired by ADR-0096): every player at or above the season FGA bar (300, `CARD_ROSTER_MIN_FGA`, deleted with the cards) plus every registered hero. On the team surface every subject box line has a night, so no roster rule replaced it.

**Shot spine**:
The v1 build increment: pull `shotchartdetail` for one player/one season, validate and enrich each shot into a typed shape, render it on a half-court. Descriptive only. Ships combined with the zone-baseline evaluation layer — the bare descriptive version is an internal checkpoint, not a shipped product. **Shipped (2026-07-09):** the chart landed together with the headline selection banner and per-zone making table (`src/chart/`, `src/app/`) — never bare; the zone-shading evaluation overlay (the **Zones view**) followed on `feature_ZoneShadingEval`.

**Raw artifact**:
One verbatim blob of a `shotchartdetail` response (player shots + `LeagueAverages` frame), stored exactly as returned. Keyed per **(player, season, pull-date)**. Self-describing: records at minimum its pull-date and games-included (or date-range), so a blob's contents are knowable without re-deriving.

**Raw play-by-play artifact**:
One verbatim NBA Stats `PlayByPlayV3` response for a completed game, stored once by game ID and pull date and shared by every hero and team that reads that game. It is the sole v2.5 Case 3 source; a missing game is an explicit coverage failure, never permission to substitute a different play-by-play feed silently (ADR-0050). A response with no actions, pulled before the feed filled in, is not one: the puller never writes it, and the loop counts its game as missing (ADR-0058 as amended 2026-12-02).

**Raw game-validation artifact**:
The verbatim NBA Stats `BoxScoreTraditionalV3` response paired with a raw play-by-play artifact. It is a reconciliation oracle for official game totals, not an alternate source of per-shot events.

**Pull unit**:
The source's natural response grain: a season for `shotchartdetail`, and one game for Case 3 play-by-play. A source response is stored whole rather than decomposed into an invented storage grain.

**Snapshot**:
A single dated raw pull for a (player, season). A completed season has exactly one; an in-progress season accrues several.

**Season state**:
Whether a season is **completed** (immutable — pulled once, one snapshot; the whole of v1's storage behavior) or **in-progress** (mutable — re-pulled on demand, each pull a new dated snapshot, never overwriting). An in-progress season a hero is designated live for is a **living season**: pulled daily by the season loop and published only at its reconciled frontier (ADR-0057/0058).

**Append-only raw layer**:
The raw storage layer is append-only from day one: new snapshots are added, never overwritten. It is mirrored off the dev machine to a private R2 bucket after every season-loop session, copy-only and immutable, so the backup inherits the same rule (ADR-0006, as amended). Derived data recomputes from the latest snapshot for a (player, season). v1 does *not* build snapshot-selection, re-pull scheduling, or diff/merge logic — with one completed-season snapshot, "latest" is trivial. The key carries pull-date so the later live-season demo needs no storage refactor; the machinery that consumes multiple snapshots is deferred until that demo needs it.

**Team surface**:
The Jazz page family (docs/plans/jazz-surface.md, docs/plans/jazz-home-transition.md): the site root and `/jazz`, both the canonical season's **home** (ADR-0087), `/jazz/<season>` for any registered season in the same layout, each game's report card, each player's season page, and each player's night. The home opens on the **season banner** (name-led: the season and its frontier over the team's name; an authored per-season photograph, credited in SOURCES, or the type poster) and runs in numbered acts: the latest game as a tile with the three before it, the **featured players** over a name rail of every other shooter, the season's quadrant, the season's pair and zone by zone, the game ledger, and the arguments. Its share card is the static **season card**, the team mark where a hero card's headshot stands. A **tool**, the class ADR-0075 opened for the comparison page, never an argument: structural copy only, no verdict, honesty carried by visible counts and local flags, rendering from the first game of the season (ADR-0081). Hero pages for Jazz players stay complete arguments at their own URLs and are linked, never duplicated.
_Avoid_: "team verdict", "team grade", or any whole-team claim.

**Featured players**:
A season home's headshot cards (ADR-0087): authored per season in the team registry (`homes[season].featured`, display order) and guarded equal to the season's arguments, living (`season.config.json`'s hero seasons for a player on the team) and frozen (season arguments whose `teamPage` names the team). Each card carries his priced shots and his season-to-date pair with the making flag, links his season page, and states his argument in one structural line ("2026-27 argument published" or "No 2026-27 argument yet"). A featured player with no shot yet keeps a named card reading "No shots yet", unlinked, since he has no page.
_Avoid_: hiding a featured card, or linking a card straight to the argument (his season page links it).

**Player season page**:
A team player's season on the team surface (ADR-0095): `/jazz/<player-slug>` for the canonical season, `/jazz/<season>/<player-slug>` for any registered one, for every player with a shot for the team that season. The headshot banner, his season pair, then his games on the quadrant (each against its own pre-game ruler, so a dot equals his line on that game's report card), his season zone by zone with local flags, and his game log; each row and each dot opens his **player's night** in that game (ADR-0096). A tool page; his argument, when he has one, is linked both ways ("Game by game" on the argument). His **slug** is his name folded (lowercase, diacritics and punctuation dropped), the rule hero slugs share.
_Avoid_: a page for a player with no shot, or a game number computed any way but his slice under that game's ruler.

**Player's night**:
One team player's game on the team surface (ADR-0096): `/jazz/<game-slug>/<player-slug>` for every subject player with a box line in a published game, his appearances without an attempt included, read from the game payload and priced against the game's own pre-game ruler, so its two numbers are his dot on his season page and his line on the report card. The headshot banner, his box line linking up to his season page and across to the report card, then one poster block: the two answers at player grain, THE LINE and THE CREDIT as unpriced counts, his court, and the **receipt** behind a drill-in (every attempt and trip in game order down to his box points, heaves and zone-point conflicts struck, technical and split free throws on their own lines); last, his season so far on the quadrant, this game ringed. A tool page; its share page shows the game's card. It replaces the **game card**.
_Avoid_: a night for an opponent, pricing a trip (the ruler carries field-goal rates only), or a quadrant that runs past the game.

**Team shot payload**:
The fifth typed contract (ADR-0082; `public/data/_teams/<tricode>/<season>.json`, `src/domain/teamShotPayload.ts`): every shot every player took for the team in the season, from one team-wide `shotchartdetail` pull, as the hero contract's enriched shot row plus player identity, in chronological order, with the rolled-up league baseline and the session's roster. No usage field. Fenced by the **box oracle**: per game, per player, pre-drop rows equal the box-score FGA, so a game without its pbp/box pair can never be in the payload. One grammar (`ingestion/team_payload.py`) behind two sources, the file derive (`derive_team_payload.py`, the golden path) and the record-store export, held to byte parity. Team rows live in the store's existing `shot` table; a hero's rows arrive from both his pull and the team pull and must agree.

**Game ledger**:
The team surface's per-game record (ADR-0084; `aggregateTeam`'s `ledger`, rendered by `TeamLedgerTable`): one **game row** per published game, newest first, its date linking the game's report card. Every row's box facts are read from the season index (ADR-0087): opponent and home or away, both scores, and the team's field-goal and free-throw lines from the index row's box team line. The headline decomposition per game is never persisted: the page computes it by the unchanged aggregation over that game's slice of the team shot payload, under that game's own ruler from the index (ADR-0089), so a row shows its card's numbers. Oracles at the page's load boundary: the index's game set is the payload's, each game's box FGA is at least its payload rows, and the box FGA summed over the games equals the payload's pre-drop total. The **ledger facts** contract that once carried these rows (`<season>.ledger.json`) retired 2026-10-29 with its producer (ADR-0084 as amended).
_Avoid_: per-game zone shading or any per-game vs-league zone reading (counts only; no zone clears the 15-attempt bar in one game), running averages, streaks.

**Team report card**:
The page a team game publishes as (`/jazz/<game slug>`, `src/app/ReportCardPage.tsx`; layout chosen 2026-10-14 from a three-variant prototype, restyled 2026-10-29 by a second, ADR-0094): the **poster banner** with the score and the night's title, then numbered acts in the hero page's recipe: 01 · THE NIGHT, the game quadrant with the two answers, **Good shots?** and **Did they fall?**, beside it; 02 · THE FLOORS, both teams' courts over one zone-count table; 03 · THE TERMS, both teams on the same terms in one table; 04 · THE PLAYERS, each player's line, his name opening his **player's night**; and the ruler in one structural line with its game count. A tool page: every number is `aggregateShotMetrics` over the game payload's rows under its pre-game ruler (`src/domain/reportCard.ts`), every directional word is computed copy, and season ranks join the answers only from `SEASON_RANK_MIN_GAMES` games. The quadrant and the ranks stop at the game itself, so a shared card never moves.
_Avoid_: "grade", or crediting either defense for what the table describes.

**Game quadrant**:
The report card's lead chart: selection delta across, making delta up, one dot per game from its own card (each priced against its own pre-game ruler), the game highlighted, every dot a link to its card. On a player's season page and his nights the same chart plots his games, each dot opening his night (ADR-0096). The prior season's games sit behind as faded dots when that season is published, comparable on the same axes because every dot carries its own day's ruler. The four corners name regions by sign only, never a game.

**Computed copy**:
The fourth copy class (ADR-0090, to be recorded in phase 3), beside structural copy, authored verdicts, and human annotations: sentences authored once as templates and filled mechanically, each emitted only when its predicate holds, the same band producing the same words on every card (`src/teams/computedCopy.ts`). The report card's answers, title, corner labels, and rank phrasing live here, deciding on the displayed gap so the words never disagree with the number beside them; selection uses the verdict ladder's bands, making twice them. Guarded for punctuation, grade and causal vocabulary, and predicate-emission agreement over every deployed game. Status: the renderings are drafts, tagged on the page until the author's words land.

**Game payload**:
One immutable committed file per team game (ADR-0088; `public/data/_teams/<tricode>/<season>/games/<gameId>.json`, `src/domain/gamePayload.ts`) carrying both teams, the subject team first: per side the box team line, the box line of every player who appeared (with his technical and split free throws), the enriched shot rows plus player identity and assist status, the zone-point conflicts the drop removed, and the trips; `_meta` names the game's pre-game ruler and `zoneBaseline` carries it, so the file is self-contained. Born DB-native (`ingestion/export_game_payload.py`): the trip and shot-context grammars run at export over stored events for every player on both sides. Oracles at export and at the load boundary: per player, rows equal box FGA, the free-throw line reconciles, and the receipt identity holds; per side, players sum to the box team line and assist statuses bound the official assists; the subject's shots equal the team shot payload's slice. Written once: a published file whose bytes would change refuses, and a correction travels by PR.
_Avoid_: persisting per-game metrics in it, or pricing the two sides against different rulers.

**Season index**:
The living list of a team season's published games (ADR-0088; `public/data/_teams/<tricode>/<season>/index.json`, `src/domain/teamSeasonIndex.ts`): per game the slug, date, opponent, home, both scores, the subject's box team line, the box line of every subject player who appeared (schema v2, for the player season page's game log), and that game's ruler with its rolled-up zones. Per-game values (the quadrant, the ledger's decomposition) are computed from it plus the team shot payload, so a dot always equals its card. It replaced the deployed ledger facts file when the home began reading its ledger rows here (ADR-0087).

**Game slug**:
A team game's URL segment: the date plus the opponent's lowercase tricode (`2026-01-03-gsw`). Unique per team because a team never plays twice on one date; payload files stay keyed by game ID and the season index maps one to the other.

**Pre-game ruler**:
The baseline a game is priced against (ADR-0089): the league's `LeagueAverages` zone frame through the day before the game, pulled once and never changed, identical for every game on a date. When no league game has been played before the date (a team playing on the league's opening night) the ruler would be empty, and the game uses the prior season's full baseline, labeled. Every card states its ruler's game count, taken from the league game log, never inferred. Season-to-date views keep the frontier ruler; anything plotted per game uses each game's own.
_Avoid_: "the baseline" unqualified on a game surface, where two rulers coexist.

**Roster snapshot**:
A dated verbatim `commonteamroster` pull, current state only (the roster has no `DateTo`). Observed nightly by the team session and loaded scope-complete into `roster_entry`: a departed player leaves the roster and keeps his shot rows, and roster deletions are the one change class the loader reports without halting. The payload's `roster[]` is this snapshot's rows in response order with the source's own labels (number may be empty; experience is 'R' or a count).

**Team session**:
The season loop's per-`liveTeams` pass (ADR-0081/0082/0091): roster + team-wide discovery pulls, missing pbp/box pairs, the pair frontier (no tracking coherence, since no team tracking contract exists), then each unpublished game's own sources (its pre-game ruler, both teams' one-day pulls reconciled to the box, a league game log that names it), the anchored team pull, the team shot derive, the frontier gate, and the game files and season index exported against the published ones; in live mode `team:sync` → the new games' share cards → full gate → one data commit under `public/data/_teams/` carrying those cards. A game whose sources lag waits, and the frontier stops at the date before it; a published game file that would change halts. The subject's side reads its own one-day pull, never the season pull, whose source moves every session. Dark mode pulls, derives, and exports daily and publishes nothing; there is no volume gate, because a tool surface renders from game one.

**Record store** (a.k.a. **the database**):
The relational system of record between the raw layer and the deployed layer (ADR-0080): observed facts at natural NBA identity, current state only, rebuildable from the raw layer. It stores what is observed and computes what is derived, and it is product-blind — it knows players, never heroes; product configuration and authored judgment stay in the repo.
_Avoid_: treating the record store as the app's read source — the app reads deployed payloads only.

**Export step**:
The derivation that assembles deployed payloads from the record store plus the hero registry — the one place the product-blind record meets product configuration. Publishing is unchanged: an export lands as the committed deployed copy, so the export changes how payloads are produced, never what the app reads.

**Snapshot catalog**:
The record store's index of raw artifacts (source, key, pull date, content identity). It points at the raw layer's files, which remain the artifacts themselves — cataloged, never replaced.

**Load run**:
One recorded execution of loading raw snapshots into the record store: which snapshots it consumed, when, and its change-detection report. Every derived row in the record store carries the run that produced it.

**Change detection**:
The per-load classification of each observed row as inserted, unchanged, or changed against the record store's current state. A changed row at or inside a published reconciled frontier is a contradiction and halts for a human — never a silent overwrite.

**Source universe**:
The record system a measurement belongs to. **Official** sources are the scorer's record and agree with each other exactly (shot rows, the `LeagueAverages` frame, league season totals, box scores); **tracking** sources are the optical-tracking dashboards behind the creation contexts, which league-wide run slightly under the official record (~0.4% of 2025-26 FGA — real tracking gaps, present in the shipped artifacts). Every comparison stays within one universe: creation is tracking vs tracking; shots, free throws, and their baselines are official vs official; league-wide aggregates are never reconciled across universes. The one deliberate cross-universe seam is the hero-grain General identity — the hero's tracking total reconciles against his official pre-drop shot count: any shortfall is measured, persisted, and reported (the tracking shortfall), while tracking *exceeding* the official record is contradiction and hard-fails — which is what keeps a hero-side tracking gap loud instead of silent (ADR-0030/0058).

**Reconciled frontier** (a.k.a. **data-through**):
The latest game date at which every source for a hero-season is exactly coherent — the point all five gates and every cross-payload identity are asserted through, and the only point a living season may publish at (ADR-0058). Recorded in every payload's `_meta` (`dataThrough`, `gamesIncluded`): the shot payload computes it from its own rows, its siblings copy it, and the four must agree exactly. Surfaced on every hero page's byline ("through Apr 12, 2026 · 72 games") — one structural form for completed and living seasons. A source lagging beyond the frontier defers that game to the next pull session; a contradiction at or inside it halts the publish for a human.

**Frontier-anchored pull**:
A living-season pull of a cumulative source (shots, tracking, league totals) issued with the reconciled frontier as its date ceiling, so the stored artifact matches the publish unit exactly — the cumulative endpoints have no per-game grain, so the frontier is enforced at pull time, never by slicing after the fact (ADR-0058). The artifact records its date range, per the raw-artifact rule.

**Pull session**:
One dated local run of the season loop's acquisitions: play-by-play/box pairs first (their availability fixes the reconciled frontier), then frontier-anchored pulls of the cumulative sources. Append-only; a same-day retry appends a timestamped snapshot, never overwrites.

**Season loop**:
The scheduled daily pipeline that keeps a living season fresh: pull session → the derive phase (since the 2026-08-24 cutover, loads into the record store then the four exports — the file derives remain the explicit fallback engine; ADR-0080) → `hero:sync` → the full repository gate, and on green a data commit pushed for deployment (ADR-0057). Its roster — which hero-seasons are live, and whether each runs dark or publishes — lives in `season.config.json`, changed only by PR. Runs on a dev machine (pulls are local-only; `npm run season:update`), from its own clone kept on `main`: two scheduled windows (06:30 for every session; 23:45 for the team session, so a game can publish the night it ends), a pull of `main` before each, and a **branch guard** that refuses production-store writes and data commits from any other branch. After each session the raw layer is copied off the machine (ADR-0006, as amended). Any failure halts the publish loudly and notifies. For a pre-flip season it runs dark: pull, derive, report, publish nothing. An off-day session ends at the no-change early exit after one discovery pull.

**Data commit**:
The one automated commit class (ADR-0057): deployed payloads plus their freshness metadata, landed by the season loop on a green day, with the day's report (new games, headline deltas, gate results) in the commit message. A team session's commit also carries the share cards of its new games, drawn by committed code from that commit's game files and committed assets only, and never redrawn (ADR-0091). Never code, copy, or configuration — everything else still travels by PR.

**Live flip** (a.k.a. **the flip**):
The human copy event that makes a living season the hero's canonical season: triggered the first day all five eligibility gates pass on the live data (Gate 2 read mechanically: every evaluation zone at or above the inclusion bar — the loop's "GATES PASS" report line is the starting gun), shipped as one reviewed PR carrying the new season argument's registry entry + authored verdict + guard claim mapping + the `canonicalSeason` move + the season's dark→live mode flip in `season.config.json` (ADR-0059/0060). A hero with no prior argument is born live at the flip; a prior season argument survives its hero's flip at its own season permalink, verdict frozen verbatim, gaining only the structural forward link — and the flip PR may author the first growth-sentence (ADR-0061).

**Replay proof**:
The season loop's pre-activation ritual (`ingestion/season_replay.py`): drive the real loop over a calendar of historical frontier dates against a completed season and hold it to oracles computed from the committed payloads — per-day frontier exactness and gate truth, the flip signal firing on exactly the boundary day, and the terminal frame reproducing the committed deployment byte-equal modulo the six provenance fields (pull dates and source paths; ADR-0058, closure). Real data through real endpoints; the calendar is the only fiction. First run 2026-07-23 (Cody 2025-26, every oracle exact — v3's exit); second run 2026-08-24 on the record-store engine against a scratch store (every oracle exact — ADR-0080's cutover gate); rerun before each season's activation.

**Claim headroom**:
The distance between a verdict-grade quantity and the house threshold bars (the verdict ladder's neutral/material/strong/far PPS vocabulary, diet-share ratios, both-cuts free-throw gaps, growth movements — ADR-0061), reported by `hero:report`'s closing CLAIM HEADROOM section. The authoring aid for living-season verdicts (write claims with deliberate margin, since the payload moves daily) — an authoring input only, never a guard input; each hero's guard still declares its own claim mapping with its own rationale, and guards stay exact (ADR-0059).

**Verdict ladder**:
The house pricing of grading words in authored verdicts (`src/heroes/verdictLadder.ts`, ADR-0068) — the same word promises at least the same magnitude on every page. PPS gaps: inside ±0.02 "essentially league average"; past neutral, short of 0.05, hedged ("a little", "a bit"); ≥0.05 a bare comparative ("above", "below", "beat"); ≥0.10 "well above/below"; ≥0.15 "far above/below". Analogs per family: diet leans (0.05 share points bare, 0.10 "far"), free-throw conversion ("well" = 5 FT% points), FTA rate (0.02 floor, "a bit" two-sided up to 0.10, "far" past it). Approximation words ("nearly", "about", "roughly", "close to") are always two-sided bands; "more/fewer than N" stays one-sided. The bars are floors: a guard may declare stricter with rationale, never looser. Consumed by every season argument's guard and printed by CLAIM HEADROOM, so the authoring ruler and the assertions speak one ladder.

**Hero player**:
The single player a given hero page is focused on (one deployment now serves a directory of hero pages — ADR-0022). The engine is player-agnostic; the hero player is a configuration/parameter, not a hardcoded assumption. Launch hero: **Cody Williams** (2024 Utah pick, has completed NBA seasons). Peterson (2026 #2 pick, no NBA shots until 2026-27) is the later "spin up cheaply" demo, not the launch subject.
_Hero ≠ good player._ Hero is the launch subject, nothing more. A debated/disappointing high-pick is the *better* subject: analyzing a known star mostly confirms the obvious, whereas the two-axis model (selection vs making) earns its keep on an open-question player by separating "chooses bad shots" from "chooses fine shots, misses them." Williams's disappointment is a feature of the subject. Only a Gate 2 (volume) failure should bump him — and then to another debated, higher-volume young Jazz player (e.g. Keyonte George), never to an established star.

**Positive-control hero**:
An established elite player whose known-good outcome tests whether the same engine can explain success rather than only diagnose failure. Shai Gilgeous-Alexander's 2025-26 MVP season is v2.5's positive control and passes the same contracts, gates, and guards as every other registered hero.

**Launch season**:
The single season v1 renders for the hero. Chosen as the hero's highest-minutes completed season, to maximize the chance of clearing the volume gate. For the launch hero this is **2025-26** (1631 MIN vs 1060; 509 attempts vs 257; all 6 evaluation zones clear the volume bar).

**Hero eligibility**:
A player is eligible to be a hero only if they have ≥1 completed season passing the eligibility gates: baseline, volume, tracking, play-by-play, and free throw. Rookies/incoming players are ineligible until they do (see ADR-0003 and ADR-0044). On a living season the same five gates are evaluated daily through the reconciled frontier, and the first day they all pass triggers the live flip (ADR-0059) — a rookie's page is born that day, not on opening night.

**Baseline gate** (Gate 1):
The `LeagueAverages` frame is populated for the season. Binary; fails for a season too recent/partial for the league table to be filled.

**Volume gate** (Gate 2):
The player has enough per-zone attempts that the mix view isn't mostly suppression warnings — constraint 4 (sample-size suppression) promoted from zone-level to player-level eligibility. **Threshold: a zone is included at ≥15 attempts** (all 6 evaluation zones clear for the launch hero/season; set from real counts per ADR-0003, now ADR-0008). There is *no* second hard cutoff on the making axis: low-N zones instead carry a **small-sample uncertainty flag** on the making delta. Rationale from the data — a player's attempt *share* is stable by ~34+ attempts, but per-zone *conversion* is noisy there, so the selection/making axis split is real, not just anticipated. **The flag threshold is < 50 attempts** (`SMALL_SAMPLE_MAKING_ATTEMPTS`, `src/domain/constants.ts`; tunable): it must exceed 49 so per-corner making at L49/R34 carries the flag per ADR-0008, and at n=50 a ~40% shooter's FG% has a 95% CI of ~±13.6pp — noise-dominated.

**Tracking gate** (Gate 3):
NBA tracking data exists for the season (2013-14 onward), so the creation payload can be built. Added by v2.0 (ADR-0030): a registered hero ships both payloads, so a pre-tracking season cannot host a hero.

**Play-by-play gate** (Gate 4):
A valid canonical Case 3 artifact exists for every game containing a hero shot. Whole-game absence makes the season ineligible; individual event ambiguities remain explicit unknowns handled by assist coverage and bounds.

**Free-throw gate** (Gate 5):
The hero-season's reconstructed free-throw record reconciles exactly with its oracles: per game against the box score, and season-total against the league season-totals source. The season-total equality is the completeness proof that no free throw occurred in a game outside the play-by-play corpus; a failure names the missing game or the drifted grammar and is never tolerated as approximate coverage.
