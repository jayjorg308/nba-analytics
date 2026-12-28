// Generate a game's Instagram feed slides (1080x1350, 4:5): slide one is the
// game's photograph with the team's night (the share card's score and two
// answers), slide two one player's shots on the game card's court with his
// night's two answers (ADR-0096), optionally with one shot ringed and
// labeled, and an optional slide on the report card's quadrant: every game of
// the season so far, this one lit. Every number comes from the committed
// payloads, decided the way the pages decide it: slide one from gameCardSpec
// (src/teams/shareCards.ts), slide two from buildPlayersNight the way
// PlayersNightPage renders a night, the quadrant from buildReportCard, and
// an optional shot diet slide from aggregateShotMetrics over the game's rows.
// scripts/generate_feed_cards.py (PIL) draws them, as JSON on stdin.
//
// Usage:
//   npm run cards:feed -- <game-slug>
//   npm run cards:feed -- <game-slug> --player <player-slug>
//   npm run cards:feed -- <game-slug> --player <player-slug> --highlight "Q4 0:01" --label "the game-winner"
//   npm run cards:feed -- <game-slug> --player <player-slug> --answers values
//   npm run cards:feed -- <game-slug> --quadrant [--title <text>] [--note <text>]
//   npm run cards:feed -- <game-slug> [--player <player-slug>] [--quadrant] --with <earlier-game-slug>
//
// --quadrant draws the quadrant slide with the two answers beneath it and,
// from SEASON_RANK_MIN_GAMES games, each one's season rank. --title is its
// headline (the score by default) and --note the line under it; both are the
// poster's own words, so nothing checks them but one case: a title that is
// one of the quadrant's corner labels has to be the corner this game is in.
//
// --with pairs a second, earlier game of the same season (a back-to-back in
// one post) on the slides that can carry two. On the quadrant both dots are
// labeled, both corners lit, each question carries a row per game, and the
// default title is the two scores. The season ranks stay off it: each game's
// rank was counted among the games played by its own night, so the two do not
// compare. On --player's slide the shots of both games share the court, a
// color per game, under the two box lines summed. Its answers are the two
// games pooled: each game's anchors at its own pre-game ruler (ADR-0089),
// weighted by his attempts, so they are the sums divided (ADR-0004), never an
// average of the two nights. Slide one and --diet stay this game's.
//
//   npm run cards:feed -- <game-slug> --diet
//
// --diet draws the team's shots on a court shaded by what a shot from each
// zone is worth at the ruler's league rates, over each zone's share of the
// team's shots beside the league's. Its words are all computed.
//
// --highlight names one of his shots as his night's receipt shows it (the
// period and the clock, "Q4 0:01") or by its NBA event id; an unmatched
// one lists his shots.
//
// --answers picks how his slide draws its two answers. verdict (the
// default) is the night page's: the two gaps and their answer words.
// values draws the values in their place: what his shots were worth per
// shot at the ruler's league rates, beside the league's average shot, and
// the points per shot he scored. combined draws the same two values with
// each one's gap beside it, the first against the league's average shot,
// the second against the league's number on the same shots. Both keep the
// three anchors the gaps subtract (ADR-0023), so the slide still shows the
// comparison, without the verdict words.
//
// Output: social-exports/games/<game-slug>.feed.png and, with --player,
// <game-slug>.<family-name>-chart.feed.png (-values.feed.png or
// -combined.feed.png with --answers), and with --quadrant,
// <game-slug>.quadrant.feed.png, and with --diet, <game-slug>.diet.feed.png;
// a paired slide's name opens <game-slug>.with-<earlier-game-slug>.
// — GITIGNORED. Export artifacts a
// person posts by hand, like cards:vertical and cards:panels: nothing on the
// site references them and no build step requires them.

