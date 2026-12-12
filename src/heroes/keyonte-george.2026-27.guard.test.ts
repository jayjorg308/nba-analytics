// The committed verdict guard (ADR-0017) for Keyonte George's 2026-27 season
// argument, colocated with the hero copy it keeps honest (ADR-0022/0060/
// 0063). A LIVING season (ADR-0059): once he flips, the season loop's full
// gate runs this file before every daily publish, so a claim the data walks
// away from halts the publish until the copy and this mapping are rewritten
// together. Never loosen an assertion to let a publish through. His 2025-26
// argument stays frozen in its own guard.
//
// DRAFTED 2026-12-10 from hero:report through 2026-12-06 (23 games, 345
// attempts), weeks ahead of his gates (the left corner sits at 7 of 15).
// Actuals and margins below are as of that frontier; re-read every one
// against the flip morning's report. The wording favors floors, ceilings,
// and ratios with room over words at an edge (Ace Bailey's two
// halt-and-rewrite mornings): his making reads +0.053, material by only
// 0.003, so the verdict never prices it alone and says instead that it earns
// most of the diet's cost back (claim 2); his pull-ups read +0.019, inside
// the neutral band by 0.001, so they "hold up" rather than sit at "league
// value"; and his free throw conversion, well above by only 0.010, is left
// out. No growth-sentence: both axes moved inside the neutral band since
// 2025-26 (selection −0.012, making +0.009), so growth vocabulary stays at
// zero. The thinnest claims left are claim 2's payback ratio and the two
// far creation claims (why 4, why 5).
//
// Current verdict (voice per docs/voice/VOICE.md, ADR-0070), claim by claim:
//   "No, Keyonte George's diet costs him real value"          -> claim 1
//   "but his shot making earns most of the shortfall back"    -> claim 2
//   "gets to the rim at less than half the league's rate"     -> claim 3
//   "takes close to double the typical share of mid-range
//    jumpers"                                                 -> claim 4
//   "George's floaters in the paint lead the payback,
//    landing above average"                                   -> claim 5
//   "leans on pull-up jumpers far more than is typical"       -> why 1 (creation)
//   "those pull-ups hold up against the league value"         -> why 2 (creation)
//   "His rarer catch-and-shoot looks"                         -> why 3 (creation)
//   "land far above expectation"                              -> why 4 (creation)
//   "When the shot clock runs down, he produces far above the
//    league's late-clock value"                               -> why 5 (creation)
//   "earns trips far more often than average"                 -> line 1 (free throw)
//   "free throws make up about a quarter of his scoring"      -> line 2 (free throw)
//   ("The free throw line softens the verdict" is the judgment pivot to the
//    line, his 2025-26 red-pen's own. Never let it claim the line pulls him
//    ahead overall: no claim kind prices free throw points against the
//    shots' shortfall, so that sentence would be an unguarded comparison.)

import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { makingDeltaBin } from '../chart/makingScale'
import type { ShotMetrics } from '../domain/aggregate'
import { aggregateShotMetrics } from '../domain/aggregate'
import { aggregateCreationMetrics } from '../domain/aggregateCreation'
import { aggregateFreethrowMetrics } from '../domain/aggregateFreethrow'
import { parseCreationPayload } from '../domain/creationPayload'
import { parseFreethrowPayload } from '../domain/freethrowPayload'
import { parseDerivedPayload } from '../domain/payload'
import { authoringProblems } from './authoring'
import { keyonteGeorge as hero } from './keyonte-george'
import { seasonArgumentOf } from './types'
import type { CreationClaim, FreethrowClaim } from './verdictLexicon'
import {
  invalidAssistInterpretationsIn,
  unbackedAssistTerms,
  unbackedCreationTerms,
  unbackedFreethrowTerms,
  unbackedGrowthTerms,
  unshippedTermsIn,
} from './verdictLexicon'
import {
  FAR_DIET_LEAN_PP,
  FAR_FTA_RATE,
  FAR_PPS,
  MATERIAL_PPS,
  NEUTRAL_BAND_PPS,
} from './verdictLadder'

// The guarded season argument, selected explicitly (ADR-0060/0061): a flip
// moving the canonical pointer must never silently repoint these claims at
// a different season's data.
const seasonConfig = seasonArgumentOf(hero, '2026-27')

