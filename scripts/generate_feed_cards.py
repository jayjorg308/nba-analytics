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
past half court) are skipped, never clamped, as on the page.

Driven by scripts/generate-feed-cards.ts, which builds every number from the
committed payloads; specs arrive as JSON on stdin:
  [{"kind": "game", "out", "kicker", "score",
    "answers": [{"question", "number", "gap"?, "words"}],
    "photo": {"path", "position", "credit"}},
   {"kind": "chart", "out", "kicker", "name", "line", "answers": [...],
    "shots": [{"x", "y", "made"}], "highlight"?: {"x", "y", "label"}}]
"""

from __future__ import annotations

import sys
from pathlib import Path

from PIL import Image, ImageDraw

from card_common import (
    DISPLAY_900,
    INK,
    SANS_500,
    WORDMARK,
    draw_tracked,
    load_font,
    monochrome,
    radial_ground,
    read_specs,
)
from generate_game_cards import (
    ACCENT,
    BG,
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

W, H = 1080, 1350
COLUMN = W - 2 * MARGIN

PANEL_H = 900  # slide one's photo panel, at the top of the slide
PANEL_FADE = 0.62  # opaque to here, then eased out to the ground
TOP_SCRIM = 150  # a short scrim under the wordmark

# Stats units; the page's dot is 5 (half a foot). 1.5x, so the dots read at
# feed size on a phone.
DOT_R = 7.5


def draw_wordmark(card: Image.Image) -> None:
    wordmark = Image.open(WORDMARK).convert("RGBA")
    wm_h = 40
    card.alpha_composite(
        wordmark.resize((round(wordmark.width * wm_h / wordmark.height), wm_h),
                        Image.Resampling.LANCZOS), (MARGIN, MARGIN - 4))


GAP_SCALE = 0.46  # an answer's gap, beside its number, at this share of its size
GAP_SPACE = 0.16  # the space before the gap, as a share of the number's size


def number_length(answer: dict, size: int) -> float:
    """The number's drawn width at a size, its gap included when it has one."""
    length = load_font(DISPLAY_900, size).getlength(answer["number"])
    if "gap" in answer:
        gap_size = round(size * GAP_SCALE)
        length += size * GAP_SPACE + load_font(DISPLAY_900, gap_size).getlength(answer["gap"])
    return length


def answer_sizes(answers: list[dict]) -> tuple[int, int, int]:
    """The number and words sizes the two answers share (one size per row
    across both, the share card's rule) and the block's height."""
    half = (COLUMN - 40) / 2
    number_size = 104
    while number_size > 48 and any(number_length(a, number_size) > half for a in answers):
        number_size -= 2
    words_size = min(fit(SANS_500, a["words"], 26, half, 14).size for a in answers)
    return number_size, words_size, 34 + round(number_size * 0.92) + 14 + words_size + 6


def draw_answers(card: Image.Image, answers: list[dict], y: float) -> None:
    """The two answers side by side: the question tracked over the number
    (its gap beside it, smaller, when the answer carries one) over the
    words."""
    number_size, words_size, _ = answer_sizes(answers)
    draw = ImageDraw.Draw(card)
    half = (COLUMN - 40) / 2
    q_font = load_font(SANS_500, 17)
    number_font = load_font(DISPLAY_900, number_size)
    gap_font = load_font(DISPLAY_900, round(number_size * GAP_SCALE))
    words_font = load_font(SANS_500, words_size)
    for i, answer in enumerate(answers):
        x = MARGIN + i * (half + 40)
        draw_tracked(card, draw, answer["question"], q_font, x, y, 17 * 0.22, 0.75)
        number_y = y + 34 - round(number_size * 0.14)
        draw.text((x, number_y), answer["number"], font=number_font, fill=INK)
        if "gap" in answer:
            # On the number's baseline ("ls": left, baseline).
            baseline = number_y + number_font.getmetrics()[0]
            gap_x = x + number_font.getlength(answer["number"]) + number_size * GAP_SPACE
            draw.text((gap_x, baseline), answer["gap"], font=gap_font, fill=MUTED + (255,), anchor="ls")
        draw.text((x, y + 34 + round(number_size * 0.92) + 14), answer["words"],
                  font=words_font, fill=MUTED + (255,))


