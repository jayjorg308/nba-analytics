// The committed verdict guard (ADR-0017) for Ace Bailey's 2026-27 season
// argument, colocated with the hero copy it keeps honest (ADR-0022/0060/
// 0063). A LIVING season (ADR-0059): the season loop's full gate runs this
// file before every daily publish, so a claim the data walks away from
// halts the publish until the copy and this mapping are rewritten
// together. Never loosen an assertion to let a publish through.
//
// The first growth-sentence (ADR-0061, 2026-11-23): its claims consume
// both seasons' deployed shot payloads through the growth aggregation and
// assert the movement itself.
//
// Authored at the flip from hero:report through 2026-11-22 (18 games, 213
// attempts). Rewritten 2026-12-02, the first halt-and-rewrite morning
// (ADR-0059): through 2026-12-01 (22 games, 266 attempts) his overall
// making read +0.002, inside the neutral band, and the flip's "converts a
// bit below what that diet should yield" (past neutral, short of material)
// went red. Rewritten again 2026-12-09, after the 12-08 and 12-09 runs
// halted: through 2026-12-06 (24 games, 295 attempts) his selection read
// −0.021, just past the neutral edge it had sat inside since 11-20, and
// "nets out to an essentially league-average shot diet" went red. The diet
// clause is now a ceiling that holds on both sides of that edge (claim 2).
// Actuals and margins below are as of the 12-06 frontier, and every claim
// also holds on the 23-game payload deployed through 2026-12-03 (the
// "deployed" actuals in parentheses where they differ); the thin ones are
// named, since they are the claims most likely to move first.
//
// Current verdict (voice per docs/voice/VOICE.md, ADR-0070), claim by claim:
//   "Mostly, yes"                                            -> the answer,
//    unguarded, rides on claim 2 (the house answer for a diet that costs a
//    little, Reaves and Mitchell 2025-26; understating inside the band)
//   "trades some rim looks for corner threes"                -> claim 1
//   "that tradeoff costs him at most a little value"         -> claim 2
//   "The mid-range habit that defined last season is mostly
//    gone"                                                   -> growth 1
//   "Inside ten feet he finishes well above average"         -> why 1 (creation)
//   "The problem now is beyond the arc"                      -> claim 3
//   "where he falls short of expectation"                    -> claim 4
//   "His pull-ups convert above average"                     -> why 2 (creation)
//   "the catch-and-shoot looks that carry most of his threes
//    land far below"                                         -> why 3 (creation)
//   "gets there far less often than the league does"         -> line 1 (free throw)
//   "the cheapest points available make up less than a tenth
//    of his scoring"                                         -> line 2 + pricing
//   ("The creation numbers flip the usual script" frames why 2 + 3; "the
//    free throw line compounds the problem" frames line 1 + 2 against
//    claim 3's problem.)

import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { makingDeltaBin } from '../chart/makingScale'
import type { ShotMetrics } from '../domain/aggregate'
import { aggregateShotMetrics } from '../domain/aggregate'
import { aggregateCreationMetrics } from '../domain/aggregateCreation'
import { aggregateFreethrowMetrics } from '../domain/aggregateFreethrow'
import { aggregateGrowthMetrics } from '../domain/aggregateGrowth'
import { ZONE_POINT_VALUE } from '../domain/constants'
import { parseCreationPayload } from '../domain/creationPayload'
import { parseFreethrowPayload } from '../domain/freethrowPayload'
import { parseDerivedPayload } from '../domain/payload'
import { aceBailey as hero } from './ace-bailey'
import { authoringProblems } from './authoring'
import { seasonArgumentOf } from './types'
import type { CreationClaim, FreethrowClaim, GrowthClaim } from './verdictLexicon'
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
  STRONG_PPS,
} from './verdictLadder'

// The guarded season argument, selected explicitly (ADR-0060/0061): a flip
// moving the canonical pointer must never silently repoint these claims at
// a different season's data.
const seasonConfig = seasonArgumentOf(hero, '2026-27')
// The prior argued season the growth claims measure from: the hero's
// season argument immediately before this one (ADR-0061), read from the
// registry rather than restated.
const priorSeason = hero.seasons[hero.seasons.indexOf(seasonConfig) - 1]!.season

const deployedPath = (season: string, suffix = '') =>
  path.resolve(process.cwd(), 'public', 'data', hero.slug, `${season}${suffix}.json`)
const payloadPath = deployedPath(seasonConfig.season)
const creationPath = deployedPath(seasonConfig.season, '.creation')
const freethrowPath = deployedPath(seasonConfig.season, '.freethrow')
const priorPayloadPath = deployedPath(priorSeason)

