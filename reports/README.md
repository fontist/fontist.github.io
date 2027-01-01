# Fontist reports

Operational and published reports about the font supply chain and the
fontist.org funnel.

| File | Purpose |
| --- | --- |
| [FUNNEL-ANALYTICS.md](FUNNEL-ANALYTICS.md) | Privacy-respecting funnel instrumentation, UTM taxonomy, and measurement rules for the audience/use-case pages |
| [QUARTERLY-REPORT-TEMPLATE.md](QUARTERLY-REPORT-TEMPLATE.md) | Reusable quarterly report template |
| [2027 state of the font supply chain](https://www.fontist.org/blog/2027-01-01-state-of-the-font-supply-chain/) | Published annual report (source: `src/content/blog/2027-01-01-state-of-the-font-supply-chain.mdx`) |

## Tooling

- `node scripts/report-snapshot.mjs [--json] [--out file]` — registry and
  Unicode snapshot from `public/formulas-data.json` and
  `public/unicode-version.json`.
- `node scripts/funnel-report.mjs events.json [--group page|campaign|placement|all] [--json] [--out file]`
  — landing → docs/install conversion table from aggregate funnel events.
- `node scripts/gen-unicode-data.mjs [--unicode-version=X.Y.Z]` — regenerate
  the Unicode browser dataset (currently Unicode 18.0.0).

Funnel tracking implementation lives in `src/lib/funnel.ts`,
`src/scripts/funnel.ts`, and `scripts/funnel-report.mjs`; tests live in
`src/lib/__tests__/funnel.test.ts`,
`scripts/__tests__/funnel-report.test.mjs`, and
`scripts/__tests__/site-funnel.test.mjs`.
