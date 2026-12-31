// Game photographs (docs/plans/jazz-home-transition.md, decisions 3 to 5):
// AUTHORED config, never payload. The game file stays immutable data
// (ADR-0088); a game publishes at 23:45 under the typographic poster, and
// its photograph arrives later, by PR, if it arrives at all. A photo from
// another game never stands in: its alt text would describe a different
// night.
//
// Keyed by game slug (the date makes it unique across seasons). Each entry
// is a hero banner's shape: the committed web-sized derivative, its alt
// text (the house form, VOICE.md's banner rules, the frame only), its
// credit in the two house forms ("photograph by <Name>, <Org>" or
// "photograph via the Utah Jazz"), and both focal points ("x% y%").
// Node-safe, like the registries, so the card generator can read it.
//
// `npm run game:photo -- <game-slug> <image>` writes the derivative and
// stubs the entry with TODO(scaffold) sentinels; the guard
// (gamePhotos.test.ts) holds the suite red until every field is authored
// and the game's share card is redrawn with the photograph.

export interface GamePhoto {
  /** Path under public/, no leading slash. */
  imagePath: string
  imageAlt: string
  /** Absent renders "photograph credit pending": stated, never blank, never
   * guessed (ADR-0071's rule for banners). */
  imageCredit?: string
  /** Focal point for the narrow full-bleed poster. */
  imagePosition: string
  /** Focal point for the wide right-anchored panel. */
  imagePositionWide: string
}

