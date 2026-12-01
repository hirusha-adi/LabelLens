"""Rebuilds the Material Symbols subset font, SymbolGlyphs.kt and ShapePoints.kt.

Needs FontTools. Run from android/ with the unmodified Material Symbols Rounded
variable font and codepoints in INPUT_DIR as symbols.ttf and symbols.codepoints:

  python tools/generate_symbols.py INPUT_DIR app/src/main/res/font app/src/main/kotlin/com/hirusha/labellens/ui/theme

Edit symbols.txt to include additional icons and shapes.json to change shape outlines.
Supplying an unzipped design project after INPUT_DIR also imports its icon names and shapes.
"""
import json, re, sys, glob, os
from pathlib import Path
from fontTools import subset

inputs = Path(__file__).resolve().parent
names = set((inputs / "symbols.txt").read_text().split())
shape_file = inputs / "shapes.json"
if len(sys.argv) == 5:
    fonts, design, out_res, out_kt = sys.argv[1:]
    shape_file = Path(design) / "assets" / "_shapes.json"
    for f in glob.glob(os.path.join(design, "LL*.html")):
        for m in re.finditer(r"Material Symbols Rounded'[^>]*>([a-z_0-9 ]*)<", Path(f).read_text(encoding="utf-8")):
            names.update(m.group(1).split())
else:
    fonts, out_res, out_kt = sys.argv[1:]
cp = dict(l.split() for l in open(os.path.join(fonts, "symbols.codepoints")) if l.strip())
missing = sorted(n for n in names if n not in cp)
print("missing:", missing)
names = sorted(n for n in names if n in cp)
opts = subset.Options()
opts.layout_features = []
opts.notdef_outline = True
font = subset.load_font(os.path.join(fonts, "symbols.ttf"), opts)
s = subset.Subsetter(opts)
s.populate(unicodes=[int(cp[n], 16) for n in names])
s.subset(font)
subset.save_font(font, os.path.join(out_res, "material_symbols_rounded.ttf"), opts)
def esc(h):
    c = int(h, 16)
    if c > 0xFFFF:
        c -= 0x10000
        return "\\u%04X\\u%04X" % (0xD800 + (c >> 10), 0xDC00 + (c & 0x3FF))
    return "\\u%04X" % c
kt = ["// Generated from the Material Symbols Rounded codepoints file. Do not edit by hand.",
      "package com.hirusha.labellens.ui.theme", "",
      "/** Icon name to glyph for the bundled Material Symbols Rounded subset. */",
      "internal val SymbolGlyphs: Map<String, String> = mapOf("]
kt += ['    "%s" to "%s",' % (n, esc(cp[n])) for n in names]
kt += [")", ""]
open(os.path.join(out_kt, "SymbolGlyphs.kt"), "w").write("\n".join(kt))
shapes = json.loads(shape_file.read_text())
kt = ["// Generated from the shape tokens by generate_symbols.py. Do not edit by hand.",
      "package com.hirusha.labellens.ui.theme", "",
      "/** Outline points for the Expressive shapes, as x,y pairs in the 0..100 range. */",
      "internal object ShapePoints {"]
for k, v in shapes.items():
    pts = re.findall(r"([\d.]+)% ([\d.]+)%", v["poly"])
    flat = ", ".join("%sf, %sf" % p for p in pts)
    kt.append("    val %s = floatArrayOf(%s)" % (k, flat))
kt += ["}", ""]
open(os.path.join(out_kt, "ShapePoints.kt"), "w").write("\n".join(kt))
print(len(names), "icons")
