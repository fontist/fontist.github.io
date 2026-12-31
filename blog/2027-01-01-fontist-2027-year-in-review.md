---
title: "Fontist in 2027: the year in review and the programme"
description: "The Fontist team wishes the community a happy New Year and reviews 2026: Formula v5, Windows Features on Demand, the pure-Ruby UFO compilation pipeline, and the Fontisan family with its Rust engine and language faces. The post also records the surfaces the current implementation does not serve, so the boundaries sit beside the claims."
authors:
  - The Fontist team
date: 2027-01-01
---

# Fontist in 2027: the year in review and the programme

<BlogByline />

As 2026 closes and 2027 begins, the Fontist team thanks everyone who installed fonts with Fontist, tested releases on their own machines and build runners, reported failures, contributed formulas and sent changes during the year, and wishes the community a happy New Year. The year moved Fontist from the 2.0 line to the 3.0 line, took the formula schema to version 5, added installation of Windows supplementary fonts through Features on Demand, and completed the Rust engine route for Fontisan, the font analysis family, through to native, FFI and language faces. This article reviews what shipped, records what the current implementation does not serve, and lists what the repositories leave open for 2027.

## The year in review

### Fontist 3.0 and Formula v5

Fontist entered 2026 on the 2.0 line (2.0.4, December 2025), published the 2.1 line on 3 February (2.1.0 and 2.1.1), and closed the year at 3.0.65 on 31 December. Seventy-five distinct versions of the gem were published during the year. Version 3.0.0, released on 14 April 2026, carried [Fontist Formula v5](/blog/2026-04-14-formula-v5/).

Formula v5 made the schema explicit and resource-driven. `schema_version: 5` declares the schema, while a formula without `schema_version` is still read as v4, so existing private and custom formula repositories keep working. A resource now declares its `format` — `ttf`, `otf`, `woff`, `woff2`, `ttc` or `otc` — and a family can carry several resources named for what they provide (`ttf_static`, `woff2_variable`, and so on), with each style listing the formats available to it in a `formats` array. Variable fonts are represented by `variable_font` and `variable_axes` on both the resource and the style: `fontist find --variable` and `fontist find --axes wght,wdth` filter the registry by capability, and `fontist install` accepts `--format`, `--variable-axes` and `--prefer-variable`. Imported formulas carry a typed `import_source` block — a Google commit and API version, a SIL version and release date, a macOS framework asset, or a Windows capability name and minimum Windows version — and `fontist check-updates --source` compares that metadata against the upstream source.

