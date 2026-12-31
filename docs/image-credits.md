# Image provenance

_This file is the engineering record (URLs, pull dates, derivation notes).
The reader-facing credits render at `/methodology`'s SOURCES section from
each hero config's `imageCredit` field (ADR-0071); the two update together.
**All seven banners are credited as of 2026-07-30**: two recovered by the
credit hunt (Clifford from embedded metadata, Mitchell by reverse-image
match) and the remaining five resolved by the author supplying the
team-site source URLs — which also corrected this file's long-standing
sga-hero.jpg record (see its entry)._

- `public/img/sga-hero.jpg` — photograph by **Jimmy Do, Oklahoma City
  Thunder** (OKC vs Phoenix, Paycom Center, 2026-04-22), from the Thunder's
  team site:
  `cdn.nba.com/teams/uploads/sites/1610612760/2026/04/1-260422_JIMMYDO_OKCPHX_0033.jpg`
  (the filename encodes date, photographer, and matchup; frame verified
  identical to the committed file). **Record correction (2026-07-30):**
  this entry long described the file as "the project's original generated
  Shai action artwork ... a stylized illustration" — that was wrong. The
  likely origin of the confusion is the registration-era THROWAWAY
  generated placeholder the real photo replaced (v2.5 Phase 4); the
  banner is and always was a real game photograph. The author identified
  the true source.