const payloadPath = path.resolve(
  process.cwd(),
  'public',
  'data',
  hero.slug,
  `${seasonConfig.season}.json`,
)
const creationPath = path.resolve(
  process.cwd(),
  'public',
  'data',
  hero.slug,
  `${seasonConfig.season}.creation.json`,
)
const freethrowPath = path.resolve(
  process.cwd(),
  'public',
  'data',
  hero.slug,
  `${seasonConfig.season}.freethrow.json`,
)

// Verdict semantics, priced from the house ladder (ADR-0068):
// "most of the shortfall": the making's gain is more than half the diet's
// cost (actual +0.053 against −0.081, 65%; the making could fall to
// +0.041 before "most" breaks, a margin of 0.012), and less than all of
// it, the No (net −0.028).
const MOST_SHARE = 0.5
// "less than half the league's rate": one-sided, his rim share under half
// the league's (actual 10.7% vs 27.9%, 0.38x; margin 0.12x).
const HALF_CEILING = 0.5
// "close to double": a TWO-SIDED band (Mitchell's), 1.6x to 2x the league's
// mid-range share (actual 18.8% vs 10.2%, 1.85x; margin 0.15x to the
// ceiling, 0.25x to the floor).
const CLOSE_TO_DOUBLE_FLOOR = 1.6
const CLOSE_TO_DOUBLE_CEILING = 2
// "about a quarter": a TWO-SIDED band, a quarter plus or minus a tenth of
// it (Brunson's "about half" proportion), on both technical cuts (actual
// 0.255 / 0.242; margin 0.017 to the floor without technicals).
const ABOUT_A_QUARTER_FLOOR = 0.225
const ABOUT_A_QUARTER_CEILING = 0.275

// The verdict's directional shot claims (ADR-0017): asserted against the
// shot metrics. Shot claims need no lexicon licensing (two-axis vocabulary
// is always legal), so the type is local.
interface ShotClaim {
  name: string
  assert: (m: ShotMetrics) => void
}

type ZoneRow = ShotMetrics['zones'][number]

const zoneOf = (m: ShotMetrics, zone: string): ZoneRow => {
  const row = m.zones.find((z) => z.zone === zone)!
  expect(row.attemptShare, zone).not.toBeNull()
  return row
}

// A zone's share of the making delta: its conversion's value over the
// league's, weighted by its share of the diet. The zones' contributions sum
// to makingPpsDelta (ADR-0016's identity).
const makingContribution = (z: ZoneRow): number =>
  z.pps === null ? 0 : z.attemptShare! * (z.pps - z.leaguePps)

const shotClaims: ShotClaim[] = [
  {
    name: 'claim 1: his diet costs him real value (selection at least material)',
    assert: (m) => {
      expect(m.selection.selectionDelta).not.toBeNull()
      // "real value" prices at material, as in the Brunson, Carrington, and
      // Raynaud guards (actual −0.081; margin 0.031).
      expect(m.selection.selectionDelta!).toBeLessThanOrEqual(-MATERIAL_PPS)
    },
  },
  {
    name: 'claim 2: his shot making earns most of the shortfall back, not all of it',
    assert: (m) => {
      const selection = m.selection.selectionDelta!
      expect(m.making.makingPpsDelta).not.toBeNull()
      const making = m.making.makingPpsDelta!
      // "earns most of the shortfall back": more than half the diet's cost...
      expect(making).toBeGreaterThan(-selection * MOST_SHARE)
      // ...and short of all of it, so the answer stays No.
      expect(selection + making).toBeLessThan(0)
    },
  },
  {
    name: "claim 3: gets to the rim at less than half the league's rate",
    assert: (m) => {
      const ra = zoneOf(m, 'Restricted Area')
      expect(ra.attemptShare!).toBeLessThan(ra.leagueAttemptShare * HALF_CEILING)
    },
  },
  {
    name: 'claim 4: takes close to double the typical share of mid-range jumpers',
    assert: (m) => {
      const mid = zoneOf(m, 'Mid-Range')
      const ratio = mid.attemptShare! / mid.leagueAttemptShare
      expect(ratio).toBeGreaterThanOrEqual(CLOSE_TO_DOUBLE_FLOOR)
      expect(ratio).toBeLessThanOrEqual(CLOSE_TO_DOUBLE_CEILING)
    },
  },
  {
    name: 'claim 5: his floaters in the paint lead the payback, landing above average, sample-safe',
    assert: (m) => {
      // "floaters in the paint" is the paint outside the restricted area,
      // the natural phrasing his 2025-26 guard maps the same way.
      const paint = zoneOf(m, 'In The Paint (Non-RA)')
      // "lead that payback": the largest single zone contribution to the
      // making gain (actual +0.035 of +0.053; next, the mid-range, +0.016).
      for (const z of m.zones.filter((r) => r !== paint)) {
        expect(makingContribution(paint), z.zone).toBeGreaterThan(makingContribution(z))
      }
      // "landing above average": warm on the making scale the court shows
      // (actual +6.8 pp on 90 attempts, warm-1; margin 4.3 pp), past the
      // small-sample bar since it is stated unhedged.
      expect(makingDeltaBin(paint.makingDelta)).toBeGreaterThan(0)
      expect(paint.smallSampleMaking).toBe(false)
    },
  },
]

