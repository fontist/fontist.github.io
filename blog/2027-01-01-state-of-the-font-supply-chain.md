---
title: "State of the font supply chain 2027"
description: "The 2027 annual report on the font supply chain: Unicode 18.0.0, ISO/IEC 14496-22:2026, CISA's 2026 SBOM minimum elements, CycloneDX and SPDX, OFL 1.1 and licensing practice, self-hosting delivery trends, and Fontist's registry snapshot."
authors:
  - The Fontist team
date: 2027-01-01
---

# State of the font supply chain 2027

<BlogByline />

Fonts sit at the intersection of three supply chains: the character encoding
standard that decides what can be written, the Open Font Format specification
that decides what a font file contains, and the software supply chain that
decides how binaries are verified, licensed, and delivered. This annual report
collects the primary-source changes at each layer as 2027 opens, records a
snapshot of the Fontist formula registry, and describes the privacy-respecting
funnel measurement the site now uses to follow the path from its audience
pages to documentation and installation. Every figure below comes from the
cited source or from the repository's own generated data; nothing is
extrapolated.

## Unicode 18.0.0: the encoding layer moved

The Unicode Consortium released [Unicode 18.0.0](https://www.unicode.org/versions/Unicode18.0.0/)
on 16 September 2026. The release adds 13,007 characters for a total of
172,808, with three new scripts: Proto-Cuneiform (numerals), Jurchen, and Seal
(the "Small Seal" script), accompanied by the new data files
`JurchenSources.txt` and `SealSources.txt`. Five Unicode Technical Standards
are versioned in synchrony with 18.0 — UTS #10 (Collation Algorithm), UTS #39
(Security Mechanisms), UTS #46 (IDNA Compatibility Processing), UTS #51
(Emoji), and the new UTS #58 (Unicode Link Detection and Formatting).

The seven new blocks are Bengali Supplement, Archaic Cuneiform Numerals,
Jurchen, Jurchen Radicals, Musical Symbols Supplement, Miscellaneous Symbols
and Arrows Extended, and Seal. Seal is the largest: 11,328 ideographs in
U+3D000–U+3FC3F, the first assigned block in the Tertiary Ideographic Plane.
For font tooling this means new cmap coverage to validate and new script
entries — `Jurc`, `Pcun`, and `Seal` — in property indexes.

The [Unicode browser](/unicode) on this site now ships the 18.0.0 dataset. Its
manifest records 353 blocks, 172,873 assigned records (the Unicode total plus
the 65 Cc control records carried by the UCD flat XML), and 177 script codes;
the seven new block files and three new script index files are generated from
the upstream `ucd.all.flat.zip` at `unicode.org/Public/18.0.0/ucdxml/` by
`scripts/gen-unicode-data.mjs`. Coverage checks that pin the new blocks,
scripts, and representative characters live in
`scripts/__tests__/unicode-data.test.ts`.

## ISO/IEC 14496-22:2026: Open Font Format, Edition 5

The normative font-file standard was revised in 2026. The ISO catalogue entry
for [ISO/IEC 14496-22:2026](https://www.iso.org/standard/14496-22) —
*Information technology — Coding of audio-visual objects — Part 22: Open font
format* — lists **Edition 5**, published in July 2026, from ISO/IEC JTC 1/SC
29 (the same committee that maintains the MPEG family). It supersedes
ISO/IEC 14496-22:2019 (Edition 4) and incorporates Amendment 1:2020 and
Amendment 2:2023. The standard covers TrueType and Compact Font Format (CFF)
outlines and the data structures behind font tables, shaping, and rendering.

A font file that conforms to an older edition is not automatically invalid,
but validators, shapers, and font processors should record which edition
their checks target. For Fontist and Fontisan the practical effect is that
font-format validation and conversion claims should be read against the
current edition rather than the 2019 text. The report does not claim parity
with every table in Edition 5; it records the edition change so downstream
inventories can pin it.

## SBOM: CISA's 2026 minimum elements and the format baseline

On 29 July 2026, CISA published the
[2026 Minimum Elements for a Software Bill of Materials (SBOM)](https://www.cisa.gov/resources-tools/resources/2026-minimum-elements-software-bill-materials-sbom)
(CISA news release: [updated SBOM resource](https://www.cisa.gov/news-events/news/cisa-and-partners-unveil-updated-software-bill-materials-resource-improves-transparency-security-and)).
Version 2.1 of the joint guidance was written with the NSA, the FBI, and
international partners, updates and replaces the 2021 NTIA minimum elements,
and applies to all software, including open-source software, AI software, and
software as a service. The public comment period drew feedback from more than
90 comments.

The 2026 revision adds ten elements: SBOM Author Signature, SBOM Tool Name,
SBOM Tool Version, SBOM Data Format Name, SBOM Data Format Version, SBOM
Version, SBOM Generation Context, Component Hash Value, Component Hash
Algorithm, and Component License. Two of these matter directly to fonts:
**Component Hash Value** ties a component to a cryptographic digest, and
**Component License** requires license identifiers that let a recipient find
the full terms, recommending machine-processable identifiers such as SPDX
license identifiers when possible.

The two machine-readable SBOM formats remain **CycloneDX** and **SPDX**.
[CycloneDX's specification overview](https://cyclonedx.org/specification/overview/)
lists version 1.7 (released 21 October 2025) as current, with Ecma
International's ECMA-424 published on 10 December 2025 and TC54 as the
technical committee. [SPDX](https://spdx.dev/specifications/) lists 3.0 as
the current document version (3.0.1 documentation), while the ISO/IEC
5962:2021 standard remains the codified older baseline. CISA's 2026 guidance
cites SPDX license identifiers for the license field and the OWASP
CycloneDX guide for SBOM practice.

Fontist's formula v5 model already records the font-layer equivalents of
these fields: every declared resource carries a SHA-256 checksum and file
size, imported formulas carry typed `import_source` provenance, and the
[license reference](/licenses) classifies formulas into five categories with
SPDX identifiers across 22 license entries. The [trust page](/trust)
documents those controls. The gap the 2026 SBOM elements point at is
inventory-level: teams that embed fonts in applications, documents, or
containers should list font families, versions, hashes, and licenses in their
SBOM rather than treating fonts as design assets outside the software
inventory.

## Font licensing: OFL 1.1 is still the current text

There is no OFL 1.2. [openfontlicense.org](https://openfontlicense.org/)
states that the SIL Open Font License has remained unchanged since 2007;
OFL 1.1 is dated 26 February 2007. What changed recently is documentation:
the accompanying [OFL FAQ](https://openfontlicense.org/documents/OFL-FAQ.txt)
is at version 1.1-update8 (November 2026), copyright 2005–2026 SIL Global,
and the license's canonical home is now openfontlicense.org (the old
scripts.sil.org/OFL address redirects there).

Two FAQ positions are worth restating for compliance work. FAQ 8.1 says any
future revision applies only to future font releases and that no retroactive
changes are possible, though a copyright holder can re-release a font under a
revised OFL. FAQ 8.8 confirms there is deliberately no automatic "1.1 or
later" upgrade clause: a font released under 1.1 stays under 1.1 unless its
copyright holder re-releases it. For redistributors this keeps the familiar
OFL 1.1 obligations in force — keep copyright and license notices, respect
Reserved Font Names on modified versions, and include the license with the
font. Fontist's [licensing use case](/use-cases/licensing) and
[private repositories guide](/guide/private-repositories) cover how those
obligations travel through installation workflows.

The supply-chain twist is that CISA's 2026 minimum elements now put
**Component License** in the SBOM baseline. License metadata is no longer
only a legal appendix; it is a required, machine-processable field next to
the component hash.

## Delivery: self-hosting continues to rise

The [2025 Web Almanac Fonts chapter](https://almanac.httparchive.org/en/2025/fonts)
(HTTP Archive, DOI 10.5281/zenodo.18246295) documents the delivery shift:
about 72% of websites serve at least one font file from their own origin, up
about one percentage point from 2024 and four to five points from 2022.
Exclusively self-hosted fonts are used by about 31.5% of desktop sites and
36.4% of mobile sites — roughly one-third of all sites, up from about 30% the
year before — while mixed hosting is 36.1% desktop and 31.7% mobile. The
remaining ~28% rely only on third-party font services. Google Fonts appears
on about 54% of desktop sites and 47% of mobile sites; desktop reach fell
about three points from 57% in 2024 and six points from 2022. The chapter
attributes the movement to performance and privacy considerations.

The technical picture is consolidating too: 65% of font requests are served
as WOFF2 (about 81% when WOFF is included), and about 40% of websites use
variable fonts. The practical shape for 2027 is self-hosted WOFF2, variable
fonts where they fit, and a small, verified set of families instead of an
open-ended CDN dependency. Fontist supports that workflow directly: manifests
pin families for reproducible builds, `fontist css --local` copies installed
files and writes local `@font-face` rules for self-hosting, and Fontisan
converts, subsets, and instances files before they are served. The
[CI use case](/use-cases/ci) and [developers use case](/use-cases/developers)
show the commands.

## Fontist's 2027 registry snapshot

The Fontist formula registry ([fontist/formulas](https://github.com/fontist/formulas),
v5 branch) carries **4,375 formulas**, **10,842 families**, and **23,677
styles** in the snapshot this site builds from (`public/formulas-data.json`,
generated from the 31 December 2026 registry state). By source: Google 1,980,
macOS 2,107, SIL 78, and manual 210 (the manual group includes the Windows
Features on Demand formulas and other direct sources). By license category:
open source 2,211, freely distributable 8, platform restricted 2,108,
bundled software 24, and unknown 24 — 2,211 of 4,375 formulas (50.5%) are
classified open source.

Those numbers are reproducible: `node scripts/report-snapshot.mjs` prints the
same tables from the generated data, and the reusable
[quarterly report template](https://github.com/fontist/fontist.github.io/blob/main/reports/QUARTERLY-REPORT-TEMPLATE.md)
plans the next issue.

## Measuring landing pages → docs and install, without tracking

The site added audience pages for five segments — developers, publishing and
standards, CI and platform teams, licensing and compliance, and AI/document
pipelines — plus [capabilities](/capabilities) and [trust](/trust) overviews.
To learn which pages lead visitors to [documentation](/use-cases) and
installation rather than guessing, the pages now carry a small, cookieless
funnel instrumentation. Links are tagged with `data-funnel-step="docs"` or
`data-funnel-step="install"` and a placement id; the client script in
`src/scripts/funnel.ts` emits `landing_view`, `docs_click`, and
`install_click` events only for the allowlisted fields, sends no cookies or
identifiers, makes no network request unless a first-party
`PUBLIC_FUNNEL_ENDPOINT` is configured, and stays silent when Global Privacy
Control, DoNotTrack, or browser automation is detected.

Cross-property links to the documentation subsites (`/fontist/`,
`/fontisan/`) and install entry points carry the UTM taxonomy defined in
[funnel analytics guidance](https://github.com/fontist/fontist.github.io/blob/main/reports/FUNNEL-ANALYTICS.md):
`utm_source=fontist.org`, a page-group `utm_medium`, a per-page campaign such
as `use-case-developers`, and a CTA placement in `utm_content`. Internal
links stay clean, and external citations never carry UTM tags.
`scripts/funnel-report.mjs` turns an aggregate event export into landing →
docs and landing → install conversion rates, with denominators reported
alongside each rate.

No conversion rates are quoted in this report: the public build ships with
no collector endpoint configured, so no aggregate events have been collected
yet. The instrumentation, privacy rules, [quarterly template](https://github.com/fontist/fontist.github.io/blob/main/reports/QUARTERLY-REPORT-TEMPLATE.md),
and [funnel guidance](/reports) are in place so the first quarterly report
records real counts rather than estimates. The site's
[privacy policy](/privacy) continues to state that there are no tracking
cookies and no third-party behavioural analytics.

## What to do with this in 2027

For teams that ship documents, sites, or applications with fonts:

1. **Pin the encoding and format editions.** Record the Unicode version
   (18.0.0 here) and the ISO/IEC 14496-22 edition (Edition 5) your checks and
   fixtures target; regenerate coverage data when either moves.
2. **Put fonts in the SBOM.** Under the CISA 2026 minimum elements, attach a
   component hash, a version, and an SPDX license identifier to every font
   family you ship; Fontist's checksums, import provenance, and license
   classification provide the source facts.
3. **Keep OFL 1.1 obligations explicit.** Include the license and copyright
   notices, respect Reserved Font Names on modified builds, and do not assume
   an "or later" upgrade clause that the OFL deliberately omits.
4. **Self-host verified WOFF2.** Prefer self-hosted, subsetted WOFF2 and
   variable fonts where they fit; verify the bytes and pin them with
   manifests so every runner installs the same files.
5. **Measure without tracking people.** Use the funnel taxonomy and
   aggregate-only reporting above; if no collector is enabled, say so rather
   than estimating.

## Sources

- The Unicode Consortium, [Unicode 18.0.0](https://www.unicode.org/versions/Unicode18.0.0/),
  released 16 September 2026; UCD XML at
  `https://www.unicode.org/Public/18.0.0/ucdxml/ucd.all.flat.zip`.
- ISO/IEC, [ISO/IEC 14496-22:2026](https://www.iso.org/standard/14496-22),
  Open font format, Edition 5, July 2026.
- CISA, [2026 Minimum Elements for a Software Bill of Materials (SBOM)](https://www.cisa.gov/resources-tools/resources/2026-minimum-elements-software-bill-materials-sbom),
  29 July 2026; [announcement](https://www.cisa.gov/news-events/news/cisa-and-partners-unveil-updated-software-bill-materials-resource-improves-transparency-security-and).
- OWASP/Ecma, [CycloneDX specification overview](https://cyclonedx.org/specification/overview/),
  version 1.7 (21 October 2025), ECMA-424 (10 December 2025).
- Linux Foundation, [SPDX specifications](https://spdx.dev/specifications/)
  and [SPDX 3.0.1](https://spdx.github.io/spdx-spec/v3.0.1/).
- SIL Global, [SIL Open Font License](https://openfontlicense.org/) and
  [OFL FAQ 1.1-update8, November 2026](https://openfontlicense.org/documents/OFL-FAQ.txt).
- HTTP Archive, [2025 Web Almanac — Fonts](https://almanac.httparchive.org/en/2025/fonts),
  DOI [10.5281/zenodo.18246295](https://doi.org/10.5281/zenodo.18246295).
- Fontist registry snapshot from `public/formulas-data.json` and
  `public/unicode-version.json`, generated 1 January 2027 with
  `node scripts/report-snapshot.mjs`; formulas source:
  [fontist/formulas](https://github.com/fontist/formulas).

*Methodology: external figures are quoted from the linked primary sources
accessed on 1 January 2027. Registry and Unicode counts are computed from the
repository's generated data, not estimated. Funnel rates are intentionally
not reported until a privacy-respecting aggregate collector has collected a
full period; see the [reports page](/reports) and the
[funnel analytics guidance](https://github.com/fontist/fontist.github.io/blob/main/reports/FUNNEL-ANALYTICS.md).*
