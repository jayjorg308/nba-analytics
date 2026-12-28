"""Compose a game's 4:5 feed slides (1080x1350) from committed assets.

Export artifacts a person posts by hand, beside the vertical hero cards
(generate_vertical_cards.py): gitignored under social-exports/games/, never
referenced by the site or required by the build, regenerable from committed
inputs at any time.

SLIDE ONE ("game") is the share card (generate_game_cards.py) at feed aspect:
the game's photograph in the site's B&W, cover-cropped into a top panel that
fades into the marquee ground, the wordmark over a short scrim, then the
kicker, the score, and the two answers, with the credit small in the
bottom-right corner.

SLIDE TWO ("chart") is one player's night (ADR-0096): the kicker, his name
and box line, his shots on the game card's court (draw_court's lines, makes
filled in the accent, misses ringed), and his night's two answers. One shot
may be ringed in ink and labeled (a game-winner). Off-court shots (heaves
past half court) are skipped, never clamped, as on the page. A pair (--with)
puts two games' shots on the one court, the earlier game's in ink and the
later's in the accent, makes filled and misses ringed in their game's color.

THE QUADRANT SLIDE ("quadrant") is the report card's lead chart
(src/chart/GameQuadrant.tsx): one dot per game of the season so far, this
game's in the accent and its corner lit, over the night's two answers and
their season ranks. The prior season's faded dots stay on the page. A pair
(--with) lights two games' dots, each labeled with its matchup, and swaps the
answers and ranks for a row per game under each question.

THE SHOT DIET SLIDE ("diet") is the team's shots on a court shaded by what a
shot from each zone is worth at league rates, the brighter the more. The rows
beneath carry the same shades as their key: each zone's worth, and its share
of the team's shots as a bar with the league's share ticked on it. The zone
shapes are geometry.ts's zoneRegions, presentation only (ADR-0012).

Every slide is drawn at supersample.SCALE times its size and reduced; the
coordinates here are the slide's own.

Driven by scripts/generate-feed-cards.ts, which builds every number from the
committed payloads; specs arrive as JSON on stdin:
  [{"kind": "game", "out", "kicker", "score",
    "answers": [{"question", "number", "gap"?, "words"}],
    "photo": {"path", "position", "credit"}},
   {"kind": "chart", "out", "kicker", "name", "line", "answers": [...],
    "shots": [{"x", "y", "made", "game"?}], "games"?: [matchup, matchup],
    "highlight"?: {"x", "y", "label"}},
   {"kind": "quadrant", "out", "kicker", "title", "note"?,
    "answers": [{..., "rank"?}], "dots": [{"x", "y", "tonight", "label"?}],
    "pair"?: [{"question", "rows": [{"game", "number", "words"}]}],
    "corners": {"up-up", "down-up", "up-down", "down-down"}, "lit": [corner],
    "axes": {"x", "y"}, "legend": {"tonight", "season"}},
   {"kind": "diet", "out", "kicker", "title", "note", "shots": [...],
    "rows": [{"label", "zones", "worth", "worthText", "share", "shareText",
              "leagueShare", "leagueText"}],
    "heads": {"worth", "share", "team", "league"},
    "total": {"label", "number", "words"}}]
"""

from __future__ import annotations

import math
import sys
from pathlib import Path

from PIL import Image

from card_common import (
    DISPLAY_900,
    INK,
    SANS_500,
    WORDMARK,
    draw_tracked,
    monochrome,
    radial_ground,
    read_specs,
)
from generate_game_cards import (
    ACCENT,
    BG,
    CORNER_ARC_JUNCTION_Y,
    COURT_MAX_X,
    COURT_MAX_Y,
    COURT_MIN_X,
    COURT_MIN_Y,
    MUTED,
    PAD,
    Court,
    draw_court,
    fit,
)
from generate_vertical_cards import MARGIN, cover_crop
from supersample import SCALE, Draw, Font, finish

W, H = 1080, 1350
COLUMN = W - 2 * MARGIN
CANVAS = (W * SCALE, H * SCALE)

# Text sizes. A phone shows the slide at about a third of its width and the
# upload's compression softens thin strokes first, so nothing but a line
# shrunk to fit goes under LABEL_SIZE.
KICKER_SIZE = 23
LABEL_SIZE = 21  # questions, legends, axes, column heads, the credit
MARK_SIZE = 23  # words inside a chart: corners, dot and shot labels
WORDS = (188, 194, 205)  # secondary text: MUTED, lighter for the same reason
KICKER_OPACITY = 0.9
QUESTION_OPACITY = 0.85
QUESTION_H = 38  # an answer's question, down to the top of its number