import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { aggregateShotMetrics } from '../src/domain/aggregate'
import { ZONE_POINT_VALUE } from '../src/domain/constants'
import type { EvalZone } from '../src/domain/constants'
import { parseGamePayload } from '../src/domain/gamePayload'
import type { GamePayload, GameShot } from '../src/domain/gamePayload'
import { playerSlug } from '../src/domain/playerSeason'
import { buildPlayersNight } from '../src/domain/playersNight'
import type { PlayersNight } from '../src/domain/playersNight'
import { buildReportCard } from '../src/domain/reportCard'
import type { GameDot } from '../src/domain/reportCard'
import { parseTeamSeasonIndex } from '../src/domain/teamSeasonIndex'
import { parseTeamShotPayload } from '../src/domain/teamShotPayload'
import {
  displayGapUnits,
  formatClock,
  formatMatchup,
  formatMonthDay,
  formatPeriod,
  formatPps2,
  formatSignedGap,
} from '../src/format'
import { SCAFFOLD_SENTINEL } from '../src/heroes/authoring'
import { CORNER_LABELS, makingAnswer, makingRankLine, QUESTIONS, selectionAnswer, selectionRankLine } from '../src/teams/computedCopy'
import { REPORT_COPY } from '../src/teams/copy'
import { gamePhotoOf } from '../src/teams/gamePhotos'
import { publishedSeasons, TEAMS_ROOT } from '../src/teams/published'
import { TEAMS } from '../src/teams/registry'
import type { TeamConfig } from '../src/teams/registry'
import { gameCardSpec } from '../src/teams/shareCards'

const OUT_DIR = 'social-exports/games'

// THE SLIDES' MAKING QUESTION. The slides ask "Did they go in?" where the
// site asks QUESTIONS.making, "Did they fall?": the new wording was chosen
// for the feed slides only (2026-12-12), and whether the site adopts it is
// undecided. The override keys on the site's current wording, so it drops
// out on its own the day the site changes its question; then delete this.
const SITE_MAKING_QUESTION = 'Did they fall?'
const FEED_MAKING_QUESTION = 'Did they go in?'
const FEED_QUESTIONS = {
  selection: QUESTIONS.selection,
  making: QUESTIONS.making === SITE_MAKING_QUESTION ? FEED_MAKING_QUESTION : QUESTIONS.making,
}

const usage =
  'usage: npm run cards:feed -- <game-slug> [--player <player-slug> [--highlight <"Q4 0:01" | event id> --label <text>] [--answers verdict|values|combined]] [--quadrant [--title <text>] [--note <text>]] [--with <earlier-game-slug>] [--diet]'

function fail(message: string): never {
  console.error(message)
  process.exit(1)
}

const argv = process.argv.slice(2)
const flags = new Map<string, string>()
const positional: string[] = []
for (let i = 0; i < argv.length; i++) {
  const a = argv[i]
  if (a.startsWith('--')) {
    const name = a.slice(2)
    if (name === 'quadrant' || name === 'diet') {
      flags.set(name, '')
      continue
    }
    if (!['player', 'highlight', 'label', 'answers', 'title', 'note', 'with'].includes(name)) fail(`unknown flag ${a}\n${usage}`)
    const value = argv[++i]
    if (value === undefined || value.startsWith('--')) fail(`${a} needs a value\n${usage}`)
    flags.set(name, value)
  } else {
    positional.push(a)
  }
}
const [gameSlugArg] = positional
if (gameSlugArg === undefined || positional.length > 1) fail(usage)
const playerArg = flags.get('player')
const highlightArg = flags.get('highlight')
const labelArg = flags.get('label')
if ((highlightArg === undefined) !== (labelArg === undefined)) fail(`--highlight and --label go together\n${usage}`)
if (highlightArg !== undefined && playerArg === undefined) fail(`--highlight needs --player\n${usage}`)
const ANSWER_STYLES = ['verdict', 'values', 'combined'] as const
type AnswerStyle = (typeof ANSWER_STYLES)[number]
const answersArg = flags.get('answers') ?? 'verdict'
if (!(ANSWER_STYLES as readonly string[]).includes(answersArg)) fail(`unknown --answers ${answersArg}\n${usage}`)
const answerStyle = answersArg as AnswerStyle
if (flags.has('answers') && playerArg === undefined) fail(`--answers needs --player\n${usage}`)
const quadrantArg = flags.has('quadrant')
const dietArg = flags.has('diet')
if ((flags.has('title') || flags.has('note')) && !quadrantArg) fail(`--title and --note need --quadrant\n${usage}`)
const withArg = flags.get('with')
if (withArg !== undefined && !quadrantArg && playerArg === undefined) fail(`--with needs --quadrant or --player\n${usage}`)
if (withArg !== undefined && highlightArg !== undefined) fail(`--highlight names a shot of one game, so it does not go with --with\n${usage}`)