- `public/img/<slug>-headshot.png` (all heroes, and every player with a
  team season page) — the NBA's standard player
  headshots, downloaded verbatim from
  `cdn.nba.com/headshots/nba/latest/1040x760/<playerId>.png` (the `playerId`
  is in the hero's shot payload `_meta`). The directory's asset class
  (ADR-0065); pulled 2026-07-24 for the first four registered heroes, and
  fetched by `hero:add` (ADR-0066) for every hero since — Donovan Mitchell
  2026-07-27. `npm run team:headshots` (ADR-0095) fetched 27 more on
  2026-10-29, every Jazz shooter of 2025-26 and 2026-27 without one; the
  `playerId` is in the team shot payload's rows.
- `public/img/cle-logo.png` — the Cavaliers' glyph-only primary mark,
  downloaded from `cdn.nba.com/logos/nba/1610612739/primary/L/logo.png`
  (2026-07-27) and normalized to the shared watermark canvas by
  `scripts/normalize_team_logo.py`.
- `public/img/utah-logo.png` — the Jazz's glyph-only primary mark, the same
  official mark the NBA CDN serves at
  `cdn.nba.com/logos/nba/1610612762/primary/L/logo.png` (verified identical
  2026-07-27); committed as a high-resolution rendering on the shared
  normalized canvas.
- `public/img/okc-logo.png` — the Thunder's primary shield, the franchise's
  only official mark; the NBA CDN serves it as SVG only
  (`cdn.nba.com/logos/nba/1610612760/global/L/logo.svg`), committed as a
  high-resolution PNG rendering on the shared normalized canvas.
- `public/img/cody-williams-hero.jpg` — team photograph via the Utah Jazz
  (Jazz vs San Antonio at Delta Center, 2025-26), from the Jazz's team
  site: `cdn.nba.com/teams/uploads/sites/1610612762/2026/04/U5A4008.jpg`
  (a raw camera filename, no photographer credited, no embedded credit
  metadata — the same team-content class as the Ace banner). Committed as
  a 2048px q82 JPEG derivative; source retained in `data/hero-sources/`.
  **Swap note (2026-07-30):** this replaced the original banner (the
  Knicks rim-hang from
  `.../031126_UTAvNYK_GAME_MMH_1240.jpg`, photograph by Melissa Majchrzak,
  NBAE via Getty Images) — swapped deliberately to exit the
  NBAE-via-Getty licensing tier; the Keyonte banner followed the same day
  (see its entry), leaving no committed banner in that tier.
- `public/img/keyonte-george-hero.webp` — team photograph via the Utah
  Jazz (Jazz at Minnesota, 2025-26), from the Jazz's team site:
  `cdn.nba.com/teams/uploads/sites/1610612762/2026/04/U5A3605.jpg`
  (a raw camera filename, no photographer credited, no embedded credit
  metadata — the same team-content class as the Ace and Cody banners).
  Committed as a 2048px q82 webp derivative; source retained in
  `data/hero-sources/`. **Swap note (2026-07-30):** this replaced the
  original banner (the one-handed finish at OKC from
  `.../525_01072026_Jazz_Thunder_Beeker_0240.jpg`, photograph by Zach
  Beeker, NBAE via Getty Images, whose source caption carried the full
  Getty Images License Agreement notice) — the second and final swap out
  of the NBAE-via-Getty licensing tier; no committed banner remains in
  it.
- `public/img/ace-bailey-hero.jpg` — team photograph via the Utah Jazz
  (Jazz at Orlando Magic, Kia Center, 2026-02-07), from the Jazz's team
  site: `cdn.nba.com/teams/uploads/sites/1610612762/2026/04/U5A6952.jpg`
  (a raw camera filename; no photographer credited on the source, so the
  credit stays at team grain). Committed as a 2048px q82 JPEG derivative.
- `public/img/darryn-peterson-hero.jpg` — photograph by Aaron Baker, Imagn
  Images via Reuters Connect (Jazz vs San Antonio, Delta Center,
  2026-10-12, the 2026-27 preseason), its caption and mandatory credit
  supplied by the author with the image. Chosen 2026-10-29 from four
  candidates for his 2026-27 argument's banner, ahead of his flip, so no
  hero config references it yet; `hero:scaffold` emits this conventional
  path. A dribble rather than a shot, so a shooting frame may replace it
  later (the alt-text form wants the action that argues the thesis).
  Committed as a 1600x2000 q85 progressive JPEG derivative with the
  metadata dropped (`scripts/game_photo.py`); source retained in
  `data/hero-sources/darryn-peterson-hero-1.jpg`.
- `public/img/maxime-raynaud-hero.jpg` — photograph by Ray Chavez, Bay Area
  News Group (Kings at Golden State, 2025-26); committed as a web-sized
  2048px JPEG derivative of the author-supplied source (ADR-0021).
- `public/img/nique-clifford-hero.webp` — wire photograph by Troy Wayrynen,
  Imagn Images via Reuters Connect (Kings at Trail Blazers, Moda Center,
  2026-04-12; transmission ref IMAGN-1295913). Recovered 2026-07-30 from
  the committed file's own embedded XMP credit metadata, which the webp
  derivation preserved.
- `public/img/donovan-mitchell-hero.webp` — photograph by Ken Blaze, Imagn
  Images (Cavaliers vs Pacers, game one of the second round, 2025 NBA
  playoffs, Rocket Arena, 2025-05-04; wire ID USATSI 26094611). Identified
  2026-07-30 by exact-match reverse-image search (TinEye → the same frame
  captioned with its mandatory credit on si.com); committed as a 2048px
  webp derivative of `data/hero-sources/donovan.webp`.
- `public/img/sac-logo.png` — the Kings' primary crown lockup; the NBA CDN
  serves it as SVG only
  (`cdn.nba.com/logos/nba/1610612758/primary/L/logo.svg`, 2026-07-29),
  browser-rasterized and committed on the shared normalized watermark
  canvas (60% footprint).
- `public/img/bub-carrington-hero.jpg` — team photograph via the Washington
  Wizards (vs San Antonio at Capital One Arena, 2025-26; Carrington holds
  the follow-through in the gold City Edition #7), from the team site's
  "Top Pics of the Season" gallery
  (`cdn.nba.com/teams/uploads/sites/1610612764/2026/04/Top-Shots-25-26-Season-Bugged-02.jpg`,
  pulled 2026-08-08; no photographer credited on the source, so the credit
  stays at team grain). Committed as a B&W q82 derivative with the
  gallery's bottom sponsor-bug band cropped away; source retained in
  `data/hero-sources/`.
- `public/img/alex-sarr-hero.jpg` — team photograph via the Washington
  Wizards (vs the LA Lakers, 2025-26; Sarr finishes a two-handed dunk over
  LeBron James in the gold City Edition #20), from the same "Top Pics of
  the Season" gallery
  (`cdn.nba.com/teams/uploads/sites/1610612764/2026/04/Top-Shots-25-26-Season-Bugged-08.jpg`,
  pulled 2026-08-08; no photographer credited on the source). Committed as
  a B&W q82 derivative with the same sponsor-bug crop; source retained in
  `data/hero-sources/`.
- `public/img/was-logo.png` — the Wizards' primary mark; the NBA CDN now
  serves the team logos as SVG only
  (`cdn.nba.com/logos/nba/1610612764/primary/L/logo.svg`, 2026-08-08 — the
  PNG paths that served the Cavaliers mark return 403 as of this pull),
  browser-rasterized and committed on the shared normalized watermark
  canvas (60% footprint) by `scripts/normalize_team_logo.py`; SVG source
  retained in `data/hero-sources/`. **Re-rasterized 2026-08-09:** the first
  rasterization captured the browser's BROKEN-IMAGE placeholder rather than
  the mark (the SVG never loaded), and the 5.9KB white box it produced was
  committed and shipped — both Washington banners rendered a blank
  watermark. The retained SVG was fine; only the raster was wrong, so the
  fix re-rendered from that same source with the SVG inlined into the page
  instead of fetched. Note that `ingestion/test_team_logo_assets.py` PASSED
  on the placeholder: at the time the guard checked only canvas size,
  footprint ratio, and centering, and a centered white box satisfies all
  three — an interface guard, not a content one. **Closed 2026-08-10:** the
  guard now also enforces a minimum ink-edge ratio (contour plus internal
  tonal edges over opaque pixels) that this placeholder fails by ~3x, with
  a synthesized-blank negative case proving the teeth; the threshold's
  derivation, including why a distinct-color count would have failed the
  flat single-color Jazz mark, is the comment block above
  `MIN_INK_EDGE_RATIO` in that test.
- `public/img/austin-reaves-hero.jpg` — team photograph via the Los Angeles
  Lakers (vs Chicago at Crypto.com Arena, 2025-26; Reaves extends to finish
  at the rim over a Bulls defender in the gold Icon #15), from the team
  site's "Basketball Sickos: Best Gametime Moments" gallery
  (`cdn.nba.com/teams/uploads/sites/1610612747/2024/11/005A5622.jpg`, pulled
  2026-08-10; no photographer credited on the source, so the credit stays at
  team grain). Committed as a 2048px q84 derivative, a straight downscale —
  the native 2399x2999 is already the house portrait ratio, so no crop
  judgment enters the asset; source retained in `data/hero-sources/`.
  **Two provenance notes, both load-bearing.** First, `005A5622.jpg` is a
  camera-original filename, and that is the *entire* basis for the team
  credit: most images in the Lakers' galleries are named `GettyImages-*`
  and are Getty-licensed photos the team re-hosted on its own CDN, so
  "via the Lakers" would be false for those. Crediting by host rather than
  by filename would silently put a banner back in the NBAE-via-Getty tier
  the 2026-07-30 sweep cleared. Second, the `2024/11` in the path is a CMS
  upload bucket and **not the game date** — the same folder holds this
  gallery's 2025-26 images. The game was identified from the photograph
  itself: the scoreboard reads 73-67 with 10:19 left in the third, and the
  committed play-by-play for game `0022500960` (2026-03-12, the only
  Lakers-Chicago home game in his season) puts Reaves's 3-foot driving
  layup at Q3 `PT10M17`, taking the score to 75-67. The banner therefore
  depicts action 382, a made Restricted Area attempt that is one of the 762
  shots the page argues about.
- `public/img/lal-logo.png` — the Lakers' primary mark; like the Wizards and
  Kings marks the NBA CDN serves it as SVG only
  (`cdn.nba.com/logos/nba/1610612747/primary/L/logo.svg`, 2026-08-10),
  browser-rasterized at 2048px and committed on the shared normalized
  watermark canvas (60% footprint) by `scripts/normalize_team_logo.py`; SVG
  source retained in `data/hero-sources/`. Rasterized by **inlining the SVG
  markup into the page** rather than pointing an `<img>` at the file, which
  is the specific step that produced the `was-logo.png` blank above: an
  `<img>` whose source fails to load rasterizes as the browser's
  broken-image placeholder, while inline markup either renders or throws.
  Verified before normalizing — the raster carries all four of the SVG's
  declared colors in sensible proportion (gold `#FAB624` 42.5%, white 31.3%,
  purple `#542C81` 20.6%, `#0B1A23` 3.7%) — and its ink-edge ratio is 0.2024,
  10.1x the guard's bar and second only to the Thunder shield.
- `public/img/jalen-brunson-hero.jpg` — team photograph via the New York
  Knicks (vs Toronto at Madison Square Garden, 2026-04-10, the final game of
  his argued regular season; Brunson rises into a jumper in the black City
  Edition #11, a defender's hand reaching in at the top right), from the
  team site's "Knicks on the Court" gallery for that game
  (`cdn.nba.com/teams/uploads/sites/1610612752/2026/04/06-4.png`, pulled
  2026-08-12). Committed **byte-identical to the source**: the Knicks
  publish their game galleries only as 1080x1350 social exports (the file
  is served as `.png` but is a JPEG, with the team's roundel watermark
  baked into the top-right corner), so there is nothing larger to derive
  from — the smallest banner source in the repo, and no re-encode or crop
  judgment enters the asset. No photographer is credited on the source and
  the file carries no embedded EXIF/XMP credit metadata (checked before
  committing), so the credit stays at team grain. The filename distinction
  the Reaves entry records applies here from the other side: when these
  galleries re-host wire photos the `GettyImages-*` name survives (the
  2026-06-13 Finals gallery carries one), while team content gets CMS
  numbering like this file's — that is the basis for the team-grain
  credit. Source retained in `data/hero-sources/` (`brunson-06-4.png`,
  plus the alternate drive frame `brunson-08-4.png`).
- `public/img/nyk-logo.png` — the Knicks' primary roundel; the NBA CDN
  serves it as SVG only
  (`cdn.nba.com/logos/nba/1610612752/primary/L/logo.svg`, 2026-08-12),
  browser-rasterized at 1536px and committed on the shared normalized
  watermark canvas (60% footprint) by `scripts/normalize_team_logo.py`;
  SVG source retained in `data/hero-sources/`. Rasterized with the SVG
  markup **inlined into the page** rather than fetched by an `<img>` (the
  `was-logo.png` lesson above) and verified before normalizing: the raster
  carries all four of the SVG's declared colors in sensible proportion
  (orange `#F58426` 41.9%, blue `#1D428A` 31.5%, white 14.7%, gray
  `#9EA2A2` 9.2% of opaque samples), and its ink-edge ratio is 0.2104,
  10.5x the guard's bar and second only to the Thunder shield.
- `public/img/goodshots-wordmark.png` — the site's own brand lockup, made by
  the author; the committed file is a web-sized transparent derivation of the
  branding source `Good Shots-01.png` (whose black plate is opaque, so the
  undoctored source would ride over the poster as a black box — ADR-0065's
  2026-07-27 amendment).
- **Typefaces** — Public Sans, IBM Plex Mono, and Big Shoulders Display, all
  under the SIL Open Font License, self-hosted from the pinned `@fontsource`
  packages (ADR-0020 chose open-licensed faces over the commercial ones they
  stand in for precisely so self-hosting carries no license exposure). The
  social-card generator reads those same committed `.woff` files rather than
  re-downloading a cousin that could drift, so they are card inputs as much
  as the imagery above and are credited on `/methodology` alongside it.
- `public/social-cards/*.png` — generated derivatives
  (`npm run cards:generate`, ADR-0067) composed entirely from the credited
  headshots above plus the site's own wordmark and the pinned typefaces; no
  external imagery. The game cards under `public/social-cards/<team>/`
  (`npm run cards:games`, ADR-0091) are composed from the game files, the
  wordmark, and the typefaces, except a game with a photograph, whose card
  is redrawn with it (ADR-0094, below).

## Season banners

_A team season's home banner (ADR-0087, decision 7 of
`docs/plans/jazz-home-transition.md`): one authored photograph per season,
credited on `/methodology`'s SOURCES like a hero banner. 2025-26 has none and
renders the typographic poster._

- `public/img/jazz-2026-27-banner.jpg`, Darryn Peterson (22, white) holding
  his follow-through on a jumper at Minnesota, the ball in the air: the
  same frame as the 11-08 report card (see its entry under Game
  photographs), the Jazz's recap header
  `cdn.nba.com/teams/uploads/sites/1610612762/2026/11/DSC04513.jpg`
  (5335x3657), its record's credit empty, so "photograph via the Utah
  Jazz". **The frame proves its season**: Peterson is a 2026-27 rookie.
  Chosen by the author 2026-11-09. Committed as a 2048px q85 progressive
  JPEG with the metadata dropped (`scripts/game_photo.py`), byte-identical
  to `public/img/games/2026-11-08-min.jpg` since both are derived from the
  same source, retained in `data/game-sources/2026-11-08-min.jpg`; the
  banner keeps its own file so a later change to the game's photograph
  never moves the home banner. **Swap note (2026-11-09):** this replaced
  the first 2026-27 banner, Ace Bailey (19) slapping hands with Keyonte
  George (3) in purple, two teammates partly in frame: the header photo of
  the Jazz's 10-26 Grizzlies recap,
  `cdn.nba.com/teams/uploads/sites/1610612762/2026/10/DSC06907.jpg`
  (4956x3295, pulled and chosen 2026-11-05, credited "photograph via the
  Utah Jazz" from an empty record). That frame's season rested on
  inference (its recap placement and its camera counter, since Bailey and
  George were both Jazz players in 2025-26), and its game is 10-25 or
  10-26. Source retained in `data/banner-sources/jazz-2026-27-DSC06907.jpg`.

## Game photographs

_Added 2026-10-29 (ADR-0094). A game's photograph is credited on its own
report card and share card, never on `/methodology` (which says so in one
sentence), so this section is the only list of them. Each entry records
the source URL, the pull date, the photographer or "via the team", and the
frame's game (a photograph must be from the game it illustrates).
`npm run game:photo` writes the derivative under `public/img/games/`._

The first three were found by `docs/research/jazz-2026-27-game-photos.md`
and chosen 2026-11-01 from the Jazz's own site. This season the Jazz post
no game galleries; each is the header photo of a game article on
nba.com/jazz, uncaptioned and uncredited, with no embedded credit or
capture metadata, so each is credited "photograph via the Utah Jazz".
Sources pulled 2026-11-01 and retained in `data/game-sources/<slug>.jpg`;
each derivative is 2048px on the long side with the metadata dropped.

- `public/img/games/2026-10-31-por.jpg`, Peterson (22, black) sizing up
  Lillard (0) with the ball: the Jazz's recap header,
  `cdn.nba.com/teams/uploads/sites/1610612762/2026/10/103126_UTA-vs-POR_ED_Edits-22.jpg`
  (5000x3469). **The game is verified by the filename**, which names the
  date and the matchup. "ED" is likely Emma Decasa, Utah Jazz (a preseason
  file named the same way is captioned with her name), but the page names
  no one, so the credit stays the team form until the Jazz confirm it.
- `public/img/games/2026-10-25-lal.jpg`, Jackson (20, purple) driving
  against Walker Kessler (14, Lakers white): the Jazz's recap header,
  `cdn.nba.com/teams/uploads/sites/1610612762/2026/10/DSC05370.jpg`
  (5000x2985). **The game is verified by the defender**: Kessler, a Jazz
  player in 2025-26, is in a Lakers jersey at the Delta Center, the
  Lakers' only visit this season, and the Jazz played no Lakers preseason
  game (Denver, San Antonio, Phoenix). The Deseret News gallery of the
  night (Lukas Katilius) shows the same uniforms and the same matchup.
- `public/img/games/2026-10-23-nop.jpg`, Markkanen (23, white) holding his
  follow-through as Dejounte Murray closes out: the Jazz's recap header,
  `cdn.nba.com/teams/uploads/sites/1610612762/2026/10/DSC04301.jpg`
  (5000x3079). **The game is a strong inference, not verified**: both
  teams' uniforms match the night's Deseret News gallery (Kristin Murphy),
  the Jazz played no Pelicans preseason game, and the camera's frame
  number sits between the 10-21 and 10-25 frames from the same site. A
  2025-26 home game against the Pelicans would look the same; the author
  accepted the inference 2026-11-01.

The next four were listed by the photo finder (`ingestion/find_game_photos.py`,
ADR-0094 as amended) or, for 10-21, by the research doc, and chosen
2026-11-05. Each is a Jazz camera original from the team site, pulled
2026-11-05 by `game:photo` from its URL and retained in
`data/game-sources/<slug>.<ext>`; each derivative is 2048px on the long
side with the metadata dropped. 10-26 has no photograph: its recap header
(`DSC06907.jpg`) was then the 2026-27 home banner (until the 2026-11-09
swap, see Season banners), and its other team frame (`ZMR03509-1.jpg`)
could be 10-25 or 10-26.

- `public/img/games/2026-10-21-mem.jpg`, Peterson (22, white) pointing
  across the floor beside George (3) and a teammate in a headband, a
  Grizzlies player (23) at right:
  `cdn.nba.com/teams/uploads/sites/1610612762/2026/10/DSC01389.jpeg`
  (3995x2542), a header the research doc found 2026-11-01; by 11-05 it
  was older than the news page reaches, so no record was read and the
  credit is the team form. **The game is verified by the venue**: the
  "Get Your Grizz Card" board and the Grizzlies jerseys in the crowd put
  it at FedExForum, Peterson puts it in 2026-27, and 10-21 is the Jazz's
  only game at Memphis (no Memphis preseason game).
- `public/img/games/2026-10-28-sas.jpg`, Isaiah Collier (8, white) on the
  dribble at Delta Center, no defender in the frame: the 10-30 Portland
  preview's header, `.../2026/10/DSC07954.jpg` (5458x3718), with an empty
  credit on its record. **The game is a strong inference, not verified**:
  white at home is 10-23 or 10-28, and the camera counter decides between
  them, since this body's frames run monotone through the month (`DSC04301`
  on 10-23, `DSC06907` on 10-26, then this one, then the wrap to
  `DSC00504` on 11-02). 10-31 was black.
- `public/img/games/2026-11-02-sas.jpg`, Markkanen (23, white) slapping
  hands with the Jazz bench: the recap header,
  `.../2026/11/DSC00608.jpg` (6471x4512). **Credited by name**: its record
  carries "Emma Decasa" in the credit field, so the credit is "photograph
  by Emma Decasa, Utah Jazz". **The game is a strong inference**: the same
  camera's `DSC00504`, 104 frames earlier, shows the San Antonio arena
  ("Made the Texas Way" behind the court, a Spurs player in black), the
  Jazz's only game there.
- `public/img/games/2026-11-04-nop.jpg`, George (3, white) on the dribble
  against a Pelicans defender in navy: the recap header,
  `.../2026/11/DSC01661.jpg` (5243x3647), with an empty credit on its
  record. **The game is a strong inference**: the Pelicans also wore navy
  at Delta Center on 10-23, but this frame's counter follows the 11-02
  San Antonio frames, and 11-04 is the only Pelicans game after 11-02.

The next two were listed by the photo finder after the 06:30 session of
2026-11-09 and chosen the same day, each its game's recap header, pulled
2026-11-09 by `game:photo` and retained in `data/game-sources/<slug>.jpg`.
Both records carry an empty credit, so both are credited "photograph via
the Utah Jazz". **Both games are verified by the opponent or venue**, the
first since 10-21 not to rest on the camera counter: each is the Jazz's
only game against that team so far, and the Jazz played neither in the
preseason (Denver, San Antonio, Phoenix). 10-26 remains without a
photograph and is now older than the news page reaches.

- `public/img/games/2026-11-06-dal.jpg`, Markkanen (23, white) holding his
  follow-through on a jumper as Dallas's number 14 contests with a raised
  hand: the header of the Jazz's NBA Cup recap,
  `cdn.nba.com/teams/uploads/sites/1610612762/2026/11/DSC03457.jpg`
  (5301x3427). The same night's `DSC03951.jpg` (George and Markkanen
  slapping hands, Dallas players behind them) headed the 11-07 preview and
  was passed over for the jumper.
- `public/img/games/2026-11-08-min.jpg`, Peterson (22, white) holding his
  follow-through with the ball in the air, Timberwolves shirts in the
  crowd behind him: the recap header,
  `.../2026/11/DSC04513.jpg` (5335x3657). A blurred figure fills the
  frame's left edge, unidentifiable, so the alt text names no defender.

The last 2026-27 game without a photograph through 11-08 got one on
2026-11-11, when the home banner's swap (see Season banners) freed its
recap header. Chosen by the author the same day.

- `public/img/games/2026-10-26-mem.jpg`, Ace Bailey (19) slapping hands
  with Keyonte George (3), both in purple, two teammates partly in frame:
  the header of the Jazz's 10-26 Grizzlies recap,
  `cdn.nba.com/teams/uploads/sites/1610612762/2026/10/DSC06907.jpg`
  (4956x3295), the 2026-27 home banner from 11-05 to 11-09, credited
  "photograph via the Utah Jazz" from an empty record. Pulled again
  2026-11-11 by `game:photo` from its URL and retained in
  `data/game-sources/2026-10-26-mem.jpg` (the same bytes as
  `data/banner-sources/jazz-2026-27-DSC06907.jpg`). **The game is an
  inference from the recap placement alone, the weakest placement on
  file**: purple fits both 10-25 and 10-26, no opponent is in the frame,
  and the camera counter cannot separate the two nights (the 10-25
  frames run at least `DSC05370` to `DSC06111`, and this one is 796
  frames later). Every recap header this season whose game could be
  checked (10-21, 10-25, 10-28, 10-31, 11-06, 11-08) came from its own
  game, and the author accepted the inference 2026-11-11. Focal points
  carried over from its banner use, the same poster layout.

The photo finder listed two team frames for 11-10 after the session that
published the game (2026-11-11, a day late behind the 11-02 correction),
and the one that shows its opponent was picked the same day. Pulled
2026-11-11 by `game:photo` and retained in
`data/game-sources/2026-11-10-mia.jpg`; the record carries an empty
credit and the file no embedded metadata, so it is credited "photograph
via the Utah Jazz".

- `public/img/games/2026-11-10-mia.jpg`, Ace Bailey (19, purple) driving
  with the ball low as a Heat defender in white reaches across him, Josh
  Green (Jazz) and a second Heat player behind them: the header of the
  Jazz's 11-11 Orlando preview,
  `cdn.nba.com/teams/uploads/sites/1610612762/2026/11/DSC05310.jpg`
  (5762x4372). **The game is verified by the opponent**: Heat players are
  in the frame, 11-10 is the Jazz's only game against Miami so far, and
  the Jazz played no Heat preseason game (Denver, San Antonio, Phoenix).
  The counter agrees, after 11-08's `DSC04513`. The game's recap header,
  `.../2026/11/DSC05158.jpg` (Peterson, 22, purple, bringing the ball up
  with no opponent in frame), is 152 frames earlier from the same camera
  and was passed over because nothing in it proves its game.

The photo finder listed two team frames for 11-11 after the game-night
session that published it (2026-11-11), and the one that shows its
opponent was picked 2026-11-12. Pulled 2026-11-12 by `game:photo` and
retained in `data/game-sources/2026-11-11-orl.jpg`; the record carries an
empty credit and the file no embedded metadata, so it is credited
"photograph via the Utah Jazz".

- `public/img/games/2026-11-11-orl.jpg`, Brice Sensabaugh (28, white)
  keeping his dribble low as Jevon Carter (2, Orlando's black pinstripes)
  reaches across him, a second Orlando player's arm at the left edge: the
  header of the Jazz's 11-11 Orlando recap,
  `cdn.nba.com/teams/uploads/sites/1610612762/2026/11/ZMR04178.jpg`
  (4521x3148). **The game is verified by the opponent**: 11-11 is the
  Jazz's only game against Orlando so far, and the Jazz played no Magic
  preseason game (Denver, San Antonio, Phoenix). The one look-alike, the
  2025-12-20 home game against Orlando, is ruled out by the defender: the
  nameplate reads "CARTER" over a 2, Jevon Carter's number on the NBA's
  Magic roster, and Jevon Carter is not in that night's box score (the
  only Carter in it is Wendell Carter Jr.). The finder's other frame,
  `.../2026/11/DSC03877.jpg` (Markkanen, 23, white, shooting), headed the
  pre-game Markkanen injury update and was passed over: Markkanen is not
  in the 11-11 box score.

The photo finder listed one team frame for 11-13 after the game-night
session that published it (2026-11-13), picked 2026-11-14. Pulled
2026-11-14 by `game:photo` and retained in
`data/game-sources/2026-11-13-hou.jpg`; the record carries an empty credit
and the file no embedded metadata, so it is credited "photograph via the
Utah Jazz". The finder's only other frame for the night, `2304192198.jpg`,
names Getty on its record and is not a candidate.

- `public/img/games/2026-11-13-hou.jpg`, Darryn Peterson (22, white)
  releasing a jumper over the raised hands of Houston's 17, a second
  Houston player at the left edge: the header of the Jazz's NBA Cup
  recap, `cdn.nba.com/teams/uploads/sites/1610612762/2026/11/ELD08235.jpg`
  (4155x2765). **The game is verified by the venue and the clock**: the
  Rockets' boards and stanchion put it in Houston, Peterson puts it in
  2026-27, and 11-13 is the Jazz's only game at Houston so far (no
  Houston preseason game: Denver, San Antonio, Phoenix). The game clock
  behind him reads 9:52 over a 12 on the shot clock, and Peterson's only
  field goal attempt within seconds of 9:52 in any period is his made
  25-foot three at 9:51 of the third quarter.

The photo finder listed two team frames for 11-15 after the morning
catch-up session that published it (2026-11-16), and the one that shows
its opponent was picked the same day. Pulled 2026-11-16 by `game:photo`
and retained in `data/game-sources/2026-11-15-sas.jpg`; the record carries
an empty credit and the file no embedded metadata, so it is credited
"photograph via the Utah Jazz".

- `public/img/games/2026-11-15-sas.jpg`, Mo Bamba (44, purple) flashing
  three fingers (thumb and two) with his arm out wide as Victor
  Wembanyama (1, San Antonio's silver) jogs behind him, a crowd in Jazz
  gear beyond: the header of the Jazz's 11-15 recap,
  `cdn.nba.com/teams/uploads/sites/1610612762/2026/11/ZMR02727.jpg`
  (3391x2437). **The game is verified by the uniforms**: the Jazz have
  hosted San Antonio three times in 2026-27, the 10-12 preseason game in
  white (the Peterson banner from that night, above), 10-28 in white (an
  NBAE frame captioned for it, `docs/research/jazz-2026-27-game-photos.md`),
  and 11-15; the 11-02 game was at San Antonio. Bamba rules out the one
  earlier look-alike, the 2026-01-22 home game against San Antonio: he is
  not in that night's box score (his two 2025-26 Jazz games were 03-04
  and 03-05, against Philadelphia and Washington). The finder's other
  frame, `.../2026/11/DSC09153.jpg` (Bamba, 44, purple, jogging back past
  the Jazz bench with no opponent in frame), headed the 11-16 Bamba
  feature and was passed over: purple at home also fits 10-25, 10-26, and
  11-10, and nothing in it proves its game.

The photo finder listed two team frames for 11-17 after the 06:30 session
of 2026-11-18, and the one that shows its opponent was picked the same
day. Pulled 2026-11-18 by `game:photo` and retained in
`data/game-sources/2026-11-17-lac.jpg`; the record carries an empty credit
and the file no embedded metadata, so it is credited "photograph via the
Utah Jazz".

- `public/img/games/2026-11-17-lac.jpg`, Brice Sensabaugh (28, white)
  sizing up a Clippers defender in navy on the dribble, the defender
  crouched low at left with no number in view, a blurred hand across the
  frame's upper left corner: the header of the Jazz's preview of the 11-18
  Lakers game, posted 11-18 07:18 UTC, before any later Jazz game,
  `cdn.nba.com/teams/uploads/sites/1610612762/2026/11/DSC00328.jpg`
  (8732x5821). **The game is verified by the opponent and the jersey
  patch**: the Clippers jersey and the Kia stanchion put it at the
  Clippers, 11-17 is the Jazz's only game against them so far, and the
  Jazz played no Clippers preseason game (Denver, San Antonio, Phoenix).
  Sensabaugh was a Jazz player in 2025-26 too, and the patch rules out
  that season's games at the Clippers: his jersey carries the HealthEquity
  patch the 2026-27 frames carry (the 11-11 Orlando photograph, above),
  where the 2025-26 white jersey of the same mountain design carries LVT
  (the Cody Williams banner, Jazz vs San Antonio, 2025-26, above). The
  counter agrees, following the night's recap header past the camera's
  wrap at 9999. That header, `.../2026/11/DSC09950.jpg` (Peterson, 22,
  white, slapping hands with George, 3, Sensabaugh behind them, no
  opponent in frame), was passed over: white fits nine earlier games, and
  nothing in it proves its game.

The photo finder listed one team frame for 11-18 after the 06:30 session
of 2026-11-19, and a rerun that morning found no other. Pulled 2026-11-19
by `game:photo` and retained in `data/game-sources/2026-11-18-lal.jpg`;
the record carries an empty credit and the file no embedded metadata, so
it is credited "photograph via the Utah Jazz".

- `public/img/games/2026-11-18-lal.jpg`, Keyonte George (3, purple)
  raising the ball for a jumper as a Lakers defender in gold reaches to
  contest, a second Lakers player (4) out of focus in the foreground with
  his back to the camera: the header of the Jazz's 11-18 recap, posted
  11-19 06:02 UTC,
  `cdn.nba.com/teams/uploads/sites/1610612762/2026/11/DSC01358.jpg`
  (5834x4208). **The game is verified by the uniforms and the jersey
  patch**: the Jazz have met the Lakers twice in 2026-27, at the Delta
  Center on 10-25, where the Lakers wore white (the Jackson photograph,
  above), and at the Lakers on 11-18, and the Jazz played no Lakers
  preseason game (Denver, San Antonio, Phoenix). The Lakers in gold rule
  out 10-25. George was a Jazz player in 2025-26 too, and the patch rules
  out that season's Lakers games: his jersey carries the HealthEquity
  patch of the 2026-27 frames, where the 2025-26 purple jersey of the
  same mountain design carries LVT (the Ace Bailey banner, Jazz at
  Orlando, 2026-02-07, above). The counter agrees, following the 11-17
  photograph's `DSC00328`. The game clock at the right edge is cut off,
  so the frame gives no time to match to a shot.

The photo finder listed one team frame for 11-20 after the 06:30 session
of 2026-11-21; the night's other frame, `.../2026/11/2305929204.jpg`,
names Getty on its record and is not a candidate. Pulled 2026-11-21 by
`game:photo` and retained in `data/game-sources/2026-11-20-phx.jpg`; the
record carries an empty credit and the file no embedded metadata, so it
is credited "photograph via the Utah Jazz".

- `public/img/games/2026-11-20-phx.jpg`, Darryn Peterson (22, black)
  driving with the ball low as a Suns defender in white (11) reaches
  across him, a second Suns player (0) in the foreground with his back to
  the camera, a third trailing the play behind Peterson, and Brice
  Sensabaugh (28) out of focus at the right edge with his back to the
  camera: the header of the Jazz's 11-20 recap, posted 11-21 05:35 UTC,
  `cdn.nba.com/teams/uploads/sites/1610612762/2026/11/DSC02080.jpg`
  (7447x4965). **The game is verified by the venue and the player**: the
  frame is on the Jazz's purple home floor, 11-20 is the Suns' only
  regular-season visit so far, and the Jazz's one Suns preseason game was
  at Phoenix (10-16, Mortgage Matchup Center, per the Fox Sports and SI
  box scores; the four-game preseason was Denver home and away, San
  Antonio at home, Phoenix away). Peterson is a 2026-27 rookie, in no
  2025-26 Jazz game, so no earlier season's Suns game fits, and his
  jersey carries the HealthEquity patch of the 2026-27 frames. The
  counter agrees, following the 11-18 photograph's `DSC01358`. No game
  clock is in frame, so no shot is matched.

The photo finder listed two team frames for 11-22 after the 06:30 session
of 2026-11-23, both from the same camera body, and the recap's was picked
the same day. Pulled 2026-11-23 by `game:photo` and retained in
`data/game-sources/2026-11-22-dal.jpg`; the record carries an empty credit
and the file no embedded metadata, so it is credited "photograph via the
Utah Jazz".

- `public/img/games/2026-11-22-dal.jpg`, Svi Mykhailiuk (10, white)
  holding his follow-through with his shooting arm out and his wrist
  dropped, an official at the left edge, a Dallas player in royal blue
  partly in frame at the right edge, and courtside fans in Jazz purple
  behind him: the header of the Jazz's 11-22 recap, posted 11-23 02:50
  UTC, `cdn.nba.com/teams/uploads/sites/1610612762/2026/11/ZMR08575.jpg`
  (4359x3006). **The game is verified by the opponent and the venue**:
  the Dallas player wears the Mavericks' royal blue with navy trim, the
  crowd behind Mykhailiuk is in Jazz purple with purple lanyards, and
  11-22 is the Mavericks' only visit so far (the 11-06 NBA Cup game was
  at Dallas, and the Jazz played no Dallas preseason game: Denver home
  and away, San Antonio at home, Phoenix away). Mykhailiuk was a Jazz
  player in 2025-26 too, but his jersey carries the HealthEquity patch of
  the 2026-27 frames. The finder's other frame, `.../2026/11/ZMR08122.jpg`
  (Ace Bailey, 19, white, on the dribble against a Dallas defender in
  royal blue, the purple sideline of the home floor behind him), is the
  same body 453 frames earlier and headed the 11-23 Lakers preview; it
  agrees on the game and was passed over for the recap's frame. No game
  clock is in frame, so no shot is matched.

The photo finder listed one team frame for 11-23 after the 06:30 session
of 2026-11-24; the night's other frame, `.../2026/11/2305957836.jpg`,
names Getty on its record and is not a candidate. Pulled 2026-11-24 by
`game:photo` and retained in `data/game-sources/2026-11-23-lal.jpg`; the
record carries an empty credit and the file no embedded metadata, so it
is credited "photograph via the Utah Jazz".

- `public/img/games/2026-11-23-lal.jpg`, Kyle Filipowski (2, white)
  dribbling at the hip against a crouched Lakers defender in purple, a
  second Lakers player (5) in purple behind them, Darryn Peterson (22,
  white) out of focus at the upper right, an official at the upper left,
  and out-of-focus courtside heads across the bottom: the header of the
  Jazz's 11-23 recap, posted 11-24 05:54 UTC,
  `cdn.nba.com/teams/uploads/sites/1610612762/2026/11/DSC04181.jpg`
  (5407x3609 on the record; the CDN serves 5000x3337). **The game is
  verified by the uniforms and the jersey patch**: the Jazz have met the
  Lakers three times in 2026-27, at the Delta Center on 10-25, where the
  Lakers wore white (the Jackson photograph, above), at the Lakers on
  11-18, where they wore gold and the Jazz purple (the George photograph,
  above), and at the Lakers on 11-23, and the Jazz played no Lakers
  preseason game (Denver home and away, San Antonio at home, Phoenix
  away). The Lakers in purple against the Jazz in white rule out both
  earlier meetings; the gold apron and the fans in Lakers gold behind the
  play agree on the venue. Filipowski was a Jazz player in 2025-26 too,
  and the patch rules out that season's Lakers games: his jersey carries
  the HealthEquity patch of the 2026-27 frames. His number is mostly
  hidden behind his right arm, with only the top curve of the 2 showing
  beside the wordmark; he is named by his face against his NBA headshot
  (`public/img/kyle-filipowski-headshot.png`) and the roster's 2, and the
  box score has him on the floor for 23:35. The counter agrees, following
  the 11-20 photograph's `DSC02080` on the same body (the 11-22 frames
  came from another). No game clock is in frame, so no shot is matched.