PANEL_H = 900  # slide one's photo panel, at the top of the slide
PANEL_FADE = 0.62  # opaque to here, then eased out to the ground
TOP_SCRIM = 150  # a short scrim under the wordmark

# Stats units; the page's dot is 5 (half a foot). 1.5x, so the dots read at
# feed size on a phone.
DOT_R = 7.5


def draw_wordmark(card: Image.Image) -> None:
    wordmark = Image.open(WORDMARK).convert("RGBA")
    wm_h = 40 * SCALE
    card.alpha_composite(
        wordmark.resize((round(wordmark.width * wm_h / wordmark.height), wm_h),
                        Image.Resampling.LANCZOS), (MARGIN * SCALE, (MARGIN - 4) * SCALE))


GAP_SCALE = 0.46  # an answer's gap, beside its number, at this share of its size
GAP_SPACE = 0.16  # the space before the gap, as a share of the number's size


def number_length(answer: dict, size: int) -> float:
    """The number's drawn width at a size, its gap included when it has one."""
    length = Font(DISPLAY_900, size).getlength(answer["number"])
    if "gap" in answer:
        gap_size = round(size * GAP_SCALE)
        length += size * GAP_SPACE + Font(DISPLAY_900, gap_size).getlength(answer["gap"])
    return length


def answer_sizes(answers: list[dict]) -> tuple[int, int, int]:
    """The number and words sizes the two answers share (one size per row
    across both, the share card's rule) and the block's height."""
    half = (COLUMN - 40) / 2
    number_size = 104
    while number_size > 48 and any(number_length(a, number_size) > half for a in answers):
        number_size -= 2
    words_size = min(fit(SANS_500, a["words"], 26, half, 14, load=Font).size for a in answers)
    return number_size, words_size, QUESTION_H + round(number_size * 0.92) + 14 + words_size + 6


def draw_answers(card: Image.Image, answers: list[dict], y: float) -> None:
    """The two answers side by side: the question tracked over the number
    (its gap beside it, smaller, when the answer carries one) over the
    words."""
    number_size, words_size, _ = answer_sizes(answers)
    draw = Draw(card)
    half = (COLUMN - 40) / 2
    q_font = Font(SANS_500, LABEL_SIZE)
    number_font = Font(DISPLAY_900, number_size)
    gap_font = Font(DISPLAY_900, round(number_size * GAP_SCALE))
    words_font = Font(SANS_500, words_size)
    for i, answer in enumerate(answers):
        x = MARGIN + i * (half + 40)
        draw_tracked(card, draw, answer["question"], q_font, x, y, LABEL_SIZE * 0.18, QUESTION_OPACITY, pen=Draw)
        number_y = y + QUESTION_H - round(number_size * 0.14)
        draw.text((x, number_y), answer["number"], font=number_font, fill=INK)
        if "gap" in answer:
            # On the number's baseline ("ls": left, baseline).
            baseline = number_y + number_font.getmetrics()[0]
            gap_x = x + number_font.getlength(answer["number"]) + number_size * GAP_SPACE
            draw.text((gap_x, baseline), answer["gap"], font=gap_font, fill=WORDS + (255,), anchor="ls")
        draw.text((x, y + QUESTION_H + round(number_size * 0.92) + 14), answer["words"],
                  font=words_font, fill=WORDS + (255,))


