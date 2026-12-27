---
title: "UFO compilation pipeline in pure Ruby"
description: "Fontisan offers a pure-Ruby alternative for building fonts from UFO sources — complementing existing Python and AFDKO toolchains with a simple, unified API."
authors:
  - Ronald Tse
date: 2026-07-05
---

# UFO compilation pipeline in pure Ruby

<BlogByline />

Building fonts from [UFO (Unified Font Object)](https://unifiedfontobject.org)
sources is a core part of any type-foundry workflow. The established tools —
Python's `fontTools`, `ufoLib2`, and `ufo2ft`, plus Adobe's AFDKO — are powerful
and well-loved by the type community.

Fontisan now offers a complementary option: the same UFO compile pipeline,
written entirely in Ruby, with a single-gem install and a unified API. If you're
already in a Ruby toolchain, or want one simple CLI for everything from UFO to
WOFF2 to Type 1, fontisan brings it all together.

## What shipped

Fontisan's UFO subsystem (`Fontisan::Ufo::*`) now covers every layer the
Python stack provides, as a Ruby-native alternative:

**Model layer** — 16 typed classes (`Font`, `Glyph`, `Contour`, `Point`,
`Component`, `Anchor`, `Guideline`, `Layer`, `Info`, `Kerning`, `Features`,
`Lib`, `DataSet`, `ImageSet`, `Reader`, `Writer`). Read and write UFO v2/v3
directories.

**Compile pipeline** — `TtfCompiler`, `OtfCompiler` (CFF1), `Otf2Compiler`
(CFF2), `VariableTtf`, `VariableOtf`. Each compiler builds the full table set
(head, hhea, maxp, OS/2, name, post, hmtx, cmap) plus the format-specific
outline table (glyf/loca or CFF/CFF2).

**Glyph filters** (8) — `cubic_to_quadratic`, `reverse_contour_direction`,
`decompose_components`, `flatten_components`, `transformations` (affine matrix),
`sort_contours` (TrueType hinting compat), `propagate_anchors` (composite→base
anchor inheritance), `remove_overlaps`.

**Feature writers** (6) — `Kern` (GPOS PairPos), `Kern2` (extended with device
tables), `Gdef` (glyph classification), `Mark` (mark-to-base), `Mkmk`
(mark-to-mark), `Curs` (cursive joining). Each returns structured data for the
table builders to encode.

**Conversion wrappers** (10 formats) — a single `Ufo::Convert.convert(ufo, to:,
output_path:)` dispatcher routes to the right pipeline:

| Format | Chain |
|---|---|
| TTF, OTF, OTF2 | Direct compile |
| WOFF, WOFF2 | Compile → encode with Brotli/zlib |
| dfont, TTC, OTC | Compile → wrap in collection container |
| PFB, PFA | Compile → Type 1 conversion |

**CLI** — four commands:

```bash
fontisan ufo build MyFont.ufo --output MyFont.ttf
fontisan ufo convert MyFont.ufo MyFont.woff2
fontisan ufo validate MyFont.ufo
fontisan ufo extract MyFont.ufo A A.svg
```

## What a compile actually does

The three binary compilers share one orchestrator, and the difference between
them is entirely in the outline table.

Every compiler emits the same required set of OpenType tables. `head` carries
the font header — units per em, the bounding box, timestamps. `hhea` carries
horizontal metrics — ascender, descender, line gap. `maxp` records the maximum
profile, so a reader knows how many glyphs to expect and what the point and
contour limits are. `OS/2` carries the Windows-specific metrics, `name` the name
records, `post` the PostScript glyph names, `hmtx` the advance width and left
side bearing per glyph, and `cmap` the character-to-glyph mapping.

Then each compiler adds its outline format:

* `TtfCompiler` writes quadratic Bezier curves into `glyf`, with the `loca`
  index alongside.
* `OtfCompiler` writes cubic Bezier curves into `CFF `, using Type 2
  charstrings.
* `Otf2Compiler` writes cubic curves into `CFF2`, the modern format that
  supports variable fonts through blend and `vsindex` operators.

The TrueType path has to do real work that the PostScript paths do not, because
UFO sources describe outlines in the convention of the format they came from.
`glyf` only supports quadratic curves, while UFO sources typically use cubics,
matching PostScript and CFF conventions — so the TTF compiler converts every
cubic to quadratic before serialisation. It also reverses the winding order of
every contour, because CFF and TrueType use opposite fill conventions: CFF
fills by non-zero winding, TrueType by default fills even-odd. Neither step is
optional, and both run automatically, which is why a UFO that compiles cleanly
to OTF also compiles cleanly to TTF without the source being touched.

One table is conditional. If the UFO source includes kerning data — the
`kerning.plist` file — the compiler emits a `GPOS` table containing a
pair-positioning lookup for the `kern` feature. If there is no kerning, no
`GPOS` table is written at all, and the file stays smaller. Nothing is emitted
empty for the sake of symmetry.

## From anchors to OpenType features

Kerning is the simple case. The rest of the layout machinery is driven by
anchors, and that is where a compile pipeline either works or quietly produces
a font that looks right and behaves wrong.

The filter that makes this work is `propagate_anchors`. Composite glyphs — an
accented letter built from a base glyph plus a mark component — do not carry
their own anchors in the UFO source; they inherit them from the components.
`propagate_anchors` copies the base glyph's anchors onto the composite,
transformed by the component's matrix, so that the mark feature writer can find
them. It is a prerequisite for the attachment writers, not an optional extra.

Once anchors are in place, the writers pair them up:

* `Mark` emits mark-to-base attachment, pairing every glyph that has a `_<name>`
  anchor (the mark) against every glyph with the matching `<name>` anchor (the
  base).
* `Mkmk` emits mark-to-mark attachment for stacked marks, using the
  `_<name>mkmk` attach-from and `<name>mkmk` attach-to convention.
* `Curs` emits cursive attachment for joining scripts, using entry and exit
  anchors.
* `Gdef` classifies every glyph as base, ligature, mark or spacing, preferring
  the `public.openTypeCategory` library entry where the source declares one and
  falling back to a heuristic based on mark anchors and the `.liga` suffix where
  it does not.
* `Kern` and `Kern2` emit pair positioning from `font.kerning`; `Kern2` targets
  the extended format that carries device tables, which is what you reach for
  when you need sub-pixel kerning.

Six writers ship, and five of them run by default: `Gdef`, `Kern`, `Mark`,
`Mkmk` and `Curs`. `Kern2` is opt-in, because it produces a different table
format rather than a better version of the same one. Each writer returns `nil`
when the UFO has no data for its feature, so running the whole default set is
always safe — a source with no marks simply produces no mark lookup.

## The conversion pipeline

Only three formats are a single step. TTF, OTF and OTF2 are written directly by
their compiler. Everything else is a two-step chain: compile to an intermediate
binary, then encode.

WOFF and WOFF2 compile to a temporary binary and then encode it — WOFF2 with
Brotli, WOFF with zlib. The `dfont`, TTC and OTC wrappers compile and then wrap
the result in a collection container. PFB and PFA compile and then run a Type 1
conversion.

That chain is written down in the implementation rather than left implicit: the
UFO goes into a compiler, the compiler's output goes into a temporary file, the
temporary file is loaded back as a binary font, and the format-specific encoder
writes the final output. The temporary directory is created per call and cleaned
up afterwards, and the original UFO directory is never mutated — which matters
when the same source is being compiled to several formats in one build.

The dispatcher is what keeps this manageable from the outside. One call selects
the whole chain by symbol:

```ruby
require "fontisan"

ufo = Fontisan::Ufo::Font.open("MyFont.ufo")
Fontisan::Ufo::Convert.convert(ufo, to: :woff2, output_path: "MyFont.woff2")
```

Format keys are `:ttf`, `:otf`, `:otf2`, `:woff`, `:woff2`, `:dfont`, `:ttc`,
`:otc`, `:pfb` and `:pfa`. An unknown key raises an error rather than falling
back to something adjacent. Per-format options are passed through by calling the
wrapper module directly, so the knobs are available without the dispatcher
growing a flag for each one:

```ruby
Fontisan::Ufo::Convert::ToWoff2.convert(ufo,
  output_path: "MyFont.woff2",
  compiler: :otf,             # intermediate format
  brotli_quality: 11,         # passed to the encoder
  transform_tables: true)
```

The direction can be reversed too. A binary font can be turned back into a UFO
source directory, which is how you get an editable, typed representation of an
existing font instead of a dump of its tables.

## The CLI

The four commands cover the common path, and they route through the same
dispatcher — so a format added to the registry is immediately available on the
command line without a CLI change.

```bash
# Compile a UFO to a binary font (--to otf|otf2 selects the outline format)
fontisan ufo build MyFont.ufo --output MyFont.ttf

# Convert in either direction: UFO to binary, or binary to UFO
fontisan ufo convert MyFont.ufo MyFont.woff2
fontisan ufo convert MyFont.ttf MyFont.ufo

# Structural checks — a missing .notdef, a missing family name, and so on
fontisan ufo validate MyFont.ufo

# Render one glyph as a standalone SVG
fontisan ufo extract MyFont.ufo A A.svg
```

`validate` is the one to put in a build. It reports the structural problems a
compiler will otherwise carry into the binary — a missing `.notdef` glyph, a
missing family name — and which surface much later, when the font loads but
behaves wrong in an editor or a renderer. `extract` has no AFDKO equivalent: it
renders a single glyph from the source as a standalone SVG, which is handy for
inspecting one shape without compiling the whole family.

## Why a Ruby option?

Fontisan doesn't replace fontTools or AFDKO — those are mature, battle-tested
tools with deep community support. Fontisan complements them by offering:

- **Ruby-native integration** — if your build system, CI pipeline, or web
  framework is already in Ruby, fontisan brings font compilation into the same
  language. No Python subprocess, no shell-out to AFDKO.
- **One gem, every format** — TTF, OTF, CFF2, WOFF, WOFF2, dfont, TTC, OTC,
  PFB, PFA, UFO, TTX, YAML, JSON. A single `gem install fontisan` covers the
  full read/write/convert/validate/subset surface.
- **Simple CLI** — `fontisan info`, `fontisan convert`, `fontisan ufo build`.
  No flags handbook required.
- **Model-driven Ruby API** — every CLI command has a Ruby equivalent. Script
  font workflows the way you'd script any other Ruby project.

## Interoperability

Fontisan's TTX output is byte-compatible with fontTools `ttx` for typed tables.
UFO directories round-trip between fontisan and ufoLib2. WOFF2 output matches
the Google `woff2_compress` format. If you're mixing fontisan with Python tools
in the same pipeline, the formats are interchangeable.

That last point is the practical one. Adopting fontisan does not have to be an
all-or-nothing decision for a foundry: the sources and the binaries are the same
artifacts either way, so a pipeline can use fontisan for one step today and
another step next quarter.

## Coming from AFDKO

For teams moving off AFDKO, the command map is direct. `makeotf` becomes
`fontisan ufo build`, with `--to otf` for CFF1 and `--to otf2` for CFF2 and
variable work. `otf2ttf` becomes `fontisan convert`, with the CFF-to-glyf
outline conversion handled internally. `checkOutlinesUFO` becomes
`fontisan ufo validate`. Merging several sources becomes the Stitcher, which
supports per-source codepoint remapping, glyph-cap partitioning and
deduplication.

The configuration model shrinks too. AFDKO reads a `lib.plist` manifest plus a
`FontMenuNameDB` and `GlyphOrderAndAliasDB` file pair; fontisan takes those
values inline, on the model, as ordinary Ruby assignments. Font info updates
that needed `rotateFont` are edits to the UFO info object. A uniform scale —
AFDKO's sizing options — is one `transformations` filter call with an affine
matrix applied before the compile.

## Architecture: OCP all the way down

Every layer is open for extension, closed for modification:

- **Adding a filter** = one file + one `REGISTRY` entry. No edits to existing
  filters.
- **Adding a feature writer** = one class extending `Base` + one
  `DEFAULT_WRITERS` entry.
- **Adding a conversion format** = one wrapper module + one `WRAPPER_FOR_FORMAT`
  entry.
- **Adding a partitioner** (for the Stitcher) = one file + one autoload.

No switch statements anywhere in the hot path. The compiler runs all default
writers and filters; each returns `nil` when the UFO has no data for it, so it's
always safe to run the full set.

Filters are applied by symbol through the same registry, so a caller can compose
a custom sequence without the compiler knowing about it:

```ruby
glyphs = ufo.layers.default_layer.glyphs.values
Fontisan::Ufo::Compile::Filters.apply(
  %i[cubic_to_quadratic reverse_contour_direction sort_contours],
  glyphs
)
```

## Try it

```bash
gem install fontisan

# Compile a UFO
fontisan ufo build MyFont.ufo --output MyFont.ttf

# Convert to WOFF2
fontisan ufo convert MyFont.ufo MyFont.woff2

# Extract one glyph as SVG
fontisan ufo extract MyFont.ufo A A.svg
```

Full documentation: [UFO Compilation Guide](https://github.com/fontist/fontisan/blob/main/docs/UFO_COMPILATION.adoc),
[AFDKO Migration Guide](https://github.com/fontist/fontisan/blob/main/docs/AFDKO_MIGRATION.adoc),
and [Feature Parity](https://github.com/fontist/fontisan/blob/main/docs/FEATURE_PARITY.adoc).
