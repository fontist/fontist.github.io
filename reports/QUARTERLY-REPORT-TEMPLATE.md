# Fontist quarterly supply-chain report — template

Copy this file to `reports/YYYY-QN.md` and replace every bracketed
placeholder. Keep the evidence links and state the access date for each
source. Never invent statistics: quote only what a cited source says, or
compute from the repository snapshot command.

---

# State of the font supply chain — 2027 Q[N]

**Period:** 2027-01-01 to 2027-03-31
**Published:** 2027-04-[DD]
**Maintainer:** [name/handle]
**Sources accessed:** 2027-04-[DD]

## 1. Executive summary

- [Three to five bullets: what changed this quarter across Unicode, the Open
  Font Format standard, SBOM requirements, font licensing, and delivery.]
- [One bullet on the Fontist registry and one on the site funnel.]

## 2. Standards and encoding

- **Unicode:** current version [X.Y.Z], released [date], [new characters]
  added, total [count]. Document new blocks/scripts and any impact on the
  site dataset (`public/unicode-version.json`). Source:
  [Unicode version summary](https://www.unicode.org/versions/).
- **ISO/IEC 14496-22 (Open Font Format):** current edition [N], published
  [date], replaced [prior edition]. Source:
  [ISO catalogue](https://www.iso.org/standard/14496-22).
- **Notable changes:** [anything new; link primary source.]

## 3. Software supply chain and SBOM

- **CISA / partners SBOM minimum elements:** current edition [date], [new
  elements or changes]. Source:
  [CISA 2026 Minimum Elements](https://www.cisa.gov/resources-tools/resources/2026-minimum-elements-software-bill-materials-sbom).
- **Formats:** CycloneDX [current version] ([release date]);
  ECMA-424 [edition]; SPDX [current version] (ISO/IEC 5962:2021).
  Sources: [CycloneDX](https://cyclonedx.org/specification/overview/),
  [SPDX](https://spdx.dev/specifications/).
- **Font-layer alignment:** [e.g. registry resources with SHA-256 checksums,
  SPDX identifiers in the license reference, import provenance coverage —
  run `node scripts/report-snapshot.mjs` for counts.]

## 4. Font licensing

- **OFL:** current license version and FAQ revision (for example OFL 1.1
  with the November 2026 FAQ 1.1-update8). Confirm at
  [openfontlicense.org](https://openfontlicense.org/).
- **Other licensing changes:** [any updates to license reference entries,
  SPDX identifiers, or formula license categories this quarter.]
- **Registry license mix:** paste the `License category` table from
  `node scripts/report-snapshot.mjs`.

## 5. Delivery and self-hosting trends

- Quote the latest [Web Almanac Fonts chapter](https://almanac.httparchive.org/en/2025/fonts)
  figures with the survey year: self-hosting share, Google Fonts share,
  WOFF2 share, variable-font adoption. Update when the next Almanac ships.
- [Other primary sources: release notes, browser/foundry announcements.]
- **Fontist-relevant delivery changes:** [subsetting, WOFF2, variable
  instancing, self-host CSS support; link docs/CLI references.]

## 6. Fontist registry snapshot

Generated with:

```bash
npm run fetch-data          # once, if public/formulas-data.json is absent
node scripts/report-snapshot.mjs
```

[Paste the generated markdown tables: totals, by source, by license category,
Unicode dataset version/blocks/characters.]

- Delta vs previous quarter: [formulas +N, families +N, styles +N, source
  changes, license changes].

## 7. Site funnel: landing → docs / install

Method and privacy policy: [reports/FUNNEL-ANALYTICS.md](FUNNEL-ANALYTICS.md).

- Collector status this quarter: [enabled at `PUBLIC_FUNNEL_ENDPOINT=...` /
  not enabled — no aggregate events collected].
- Export file: [path or PR], aggregate-only, schema checked.
- Generated with:

  ```bash
  node scripts/funnel-report.mjs funnel-YYYY-QN.json
  ```

[Paste the page-level table: landing views, docs clicks, install clicks,
Landing → docs, Landing → install, Docs → install.]

- Interpretation: [which audience pages convert, sample size caveats,
  changes to CTA placement or UTM taxonomy.]
- Data-quality notes: [bot filtering, GPC/DNT opt-outs, missing days.]

## 8. Recommendations

- [Owner + action + rationale, for standards, SBOM, licensing, delivery,
  registry, or site changes.]
- [What Fontist should ship next quarter.]

## 9. Sources

| Source | URL | Accessed |
| --- | --- | --- |
| Unicode Standard version summary | https://www.unicode.org/versions/ | YYYY-MM-DD |
| ISO/IEC 14496-22 | https://www.iso.org/standard/14496-22 | YYYY-MM-DD |
| CISA 2026 SBOM Minimum Elements | https://www.cisa.gov/resources-tools/resources/2026-minimum-elements-software-bill-materials-sbom | YYYY-MM-DD |
| CycloneDX specification | https://cyclonedx.org/specification/overview/ | YYYY-MM-DD |
| SPDX specifications | https://spdx.dev/specifications/ | YYYY-MM-DD |
| SIL Open Font License / FAQ | https://openfontlicense.org/ | YYYY-MM-DD |
| Web Almanac Fonts | https://almanac.httparchive.org/en/2025/fonts | YYYY-MM-DD |
| Fontist formulas v5 | https://github.com/fontist/formulas | YYYY-MM-DD |

## 10. Verification checklist

- [ ] `npm test` passes
- [ ] `npm run build` passes (or CI build green)
- [ ] `npm run check:conformance` passes
- [ ] `node scripts/report-snapshot.mjs` output pasted unchanged
- [ ] Funnel numbers come from an aggregate export; no PII, no cookies
- [ ] Every external claim carries a primary-source link and access date
- [ ] No numbers extrapolated, rounded from memory, or copied without source
