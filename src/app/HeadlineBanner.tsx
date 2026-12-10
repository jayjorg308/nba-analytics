import type { ShotMetrics } from '../domain/aggregate'
import { formatPps2, formatSignedGap } from '../format'
import type { HeadlineSubject } from './headlineSubject'
import { HERO_SUBJECT } from './headlineSubject'
import { Term } from './Term'

/**
 * The paired headline blocks: the two-axis answer (v1 thesis) with equal
 * billing — selection and making, in the same unit and the same diet
 * weighting (ADR-0016). The shared middle number (his diet-weighted expected
 * PPS) is the hinge and deliberately carries the SAME label in both blocks
 * ("expected from his diet"): it is the output of selection (what his
 * choices are worth) and the benchmark for making (what he should have
 * scored). "Expected" always means at league-average shooting; in prose the
 * making axis is described as "conversion" (the CONTEXT.md defining word),
 * never as bare "making". The comparison class is stated plainly beside the
 * numbers (ADR-0002). This component only formats aggregation outputs
 * (ADR-0011) — the interpretive verdict prose lives elsewhere.
 *
 * Deliberately spare: each card is its three numbers and one explainer
 * line. Drill-down evidence (rim share, combined threes) lives in the zone
 * table and the court, not here — a previous iteration appended it to the
 * cards and they bloated.
 */
export function HeadlineBanner({
    selection,
    making,
    subject = HERO_SUBJECT,
}: {
    selection: ShotMetrics['selection']
    making: ShotMetrics['making']
    subject?: HeadlineSubject
}) {
    return (
        <div className="headline-pair">
            <section
                className="headline-banner"
                aria-label="Shot selection headline"
            >
                <h2>
                    SHOT SELECTION
                    <span className="comparison-class">
                        {/* The two load-bearing terms are dictionary entries
                            (ADR-0052) — this subtitle is where a reader first
                            meets them. */}
                        <Term id="expected-pps">expected points per shot</Term> from{' '}
                        {subject.possessive} <Term id="shot-diet">shot diet</Term> vs the
                        league&apos;s
                    </span>
                </h2>
                <div className="headline-numbers">
                    <div className="headline-stat">
                        <span className="stat-value">
                            {formatPps2(selection.playerDietExpectedPps)}
                        </span>
                        <span className="stat-label">
                            expected from {subject.possessive} diet
                        </span>
                    </div>
                    <div className="headline-stat">
                        <span className="stat-value">
                            {formatPps2(selection.leagueDietExpectedPps)}
                        </span>
                        <span className="stat-label">
                            expected from lg diet
                        </span>
                    </div>
                    <div className="headline-stat">
                        {/* The delta a reader can verify: the gap of the two
                            displayed anchors, not the rounded raw delta
                            (ADR-0023) — guarded by the identity test. */}
                        <span className="stat-value">
                            {formatSignedGap(
                                selection.playerDietExpectedPps,
                                selection.leagueDietExpectedPps,
                                2,
                            )}
                        </span>
                        <span className="stat-label">{subject.possessive} choices</span>
                    </div>
                </div>
                <p className="headline-note">
                    Expected PPS prices every shot at league-average shooting.
                    {' '}{subject.Possessive} shot selection changes this number, and whether the
                    shots go in does not.
                </p>
            </section>
            <section
                className="headline-banner"
                aria-label="Shot making headline"
            >
                <h2>
                    SHOT MAKING
                    <span className="comparison-class">
                        {/* "expected points per shot" is already the term in
                            the selection card beside this one (ADR-0052:
                            prose defines a term once, at first mention). */}
                        actual vs expected points per shot, on the same diet
                    </span>
                </h2>
                <div className="headline-numbers">
                    <div className="headline-stat">
                        <span className="stat-value">
                            {formatPps2(making.actualPps)}
                        </span>
                        <span className="stat-label">{subject.scored}</span>
                    </div>
                    <div className="headline-stat">
                        <span className="stat-value">
                            {formatPps2(selection.playerDietExpectedPps)}
                        </span>
                        <span className="stat-label">
                            expected from {subject.possessive} diet
                        </span>
                    </div>
                    <div className="headline-stat">
                        <span className="stat-value">
                            {formatSignedGap(
                                making.actualPps,
                                selection.playerDietExpectedPps,
                                2,
                            )}
                        </span>
                        <span className="stat-label">{subject.possessive} conversion</span>
                    </div>
                </div>
                <p className="headline-note">
                    {subject.Possessive} conversion is {subject.possessive} actual PPS minus what
                    league-average shooting scores on the same shots.
                </p>
            </section>
        </div>
    )
}