def compose_game(spec: dict) -> Image.Image:
    card = radial_ground(CANVAS).convert("RGBA")
    photo = Image.open(Path("public") / spec["photo"]["path"]).convert("RGBA")
    panel = monochrome(cover_crop(photo, (W * SCALE, PANEL_H * SCALE), spec["photo"]["position"])).convert("RGBA")
    fade = Image.new("L", (1, PANEL_H))
    px = fade.load()
    for y in range(PANEL_H):
        t = y / (PANEL_H - 1)
        a = 1.0 if t < PANEL_FADE else 1 - ((t - PANEL_FADE) / (1 - PANEL_FADE))
        px[0, y] = round(255 * (a * a if t >= PANEL_FADE else 1.0))
    panel.putalpha(fade.resize(panel.size, Image.Resampling.BILINEAR))
    card.alpha_composite(panel, (0, 0))
    scrim = Image.new("L", (1, TOP_SCRIM))
    sp = scrim.load()
    for y in range(TOP_SCRIM):
        f = 1 - y / (TOP_SCRIM - 1)
        sp[0, y] = round(255 * 0.38 * f * f)
    layer = Image.new("RGBA", (W * SCALE, TOP_SCRIM * SCALE), (0, 0, 0, 0))
    layer.putalpha(scrim.resize(layer.size, Image.Resampling.BILINEAR))
    card.alpha_composite(layer, (0, 0))
    draw_wordmark(card)

    # The text block sits on the bottom margin, with room beneath it for the
    # credit line.
    draw = Draw(card)
    score_font = fit(DISPLAY_900, spec["score"], 150, COLUMN, 72, load=Font)
    score_h = round(score_font.size * 0.92)
    _, _, answers_h = answer_sizes(spec["answers"])
    block_h = 26 + 30 + score_h + 40 + answers_h
    y = H - MARGIN - 26 - block_h
    draw_tracked(card, draw, spec["kicker"], Font(SANS_500, KICKER_SIZE), MARGIN, y,
                 KICKER_SIZE * 0.18, KICKER_OPACITY, pen=Draw)
    y += 26 + 30
    draw.text((MARGIN, y - round(score_font.size * 0.14)), spec["score"], font=score_font, fill=INK)
    y += score_h + 40
    draw_answers(card, spec["answers"], y)

    # The credit, haloed so it reads over any part of the frame.
    credit = spec["photo"]["credit"]
    credit_font = Font(SANS_500, LABEL_SIZE)
    draw.text((W - MARGIN - credit_font.getlength(credit), H - MARGIN + 4), credit,
              font=credit_font, fill=INK + (215,), stroke_width=2, stroke_fill=(0, 0, 0, 200))
    return card


def on_court(shot: dict) -> bool:
    return COURT_MIN_X <= shot["x"] <= COURT_MAX_X and COURT_MIN_Y <= shot["y"] <= COURT_MAX_Y


def compose_chart(spec: dict) -> Image.Image:
    card = radial_ground(CANVAS).convert("RGBA")
    draw_wordmark(card)
    draw = Draw(card)

    # Top block: the kicker, his name, his box line.
    y = 168
    draw_tracked(card, draw, spec["kicker"], Font(SANS_500, KICKER_SIZE), MARGIN, y,
                 KICKER_SIZE * 0.18, KICKER_OPACITY, pen=Draw)
    y += 26 + 26
    name = spec["name"].upper()
    name_font = fit(DISPLAY_900, name, 112, COLUMN, 60, load=Font)
    draw.text((MARGIN, y - round(name_font.size * 0.14)), name, font=name_font, fill=INK)
    y += round(name_font.size * 0.92) + 22
    line_font = fit(SANS_500, spec["line"], 26, COLUMN, 16, load=Font)
    draw.text((MARGIN, y), spec["line"], font=line_font, fill=WORDS + (255,))
    top_end = y + line_font.size + 30

    # Bottom block: his two answers.
    _, _, answers_h = answer_sizes(spec["answers"])
    answers_y = H - MARGIN - answers_h
    draw_answers(card, spec["answers"], answers_y)

    # The court between them, as wide as fits, with a legend row beneath.
    legend_h = 44
    room = answers_y - 40 - legend_h - top_end
    per_unit_h = (COURT_MAX_Y - COURT_MIN_Y + 2 * PAD) / (COURT_MAX_X - COURT_MIN_X + 2 * PAD)
    width = min(COLUMN, room / per_unit_h)
    court = Court(left=(W - width) / 2, top=top_end, width=width)
    draw_court(card, court, [], pen=Draw)  # the card's lines; the dots are drawn larger here
    dots = Image.new("RGBA", card.size, (0, 0, 0, 0))
    dd = Draw(dots)
    r = DOT_R * court.scale
    shots = [s for s in spec["shots"] if on_court(s)]
    for shot in sorted(shots, key=lambda s: s["made"]):  # misses first, makes on top
        sx, sy = court.xy(shot["x"], shot["y"])
        if "game" in shot:
            draw_pair_dot(dd, sx, sy, r, shot["made"], shot["game"])
        elif shot["made"]:
            dd.ellipse([sx - r, sy - r, sx + r, sy + r], fill=ACCENT + (217,), outline=BG + (255,), width=2)
        else:
            dd.ellipse([sx - r, sy - r, sx + r, sy + r], outline=MUTED + (170,), width=3)
    card.alpha_composite(dots)

    highlight = spec.get("highlight")
    if highlight is not None:
        draw_highlight(card, court, highlight)
    if "games" in spec:
        draw_pair_legend(card, court, spec["games"])
    else:
        draw_legend(card, court)
    return card


