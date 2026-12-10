// The creation-value chart (ADR-0031, as amended): per creation context, a
// dumbbell — his PPS vs the league's on one shared positional axis — because
// the section's NEW information is what each kind of shot is worth, not
// where the diet sits (the diet largely restates the zone story; prominence
// follows differentiation, ADR-0018). Hand-rolled SVG themed by the shared
// CSS variables, no chart library (ADR-0011). Positional encoding only: the
// making palette means "FG% delta vs league" and nothing else
// (ADR-0013/0014), and a dumbbell needs no color scale at all.
//
// Presentation mapping over aggregation outputs: PPS values come off
// aggregateCreationMetrics untouched; the only quantities computed here are
// pixel positions. The creation table is the accessible data twin (ADR-0027
// stance) — this SVG keeps image semantics, no tooltips, nothing hover-only.
// Two exclusions, both ADR-0031 amendment, both table-covered: the 'Other'
// residual draws no chart row at all — the classifier's gap is a coverage
// fact, not a creation category worth a dumbbell (its attempts stay inside
// the jumper parent; the table keeps its full row) — and a charted context
// under the shared zone-inclusion bar draws only the league dot, like a
// zero-attempt one (no data is not a value claim, ADR-0013 ported): a
// shared positional axis has no open-ended outer bin to absorb a 1-attempt
// 2.00-PPS outlier, so one unplaceable dot would cost every real dumbbell
// its resolution. The section notes state both plainly.

import { useEffect, useRef, useState } from 'react'
import type { CreationMetrics, CreationRollupRow } from '../domain/aggregateCreation'
import { ZONE_INCLUSION_MIN_ATTEMPTS } from '../domain/constants'
import {
  formatClockBand,
  formatCreationContext,
  formatDefenderBand,
  formatPps2,
  JUMPERS_LABEL,
  withSmallSampleMark,
} from '../format'

// viewBox geometry (SVG user units), calibrated like the court's: WIDTH is
// the DESIGN width — ~1:1 in the desktop column (the court is 540) and the
// floor the viewBox never shrinks below. Wider containers (the stacked
// single-column layout) extend the viewBox to the rendered width, so the
// extra room lengthens the PPS axis at 1:1 type instead of scaling the
// whole image up. Below WIDTH the box scales down as before, and ≤480px
// viewports get the same font-size bump the court labels get (App.css).
const WIDTH = 520
const LABEL_X = 170 // row labels right-align just before the plot
const PLOT_X0 = 186 // the PPS axis spans from here to the right padding
const PLOT_X1 = 490
const PLOT_RIGHT_PAD = WIDTH - PLOT_X1
const DOT_R = 4.5
const ROW_H = 44
const GROUP_HEADER_H = 34
const GROUP_GAP = 18 // extra space before each subsequent group's header
const TOP_PAD = 22 // room for the axis tick labels above the first group

interface ValueRow {
  label: string
  /** ≤480px swap (CSS-driven): the bumped mobile font clips labels longer
   * than the label column — the short form must carry the same meaning. */
  shortLabel?: string
  pps: number | null
  leaguePps: number | null
  smallSamplePps: boolean
}

interface Group {
  title: string
  rows: ValueRow[]
}

function groups(metrics: CreationMetrics): Group[] {
  const { inside, jumpers, jumperContexts } = metrics.general
  const row = (
    label: string,
    r: Pick<CreationRollupRow, 'attempts' | 'pps' | 'leaguePps' | 'smallSamplePps'>,
  ): ValueRow => ({
    label,
    // The dot floor: below the inclusion bar the row renders like a
    // zero-attempt one — league dot only, numbers in the table.
    pps: r.attempts >= ZONE_INCLUSION_MIN_ATTEMPTS ? r.pps : null,
    leaguePps: r.leaguePps,
    smallSamplePps: r.smallSamplePps,
  })
  return [
    {
      title: 'HOW THE SHOT ARRIVED',
      rows: [
        row(formatCreationContext(inside.context), inside),
        // Short form for phones: 'Inside 10 ft' above it implies the
        // complement, and the group header + table carry the boundary.
        { ...row(JUMPERS_LABEL, jumpers), shortLabel: 'Jumpers' },
      ],
    },
    {
      title: 'JUMPERS, BY CREATION',
      // The Other residual is table-only (ADR-0031 amendment): the
      // classifier's gap gets no dumbbell, and the jumper parent above
      // already carries its attempts.
      rows: jumperContexts
        .filter((r) => r.context !== 'Other')
        .map((r) => row(formatCreationContext(r.context), r)),
    },
    {
      title: 'SHOT CLOCK',
      rows: metrics.shotClock.map((r) => row(formatClockBand(r.band, r.seconds), r)),
    },
    {
      title: 'CLOSEST DEFENDER',
      rows: metrics.closestDefender.map((r) => row(formatDefenderBand(r.band, r.feet), r)),
    },
  ]
}

interface PositionedGroup {
  title: string
  headerY: number
  rows: (ValueRow & { y: number })[]
}