// The creation-kind claims (ADR-0029): declaring these licenses the
// verdict's creation vocabulary ('jumpers', 'pull-up', 'catch-and-shoot',
// 'shot clock').
const creationClaims: CreationClaim[] = [
  {
    name: 'why 1: leans on pull-up jumpers far more than is typical (the far diet lean)',
    assert: (c) => {
      const pu = c.general.jumperContexts.find((r) => r.context === 'Pull Ups')!
      expect(pu.attemptShare).not.toBeNull()
      // actual 45.8% vs 24.7%, a 21.1-point lean; margin 11.1 points.
      expect(pu.attemptShare! - pu.leagueAttemptShare).toBeGreaterThanOrEqual(FAR_DIET_LEAN_PP)
    },
  },
  {
    name: 'why 2: those pull-ups hold up against the league value, sample-safe',
    assert: (c) => {
      const pu = c.general.jumperContexts.find((r) => r.context === 'Pull Ups')!
      expect(pu.pps).not.toBeNull()
      expect(pu.leaguePps).not.toBeNull()
      expect(pu.smallSamplePps).toBe(false)
      // "hold up": never below league value past the neutral band (actual
      // +0.019 on 158 attempts; margin 0.039). A floor, so a gain
      // understates, which the ladder allows.
      expect(pu.pps! - pu.leaguePps!).toBeGreaterThanOrEqual(-NEUTRAL_BAND_PPS)
    },
  },
  {
    name: 'why 3: catch-and-shoot is the rarer look (the context he gets least often)',
    assert: (c) => {
      // "rarer" is a within-diet comparative over the real contexts, as in
      // his 2025-26 guard (17.4% vs 35.4% inside ten feet and 45.8%
      // pull-ups). The 5-attempt 'Other' residual is the classifier's gap,
      // not a kind of look a reader counts (ADR-0031).
      const cs = c.general.jumperContexts.find((r) => r.context === 'Catch and Shoot')!
      const pu = c.general.jumperContexts.find((r) => r.context === 'Pull Ups')!
      expect(cs.attemptShare).not.toBeNull()
      expect(c.general.inside.attemptShare).not.toBeNull()
      expect(cs.attemptShare!).toBeLessThan(c.general.inside.attemptShare!)
      expect(cs.attemptShare!).toBeLessThan(pu.attemptShare!)
    },
  },
  {
    name: 'why 4: his catch-and-shoot looks land far above expectation, sample-safe',
    assert: (c) => {
      const cs = c.general.jumperContexts.find((r) => r.context === 'Catch and Shoot')!
      expect(cs.pps).not.toBeNull()
      expect(cs.leaguePps).not.toBeNull()
      // stated unhedged in the verdict, so it must clear the † bar (60
      // attempts)
      expect(cs.smallSamplePps).toBe(false)
      // the far bar (actual 1.250 vs 1.073, +0.177; margin 0.027)
      expect(cs.pps! - cs.leaguePps!).toBeGreaterThanOrEqual(FAR_PPS)
    },
  },
  {
    name: "why 5: when the shot clock runs down he produces far above the league's late-clock value, sample-safe",
    assert: (c) => {
      const late = c.shotClock.find((r) => r.band === 'Late')!
      expect(late.pps).not.toBeNull()
      expect(late.leaguePps).not.toBeNull()
      // the Late band (7-0 seconds) on 72 attempts, past the † bar
      expect(late.smallSamplePps).toBe(false)
      // the far bar (actual 1.097 vs 0.918, +0.180; margin 0.030)
      expect(late.pps! - late.leaguePps!).toBeGreaterThanOrEqual(FAR_PPS)
    },
  },
]