The photo finder listed three team frames for 11-27 and one for 11-29
after the 06:30 session of 2026-11-30, and each game's recap frame was
picked the same day. Pulled 2026-11-30 by `game:photo` and retained in
`data/game-sources/2026-11-27-den.jpg` and `2026-11-29-phx.jpg`; both
records carry an empty credit and neither file any embedded metadata, so
both are credited "photograph via the Utah Jazz".

- `public/img/games/2026-11-27-den.jpg`, Jusuf Nurkić (30, black) holding
  the ball low at his far hip as a Denver defender in white (the edge of
  the Nuggets wordmark in view, his number turned away, so he is not
  named) stretches an arm across his chest, a third player in white cut
  off at the left edge: the header of the
  Jazz's 11-27 recap, posted 11-28 05:28 UTC,
  `cdn.nba.com/teams/uploads/sites/1610612762/2026/11/ZMR01035.jpg`
  (3988x2821). **The game is verified by the venue and the player**: the
  courtside rows behind the play carry the Delta marks of the Delta
  Center, and 11-27 is Nurkić's first game of 2026-27 (the recap's
  headline; he is in no earlier box score of the season). The two
  preseason meetings are ruled out: 10-04, which he played, was at the CU
  Events Center in Boulder, and he missed 10-06 at the Delta Center with
  the foot injury of 10-04 (per Fox Sports and Roundtable). Arms cover
  the patch, so it decides nothing here, but 2025-26 has no such game:
  Nurkić is in neither Denver visit's box score (2026-03-02, 2026-04-01),
  and that preseason was at Houston, at San Antonio, Dallas, and
  Portland. The box score has Nurkić on the floor for 17:50. The counter
  does not argue: this body's 11-22 frames were
  `ZMR08122` and `ZMR08575`, so it has wrapped since. The finder's other
  frames, `.../2026/11/DSC04827.jpg` (Jaxson Hayes, 11, and Ace Bailey,
  19, black, slapping hands, no opponent in frame) and
  `.../2026/11/DSC04608.jpg` (Peterson, 22, black, from behind among four
  teammates, a Nuggets mark on the shorts at the left edge), headed later
  articles and were passed over for the recap's. No game clock is in
  frame, so no shot is matched.
