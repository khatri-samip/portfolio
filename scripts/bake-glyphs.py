"""Bakes the hero lettering to JSON so the browser never parses a font for the 3D scene.

Needs: pip install fonttools brotli skia-pathops
Run from the project root: python scripts/bake-glyphs.py

To change the hero words, edit ROWS (two lines, capitals) and run this again.
Keep an S somewhere: the About section draws it. Also update `heroWords` in
src/data/profile.js, which is used where 3D isn't available.
"""
import json
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.ttLib.removeOverlaps import removeOverlaps
from fontTools.pens.recordingPen import DecomposingRecordingPen

SRC = "node_modules/@fontsource-variable/anybody/files/anybody-latin-wdth-normal.woff2"
TRACK = 34
ROWS = ("NAMASTE", "WORLD")


def instance(width):
    font = instantiateVariableFont(TTFont(SRC), {"wdth": width, "wght": 900})
    removeOverlaps(font, glyphNames=[font.getBestCmap()[ord(c)] for c in set("".join(ROWS))])
    return font


def row(word, width):
    font = instance(width)
    glyphs, cmap = font.getGlyphSet(), font.getBestCmap()
    x, parts = 0, []
    for char in word:
        name = cmap[ord(char)]
        pen = DecomposingRecordingPen(glyphs)
        glyphs[name].draw(pen)
        cmds = []
        for op, pts in pen.value:
            if op == "moveTo":
                start = pts[0]
                cmds.append(["M", *map(round, start)])
            elif op == "lineTo":
                cmds.append(["L", *map(round, pts[0])])
            elif op == "qCurveTo":
                off, end = list(pts[:-1]), pts[-1] or pts[0]
                for i, c in enumerate(off):
                    nxt = end if i == len(off) - 1 else ((c[0] + off[i + 1][0]) / 2, (c[1] + off[i + 1][1]) / 2)
                    cmds.append(["Q", *map(round, (*c, *nxt))])
            elif op == "closePath":
                cmds.append(["Z"])
        g = font["glyf"][name]
        parts.append({"char": char, "x": round(x - g.xMin) if not parts else round(x), "cmds": cmds})
        if len(parts) == 1:
            x -= g.xMin
        end = x + g.xMax
        x += font["hmtx"][name][0] + TRACK
    return {"width": round(end), "glyphs": parts}


def match(word, target, lo, hi):
    """Find the width-axis value at which `word` sets to `target` units."""
    for _ in range(9):
        mid = (lo + hi) / 2
        lo, hi = (mid, hi) if row(word, mid)["width"] < target else (lo, mid)
    return row(word, (lo + hi) / 2), (lo + hi) / 2


out = {"cap": 1350}
# The shorter word sets the block's width; the longer one is fitted to it.
short, long = sorted(ROWS, key=len)
for key, axis in (("wide", 150), ("narrow", 78)):
    base = row(short, axis)
    fitted, fitted_axis = match(long, base["width"], 50, 150)
    print(key, base["width"], fitted["width"], round(fitted_axis, 1))
    out[key] = [base if word == short else fitted for word in ROWS]
json.dump(out, open("src/data/glyphs.json", "w"), separators=(",", ":"))