/** Pure layout pass: every y position computed before render touches it. */
function layout(gs: Group[]): { positioned: PositionedGroup[]; height: number } {
  let y = TOP_PAD
  const positioned: PositionedGroup[] = []
  for (const [gi, group] of gs.entries()) {
    if (gi > 0) y += GROUP_GAP
    const headerY = y + GROUP_HEADER_H - 8
    y += GROUP_HEADER_H
    const rows = group.rows.map((row) => {
      const rowY = y
      y += ROW_H
      return { ...row, y: rowY }
    })
    positioned.push({ title: group.title, headerY, rows })
  }
  return { positioned, height: y + 4 }
}

export function CreationValueChart({ metrics }: { metrics: CreationMetrics }) {
  // Responsive width: track the container and never shrink the viewBox
  // below the design width. jsdom has no ResizeObserver, so tests (and any
  // environment without it) render at the design geometry.
  const containerRef = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(WIDTH)
  useEffect(() => {
    const el = containerRef.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(([entry]) => {
      setWidth(Math.max(WIDTH, Math.round(entry.contentRect.width)))
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  const plotX1 = width - PLOT_RIGHT_PAD

  const gs = groups(metrics)
  const values = gs
    .flatMap((g) => g.rows)
    .flatMap((r) => [r.pps, r.leaguePps])
    .filter((v): v is number => v !== null)

  // One shared PPS axis, padded and rounded outward to the TICK step — not
  // to tenths, so the axis always ends on a labeled gridline and a wide
  // stacked container never shows an unclaimed band past the last tick. A
  // dumbbell encodes positions, not lengths, so the axis needn't start at
  // zero — the ticks keep it honest. Integer step counts sidestep float
  // drift in both the bounds and the tick walk.
  const TICK = 0.2
  const loSteps = Math.floor((Math.min(...values) - 0.05) / TICK + 1e-9)
  const hiSteps = Math.ceil((Math.max(...values) + 0.05) / TICK - 1e-9)
  const lo = loSteps * TICK
  const hi = hiSteps * TICK
  const x = (v: number) => PLOT_X0 + ((v - lo) / (hi - lo)) * (plotX1 - PLOT_X0)
  const ticks: number[] = []
  for (let s = loSteps; s <= hiSteps; s++) {
    ticks.push(Math.round(s * TICK * 10) / 10)
  }

  const { positioned, height } = layout(gs)

  return (
    <div className="creation-chart" ref={containerRef}>
      <div className="creation-legend" aria-hidden="true">
        <span className="creation-swatch creation-swatch-player" /> his PPS
        <span className="creation-swatch creation-swatch-league" /> lg PPS
      </div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={`Creation value chart, points per shot by creation context over ${metrics.seasonFga} attempts, his conversion vs league average. The shot creation table has the full numbers.`}
      >
        {ticks.map((t) => (
          <g key={t}>
            <line
              className="creation-gridline"
              x1={x(t)}
              y1={TOP_PAD - 4}
              x2={x(t)}
              y2={height - 4}
            />
            <text className="creation-grid-label" x={x(t)} y={12} textAnchor="middle">
              {formatPps2(t)}
            </text>
          </g>
        ))}
        {positioned.map((group) => (
          <g key={group.title}>
            <text className="creation-chart-group" x={0} y={group.headerY}>
              {group.title}
            </text>
            {group.rows.map((row) => {
              const cy = row.y + ROW_H / 2
              return (
                <g key={row.label}>
                  <text
                    className={`creation-chart-label${row.shortLabel ? ' creation-label-full' : ''}`}
                    x={LABEL_X - 8}
                    y={cy}
                    textAnchor="end"
                    dominantBaseline="middle"
                  >
                    {row.label}
                  </text>
                  {row.shortLabel && (
                    <text
                      className="creation-chart-label creation-label-short"
                      x={LABEL_X - 8}
                      y={cy}
                      textAnchor="end"
                      dominantBaseline="middle"
                    >
                      {row.shortLabel}
                    </text>
                  )}
                  {row.leaguePps !== null && (
                    <>
                      {row.pps !== null && (
                        <line
                          className="creation-connector"
                          x1={x(row.leaguePps)}
                          y1={cy}
                          x2={x(row.pps)}
                          y2={cy}
                        />
                      )}
                      <circle
                        className="creation-dot-league"
                        cx={x(row.leaguePps)}
                        cy={cy}
                        r={DOT_R}
                      />
                      <text
                        className="creation-value-lg"
                        x={x(row.leaguePps)}
                        y={cy + 18}
                        textAnchor="middle"
                      >
                        {formatPps2(row.leaguePps)}
                      </text>
                    </>
                  )}
                  {row.pps !== null && (
                    <>
                      <circle className="creation-dot-player" cx={x(row.pps)} cy={cy} r={DOT_R} />
                      <text
                        className="creation-value-his"
                        x={x(row.pps)}
                        y={cy - 11}
                        textAnchor="middle"
                      >
                        {withSmallSampleMark(formatPps2(row.pps), row.smallSamplePps)}
                      </text>
                    </>
                  )}
                </g>
              )
            })}
          </g>
        ))}
      </svg>
    </div>
  )
}