- `public/img/games/2026-11-29-phx.jpg`, Nurkić (30, white) shouting as he
  slaps hands with Keyonte George (3, white, the start of his nameplate in
  view), a Suns player in black turned away behind George, and fans
  standing with raised arms behind them: the header of the Jazz's 11-29
  recap, posted 11-30 01:25 UTC,
  `cdn.nba.com/teams/uploads/sites/1610612762/2026/11/DSC05884.jpg`
  (5950x4116 on the record; the CDN serves 5000x3459). **The game is
  verified by the uniforms and the player**: the Suns have visited twice
  in 2026-27, and on 11-20 they wore white against the Jazz in black (the
  Peterson photograph, above), with Nurkić not in the box score; the one
  Suns preseason game was at Phoenix. Nurkić and George were both Jazz
  players in 2025-26, and both played the one home game against the Suns
  that season, 2025-10-27, but the Jazz wore purple and the Suns white
  that night (the Deseret News gallery of the game), the reverse of this
  frame's white and black. Neither patch is in view. Nurkić's number is
  mostly hidden by his arm, the top of the 3 and the edge of the 0
  showing; the recap tags both players, and the box score has Nurkić on
  the floor for 21:29 and George for 38:50. The Suns player's number is
  turned away, and he is not named. The counter agrees, following the
  11-27 frames `DSC04608` and `DSC04827` on the same body. No game clock
  is in frame, so no shot is matched.