// Verdict semantics, priced from the house ladder (ADR-0068):
// "costs him at most a little value": selection short of the material bar
// (the ladder's "a little", read as a ceiling) and never past neutral on
// the gain side, so "costs" names no gain (actual −0.021, deployed −0.018;
// margin 0.029 to material, 0.041 to the gain side). Selection sat at
// −0.020 to −0.038 for most of November, read −0.014 to −0.019 from 11-20
// through 12-03, and crossed back to −0.021 on 12-06. It straddles the
// neutral edge, so neither "essentially league average" (inside the band)
// nor a bare "a little" (past it, the Reaves and Mitchell 2025-26 pricing)
// can hold it for long. Inside the band the ceiling understates, which the
// ladder allows.
// "well above average" (inside ten feet): the ladder's strong bar (actual
// +0.170, deployed +0.194; margin 0.070, down from 0.135 at 12-01).
// "The problem now is beyond the arc": the threes' shortfall costs him
// value at the verdict grain, past the neutral band (actual −0.081,
// deployed −0.092; margin 0.061), and the problem lives there alone: no
// two-point zone reads cold on the court's making scale (actual rim +1.1,
// paint +19.5, mid-range +7.0 pp; deployed rim +2.6. The rim is the thin
// one now, neutral on 63 FGA and a 0-for-4 night from cold-1).
// "falls short of expectation": the combined threes read cold past the
// small-sample bar (actual −5.9 pp on 136 attempts, cold-1; margin 3.4 pp
// to the neutral bin, deployed −6.5 pp).
// "above average" (pull-ups): a bare comparative prices at material
// (actual +0.204 on 78 attempts, deployed +0.174; margin 0.154).
// "far below" (catch-and-shoot): the far bar (actual −0.267, deployed
// −0.279; margin 0.117).
// "far less often than the league does": the ladder's FTA-rate far bar, on
// BOTH technical cuts (ADR-0055; actual 0.115 vs 0.273, a 0.158 gap,
// deployed 0.155; margin 0.058). The flip's "well under half the league
// rate" priced the same rate at half the league's, and at 0.43x and rising
// it was both a stretch in plain English and three busy nights from red.
// "less than a tenth of his scoring": FT points share below one tenth on
// both cuts, one-sided by construction (actual 0.079, deployed 0.082;
// margin 0.021). The flip's "barely factor into his scoring" priced it at
// half the league share (0.48x on 12-01, rising from 0.21x in early
// November), which one three-make night at the line would have broken.
const TENTH = 0.1
// "most of his threes": a strict majority (actual 106 of 136, 78%).
const MOST_SHARE = 0.5
// "mostly gone": last season's mid-range lean has shrunk by more than half
// (actual +12.1 to +2.7 share points, 78% of it gone; margin 3.4 points,
// deployed +2.5).
const MOSTLY_GONE = 0.5

// The verdict's directional shot claims (ADR-0017): asserted against the
// shot metrics. Shot claims need no lexicon licensing (two-axis vocabulary
// is always legal), so the type is local.
interface ShotClaim {
  name: string
  assert: (m: ShotMetrics) => void
}

const CORNERS: readonly string[] = ['Left Corner 3', 'Right Corner 3']