const readJson = (p: string) => JSON.parse(readFileSync(p, 'utf-8')) as unknown

function priorSeasonOf(season: string): string {
  const start = Number(season.slice(0, 4)) - 1
  return `${start}-${String(start + 1).slice(-2)}`
}

// The game, found in whichever published team season lists its slug.
interface Found {
  team: TeamConfig
  season: string
  root: string
  game: GamePayload
}
function findGame(slug: string): Found {
  for (const team of TEAMS) {
    const root = path.join(TEAMS_ROOT, team.tricode.toLowerCase())
    for (const season of publishedSeasons(team)) {
      const index = parseTeamSeasonIndex(readJson(path.join(root, season, 'index.json')))
      const row = index.games.find((g) => g.slug === slug)
      if (row === undefined) continue
      const game = parseGamePayload(readJson(path.join(root, season, 'games', `${row.gameId}.json`)))
      return { team, season, root, game }
    }
  }
  return fail(`no published game matches ${slug}`)
}

const { team, season, root, game } = findGame(gameSlugArg)
const card = gameCardSpec(team, game, gameSlugArg)
const answersOf = (answers: { number: string; words: string }[]) =>
  [FEED_QUESTIONS.selection, FEED_QUESTIONS.making].map((question, i) => ({
    question,
    number: answers[i].number,
    words: answers[i].words,
  }))

// --with's game: an earlier one of the same published season.
const seasonGames = parseTeamSeasonIndex(readJson(path.join(root, season, 'index.json'))).games
const seasonRow = seasonGames.findIndex((g) => g.slug === gameSlugArg)
const earlier = withArg === undefined ? undefined : seasonGames.slice(0, seasonRow).find((g) => g.slug === withArg)
if (withArg !== undefined && earlier === undefined) {
  fail(`${withArg} is not an earlier ${team.name} game of ${season} than ${gameSlugArg}; name the later game first`)
}
const earlierGame = earlier === undefined ? undefined : findGame(earlier.slug).game
const matchup = (g: { opponent: string; home: boolean }) => formatMatchup(g.opponent, g.home)
// The games a slide that can carry two draws, in the order they were played.
const paired = earlier === undefined ? [seasonGames[seasonRow]] : [earlier, seasonGames[seasonRow]]
const pairedOut = `${OUT_DIR}/${gameSlugArg}${earlier === undefined ? '' : `.with-${earlier.slug}`}`
// A pair names both games, yearless: they share one stated season.
const pairedKicker =
  earlier === undefined
    ? card.kicker
    : [team.name, ...paired.map((g) => `${formatMonthDay(g.gameDate)} ${matchup(g)}`)].join(' · ')

const specs: object[] = []

// Slide one needs the game's photograph, authored (ADR-0094). Without one
// the slide is skipped, and a chart slide can still be drawn.
const photo = gamePhotoOf(gameSlugArg)
if (photo === undefined) {
  console.log(`${gameSlugArg}: no photograph on file (npm run game:photo adds one), slide one skipped`)
} else if (Object.values(photo).some((v) => v.includes(SCAFFOLD_SENTINEL))) {
  fail(`author the photograph entry for ${gameSlugArg} in src/teams/gamePhotos.ts first`)
} else {
  specs.push({
    kind: 'game',
    slug: gameSlugArg,
    out: `${OUT_DIR}/${gameSlugArg}.feed.png`,
    kicker: card.kicker,
    score: card.score,
    answers: answersOf(card.answers),
    // The share card's photograph: the wide focal point and the credit.
    photo: card.photo,
  })
}