The 12-01 game published late, at a midday rerun of 2026-12-02: the
game-night session had pulled its play-by-play before the feed filled in
(ADR-0058 as amended 2026-12-02). The photo finder then listed one team
frame for it, the same frame found that morning by reading the team news
page directly, and it was picked the same day. Pulled 2026-12-02 by
`game:photo` and retained in `data/game-sources/2026-12-01-gsw.jpg`; the
record carries an empty credit and the file no embedded metadata, so it
is credited "photograph via the Utah Jazz".

- `public/img/games/2026-12-01-gsw.jpg`, Ace Bailey (19, white) holding
  his follow-through, the ball in flight at the top of the frame, as
  Brandin Podziemski (2, Golden State black, his nameplate in view)
  reaches toward it from the left: the header of the Jazz's 12-01 recap,
  posted 12-02 06:28 UTC,
  `cdn.nba.com/teams/uploads/sites/1610612762/2026/12/DSC06804.jpg`
  (6202x4221 on the record; the CDN serves 5000x3403). **The game is
  verified by the defender and the jersey patch**: no Warriors mark is in
  view, but of the Jazz's 22 box scores of 2026-27, Podziemski is in only
  the 12-01 game's, for Golden State, and the Jazz played no Warriors
  preseason game (Denver, San Antonio, Phoenix). The two were both on the
  floor for two 2025-26 meetings, at Golden State (0022500291) and at the
  Delta Center (0022500678), and the patch rules out both: Bailey's jersey
  carries the HealthEquity patch of the 2026-27 frames, where the 2025-26
  white jersey of the same mountain design carries LVT (the Cody Williams
  banner, Jazz vs San Antonio, 2025-26, above). The box score has Bailey
  on the floor for 34:22 and Podziemski for 36:24. The counter agrees,
  following the 11-29 photograph's `DSC05884` on the same body. No game
  clock is in frame (the blurred 12 over 11 beside the stairs at the left
  is no clock), so no shot is matched.