PAIR_COLORS = (INK, ACCENT)  # the earlier game, the later


def draw_pair_dot(draw: Draw, x: float, y: float, r: float, made: bool, game: int) -> None:
    color = PAIR_COLORS[game]
    if made:
        draw.ellipse([x - r, y - r, x + r, y + r], fill=color + (230,), outline=BG + (255,), width=2)
    else:
        draw.ellipse([x - r, y - r, x + r, y + r], outline=color + (190,), width=3)


def draw_pair_legend(card: Image.Image, court: Court, games: list[str]) -> None:
    """Each game's color at the left, what filled and ringed mean at the right."""
    layer = Image.new("RGBA", card.size, (0, 0, 0, 0))
    draw = Draw(layer)
    font = Font(SANS_500, LABEL_SIZE)
    r = DOT_R * court.scale
    y = court.top + court.height + 25
    x = court.left + 6 + r
    for game, matchup in enumerate(games):
        draw_pair_dot(draw, x, y, r, True, game)
        draw.text((x + r + 10, y), matchup, font=font, fill=WORDS + (255,), anchor="lm")
        x += r + 10 + font.getlength(matchup) + 28 + r
    draw.text((court.xy(COURT_MAX_X, 0)[0], y), "filled made, ringed missed", font=font,
              fill=WORDS + (255,), anchor="rm")
    card.alpha_composite(layer)


def draw_highlight(card: Image.Image, court: Court, shot: dict) -> None:
    """An ink ring around one shot's dot and its label beside it."""
    if not on_court(shot):
        sys.exit(f"the highlighted shot at ({shot['x']}, {shot['y']}) is off the court the slide draws")
    x, y = court.xy(shot["x"], shot["y"])
    ring = DOT_R * court.scale * 1.9
    layer = Image.new("RGBA", card.size, (0, 0, 0, 0))
    ld = Draw(layer)
    ld.ellipse([x - ring, y - ring, x + ring, y + ring], outline=INK + (255,), width=3)
    ld.text((x + ring + 10, y), shot["label"], font=Font(SANS_500, MARK_SIZE), fill=INK + (255,), anchor="lm",
            stroke_width=3, stroke_fill=BG + (255,))
    card.alpha_composite(layer)


def draw_legend(card: Image.Image, court: Court) -> None:
    draw = Draw(card)
    font = Font(SANS_500, LABEL_SIZE)
    y = court.top + court.height + 25
    r = DOT_R * court.scale
    x = court.left + 6
    draw.ellipse([x, y - r, x + 2 * r, y + r], fill=ACCENT + (217,), outline=BG + (255,))
    draw.text((x + 2 * r + 10, y), "made", font=font, fill=WORDS + (255,), anchor="lm")
    x += 2 * r + 10 + font.getlength("made") + 28
    draw.ellipse([x, y - r, x + 2 * r, y + r], outline=MUTED + (170,), width=3)
    draw.text((x + 2 * r + 10, y), "missed", font=font, fill=WORDS + (255,), anchor="lm")


def draw_arrow(draw: Draw, x: float, y: float, up: bool) -> None:
    """An axis arrow centered on (x, y); the webfont subset has none."""
    n, h = 9, 6
    lines = ([(x, y + n), (x, y - n)], [(x - h, y - n + h), (x, y - n), (x + h, y - n + h)]) if up else (
        [(x - n, y), (x + n, y)], [(x + n - h, y - h), (x + n, y), (x + n - h, y + h)])
    for line in lines:
        draw.line(line, fill=WORDS + (255,), width=2, joint="curve")


RANK_LINE_H = 27  # one line of a season rank
PAIR_ROW_H = 78  # one game's row under a pair's question