const shotClaims: ShotClaim[] = [
  {
    name: 'claim 1: rim looks below the league share, corner threes above, the diet’s two largest leans',
    assert: (m) => {
      for (const z of m.zones) expect(z.attemptShare, z.zone).not.toBeNull()
      const gap = (z: (typeof m.zones)[number]) => z.attemptShare! - z.leagueAttemptShare
      const ra = m.zones.find((z) => z.zone === 'Restricted Area')!
      const cornerGap = m.zones
        .filter((z) => CORNERS.includes(z.zone))
        .reduce((sum, z) => sum + gap(z), 0)
      // "trades some rim looks": below the league share at the rim (actual
      // −6.6 points)...
      expect(gap(ra)).toBeLessThan(0)
      // ..."for corner threes": above it in the two corners combined
      // (actual +7.3 points; left 1.86x, right 1.36x)...
      expect(cornerGap).toBeGreaterThan(0)
      // ...and those are the tradeoff that matters: no other zone leans
      // further either way (next largest: Above the Break −4.1, Mid-Range
      // +2.7).
      for (const z of m.zones.filter((r) => r !== ra && !CORNERS.includes(r.zone))) {
        expect(gap(ra), z.zone).toBeLessThan(gap(z))
        expect(cornerGap, z.zone).toBeGreaterThan(gap(z))
      }
    },
  },
  {
    name: 'claim 2: the tradeoff costs him at most a little value (selection short of material, no gain past neutral)',
    assert: (m) => {
      expect(m.selection.selectionDelta).not.toBeNull()
      // "at most a little": the cost stays short of the material bar, where
      // a bare "below" would begin...
      expect(m.selection.selectionDelta!).toBeGreaterThan(-MATERIAL_PPS)
      // ...and "costs" never covers a diet that reads past neutral above
      // league, which would be a gain.
      expect(m.selection.selectionDelta!).toBeLessThanOrEqual(NEUTRAL_BAND_PPS)
    },
  },
  {
    name: 'claim 3: the problem now is beyond the arc (the threes cost value past neutral, no two-point zone cold)',
    assert: (m) => {
      // "The problem": the threes' making shortfall, weighted by their
      // share of the diet, costs him value past the neutral band, the price
      // the flip's "The problem now is his shot making" carried (actual
      // −0.081)...
      expect(m.threes.attemptShare).not.toBeNull()
      expect(m.threes.pps).not.toBeNull()
      expect(m.threes.attemptShare! * (m.threes.pps! - m.threes.leaguePps)).toBeLessThanOrEqual(
        -NEUTRAL_BAND_PPS,
      )
      // ..."is beyond the arc": and nowhere inside it. No two-point zone
      // reads below league on the making scale the court shows the reader
      // (actual: rim +1.1 neutral, paint +19.5, mid-range +7.0, none cold),
      // the Cody Williams 2025-26 claim's semantics.
      for (const z of m.zones.filter((r) => ZONE_POINT_VALUE[r.zone] === 2)) {
        expect(makingDeltaBin(z.makingDelta), z.zone).toBeGreaterThanOrEqual(0)
      }
    },
  },
  {
    name: 'claim 4: beyond the arc he falls short of expectation (combined threes cold, sample-safe)',
    assert: (m) => {
      // The combined threes read cold at a grain past the small-sample bar
      // (actual −5.9 pp on 136 attempts, cold-1).
      expect(makingDeltaBin(m.threes.makingDelta)).toBeLessThan(0)
      expect(m.threes.smallSampleMaking).toBe(false)
    },
  },
]

// The creation-kind claims (ADR-0029): declaring these licenses the
// verdict's creation vocabulary ('pull-ups', 'catch-and-shoot').
const creationClaims: CreationClaim[] = [
  {
    name: 'why 1: inside ten feet well above league value, sample-safe',
    assert: (c) => {
      const inside = c.general.inside
      expect(inside.pps).not.toBeNull()
      expect(inside.smallSamplePps).toBe(false)
      expect(inside.pps! - inside.leaguePps!).toBeGreaterThanOrEqual(STRONG_PPS)
    },
  },
  {
    name: 'why 2: pull-ups convert above league value, sample-safe',
    assert: (c) => {
      const pu = c.general.jumperContexts.find((r) => r.context === 'Pull Ups')!
      expect(pu.pps).not.toBeNull()
      expect(pu.smallSamplePps).toBe(false)
      expect(pu.pps! - pu.leaguePps!).toBeGreaterThanOrEqual(MATERIAL_PPS)
    },
  },
  {
    name: 'why 3: catch-and-shoot carries most of his threes and lands far below league value, sample-safe',
    assert: (c) => {
      const cs = c.general.jumperContexts.find((r) => r.context === 'Catch and Shoot')!
      expect(cs.pps).not.toBeNull()
      expect(cs.smallSamplePps).toBe(false)
      expect(cs.leaguePps! - cs.pps!).toBeGreaterThanOrEqual(FAR_PPS)
      expect(c.general.catchAndShootThrees.share).not.toBeNull()
      expect(c.general.catchAndShootThrees.share!).toBeGreaterThan(MOST_SHARE)
    },
  },
]

// The line-sentence's free-throw claims (ADR-0055/0056): every assertion
// holds on BOTH technical cuts. Ratios of season totals, not conversion
// estimates, so the † discipline does not bind them.
const freethrowClaims: FreethrowClaim[] = [
  {
    name: 'line 1: gets there far less often than the league does, on both cuts',
    assert: (f) => {
      const rate = f.seasonLine.ftaRate
      expect(rate.value).not.toBeNull()
      expect(rate.withoutTechnicals).not.toBeNull()
      expect(rate.league - rate.value!).toBeGreaterThanOrEqual(FAR_FTA_RATE)
      expect(rate.league - rate.withoutTechnicals!).toBeGreaterThanOrEqual(FAR_FTA_RATE)
    },
  },
  {
    name: 'line 2: free throws make up less than a tenth of his scoring, on both cuts',
    assert: (f) => {
      const share = f.seasonLine.ftPointsShare
      expect(share.value).not.toBeNull()
      expect(share.withoutTechnicals).not.toBeNull()
      expect(share.value!).toBeLessThan(TENTH)
      expect(share.withoutTechnicals!).toBeLessThan(TENTH)
    },
  },
]