The registry repository, [fontist/formulas](https://github.com/fontist/formulas), was migrated to v5 on 13 April 2026. On 31 December 2026 the v5 branch held 4,375 formula files: 1,980 for Google Fonts, 2,107 for macOS, 78 for SIL, 24 for Windows Features on Demand, and one Lato formula under typoland. The [formula browser](https://www.fontist.org/formulas/) publishes the registry.

The rest of the year extended the same line. In November 2026, Fontist 3.0.36 added `fontist convert` for local font files: `format`, `extract`, `instance` and `subset` run on a file without installing anything, writing each output beside the source unless `--output` or `--output-dir` is given, and never overwriting the source. The same period made static and variable selection explicit: a formula such as a Google Fonts family that offers both now installs the static files by default, and `fontist install` accepts `--static`, `--variable` and `--both`, with the same choices available per font or globally in a manifest. Fontist 3.0.64, published on 31 December 2026, added font restrictions and selection preference, font relationship metadata that renders as fontconfig substitution aliases, `fontist archive` for creating and installing self-contained font archives, `fontist css` for Google Fonts CSS2 URLs and local `@font-face` CSS, and importers for The League of Moveable Type and FontSquirrel alongside Google Fonts, macOS, SIL and Windows FOD.

Version 3.0.65, released on 31 December 2026, closed the year with the product kernel tiers described below.

### Installing Windows supplementary fonts with Features on Demand

Fontist 3.0 added automatic installation of Windows supplementary fonts through [Windows Features on Demand](/blog/2026-05-03-windows-fod-fonts/). Windows ships a catalogue of fonts that are not installed by default, covering Arabic, Bangla, Canadian Aboriginal Syllabics, Cherokee, Chinese, Devanagari, Ethiopic, Gujarati, Gurmukhi, Hebrew, Japanese, Kannada, Khmer, Korean, Lao, Malayalam, Odia, Pan-European, Sinhala, Syriac, Tamil, Telugu and Thai scripts, among others. Fontist supports 24 FOD capability groups containing 100 font families, and installs them by family name:

```sh
$ fontist install "Meiryo" --accept-all-licenses
```

A Windows FOD formula declares a `source: windows_fod` resource and records the capability name and minimum Windows version in its `import_source` block. Fontist checks whether the capability is already installed with `Get-WindowsCapability`, installs it with `Add-WindowsCapability -Online`, and verifies that the font files are available in `C:\Windows\Fonts`. The boundaries are recorded in the May post: Windows 10 version 1607 or later is required, `Add-WindowsCapability` needs an administrator session, and Windows downloads the capability itself on first install, so Fontist neither fetches nor caches FOD files and an air-gapped runner cannot complete an FOD installation this way. The fonts land in the system font directory and are available to every user and application on the machine.

### The pure-Ruby UFO compilation pipeline

In July 2026 the project published the [UFO compilation pipeline in pure Ruby](/blog/2026-07-05-ufo-pipeline/). Fontisan's UFO subsystem (`Fontisan::Ufo::*`) covers every layer that the Python stack provides: a model layer of 16 typed classes for UFO v2/v3 directories (`Font`, `Glyph`, `Contour`, `Point`, `Component`, `Anchor`, `Guideline`, `Layer`, `Info`, `Kerning`, `Features`, `Lib`, `DataSet`, `ImageSet`, `Reader` and `Writer`); a compile pipeline of `TtfCompiler`, `OtfCompiler` (CFF1), `Otf2Compiler` (CFF2), `VariableTtf` and `VariableOtf`; eight glyph filters; six feature writers (`Kern`, `Kern2`, `Gdef`, `Mark`, `Mkmk`, `Curs`, five of them running by default); and a `Ufo::Convert` dispatcher that carries a source to ten formats: `ttf`, `otf`, `otf2`, `woff`, `woff2`, `dfont`, `ttc`, `otc`, `pfb` and `pfa`. The CLI has four commands — `fontisan ufo build`, `convert`, `validate` and `extract` — and the conversion runs in both directions, turning a binary font back into a UFO source directory.

The July post recorded the interoperability claims that make the pipeline usable beside the established tools: TTX output is byte-compatible with fontTools `ttx` for typed tables, UFO directories round-trip between fontisan and ufoLib2, and WOFF2 output matches the Google `woff2_compress` format. Fontisan does not replace fontTools or AFDKO; it offers the same pipeline in Ruby for teams whose build system is already in Ruby.

### Fontisan: the font analysis family

[Fontisan](https://github.com/fontist/fontisan) is a Ruby gem providing font analysis tools and utilities. It is designed as a pure Ruby implementation with a full object-oriented architecture, supporting extraction of information from OpenType, TrueType and Adobe Type 1 fonts (OTF, TTF, OTC, TTC, dfont, PFB and PFA). The gem provides both a Ruby library API and a command-line interface, with structured YAML, JSON and text output through lutaml-model. The Ruby implementation remains the floor under the three engine tiers described below.

Fontisan began as a replacement for two tools, and the README now records replacements for more. It replaces `otfinfo` from LCDF Typetools, including extraction of font metadata, OpenType tables, glyph names, Unicode mappings, variable font axes, optical size information, supported scripts, OpenType features and raw table dumps. It supersedes `extract_ttc` with Docker-like `ls`, `info` and `unpack` commands that work on collections and individual fonts. It supplies equivalents for Adobe AFDKO's `makeotf`, `otf2ttf`, `ttx`, `mergeFonts`, `checkOutlinesUFO` and `rotateFont`; for Python fontTools, ufoLib2 and ufo2ft, including the UFO model layer, the compile pipeline, glyph filters, feature writers, `pyftsubset`, `pyftmerge` and `varLib`; for the TTX format, read and write; for Google's `woff2_compress` and `woff2_decompress`, with WOFF and WOFF2 encoded and decoded in pure Ruby; and for the Type 1 utilities `t1disasm`, `t1asm`, `t1embed` and `pfm2afm`.

On that base the gem covers a wide surface. Font information is available in a full mode and a brief mode; brief mode loads six tables instead of 15 to 20, is documented as five times faster, and is intended for indexing thousands of fonts. Validation runs from named YAML profiles over a unified runner, including `indexability`, `usability`, `production`, `web`, `spec_compliance` and `fontspector`. The Fontspector parity programme completed through wave 23 on 31 December 2026 ([fontist/fontisan#247](https://github.com/fontist/fontisan/issues/247)), and the `fontspector` profile now lists 229 checks. Subsetting has `pdf`, `web`, `minimal` and `full` profiles; the `web` profile is layout-aware by default, rewriting GSUB, GPOS and GDEF to the retained glyph set with glyph-ID and class remapping, pruning empty lookups and features, running GSUB closure over the standard shaping features, rewriting `post` to version 3 and keeping name IDs 0 to 6, while `layout_subset: false` keeps the legacy pass-through. Variable fonts can be instanced by axis value or named instance. Collections (TTC, OTC and dfont) can be packed, unpacked and validated with table deduplication, and the Stitcher assembles a font from multiple sources with glyph-signature deduplication and the 65,535-glyph cap enforced. Hinting conversion runs in both directions between TrueType and PostScript. Color font table builders cover COLR v0, CPAL, SVG, sbix and CBDT/CBLC. WOFF 1.0 and WOFF 2.0 support is documented as compliant with the W3C Recommendations of 13 December 2012 and 8 August 2024.

The gem was released 95 times during 2026, from 0.2.4 on 3 January to 0.4.78 on 31 December. In fontisan 0.3.0 (29 June 2026) the audit and UCD subsystems moved out to a separate gem, [ucode](https://github.com/fontist/ucode), which published 0.1.0 on 27 June 2026 and reached 0.5.7 on 26 December 2026; fontisan's README directs audit and `ucd` users to the ucode documentation.

### The Rust engine and the three tiers

Fontisan serves the path-based operations of `Fontisan::Reference` — read, audit, `audit_dir`, scan, convert, extract, instance, subset, `glyph_ids` and `outline_hashes` — from three tiers: `native` (a precompiled Rust extension), `ffi` (the bundled Rust shared library, loaded through the `ffi` gem) and `ruby` (the pure Ruby implementation, always present). The default, `auto`, resolves in the order `native`, `ffi`, `ruby`. The phase-3 parity and performance gates passed (fontist/fontisan#160) and the engine parity close-out completed (fontist/fontisan#192), so the native tier serves wherever the gem bundles the extension, and platforms without the bundled extension keep the Ruby tier as the floor. `FONTISAN_ENGINE` selects `auto`, `native`, `ffi` or `ruby`. `FONTISAN_ENGINE_STRICT=1` makes an unavailable forced tier raise `Fontisan::Engine::TierUnavailable` instead of falling back to Ruby, and `Fontisan::Engine.served_by(operation)` reports which tier served the last call.

The Rust engine is [fontist/fontisan-rs](https://github.com/fontist/fontisan-rs), a pure-Rust font parsing and conversion core with a batch-first C ABI for the Ruby gem's native tiers (fontist/fontisan#156). The workspace holds the `fontisan` crate — published on crates.io, with 0.1.0 on 21 December 2026 and 0.1.1 through 0.1.3 from 30 to 31 December — and the `fontisan-ffi` wrapper crate. The gem pins the engine revision it ships.

Platform gems with the native extension and the bundled shared library are published for `x86_64-linux`, `x86_64-linux-musl`, `arm64-darwin`, `x86_64-darwin` and `x64-mingw-ucrt` (Ruby 3.2 to 4.0). The `java` gem for JRuby carries the shared library only — bundled for linux-x86_64, darwin-arm64, darwin-x86_64 and windows-x86_64, with no musl or linux-arm64 — and serves the `ffi` tier. The plain source gem builds the native extension at install time when a Rust toolchain (`cargo`) and the `rb_sys` gem are present; without them the install still succeeds and fontisan runs on the Ruby tier.

Reference timings recorded in the engine documentation, from a local macOS arm64 run and not from continuous integration, are 30x for auditing one file, 8.2x for auditing a directory and 3.9x for scanning a directory on the native tier versus Ruby, with peak memory of a directory scan about 4% lower. The per-platform measurements are in `BENCHMARKS.md`.

### The language faces

At the turn of the year Fontisan has faces beyond the Ruby gem.

The Python face, [fontist/fontisan-py](https://github.com/fontist/fontisan-py), is a setuptools package that rides the same Rust cdylib the `ffi` tier loads, shipped as per-platform package data and bound with `ctypes`. It is not a second engine and adds no new FFI surface. It binds the batch read, audit, scan and `audit_dir` operations, reports the engine revision and ABI version 3, and is held to the same parity contract as the other faces, compared against the Ruby-tier goldens. It is published on PyPI as `fontisan` 0.1.0 (31 December 2026) for Python 3.9 and later, with 15 wheels covering manylinux2014 (x86_64, i686, aarch64, armv7l, ppc64le, s390x), musllinux_1_2 (x86_64, i686, aarch64, armv7l), macOS universal2, macOS arm64, and Windows (win32, win_amd64, win_arm64). The C ABI also exposes `convert`, `extract`, `woff2_encode`, `subset` and `instance`; this release does not bind them, and they return an explicit `UnsupportedError`.

The TypeScript face, [fontist/fontisan-ts](https://github.com/fontist/fontisan-ts), is a checksum-verified `wasm32-unknown-unknown` build of fontisan-rs for Node.js and browsers. It is published on npm as `fontisan` 0.1.0 and as the scoped alias `@fontist/fontisan` 0.1.0 (31 December 2026). It requires Node.js 22.23.1 or later, and browsers with WebAssembly, `fetch` and WebCrypto `crypto.subtle` served from localhost or HTTPS. `load()` verifies `vendor/fontisan.wasm` against a sha256 compiled into the package and raises `IntegrityError` on a mismatch. The API has `read`, `audit`, `glyphIds` and `convert`; `convert` takes an explicit timestamp because wasm has no clock.

The README also names the standalone Ruby face, [fontist/fontisan-ruby](https://github.com/fontist/fontisan-ruby), which carries the `:native` and `:ffi` tiers built from the published `fontisan` crate and registers them through `Fontisan::Engine.register_tier`. Until the face gem replaces them, the `:native` and `:ffi` extensions shipped by the gem's platform gems remain the built-in providers.

### The Fontist product across languages

Fontist's product layer followed the same route. Fontist 3.0.65, released on 31 December 2026, shipped the product kernel tiers: the formula weight declarations, canonical weights, OS/2 weight reading, `weights_for`, manifest locate selection, install planning and the formula index build are ported from fontist-rs and served through three tiers — `:native` (the in-gem magnus extension, the default when it loads), `:ffi` (the same kernel's C ABI cdylib, loaded through the optional `ffi` gem) and `:ruby` (the pure Ruby reference, the floor and the fallback). `FONTIST_ENGINE=auto` resolves in the order native, ffi, ruby; the three tiers must answer identically on the conformance corpus, whose goldens are generated from the Ruby tier; and fontist/fontist-rs remains the single source of the Rust kernel, pinned by revision in the gem.

[fontist/fontist-rs](https://github.com/fontist/fontist-rs) is published on crates.io as `fontist` 0.1.0 (31 December 2026): the v5 formula model, weights, index build, styles, format specification, manifest locate and install planning, with no font-binary parsing inside it — that remains fontisan-rs's job. [fontist/fontist-ts](https://github.com/fontist/fontist-ts) is the TypeScript port, published on npm as `@fontist/fontist`; it reached 1.0.0 on 22 September 2026 and 1.1.2 on 31 December 2026, and ships a CLI, a library API (`Font`, `Manifest`, `createContext`), a browser entry for the portable subset with a vendored `fontisan.wasm` checked by sha256 at load, and Node installs that use the same wasm engine for weights instancing. [fontist/fontist-py](https://github.com/fontist/fontist-py) is the Python face, a pyo3 module over fontist-rs, published on PyPI as `fontist` 0.1.1 on 31 December 2026 with abi3 wheels for Python 3.9 and later on manylinux2014, musllinux_1_2, macOS universal2 and Windows; it exposes the kernel surfaces (`canonical_weight`, `pure_weight_name`, `file_weight`, `formula_families`, `declared_weights`, `weights_for`, `manifest_locate` and `plan_install`) and does not carry the download or install CLI.

## The boundaries of the current implementation

The repositories name what the current implementation does not serve. Those statements are collected here in the project's own terms.

**On the engine tiers.** The object-based API (`Fontisan::Subset::Builder` and `Fontisan::Variable::Instancer`) runs on Ruby; only the path-based `Reference.subset` and `Reference.instance` can use another tier. A FIFO, device or socket as an input path stays on Ruby, as does a file the format detector cannot name. On the command line, `convert`, `unpack`, `subset` and `instance` route only their plain cases to the selected tier, and every other command (`info`, `validate`, `export`, `pack` and so on) runs on Ruby; so do conversions with several targets, instance coordinates, conversion options, hinting, a collection target format, compression options or a font index, subsetting by means other than `--text` or `--unicode` with the `pdf`, `web` or `minimal` profile, and `instance` with `--to`, `--named-instance` or `--list-instances`. Non-main Ractors use the Ruby tier, because the Rust tiers are not loaded there; with a forced tier and strict mode, a call from a worker Ractor raises `Fontisan::Engine::TierUnavailable`. The WOFF2 encode is the one byte class that is decoded-exact rather than byte-identical: the engine encodes with the pure-Rust `brotli` encoder and the Ruby tier with the `brotli` gem's C encoder, the streams agree on some fonts and differ on others, the decoded tables are identical, and the goldens compare the decoded tables. A brotli-less JRuby has only the engine's encoder. On JRuby the `java` gem carries the shared library for four platforms only and has no musl or linux-arm64 library.

**On the language faces.** The Python face binds read, audit, scan and `audit_dir`; `convert`, `extract`, `woff2_encode`, `subset` and `instance` are in the C ABI but not bound in this release, and anything the C ABI does not expose returns an explicit `unsupported` result or raises `UnsupportedError` rather than a guess. The TypeScript face binds read, audit, `glyphIds` and `convert`; `scan()` and `auditDir()` need a file system and throw `UnsupportedError`, and `extract()`, `subset()` and `instance()` are in the C ABI but not bound by the wasm face in this release and throw `UnsupportedError`. Its `convert` requires an explicit timestamp.

**On the product kernel.** Worker Ractors always run the Ruby tier, because the Rust extension cannot be called from a non-main Ractor. `FONTIST_NATIVE=1` turns the source-gem extension build into a hard failure; otherwise a missing toolchain leaves the gem on the Ruby tier. The Python face exposes the kernel surfaces only and does not carry the download or install CLI.

**On the TypeScript port.** Its README records two remaining gaps: the full macOS MobileAsset catalog discovery used by the import tooling, and WOFF2 table transforms, where the decoder reads metadata tables and the encoder writes null transforms, both validated against fontTools. Archives are read natively for zip and tar/gzip; 7z, cab, msi and SFX archives go through a system 7-Zip binary when one is available.

**On platforms and delivery.** The standalone Fontist executables need no Ruby installation and are published for Linux and macOS. Fontist needs git 2.43 or newer to fetch formulas; the git that ships with macOS is older, and Debian 12 has no git 2.43 or newer in its archive or in bookworm-backports, so the `.deb` package cannot be installed there. On Windows, FOD installation requires Windows 10 version 1607 or later, an administrator session and connectivity to Windows' capability source on first install, and the fonts land in the system font directory. The audit and UCD subsystems live in the ucode gem, not in fontisan.

## The 2027 programme

The repositories do not publish a dated 2027 programme, and this article does not invent one. What they record at the turn of the year is the boundary above, the remaining surfaces listed with it, and a transition in progress. The standalone Ruby face, [fontist/fontisan-ruby](https://github.com/fontist/fontisan-ruby), carries the `:native` and `:ffi` tiers built from the published `fontisan` crate and registers them through `Fontisan::Engine.register_tier`; the gem's documentation states that the extensions shipped by the platform gems remain the built-in providers until the face gem replaces them. The TypeScript port carries the two recorded gaps in its README and `TODO.impl` directory. The issue trackers on the [fontist organisation](https://github.com/fontist) — [fontist/fontist](https://github.com/fontist/fontist) and [fontist/fontisan](https://github.com/fontist/fontisan) — remain the place where work is proposed, scoped and accepted, and the project reports each change as it ships, with the links that carry the evidence. The article does not attach dates that the repositories do not state.

## What 2027 begins with

| Component | Version on 31 December 2026 | Repository |
|---|---|---|
| Fontist gem | 3.0.65 | [fontist/fontist](https://github.com/fontist/fontist) |
| Formula registry | `schema_version: 5`, 4,375 formula files | [fontist/formulas](https://github.com/fontist/formulas) |
| Fontisan gem | 0.4.78 | [fontist/fontisan](https://github.com/fontist/fontisan) |
| Fontisan Rust engine crate | 0.1.3 | [fontist/fontisan-rs](https://github.com/fontist/fontisan-rs) |
| Fontisan Python face | 0.1.0 (PyPI `fontisan`) | [fontist/fontisan-py](https://github.com/fontist/fontisan-py) |
| Fontisan TypeScript face | 0.1.0 (npm `fontisan`, `@fontist/fontisan`) | [fontist/fontisan-ts](https://github.com/fontist/fontisan-ts) |
| Fontist Rust core crate | 0.1.0 | [fontist/fontist-rs](https://github.com/fontist/fontist-rs) |
| Fontist TypeScript face | 1.1.2 (npm `@fontist/fontist`) | [fontist/fontist-ts](https://github.com/fontist/fontist-ts) |
| Fontist Python face | 0.1.1 (PyPI `fontist`) | [fontist/fontist-py](https://github.com/fontist/fontist-py) |
| ucode gem | 0.5.7 | [fontist/ucode](https://github.com/fontist/ucode) |

## Thank you

The Fontist team is grateful to everyone who used Fontist and Fontisan during 2026, installed fonts on their own machines and CI runners, reported failures with reproductions, contributed formulas and notices of upstream font changes, and contributed code across the gem, the Rust engine, the language faces and this website. The team wishes the community a happy New Year and a peaceful, productive 2027. Work continues with the rule that has guided the project: complete sentences about limits come before claims, and what ships is stated with the link that carries the evidence.

## Where to start

Install Fontist and fetch the formulas:

```sh
$ gem install fontist
$ fontist update
$ fontist install "Roboto" --accept-all-licenses
```

Install Fontisan and read a font:

```sh
$ gem install fontisan
$ fontisan info MyFont.ttf --brief
```

- Fontist gem and documentation: [fontist/fontist](https://github.com/fontist/fontist) and [fontist.org/fontist](https://www.fontist.org/fontist/)
- Fontisan gem and documentation: [fontist/fontisan](https://github.com/fontist/fontisan) and [fontist.org/fontisan](https://www.fontist.org/fontisan/)
- Formula registry and browser: [fontist/formulas](https://github.com/fontist/formulas) and [fontist.org/formulas](https://www.fontist.org/formulas/)
- Engine and faces: [fontisan-rs](https://github.com/fontist/fontisan-rs), [fontisan-ruby](https://github.com/fontist/fontisan-ruby), [fontisan-py](https://github.com/fontist/fontisan-py), [fontisan-ts](https://github.com/fontist/fontisan-ts)
- Fontist across languages: [fontist-rs](https://github.com/fontist/fontist-rs), [fontist-ts](https://github.com/fontist/fontist-ts), [fontist-py](https://github.com/fontist/fontist-py)
- Unicode Character Database toolkit: [ucode](https://github.com/fontist/ucode)
- Capabilities, trust and provenance: [capabilities](/capabilities/) and [trust](/trust/)
- Posts from 2026: [Fontist Formula v5](/blog/2026-04-14-formula-v5/), [Windows Features on Demand](/blog/2026-05-03-windows-fod-fonts/) and [the UFO compilation pipeline](/blog/2026-07-05-ufo-pipeline/)