def draw_pair(card: Image.Image, pair: list[dict], y: float) -> None:
    """Two games' answers: each question over a row per game, the number with
    the matchup and the answer's words beside it."""
    draw = Draw(card)
    half = (COLUMN - 40) / 2
    number_font = Font(DISPLAY_900, 64)
    rows = [row for question in pair for row in question["rows"]]
    text_x = max(number_font.getlength(row["number"]) for row in rows) + 20
    words_font = Font(SANS_500, min(fit(SANS_500, row["words"], 23, half - text_x, 14, load=Font).size for row in rows))
    for i, question in enumerate(pair):
        x = MARGIN + i * (half + 40)
        draw_tracked(card, draw, question["question"], Font(SANS_500, LABEL_SIZE), x, y,
                     LABEL_SIZE * 0.18, QUESTION_OPACITY, pen=Draw)
        for j, row in enumerate(question["rows"]):
            mid = y + QUESTION_H + PAIR_ROW_H * (j + 0.5)
            draw.text((x, mid), row["number"], font=number_font, fill=INK, anchor="lm")
            draw.text((x + text_x, mid - 15), row["game"], font=Font(SANS_500, LABEL_SIZE), fill=INK + (255,), anchor="lm")
            draw.text((x + text_x, mid + 12), row["words"], font=words_font, fill=WORDS + (255,), anchor="lm")


def draw_dot_labels(layer: Image.Image, dots: list[tuple[float, float, dict]], plot: tuple[float, ...]) -> None:
    """Each lit dot's matchup beside it, on the first side (right, left,
    above, below) where it touches no dot, no other label, and no edge."""
    draw = Draw(layer)
    font = Font(SANS_500, MARK_SIZE)
    left, top, right, bottom = plot
    taken = []
    for px, py, dot in dots:
        r = 24 if dot["tonight"] else 9  # a lit dot's ring included
        taken.append((px - r, py - r, px + r, py + r))
    for px, py, dot in dots:
        if "label" not in dot:
            continue
        w, h, off = font.getlength(dot["label"]), 24, 34
        spots = [(px + off, py - h / 2), (px - off - w, py - h / 2),
                 (px - w / 2, py - off - h), (px - w / 2, py + off)]
        for lx, ly in spots:
            box = (lx - 4, ly - 2, lx + w + 4, ly + h + 2)
            inside = box[0] > left and box[1] > top + 44 and box[2] < right and box[3] < bottom - 44
            if inside and not any(box[0] < t[2] and t[0] < box[2] and box[1] < t[3] and t[1] < box[3] for t in taken):
                break
        else:
            sys.exit(f"no clear spot beside the dot for its label: {dot['label']}")
        taken.append(box)
        draw.text((lx, ly + h / 2), dot["label"], font=font, fill=INK + (255,), anchor="lm",
                  stroke_width=3, stroke_fill=BG + (255,))