def compose_game(spec: dict) -> Image.Image:
    card = radial_ground((W, H)).convert("RGBA")
    photo = Image.open(Path("public") / spec["photo"]["path"]).convert("RGBA")
    panel = monochrome(cover_crop(photo, (W, PANEL_H), spec["photo"]["position"])).convert("RGBA")
    fade = Image.new("L", (1, PANEL_H))
    px = fade.load()
    for y in range(PANEL_H):
        t = y / (PANEL_H - 1)
        a = 1.0 if t < PANEL_FADE else 1 - ((t - PANEL_FADE) / (1 - PANEL_FADE))
        px[0, y] = round(255 * (a * a if t >= PANEL_FADE else 1.0))
    panel.putalpha(fade.resize((W, PANEL_H), Image.Resampling.BILINEAR))
    card.alpha_composite(panel, (0, 0))
    scrim = Image.new("L", (1, TOP_SCRIM))
    sp = scrim.load()
    for y in range(TOP_SCRIM):
        f = 1 - y / (TOP_SCRIM - 1)
        sp[0, y] = round(255 * 0.38 * f * f)
    layer = Image.new("RGBA", (W, TOP_SCRIM), (0, 0, 0, 0))
    layer.putalpha(scrim.resize((W, TOP_SCRIM), Image.Resampling.BILINEAR))
    card.alpha_composite(layer, (0, 0))
    draw_wordmark(card)

    # The text block sits on the bottom margin, with room beneath it for the
    # credit line.
    draw = ImageDraw.Draw(card)
    score_font = fit(DISPLAY_900, spec["score"], 150, COLUMN, 72)
    score_h = round(score_font.size * 0.92)
    _, _, answers_h = answer_sizes(spec["answers"])
    block_h = 26 + 30 + score_h + 40 + answers_h
    y = H - MARGIN - 26 - block_h
    draw_tracked(card, draw, spec["kicker"], load_font(SANS_500, 20), MARGIN, y, 20 * 0.18, 0.85)
    y += 26 + 30
    draw.text((MARGIN, y - round(score_font.size * 0.14)), spec["score"], font=score_font, fill=INK)
    y += score_h + 40
    draw_answers(card, spec["answers"], y)

    # The credit, haloed so it reads over any part of the frame.
    credit = spec["photo"]["credit"]
    credit_font = load_font(SANS_500, 17)
    draw.text((W - MARGIN - credit_font.getlength(credit), H - MARGIN + 4), credit,
              font=credit_font, fill=INK + (215,), stroke_width=2, stroke_fill=(0, 0, 0, 200))
    return card


def on_court(shot: dict) -> bool:
    return COURT_MIN_X <= shot["x"] <= COURT_MAX_X and COURT_MIN_Y <= shot["y"] <= COURT_MAX_Y


