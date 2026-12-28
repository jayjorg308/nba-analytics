"""Drawing at SCALE times a slide's size, in the slide's own coordinates.

PIL draws shapes with no antialiasing and sets a font's glyphs on whole
pixels, so at a slide's final size its arcs step, its dots are lumpy, and its
letters space unevenly. A composer draws on a canvas SCALE times as large
through Draw and Font, which take and return slide units, and `finish`
reduces it. The slide keeps its size: Instagram reduces anything wider than
1080 itself, so a larger file would only hand it that step.
"""

from __future__ import annotations

import io
from functools import lru_cache
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

from card_common import woff_to_sfnt

SCALE = 4


@lru_cache(maxsize=None)
def _sfnt(woff_path: Path) -> bytes:
    return woff_to_sfnt(woff_path.read_bytes())


class Font:
    """A font at a slide-unit size, measured in slide units."""

    def __init__(self, woff_path: Path, size: int):
        self.size = size
        self.drawn = ImageFont.truetype(io.BytesIO(_sfnt(woff_path)), size * SCALE)

    def getlength(self, text: str) -> float:
        return self.drawn.getlength(text) / SCALE

    def getmetrics(self) -> tuple[float, float]:
        ascent, descent = self.drawn.getmetrics()
        return ascent / SCALE, descent / SCALE


class Draw:
    """The ImageDraw calls the slides make, in slide units. Boxes keep PIL's
    inclusive far edge. Rectangles and level or plumb lines are set on whole
    slide pixels, so they reduce to clean edges and not to a blurred one."""

    def __init__(self, canvas: Image.Image):
        self._draw = ImageDraw.Draw(canvas)

    def text(self, xy, text, *, font: Font, fill, anchor=None, stroke_width=0, stroke_fill=None) -> None:
        self._draw.text((xy[0] * SCALE, xy[1] * SCALE), text, font=font.drawn, fill=fill, anchor=anchor,
                        stroke_width=stroke_width * SCALE, stroke_fill=stroke_fill)

    def textlength(self, text: str, *, font: Font) -> float:
        return font.getlength(text)

    def rectangle(self, box, *, fill=None, outline=None, width=1) -> None:
        self._draw.rectangle(self._box([round(v) for v in box]), fill=fill, outline=outline, width=width * SCALE)

    def ellipse(self, box, *, fill=None, outline=None, width=1) -> None:
        self._draw.ellipse(self._box(box), fill=fill, outline=outline, width=width * SCALE)

    def arc(self, box, start, end, *, fill, width=1) -> None:
        self._draw.arc(self._box(box), start, end, fill=fill, width=width * SCALE)

    def polygon(self, points, *, fill) -> None:
        self._draw.polygon([(x * SCALE, y * SCALE) for x, y in points], fill=fill)

    def line(self, points, *, fill, width=1, joint=None) -> None:
        if len({x for x, _ in points}) == 1 or len({y for _, y in points}) == 1:
            points = [(round(x), round(y)) for x, y in points]
        # An odd width is centered on its pixel, an even one on the edge
        # between two.
        shift = SCALE / 2 if width % 2 else 0
        self._draw.line([(x * SCALE + shift, y * SCALE + shift) for x, y in points],
                        fill=fill, width=width * SCALE, joint=joint)

    @staticmethod
    def _box(box) -> list[float]:
        x0, y0, x1, y1 = box
        return [x0 * SCALE, y0 * SCALE, x1 * SCALE + SCALE - 1, y1 * SCALE + SCALE - 1]


def finish(canvas: Image.Image) -> Image.Image:
    """The canvas at the slide's size, opaque."""
    size = (canvas.width // SCALE, canvas.height // SCALE)
    return canvas.convert("RGB").resize(size, Image.Resampling.LANCZOS)