def compose_quadrant(spec: dict) -> Image.Image:
    card = radial_ground(CANVAS).convert("RGBA")
    draw_wordmark(card)
    draw = Draw(card)

    # Top block, the chart slide's: the kicker, the title, the note.
    y = 168
    draw_tracked(card, draw, spec["kicker"], Font(SANS_500, KICKER_SIZE), MARGIN, y,
                 KICKER_SIZE * 0.18, KICKER_OPACITY, pen=Draw)
    y += 26 + 26
    title = spec["title"].upper()
    title_font = fit(DISPLAY_900, title, 112, COLUMN, 60, load=Font)
    draw.text((MARGIN, y - round(title_font.size * 0.14)), title, font=title_font, fill=INK)
    y += round(title_font.size * 0.92) + 22
    if "note" in spec:
        note_font = fit(SANS_500, spec["note"], 26, COLUMN, 16, load=Font)
        draw.text((MARGIN, y), spec["note"], font=note_font, fill=WORDS + (255,))
        y += note_font.size + 30

    # Bottom block: the two answers, each over its season rank, or a pair's
    # rows.
    if "pair" in spec:
        answers_y = H - MARGIN - QUESTION_H - PAIR_ROW_H * len(spec["pair"][0]["rows"])
        draw_pair(card, spec["pair"], answers_y)
    else:
        answers = spec["answers"]
        _, _, answers_h = answer_sizes(answers)
        half = (COLUMN - 40) / 2
        ranks = [a["rank"] for a in answers if "rank" in a]
        rank_font = Font(SANS_500, LABEL_SIZE)
        # Too long for its column, a rank breaks before "of 33 games", and
        # its neighbor breaks with it.
        broken = any(rank_font.getlength(r) > half for r in ranks)
        rank_lines = 2 if broken else 1
        rank_h = 10 + RANK_LINE_H * rank_lines - (RANK_LINE_H - LABEL_SIZE) if ranks else 0
        answers_y = H - MARGIN - answers_h - rank_h
        draw_answers(card, answers, answers_y)
        for i, answer in enumerate(answers):
            if "rank" in answer:
                head, of, games = answer["rank"].rpartition(" of ")
                lines = [head, of.lstrip() + games] if broken else [answer["rank"]]
                for j, line in enumerate(lines):
                    draw.text((MARGIN + i * (half + 40), answers_y + answers_h + 10 + RANK_LINE_H * j), line,
                              font=rank_font, fill=INK + (255,))

    # The plot between them: the vertical axis's words above, the
    # horizontal's and the legend beneath.
    small = Font(SANS_500, LABEL_SIZE)
    draw_arrow(draw, MARGIN + 7, y + 14, up=True)
    draw.text((MARGIN + 24, y + 14), spec["axes"]["y"], font=small, fill=WORDS + (255,), anchor="lm")
    left, top, right, bottom = MARGIN, y + 38, W - MARGIN, answers_y - 80
    layer = Image.new("RGBA", card.size, (0, 0, 0, 0))
    ld = Draw(layer)
    mid_x, mid_y = (left + right) / 2, (top + bottom) / 2
    for corner in spec["lit"]:
        east, north = (side == "up" for side in corner.split("-"))
        ld.rectangle([mid_x if east else left, top if north else mid_y,
                      right if east else mid_x, mid_y if north else bottom], fill=ACCENT + (26,))
    ld.rectangle([left, top, right, bottom], outline=INK + (50,), width=2)
    ld.line([(mid_x, top), (mid_x, bottom)], fill=INK + (90,), width=2)
    ld.line([(left, mid_y), (right, mid_y)], fill=INK + (90,), width=2)

    # Symmetric about zero, with GameQuadrant's floors and headroom.
    x_max = max(0.1, *(abs(d["x"]) for d in spec["dots"])) * 1.15
    y_max = max(0.3, *(abs(d["y"]) for d in spec["dots"])) * 1.1
    placed = []
    for dot in sorted(spec["dots"], key=lambda d: d["tonight"]):  # this game on top
        px = mid_x + dot["x"] / x_max * (right - left) / 2
        py = mid_y - dot["y"] / y_max * (bottom - top) / 2
        placed.append((px, py, dot))
        r = 17 if dot["tonight"] else 9
        fill = ACCENT + (255,) if dot["tonight"] else MUTED + (190,)
        ld.ellipse([px - r, py - r, px + r, py + r], fill=fill, outline=BG + (255,), width=2)
        if dot["tonight"]:
            ld.ellipse([px - r - 7, py - r - 7, px + r + 7, py + r + 7], outline=INK + (255,), width=3)
    draw_dot_labels(layer, placed, (left, top, right, bottom))
    card.alpha_composite(layer)

    corner_font = Font(SANS_500, MARK_SIZE)
    for key, label in spec["corners"].items():
        is_east, is_north = (side == "up" for side in key.split("-"))
        draw.text((right - 16 if is_east else left + 16, top + 12 if is_north else bottom - 12), label,
                  font=corner_font, fill=(INK if key in spec["lit"] else WORDS) + (255,),
                  anchor=("r" if is_east else "l") + ("a" if is_north else "d"))

    # Beneath: the legend at the left, the horizontal axis's words at the right.
    row = bottom + 28  # the row's middle
    x = left + 9
    draw.ellipse([x - 9, row - 9, x + 9, row + 9], fill=ACCENT + (255,))
    draw.text((x + 18, row), spec["legend"]["tonight"], font=small, fill=WORDS + (255,), anchor="lm")
    x += 18 + small.getlength(spec["legend"]["tonight"]) + 34
    draw.ellipse([x - 7, row - 7, x + 7, row + 7], fill=MUTED + (190,))
    draw.text((x + 16, row), spec["legend"]["season"], font=small, fill=WORDS + (255,), anchor="lm")
    draw_arrow(draw, right - 9, row, up=False)
    draw.text((right - 28, row), spec["axes"]["x"], font=small, fill=WORDS + (255,), anchor="rm")
    return card