def compose_chart(spec: dict) -> Image.Image:
    card = radial_ground((W, H)).convert("RGBA")
    draw_wordmark(card)
    draw = ImageDraw.Draw(card)

    # Top block: the kicker, his name, his box line.
    y = 168
    draw_tracked(card, draw, spec["kicker"], load_font(SANS_500, 20), MARGIN, y, 20 * 0.18, 0.85)
    y += 26 + 26
    name = spec["name"].upper()
    name_font = fit(DISPLAY_900, name, 112, COLUMN, 60)
    draw.text((MARGIN, y - round(name_font.size * 0.14)), name, font=name_font, fill=INK)
    y += round(name_font.size * 0.92) + 22
    line_font = fit(SANS_500, spec["line"], 26, COLUMN, 16)
    draw.text((MARGIN, y), spec["line"], font=line_font, fill=MUTED + (255,))
    top_end = y + line_font.size + 30

    # Bottom block: his two answers.
    _, _, answers_h = answer_sizes(spec["answers"])
    answers_y = H - MARGIN - answers_h
    draw_answers(card, spec["answers"], answers_y)

    # The court between them, as wide as fits, with a legend row beneath.
    legend_h = 40
    room = answers_y - 40 - legend_h - top_end
    per_unit_h = (COURT_MAX_Y - COURT_MIN_Y + 2 * PAD) / (COURT_MAX_X - COURT_MIN_X + 2 * PAD)
    width = min(COLUMN, room / per_unit_h)
    court = Court(left=(W - width) / 2, top=top_end, width=width)
    draw_court(card, court, [])  # the card's lines; the dots are drawn larger here
    dots = Image.new("RGBA", card.size, (0, 0, 0, 0))
    dd = ImageDraw.Draw(dots)
    r = DOT_R * court.scale
    shots = [s for s in spec["shots"] if on_court(s)]
    for shot in sorted(shots, key=lambda s: s["made"]):  # misses first, makes on top
        sx, sy = court.xy(shot["x"], shot["y"])
        if shot["made"]:
            dd.ellipse([sx - r, sy - r, sx + r, sy + r], fill=ACCENT + (217,), outline=BG + (255,), width=2)
        else:
            dd.ellipse([sx - r, sy - r, sx + r, sy + r], outline=MUTED + (170,), width=3)
    card.alpha_composite(dots)

    highlight = spec.get("highlight")
    if highlight is not None:
        draw_highlight(card, court, highlight)
    draw_legend(card, court)
    return card


def draw_highlight(card: Image.Image, court: Court, shot: dict) -> None:
    """An ink ring around one shot's dot and its label beside it."""
    if not on_court(shot):
        sys.exit(f"the highlighted shot at ({shot['x']}, {shot['y']}) is off the court the slide draws")
    x, y = court.xy(shot["x"], shot["y"])
    ring = DOT_R * court.scale * 1.9
    layer = Image.new("RGBA", card.size, (0, 0, 0, 0))
    ld = ImageDraw.Draw(layer)
    ld.ellipse([x - ring, y - ring, x + ring, y + ring], outline=INK + (255,), width=3)
    ld.text((x + ring + 10, y - 13), shot["label"], font=load_font(SANS_500, 20), fill=INK + (255,),
            stroke_width=3, stroke_fill=BG + (255,))
    card.alpha_composite(layer)


def draw_legend(card: Image.Image, court: Court) -> None:
    draw = ImageDraw.Draw(card)
    font = load_font(SANS_500, 18)
    y = court.top + court.height + 14
    r = DOT_R * court.scale
    x = court.left + 6
    draw.ellipse([x, y + 11 - r, x + 2 * r, y + 11 + r], fill=ACCENT + (217,), outline=BG + (255,))
    draw.text((x + 2 * r + 10, y), "made", font=font, fill=MUTED + (255,))
    x += 2 * r + 10 + font.getlength("made") + 28
    draw.ellipse([x, y + 11 - r, x + 2 * r, y + 11 + r], outline=MUTED + (170,), width=3)
    draw.text((x + 2 * r + 10, y), "missed", font=font, fill=MUTED + (255,))


COMPOSERS = {"game": compose_game, "chart": compose_chart}


def main() -> None:
    specs = read_specs(sys.stdin)
    for asset in (DISPLAY_900, SANS_500, WORDMARK):
        if not asset.exists():
            sys.exit(f"missing asset: {asset} (run npm install?)")
    for spec in specs:
        out = Path(spec["out"])
        out.parent.mkdir(parents=True, exist_ok=True)
        COMPOSERS[spec["kind"]](spec).convert("RGB").save(out, format="PNG", optimize=True)
        print(f"{W}x{H} -> {out.as_posix()} ({out.stat().st_size:,} bytes)")


if __name__ == "__main__":
    main()