// The line-sentence's free-throw claims (ADR-0055/0056): every assertion
// holds on BOTH technical cuts (he has 6 of 8 technicals, so the cuts
// differ). Ratios of season totals, not conversion estimates, so the †
// discipline does not bind them.
const freethrowClaims: FreethrowClaim[] = [
  {
    name: 'line 1: earns trips far more often than average, on both cuts',
    assert: (f) => {
      const rate = f.seasonLine.ftaRate
      expect(rate.value).not.toBeNull()
      expect(rate.withoutTechnicals).not.toBeNull()
      // the far FTA-rate bar (actual 0.426 / 0.403 vs 0.273, gaps 0.153 /
      // 0.130; margin 0.030 without technicals)
      expect(rate.value! - rate.league).toBeGreaterThanOrEqual(FAR_FTA_RATE)
      expect(rate.withoutTechnicals! - rate.league).toBeGreaterThanOrEqual(FAR_FTA_RATE)
    },
  },
  {
    name: 'line 2: free throws make up about a quarter of his scoring, on both cuts',
    assert: (f) => {
      const share = f.seasonLine.ftPointsShare
      expect(share.value).not.toBeNull()
      expect(share.withoutTechnicals).not.toBeNull()
      for (const cut of [share.value!, share.withoutTechnicals!]) {
        expect(cut).toBeGreaterThanOrEqual(ABOUT_A_QUARTER_FLOOR)
        expect(cut).toBeLessThanOrEqual(ABOUT_A_QUARTER_CEILING)
      }
    },
  },
]

// Assist vocabulary needs its own claim kind over the shot-context payload,
// and growth vocabulary its own over both seasons' shot payloads (Ace
// Bailey's 2026-27 guard is the pattern); this verdict uses neither, so the
// tripwire below holds both at zero.

// Loaded only when every payload is deployed; the suite below skips
// otherwise. (A skipped describe still executes its factory at collection,
// so the loads cannot live at describe scope.)
function loadMetrics() {
  const payload = parseDerivedPayload(JSON.parse(readFileSync(payloadPath, 'utf-8')))
  return {
    shot: aggregateShotMetrics(payload.shots, payload.zoneBaseline),
    creation: aggregateCreationMetrics(
      parseCreationPayload(JSON.parse(readFileSync(creationPath, 'utf-8'))),
    ),
    freethrow: aggregateFreethrowMetrics(
      parseFreethrowPayload(JSON.parse(readFileSync(freethrowPath, 'utf-8'))),
    ),
  }
}
const deployed =
  existsSync(payloadPath) && existsSync(creationPath) && existsSync(freethrowPath)
const metrics = deployed ? loadMetrics() : null

describe.skipIf(metrics === null)(
  'verdict guard: Keyonte George 2026-27 (ADR-0017/0029)',
  () => {
  for (const claim of shotClaims) {
    it(claim.name, () => claim.assert(metrics!.shot))
  }

  // The why-sentences' creation-kind claims (ADR-0029), run against the
  // deployed creation payload's metrics.
  for (const claim of creationClaims) {
    it(claim.name, () => claim.assert(metrics!.creation))
  }

  // The line sentences' free-throw claims (ADR-0055/0056), run against the
  // deployed free-throw payload's metrics.
  for (const claim of freethrowClaims) {
    it(claim.name, () => claim.assert(metrics!.freethrow))
  }

  it('vocabulary is claim-backed; unshipped vocabulary absent (ADR-0029)', () => {
    expect(unshippedTermsIn(seasonConfig.verdict)).toEqual([])
    expect(unbackedCreationTerms(seasonConfig.verdict, creationClaims.length)).toEqual([])
    expect(unbackedFreethrowTerms(seasonConfig.verdict, freethrowClaims.length)).toEqual([])
    expect(unbackedGrowthTerms(seasonConfig.verdict, 0)).toEqual([])
    expect(unbackedAssistTerms(seasonConfig.verdict, 0)).toEqual([])
    expect(invalidAssistInterpretationsIn(seasonConfig.verdict)).toEqual([])
  })
  },
)

// The authoring tripwire (ADR-0063): deliberately OUTSIDE the payload
// skipIf — no data needed, so it holds on clean clones and CI alike.
describe('authoring completeness (ADR-0063)', () => {
  it('no scaffold sentinel remains and referenced banner assets exist', () => {
    expect(authoringProblems(hero, seasonConfig)).toEqual([])
  })
})