def draw_zones(card: Image.Image, court: Court, shades: dict[str, int]) -> None:
    """The six zone regions in zoneRegions' painter order, each in the accent
    at its shade: ImageDraw overwrites on a layer, so an inner region
    replaces the one beneath it and never adds to it."""
    layer = Image.new("RGBA", card.size, (0, 0, 0, 0))
    draw = Draw(layer)

    def fill(zone: str):
        return ACCENT + (shades[zone],)

    draw.rectangle([*court.xy(COURT_MIN_X, COURT_MIN_Y), *court.xy(COURT_MAX_X, COURT_MAX_Y)],
                   fill=fill("Above the Break 3"))
    draw.rectangle([*court.xy(COURT_MIN_X, COURT_MIN_Y), *court.xy(-220, CORNER_ARC_JUNCTION_Y)],
                   fill=fill("Left Corner 3"))
    draw.rectangle([*court.xy(220, COURT_MIN_Y), *court.xy(COURT_MAX_X, CORNER_ARC_JUNCTION_Y)],
                   fill=fill("Right Corner 3"))
    start = math.atan2(CORNER_ARC_JUNCTION_Y, 220)
    arc = [start + (math.pi - 2 * start) * i / 120 for i in range(121)]
    draw.polygon([court.xy(-220, COURT_MIN_Y), court.xy(220, COURT_MIN_Y),
                  *(court.xy(237.5 * math.cos(a), 237.5 * math.sin(a)) for a in arc)],
                 fill=fill("Mid-Range"))
    draw.rectangle([*court.xy(-80, COURT_MIN_Y), *court.xy(80, COURT_MIN_Y + 190)],
                   fill=fill("In The Paint (Non-RA)"))
    draw.ellipse(court.box(0, 0, 40), fill=fill("Restricted Area"))
    card.alpha_composite(layer)


SHADE_MIN, SHADE_MAX = 14, 170  # a zone's accent alpha, least to most valuable
DIET_MIN_DEPTH = 300  # stats units; the arc's top is at 237.5


