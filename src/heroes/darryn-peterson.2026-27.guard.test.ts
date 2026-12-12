// The committed verdict guard (ADR-0017) for Darryn Peterson's 2026-27 season
// argument, colocated with the hero copy it keeps honest (ADR-0022/0060/
// 0063). A LIVING season (ADR-0059): once he flips, the season loop's full
// gate runs this file before every daily publish, so a claim the data walks
// away from halts the publish until the copy and this mapping are rewritten
// together. Never loosen an assertion to let a publish through.
//
// DRAFTED 2026-12-10 from hero:report through 2026-12-06 (24 games, 333
// attempts), ahead of his gates (both corners under the 15-FGA bar).
// Actuals and margins below are as of that frontier; re-read every one
// against the flip morning's report. The wording favors ceilings and floors
// with room over hedges at an edge, the lesson of Ace Bailey's two
// halt-and-rewrite mornings: his making reads −0.027, past neutral by only
// 0.007, so the verdict never says "a bit below" (it says the making wins
// none of the diet's cost back, claim 5). The thinnest claim left is
// line 1, the foul rate's floor.
//
// Current verdict (voice per docs/voice/VOICE.md, ADR-0070), claim by claim:
//   "No, and Darryn Peterson's shot selection is most of the
//    reason"                                                 -> claim 1
//   "gets to the rim less than half as often as the league
//    does"                                                   -> claim 2
//   "takes close to double the usual share of floaters in the
//    paint"                                                  -> claim 3
//   "a diet that costs him real value"                       -> claim 4
//   "His shot making doesn't win any of that value back"     -> claim 5
//   "takes far more pull-up jumpers than is typical"         -> why 1 (creation)
//   "those pull-ups hold their own against average"          -> why 2 (creation)
//   "his catch-and-shoot looks land far below"               -> why 3 (creation)
//   "draws fouls a bit more often than average"              -> line 1 (free throw)
//   "about a fifth of his scoring arrives as free throws"    -> line 2 (free throw)
//   ("The free throw line gets a little back" frames line 1 + line 2: he
//    earns trips past the league rate, and they carry a fifth of his
//    scoring, real points the shot chart cannot see.)

import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import type { ShotMetrics } from '../domain/aggregate'
import { aggregateShotMetrics } from '../domain/aggregate'
import { aggregateCreationMetrics } from '../domain/aggregateCreation'
import { aggregateFreethrowMetrics } from '../domain/aggregateFreethrow'
import { parseCreationPayload } from '../domain/creationPayload'
import { parseFreethrowPayload } from '../domain/freethrowPayload'
import { parseDerivedPayload } from '../domain/payload'
import { authoringProblems } from './authoring'
import { darrynPeterson as hero } from './darryn-peterson'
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
  FTA_RATE_FLOOR,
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
// "less than half as often": one-sided, his rim share under half the
// league's (actual 12.3% vs 27.9%, 0.44x; margin 0.06x). "About half" is
// off the table: its two-sided band (Brunson's 0.45x to 0.55x) starts
// above him.
const HALF_CEILING = 0.5
// "close to double": a TWO-SIDED band (Mitchell's), 1.6x to 2x the
// league's paint share outside the restricted area (actual 34.2% vs 19.0%,
// 1.80x; margin 0.20x either side). "Nearly twice" (Reaves's 1.8x floor)
// would sit on its edge.
const CLOSE_TO_DOUBLE_FLOOR = 1.6
const CLOSE_TO_DOUBLE_CEILING = 2
// "about a fifth": a TWO-SIDED band, a fifth plus or minus a tenth of it
// (Brunson's "about half" proportion), on both technical cuts (actual
// 0.200 / 0.200; margin 0.020 either side).
const ABOUT_A_FIFTH_FLOOR = 0.18
const ABOUT_A_FIFTH_CEILING = 0.22

// The verdict's directional shot claims (ADR-0017): asserted against the
// shot metrics. Shot claims need no lexicon licensing (two-axis vocabulary
// is always legal), so the type is local.
interface ShotClaim {
  name: string
  assert: (m: ShotMetrics) => void
}

const zoneOf = (m: ShotMetrics, zone: string) => {
  const row = m.zones.find((z) => z.zone === zone)!
  expect(row.attemptShare, zone).not.toBeNull()
  return row
}