if (playerArg !== undefined) {
  // His night as the page builds it: the season's index and payload, and
  // the prior season's when the registry lists it (PlayersNightPage).
  const index = parseTeamSeasonIndex(readJson(path.join(root, season, 'index.json')))
  const payload = parseTeamShotPayload(readJson(path.join(root, `${season}.json`)))
  const priorSeason = priorSeasonOf(season)
  const prior =
    team.seasons.includes(season) && team.seasons.includes(priorSeason)
      ? {
          index: parseTeamSeasonIndex(readJson(path.join(root, priorSeason, 'index.json'))),
          payload: parseTeamShotPayload(readJson(path.join(root, `${priorSeason}.json`))),
        }
      : undefined
  const nightOf = (g: GamePayload, slug: string) => {
    const night = buildPlayersNight(playerArg, g, index, payload, prior)
    if (night === null) {
      const names = g.sides[0].players.map((p) => playerSlug(p.name)).join(', ')
      return fail(`${playerArg} has no box line for ${team.name} in ${slug}: ${names}`)
    }
    const m = night.metrics
    if (m === null || night.evalAttempts === 0) return fail(`${night.player.name} has no priced shot in ${slug}: no answers to draw`)
    const anchors = {
      worth: m.selection.playerDietExpectedPps!,
      league: m.selection.leagueDietExpectedPps!,
      scored: m.making.actualPps!,
    }
    return { night, anchors }
  }
  const tonight = nightOf(game, gameSlugArg)
  const { night } = tonight
  const nights = earlierGame === undefined ? [tonight] : [nightOf(earlierGame, earlier!.slug), tonight]
  const total = (f: (n: PlayersNight) => number) => nights.reduce((a, n) => a + f(n.night), 0)
  // Both games' points over both games' attempts; one game's are its own.
  const pooled = (key: keyof typeof tonight.anchors) =>
    nights.length === 1
      ? tonight.anchors[key]
      : nights.reduce((a, n) => a + n.night.evalAttempts * n.anchors[key], 0) / total((n) => n.evalAttempts)
  const his = { worth: pooled('worth'), league: pooled('league'), scored: pooled('scored') }
  // The displayed gaps license the words (ADR-0023): displayedGaps's
  // arithmetic (src/app/reportCardDisplay.ts, which is not node-safe), as
  // gameCardSpec repeats it.
  const gaps = {
    selection: displayGapUnits(his.worth, his.league, 2)! / 100,
    making: displayGapUnits(his.scored, his.worth, 2)! / 100,
  }
  const l = (key: 'points' | 'fgm' | 'fga' | 'tpm' | 'tpa' | 'ftm' | 'fta' | 'reb' | 'ast') => total((n) => n.line[key])
  // The family name keeps the file beside slide one readable
  // (2026-12-12-den.sensabaugh-chart.feed.png).
  const family = playerSlug(night.player.name.split(/\s+/).slice(1).join(' ')) || night.player.slug
  // The three anchors the two gaps subtract, at the site's own two-decimal
  // rounding (formatPps2, the rounding displayGapUnits counts in), so a
  // reader who subtracts them gets the gaps the verdict slide shows. The
  // league's average shot stays on the slide: without it the first number
  // has nothing to be read against (ADR-0002).
  const worth = formatPps2(his.worth)
  const valueAnswers = [
    {
      question: 'His shots were worth',
      number: worth,
      words: `points per shot, league average ${formatPps2(his.league)}`,
    },
    { question: 'He scored', number: formatPps2(his.scored), words: 'points per shot' },
  ]
  // combined: each value with its gap, the gap's reference named beneath.
  // The second's reference is the first's value: what league shooting
  // scores on the shots he took (the glossary's "on the same shots").
  const combinedAnswers = [
    {
      ...valueAnswers[0],
      gap: formatSignedGap(his.worth, his.league, 2),
    },
    {
      ...valueAnswers[1],
      gap: formatSignedGap(his.scored, his.worth, 2),
      words: `points per shot, league ${worth} on the same shots`,
    },
  ]
  const verdictAnswers = answersOf([
    {
      number: formatSignedGap(his.worth, his.league, 2),
      words: selectionAnswer(gaps.selection),
    },
    {
      number: formatSignedGap(his.scored, his.worth, 2),
      words: makingAnswer(gaps.making),
    },
  ])
  const answers = { verdict: verdictAnswers, values: valueAnswers, combined: combinedAnswers }[answerStyle]
  specs.push({
    kind: 'chart',
    slug: `${gameSlugArg}/${night.player.slug}`,
    out: `${pairedOut}.${family}-${answerStyle === 'verdict' ? 'chart' : answerStyle}.feed.png`,
    kicker: pairedKicker,
    name: night.player.name,
    // The night page's line, less the score (slide one's) and the minutes.
    line: `${l('points')} pts · ${l('fgm')}–${l('fga')} FG · ${l('tpm')}–${l('tpa')} 3P · ${l('ftm')}–${l('fta')} FT · ${l('reb')} reb · ${l('ast')} ast`,
    answers,
    shots: nights.flatMap((n, i) =>
      n.night.shots.map((s) => ({ x: s.locX, y: s.locY, made: s.made, ...(nights.length > 1 && { game: i }) })),
    ),
    ...(nights.length > 1 && { games: paired.map(matchup) }),
    ...(highlightArg !== undefined && {
      highlight: { ...shotXY(highlightedShot(night, highlightArg)), label: labelArg },
    }),
  })
}