def compose_diet(spec: dict) -> Image.Image:
    card = radial_ground(CANVAS).convert("RGBA")
    draw_wordmark(card)
    draw = Draw(card)

    # Top block, the chart slide's: the kicker, the title, the note.
    y = 168
    draw_tracked(card, draw, spec["kicker"], Font(SANS_500, KICKER_SIZE), MARGIN, y,
                 KICKER_SIZE * 0.18, KICKER_OPACITY, pen=Draw)
    y += 26 + 26
    title = spec["title"].upper()
    title_font = fit(DISPLAY_900, title, 112, COLUMN, 60, load=Font)
    draw.text((MARGIN, y - round(title_font.size * 0.14)), title, font=title_font, fill=INK)
    y += round(title_font.size * 0.92) + 22
    note_font = fit(SANS_500, spec["note"], 26, COLUMN, 16, load=Font)
    draw.text((MARGIN, y), spec["note"], font=note_font, fill=WORDS + (255,))
    top_end = y + note_font.size + 22

    rows = spec["rows"]
    low, high = min(r["worth"] for r in rows), max(r["worth"] for r in rows)

    def shade(row: dict) -> int:
        return round(SHADE_MIN + (SHADE_MAX - SHADE_MIN) * (row["worth"] - low) / (high - low))

    # Bottom block: the rows, then what the whole diet is worth.
    row_h, head_h, total_h = 41, 36, 62
    table_y = H - MARGIN - total_h - row_h * len(rows)
    head = Font(SANS_500, LABEL_SIZE)
    text = Font(SANS_500, 24)
    worth_x, bar_x, bar_end = MARGIN + 400, MARGIN + 452, W - MARGIN - 178
    team_x, league_x = W - MARGIN - 92, W - MARGIN
    longest = max(max(r["share"], r["leagueShare"]) for r in rows)
    heads_y = table_y - head_h + 4
    draw.text((worth_x, heads_y), spec["heads"]["worth"], font=head, fill=WORDS + (255,), anchor="ra")
    draw.text((bar_x, heads_y), spec["heads"]["share"], font=head, fill=WORDS + (255,))
    draw.text((team_x, heads_y), spec["heads"]["team"], font=head, fill=INK + (255,), anchor="ra")
    draw.text((league_x, heads_y), spec["heads"]["league"], font=head, fill=WORDS + (255,), anchor="ra")
    layer = Image.new("RGBA", card.size, (0, 0, 0, 0))
    ld = Draw(layer)
    for i, row in enumerate(rows):
        mid = table_y + row_h * i + row_h / 2
        ld.rectangle([MARGIN, mid - 11, MARGIN + 22, mid + 11], fill=ACCENT + (shade(row),), outline=INK + (110,))
        ld.text((MARGIN + 38, mid), row["label"], font=text, fill=INK + (255,), anchor="lm")
        ld.text((worth_x, mid), row["worthText"], font=text, fill=WORDS + (255,), anchor="rm")
        unit = (bar_end - bar_x) / longest
        ld.rectangle([bar_x, mid - 9, bar_x + row["share"] * unit, mid + 9], fill=INK + (225,))
        tick = bar_x + row["leagueShare"] * unit
        ld.rectangle([tick - 3, mid - 16, tick + 3, mid + 16], fill=MUTED + (255,), outline=BG + (255,))
        ld.text((team_x, mid), row["shareText"], font=text, fill=INK + (255,), anchor="rm")
        ld.text((league_x, mid), row["leagueText"], font=text, fill=WORDS + (255,), anchor="rm")
    card.alpha_composite(layer)
    rule_y = table_y + row_h * len(rows) + 10
    draw.line([(MARGIN, rule_y), (W - MARGIN, rule_y)], fill=(70, 72, 80, 255), width=1)
    total = spec["total"]
    base = H - MARGIN - 6
    draw.text((MARGIN, base), total["label"], font=text, fill=INK, anchor="ls")
    words_w = text.getlength(total["words"])
    draw.text((W - MARGIN, base), total["words"], font=text, fill=WORDS + (255,), anchor="rs")
    draw.text((W - MARGIN - words_w - 12, base), total["number"], font=Font(DISPLAY_900, 40), fill=INK, anchor="rs")

    # The court between them, with the made and missed key beneath. It stops
    # past the deepest shot: the rest of the half court is shaded like any
    # three, and drawn empty it outweighed the zones the shots came from.
    legend_h = 42
    room = table_y - head_h - 14 - legend_h - top_end
    shots = [s for s in spec["shots"] if on_court(s)]
    depth = min(COURT_MAX_Y, max(DIET_MIN_DEPTH, *(s["y"] + 25 for s in shots)))
    per_unit_h = (depth - COURT_MIN_Y + PAD) / (COURT_MAX_X - COURT_MIN_X + 2 * PAD)
    width = min(COLUMN, room / per_unit_h)
    # Its top padding goes under the note, so the baseline sits at top_end.
    scale = width / (COURT_MAX_X - COURT_MIN_X + 2 * PAD)
    court = Court(left=(W - width) / 2, top=top_end - PAD * scale, width=width)
    left, right = court.xy(COURT_MIN_X, 0)[0], court.xy(COURT_MAX_X, 0)[0]
    bottom = round(court.xy(0, depth)[1])
    floor = Image.new("RGBA", card.size, (0, 0, 0, 0))
    draw_zones(floor, court, {zone: shade(row) for row in rows for zone in row["zones"]})
    draw_court(floor, court, [], pen=Draw)
    card.alpha_composite(floor.crop((0, 0, floor.width, bottom * SCALE)))
    # The accent is the zones' here, so the dots are ink.
    dots = Image.new("RGBA", card.size, (0, 0, 0, 0))
    dd = Draw(dots)
    r = DOT_R * court.scale
    for shot in sorted(shots, key=lambda s: s["made"]):  # misses first, makes on top
        sx, sy = court.xy(shot["x"], shot["y"])
        draw_diet_dot(dd, sx, sy, r, shot["made"])
    key_font = Font(SANS_500, LABEL_SIZE)
    key_y = bottom + 24
    x = left + r
    for made, word in ((True, "made"), (False, "missed")):
        draw_diet_dot(dd, x, key_y, r, made)
        dd.text((x + r + 10, key_y), word, font=key_font, fill=WORDS + (255,), anchor="lm")
        x += r + 10 + key_font.getlength(word) + 28 + r
    dd.text((right, key_y), "brighter zones are worth more", font=key_font,
            fill=WORDS + (255,), anchor="rm")
    card.alpha_composite(dots)
    return card


def draw_diet_dot(draw: Draw, x: float, y: float, r: float, made: bool) -> None:
    if made:
        draw.ellipse([x - r, y - r, x + r, y + r], fill=INK + (245,), outline=BG + (255,), width=2)
    else:
        draw.ellipse([x - r, y - r, x + r, y + r], outline=INK + (165,), width=2)


COMPOSERS = {"game": compose_game, "chart": compose_chart, "quadrant": compose_quadrant, "diet": compose_diet}


def main() -> None:
    specs = read_specs(sys.stdin)
    for asset in (DISPLAY_900, SANS_500, WORDMARK):
        if not asset.exists():
            sys.exit(f"missing asset: {asset} (run npm install?)")
    for spec in specs:
        out = Path(spec["out"])
        out.parent.mkdir(parents=True, exist_ok=True)
        finish(COMPOSERS[spec["kind"]](spec)).save(out, format="PNG", optimize=True)
        print(f"{W}x{H} -> {out.as_posix()} ({out.stat().st_size:,} bytes)")


if __name__ == "__main__":
    main()
