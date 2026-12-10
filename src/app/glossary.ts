/**
 * The dictionary popover's registry (ADR-0052): every term the page is willing
 * to define in place, with its reader-facing definition. Each entry
 * re-presents a CONTEXT.md Language definition in general-reader words — the
 * glossary defines the product's vocabulary; this file only translates it.
 *
 * Definitions are structural product copy, identical for every hero: never a
 * per-hero claim (no verdict-guard obligations) and never a per-hero number.
 * League-general arithmetic (the PPS example) is allowed — the "highest-value
 * shot" band-note precedent.
 */
export interface GlossaryEntry {
  /** The headword, as the popover titles it. */
  term: string
  /** The reader-facing definition — a couple of plain sentences, no jargon
   * left undefined inside a definition. */
  definition: string
}

export const GLOSSARY = {
  'shot-diet': {
    term: 'Shot diet',
    definition:
      "Where a player's shots come from, counted as the share of his attempts taken from each part of the floor. Shot selection judges a diet by what its shots are worth, not by whether they went in.",
  },
  // Selection and making are the argument's two axes, so both are defined:
  // the vocabulary section lists every entry in order, and a reader who has
  // just met the pair would otherwise find one half missing.
  'shot-selection': {
    term: 'Shot selection',
    definition:
      "Whether a player's choice of shots is worth more or less than the league's own diet, before any question of whether they went in. It is one of the argument's two axes, and shot making is the other.",
  },
  'shot-making': {
    term: 'Shot making',
    definition:
      'Whether a player converts better or worse than the league on the same shots. The model keeps it separate from shot selection, which judges only where the shots came from. A player can pick good shots and miss them, or pick bad ones and make them.',
  },
  'making-delta': {
    term: 'Making Δ',
    definition:
      "The player's field-goal percentage minus the league's in the same zone, in percentage points (pp). Above zero, he converts better than league average there. Below zero, he converts worse. A † marks a small sample, so treat that figure as uncertain.",
  },
  pps: {
    term: 'PPS (points per shot)',
    definition:
      "Points scored per shot attempt, which is the make rate times the shot's point value. It is the unit of shot value here because it counts the extra point a three is worth, so a 38% three (1.14 PPS) outranks a 45% mid-range two (0.90 PPS). '(lg)' beside a figure is the league's number on the same shots.",
  },
  'expected-pps': {
    term: 'Expected points per shot',
    definition:
      'What a shot diet would score if every shot were converted at league-average rates. It prices the choices, not the shooting. Where the player shoots from changes this number, and whether his shots go in does not.',
  },
  'catch-and-shoot': {
    term: 'Catch and shoot',
    definition:
      // "two seconds or less", never "under two seconds": the NBA's
      // classifier includes exactly 2.0 (ADR-0031 records it as ≤2s hold).
      'A jumper taken straight out of a pass, held for two seconds or less with no dribbles. The shooter receives the look rather than creating it. The NBA classifies creation this way for jumpers from 10 feet and out.',
  },
  'pull-up': {
    term: 'Pull-up',
    definition:
      // Load-bearing: "League-wide". The league rows of the creation
      // payloads put pull-ups below catch-and-shoot jumpers in points per
      // shot (0.920 vs 1.100 in 2025-26, 0.911 vs 1.073 in 2026-27 through
      // 2026-12-06), but one player's pull-ups can outscore his own
      // catch-and-shoot looks. "Tougher" left with the rewrite: nothing
      // on the page measures difficulty.
      'A jumper off the dribble, classified by the NBA for jumpers from 10 feet and out. The shooter creates the look himself rather than receiving it. League-wide, pull-ups score fewer points per shot than catch-and-shoot jumpers.',
  },
  fga: {
    term: 'FGA',
    definition:
      'Field-goal attempts, the shot count behind a row. It stays visible because it shows how many shots each rate comes from, and whether the † small-sample flag applies.',
  },
  'attempt-share': {
    term: 'Share',
    definition:
      "The percentage of a player's shots taken from a row. Each share is one line of his shot diet. 'Lg share' is the same figure for the league, the comparison class every number is judged against.",
  },
  'usage-rate': {
    term: 'Usage rate',
    definition:
      "The share of his team's possessions that end with this player's shot, drawn foul, or turnover while he is on the floor, as the NBA reports it. Five players share the floor, so an even share is 20 percent. It is context for how much of the offense runs through him, never part of the evaluation.",
  },
  trip: {
    term: 'Trip',
    definition:
      'One visit to the free-throw line, made up of the free throws awarded from a single foul. A two-shot trip at league conversion is worth more points than a shot from anywhere on the floor. Technical and split free throws are not trips.',
  },
  'split-trip': {
    term: 'Split trip',
    definition:
      "A single foul's free throws divided between players, when the fouled player leaves injured or ejected and a teammate shoots in his place. Neither fragment is a trip, because a fragment is not a complete visit and a substitute's free throws are not earned by his own play. They are counted and reported beside technicals, never priced.",
  },
  'fta-rate': {
    term: 'FTA rate',
    definition:
      "Free-throw attempts per field-goal attempt, which shows how often a player earns free throws relative to how often he shoots. It is the measure of foul generation, compared with the league's own rate.",
  },
  'ft-points-share': {
    term: 'FT share of points',
    definition:
      "The share of a player's points scored at the free-throw line. His shot chart shows none of these points.",
  },
  'ft-conversion': {
    term: 'FT conversion',
    definition:
      "The player's free-throw percentage against the league's, which shows whether he makes the free throws he earns. It is shot making's counterpart at the line, where every attempt is worth one point.",
  },
  'pts-per-trip': {
    term: 'Points per trip',
    definition:
      "Points scored per visit to the line, which is free throws made divided by trips. '(lg)' beside a figure is what a league-average shooter would score on the same trips, the free throws awarded times the league's free-throw percentage.",
  },
} as const satisfies Record<string, GlossaryEntry>

export type TermId = keyof typeof GLOSSARY