const shotClaims: ShotClaim[] = [
  {
    name: 'claim 1: the shot selection is most of the reason (the larger shortfall of the two axes)',
    assert: (m) => {
      expect(m.selection.selectionDelta).not.toBeNull()
      expect(m.making.makingPpsDelta).not.toBeNull()
      // "most of the reason" for the No: the diet costs value, and more of
      // it than the making does, so it carries the majority of whatever he
      // gives up (actual −0.074 vs −0.027; it would take the making falling
      // 0.047 further, or the diet recovering as much, to flip the order).
      // A making that turned positive leaves the diet all of the reason.
      expect(m.selection.selectionDelta!).toBeLessThan(Math.min(0, m.making.makingPpsDelta!))
    },
  },
  {
    name: 'claim 2: gets to the rim less than half as often as the league does',
    assert: (m) => {
      const ra = zoneOf(m, 'Restricted Area')
      expect(ra.attemptShare!).toBeLessThan(ra.leagueAttemptShare * HALF_CEILING)
    },
  },
  {
    name: 'claim 3: takes close to double the usual share of floaters in the paint',
    assert: (m) => {
      // "floaters in the paint" is the paint outside the restricted area,
      // the natural phrasing George's 2025-26 guard maps the same way.
      const paint = zoneOf(m, 'In The Paint (Non-RA)')
      const ratio = paint.attemptShare! / paint.leagueAttemptShare
      expect(ratio).toBeGreaterThanOrEqual(CLOSE_TO_DOUBLE_FLOOR)
      expect(ratio).toBeLessThanOrEqual(CLOSE_TO_DOUBLE_CEILING)
    },
  },
  {
    name: 'claim 4: a diet that costs him real value (selection at least material)',
    assert: (m) => {
      // "real value" prices at material, as in the Brunson, Carrington, and
      // Raynaud guards (actual −0.074; margin 0.024).
      expect(m.selection.selectionDelta!).toBeLessThanOrEqual(-MATERIAL_PPS)
    },
  },
  {
    name: 'claim 5: his shot making wins none of that value back (making at or below expectation)',
    assert: (m) => {
      // "doesn't win any of that value back": the making adds nothing, read
      // strictly as at or below zero, not the ladder's neutral band, since
      // "any" leaves no room for a small gain (actual −0.027; margin 0.027).
      // It understates a making past the neutral edge, which the ladder
      // allows, and holds on either side of that edge.
      expect(m.making.makingPpsDelta!).toBeLessThanOrEqual(0)
    },
  },
]

// The creation-kind claims (ADR-0029): declaring these licenses the
// verdict's creation vocabulary ('pull-up jumpers', 'catch-and-shoot').
const creationClaims: CreationClaim[] = [
  {
    name: 'why 1: far more pull-up jumpers than is typical (the far diet lean)',
    assert: (c) => {
      const pu = c.general.jumperContexts.find((r) => r.context === 'Pull Ups')!
      expect(pu.attemptShare).not.toBeNull()
      // actual 40.8% vs 24.7%, a 16.1-point lean; margin 6.1 points.
      expect(pu.attemptShare! - pu.leagueAttemptShare).toBeGreaterThanOrEqual(FAR_DIET_LEAN_PP)
    },
  },
  {
    name: 'why 2: those pull-ups hold their own against average, sample-safe',
    assert: (c) => {
      const pu = c.general.jumperContexts.find((r) => r.context === 'Pull Ups')!
      expect(pu.pps).not.toBeNull()
      expect(pu.leaguePps).not.toBeNull()
      expect(pu.smallSamplePps).toBe(false)
      // "hold their own": never below league value past the neutral band
      // (actual +0.022 on 136 attempts; margin 0.042). A floor, so a gain
      // understates, which the ladder allows. "Above average" would price
      // at material, 0.028 beyond him.
      expect(pu.pps! - pu.leaguePps!).toBeGreaterThanOrEqual(-NEUTRAL_BAND_PPS)
    },
  },
  {
    name: 'why 3: his catch-and-shoot looks land far below league value, sample-safe',
    assert: (c) => {
      const cs = c.general.jumperContexts.find((r) => r.context === 'Catch and Shoot')!
      expect(cs.pps).not.toBeNull()
      expect(cs.leaguePps).not.toBeNull()
      // stated unhedged in the verdict, so it must clear the † bar (68
      // attempts, 66 of them threes)
      expect(cs.smallSamplePps).toBe(false)
      // the far bar (actual 0.824 vs 1.073, −0.250; margin 0.100)
      expect(cs.leaguePps! - cs.pps!).toBeGreaterThanOrEqual(FAR_PPS)
    },
  },
]

// The line-sentence's free-throw claims (ADR-0055/0056): every assertion
// holds on BOTH technical cuts. Ratios of season totals, not conversion
// estimates, so the † discipline does not bind them.
const freethrowClaims: FreethrowClaim[] = [
  {
    name: 'line 1: draws fouls a bit more often than average, on both cuts',
    assert: (f) => {
      const rate = f.seasonLine.ftaRate
      expect(rate.value).not.toBeNull()
      expect(rate.withoutTechnicals).not.toBeNull()
      // "a bit": past the FTA-rate floor and short of the far bar, two-sided
      // (actual 0.306 / 0.303 vs 0.273, gaps 0.033 / 0.030; margin 0.010 to
      // the floor without technicals, the thinnest claim here).
      for (const cut of [rate.value!, rate.withoutTechnicals!]) {
        expect(cut - rate.league).toBeGreaterThanOrEqual(FTA_RATE_FLOOR)
        expect(cut - rate.league).toBeLessThan(FAR_FTA_RATE)
      }
    },
  },
  {
    name: 'line 2: about a fifth of his scoring arrives as free throws, on both cuts',
    assert: (f) => {
      const share = f.seasonLine.ftPointsShare
      expect(share.value).not.toBeNull()
      expect(share.withoutTechnicals).not.toBeNull()
      for (const cut of [share.value!, share.withoutTechnicals!]) {
        expect(cut).toBeGreaterThanOrEqual(ABOUT_A_FIFTH_FLOOR)
        expect(cut).toBeLessThanOrEqual(ABOUT_A_FIFTH_CEILING)
      }
    },
  },
]

// Assist vocabulary needs its own claim kind over the shot-context payload,
// and growth vocabulary has no prior argued season to measure from: this
// is his first argument, so the tripwire below holds both at zero.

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
  'verdict guard: Darryn Peterson 2026-27 (ADR-0017/0029)',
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
