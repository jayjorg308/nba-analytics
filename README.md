# NBA Good Shots

Good Shots is a Utah Jazz site. Its front page is the Jazz's current season: the latest game and the three before it, the players the season is about, and the season's shot evidence. Every published game has a report card, every Jazz player who appeared in it has a night, and every player with a shot for the team has a season page. Beside the team sit the arguments, interactive essays that each answer three questions about one player's season: **is he taking good shots, how does he create them, and what does his foul-drawing add that the shot chart cannot see?**

Most shot charts lead with a scatter of makes and misses and leave the reading to the viewer. An argument leads with a verdict in plain language, guarded by tests, and then shows its work in four acts over one reconciled season:

1. **The where.** A two-axis decomposition in points per shot (PPS), a zone-shaded court, and per-zone details.
2. **The how.** Creation contexts measured against the league.
3. **The credit.** Official evidence of which makes were assisted.
4. **The line.** Free throws counted by trip and priced against the floor.

The page asks a question, answers it, then proves the answer. It is not a general-purpose stats dashboard.

**Live at [nbagoodshots.com](https://www.nbagoodshots.com/).** The [Utah Jazz's 2026-27 season](https://www.nbagoodshots.com/) is at the root. The [directory of arguments](https://www.nbagoodshots.com/arguments) lists complete arguments for [Cody Williams](https://www.nbagoodshots.com/cody-williams) · [Keyonte George](https://www.nbagoodshots.com/keyonte-george) · [Shai Gilgeous-Alexander](https://www.nbagoodshots.com/shai-gilgeous-alexander) · [Ace Bailey](https://www.nbagoodshots.com/ace-bailey) · [Donovan Mitchell](https://www.nbagoodshots.com/donovan-mitchell) · [Nique Clifford](https://www.nbagoodshots.com/nique-clifford) · [Maxime Raynaud](https://www.nbagoodshots.com/maxime-raynaud) · [Bub Carrington](https://www.nbagoodshots.com/bub-carrington) · [Alex Sarr](https://www.nbagoodshots.com/alex-sarr) · [Austin Reaves](https://www.nbagoodshots.com/austin-reaves) · [Jalen Brunson](https://www.nbagoodshots.com/jalen-brunson), with [the methodology](https://www.nbagoodshots.com/methodology) behind them. Each is argued on 2025-26 except Ace Bailey's, whose page carries his living 2026-27 season and keeps [2025-26](https://www.nbagoodshots.com/ace-bailey/2025-26) at its permalink.

Every argument's byline carries the hero's official usage rate and his season's reconciled frontier, as in Cody Williams's "15.9% usage · through Apr 12, 2026 · 62 games". The usage rate is the NBA's own figure, shown as context for his role and never computed here. The frontier takes one form for completed and living seasons, so a verdict always reads as a statement about the season through a stated date.

## What the model measures

The first act separates two ideas that most shot charts combine:

- **Shot selection** asks what the player's chosen locations would be worth at league-average shooting. It compares his diet-weighted expected PPS with the expected PPS of the league's shot diet.
- **Shot making** asks what his conversion adds or subtracts once that diet is held fixed. It compares his actual PPS with the PPS expected from his locations.

Together they form an exact decomposition:

```text
league diet PPS + selection delta + making delta = actual PPS
```

The second and third acts ask how those shots were created, from two independent sources:

- **The second act** compares the player's PPS and attempt share with the league's across Case 2 tracking contexts: how the shot arrived, shot-clock bands, and closest-defender bands. These are the NBA's aggregate tracking categories, never labels inferred for individual shots.
- **The third act** uses Case 3 shot context. It joins official play-by-play to exact shot identities and classifies each make as assisted, unassisted, or unknown. It reports assisted share by shooting area without inventing a league baseline. Unknown makes widen conservative coverage bounds, and when coverage is complete the Unknown, Coverage, and Bounds columns are left out.

The fourth act prices the scoring the shot record leaves out. Free throws are rebuilt from the same play-by-play corpus as **trips**, where a trip is the free throws awarded from a single non-technical foul, shot as one visit to the line. Every trip carries a class recording how it arose, such as a shooting foul, the bonus, or an and-one, and the classes fall into two tiers. Attempt-equivalent trips end the possession in place of a field-goal attempt. Add-on trips add points on top of an attempt or possession that already stands. The act compares foul generation, measured by FTA rate and FT share of points, and free-throw conversion with the league's. It charts expected points per trip against the league's zone PPS values, so a drawn foul and a taken shot are weighed in the product's one value unit.

The court opens on a Zones view, where each zone's color shows the player's field-goal percentage against the league's in that zone. Clicking a zone opens its details: makes and attempts, FG%, PPS, diet share, the league's figures beside his, and its place on the fixed making scale. A secondary Shots view shows every made and missed attempt on the half court, with the matchup and, for makes, whether the scorer credited an assist.

The product holds to these honesty rules:

- Good shots are defined by expected point value, not by whether they went in.
- League rates and context rollups are built from makes and attempts, never by averaging percentages.
- Small making samples are flagged, not hidden.
- Backcourt shots, and rows whose zone and point value contradict each other, are excluded from evaluation and reported.
- Creation claims cite shipped tracking or play-by-play evidence, never Case 1 action-type proxies.
- An assisted make requires explicit official scorer credit, an exact join between shot and event, and exact reconciliation with the team box score.
- Unknown makes never become unassisted, and unassisted never means self-created.
- A hero's trips are exact reconstructions that reconcile per game with the box score and per season with an independent league source. The 0.44 free-throw trip estimator, and any successor to it, is permanently forbidden.
- A shooting-foul trip keeps the point class of the attempt it denied, two or three free throws, but is never guessed into a zone. Technical free throws are never trips. They are counted and reported, and kept out of evaluation.
- League free-throw comparisons include technicals on both sides because league totals cannot exclude them, and any claim about generation or conversion must also survive the hero's own cut without technicals.
- Usage rate is presented, never computed. Conventional usage math embeds the forbidden 0.44 estimator, so the page shows the NBA's official figure as context only. An exact FGA reconciliation ties it to the payload's own record, it stays out of evaluation, and its vocabulary is reserved out of verdicts.
- Authored verdicts are guarded by tests against the deployed data. Their grading words ("well above", "far below") are priced on one shared house ladder, so the same word promises at least the same magnitude on every page.
- Displayed deltas are derived from their displayed anchors, so the arithmetic on screen always reconciles.

## Data pipeline

The project pulls from several unofficial stats.nba.com endpoints:

- `shotchartdetail` for every shot, the league's zone baselines, and the pre-game rulers.
- The tracking dashboards, `PlayerDashPtShots` and `LeagueDashTeamPtShot`, for aggregate creation contexts and their league comparisons.
- `PlayByPlayV3` paired with `BoxScoreTraditionalV3` for per-shot assist classification, free-throw trip reconstruction, and the box-score checks.
- `LeagueDashPlayerStats` season totals, which serve as both the free-throw completeness oracle (Gate 5) and the league free-throw baseline. Its Advanced measure supplies each hero's official usage rate.
- `LeagueGameLog` for the league's record of each game and each ruler's game count, and `CommonTeamRoster` for the team roster.

The NBA's stats site blocks cloud IP addresses, so every pull runs locally, never in CI or on the deployed site.

```text
stats.nba.com
  → append-only shot, tracking, play-by-play, box-score, roster, game-log, and league totals/advanced snapshots (gitignored)
  → the record store: Postgres (Neon) holding observations at natural NBA identity (ADR-0080)
  → exported payloads: the four hero contracts, the team shot payload, and the game files (gitignored)
  → explicitly synced deployment copies in public/data/ (committed)
  → static deployment at www.nbagoodshots.com
```

Since the 2026-08-24 cutover (ADR-0080), the middle of that pipeline is a relational record store. Loaders upsert each snapshot's observations with classified change detection. Cumulative growth flows through, and a correction, decrease, or deletion to a hero's own rows halts for a human. The season loop accepts and records a few league-side changes, such as a revised league frame or a player rename. The derived tables, free-throw trips and shot context, rebuild through the unmodified derive grammars. Before the store became the production path, its four payload exports were proven byte-identical to the committed corpus for every registered hero. The raw snapshot files remain the append-only rebuild source, and the file derives remain for golden regeneration and as an explicit fallback engine.

Adding a completed-season hero is one resumable command. It runs the whole recipe: the raw pulls, the four derives, the games the shared play-by-play corpus is missing, the config scaffold, the headshot and share-card assets, the deploy sync, and the closing authoring report.

```bash
npm run hero:add -- "Player Name" 2025-26
```

Each step is still its own command underneath, for partial reruns and the living-season tooling: the `ingestion/pull_*.py` and `ingestion/derive_*.py` scripts, `hero:scaffold`, `cards:generate`, `hero:sync`, and `hero:report`. A failed add is rerun with the same command and continues where it stopped.

`hero:report` prints the computed story, covering selection, making, creation contexts, assisted makes, and the free-throw line, and closes with a claim-headroom section that states every verdict-grade gap against the house bars. It runs before any hero copy is written or changed. `hero:sync` is the explicit, reviewable step that copies the four latest derived contracts to `public/data/<player-slug>/`: the shot payload, `.creation.json`, `.context.json`, and `.freethrow.json`. It requires all four, so a partial sync fails, and with no arguments it syncs every season argument of every registered hero. The browser fetches those committed files and validates them with Zod. It never contacts the NBA API.

For a new hero, or a new season argument on an existing one, `npm run hero:scaffold -- <player-slug> <season>` generates the mechanical skeleton first, and `hero:add` runs it automatically. It writes the hero config module, created or with its season list appended, the per-season verdict-guard skeleton, and the registry entry. It reads the player name from the derived payload and leaves every authored field as a `TODO(scaffold)` placeholder. A committed authoring tripwire keeps the test suite red until every placeholder is replaced and every image asset the hero references exists: the banner photo, the directory's headshot, and the team mark. A half-finished hero can't merge. The tool drafts structure, never judgment. Verdict prose, claim thresholds, and image crops are always the author's to decide.

### Living seasons

`season.config.json` names the live hero seasons and the live team seasons, and carries the tracking-shortfall registry, the characterized NBA tracking outages pinned per game. The season loop (`npm run season:update`) publishes only at the **reconciled frontier**, the latest game date at which every source is coherent, with any tracking gap explained by a pinned outage. Play-by-play availability sets the candidate date, and the cumulative sources are pulled with that date as their ceiling. A tracking gap the pins do not explain moves the frontier back, so upstream lag defers a publish and never fails it, while a contradiction halts for a human. On a green day the loop lands a data-only commit whose message carries the session report. Any red run, including a verdict guard broken by the night's games, halts the publish until a person rewrites the copy and its claim mapping together. A season before its flip runs dark. It derives and reports daily and publishes nothing until all five eligibility gates pass, and the flip ships as an authored, reviewed PR.

The loop runs from its own clone of the repository, kept on `main`, so the branch checked out for development never decides what publishes. Two scheduled tasks drive it through `scripts/season-update.ps1`. One runs every live session at 06:30, and the other runs the Jazz team session again at 23:45, so from opening night a game can publish the night it ends. The wrapper pulls `main` before each run, and the loop refuses to write to the production record store or make a data commit from any other branch. After every session, halted or not, the raw layer is copied to a private Cloudflare R2 bucket, copy-only and immutable, so the append-only rule holds off the machine too (ADR-0006, as amended). Two report-only steps follow every team session. One checks each published game's two box lines against the league game log and names any game the NBA has corrected since it published, and the correction itself travels by PR. The other is a photo finder that lists candidate photographs for the games without one.

`python ingestion/season_replay.py` is the proof run before each activation. It drives the real loop over a calendar of historical frontier dates against a completed season and requires three things: an exact frontier every day, the flip signal on exactly the boundary day, and a final frame that reproduces the committed payloads byte for byte, apart from provenance fields. Its first run, on 2026-07-23 over Cody Williams's 2025-26, passed every oracle on the file derives. Its second, on 2026-08-24 over the same season, passed every oracle on the record-store engine against a throwaway Dockerized Postgres, taking the store through its whole lifecycle from empty. That run authorized the cutover.

New team marks should be normalized before being assigned to a hero:

```bash
npm run logo:normalize -- public/img/<team>-logo.png
```

The asset guard requires a transparent 1024×1024 canvas with the visible mark centered, so every team's banner can share one treatment.

## Hosting

The project is a static React and Vite application, deployed from the repository to Vercel and served at [www.nbagoodshots.com](https://www.nbagoodshots.com/). It has no runtime backend. The built app and its committed JSON payloads are the whole deployment, and the browser reads its data only from those files, never from an API or a database. The record store (ADR-0080) sits on the ingestion side, behind the export pipeline, and the deployed site never touches it.

The rewrite in `vercel.json` sends any path without a file of its own to `index.html`. The app reads the path once at load and resolves it against the hero registry, `src/heroes/registry.ts`, and the team registry, `src/teams/registry.ts`. Navigation uses ordinary links and full page loads, so each page is a self-contained, shareable URL rather than view state in a player switcher. Vercel Analytics is included in the app.

Shared links preview their page. The build's last step emits a real file at every hero route, the canonical alias and each season permalink. Each is a copy of the built page whose title, description, `og:` and `twitter:` card, and `og:url` name that player over his 1200×630 share card. `npm run cards:generate` renders those cards into `public/social-cards/` from the committed headshot, wordmark, and pinned fonts. Static files are served before the rewrite applies, so scrapers read each page's own meta while the app boots the same way everywhere.

The root, `/jazz`, and each earlier season's page, such as `/jazz/2025-26`, preview a static season card, the team mark beside the wordmark, drawn by the same command. Every player season page names its player in its title, description, and `og:url` over his season's card, so a new shooter needs no new art. Every report card previews its own game card, which `npm run cards:games` draws from committed files with the score, the two answers, and the game's court, and the season loop runs it for each new game. When a game's photograph lands, its card is redrawn once with the photograph in the court's place, and the preview's alt text names whichever the card shows. Every player's night names him over that game's card, and `/arguments` keeps the product-wide wordmark card. The root's page carries no `og:url`, because the host also serves it for every route without a page of its own.

The emitted pages also preload their exact payload fetches and the above-the-fold webfonts. `vercel.json` serves hashed assets as immutable and data payloads as stale-while-revalidate, so a repeat visit renders without a loading state.

One deployment serves these routes:

- `/`: the Jazz home, the canonical team season rendered at the root, described under `/jazz` below.
- `/arguments`: the directory. A headshot marquee sits over a name-only rail of every argument, the Jazz arguments first, read straight from the registry, with one line of self-explanation between them.
- `/<player-slug>`: the canonical alias, which renders the hero's current argument in place.
- `/<player-slug>/<season>`: a stable permalink for every argued season. A hero is a directory of season arguments, and a live flip moves which season the alias renders and freezes the prior argument verbatim at its permalink.
- `/methodology`: the one static page. It explains how the numbers are made and read, in structural copy with no per-hero claims, and closes with the image credits. Its vocabulary section re-renders the same glossary registry the in-page dictionary popovers read, so the two can never disagree.
- `/compare`: the comparison tool, a tool and not an argument. It shows two shot profiles side by side, either two registered players in one shared season or one player before and since a split date, over exact windows and one shared league baseline. The zone evidence appears as per-zone priced calls, and a player comparison adds the free-throw line under the same call grammar. It names no verdict and no winner, and the URL holds the whole comparison, so every result is shareable and reproducible.
- `/jazz`: the same home at its alias, also a tool with no verdict. It shows the season banner, the latest game's report card in brief with the three games before it, the season's featured players as headshot cards over a rail of every other shooter, the season's quadrant, the team's season shot profile against the league zone by zone, a game ledger, and the arguments. The 2026-27 featured players are Keyonte George, Ace Bailey, and Darryn Peterson. It opens on the 2026-27 season and keeps the completed 2025-26 season at `/jazz/2025-26` in the same layout.
- `/jazz/<date>-<opponent>`: a game's report card, for example `/jazz/2026-10-23-nop`. It opens on the score over the night's title, with the game's own photograph once one is added. It then places the game on the season's quadrant, answers whether the shots were good and whether they fell, sets both teams on the same terms, and lists each player's line. Every game is priced against the league as it stood entering that day.
- `/jazz/<date>-<opponent>/<player-slug>`: a player's night, opened from his name on the report card. It shows his two answers on the same terms, his free-throw line and assisted makes as counts, his shot chart, and a receipt of every attempt and trip in game order down to his box points.
- `/jazz/<player-slug>`: the season page of a player with a shot for the team that season, at `/jazz/<season>/<player-slug>` for an earlier season. It shows his games on the same quadrant, his season zone by zone, and his game log, where each game opens his night. Every night links to it, and so does a Jazz argument.

An unknown path renders the directory with a short note. Navigation is plain links: the directory's player links, the "Good Shots" wordmark in the site navbar, which leads home to the Jazz season, and the footer's Arguments link on every page but the directory itself. There is no player switcher, and the navbar carries no hero list or menu. The shared footer has three zones: utility links on the left, the tagline in the center, and social links on the right. A utility link alone in its zone shows its label, and utilities that share a zone show as icons.

## Running locally

The project needs Node.js 22 and Python 3.12, the versions CI uses. Docker is needed only for the record-store tests and the replay proof, which run against a throwaway Postgres container and skip with a visible notice without it. Ingestion against the production store reads its connection string from a gitignored `.env`, whose shape `.env.example` documents.

```bash
npm install
pip install -r ingestion/requirements.txt
npm run dev
```

Run the full gate before calling a change done:

```bash
npm test
npm run lint
npm run build
python -m pytest ingestion -q
```

The suite is safe to run on a clean clone. It includes:

- cross-language golden contracts for the six payload contracts and the season index
- real-data tests that skip when local snapshots are absent
- exact tracking, assist, and free-throw trip reconciliation
- four-way frontier equality across the deployed sibling payloads
- the pinned tracking-shortfall guard
- the usage-rate unit guard and the FGA oracle
- the season loop's decision-logic and branch-guard tests
- deployed-payload guards and per-season verdict guards
- the authoring tripwire, so no scaffold placeholder or missing image asset can merge
- the share-card guards: a committed 1200×630 card per registered hero, registered team season, and published game, the share-meta transform tested against the real `index.html`, and each game card's alt text held to what the card draws
- the game-photograph tripwire
- display-identity checks and court geometry checks
- the committed contrast guard for the making palette
- the punctuation guards for the glossary and hero copy
- the methodology page's own suite: every glossary entry rendered, every registered banner credited, and no em dash anywhere on the page
- the reserved-route guard, which stops a hero slug from shadowing a static page
- the asset guard for normalized team logos

## Roadmap

v1 through v2.6 have shipped. They delivered the selection and making argument, the verdict-first presentation, the interactive court, the registry-based hero architecture, league-relative Case 2 creation contexts, per-shot Case 3 assisted-make analysis, and THE LINE, which counts free throws by trip and carries a guarded line-sentence per hero. An estimated per-shot clock was gated on its own and left out of v2.5.

**v3: living seasons** is built and its machinery is proven (2026-07-23). It added Ace Bailey as the fourth hero, whose season surfaced the first characterized tracking outages in a hero's data, now handled exact-or-reported with per-game pins. It also added the reconciled-frontier contract in all four payloads' metadata, the restored hero directory, the season loop with automated data-only commits gated on the full test suite, and the replay proof. The replay proof drove the production loop over seven historical frontier dates against a completed season, reproduced the committed deployment byte for byte apart from provenance, and fired the flip signal on exactly the right day. Activation for 2026-27 was a configuration change. The Jazz team session has published since 2026-10-28, and the first hero season since its flip on 2026-11-23, described below.

**Season-over-season** is built (2026-07-23). The hero-season is now the page unit, and every argued season keeps a stable permalink with the hero URL as its canonical alias. The SEASON OVER SEASON growth coda shows movement in the residuals against the league, each season measured against its own league. It shipped dark and first rendered at Ace Bailey's flip on 2026-11-23. **Hero scaffolding** is built (2026-07-23). A season argument's mechanical skeleton is one command, and the authoring tripwire holds it unmergeable until the copy is authored. **Archetype-adjusted selection** was explored and declined (2026-07-24, ADR-0064). A throwaway prototype showed it is a role normalization that would soften the current roster's sharpest verdicts, so the selection axis stays benchmarked against the whole league, reaffirming ADR-0002. With that resolved, the planned roadmap was complete, leaving the 2026-27 activation and the first live flip as operations.

**Launch tooling** (2026-07-27). The standing add recipe became the one resumable `hero:add` command (ADR-0066), proven the same day by adding Donovan Mitchell as the fifth hero, and shared hero links gained per-hero social cards through share pages emitted at build time (ADR-0067).

**Launch polish** (2026-07-28). The pre-launch round closed in one day. It delivered:

- a shared site footer on both page types
- a verdict consistency pass across all five heroes that grew into the house ladder, where grading words price on one shared scale that every guard consumes (ADR-0068)
- payload and asset caching, with payload and critical-font preloads on the emitted pages
- directory team marks, considered and declined for restraint (ADR-0065)
- usage rate as sourced descriptive context: the official `USG_PCT` on every byline, presented and never computed, verified through an exact FGA reconciliation, and reserved out of verdict vocabulary (ADR-0069)

**Verdict voice** (2026-07-29, ADR-0070). Authored copy is now drafted from a committed voice guide distilled from red-penned before-and-after samples, which outrank the guide where they disagree. Voice works only inside the house rails. A voice edit never re-grades a magnitude word, and one that adds a fact adds a guarded claim. The Kings adds, Nique Clifford and Maxime Raynaud, were the guide's first live use and brought the roster to seven.

**Launch complete** (2026-07-30, ADR-0071). The last two launch items closed together. The methodology page ships as the site's one self-explanation page, and the directory gains a single line of self-explanation linking it, so a cold visitor learns what the site is without the marquee gaining a deck. The same change made image credits reader-facing. Every banner is credited on that page, and an unknown credit is stated plainly rather than omitted. That left only operations, the 2026-27 activation and the first live flip, both since done and described below.

**Comparison page** (2026-08-12 to 2026-08-23, ADRs 0073 to 0079). The first page after launch, `/compare` renders two shot profiles side by side, either two registered players in one shared season or one player before and since a split date. It works over exact comparison windows, one shared league baseline, and state held in the URL. The zone evidence ships as a scoreboard of priced calls (ADR-0078), chosen from a prototype of four variants. Player comparisons carry the free-throw line in the same grammar (ADR-0079): season-line cards with Draw edge, Conversion edge, and Reliance lean calls over the transposed trip taxonomy. Free throws needed no data change in players mode, since a full-season window is exactly the season-total contract. The before-and-since mode leaves them out until a date-grained free-throw contract exists.

**Database migration** (2026-08-24, ADR-0080). The storage pipeline gained a relational middle in one day, grilled decision by decision beforehand. A Neon-hosted Postgres record store now holds every observation at natural NBA identity, including shots, all-player play-by-play events, box lines, tracking splits, and league oracles. It is product-blind and rebuildable from the raw layer, and derived trips and shot context rebuild through the unmodified derive grammars. The migration was held to a byte-identical parity oracle across all four contracts and all registered heroes, and it closed with the season loop cut over to the record-store engine after a second replay proof passed every oracle on it. The committed payloads and the static site are unchanged by design. The oracle also caught real defects: collapsed duplicate play-by-play events, and absolute local paths shipped in deployed payload provenance. The store makes possible the date-grained free-throw contract the comparison page's split mode is waiting on.

**Jazz-first direction** (2026-09-24 to 2026-09-25). The next season belongs to one team. The [Jazz-first site plan](docs/plans/jazz-first-site.md) turns Good Shots into a Utah Jazz site for 2026-27, with a shareable report card after every game and living arguments for Keyonte George, Ace Bailey, and Darryn Peterson, while every other argument stays frozen at its permalink. Its first phase merged two prototype lines, the team page and game cards, into one history. It also hardened the season loop for a live team: its own clone, a pull before every run, a branch guard on production writes and data commits, a game-night window, and an off-machine copy of the raw layer. Setting up the clone also caught a path bug that would have written absolute local paths into the record store's snapshot catalog and every payload's provenance, the same class of defect the migration had caught once already.

**The Jazz home** (2026-10-28 to 2026-10-29, ADRs 0087, 0094, 0095). The 2026-27 season went live through the season loop, which publishes each new game's report card in its nightly sessions. The report card gained the poster banner and numbered acts, every Jazz shooter gained a season page, and the site root became the Jazz home, chosen from a two-variant prototype. The directory of arguments moved to `/arguments`, and every argument URL stayed the same.

**The player's night** (2026-10-30 to 2026-10-31, ADR-0096). Every Jazz appearance gained a page of its own, one player's game read from the same game file as its report card and priced against the same day's league, so its numbers are his dot on his season page. The layout was chosen from a two-variant prototype. The earlier game cards it replaced retired the next day with their game-log files, and the three Jazz heroes' card links now forward to their nights.

**Game photographs** (2026-10-29 to 2026-11-05, ADR-0094). A game publishes on a typographic banner with no person involved, and its photograph arrives later by PR, only ever a frame from that game. A finder lists each unphotographed game's candidates from the team's news page, and a person chooses one, confirms its game, and writes its alt text. Every 2026-27 game published through 2026-12-06 has one.

**The first live flip** (2026-11-23). Ace Bailey's 2026-27 argument went live on 18 games, five days after his gates first passed. His 2025-26 argument stays frozen at its permalink, the SEASON OVER SEASON coda rendered for the first time, and the first growth-sentence graduated the growth vocabulary under its own claim kind. Keyonte George and Darryn Peterson run dark until their gates pass.

See [docs/ROADMAP.md](docs/ROADMAP.md) for phase details, the activation checklist, and the standing constraints.

## Technology and project docs

The project is built with React 19, TypeScript, Vite, Zod, Python, and hand-rolled SVG. The app is dark-only, uses self-hosted webfonts, and has no charting or client-side router dependency.

- [CONTEXT.md](CONTEXT.md) defines the project language and analytical model.
- [docs/adr/](docs/adr/) holds the architectural decision records behind the product, data, presentation, and deployment choices.
- [docs/ROADMAP.md](docs/ROADMAP.md) tracks shipped phases and upcoming work.

## License

Copyright © 2026 Jayson Jorgensen. All rights reserved.

This repository is public so the method can be read and the arguments checked. It is not open source: no permission is granted to copy, modify, or redistribute the code, the derived payloads, or the authored analysis. If you want to build on it, ask.

Player photographs, headshots, and team marks are the property of their respective owners and appear here for non-commercial illustrative purposes. Each is credited on the [methodology page](https://www.nbagoodshots.com/methodology), except a game's own photograph, which is credited on that game's report card and share card, with the engineering provenance recorded in [docs/image-credits.md](docs/image-credits.md).
