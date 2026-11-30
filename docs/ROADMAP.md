# Roadmap

_Drafted 2026-07-12, at the close of v1. A living document: phases are ordered by
dependency and value-per-effort, not by calendar. Each phase repeats the v1
recipe — a data spine with a golden fixture, a pure metrics function, honesty
flags, authored-and-guarded copy — on a new axis._

## Status — updated 2026-11-30

| Phase | State |
| --- | --- |
| v1 — the two-axis argument | ✅ shipped (ADRs 0001–0021) |
| v1.1 — close-out polish | ✅ closed 2026-07-12 (`hero:report`, the hero directory, display-grain rounding — ADRs 0022–0023) |
| v2.0 — creation at the bucket grain | ✅ built 2026-07-15 (ADRs 0029–0031 + amendments): contract, metrics, the SHOT CREATION second act, why-sentences + the tripwire flip |
| v2.1 — creation: defender distance (fast-follow) | ✅ built 2026-07-16 — third family (schema v2), Tight/Open/Wide-open product grain, 'contested' vocabulary graduated to backed |
| v2.5 — creation at the shot grain | ✅ built 2026-07-16 (ADRs 0032–0050): official assisted-make context for all three heroes; estimated shot clock gated out |
| v2.6 — the line (free throws at trip grain) | ✅ shipped 2026-07-21 (ADRs 0053–0056): contract, league pull, metrics + report, THE LINE act + four-payload sync, guarded line-sentences + lexicon graduation + fourth deployed-pair guard |
| v3 — living seasons | ✅ machinery proven 2026-07-23 (ADRs 0057–0059; replay oracles exact); activated for 2026-27 by config: the Jazz team session live 2026-10-28, the first hero flip (Ace Bailey) 2026-11-23 |
| Season-over-season | ✅ built 2026-07-23 (ADRs 0060–0062): per-season pages live, growth coda ships dark, first instance at Ace's flip (shipped 2026-11-23) |
| Hero scaffolding | ✅ built 2026-07-23 (ADR-0063): `hero:scaffold` emits the season-argument skeleton; the authoring tripwire holds the suite red until authored |
| Hero add orchestration | ✅ built 2026-07-27 (ADR-0066): `hero:add` runs the standing add recipe end to end from a name + season (pulls → derives → corpus completion → scaffold → headshot → share card → sync → report), resumable, ending red on the authoring tripwire. Proven the same day on the fifth hero add: **Donovan Mitchell 2025-26, complete** — data, verdict + guarded claims, banner, and the CLE team mark all landed 2026-07-27, suite fully green. Adds six and seven — **Nique Clifford + Maxime Raynaud 2025-26, both complete 2026-07-29**: the first verdicts authored under the voice guide (ADR-0070), and Clifford's add triggered the first real Gate 5 shotless-free-throw failure, completing ADR-0054's remedy mechanically (the free-throw derive now consumes explicitly pulled corpus games). Adds eight and nine — **Bub Carrington + Alex Sarr 2025-26, complete 2026-08-08/09** — brought the first Washington heroes, the WAS team mark, and (2026-08-09/10) the blank-watermark incident that put teeth in the team-mark content guard and produced the bisected shortfall localization (ADR-0072). Add ten — **Austin Reaves 2025-26, complete 2026-08-10**: the LAL mark, a third same-day shortfall characterization, and the first hero whose banner was matched to an exact shot in his own payload (the scoreboard in the frame dated the photograph, and the committed play-by-play named the layup) |
| Archetype-adjusted selection | ⛔ declined 2026-07-24 (ADR-0064): a role-normalization that softens the current roster's sharpest verdicts; the selection axis stays absolute (ADR-0002 reaffirmed). Closes the "Beyond v3" forward list. |
| Directory + navbar redesign | ✅ shipped 2026-07-24 (ADR-0065): the index becomes a headshot marquee over a name-only rail (faces answer "who is on file"; action posters stay the hero pages' argument), and the site gains the **Good Shots** wordmark navbar as the persistent way home. Prototype-chosen from four layouts at roster sizes 4/2/1, for the August launch. |
| Launch (August 2026) | ✅ closed 2026-07-30 — the social card MVP shipped 2026-07-27 (product-wide `og:`/`twitter:` card from the new wordmark), and the per-hero upgrade shipped the same day (ADR-0067: generated marquee cards + build-time emitted share pages with per-page `og:url`). The marquee heading outline (item 3) closed 2026-07-27. The pre-launch polish round (items 4–7, 9) closed 2026-07-28 — usage rate (item 7, ADR-0069) was its last build — and the verdict voice pass (item 10, ADR-0070) landed 2026-07-29. Items 2 and 8 closed together 2026-07-30 (ADR-0071): the `/methodology` page (model, honesty rules, data story, verdict stance, the glossary re-rendered, image SOURCES) plus the directory blurb and the shared-footer link. Banner credits closed the same day (two recovered by the credit hunt, five author-supplied team-site sources; SGA's "generated artwork" record corrected — it was always a real Jimmy Do photograph), so every launch item is now closed. See [Launch (August 2026)](#launch-august-2026--open-items). |
| Comparison page | ✅ shipped 2026-08-23 (ADRs 0073–0079): the first post-launch surface, a tool and not an argument. Planned 2026-08-12 ([the plan doc](plans/comparison-page-prototype.md) + the five window/baseline/URL decisions, ADRs 0073–0077); increments 1–5 built 2026-08-13 (`/compare`: Players and Before & since modes over exact windows, URL-owned state, registry-derived setup); the zone evidence reshaped 2026-08-14 into the scoreboard of priced calls (ADR-0078, prototype-chosen from four variants). Players-mode free throws closed it 2026-08-23 (ADR-0079): no data change needed — a full-season window IS the season-total contract — rendered as season-line cards with the line-call vocabulary (Draw edge / Conversion edge / Reliance lean, the C variant of a second four-variant prototype) over the transposed trip taxonomy; split mode defers free throws until a date-grained contract exists (trip `gameDate`, dated technicals, a windowable FTA-rate denominator) |
| Jazz surface | 🔨 in progress — planned 2026-09-22 ([the plan doc](plans/jazz-surface.md); ADRs 0081–0085 drafted). Increment 1 (the team data spine) built 2026-09-22: team-wide shot + roster pulls, `roster_entry` + the catalog's team dimension (0007), `load_team_season` + hero-less `load_game_pairs`, the shared `team_payload` grammar behind `derive_team_payload.py` and `export_team_shot_payload.py` (byte parity through the store), the fifth golden pair + Zod contract, `team:sync`, and the season loop's team session (`liveTeams`, dark). Increment 2 (the `/jazz` page) built the same day: the ledger facts contract (ADR-0084; `ledger_facts.py` behind a file derive and a store export, sixth golden), `aggregateTeam` (one aggregation over slices: season profile, per-game rows), the team registry with `canonicalSeason`, the reserved `/jazz` route family (`/jazz`, `/jazz/<season>`, `/jazz/<gameId>`), `TeamPage` (tool header + frontier byline, the headline pair in the team's voice, ZONE BY ZONE, the GAME LEDGER newest first) and `TeamGamePage` (box facts, the pair with its sample, zone counts, shooters), the methodology page's THE TEAM PAGE section, the team copy guard, and the 2025-26 Jazz season deployed under `public/data/_teams/uta/` (82 games, 7,468 shots) as the season the surface opens on; 2026-27 joins and becomes canonical when its payloads deploy. **Direction widened 2026-09-24** to a Jazz-first site ([the Jazz-first site plan](plans/jazz-first-site.md), which supersedes this plan where they disagree): Phase 1 merged the game-card work (its ADR renumbered 0086), renamed the team migration to `0009_team_surface.sql`, added the season loop's branch guard and pull-first, and put Keyonte George and Darryn Peterson 2026-27 in dark mode beside Ace. Phase 1's operations closed 2026-09-25: `0009` applied from main, the loop running from its own clone under two scheduled tasks (06:30 for every session, 23:45 for the team), the laptop kept awake on AC, and the raw layer backed up to a private R2 bucket (ADR-0006 as amended). **Phase 2, the report card, shipped 2026-10-14/15:** the live gate refuses to publish on skipped record-store tests (#65); the game payload contract and the pre-game ruler (ADRs 0088–0089, migration `0010`), the 82 2025-26 game files and season index, the report card at `/jazz/<date>-<opp>` in the layout a three-variant prototype chose (the season quadrant leads with the prior season behind it, both teams side by side), and 82 share cards (#66, #67); and game-night publishing, where the team session publishes each new game with its card (ADR-0091, #68). The computed copy is still draft, tagged on the live page. The loop got its own Python on 2026-10-15 after a Python 3.15 install broke a session (the plan's Operations). **Opening night, 2026-10-21 at Memphis, ran dark**, and the week after it found five halts the live season will meet again (a late-stamped and-one, an overnight league-frame correction, a mislabeled technical, league-wide player renames, a frontier the store had already passed), each fixed by amendment (#71, #72); the computed copy was authored (ADR-0090, #73). **The surface flipped live 2026-10-28** (Stage 0 of [the transition plan](plans/jazz-home-transition.md), which lays out what comes next: the poster banner on game and player pages, player season pages under `/jazz`, and the Jazz home at the root with the directory at `/arguments`). **Since the flip:** the transition plan completed 2026-11-01 (#74 to #85: the banner, player season pages, the Jazz home, the player's night with the game cards retired), which also closed the Jazz-first plan's Phase 3. The photo finder (2026-11-05, ADR-0094 as amended) and the published-game drift check (2026-11-16, ADR-0091 as amended) run after every team session, report-only. Three published games have been corrected by PR after the NBA revised them: 11-02 San Antonio (#95), 11-11 Orlando (#99), and 11-20 Phoenix (#106). Through 2026-11-29 the loop has published 21 games, each with its photograph. Ace Bailey flipped live 2026-11-23 (#107); Keyonte George and Darryn Peterson run dark, at the 11-27 frontier failing only the volume gate, on the two corner threes. Next: Phase 4, league context |

> **The directory is live (since v3 Phase 1, 2026-07-21).** This note used to
> record the opposite — a deliberately hidden index, the root serving Cody
> directly, and a `TEMPORARY(single-hero)` grep as the restore path. Ace
> Bailey's add shipped that restore, and the markers are gone from
> `src/App.tsx` and `src/app/HeroPage.tsx` (the phrase survives only in two
> real-data test comments, naming the historical stance behind guarding
> unregistered heroes' deployed payloads). The root now renders the
> directory, unknown paths fall back to it with a note, and the four
> registered heroes are covered by argless `hero:sync`. Redesigned
> 2026-07-24 into the headshot marquee (ADR-0065).
>
> _The max-FGA stress test is now a shipped v2.5 commitment: Shai's 2025-26
> MVP season is the positive control. His action banner, guarded copy, and all
> three required payloads are production data; he receives no payload, gate,
> or guard exemption. **Record correction (2026-07-30):** this note long
> claimed the banner was "original action artwork ... a stylized production
> illustration" — wrong. It is a real game photograph (Jimmy Do, Oklahoma
> City Thunder, OKC vs PHX 2026-04-22), likely confused with the
> registration-era generated placeholder it replaced; docs/image-credits.md
> carries the corrected provenance._

**Where v1 ended:** the thesis ("Is this player taking good shots?") is
answered by the two-axis model, argued verdict-first (ADR-0018), guarded
(golden contract, palette, verdict claims, drift, zone agreement), deployed as
one argument per hero (main = Cody Williams; `hero/keyonte-george` = the
mirror-image second hero that validated the player-agnostic engine), and gated
by CI on every push. ADRs 0001–0019 record how it got here.

---

## v1.1 — Close-out polish

1. **Wording pass** over verdicts and copy. Standing rule: any verdict edit
   runs `npm test` — the claims guard (ADR-0017) is the copy editor.
   _Done 2026-07-11._
2. **`npm run hero:report`** — print a hero's computed story from a derived
   payload: the decomposition (league diet + selection Δ + making Δ = actual
   PPS), the combined-threes rollup, per-zone bins and flags, gate results.
   Every hero swap starts by reading this; the verdict is written from it.
   _Done 2026-07-11: `scripts/hero-report.ts` under tsx, reusing the
   production parse + aggregation (ADR-0009 — never a second implementation)._
3. **Hero index page** — the site root: a directory of poster tiles linking
   the hero pages, all served by one deployment (a hero registry in
   `src/heroes/` + real URLs per hero — ADR-0022 supersedes the
   branch-per-hero model this item originally assumed). A directory of
   arguments, deliberately not a switcher (ADR-0018): each hero stays a
   complete argument at its own URL.
   _Done 2026-07-11. Keyonte George registered 2026-07-12 — the re-add path
   (`hero:report` → verdict + colocated guard + photo → registry entry +
   `hero:sync`) ran end to end on the first try; the retired
   `hero/keyonte-george` deployment branch remains as reference._

## v2.0 — Creation at the bucket grain (the Case 2 engine)

_The v2 thesis: "How does he create his shots?" The honest constraint: NBA
tracking dashboards arrive pre-aggregated (catch-and-shoot vs pull-up,
shot-clock buckets, closest-defender range), so this is a **parallel typed
payload**, not columns joined to the shot rows._

1. **Spike before building.** One local pull of the tracking splits for both
   heroes; validate shapes and volumes; pick the bucket vocabulary that ships
   (likely catch-and-shoot/pull-up + shot clock first, defender distance
   second; dribbles/touch-time mostly duplicate the first split). Run a
   domain-modeling session to pin the terms (*creation context*, *creation
   diet*) before code.
   _Done 2026-07-15: terms pinned + design recorded (ADRs 0029–0031), then
   `ingestion/pull_tracking.py` pulled both heroes + the league. General
   identity exact (509; 881 incl. the ADR-0019 drop), shot-clock gap zero,
   literal traps catalogued, shot-clock product grain set at three bands —
   closures recorded in ADR-0030._
2. **Ingestion mirrors the v1 spine**: append-only raw pulls (same keying,
   same local-only constraint — stats.nba.com blocks cloud IPs), a derive
   step, a second typed contract with its own golden, and the reconciliation
   guard this data begs for: **Σ bucket FGA must equal the shot payload's
   season FGA** (the ADR-0004 pattern, extended cross-payload).
3. **Creation speaks PPS, not eFG%.** Buckets mix 2s and 3s, but the
   dashboards carry the 3PT splits, so true PPS per bucket is computable —
   one value unit across the whole product (ADR-0001).
4. **Relax ADR-0005 formally.** A new ADR supersedes the creation boundary:
   creation claims are allowed if and only if they cite Case 2 buckets. The
   verdict guard's lexical tripwire flips from "forbidden vocabulary" to
   "vocabulary that must be backed by a bucket assertion."
5. **Presentation**: a creation panel below the two-axis headline blocks
   (context diet vs league, PPS by context), and the verdict grows its *why*
   sentence — the extension ADR-0018 anticipated.

_Items 2–5 done 2026-07-15 (ADRs 0029–0031 + amendments). The build taught
two presentation lessons, both recorded on ADR-0031: the NBA's General
taxonomy renders two-tier (rim vs jumpers), and the section's chart encodes
VALUE (a PPS dumbbell per context), not diet — the diet cut restates the
zone story. The verdicts now close with guarded why-sentences (Cody: the
catch-and-shoot collapse behind "cold from three"; George: the pull-up-heavy
diet behind his selection cost)._

## v2.1 — Creation: defender distance (the fast-follow)

_Deliberately cut from v2.0 (ADR-0030) to keep the first creation panel from
becoming a dashboard. The player-side tables (`ClosestDefenderShooting` /
`ClosestDefender10ftPlusShooting`) are ALREADY in every raw tracking
snapshot — the increment is: league pull extension (CloseDefDistRange
filtered calls) → creation schema v2 → golden regen → a third family in the
aggregation (likely a Tight/Open product rollup, the clock-band pattern) →
a third group in the chart and table. Payoff: the catch-and-shoot story
tightens to "wide-open threes, measured" — and the 'contested'/'wide open'
vocabulary moves from the guard lexicon's unshipped list to the backed list._

_Done 2026-07-16, exactly as scoped above. The family partitions the season
EXACTLY for both heroes and league-wide (zero unattributed everywhere), and
the filter literals match the row literals — no case traps. The payoff row
delivered: the launch hero produces 0.880 PPS on 117 wide-open attempts
against a league 1.178, while his tight/open bands sit at league — the value
leaks precisely where nobody is guarding him, corroborating the
catch-and-shoot story from independent tracking data (anchored in
creationPayload.real.test.ts)._

## v2.5 — Creation at the shot grain (the Case 3 stretch)

_The scope: reconstruct official assist credit at the shot grain, join it to
the existing dots by exact shot identity, and show the zone × assisted-makes
cross. Estimated shot-clock remaining is an independently gated experiment,
not a release dependency. Case 3 does not identify Case 2 catch-and-shoot,
pull-up, or Other contexts per shot (ADRs 0032–0034)._

All work covers the three registered heroes: Cody Williams, Keyonte George,
and Shai Gilgeous-Alexander. Shai's 2025-26 MVP season is the positive
control—the engine explains elite success with the same contracts, gates,
and guards used for the two young-player arguments.

_Built 2026-07-16. The completed-season source changed deliberately to paired
`PlayByPlayV3` / `BoxScoreTraditionalV3` artifacts after the live-data CDN
returned HTTP 403 (ADR-0050). The launch audit covered 146 unique games, 184
hero-game references, and all 2,710 post-drop shots: every shot joined exactly,
every team assist total reconciled, and no context remained unknown. The Stats
V3 source does not preserve enough possession/reset state for the exact
six-band clock gate, so estimated clock was omitted without delaying assists._

### Phase 0 — Raw spine and real-data spike

1. Add a per-game pull over the shot snapshot's unique game IDs. Store the
   verbatim NBA Stats `PlayByPlayV3` response once at
   `data/raw/play-by-play/<game-id>/<pull-date>.json`, shared by every hero in
   that game (ADR-0045). Pair it with the verbatim
   `BoxScoreTraditionalV3` response as a validation artifact (ADR-0046/0050).
   Both are append-only; completed games
   normally have one snapshot, and a corrected re-pull adds a dated snapshot.
2. Pull every game for all three heroes. Gate 4 requires a valid canonical
   play-by-play artifact for every game containing a hero shot; there is no
   silent fallback to another feed (ADRs 0044/0050; ADR-0035 superseded).
3. Produce an audit before fixing the schema:
   - confirm `gameId + gameEventId` ↔ `gameId + actionNumber`;
   - cross-check player, period, game clock, result, and point value;
   - catalogue missing, duplicate, contradictory, and assist-ambiguous cases;
   - discover whether structured assist credit is stable, otherwise fix a
     narrow versioned grammar for explicit scorer credit;
   - reconcile parsed assists exactly to each team's official box-score total;
   - record any structured assister identity without adding it to v2.5 scope.
4. Run the shot-clock experiment as a separate branch. Reconstruct the
   pre-drop season, roll it into the NBA's six Case 2 bands, and require exact
   FGA / FGM / 2PT-make / 3PT-make equality in every band for all three heroes
   (ADRs 0034/0047). If any hero fails, close the branch and omit estimated
   clock from the v2.5 schema and UI; assist work continues unchanged.

**Spike exit:** all three heroes pass the game-level source gate; the exact
join, assist evidence grammar, box-score reconciliation, and failure taxonomy
are established; the global clock branch has a recorded pass/fail decision.

### Phase 1 — Third contract and derive

1. Add the required metric-free **shot context payload**, with its own schema
   version and golden. It is a sibling of—not an extension to—the Case 1 shot
   payload and Case 2 creation payload (ADR-0032).
2. Make the contract total: exactly one row per post-drop shot with an
   identical shot-key set (ADR-0039). Each normalized row carries:
   - shot identity;
   - event-match status: matched / missing game / missing event / duplicate /
     contradiction;
   - assist status: assisted / unassisted / not applicable / unknown;
   - evidence kind and typed failure reason;
   - estimated shot-clock remaining only if Phase 0 passed its global gate.
3. Keep event linkage and assist classification independent (ADR-0040): a
   miss is assist-not-applicable even when its event is missing, while an
   exact event match may still have ambiguous assist evidence.
4. Deploy normalized facts only (ADR-0048). Raw event prose, action objects,
   parser captures, and box-score rows remain in raw artifacts and audit
   output. Assister IDs/names and teammate breakdowns are deferred.
5. Enforce exact joins with no nearest-event rescue (ADR-0036), exact sibling
   key-set reconciliation, complete source provenance, and the per-game
   assist-total invariant before persisting.

**Contract exit:** Python derives the golden byte-for-byte; Zod strict-parses
the same golden; mismatch/failure fixtures cover every event and assist state;
all three real hero payloads derive and reconcile.

### Phase 2 — Pure metrics and report-first authoring seam

1. Add one pure TypeScript aggregation over the shot payload plus its context
   sibling. Presentation receives its output and computes no shares, bounds,
   joins, or rollups.
2. Emit all-makes and existing-zone-hierarchy rows: the six evaluation zones,
   established mid-range/corner refinements, and combined 3 Pointers parent.
   Per row carry makes, assisted, unassisted, unknown, classified coverage,
   classified assisted share, and minimum/maximum share over all makes.
3. Add the Case 3 section to `hero:report` before UI work. Every verdict edit
   starts from this output, consistent with the existing hero-swap recipe.
4. Do not add a league baseline, confidence interval, or the conversion
   `<50 attempts` † flag. This is hero-season description; denominators and
   source-coverage bounds are its honesty mechanism (ADRs 0037/0038).

**Metrics exit:** hand-computed golden tests cover complete and incomplete
coverage, bounds telescope correctly, unknowns can never become unassisted,
and broader parent claims remain aggregation-owned rather than UI-computed.

### Phase 3 — Assisted Makes product surface

1. Load the third payload as required hero data; any contract/load failure
   fails the page plainly, preserving one class of registered hero page.
2. Add a distinct **ASSISTED MAKES** subsection after the existing Case 2
   creation chart/table—not a third headline or third act (ADR-0042).
3. Render a neutral 0–100% bounded-share dot plot plus accessible table
   (ADR-0043). A dot shows the classified share; unknown makes create the
   min–max coverage interval. The interval is not statistical confidence, no
   facts are hover-only, and the table owns all counts, coverage, and bounds.
   Shipped presentation suppresses attempt-empty refinements and the redundant
   Unknown / Coverage / Bounds group at complete coverage; either reappears
   automatically when its data becomes informative.
4. Enrich made-shot tooltips with assisted / unassisted / unavailable status.
   Misses omit assist status. Add approximate shot-clock text only if the
   global Phase 0 gate passed.

**Surface exit:** desktop/touch/accessibility tests cover all states, the
making palette is never reused, the existing headline/court layout does not
shift, and every visible number comes from the pure aggregation plus
`src/format.ts`.

### Phase 4 — Copy, guards, and Shai productionization

1. Graduate assisted/unassisted from the unshipped lexicon to backed creation
   vocabulary. Add a shot-context claim type whose assertions consume the
   worst-case assist bounds; assist language becomes legal, not mandatory.
2. Keep or rewrite each hero's why-sentence according to whether Case 3
   materially sharpens the argument. A claim must hold across the entire
   unknown interval, not merely the classified subset.
3. Hard-guard the semantic boundary: unassisted means no official assist
   credit, never self-created, solo, or without teammate help (ADRs 0041/0049).
4. Replace Shai's placeholder banner with a production asset, author his
   positive-control copy from the full report, and add the same colocated
   verdict guard required of Cody and Keyonte.

### Phase 5 — Deployment and release gates

1. Extend argless `hero:sync` to copy all three required sibling contracts for
   Cody, Keyonte, and Shai; a partial sync fails.
2. Add deployed-payload guards: every registered hero has a context sibling;
   every deployed context strict-parses, matches its shot key set and
   provenance, aggregates, and matches the latest derived copy when present.
3. Regenerate and commit the Case 3 golden with every schema change. Keep the
   shot and Case 2 creation goldens byte-stable unless their own contracts
   genuinely change.
4. Run the full repository gate before calling v2.5 done:
   `python -m pytest ingestion -q`, `npm test`, `npm run lint`, and
   `npm run build`.

### Standing non-goals and honesty constraints

- Assisted share is a share of **makes**, never attempts.
- No Case 1 or play-by-play proxy labels a shot catch-and-shoot, pull-up, or
  Other (ADR-0033).
- No fuzzy shot-to-event joins, alternate-feed fallback, raw NBA prose in the
  deployed payload, passer analysis, or league Case 3 baseline.
- Unassisted is official scorer attribution, not proof of self-creation.
- Estimated shot-clock remaining is approximate even if its band
  reconciliation passes, and is absent everywhere if any hero fails the gate.

## v2.6 — The line (free throws at trip grain)

_The thesis made whole: scoring the shot chart cannot see. FT points are 14.3% /
26.4% / 25.5% of the three heroes' scoring (league 15.9%), and non-and-one
shooting fouls hide +8.8% / +15.2% / +16.1% more attempts than the shot payload
records — the current model literally cannot explain the MVP positive control.
Designed 2026-07-21 (grilling + domain-modeling session; ADRs 0053–0056, new
CONTEXT.md terms: trip, trip class, attempt-equivalent/add-on tiers,
shooting-foul/bonus/and-one trips, free throw payload, FTA rate, free-throw
conversion, FT points share, expected points per trip, free-throw section,
Gate 5, and the reserved future term "scoring attempt"). The likely eventual
destination — the scoring-attempt model that prices foul generation into the
headline decomposition ("Option B") — is deliberately unversioned: the trip
grain, the tiers, and the and-one shot identity keep it an aggregation +
presentation decision, never a schema bump._

**The spike is done.** The 2026-07-21 research session reconstructed every hero
free-throw trip from the committed Case 3 corpus (zero new game pulls needed):
all 1,111 hero FT events classified with zero unresolved, per-game FTM/FTA
exact against every box score, season totals exact against the league endpoint
(84/119, 337/378, 540/614). Dead end confirmed and recorded: the stats API
rejects the FTA/POSS_END_FT shot-chart context measures, so no zone source
exists for non-and-one drawn fouls — the denied attempt's point class (2 FT vs
3 FT) is the only recoverable value signal.

1. **Contract** — `derive_freethrow.py` over the existing corpus + Zod schema +
   golden pair #3 + the oracle battery (taxonomy totality, per-game box-score
   equality, and-one exact linkage — ADR-0053). Free-throw vocabulary enters
   the lexicon's unshipped list in this same PR.
   _Done 2026-07-21: every oracle exact on all three heroes' full corpora;
   one classification refinement — a made shot plus a flagrant is a flagrant
   trip (kind outranks the and-one heuristic; same add-on tier)._
2. **League totals pull** — `pull_league_totals.py` → append-only
   `data/raw/_league/<season>/totals/<date>.json`; one artifact serves the
   Gate 5 oracle and the league baseline (ADR-0054).
   _Done 2026-07-21: 582 player rows; Gate 5 exact for all three heroes
   (84/119 · 337/378 · 540/614); real payloads derived and strict-parsed._
3. **Metrics** — pure `aggregateFreethrowMetrics` (fourth single-call-site
   function; consumes the free-throw payload alone) + the `hero:report` LINE
   section. Report before UI; the verdict sentence is authored from it
   (ADR-0055 semantics: endpoint parity, both-cuts guard discipline, shared
   †/floor constants on FTA).
   _Done 2026-07-21. Authoring anchors: Cody generates below league (.234 vs
   .264) and converts below league (.706 vs .783, 3-of-10 on and-ones);
   Keyonte and Shai beat every league trip price they play for._
4. **The act** — `04 · THE LINE` after THE CREDIT: line-vs-floor dumbbell
   chart (points per trip vs league, zone-baseline PPS as reference
   ticks) + tier-grouped table twin (ADR-0056). The ADR-0051 kicker amendment
   ("shots" → "scoring") lands in this PR, appended to ADR-0051.
   _Done 2026-07-21 — with the `hero:sync` 3→4 extension and the three
   deployed `.freethrow.json` payloads pulled forward from step 5 (the page
   requires the payload; main stays green), and an ADR-0056 amendment from
   the polish pass: the season line renders as the visual column's stat
   coda, preserving the acts' shared top register (ADR-0026)._
5. **Copy and guards** — per-hero verdict decisions (a line-sentence is legal,
   never mandatory), lexicon graduation, and deployed-pair guards extended to
   the fourth payload (every registered hero has a deployed free-throw payload
   that strict-parses, matches its siblings' identities, and matches the
   latest derived copy). Full repository gate before calling it done.
   _Done 2026-07-21. All three heroes elected a line-sentence — Cody's
   extends the diagnosis (below-league generation AND conversion, "the line
   does not bail him out"), Keyonte's is the counterweight to his No ("the
   line softens the no"), Shai's completes the positive control (roughly a
   quarter of MVP scoring at the line) — each backed by FreethrowClaim
   assertions holding on both technical cuts (ADR-0055). The free-throw
   vocabulary graduated from the unshipped list to FREETHROW_LEXICON
   (ADR-0029's mechanism, third use; the unshipped list now holds only the
   reserved 'scoring attempt' term), and `freethrowPayload.real.test.ts` guards the
   deployed pair: strict-parse, pre-drop seasonFga identity, and-one
   made-shot linkage, Gate 5 corpus completeness, tier-partition coherence,
   derived-copy equality. Full gate green: pytest 70, vitest 291, lint,
   build._

## v3 — Living seasons

_Designed 2026-07-21 (grilling + domain-modeling session; ADRs 0057–0059,
new CONTEXT.md terms: reconciled frontier, frontier-anchored pull, pull
session, season loop, data commit, live flip, claim headroom, living season).
The definition of done: the living-season machinery proven end-to-end by
**replaying a completed season through the real loop** — so that when 2026-27
opens, activation is a config change, not a build. The forcing constraint the
whole design answers: pulls are local-only while the deployed data is a
committed git artifact, so daily freshness means a scheduled local
pull → derive → gate → commit → push chain (ADR-0057), publishing only at the
reconciled frontier (ADR-0058), flipping a live season onto a page only when
its gates pass (ADR-0059)._

_The decisions, locked: scheduled automation with auto-push data commits on
green and loud halts on red; the frontier rule (lag defers, contradiction
halts, no tolerances ever); Ace Bailey registers now on his completed 2025-26
(892 shots, every zone ≥56 attempts — a routine fourth add, not a thin-sample
case) and his page goes live for 2026-27; the 2026 rookie (Peterson) is the
mid-season stretch, born live at first gate-pass; guards never loosen for live
data (halt-and-rewrite mornings + claim headroom); frontier metadata in all
four payloads' `_meta` with four-way equality; the hero directory returns with
the Ace add. Cody, Keyonte, and Shai keep their completed 2025-26 arguments
untouched._

1. **Phase 0 — endpoint spike** (local, everything downstream depends on it):
   prove `DateTo` semantics exact on every cumulative source against
   completed 2025-26. Oracles: a `DateTo` shot pull equals the date-filtered
   rows of the full snapshot; a `DateTo` tracking pull's General family
   reconciles against the date-filtered shot count; league totals under
   `DateTo` reconcile against play-by-play-reconstructed frontier totals;
   the `LeagueAverages` frame's behavior under `DateTo` is established. If an
   endpoint fails, the frontier rule does not bend — that source's pull
   design changes (ADR-0058).
   _Done 2026-07-21, same day: every oracle exact at two frontiers
   (2026-01-15 and 2025-11-05, Cody 2025-26 — n=135 and n=8), `DateTo`
   inclusive of the frontier date's games, `LeagueAverages` respects
   `DateTo` (true as-of baselines), Gate 5's completeness proof works at
   frontier grain. One characteristic recorded: the league tracking
   dashboard undercounts official FGA (~0.37% season-final, present in the
   shipped v2.1 artifacts) — cross-source coherence checks compare like
   universes only. Closures in ADR-0058._
2. **Phase 1 — Ace Bailey, fourth hero**: play-by-play/box pairs for his 72
   games (Gates 4/5), all four payloads, ADR-0008 grain refinements re-run
   against his real counts, banner + verdict + colocated guard + registry
   entry — the standing add recipe. The hero directory restore ships in this
   PR (the `TEMPORARY(single-hero)` grep): with a fourth argument live, the
   single-hero root stops being a simplification and starts hiding product.
   _Done 2026-07-21. The shared corpus covered 71 of his 72 games (one new
   pull, via the new explicit `--game-ids` path — the ADR-0054 remedy made
   real); all five gates pass; both ADR-0008 refinements ship on his counts
   (long twos 127, corners 56/56). The add surfaced the first hero-side
   tracking gap (8 attempts, two characterized outage games) and forced the
   ADR-0030 exact-or-reported amendment + creation schema v3
   (`trackingShortfall`, pinned per hero by the real-data guard). His
   verdict is the third quadrant: selection is the problem (mid-range at
   double the league share, long twos at nearly triple), making essentially
   league; guarded why- and line-sentences ship with it. Directory restored;
   full gate green (pytest 72, vitest 315, lint, build); browser-verified
   at mobile and desktop._
3. **Phase 2 — frontier contract**: the coordinated four-schema `_meta` bump
   (`dataThrough`, `gamesIncluded`), goldens regenerated together; four-way
   frontier equality joins the derive-time and deployed-pair reconciliation
   batteries; the UI freshness line ("Through Jan 14 · 34 games", structural
   copy); the `hero:report` claim-headroom section (ADR-0059).
   _Done 2026-07-21. Shot v4 computes the frontier from its own rows (Zod
   verifies rows vs meta); creation v4 / context v2 / freethrow v2 copy it
   from the sibling at derive (a pre-frontier sibling hard-fails with a
   re-derive instruction); equality asserted at derive, at the load
   boundary (context ties gamesIncluded to gamesExpected), and at the
   deployed-pair guards. All four heroes re-derived + re-synced (Cody
   through 2026-04-12 · 62 games; Ace 72). The byline now carries the
   frontier on every page (one form, completed and living); hero:report
   prints it plus the closing CLAIM HEADROOM section (two-axis gaps, diet
   share ratios, creation PPS gaps, FT gaps on both cuts, each against the
   house bars). Gate green: pytest 73, vitest 315, lint, build._
4. **Phase 3 — the season loop**: one `season:update` command orchestrating
   pull session → frontier computation → derives → sync → full gate → data
   commit (ADR-0057); defer/halt semantics per ADR-0058; dark mode for
   pre-flip seasons; the Task Scheduler wrapper and halt notification.
   _Done 2026-07-23. `season.config.json` (committed, PR-only) carries the
   live seasons and the tracking-shortfall pin registry — now per GAME,
   because a mid-season frontier is only explained by pins at or before it;
   the deployed-pair guard reads the same file (one source of truth), and
   the coherence rule is: gap == pins → ok, gap > pins → retreat (lag
   defers), gap < pins → halt (contradiction — pinned outage attempts
   cannot come back). `ingestion/live_pulls.py` (frontier-anchored pulls,
   `T`-stamped append-only snapshots that sort after plain dates),
   `ingestion/season_update.py` (the orchestrator; pure decision helpers
   under pytest, including the interior-hole and doubleheader frontier
   cases), a no-change early exit (byte-identical discovery + deployed at
   candidate → one API call and done), `--as-of` as the Phase 4 replay
   hook, and `scripts/season-update.ps1` (Task Scheduler + halt toast).
   Proven on real data the day it was built: the unstarted 2026-27 season
   no-ops clean in dark mode; a pseudo-live session on completed Ace
   2025-26 settled its frontier through the pinned-shortfall path
   (884 + 8 == 892), ran all four derives and the full gate green, and
   stopped at `--no-commit` with `wouldCommit: true`; the rerun exited
   no-change before any anchored pull. Gate green: pytest 88, vitest 315,
   lint, build._
5. **Phase 4 — the replay proof** (v3's exit): drive the real loop against
   completed 2025-26 over a calendar of simulated frontier dates (Cody as
   primary replay hero — his corpus is fully committed). Oracles: every
   replay day exactly reconciled at its frontier; the gate-pass day fires the
   flip signal in the report; and the terminal identity — the final replay
   frame equals the committed completed-season payloads exactly.
   _Done 2026-07-23 — every oracle exact. `ingestion/season_replay.py`
   (committed; rerun before each activation) drove seven real sessions
   (2025-12-07 → the 2026-04-12 finale). Frontier exact and nothing
   deferred on all seven days; the gate story traced from committed truth:
   all six zones failing at ten games, only Mid-Range failing from February
   through 2026-03-11, first GATES PASS on exactly 2026-03-13 (Cody's 48th
   game — a data-determined flip day, and a live reminder that flip timing
   varies sharply by hero); terminal frame byte-equal to all four committed
   payloads modulo provenance (pull dates and source paths only). The
   machinery that will run 2026-27 reproduced the committed season from
   nothing but the endpoints and the loop's own code path. v3's definition
   of done is met: activation in October is a config change._

**Activation (October 2026, post-v3):** everything is pre-positioned —
`season.config.json` already carries Ace's 2026-27 in dark mode and the
loop already no-ops cleanly on the unstarted season. The checklist: rerun
the replay proof (`python ingestion/season_replay.py`) — ✅ done
2026-08-24 on the record-store engine, every oracle exact, which was also
ADR-0080's cutover gate: the loop now runs the record store by default,
so activation runs the migrated pipeline from day one — then register
`scripts/season-update.ps1` with Task Scheduler (✅ done; since 2026-09-25
it runs from the loop's own clone, with a second 23:45 game-night task for
the Jazz team session, and the wrapper's header plus the Jazz-first site
plan's Operations carry the settings), watch the dark reports, and ship Ace's flip PR the day the loop says
GATES PASS. The flip PR's recipe grew with season-over-season (ADR-0059
as amended, ADRs 0060/0061): append the 2026-27 season entry to his hero
module (now one command — `npm run hero:scaffold -- ace-bailey 2026-27`
emits the entry plus the season's guard skeleton, ADR-0063), move
`canonicalSeason`, author the live verdict plus the first
growth-sentence from that morning's `hero:report` (GROWTH section +
claim headroom), declare the growth claims and graduate the growth
vocabulary from the unshipped lexicon, and flip dark→live in
`season.config.json` — his 2025-26 argument stays frozen at its
permalink, and the SEASON OVER SEASON coda lights up that day.
_Shipped 2026-11-23 (gates first passing 11-18; the halts of 11-22/23
hid the signal two days): authored at 18 games through 11-22, the
growth-sentence on the mid-range lean (+12.1 to +1.6 share points),
the growth terms graduated with a registry-level rule keeping them out
of every first season argument (the frozen guards check only the
unshipped list), and the creation grain-premise test scoped to completed
seasons. The guard's header names the thin live claims (the diet inside
the neutral band by 0.004, making "a bit below" by 0.014)._
**Stretch:** Peterson's raw pulls begin when his season does (configured
2026-09-25: Darryn Peterson and Keyonte George 2026-27 join Ace in dark
mode, the Jazz-first site plan's three living arguments);
his page is born live the day the gates first pass on real thin data — the
"spin up cheaply" demo CONTEXT.md always promised, now with the gates
firing for real.

## Beyond v3 — in priority order (reordered 2026-07-23, at v3 close)

1. **Season-over-season** — same hero, two seasons, the growth story.
   _Designed 2026-07-23 (grilling + domain-modeling session; ADRs
   0060–0062, new CONTEXT.md terms: season argument, canonical season,
   season permalink, growth, growth coda, growth claim, prior argued
   season). The forcing constraint held: ADR-0059's flip replaced a
   hero's completed argument, so Ace's rookie-season argument would
   vanish at his projected late-November flip. The decisions, locked:
   the hero-season becomes the page unit — every argued season a
   complete argument at a stable `/<slug>/<season>` permalink, `/<slug>`
   the canonical alias, the flip a pointer move that preserves the prior
   argument frozen verbatim (ADR-0060; registry grows ordered seasons[]
   + canonicalSeason, one index tile per hero). The growth story is the
   SEASON OVER SEASON coda on the canonical page, outside the numbered
   acts: growth is movement in the vs-league residuals (each season
   against its own league), scoped to the two-axis spine + zone grain,
   rendered iff a prior argued season exists, from flip day, no added
   maturity bar (ADR-0061). Form: a season-pair dumbbell per zone on the
   diet-share-gap axis over the spine stat line, full zone-grain table
   twin (ADR-0062). A new growth claim kind consumes both seasons'
   payloads and asserts the movement itself; growth vocabulary stages
   through the unshipped lexicon and graduates at the first authored
   growth-sentence. Ships dark — fixture-proven until Ace's flip, the v3
   pre-positioning pattern._

   The build, two PRs in the summer window:
   1. **Per-season pages** — registry seasons[]/canonicalSeason, nested
      routing + permalinks, per-season URL derivation and titles,
      sync/deployed-guards iterating hero × seasons, the prior-page
      forward link (dormant until a second season argument exists).
      Visible immediately; every existing hero is the one-element case.
      _Done 2026-07-23. Guards select their season argument explicitly
      (`seasonArgumentOf`), so a flip can never silently repoint frozen
      claims; a registry coherence test locks the seasons[] invariants
      (unique, ordered, canonical present). Gate green (pytest 88,
      vitest 328); permalink, alias, and unknown-season fallback
      browser-verified._
   2. **Growth machinery** — the pure growth aggregation, the SEASON
      OVER SEASON coda (dumbbell + stat line + table twin), the growth
      claim kind + unshipped lexicon entry, `hero:report` GROWTH +
      claim-headroom rows, fixture-driven component and guard tests.
      _Done 2026-07-23. aggregateGrowthMetrics is the fifth pure
      aggregation, with loud identity gates (same player, chronological
      seasons); the coda fetches only the prior shot payload (five
      payloads on a canonical two-season page); the dumbbell dot classes
      carry their documented second meaning (emphasis = current season);
      movement figures subtract as displayed (formatSignedGap,
      ADR-0023). Growth vocabulary staged in the unshipped lexicon;
      GrowthClaim defined for the flip PR's graduation. Proven dark:
      aggregation unit tests, the five-payload coda render + the
      contradiction path over fixtures, and a golden-fixture
      `hero:report --prior-file` smoke run. Gate green: pytest 88,
      vitest 337, lint, build._

   Ace's flip PR (November) authors the first growth-sentence and
   graduates the vocabulary — deliberately out of this feature's scope.
   _Done 2026-11-23 (#107)._
2. **Hero scaffolding** — a generator that drafts heroConfig + a guard
   skeleton from `hero:report` output. Four manual adds have earned it,
   and it makes the mid-season Peterson born-live add (the ADR-0059
   stretch) nearly free at the moment it is most valuable.
   _Designed 2026-07-23 (grilling + domain-modeling session; ADR-0063,
   new CONTEXT.md terms: season-argument scaffold, authoring tripwire).
   The decisions, locked: the scaffold unit is the SEASON ARGUMENT
   (`npm run hero:scaffold -- <slug> <season>` — a new hero module when
   absent, a seasons[] append when present; flip-PR bookkeeping stays
   human). Mechanical fields get real values — the player name from the
   payload's `_meta`, the thesis formula, the conventional banner path,
   an eager registry entry — and every authored field is a
   `TODO(scaffold)` sentinel: the tool drafts no verdict prose, no
   claim thresholds, no crop judgment, ever (ADR-0017's boundary,
   extended; claim headroom stays an authoring input only). The guard
   skeleton is structure only and lands as a per-season guard file
   (`<slug>.<season>.guard.test.ts`; the four existing guards migrate
   by rename, making ADR-0060's frozen-argument discipline physical).
   An authoring tripwire — one shared pure helper, adopted by every
   guard, running outside the payload skipIf — holds the repo red until
   every sentinel is replaced and every referenced banner asset exists,
   closing the previously unguarded broken-banner hole. Preconditions
   hard-fail (all four derived payloads must resolve); nothing existing
   is ever overwritten, no force flag. Tested as a pure emit core in
   `src/scaffold/` with structural unit tests plus a temp-dir
   dynamic-import integration test; deliberately no byte-golden — the
   repo gate verifies every real scaffold._

   _Built 2026-07-23, two slices. Slice 1 (convention groundwork): the
   four guards renamed to per-season files (`git mv`, content
   unchanged), `src/heroes/authoring.ts` (the tripwire's one pure
   implementation: sentinel scan + asset existence) adopted by all four
   outside their payload skipIf — closing the broken-banner hole for
   existing heroes — with unit tests and every naming reference
   updated. Slice 2 (the tool): `src/scaffold/emit.ts` (pure emitters +
   EOL-aware structured edits for seasons[] append and registry
   registration), `src/scaffold/plan.ts` (validation, mode selection,
   never-overwrite refusals, dead-module healing), and
   `scripts/hero-scaffold.ts` (`npm run hero:scaffold`). Proven
   end-to-end against a staged copy of real payloads: the scaffolded
   files pass tsc + eslint as emitted, the payload suite skips pre-sync,
   and the authoring tripwire fails naming exactly the unauthored
   fields. The proof caught and fixed a real skeleton bug: a skipped
   describe still executes its factory at collection, so the skeleton
   loads metrics conditionally rather than at describe scope. Gate
   green: 379 vitest, lint, build._
3. **Archetype-adjusted selection** — deferred from v1 (CONTEXT.md, Selection
   benchmark). The first item that changes the comparison class, so it
   supersedes ADR-0002 deliberately or not at all. Hardest; last on purpose.
   Also the first item with any claim to a derive-side analytical index (see
   the not-to-do list's database line).

   _Explored 2026-07-24 (throwaway prototype; ADR-0064) — resolved "not at all,"
   for now. Archetype adjustment is a role-normalization: it moves the selection
   scalar ~0 for a value-neutral diet (Cody +0.007 → +0.011) and materially only
   for role-mispriced diets — UP for high-usage creators (SGA −0.054 → −0.005),
   DOWN for rim-runners (Gafford +0.158 → +0.087) — i.e. exactly where it would
   soften the sharpest current verdicts (SGA's negative selection is the hook of
   his page; grading it on a curve deletes it). The selection axis stays absolute
   (ADR-0002 reaffirmed): its role-blindness is what lets making + the line do
   their work. Revisit only for a genuinely role-mispriced hero (a rim-running
   big, a pure spot-up shooter) and then only as a secondary toggle, never
   replacing the authored league-benchmark number. The league-scale role corpus
   and derive-side index stay unbuilt until that case exists._

---

## Launch (August 2026) — open items

_Opened 2026-07-24, at the close of the directory redesign (ADR-0065). Every
phase above is shipped and the "Beyond v3" forward list is closed, so this is
the only near-term work besides October's activation. Scope is deliberately
narrow: what a first-time visitor meets, and what a shared link looks like
before anyone has clicked it. The plan was opened at a one-or-two-hero
assumption (Cody Williams certainly, as the reason the tool exists); the
roster has since grown to five arguments (Donovan Mitchell joined
2026-07-27 as the first `hero:add` add), still small enough that the
marquee-layout lens these items were judged under holds. Banner-photo
credits CLOSED 2026-07-30, in two moves: the credit hunt recovered
Clifford's (Troy Wayrynen, Imagn — from the file's own embedded wire
metadata) and Mitchell's (Ken Blaze, Imagn — exact reverse-image match),
then the author supplied the team-site source URLs for the rest — Keyonte
(Zach Beeker, NBAE via Getty Images — the one banner whose source caption
carries the explicit Getty license notice), Ace (via the Utah Jazz, no
photographer credited), and SGA (Jimmy Do, Oklahoma City Thunder —
correcting the long-standing "generated artwork" record; see the note
under the status table). Cody's and Keyonte's banners were then both SWAPPED the same day
(author-picked team-content frames from the Jazz's site — the Spurs dunk
follow-through and the Minnesota hanging jumper, each "via the Utah
Jazz") to exit the NBAE-via-Getty licensing tier deliberately; no
committed banner remains in it. All seven render credited in
/methodology's SOURCES section (ADR-0071); docs/image-credits.md is the
engineering record._

1. **The social card** — MVP shipped 2026-07-27: product-wide `og:` /
   `twitter:` meta in `index.html` with a 1200×630 card
   (`public/social-card.png`, the stacked wordmark on black, derived from
   the branding asset `public/Good Shots-02.png`). `og:url` is deliberately
   omitted: scrapers treat it as canonical, and a root value would collapse
   a shared hero link back to the front page. The same change cache-busted
   the icon links (`?v=2`) — Safari keeps showing a domain's old favicon
   until the icon URL itself changes, which is why phones still showed the
   Vite bolt after the new favicon set deployed.

   The deliberate upgrade shipped 2026-07-27 (ADR-0067): **per-hero
   cards** as generated marquee-grammar assets
   (`npm run cards:generate` → `public/social-cards/<slug>.png`, one per
   registered hero, guarded at exactly 1200×630) under **build-time
   emitted share pages** (`npm run build` finishes by writing
   `dist/<slug>[/<season>]/index.html` with swapped share meta and a
   per-page `og:url`). Build-time emission was the deliberate answer:
   the deployment stays static, the registry stays the single source of
   truth, and ADR-0022's runtime hero resolution stands — only what a
   non-JS scraper reads changed. The root keeps the product-wide card.

2. **The directory no longer explains itself** — a consequence of the
   marquee redesign worth taking a second look at, not a defect. The old
   index opened with a visible title and a deck ("Each page asks one
   question of one player's season (is he taking good shots?) and argues
   the answer: verdict first, evidence after"). The marquee dropped both:
   above the fold a cold visitor now meets a face, a name, and "Is he
   taking good shots? → The verdict", with the only remaining explanation
   in the footer line. For a returning reader that restraint is the point
   (it reads as a poster, not a pitch); for the launch audience, who have
   never seen the tool and arrive from a link, it may under-explain what
   the site *is*.

   The tension to resolve deliberately: prominence follows differentiation
   (ADR-0018), and what differentiates this tool is the argued verdict, not
   a tagline. So if explanatory copy returns it should earn its place
   rather than reinstate a generic deck. Options, roughly in increasing
   footprint: leave it (the thesis question is arguably self-explanatory);
   promote the footer line above the rail; give the marquee a single
   subordinate line under the cue; or restore a short deck under the
   wordmark. Worth watching real first-time reactions at launch before
   spending page weight on it.

   _Done 2026-07-30, closed together with item 8 (ADR-0071): the directory
   gains a two-sentence blurb between the marquee and the rail — plain
   prose, no heading (the outline stands), no popovers (the index stays
   button-free) — ending in a link to the new /methodology page, which is
   the full-story answer item 8 always promised. The marquee itself gained
   nothing: no deck, restraint intact._

3. **The featured player's name is not a heading** — closed 2026-07-27,
   exactly as scoped: the name is now an `h2` inside a flow-container
   `.index-marquee-text` (span → div), the element-level `h2` rule's
   margin and color neutralized in the class so the promotion changed
   nothing visually, and the index test holds the heading in the outline
   (`h1` site name → `h2` featured name → `h2` "More verdicts").

_Widened 2026-07-28 (planning session): a pre-launch polish round, items 4–8,
ordered roughly by effort. Items 4–6 are self-contained; 7 needs a small ADR;
8 may slip past launch without harm._

4. **Shared site footer** — the hero page's footer is a bare "← All players"
   line while the index footer carries the tagline and the social row.
   Extract one shared footer (tagline + social links + on hero pages the
   polished directory link) used by both pages. The constraints stand:
   outward links live in the footer, never the navbar (ADR-0065), and the
   way back sits after the argument, never above it (ADR-0022).
   _Done 2026-07-28: `src/app/SiteFooter.tsx`, rendered as a SIBLING of
   each page's `<main>` — a real contentinfo landmark, spanning the shell
   edge-to-edge on both pages (the index drops its `margin-top: auto`
   hack; the main's flex-grow already pushes the footer down). The way
   back is a 44px bordered pill in the social ring's own grammar, hero
   pages only (`directoryLink`); the index-side count test doubles as the
   guard that the directory never links to itself. Old `.hero-footer` /
   `.index-footer` rules replaced by `.site-footer`. Gate green (vitest
   419, lint, build); browser-verified both pages at desktop and mobile._

   _Re-formed 2026-07-30 (ADR-0071 amendment), after the methodology link
   made it a four-item row: one `space-between` row of items with very
   different weight left the tagline drifting between page classes, so
   the footer became a **1fr auto 1fr grid** — utility links left, the
   tagline pinned dead-center on every page, the social rings right. One
   ring grammar now carries both flanks (`.footer-ring` shares the social
   row's 44px recipe; the old way-back pill is retired as a distinct
   form), with the adaptive rule that a utility alone in its zone spells
   itself out as a labeled pill and utilities in company compress to icon
   rings — so hero pages show `← 📖`, the index a full "Methodology" pill,
   and the methodology page a full "All players" pill. The methodology
   glyph is an open book, chosen over an info "i" and a question mark by
   live comparison (the "?" reads as help once a label sits beside it).
   Accessible names ride the pill's own text and the ring's aria-label,
   so no test moved. Phones stack the tagline over one centered row of
   targets._

5. **Verdict consistency pass** — five verdicts authored across five adds
   have drifted in verbiage and criteria. The pass: `hero:report --deployed`
   for every hero, audit each verdict's vocabulary against the house bars
   (the CLAIM HEADROOM section is the shared ruler) and the lexicon, and
   rewrite drifted copy together with its guard claim mapping (ADR-0017's
   standing rule; the suite is the copy editor). A copy pass, not a
   generator — verdicts stay authored (ADR-0063's boundary).
   _Done 2026-07-28. The audit found the skeleton and vocabulary held
   across all five adds (answer word → selection → making turn →
   why-sentence → line sentence, adverbs honestly calibrated) with two
   real drifts: thirteen "setup: evidence" colons (an accidental house
   move — the author's preference is commas and periods) and one adverb
   miscalibration, Cody's FT conversion (−0.077) reading bare "below"
   while Mitchell's same-magnitude "well above" (+0.082) cleared the same
   0.05 bar. Treatment, author-chosen: the period split everywhere (the
   colon becomes a full stop; "The problem is shot making." was already
   the in-house model), Mitchell's lone semicolon resolved the same way,
   Cody upgraded to "well below the league rate once there" (guard
   constant renamed `WELL_BELOW_LEAGUE_FT_PCT`, same bar, the
   calibration-parity rationale recorded in its comment), and Cody's
   "when he gets there" aligned to the house "once there". The five
   verdicts now carry zero colons; no claim-backed vocabulary moved, so
   every guard held without loosening. Gate green (vitest 419, lint,
   build); Cody and Mitchell browser-verified._

   _Same-day follow-ups, both user-chosen: (1) the colon preference became
   a committed guard — `heroCopy.test.ts` asserts no colon or semicolon in
   any verdict, and CONTEXT.md's Punctuation style entry records the rule.
   (2) The audit generalized into ADR-0068: verdict grading words now
   price on a shared **house ladder** (`src/heroes/verdictLadder.ts` —
   neutral ±0.02 / material 0.05 / strong "well" 0.10 / "far" 0.15 PPS,
   plus the diet-lean, FT%, and FTA-rate analogs), consumed by all five
   guards and printed by CLAIM HEADROOM's header (new far tier). Three
   miscalibrations fixed at adoption (Ace's bare "above" priced at the
   neutral edge, "far" at 0.15 vs 0.25 on different pages, a
   material-named neutral constant), and the approximation words went
   two-sided everywhere (Mitchell's discipline: "about half" gained its
   floor, both "nearly triple"s their ceilings). Bars are floors — Cody's
   stricter 0.25 "far below" stands; looser never._

6. **Directory team marks** — give the marquee the featured hero's team
   mark, reusing the hero banner's wide-layout watermark grammar. Every
   registered hero already has a normalized, asset-tested `teamLogoPath`,
   so there is zero sourcing. Open decisions: whether the rail cards carry
   anything (skepticism recorded — small cards, three Jazz marks in a
   five-hero rail; the text eyebrow via `indexMetaOf` is the lighter
   alternative), and the ADR-0067 consequence: the share card renders the
   marquee grammar, so the same PR must either regenerate every card or
   record that cards deliberately stay mark-free.
   _Done 2026-07-28, resolved as **considered, declined** (ADR-0065 third
   amendment): four treatments were built or mocked on the real roster —
   the marquee mark behind the name, the same mark in the banner's exact
   watermark grammar (the strongest candidate: same corner and weight on
   consecutive pages), ghosted rail marks (vanish behind the figures —
   not busy, invisible), and a rail team-text eyebrow (clean, declined
   for restraint) — and none survived the question "does it add anything
   the derived eyebrow doesn't already say?". The directory stays
   mark-free, guarded by the index test (no logo asset renders anywhere
   on the index); the hero banner's watermark remains the mark's one
   home, and the share cards never changed. Gate green (vitest 425,
   lint, build)._

   _Rail overflow bug fixed in the same pass (user-caught at iPad-portrait
   width): the rail's sideways-scroll treatment lived only under the 640px
   phone breakpoint, so between 641px and 1024px the four fixed-width
   cards overflowed the PAGE — the whole shell scrolled sideways while the
   rail stood still (a roster-growth bug: three cards fit, Mitchell's
   fourth did not). The rail `ul` now owns its horizontal overflow at
   every width, with the snap/size rules moved to the `li` — the actual
   flex item; the old phone rule's `flex: 0 0 160px` on the anchor was
   inert all along, so cards ship at 190px everywhere, as they always
   visually did. Verified at 375/768×1024/1280: the page never scrolls
   sideways, the rail scrolls and snaps internally where it must, and a
   seventh hero can no longer break the desktop shell the same way._

7. **Usage rate as descriptive context** — a little more context for how
   the hero is used. The rail: the 0.44 coefficient is permanently
   forbidden (the not-to-do list) and conventional USG% embeds it, so the
   product never computes usage — it pulls the NBA's official `USG_PCT`
   and presents it as descriptive context only (the Matchup pattern:
   sourced, formatted, never evaluation; also the ADR-0064-blessed shape —
   role-relative descriptive color, never a re-graded number). Needs a
   small ADR, a schema touch (likely shot-payload `_meta` + golden regen),
   and a placement decision.
   _Designed 2026-07-28 (grilling + domain-modeling session; ADR-0069,
   new CONTEXT.md term: usage rate). The decisions, locked: ship the
   official `USG_PCT` (declining considered — the ADR-0064 role-context
   gap is real and load-bearing for reading verdicts fairly; `PCT_FGA`
   considered — no public calibration, blind to the line). Placement:
   the byline only, between season and frontier ("18.4% usage", one
   decimal, bare number), with the term popover carrying the definition
   and the only honest calibration — an even share is 20 percent; a
   computed league anchor would be rate averaging and never ships.
   Contract: shot `_meta` v5, required `usagePct` verbatim + source
   provenance, shot golden regen, all five deployed payloads re-derived
   and re-synced in the build PR. Sourcing: one league-wide Advanced
   artifact per season (`data/raw/_league/<season>/advanced/`) beside
   the totals artifact, written by the same pull script; on a living
   season the pull is frontier-anchored with the FGA oracle (the Advanced
   row's FGA must equal the payload's pre-drop season FGA — the spike
   falsified the GP form on Cody, whose five zero-FGA appearances put GP
   at 67 vs 62 shot-record games), so a lagging source defers the publish
   like any other. Vocabulary: "usage" is reserved — forbidden in
   verdicts, no claim kind; graduation needs its own ADR. The build's
   spike also proved Advanced-measure `DateTo` semantics and recorded the
   unit (a fraction, three API decimals)._

   _Built 2026-07-28, same day, exactly as designed (the FGA-oracle
   correction above was the spike's one amendment, exact for all five
   heroes on the real artifact). Shipped: the advanced artifact class
   under an extended league pull (per-class append-only skips, so a
   totals-only season gains just the missing artifact),
   `pull_league_advanced_snapshot` + the loop's frontier-anchored
   integration (explicit `--advanced-file` on the loop's shot derive;
   the replay's provenance-exempt list grew `usageSourceSnapshot`), shot
   schema v5 (`usagePct` stored as the verbatim fraction behind a (0,1)
   unit guard + `usageSourceSnapshot`), goldens regenerated over the new
   `league-advanced.truncated.json` fixture (whose GP deliberately
   exceeds the golden's game count by one zero-FGA appearance), all five
   heroes re-derived and re-synced, the byline segment with the usage
   term popover, "usage" reserved in the verdict lexicon, and the
   hero:report header line. Gate green (pytest 106, vitest 433, lint,
   build); byline and popover browser-verified on Cody (15.9%) and Shai
   (32.3%)._

8. **Methodology page** — a `/methodology` route of structural copy
   explaining league diet, the rollup rule, the decomposition identity,
   and the comparison-class stance; CONTEXT.md's Language section is the
   draft. No guard obligations (no per-hero claims, no numbers). Doubles
   as the low-footprint answer to item 2: a cold visitor learns what the
   site is without the marquee gaining a deck.

   _Done 2026-07-30 (ADR-0071), at full-story depth: THE MODEL / THE
   HONESTY RULES / THE DATA / THE VERDICTS in the acts' section-caption
   recipe, THE VOCABULARY re-rendering the glossary registry whole (one
   source, drift impossible; the page prints definitions in place and
   carries no Term popovers), and a closing SOURCES section crediting the
   imagery per registered hero — an optional `imageCredit` on the banner
   config, with unknown credits stated as "photograph credit pending"
   rather than omitted. `methodology` is a reserved route (registry
   collision guard); the shared footer links the page from everywhere and
   the page never links itself; the build emits
   `dist/methodology/index.html` with its own og:url over the product-wide
   card (ADR-0067's transform, first non-hero use). Gate green (vitest
   501, lint, build)._

9. **Payload caching** — added 2026-07-28 (user-noticed: a "Loading shot
   data…" flash on every directory → hero navigation, live site
   included). Diagnosis, verified against production headers: the host
   served `/data/*` with `max-age=0, must-revalidate` (four conditional
   round trips per visit, repeat visits included), and the fetches only
   started after React booted (HTML → bundle → boot → fetch — the
   waterfall was the flash).
   _Done 2026-07-28, two layers. (1) `vercel.json` serves `/data/*` with
   `max-age=300, stale-while-revalidate=86400` (ADR-0010 amendment: the
   staleness window priced against the daily-data-commit worst case).
   (2) The emitted hero pages preload their exact boot fetch set — four
   siblings plus the prior shot payload on a canonical page with a
   growth coda — via `payloadPreloadPaths` (ADR-0067 amendment;
   `crossorigin` load-bearing for as="fetch" matching). Repeat visits
   hit the browser cache with zero network; first visits download data
   in parallel with the bundle. Headers take effect on the next deploy._

   _Follow-up round, same day (user report from the deployed layers: the
   loading screen still always shows, and mobile first paint jumps out
   of the fallback font). Three residual causes, all fixed: (1)
   `/assets/*` — the hashed bundle, CSS, and all seventeen webfonts —
   still revalidated on every navigation; now `max-age=31536000,
   immutable` (ADR-0010 follow-up amendment; the HTML deliberately keeps
   revalidating). (2) `font-display: swap` + no preload meant first
   paint always set fallback type; the emit step now injects
   critical-font preloads (display latin 900, Public Sans latin
   400/500/600) into dist/index.html AND every emitted hero page,
   resolved from the built asset hashes, failing loudly on a missing
   family (ADR-0067 follow-up amendment). (3) The "Loading shot data…"
   indicator painted from frame one, guaranteeing a blink even with
   instant data — it now waits ~350ms before becoming visible
   (`.page-loading`), so warm loads never show it and slow first visits
   still do. Error states stay immediate._

10. **Verdict voice pass** — opened and closed 2026-07-29 (ADR-0070; branch
    `task_ResearchVerdictVoiceTuning`). The five verdicts were each honest
    and ladder-calibrated, but five drafting sessions had produced one
    recognizable house voice. The author red-penned a before/after pair per
    hero (`docs/voice/samples/`), the recurring deltas distilled into a
    committed voice guide (`docs/voice/VOICE.md`, wired through CLAUDE.md's
    agent-skills section; samples outrank the guide), and all five verdicts
    were rewritten to the locked Afters with guards moved claim-for-claim:
    two catch-and-shoot grading words priced UP to the ladder's far bar
    because the data clears it (Keyonte +0.172, Ace −0.176, vs the 0.15
    floor), a new within-diet share claim behind Keyonte's "the looks he
    gets least often", Mitchell's assist claim flipped to the complement
    unassisted floor (61.5% at complete coverage), and his under-bar
    long-two claim (1.37x league) retired with its sentence. Voice never
    overrode data: the red-pens' three honesty collisions ("short
    mid-range" false at the band grain, "in basketball" vs the
    line-vs-floor scope, "long pull-up jumpers" as an unguardable
    cross-family claim) were corrected against the payloads before landing.
    Gate green (vitest 435, lint, build). _The loop's first live use
    followed the same day: adds six and seven (Clifford, Raynaud) were
    drafted under the guide, red-penned lightly, and archived as the
    corpus's first draft-to-red-pen pairs — seven pairs total, two new
    voice moves recorded (the ledger metaphor family and the watch
    sentence; ADR-0070 amendment)._

---

## Season-start parking lot — undesigned ideas (opened 2026-07-28)

_Recorded ahead of the 2026-27 activation, deliberately undesigned: each
needs its own grilling/domain-modeling session (and likely an ADR) before
build. Written down so the constraints already attached to them don't get
rediscovered._

- **Engagement chart pipeline** — a social-asset content class beside the
  hero pages: small-dataset daily/weekly charts for season-start engagement
  (daily shot charts, weekly diet drift, "first N games vs league" small
  multiples, rookie trackers). The `cards:generate` pattern is the
  precedent — generated PNGs from committed data — riding the season
  loop's daily reconciled frontier, so the data supply is already solved.
  The honesty constraints apply (visible denominators, no rate averaging,
  descriptive thin-sample language); the eligibility gates do not — these
  are not hero arguments. Rookies pre-gate-pass are exactly this class's
  job: Peterson's born-live page is the product answer, social PNGs with
  plain denominators the pre-flip answer. Design session ~September.

- **Running league diet** — the league baseline as a within-season time
  series. `DateTo` is proven (v3 Phase 0: true as-of baselines), so the
  series accrues naturally in the raw layer once the loop runs daily, and
  2025-26 is reconstructable retroactively (local-only pulls). Undecided
  surface: a league page (the first non-hero data surface — new territory),
  methodology-page content ("watch the benchmark settle"), or fuel for the
  engagement charts. Early-season volatility is both the content and the
  caution.

- **Conclusion coda / badges** — a closing recap of how the argument
  resolved, possibly as cross-hero icons ("catch-and-shoot expert").
  The workable shape is *claims made visible*: authored per season
  argument, each badge backed by a declared claim kind (the guard
  machinery extends naturally — a shared badge lexicon, so a badge means
  the same guarded thing on every page carrying it), rendered as a coda
  that re-presents the verdict's claims. Never a second verdict surface:
  ADR-0018's answer-first structure is the rail. Voice is the design risk
  (editorial register, not 2K-style gamification).

- **Player tags / taxonomy** — parked until the roster outgrows the rail
  (ADR-0065's own escalation line). Structural tags (team, draft year) are
  cheap registry facts whenever wanted; judgment tags are role vocabulary
  under lexicon discipline. Likely the same system as the badges arriving
  from the other direction — design the two together.

---

## The standing not-to-do list

- **No hero switcher.** One argument per page (ADR-0018/0022). Multi-hero is
  a directory of pages at real URLs — one deployment, plain links — never a
  dropdown over one page.
- **No creation inference from Case 1 data.** `ACTION_TYPE` stays quarantined
  in the raw layer (ADR-0005); creation claims are legal only when they cite
  shipped Case 2 contexts (ADR-0029). Case 3 assist claims use their own
  worst-case-bounds guard; vocabulary whose family has not shipped stays out
  of verdicts entirely.
- **No rate averaging.** Rollups sum makes and attempts, always (ADR-0004).
- **No loosened guards.** Palette, verdict claims, golden, drift: when a
  guard fails, fix the thing it guards — never the assertion (ADR-0014/0017).
- **No trip estimator.** The 0.44 coefficient and every successor are
  permanently forbidden; hero-side trips are exact, and where exact league
  data does not exist the product goes descriptive, never approximate
  (ADR-0053/0055).
- **No league-comparative trip-taxonomy claims** without a league-wide
  play-by-play corpus (ADR-0038's stance extended to trips; ADR-0055).
- **Technicals are never trips** and never evaluation — counted and reported,
  the backcourt pattern (ADR-0053).
- **Never guess a zone for a shooting-foul trip.** The denied attempt's point
  class is knowable (2 FT vs 3 FT); its location is not (ADR-0012/0019 ethos,
  ADR-0053).
- **No database in front of the product.** The record store (Postgres,
  ADR-0080) sits BEHIND the committed export: raw stays append-only
  verbatim blobs, the store is rebuildable from them, and the deployed
  layer stays committed JSON fetched by a static app (ADR-0006/0010). The
  app never queries a database; a live query path is deferred until some
  surface needs queries that cannot be enumerated at export time, and it
  would then front only that surface — never the contracts, the deployment
  story, or the frontend seam. (This line used to say "no database in the
  product architecture"; ADR-0080 moved the line, not the principle.)
- **No frontier tolerances.** "Within one game" is still a tolerance
  (ADR-0058): a living season publishes exactly reconciled through its
  frontier or not at all; lag defers, contradiction halts.
- **The automated commit class is data-only.** The season loop never commits
  code, copy, config, or guard changes (ADR-0057); a red morning is fixed by
  a human rewriting the guarded thing, never by the loop or by loosening the
  guard.