export const GAME_PHOTOS: Readonly<Record<string, GamePhoto>> = {
  // game:photo appends entries here, one per game slug.
  '2026-10-23-nop': {
    imagePath: 'img/games/2026-10-23-nop.jpg',
    imageAlt: 'Lauri Markkanen holds his follow-through on a jumper as a New Orleans defender closes out, in the white Jazz number 23 jersey',
    imageCredit: 'photograph via the Utah Jazz',
    imagePosition: '54% 40%',
    imagePositionWide: '54% 10%',
  },
  '2026-10-25-lal': {
    imagePath: 'img/games/2026-10-25-lal.jpg',
    imageAlt: 'Jaren Jackson Jr. drives against a Lakers defender with the ball low, in the purple Jazz number 20 jersey',
    imageCredit: 'photograph via the Utah Jazz',
    imagePosition: '62% 50%',
    imagePositionWide: '50% 50%',
  },
  '2026-10-31-por': {
    imagePath: 'img/games/2026-10-31-por.jpg',
    imageAlt: 'Darryn Peterson sizes up a Portland defender with the ball, in the black Jazz number 22 jersey',
    imageCredit: 'photograph via the Utah Jazz',
    imagePosition: '34% 40%',
    imagePositionWide: '22% 40%',
  },
  '2026-10-21-mem': {
    imagePath: 'img/games/2026-10-21-mem.jpg',
    imageAlt: 'Darryn Peterson points across the floor as two teammates and a Memphis player run the court, in the white Jazz number 22 jersey',
    imageCredit: 'photograph via the Utah Jazz',
    imagePosition: '46% 40%',
    imagePositionWide: '55% 40%',
  },
  '2026-10-28-sas': {
    imagePath: 'img/games/2026-10-28-sas.jpg',
    imageAlt: 'Isaiah Collier looks over his shoulder on the dribble, in the white Jazz number 8 jersey',
    imageCredit: 'photograph via the Utah Jazz',
    imagePosition: '55% 40%',
    imagePositionWide: '45% 40%',
  },
  '2026-11-02-sas': {
    imagePath: 'img/games/2026-11-02-sas.jpg',
    imageAlt: 'Lauri Markkanen slaps hands with the Jazz bench, in the white Jazz number 23 jersey',
    imageCredit: 'photograph by Emma Decasa, Utah Jazz',
    imagePosition: '20% 40%',
    imagePositionWide: '0% 40%',
  },
  '2026-11-04-nop': {
    imagePath: 'img/games/2026-11-04-nop.jpg',
    imageAlt: 'Keyonte George dribbles against a New Orleans defender, in the white Jazz number 3 jersey',
    imageCredit: 'photograph via the Utah Jazz',
    imagePosition: '56% 40%',
    imagePositionWide: '20% 40%',
  },
  '2026-11-06-dal': {
    imagePath: 'img/games/2026-11-06-dal.jpg',
    imageAlt: 'Lauri Markkanen holds his follow-through as a Dallas defender contests the jumper, in the white Jazz number 23 jersey',
    imageCredit: 'photograph via the Utah Jazz',
    imagePosition: '24% 40%',
    imagePositionWide: '0% 40%',
  },
  '2026-11-08-min': {
    imagePath: 'img/games/2026-11-08-min.jpg',
    imageAlt: 'Darryn Peterson holds his follow-through on a jumper, in the white Jazz number 22 jersey',
    imageCredit: 'photograph via the Utah Jazz',
    imagePosition: '53% 40%',
    imagePositionWide: '50% 40%',
  },
  '2026-10-26-mem': {
    imagePath: 'img/games/2026-10-26-mem.jpg',
    imageAlt: 'Ace Bailey slaps hands with Keyonte George in the purple Jazz number 19 and number 3 jerseys, two teammates beside them',
    imageCredit: 'photograph via the Utah Jazz',
    imagePosition: '20% 30%',
    imagePositionWide: '40% 30%',
  },
  '2026-11-10-mia': {
    imagePath: 'img/games/2026-11-10-mia.jpg',
    imageAlt: 'Ace Bailey drives with the ball low as a Miami defender reaches across him, in the purple Jazz number 19 jersey',
    imageCredit: 'photograph via the Utah Jazz',
    imagePosition: '84% 40%',
    imagePositionWide: '50% 22%',
  },
  '2026-11-11-orl': {
    imagePath: 'img/games/2026-11-11-orl.jpg',
    imageAlt: 'Brice Sensabaugh keeps his dribble low as an Orlando defender reaches across him, in the white Jazz number 28 jersey',
    imageCredit: 'photograph via the Utah Jazz',
    imagePosition: '40% 40%',
    imagePositionWide: '40% 30%',
  },
  '2026-11-13-hou': {
    imagePath: 'img/games/2026-11-13-hou.jpg',
    imageAlt: 'Darryn Peterson releases a jumper over a Houston defender’s raised hands, in the white Jazz number 22 jersey',
    imageCredit: 'photograph via the Utah Jazz',
    imagePosition: '52% 40%',
    imagePositionWide: '30% 40%',
  },
  '2026-11-15-sas': {
    imagePath: 'img/games/2026-11-15-sas.jpg',
    imageAlt: 'Mo Bamba flashes three fingers as a San Antonio player jogs behind him, in the purple Jazz number 44 jersey',
    imageCredit: 'photograph via the Utah Jazz',
    imagePosition: '54% 40%',
    imagePositionWide: '50% 30%',
  },
  '2026-11-17-lac': {
    imagePath: 'img/games/2026-11-17-lac.jpg',
    imageAlt: 'Brice Sensabaugh sizes up a Clippers defender on the dribble, in the white Jazz number 28 jersey',
    imageCredit: 'photograph via the Utah Jazz',
    imagePosition: '55% 40%',
    imagePositionWide: '35% 30%',
  },
  '2026-11-18-lal': {
    imagePath: 'img/games/2026-11-18-lal.jpg',
    imageAlt: 'Keyonte George raises the ball for a jumper as a Lakers defender reaches to contest, in the purple Jazz number 3 jersey',
    imageCredit: 'photograph via the Utah Jazz',
    imagePosition: '40% 40%',
    imagePositionWide: '50% 30%',
  },
  '2026-11-20-phx': {
    imagePath: 'img/games/2026-11-20-phx.jpg',
    imageAlt: 'Darryn Peterson drives with the ball low as a Phoenix defender reaches across him, in the black Jazz number 22 jersey',
    imageCredit: 'photograph via the Utah Jazz',
    imagePosition: '44% 40%',
    imagePositionWide: '50% 30%',
  },
  '2026-11-22-dal': {
    imagePath: 'img/games/2026-11-22-dal.jpg',
    imageAlt: 'Svi Mykhailiuk holds his follow-through, in the white Jazz number 10 jersey',
    imageCredit: 'photograph via the Utah Jazz',
    imagePosition: '48% 30%',
    imagePositionWide: '20% 30%',
  },
  '2026-11-23-lal': {
    imagePath: 'img/games/2026-11-23-lal.jpg',
    imageAlt: 'Kyle Filipowski dribbles against a crouched Lakers defender, in the white Jazz number 2 jersey',
    imageCredit: 'photograph via the Utah Jazz',
    imagePosition: '75% 40%',
    imagePositionWide: '55% 30%',
  },
  '2026-11-27-den': {
    imagePath: 'img/games/2026-11-27-den.jpg',
    imageAlt: 'Jusuf Nurkić holds the ball away from a Denver defender whose arm stretches across his chest, in the black Jazz number 30 jersey',
    imageCredit: 'photograph via the Utah Jazz',
    imagePosition: '80% 40%',
    imagePositionWide: '60% 30%',
  },
  '2026-11-29-phx': {
    imagePath: 'img/games/2026-11-29-phx.jpg',
    imageAlt: 'Jusuf Nurkić shouts as he slaps hands with Keyonte George in the white Jazz number 30 and number 3 jerseys, a Phoenix player turned away behind them',
    imageCredit: 'photograph via the Utah Jazz',
    imagePosition: '32% 40%',
    imagePositionWide: '0% 30%',
  },
  '2026-12-01-gsw': {
    imagePath: 'img/games/2026-12-01-gsw.jpg',
    imageAlt: 'Ace Bailey holds his follow-through as a Golden State defender reaches to contest the shot, in the white Jazz number 19 jersey',
    imageCredit: 'photograph via the Utah Jazz',
    imagePosition: '45% 40%',
    imagePositionWide: '50% 40%',
  },
  '2026-12-03-por': {
    imagePath: 'img/games/2026-12-03-por.jpg',
    imageAlt: 'Darryn Peterson dribbles low as a crouched Portland defender gets a hand on him, in the black Jazz number 22 jersey',
    imageCredit: 'photograph via the Utah Jazz',
    imagePosition: '77% 40%',
    imagePositionWide: '25% 40%',
  },
  '2026-12-06-mil': {
    imagePath: 'img/games/2026-12-06-mil.jpg',
    imageAlt: 'Ace Bailey holds the ball wide as a Milwaukee defender gets a hand on his arm, in the black Jazz number 19 jersey',
    imageCredit: 'photograph via the Utah Jazz',
    imagePosition: '30% 40%',
    imagePositionWide: '10% 40%',
  },
  '2026-12-10-lal': {
    imagePath: 'img/games/2026-12-10-lal.jpg',
    imageAlt: 'Keyonte George shouts with his chin up and his arms at his sides, in the white Jazz number 3 jersey',
    imageCredit: 'photograph via the Utah Jazz',
    imagePosition: '52% 40%',
    imagePositionWide: '50% 30%',
  },
  '2026-12-12-den': {
    imagePath: 'img/games/2026-12-12-den.jpg',
    imageAlt: 'Brice Sensabaugh dribbles low with his left arm stretched back across a Denver defender a step behind him, in the white Jazz number 28 jersey',
    imageCredit: 'photograph via the Utah Jazz',
    imagePosition: '52% 40%',
    imagePositionWide: '50% 30%',
  },
  '2026-12-14-min': {
    imagePath: 'img/games/2026-12-14-min.jpg',
    imageAlt: 'Jaren Jackson Jr. drives with the ball low in his right hand as a Minnesota defender trails at his left shoulder, in the black Jazz number 20 jersey',
    imageCredit: 'photograph via the Utah Jazz',
    imagePosition: '76% 35%',
    imagePositionWide: '50% 30%',
  },
  '2026-12-16-chi': {
    imagePath: 'img/games/2026-12-16-chi.jpg',
    imageAlt: 'Lauri Markkanen slaps hands with Keyonte George in the purple Jazz number 23 and number 3 jerseys, Chicago players in white behind them',
    imageCredit: 'photograph via the Utah Jazz',
    imagePosition: '90% 40%',
    imagePositionWide: '55% 30%',
  },
  '2026-12-18-bos': {
    imagePath: 'img/games/2026-12-18-bos.jpg',
    imageAlt: 'Cam Thomas holds the ball low as Lauri Markkanen stands between him and a Boston defender, in the purple Jazz number 24 and number 23 jerseys',
    imageCredit: 'photograph via the Utah Jazz',
    imagePosition: '32% 40%',
    imagePositionWide: '18% 30%',
  },
  '2026-12-20-cle': {
    imagePath: 'img/games/2026-12-20-cle.jpg',
    imageAlt: 'Lauri Markkanen rises for a jumper over a Cleveland defender, in the purple Jazz number 23 jersey',
    imageCredit: 'photograph via the Utah Jazz',
    imagePosition: '34% 40%',
    imagePositionWide: '40% 10%',
  },
  '2026-12-23-nyk': {
    imagePath: 'img/games/2026-12-23-nyk.jpg',
    imageAlt: 'Lauri Markkanen slaps hands with Keyonte George in the white Jazz number 23 and number 3 jerseys, both seen from behind, a New York player holding the ball beyond them',
    imageCredit: 'photograph via the Utah Jazz',
    imagePosition: '27% 40%',
    imagePositionWide: '50% 25%',
  },
  '2026-12-26-ind': {
    imagePath: 'img/games/2026-12-26-ind.jpg',
    imageAlt: 'Cam Thomas lifts the ball overhead for a jumper as an Indiana defender reaches toward him, in the purple Jazz number 24 jersey',
    imageCredit: 'photograph via the Utah Jazz',
    imagePosition: '79% 40%',
    imagePositionWide: '60% 15%',
  },
  '2026-12-27-sac': {
    imagePath: 'img/games/2026-12-27-sac.jpg',
    imageAlt: 'Ace Bailey rises for a jumper over a Sacramento defender, in the white Jazz number 19 jersey',
    imageCredit: 'photograph via the Utah Jazz',
    imagePosition: '52% 40%',
    imagePositionWide: '50% 5%',
  },
  '2026-12-30-nyk': {
    imagePath: 'img/games/2026-12-30-nyk.jpg',
    imageAlt: 'Svi Mykhailiuk holds his follow-through as a New York defender reaches up to contest the shot, in the white Jazz number 10 jersey',
    imageCredit: 'photograph via the Utah Jazz',
    imagePosition: '44% 40%',
    imagePositionWide: '82% 30%',
  },
}

export function gamePhotoOf(slug: string): GamePhoto | undefined {
  return GAME_PHOTOS[slug]
}