if (quadrantArg) {
  const report = buildReportCard(
    game,
    parseTeamSeasonIndex(readJson(path.join(root, season, 'index.json'))),
    parseTeamShotPayload(readJson(path.join(root, `${season}.json`))),
  )
  // The dots plot the raw deltas, as GameQuadrant does, and a corner is the
  // one its dot is drawn in. --with's game is one of the dots already drawn.
  const lit = report.dots.filter((d) => paired.some((g) => g.gameId === d.gameId))
  const point = (d: GameDot) => ({
    x: d.metrics.selection.selectionDelta!,
    y: d.metrics.making.makingPpsDelta!,
    tonight: lit.some((g) => g.gameId === d.gameId),
    ...(earlier !== undefined && lit.some((g) => g.gameId === d.gameId) && { label: matchup(d) }),
  })
  const cornerOf = (d: GameDot) => {
    const at = point(d)
    return `${at.x >= 0 ? 'up' : 'down'}-${at.y >= 0 ? 'up' : 'down'}` as const
  }
  const earlierCard = earlierGame === undefined ? undefined : gameCardSpec(team, earlierGame, earlier!.slug)
  const title = flags.get('title') ?? (earlierCard === undefined ? card.score : `${earlierCard.score}, ${card.score}`)
  const named = Object.values(CORNER_LABELS).find((l) => l.toLowerCase() === title.trim().toLowerCase().replace(/'/g, '’'))
  for (const g of lit) {
    const label = CORNER_LABELS[cornerOf(g)]
    if (named !== undefined && named !== label) fail(`${g.slug} is in the corner "${label}", not "${named}"`)
  }
  const { ranks } = report
  // The slide has no glossary beside it and the font has no arrows: the
  // axis words are the page's, less the unit and the arrow, which the
  // composer draws.
  const axis = (label: string) => label.replace(/[↑→]|\(PPS\)/g, '').trim()
  specs.push({
    kind: 'quadrant',
    slug: `${gameSlugArg}/quadrant`,
    out: `${pairedOut}.quadrant.feed.png`,
    kicker: pairedKicker,
    title,
    note: flags.get('note'),
    // A pair's rows, the earlier game first, each its own card's answer.
    ...(earlierCard !== undefined && {
      pair: answersOf(card.answers).map(({ question }, i) => ({
        question,
        rows: [earlierCard, card].map((c, j) => ({
          game: matchup(paired[j]),
          number: c.answers[i].number,
          words: c.answers[i].words,
        })),
      })),
    }),
    answers: answersOf(card.answers).map((a, i) => ({
      ...a,
      ...(ranks !== null && {
        rank:
          i === 0
            ? selectionRankLine(ranks.selection, ranks.games)
            : makingRankLine(report.tonight.metrics.making.makingPpsDelta!, ranks.making, ranks.games),
      }),
    })),
    dots: report.dots.map(point),
    corners: CORNER_LABELS,
    lit: [...new Set(lit.map(cornerOf))],
    axes: { x: axis(REPORT_COPY.xAxis), y: axis(REPORT_COPY.yAxis) },
    legend: { tonight: earlier === undefined ? REPORT_COPY.legendTonight : 'these two games', season: REPORT_COPY.legendSeason(season) },
  })
}

if (dietArg) {
  const shots = game.sides[0].shots
  const m = aggregateShotMetrics(shots, game.zoneBaseline)
  if (m.evalAttempts === 0) fail(`${team.name} has no priced shot in ${gameSlugArg}: no diet to draw`)
  // The two corners are one row: summed, then divided (ADR-0004), never an
  // average of the two rates.
  const row = (label: string, zones: EvalZone[]) => {
    const rows = m.zones.filter((z) => zones.includes(z.zone))
    const league = game.zoneBaseline.filter((e) => e.grain === 'basic' && zones.includes(e.zone as EvalZone))
    const sum = (ns: number[]) => ns.reduce((a, b) => a + b, 0)
    return {
      label,
      zones,
      attempts: sum(rows.map((z) => z.attempts)),
      share: sum(rows.map((z) => z.attempts)) / m.evalAttempts,
      leagueShare: sum(rows.map((z) => z.leagueAttemptShare)),
      worth: (sum(league.map((e) => e.fgm)) / sum(league.map((e) => e.fga))) * ZONE_POINT_VALUE[zones[0]],
    }
  }
  const rim = row('At the rim', ['Restricted Area'])
  const corners = row('Corner threes', ['Left Corner 3', 'Right Corner 3'])
  const above = row('Above the break threes', ['Above the Break 3'])
  const rows = [
    rim,
    corners,
    above,
    row('Paint, outside the rim', ['In The Paint (Non-RA)']),
    row('Mid-range', ['Mid-Range']),
  ]
  const percent = (v: number) => `${Math.round(v * 100)}%`
  const outer = [rim, corners, above]
  const outerShare = outer.reduce((a, r) => a + r.share, 0)
  const outerLeague = outer.reduce((a, r) => a + r.leagueShare, 0)
  specs.push({
    kind: 'diet',
    slug: `${gameSlugArg}/diet`,
    out: `${OUT_DIR}/${gameSlugArg}.diet.feed.png`,
    kicker: card.kicker,
    title: `${outer.reduce((a, r) => a + r.attempts, 0)} of ${m.evalAttempts} shots`,
    note: `at the rim or from three, ${percent(outerShare)} to the league’s ${percent(outerLeague)}`,
    shots: shots.map((s) => ({ x: s.locX, y: s.locY, made: s.made })),
    rows: rows.map((r) => ({
      label: r.label,
      zones: r.zones,
      worth: r.worth,
      worthText: formatPps2(r.worth),
      share: r.share,
      shareText: percent(r.share),
      leagueShare: r.leagueShare,
      leagueText: percent(r.leagueShare),
    })),
    heads: { worth: 'worth per shot', share: 'share of shots', team: game.sides[0].tricode, league: 'league' },
    // The two anchors "Good shots?" subtracts (ADR-0023).
    total: {
      label: 'All their shots, at league rates',
      number: formatPps2(m.selection.playerDietExpectedPps),
      words: `points per shot, league average ${formatPps2(m.selection.leagueDietExpectedPps)}`,
    },
  })
}

function shotRef(s: GameShot): string {
  return `${formatPeriod(s.period)} ${formatClock(s.minutesRemaining, s.secondsRemaining)}`
}

function shotXY(s: GameShot) {
  return { x: s.locX, y: s.locY }
}

/** His shot named as the receipt shows it ("Q4 0:01") or by event id. */
function highlightedShot(night: PlayersNight, ref: string): GameShot {
  const wanted = ref.trim().replace(/\s+/g, ' ').toUpperCase()
  const matches = night.shots.filter((s) => String(s.gameEventId) === wanted || shotRef(s).toUpperCase() === wanted)
  if (matches.length === 1) return matches[0]
  const list = night.shots
    .map((s) => `  ${shotRef(s).padEnd(9)} event ${s.gameEventId}  ${s.made ? 'made' : 'missed'} ${s.pointValue}`)
    .join('\n')
  return fail(
    matches.length === 0
      ? `${night.player.name} has no shot at ${ref} in ${night.slug}; his shots:\n${list}`
      : `${matches.length} of ${night.player.name}'s shots match ${ref}; name one by event id:\n${list}`,
  )
}

if (specs.length === 0) fail(`nothing to draw for ${gameSlugArg}: no photograph, no --player, no --quadrant, and no --diet`)

const result = spawnSync('python', ['scripts/generate_feed_cards.py'], {
  input: JSON.stringify(specs),
  stdio: ['pipe', 'inherit', 'inherit'],
})
if (result.error) fail(`failed to run python: ${result.error.message}`)
process.exit(result.status ?? 1)