The 12-03 game published on the night, at the 23:45 game-night session of
2026-12-03, and that session's photo finder already listed one team frame
for it, the recap's header; the 06:30 session of 2026-12-04 listed the
same frame, and it was picked that day. Pulled 2026-12-04 by `game:photo`
and retained in `data/game-sources/2026-12-03-por.jpg`; the record
carries an empty credit and the file no embedded metadata, so it is
credited "photograph via the Utah Jazz".

- `public/img/games/2026-12-03-por.jpg`, Peterson (22, black) dribbling
  low beside his left foot as a Portland defender in white (5, crouched,
  the Blazers wordmark in view) gets his right hand on Peterson's side,
  on the Blazers' pinwheel at center court: the header of the Jazz's
  12-03 recap, posted 12-04 05:58 UTC,
  `cdn.nba.com/teams/uploads/sites/1610612762/2026/12/DSC07359.jpg`
  (4475x3187). **The game is verified by the venue and the player**: the
  pinwheel at center court is Portland's floor, and the Jazz have met
  Portland twice in 2026-27, at the Delta Center on 10-31 (the Peterson
  photograph, above, verified by its filename) and at Portland on 12-03,
  and played no Portland preseason game (Denver home and away, San
  Antonio at home, Phoenix away). Peterson is a rookie, on no 2025-26
  Jazz roster, so no earlier season is in play; his jersey carries the
  HealthEquity patch of the 2026-27 frames besides. He is named by the
  roster's 22, his number on every 2026-27 roster snapshot, and the box
  score has him on the floor for 37:09. The Portland defender is not
  named: no Portland roster is on file and the box score carries no
  jersey numbers. The counter agrees, following the 12-01 photograph's
  `DSC06804` on the same body. No game clock is in frame, so no shot is
  matched.

The 12-06 game published late, at a by-hand run of the game-night task
at 14:23 on 2026-12-07: the 23:45 session of 2026-12-06 had pulled its
play-by-play half-filled (ADR-0058 as amended 2026-12-07), and the
record store took the re-pulled pair that afternoon. The frame was found
earlier that day by reading the team news page directly, and the run's
photo finder listed the same one, the recap's header, as the game's one
team frame; it was picked the same day. Pulled 2026-12-07 by
`game:photo` and retained in `data/game-sources/2026-12-06-mil.jpg`; the
record carries an empty credit and the file no embedded metadata, so it
is credited "photograph via the Utah Jazz".

- `public/img/games/2026-12-06-mil.jpg`, Ace Bailey (19, black) holding
  the ball wide at his right hip, his palm under it, as a Milwaukee
  defender in cream (white headband, part of the Bucks wordmark in view)
  gets a hand on his arm, a second Milwaukee player's arm crossing the
  foreground at the right, blurred, the Bucks' deer on cream shorts at
  the lower right, and an official cut off at the left edge: the header
  of the Jazz's 12-06 recap, posted 12-07 01:02 UTC,
  `cdn.nba.com/teams/uploads/sites/1610612762/2026/12/DSC08392.jpg`
  (4729x3409). **The game is verified by the opponent and the jersey
  patch**: the Jazz have met Milwaukee once in 2026-27, at the Delta
  Center on 12-06, and played no Milwaukee preseason game (Denver home
  and away, San Antonio at home, Phoenix away). Bailey was on the floor
  for both 2025-26 meetings, at Milwaukee (0022500919, 29:26) and at the
  Delta Center (0022501014, 34:09), and the patch rules out both: his
  jersey carries the HealthEquity patch of the 2026-27 frames, where the
  2025-26 frames on file carry LVT (the white jersey in the Cody Williams
  banner, the purple in the Ace Bailey banner at Orlando, both above); no
  2025-26 black jersey is on file. The box score has Bailey on the floor
  for 31:42. The Milwaukee defender is not named: his number is out of
  frame. The counter agrees, following the 12-03 photograph's
  `DSC07359`. No game clock is in frame, so no shot is matched.

The photo finder listed one team frame for 12-10 after the 06:30 session
of 2026-12-11 (the game itself published at the 23:45 session of
2026-12-10); the finder's only other frame, `2303406860.jpg`, names Getty
on its record and is not a candidate. Picked the same day. Pulled
2026-12-11 by `game:photo` and retained in
`data/game-sources/2026-12-10-lal.jpg`; the record carries an empty credit
and the file no embedded metadata, so it is credited "photograph via the
Utah Jazz".

