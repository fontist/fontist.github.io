# Privacy-respecting funnel analytics and UTM guidance

This document defines how fontist.org measures the path from the new
audience/use-case landing pages to documentation and installation, without
cookies, user identifiers, or third-party behavioural analytics. It matches
the public [privacy policy](../src/pages/privacy.astro): no tracking cookies
and no third-party behavioural analytics.

## Funnel definition

| Step | Event | Where it fires | Meaning |
| --- | --- | --- | --- |
| 1 | `landing_view` | `/`, `/use-cases`, `/use-cases/<slug>`, `/capabilities`, `/trust` | A landing page was rendered |
| 2 | `docs_click` | CTA links tagged `data-funnel-step="docs"` | The visitor chose documentation/reference |
| 3 | `install_click` | CTA links tagged `data-funnel-step="install"` | The visitor chose an installation path |

Conversion definitions (computed by `scripts/funnel-report.mjs`):

- **Landing → docs** = `docs_click / landing_view`
- **Landing → install** = `install_click / landing_view`
- **Docs → install** = `install_click / docs_click`

Landing views and clicks are counted per page (or per campaign/placement with
`--group`). Do not report a rate when its denominator is zero; the report tool
prints `n/a`.

The audience pages instrumented today:

| Page | Campaign (`utm_campaign`) | Medium (`utm_medium`) |
| --- | --- | --- |
| `/use-cases/<slug>` | `use-case-<slug>` | `use-case` |
| `/use-cases` | `use-cases-hub` | `use-cases` |
| `/capabilities` | `capabilities` | `capabilities` |
| `/trust` | `trust` | `trust` |

Placements (`utm_content` / `data-funnel-placement`) identify the CTA slot:
`hero-primary`, `hero-capabilities`, `outcome-<n>`, `related-<n>`,
`guide-<slug>`, `quickstart-fontist-docs`, `stack-<n>`, etc.

## Privacy rules (non-negotiable)

1. **No cookies, no localStorage, no fingerprinting.** The tracker in
   `src/scripts/funnel.ts` reads only `location.pathname`, allowlisted
   `utm_*` query parameters, and the clicked anchor's `data-funnel-*`
   attributes.
2. **No personal data.** Event payloads contain only: `event`, sanitised
   `page` path, `target`, `placement`, query-free `destination` (origin +
   pathname), and at most the five allowlisted UTM parameters, each truncated
   to 100 characters. Never send emails, user ids, tokens, search terms, or
   full query strings.
3. **Opt-out is honoured.** The script exits without emitting when Global
   Privacy Control (`navigator.globalPrivacyControl`) is true,
   `navigator.doNotTrack` is `1` or `yes`, or the browser is under automation
   (`navigator.webdriver`).
4. **No network calls by default.** Without `PUBLIC_FUNNEL_ENDPOINT` the
   script only dispatches the local `fontist:funnel` CustomEvent; it makes no
   request. When an endpoint is configured, events are sent with
   `navigator.sendBeacon` (fallback `fetch` with `credentials: 'omit'`) as
   `text/plain` so no CORS preflight or cookies ride along.
5. **Aggregate storage only.** The receiving endpoint must discard IP
   addresses and user agents at ingestion, store only daily aggregate counts
   per event/page/placement/campaign, and never build per-visitor sessions.
   If the team cannot operate such an endpoint, use a cookieless,
   aggregate-only privacy analytics provider (for example Plausible or
   GoatCounter) configured in "no cookies / no personal data" mode — never a
   behavioural analytics product.
6. **External citations carry no UTM tags.** Do not decorate links to
   unicode.org, iso.org, cisa.gov, cyclonedx.org, spdx.dev,
   openfontlicense.org, almanac.httparchive.org, or other third parties.
7. **UTMs only leave the property.** On-site links between fontist.org pages
   carry `data-funnel-step` / `data-funnel-placement` attributes but keep
   clean URLs (no `utm_*`), so canonical URLs, caching, and link checks stay
   intact. UTM parameters are added only to cross-property links: the docs
   subsites (`/fontist/`, `/fontisan/`, `/formulas/`) and install entry
   points outside this site (GitHub `setup-fontist`, releases).

## UTM taxonomy

All parameters are lowercase ASCII, hyphen-separated, and carry no personal
data.

| Parameter | Value | Example |
| --- | --- | --- |
| `utm_source` | Always `fontist.org` for links originating on this site | `fontist.org` |
| `utm_medium` | Page group: `use-case`, `use-cases`, `capabilities`, `trust`, `report` | `use-case` |
| `utm_campaign` | Stable campaign key for the page or report | `use-case-developers`, `state-of-font-supply-chain-2027` |
| `utm_content` | CTA placement | `hero-primary`, `outcome-2`, `quickstart-fontist-docs` |
| `utm_term` | Optional segment/theme qualifier (only when it adds information) | `publishing` |

Implementation helper: `funnelLink(href, { medium, campaign, content, step? })`
in `src/lib/funnel.ts`. It classifies the destination
(`classifyFunnelTarget`), leaves internal links clean, stamps
`data-funnel-step`/`data-funnel-placement`, and appends UTMs only to
cross-property links. Tests in `src/lib/__tests__/funnel.test.ts` enforce the
taxonomy and privacy rules.

Campaign naming for the annual report and its promotions:
`state-of-font-supply-chain-2027` (medium `report`). Use the same campaign key
for any newsletter/social links pointing at the report so quarterly reports can
compare landed sessions; never put names, email addresses, or message text in
UTM values.

## Enabling collection

Build-time environment variable:

```bash
PUBLIC_FUNNEL_ENDPOINT=https://stats.example.org/fontist/funnel npm run build
```

The endpoint receives `POST` bodies shaped like:

```json
{
  "event": "docs_click",
  "page": "/use-cases/developers",
  "target": "docs",
  "placement": "hero-primary",
  "destination": "https://www.fontist.org/fontist/",
  "utm_source": "fontist.org",
  "utm_medium": "use-case",
  "utm_campaign": "use-case-developers",
  "utm_content": "hero-primary"
}
```

The public CI build today runs with no `PUBLIC_FUNNEL_ENDPOINT`, so it emits no
beacons; instrumentation is live in the markup (`data-funnel-*` attributes and
cross-property UTMs) so enabling a first-party collector requires only the
build variable.

## Producing the quarterly numbers

1. Export aggregate events for the quarter from the collector as JSON
   (`[{ "event": ..., "page": ..., "placement": ..., "utm_campaign": ... }]`
   or `{ "events": [...] }`). Strip any rows containing anything outside the
   allowlisted schema before saving the export.
2. Run:

   ```bash
   node scripts/funnel-report.mjs funnel-2027-Q1.json
   node scripts/funnel-report.mjs funnel-2027-Q1.json --group campaign --json
   ```

3. Paste the table into the funnel section of
   `reports/QUARTERLY-REPORT-TEMPLATE.md` and state the period, denominator
   sizes, and any gaps. If no collector was enabled for the period, record
   "no aggregate events collected" rather than estimating.
4. Also run `node scripts/report-snapshot.mjs` for the registry/Unicode
   snapshot. Do not fabricate or extrapolate numbers.

## Verification

`npm test` covers the pure helpers (`src/lib/__tests__/funnel.test.ts`) and
the report tool (`scripts/__tests__/funnel-report.test.mjs`). After a build,
`scripts/__tests__/site-funnel.test.mjs` checks that every `/use-cases/*` page
renders at least one docs/install CTA with the funnel attributes, that
cross-property docs/install links carry UTMs, and that no UTM parameters leak
onto external citation hosts.