// The growth-sentence's claims (ADR-0061): movement in the vs-league
// residuals, each season against its own league, asserted as the movement
// itself (never two static anchors a reader must subtract, ADR-0023).
const growthClaims: GrowthClaim[] = [
  {
    name: 'growth 1: the mid-range lean that defined last season has shrunk by more than half',
    assert: (g) => {
      const mid = g.zones.find((z) => z.zone === 'Mid-Range')!
      expect(mid.prior.dietGap).not.toBeNull()
      expect(mid.current.dietGap).not.toBeNull()
      // "the mid-range habit that defined last season": the prior season's
      // largest lean toward any zone, past the far diet-lean bar (actual
      // +12.1 share points; the 2025-26 verdict led with it). Frozen data.
      expect(mid.prior.dietGap!).toBeGreaterThanOrEqual(FAR_DIET_LEAN_PP)
      for (const z of g.zones) {
        expect(mid.prior.dietGap!, z.zone).toBeGreaterThanOrEqual(z.prior.dietGap!)
      }
      // "is mostly gone": the movement takes away more than half of it.
      expect(mid.prior.dietGap! - mid.current.dietGap!).toBeGreaterThanOrEqual(
        mid.prior.dietGap! * MOSTLY_GONE,
      )
    },
  },
]

// Loaded only when every payload is deployed; the suite below skips
// otherwise. (A skipped describe still executes its factory at collection,
// so the loads cannot live at describe scope.)
function loadMetrics() {
  const payload = parseDerivedPayload(JSON.parse(readFileSync(payloadPath, 'utf-8')))
  const prior = parseDerivedPayload(JSON.parse(readFileSync(priorPayloadPath, 'utf-8')))
  const shot = aggregateShotMetrics(payload.shots, payload.zoneBaseline)
  return {
    shot,
    creation: aggregateCreationMetrics(
      parseCreationPayload(JSON.parse(readFileSync(creationPath, 'utf-8'))),
    ),
    freethrow: aggregateFreethrowMetrics(
      parseFreethrowPayload(JSON.parse(readFileSync(freethrowPath, 'utf-8'))),
    ),
    growth: aggregateGrowthMetrics(
      {
        season: priorSeason,
        player: prior._meta.player,
        metrics: aggregateShotMetrics(prior.shots, prior.zoneBaseline),
      },
      { season: seasonConfig.season, player: payload._meta.player, metrics: shot },
    ),
  }
}
const deployed = [payloadPath, creationPath, freethrowPath, priorPayloadPath].every((p) =>
  existsSync(p),
)
const metrics = deployed ? loadMetrics() : null

describe.skipIf(metrics === null)('verdict guard: Ace Bailey 2026-27 (ADR-0017/0029/0061)', () => {
  for (const claim of shotClaims) {
    it(claim.name, () => claim.assert(metrics!.shot))
  }

  for (const claim of creationClaims) {
    it(claim.name, () => claim.assert(metrics!.creation))
  }

  for (const claim of freethrowClaims) {
    it(claim.name, () => claim.assert(metrics!.freethrow))
  }

  for (const claim of growthClaims) {
    it(claim.name, () => claim.assert(metrics!.growth))
  }

  it('line pricing: a league two-shot trip outprices every zone on the floor', () => {
    // "the cheapest points available" is the buyer's phrasing of the
    // line-vs-floor pricing (ADR-0055/0056), each side from its own
    // aggregation (ADR-0011).
    const leagueTwoShotTrip = 2 * metrics!.freethrow.seasonLine.conversion.league
    for (const z of metrics!.shot.zones) {
      expect(leagueTwoShotTrip, z.zone).toBeGreaterThan(z.leaguePps)
    }
  })

  it('vocabulary is claim-backed; unshipped vocabulary absent (ADR-0029/0061)', () => {
    expect(unshippedTermsIn(seasonConfig.verdict)).toEqual([])
    expect(unbackedCreationTerms(seasonConfig.verdict, creationClaims.length)).toEqual([])
    expect(unbackedFreethrowTerms(seasonConfig.verdict, freethrowClaims.length)).toEqual([])
    expect(unbackedGrowthTerms(seasonConfig.verdict, growthClaims.length)).toEqual([])
    expect(unbackedAssistTerms(seasonConfig.verdict, 0)).toEqual([])
    expect(invalidAssistInterpretationsIn(seasonConfig.verdict)).toEqual([])
  })
})

// The authoring tripwire (ADR-0063): deliberately OUTSIDE the payload
// skipIf — no data needed, so it holds on clean clones and CI alike.
describe('authoring completeness (ADR-0063)', () => {
  it('no scaffold sentinel remains and referenced banner assets exist', () => {
    expect(authoringProblems(hero, seasonConfig)).toEqual([])
  })
})