- `public/img/games/2026-12-10-lal.jpg`, Keyonte George (3, white)
  shouting with his chin up and his arms at his sides, a white T-shirt
  under his jersey, the arena's lights above him and its purple and gold
  ribbon boards behind, two out-of-focus figures in red at the lower left
  corner: the header of the Jazz's 12-10 recap, posted 12-11 06:20 UTC,
  `cdn.nba.com/teams/uploads/sites/1610612762/2026/12/ELD00448.jpg`
  (5334x3677 on the record; the CDN serves 5000x3447). **The game is
  narrowed to two nights, and nothing in the frame separates them**: the
  ribbon boards put it at the Lakers, and George's HealthEquity patch puts
  it in 2026-27 (the 2025-26 frames on file carry LVT). The Jazz have
  played at the Lakers three times in 2026-27, on 11-18, 11-23, and
  12-10, and played no Lakers preseason game (Denver home and away, San
  Antonio at home, Phoenix away). They wore purple on 11-18 (the George
  photograph, above), which rules it out, and this white on 11-23 (the
  Filipowski photograph, above), which nothing in the frame rules out: no
  Lakers player and no readable clock is in it. A ribbon board at the
  left edge is out of focus and shows what may be 0.0 beside a
  three-digit number ending in 20; it is too soft to count, though it
  would fit 12-10's final, where George's three at 0:01 of the fourth
  (event 772) put the Jazz at 120 and the Lakers took no shot after, and
  would not fit 11-23, where neither side reached 120 (94-109). What
  points to 12-10 is outside the frame: it heads the 12-10 recap and sits
  in the December upload folder, where the 11-23 frame on file sits in
  November's, and Imagn's wire frames dated Dec 10, 2026 at Crypto.com
  Arena (on SI's 12-10 game page) show the Jazz in this white, the Lakers
  in purple, and George in the same white T-shirt under his jersey. The
  counter does not separate the nights: `ELD00448` follows the 11-13
  photograph's `ELD08235` past a reset or wrap of the counter, and the
  11-23 frame on file came from the `DSC` body. The box score has George
  on the floor for 35:33. No readable clock is in frame, so no shot is
  matched.

The photo finder listed one team frame for 12-12 after the 06:30 session
of 2026-12-13 (the game itself published at the 23:45 session of
2026-12-12), and a rerun later that morning listed the same one. Picked
the same day. Pulled 2026-12-13 by `game:photo` and retained in
`data/game-sources/2026-12-12-den.jpg`; the record carries an empty credit
and the file no embedded metadata, so it is credited "photograph via the
Utah Jazz".

- `public/img/games/2026-12-12-den.jpg`, Brice Sensabaugh (28, white)
  dribbling low at his right side with his left arm stretched back across
  a Denver defender in navy (3, the Denver wordmark in view) a step behind
  him, the Denver bench and its staff behind the play, a Nuggets player
  in navy seated with a towel at the right edge, and the crowd beyond: the
  header of the Jazz's 12-12 recap, posted 12-13 05:22 UTC,
  `cdn.nba.com/teams/uploads/sites/1610612762/2026/12/ZMR09297.jpg`
  (4499x3068). **The game is verified by the uniforms and the player**:
  the Jazz have hosted Denver twice in 2026-27, on 11-27 and 12-12, and
  met them twice in preseason, at the CU Events Center in Boulder on
  10-04 and at the Delta Center on 10-06. They wore black and Denver
  white on 11-27 (the Nurkić photograph, above), which rules it out. The
  uniforms do not rule out 10-06, where the Deseret News gallery of the
  game shows the Jazz in this white and Denver in this navy, but the
  player does: the NBA's box scores have Sensabaugh "DNP - Coach's
  Decision" on 10-06 (0012600027) and at 0:00 on 10-04 (0012600067), and
  Fox Sports' 10-06 box score has no row for him. Sensabaugh was a Jazz
  player in 2025-26 too, and the patch rules out that season's Denver
  games: his jersey carries the HealthEquity patch of the 2026-27 frames.
  He is named by the roster's 28, his number on every 2026-27 roster
  snapshot, and the box score has him on the floor for 29:59. The Denver
  defender is not named: no Denver roster is on file and the box score
  carries no jersey numbers. The counter agrees, following the 11-27
  photograph's `ZMR01035` on the same body. No game clock is in frame, so
  no shot is matched.

The photo finder listed one team frame for 12-14 when it was run with the
game added by hand, before the game published, and the game-night session
that published it on the morning of 2026-12-15 listed the same one (the
23:45 session of 2026-12-14 and the 06:30 session of 2026-12-15 halted on
the one-throw clear path, ADR-0053 as amended 2026-12-15). The finder's
only other frame, `2309605089.jpg`, names Getty or NBAE on its record and
is not a candidate. Picked the same day. Pulled 2026-12-15 by `game:photo`
and retained in `data/game-sources/2026-12-14-min.jpg`; the record carries
an empty credit and the file no embedded metadata, so it is credited
"photograph via the Utah Jazz".

- `public/img/games/2026-12-14-min.jpg`, Jaren Jackson Jr. (20, black)
  driving with the ball low in his right hand, a Minnesota defender in
  white (the Sezzle patch and part of the Wolves wordmark in view, his
  number mostly hidden) at his left shoulder, the purple Delta Center
  floor beneath them, and the crowd beyond: the header of the Jazz's 12-14
  recap, posted 12-15 04:50 UTC,
  `cdn.nba.com/teams/uploads/sites/1610612762/2026/12/DSC02210.jpg`
  (4824x3291). **The game is verified by the venue and the player**: the
  Jazz have met Minnesota twice in 2026-27, at Minnesota on 11-08 and at
  the Delta Center on 12-14, and played no Minnesota preseason game
  (Denver home and away, San Antonio at home, Phoenix away). The purple
  floor and the fans in Jazz purple behind the play put the frame at the
  Delta Center, which rules out 11-08. The NBA's box scores have no row
  for Jackson in any of the four 2025-26 meetings (0022500036, 0022500205,
  0022500616, 0022501004), and his jersey carries the HealthEquity patch
  of the 2026-27 frames. He is named by the roster's 20, his number on
  every 2026-27 roster snapshot, and the box score has him on the floor
  for 16:30. The Minnesota defender is not named: his number is mostly
  hidden, no Minnesota roster is on file, and the box score carries no
  jersey numbers. The counter does not settle the night: `DSC02210` sits
  below the 12-06 photograph's `DSC08392`, past a wrap of the counter or
  from another body. No game clock is in frame, so no shot is matched.

The 12-16 game published on the night, at the 23:45 game-night session of
2026-12-16, and the Jazz posted no recap of it: the photo finder listed no
team frame for it at the 06:30 session of 2026-12-17 or at reruns by hand
at 09:23 and 13:37 MST that day. A rerun at 15:37 MST listed one, the
header of the Jazz's preview of the next game, and it was picked the same
day. The finder's only other frame in the window, `2309352735.jpg`, names
NBAE on its record, is captioned for 12-14, and is not a candidate. Pulled
2026-12-17 by `game:photo` and retained in
`data/game-sources/2026-12-16-chi.jpg`; the record carries an empty credit
and the file no embedded metadata, so it is credited "photograph via the
Utah Jazz".

- `public/img/games/2026-12-16-chi.jpg`, Lauri Markkanen (23, purple)
  slapping hands with Keyonte George (3, purple), both with their backs to
  the camera, beneath the rim, with Nic Claxton (9, Chicago white, his
  nameplate in view) between them, a second Chicago player in white (7)
  looking up at the rim with his arms raised, and a third cut off at the
  left edge (44, the start of his nameplate in view): the header of the
  Jazz's "Preview: Utah Jazz Continue Road Trip Against Boston Celtics",
  posted 12-17 22:16 UTC, graded later by the finder,
  `cdn.nba.com/teams/uploads/sites/1610612762/2026/12/DSC03239.jpg`
  (6609x4525 on the record; the CDN serves 5000x3423). **The game is
  verified by the venue and the opponent**: the Bulls' white home jerseys,
  with the Bulls logo on their shorts, put the frame at the United Center,
  and the Jazz have played at Chicago once in 2026-27, on 12-16, and
  played no Chicago preseason game (Denver home and away, San Antonio at
  home, Phoenix away). Of the Jazz's 28 box scores of 2026-27, Claxton is
  in only the 12-16 game's, for Chicago, on the floor for 18:16. He has
  no row in the 2025-26 meeting at Chicago (0022500573), and before
  2025-26 he played for Brooklyn, while the Jazz's purple jersey of this
  mountain design came with their 2025-26 rebrand. Markkanen and George
  are named by their nameplates and the roster's 23 and 3, their numbers
  on every 2026-27 roster snapshot, and the box score has Markkanen on the
  floor for 26:03 and George for 27:37. The other two Chicago players are
  not named: no Chicago roster is on file, the box score carries no
  jersey numbers, and only the start of the 44's nameplate is in view.
  Neither Jazz patch is in view. The counter agrees, following the 12-14
  photograph's `DSC02210`. The ribbon boards are out of focus and no game
  clock is legible, so no shot is matched.

The 12-18 game published on the night, at the 23:45 game-night session of
2026-12-18, and the photo finder listed one team frame for it at the 06:30
session of 2026-12-19, the header of the Jazz's 12-18 recap
(`DSC03887.jpg`, Jaren Jackson Jr. and Svi Mykhailiuk slapping hands). A
rerun by hand at 15:12 MST that day listed a second, the header of the
Jazz's preview of the next game, and it was picked the same day over the
recap's: it has the ball and an opponent in it, and the phone poster holds
only one of the recap frame's two players. The finder's only other frame
in the window, `2309577526.jpg`, names Getty or NBAE on its record and is
not a candidate. Pulled 2026-12-19 by `game:photo` and retained in
`data/game-sources/2026-12-18-bos.jpg`; the record carries an empty credit
and the file no embedded metadata, so it is credited "photograph via the
Utah Jazz".

- `public/img/games/2026-12-18-bos.jpg`, Cam Thomas (24, purple) holding
  the ball low at his right side, a white T-shirt under his jersey, with
  Lauri Markkanen (23, purple, his back to the camera and his nameplate in
  view) between him and a Boston defender in white (the Amica patch and a
  black band reading 19 at his shoulder in view), the Celtics' logo on the
  floor beneath them, a hand reaching in at the right edge, and a man in
  glasses cut off at the lower left: the header of the Jazz's "Preview:
  Utah Jazz Look to Bounce Back Against Cavaliers", posted 12-19 22:05
  UTC, graded later by the finder,
  `cdn.nba.com/teams/uploads/sites/1610612762/2026/12/DSC03869.jpg`
  (3572x2382). **The game is verified by the venue and the player**: the
  Celtics' floor and their white home jersey put the frame at TD Garden,
  where the Jazz have played once in 2026-27, on 12-18. Thomas joined the
  Jazz on the roster snapshots of 2026-11-30, after the preseason, and he
  has no row in any of the Jazz's 82 games of 2025-26, the 11-03 meeting
  at Boston (0022500158) among them. His jersey carries the HealthEquity
  patch of the 2026-27 frames besides. He is named by the roster's 24, his
  number on every roster snapshot since he joined, and Markkanen by his
  nameplate and the roster's 23, and the box score has Thomas on the floor
  for 22:47 and Markkanen for 27:01. The Boston defender is not named: his
  number is hidden behind Markkanen, no Boston roster is on file, and the
  box score carries no jersey numbers. The counter agrees, following the
  12-16 photograph's `DSC03239` and sitting 18 frames before the 12-18
  recap's `DSC03887`. No game clock is in frame, so no shot is matched.

The photo finder listed one team frame for 12-20 at the 06:30 session of
2026-12-21, and a rerun by hand at 14:53 MST that day listed the same one.
The finder's only other frame in the window, `2310921368.jpg`, names Getty
or NBAE on its record and is not a candidate. Pulled 2026-12-21 by
`game:photo` and retained in `data/game-sources/2026-12-20-cle.jpg`; the
record carries an empty credit and the file no embedded metadata, so it is
credited "photograph via the Utah Jazz".

- `public/img/games/2026-12-20-cle.jpg`, Lauri Markkanen (23, purple, a
  white sleeve on one arm) with the ball at his fingertips on a jumper as
  a Cleveland defender in white (31, the ALLEN nameplate in view) reaches
  up to contest, a second Cleveland player (the Cliffs patch in view)
  looking up between them, Keyonte George (3, purple, a white T-shirt
  under his jersey) behind the play at the right, two heads cut off at the
  bottom edge, and the crowd beyond: the header of the Jazz's 12-20 recap,
  posted 12-21 02:02 UTC,
  `cdn.nba.com/teams/uploads/sites/1610612762/2026/12/DSC04272.jpg`
  (4225x2860). **The game is verified by the uniforms and the jersey
  patch**: Cleveland in white beside the Jazz in purple, before a crowd in
  Cavaliers wine, puts the frame at Cleveland, where the Jazz have played
  once in 2026-27, on 12-20, and the Jazz played no Cleveland preseason
  game (Denver home and away, San Antonio at home, Phoenix away). The one
  look-alike is 2026-01-12 at Cleveland (0022500558), where Markkanen,
  George, and Jarrett Allen all played, and the patch rules it out:
  George's is out of focus but plainly two stacked lines, the HealthEquity
  patch of the 2026-27 frames (the 11-18 George photograph, above), where
  the 2025-26 purple jersey of the same mountain design carries LVT on one
  line (the Ace Bailey banner, above). Markkanen is named by his nameplate
  and the roster's 23 and George by the roster's 3, and the box score has
  them on the floor for 34:37 and 35:34. The defender's nameplate fits
  Jarrett Allen, the only Allen in the box score (27:12); the alt text
  leaves him "a Cleveland defender", the house form. The counter agrees,
  following the 12-18 photograph's `DSC03869`. No game clock is in frame,
  so no shot is matched.

The photo finder listed one team frame for 12-23 at the 06:30 session of
2026-12-24, and a rerun by hand that day listed the same one. Pulled
2026-12-24 by `game:photo` and retained in
`data/game-sources/2026-12-23-nyk.jpg`; the record carries an empty credit
and the file no embedded metadata, so it is credited "photograph via the
Utah Jazz".

- `public/img/games/2026-12-23-nyk.jpg`, Lauri Markkanen (23, white, a
  white sleeve on one arm) slapping hands with Keyonte George (3, white, a
  white T-shirt under his jersey), both from behind with their nameplates
  in view, a New York player in a dark uniform holding the ball beyond
  them, two more Jazz players in white behind George, and the crowd
  beyond: the header of the Jazz's 12-23 recap, posted 12-24 03:28 UTC,
  `cdn.nba.com/teams/uploads/sites/1610612762/2026/12/DSC05486.jpg`
  (5000x3400 as served; the record says 6158x4187). **The game is verified
  by New York's uniform**, since the backs of the jerseys hide the patch
  that dates the other frames. The one look-alike is 2025-12-05 at New
  York (0022500343), where Markkanen and George both played and the Jazz
  also wore white. Dated Imagn wire photographs on SI's Jazz pages settle
  it (evidence only, never candidates): on 2025-12-05 New York wore plain
  black, the shorts black but for a fading side panel, and on 2026-12-23
  navy and black vertical stripes with orange trim, shorts included. The
  New York player here is out of focus, but the blue vertical bands down
  the front of his shorts and the orange line at the hem are plain. The
  12-23 wire photographs also show George in the white T-shirt and
  Markkanen in the sleeve. Both are named by their nameplates and the
  roster's 23 and 3, and the box score has them on the floor for 39:41 and
  36:41. The New York player is unnamed: his number is not legible. The
  counter agrees, following the 12-20 photograph's `DSC04272`. No game
  clock is in frame, so no shot is matched.

The photo finder listed three team frames for 12-26 at the 06:30 session of
2026-12-27, and a rerun by hand that day listed the same three. Pulled
2026-12-27 by `game:photo` and retained in
`data/game-sources/2026-12-26-ind.jpg`; the record carries an empty credit
and the file no embedded metadata, so it is credited "photograph via the
Utah Jazz". Of the other two, `ZMR06008.jpg` (the header of the Sacramento
preview, posted 12-27 01:52 UTC: Ace Bailey and Cam Thomas in purple,
reaching to slap hands) shows no opponent to settle its game, and
`2526-Roster-Update-2.png` heads a roster notice and was uploaded in
2026-02.

