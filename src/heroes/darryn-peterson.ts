// Darryn Peterson — scaffolded season argument (ADR-0063): every field below
// marked TODO(scaffold) is AUTHORED COPY (ADR-0017/0021) awaiting its
// author; the authoring tripwire in the colocated guard keeps the suite
// red until each is written and the banner asset exists. Author the
// verdict from
//   npm run hero:report -- darryn-peterson 2026-27
// and declare its claims in ./darryn-peterson.2026-27.guard.test.ts.

import type { HeroConfig } from './types'

export const darrynPeterson: HeroConfig = {
  slug: 'darryn-peterson',
  playerName: 'Darryn Peterson',
  // The v1 question, stated verbatim and nothing more (ADR-0005).
  thesis: 'Is Darryn Peterson taking good shots?',
  hero: {
    // The committed image is always a web-sized derivative, never a
    // full-resolution source (ADR-0021).
    imagePath: 'img/darryn-peterson-hero.jpg',
    // The directory's standard NBA headshot (ADR-0065): download
    //   cdn.nba.com/headshots/nba/latest/1040x760/<playerId>.png
    // (playerId is in the shot payload's _meta) to this conventional
    // path — a mechanical asset, no art direction.
    headshotPath: 'img/darryn-peterson-headshot.png',
    // Optional normalized team mark (1024px transparent square, 58–62%
    // footprint — interface enforced by ingestion/test_team_logo_assets.py):
    // teamLogoPath: 'img/<team>-logo.png',
    // Optional reader-facing credit, rendered in the methodology page's
    // SOURCES section (ADR-0071). Two forms, by what the source states:
    //   'photograph by <Name>, <Org>'  a photographer is credited
    //   'photograph via the <Team>'    team-published, none credited
    // Lowercase lead (it renders after "<Player> banner: "). Leave it out
    // when the credit is genuinely unknown — absent renders "photograph
    // credit pending", which is the honest state; never guess a name.
    // imageCredit: 'photograph via the <Team>',
    // The banner photo described for screen readers. House form: the
    // player as subject in the present tense (rises, hangs, extends,
    // falls away), the action that argues the thesis, then the opponent
    // and the jersey and number. Never "image of" or "photo of" — describe
    // the play, not the file — and a player rises over a DEFENDER, never
    // over a team. Say only what the frame shows (one defender is one).
    imageAlt: 'TODO(scaffold): describe the banner photo for screen readers',
    // Focal points: the narrow full-bleed poster crop, then the wide
    // right-anchored panel crop (ADR-0021/0025) — e.g. '50% 28%'.
    imagePosition: 'TODO(scaffold): narrow focal point',
    imagePositionWide: 'TODO(scaffold): wide focal point',
  },
  canonicalSeason: '2026-27',
  seasons: [
    {
      season: '2026-27',
      // Season-owned copy (ADR-0060): the kicker embeds the season string.
      kicker: 'Darryn Peterson · TODO(scaffold): team · Nº TODO(scaffold): jersey · 2026-27',
      teamPage: 'jazz',
      // The verdict (ADR-0017): the answer before the evidence. AUTHORED
      // COPY on a LIVING season: once he flips, the colocated guard
      // (./darryn-peterson.2026-27.guard.test.ts) runs in every daily
      // publish, and a claim the data walks away from halts the publish
      // until this copy and its claim mapping are rewritten together. The
      // why-sentences (ADR-0029) and the line sentences (ADR-0056) carry
      // their own claim kinds. DRAFT from hero:report through 2026-12-06
      // (24 games, 333 attempts), ahead of his gates: re-read it against
      // the flip morning's report before it ships.
      verdict:
        "No, and Darryn Peterson's shot selection is most of the reason. He gets to the rim " +
        'less than half as often as the league does and takes close to double the usual share ' +
        'of floaters in the paint, a diet that costs him real value. His shot making ' +
        "doesn't win any of that value back. Peterson takes far more pull-up jumpers than is " +
        'typical, and those pull-ups hold their own against average. But his catch-and-shoot ' +
        'looks land far below. The free throw line gets a little back. He draws fouls a bit ' +
        'more often than average, and about a fifth of his scoring arrives as free throws.',
    },
  ],
}
