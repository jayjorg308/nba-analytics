import type { EnrichedShot } from '../domain/payload'
import { CourtLines } from './CourtLines'
import { DOT_R, HIT_R, isOnCourt, statsToSvg, VIEWBOX } from './geometry'

export interface ShotChartProps {
  shots: EnrichedShot[]
  ariaLabel: string
  /** Anchor is the dot center in CLIENT (viewport) pixels — the tooltip owner
   * converts to its own coordinate space. */
  onShotEnter?: (shot: EnrichedShot, clientAnchor: { x: number; y: number }) => void
  onShotLeave?: () => void
}

/**
 * Pure half-court chart: court line-work + one dot per shot.
 *
 * Off-frame shots (e.g. backcourt heaves) are SKIPPED, never clamped — a
 * clamped dot would lie about where the shot happened, and the attempts are
 * already reported in the metrics table ("never hidden", ADR-0008). A caption
 * notes the omission whenever it occurs.
 *
 * A11y: the svg is a labeled image; dots are aria-hidden. The zone table is
 * the accessible data representation — 509 tab stops would help no one.
 * Tooltips are MOUSE-hover only (ADR-0027): on touch, pointerenter fires on
 * tap and pointerleave never follows, so a tooltip would stick — non-mouse
 * pointers are ignored and touch/keyboard users get every number in the
 * table.
 *
 * The invisible hit circles exist only for the tooltip, so they render only
 * when an onShotEnter handler is given. A chart without tooltips (the team
 * page's season of ~7,500 shots) draws one circle per shot instead of two.
 */
export function ShotChart({ shots, ariaLabel, onShotEnter, onShotLeave }: ShotChartProps) {
  const visible = shots.filter(isOnCourt)
  const skipped = shots.length - visible.length
  // Missed rings render first, made fills on top: made shots are the minority
  // and the visual payoff, and this keeps the restricted-area pileup legible.
  const ordered = [...visible].sort((a, b) => Number(a.made) - Number(b.made))

  return (
    <>
      <svg className="shot-chart" viewBox={VIEWBOX} role="img" aria-label={ariaLabel}>
        <CourtLines />
        <g aria-hidden="true">
          {ordered.map((shot) => {
            const p = statsToSvg(shot.locX, shot.locY)
            return (
              <g key={`${shot.gameId}-${shot.gameEventId}`} className="shot-dot">
                <circle
                  className={shot.made ? 'dot-made' : 'dot-missed'}
                  cx={p.x}
                  cy={p.y}
                  r={DOT_R}
                />
                {onShotEnter && (
                  <circle
                    className="dot-hit"
                    cx={p.x}
                    cy={p.y}
                    r={HIT_R}
                    onPointerEnter={(e) => {
                      if (e.pointerType !== 'mouse') return
                      const r = e.currentTarget.getBoundingClientRect()
                      onShotEnter(shot, { x: r.x + r.width / 2, y: r.y + r.height / 2 })
                    }}
                    onPointerLeave={(e) => {
                      if (e.pointerType !== 'mouse') return
                      onShotLeave?.()
                    }}
                  />
                )}
              </g>
            )
          })}
        </g>
      </svg>
      {skipped > 0 && (
        <p className="chart-skip-note">
          {skipped} shot{skipped === 1 ? '' : 's'} from beyond half-court{' '}
          {skipped === 1 ? 'is' : 'are'} left off the chart.
        </p>
      )}
    </>
  )
}