- `public/img/games/2026-12-26-ind.jpg`, Cam Thomas (24, purple, a white
  T-shirt under his jersey) with the ball raised over his head on a jumper
  as an Indiana defender in yellow pinstripes (2, the NEMBHARD nameplate in
  view, a white headband) reaches toward him with both hands, a referee
  with a whistle in his mouth behind the defender, and the crowd beyond:
  the header of the Jazz's 12-26 recap, posted 12-27 01:05 UTC,
  `cdn.nba.com/teams/uploads/sites/1610612762/2026/12/ZMR06633.jpg`
  (4566x3239). **The game is verified by the opponent and the player**: the
  nameplate and the uniform are Indiana's, and the Jazz have played Indiana
  once in 2026-27, on 12-26. Thomas joined the Jazz on the roster snapshots
  of 2026-11-30, after the preseason, and has no row in any of the Jazz's
  82 games of 2025-26 (the 12-18 photograph, above), so no earlier meeting
  can be the frame. He is named by the roster's 24, and the box score has
  him on the floor for 24:03. The defender's nameplate fits Andrew
  Nembhard, the only Nembhard in the box score (31:12); the alt text leaves
  him "an Indiana defender", the house form. No game clock is in frame, so
  no shot is matched.

The photo finder listed one team frame for 12-27 at the 06:30 session of
2026-12-28, and a rerun by hand that morning listed two. Pulled 2026-12-28
by `game:photo` and retained in `data/game-sources/2026-12-27-sac.jpeg`; the
record carries an empty credit and the file no embedded metadata, so it is
credited "photograph via the Utah Jazz". The other, `DSC05610.jpg` (the
header of a feature on Cam Thomas, posted 12-28 16:00 UTC: Thomas in white
holding the ball at his waist), shows no opponent to settle its game.

- `public/img/games/2026-12-27-sac.jpg`, Ace Bailey (19, white, a white
  headband and wristband) with the ball raised over his head on a jumper, a
  Sacramento defender (5, purple and black) below him with one hand up and
  his eyes on the ball, a second Sacramento player from behind at the right
  edge, and the crowd beyond: the header of the Jazz's 12-27 recap, posted
  12-28 01:57 UTC,
  `cdn.nba.com/teams/uploads/sites/1610612762/2026/12/ZMR07176.jpeg`
  (4820x3349). **The game is verified by the opponent and the band on his
  jersey**: the defender's uniform is Sacramento's, and the band at his
  shoulder reads ADELMAN, the tribute to Rick Adelman (died 2026-06-01) the
  Kings wear in 2026-27. The Jazz have played Sacramento once in 2026-27, on
  12-27, and not in the preseason, so the look-alike, 2025-10-24 at
  Sacramento (0022500098), where Bailey also played, cannot be the frame.
  He is named by the roster's 19, and the box score has him on the floor
  for 31:40. The defender is unnamed. The counter agrees, following the
  12-26 photograph's `ZMR06633`. No game clock is in frame, so no shot is
  matched.

The photo finder listed one team frame for 12-30 at the 06:30 session of
2026-12-31, and a rerun by hand that day listed the same one. Pulled
2026-12-31 by `game:photo` and retained in
`data/game-sources/2026-12-30-nyk.jpg`; the record carries an empty credit
and the file no embedded metadata, so it is credited "photograph via the
Utah Jazz".

- `public/img/games/2026-12-30-nyk.jpg`, Svi Mykhailiuk (10, white) from
  behind, holding his follow-through with both arms up and his wrist
  dropped, a New York defender (11, blue with orange trim) at the right
  edge with one hand up toward him, and the bench and the crowd beyond:
  the header of the Jazz's 12-30 recap, posted 12-31 05:26 UTC,
  `cdn.nba.com/teams/uploads/sites/1610612762/2026/12/ZMR00699.jpg`
  (5000x3328 as served; the record says 5879x3913). **The game is verified
  by the opponent, the venue, and the player**: the defender's jersey reads
  NEW YORK, and the crowd in Jazz purple and the purple sideline are the
  home floor's. 12-30 is New York's only visit so far in 2026-27 (12-23 was
  at New York, where the Knicks wore navy and black stripes), and the Jazz
  played no New York preseason game (Denver home and away, San Antonio at
  home, Phoenix away). His back hides the patch that dates the other
  frames, but the one look-alike, 2026-03-11 at home (0022500949), is ruled
  out by its box score, which lists Mykhailiuk "DNP - Coach's Decision",
  and the white jersey of this mountain design came with the 2025-26
  rebrand, so no earlier visit can be the frame. He is named by his
  nameplate and the roster's 10, and the box score has him on the floor for
  26:58. The defender's 11 is Jalen Brunson's (38:56); the alt text leaves
  him "a New York defender", the house form. No game clock is in frame, so
  no shot is matched.
