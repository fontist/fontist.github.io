// Site information architecture: audience/use-case landing pages plus the
// primary navigation and footer link groups. Content is typed data; the
// pages in src/pages/use-cases/, /capabilities and /trust render it, and the
// nav/footer components read the menus below. tests/site-ia.test.mjs checks
// that every internal href resolves to a route or a content file.

export interface NavLink {
  href: string
  label: string
  sub?: string
}

export interface NavGroup {
  heading: string
  links: NavLink[]
}

export interface NavMenu {
  id: string
  label: string
  groups: NavGroup[]
}

export interface AudienceProof {
  value: string
  label: string
}

export interface AudienceOutcome {
  title: string
  body: string
  href?: string
  linkLabel?: string
}

export interface AudienceQuickstart {
  title: string
  filename?: string
  code: string
}

export interface AudienceRelated {
  label: string
  href: string
  note?: string
}

export interface Audience {
  slug: string
  navLabel: string
  eyebrow: string
  title: string
  deck: string
  metaTitle: string
  metaDescription: string
  problems: { title: string; body: string }[]
  outcomes: AudienceOutcome[]
  quickstarts: AudienceQuickstart[]
  proof: AudienceProof[]
  related: AudienceRelated[]
  guideSlugs: string[]
}

export const AUDIENCES: Audience[] = [
  {
    slug: 'developers',
    navLabel: 'For developers',
    eyebrow: 'Use case · Individual & developer',
    title: 'Every typeface you need, one command away.',
    deck: 'Install openly-licensed fonts on Windows, Linux, and macOS without chasing download pages or platform font folders — then convert, subset, and instance them with the same toolchain.',
    metaTitle: 'Fontist for developers — install, convert, and manage fonts from the command line',
    metaDescription:
      'Install fonts by name across Windows, Linux, and macOS, convert formats with Fontisan, and browse 4,300+ formulas, families, and Unicode coverage.',
    problems: [
      {
        title: 'Download pages are not a workflow',
        body: 'Archives, mirrors, license prompts, and inconsistent file names make every new machine a scavenger hunt.',
      },
      {
        title: 'Every OS has its own font folder',
        body: 'Desktop apps, PDF toolchains, and browsers look in different places; font caches and permissions differ per platform.',
      },
      {
        title: 'Files arrive in the wrong shape',
        body: 'A project may need WOFF2 for the web, a TTF instance at wght=600, or a subset containing only the glyphs a document uses.',
      },
      {
        title: 'Coverage is guesswork',
        body: 'Choosing a family means checking which weights exist, which scripts are covered, and which license applies.',
      },
    ],
    outcomes: [
      {
        title: 'Install by name, or by capability',
        body: 'fontist install resolves a family through a formula, downloads the declared files, verifies their SHA-256 checksums, and installs to ~/.fontist/fonts (or your user or system font directory). fontist find filters formulas by format, variable axis, or category.',
        href: '/families',
        linkLabel: 'Browse font families',
      },
      {
        title: 'Convert, subset, and instance',
        body: 'Fontisan handles TTF, OTF, WOFF, WOFF2, TTC/OTC, DFONT, Type 1, SVG, and UFO — convert between formats, extract collection members, subset by text or codepoint, and pin variable axes to a static instance.',
        href: 'https://www.fontist.org/fontisan/',
        linkLabel: 'Fontisan documentation',
      },
      {
        title: 'Build local web CSS',
        body: 'fontist css prints a Google Fonts CSS2 URL for Google families, or with --local copies installed font files into a directory and writes a fonts.css with @font-face rules for each style.',
        href: 'https://www.fontist.org/fontist/cli/',
        linkLabel: 'Fontist CLI reference',
      },
      {
        title: 'Know what you installed',
        body: 'fontist status and fontist list report installed paths and state; the license reference covers 22 license entries and their permissions.',
        href: '/licenses',
        linkLabel: 'License reference',
      },
    ],
    quickstarts: [
      {
        title: 'Install a font and find it',
        code: `gem install fontist fontisan
fontist install "Roboto"
fontist status "Roboto"`,
      },
      {
        title: 'Convert for the web and subset',
        code: `fontisan convert ~/.fontist/fonts/Roboto-Regular.ttf --to woff2 --output Roboto.woff2
fontisan subset Roboto-Regular.ttf --chars "ABCDEFGHIJKLMNOPQRSTUVWXYZ" --output Roboto-subset.ttf
fontist css "Roboto" --local --output-dir ./public/fonts --font-format woff2`,
      },
      {
        title: 'Ask for a specific format or variable font',
        code: `fontist install "Abel" --format woff2
fontist install "Roboto Flex" --prefer-variable`,
      },
    ],
    proof: [
      { value: '{formulas}', label: 'installation formulas' },
      { value: '10+', label: 'font formats read and written' },
      { value: '3', label: 'engine tiers (Ruby, native, FFI)' },
      { value: '3', label: 'desktop platforms (Windows, Linux, macOS)' },
    ],
    related: [
      { label: 'Installing Fontist', href: '/guide/installation', note: 'Guide' },
      { label: 'Using Fontist', href: '/guide/usage', note: 'Guide' },
      { label: 'What is a Formula?', href: '/guide/what-is-formula', note: 'Guide' },
      { label: 'Choosing a Formula', href: '/guide/choosing-formula', note: 'Guide' },
      { label: 'Static and Variable Fonts', href: '/guide/static-and-variable-fonts', note: 'Guide' },
      { label: 'Web Development', href: '/guide/use-cases/web-development', note: 'Guide · use case' },
      { label: 'Desktop Publishing', href: '/guide/use-cases/desktop-publishing', note: 'Guide · use case' },
      { label: 'Fontist CLI reference', href: 'https://www.fontist.org/fontist/cli/', note: 'Documentation' },
      { label: 'Fontisan CLI reference', href: 'https://www.fontist.org/fontisan/cli/', note: 'Documentation' },
    ],
    guideSlugs: ['web-development', 'desktop-publishing'],
  },
  {
    slug: 'publishing',
    navLabel: 'For publishing & standards',
    eyebrow: 'Use case · Publishing & standards teams',
    title: 'Reproducible typography for documents, PDF, and standards.',
    deck: 'Fonts are part of a document’s contract. Fontist pins the exact families a publication needs on every runner, and Fontisan verifies the files before they are embedded.',
    metaTitle: 'Fontist for publishing and standards teams — reproducible fonts for PDF and documents',
    metaDescription:
      'Pin publication fonts in a manifest, provision them on every runner, and validate or subset them before embedding in PDF and standards documents.',
    problems: [
      {
        title: 'Output drifts between runners',
        body: 'A document that renders correctly on one machine and breaks on another is not reproducible.',
      },
      {
        title: 'PDF 2.0 and PDF/UA-2 raise the bar',
        body: 'PDF 2.0 removes the standard-14 font exception, and PDF/UA-2 requires every font to be embedded and mapped to Unicode.',
      },
      {
        title: 'Multilingual documents need supplementary fonts',
        body: 'CJK, Pan-European, and specialised script fonts often ship as optional system components rather than default installs.',
      },
      {
        title: 'Embedding has format constraints',
        body: 'Variable fonts, collections, and legacy Type 1 files each need different handling before a renderer will embed them.',
      },
    ],
    outcomes: [
      {
        title: 'Pin fonts in a manifest',
        body: 'A fonts.yml lists families and styles. fontist manifest install provisions them non-interactively; fontist manifest locations returns the installed paths for your renderer to consume.',
        href: 'https://www.fontist.org/fontist/guide/manifests',
        linkLabel: 'Manifest guide',
      },
      {
        title: 'Validate before publishing',
        body: 'Fontisan ships 21 named validation profiles — indexability, usability, production, web, spec_compliance, default, and the 229-check Fontspector parity profile — plus collection validation for TTC/OTC.',
        href: 'https://www.fontist.org/fontisan/guide/validation/',
        linkLabel: 'Validation guide',
      },
      {
        title: 'Embed-ready operations',
        body: 'Convert between TTF/OTF/WOFF/WOFF2/Type 1, extract members from TTC/OTC collections, subset for PDF or web profiles, and instance variable fonts when a tool needs a static file.',
        href: 'https://www.fontist.org/fontisan/cli/subset',
        linkLabel: 'Subset reference',
      },
      {
        title: 'Standards-aware font choice',
        body: 'Formula v5 records variable axes, formats, and source provenance; the site’s Unicode coverage and license reference make family selection auditable.',
        href: '/guide/static-and-variable-fonts',
        linkLabel: 'Static and variable fonts',
      },
    ],
    quickstarts: [
      {
        title: 'Install publication fonts from a manifest',
        filename: 'fonts.yml',
        code: `"Source Serif 4":
  - Regular
  - Bold
"Roboto":`,
      },
      {
        title: 'Provision the manifest and locate the files',
        code: `fontist manifest install fonts.yml --accept-all-licenses --hide-licenses
fontist manifest locations fonts.yml`,
      },
      {
        title: 'Validate before embedding',
        code: `fontisan validate font.ttf -t production
fontisan validate font.ttf -t fontspector
fontisan validate-collection NotoSansCJK.ttc --expected-faces 5`,
      },
    ],
    proof: [
      { value: '{formulas}', label: 'installation formulas' },
      { value: '21', label: 'named validation profiles' },
      { value: '229', label: 'Fontspector parity checks' },
      { value: '22', label: 'license reference entries' },
    ],
    related: [
      { label: 'Document Generation', href: '/guide/use-cases/document-generation', note: 'Guide · use case' },
      { label: 'PDF Generation', href: '/guide/use-cases/pdf-generation', note: 'Guide · use case' },
      { label: 'Desktop Publishing', href: '/guide/use-cases/desktop-publishing', note: 'Guide · use case' },
      { label: 'Static and Variable Fonts', href: '/guide/static-and-variable-fonts', note: 'Guide' },
      { label: 'Validation guide', href: 'https://www.fontist.org/fontisan/guide/validation/', note: 'Documentation' },
      { label: 'License reference', href: '/licenses', note: 'Reference' },
    ],
    guideSlugs: ['document-generation', 'pdf-generation', 'desktop-publishing'],
  },
  {
    slug: 'ci',
    navLabel: 'For CI & platform teams',
    eyebrow: 'Use case · CI, platform & DevOps',
    title: 'Fonts as infrastructure: deterministic installs in every pipeline.',
    deck: 'Install fonts non-interactively on hosted runners, containers, and cloud VMs. Declare what a build needs once, cache it, and get the same files every time.',
    metaTitle: 'Fontist for CI and platform teams — deterministic font installs on runners and containers',
    metaDescription:
      'Use the setup-fontist GitHub Action, manifests, containers, and standalone binaries to install fonts reproducibly in CI, Docker, and cloud VMs.',
    problems: [
      {
        title: 'Runner images lack the fonts your build expects',
        body: 'Document toolchains assume specific families that hosted images do not carry.',
      },
      {
        title: 'curl in a build step has no checksum or cache key',
        body: 'Ad-hoc downloads skip license handling, verification, and caching, and break when a URL changes.',
      },
      {
        title: 'Each runner OS installs fonts differently',
        body: 'Windows, macOS, and Linux use different font directories, caches, and install mechanics.',
      },
      {
        title: 'Licensed type cannot be public',
        body: 'Private or commercial fonts must be installable by builds without publishing formulas to a public registry.',
      },
    ],
    outcomes: [
      {
        title: 'A GitHub Action that understands fonts',
        body: 'fontist/setup-fontist@v2 installs Fontist, caches the tool and ~/.fontist against a manifest, and supports private formula repositories with a GitHub token.',
        href: '/integrations/github-actions',
        linkLabel: 'GitHub Actions integration',
      },
      {
        title: 'Manifests as build inputs',
        body: 'fonts.yml is the dependency list. fontist manifest install --accept-all-licenses runs unattended, and manifest locations feeds paths to PDF, LaTeX, or screenshot steps.',
        href: 'https://www.fontist.org/fontist/guide/manifests',
        linkLabel: 'Manifest guide',
      },
      {
        title: 'Containers and cloud VMs',
        body: 'Install into a Docker image layer or cloud VM with the same commands; the guides cover multi-stage images, Kubernetes, and platform licensing.',
        href: '/guide/use-cases/containerized',
        linkLabel: 'Docker and containers guide',
      },
      {
        title: 'Without a Ruby toolchain',
        body: 'Standalone Linux and macOS executables ship with each release, alongside .deb and .rpm packages, so build images can install fonts without a Ruby runtime.',
        href: 'https://github.com/fontist/fontist/releases',
        linkLabel: 'Release downloads',
      },
    ],
    quickstarts: [
      {
        title: 'GitHub Actions with a manifest and private formulas',
        code: `- uses: fontist/setup-fontist@v2
  with:
    formula-repos: |
      acme https://github.com/acme/fontist-formulas.git
- run: fontist manifest install fonts.yml --accept-all-licenses --hide-licenses`,
      },
      {
        title: 'Bake fonts into a container image',
        code: `FROM ruby:3.2-slim
RUN gem install fontist
COPY fonts.yml /srv/fonts.yml
RUN fontist manifest install /srv/fonts.yml --accept-all-licenses --hide-licenses`,
      },
      {
        title: 'Standalone binary on Linux',
        code: `curl -LO https://github.com/fontist/fontist/releases/download/v<version>/fontist-<version>-linux-x86_64
curl -LO https://github.com/fontist/fontist/releases/download/v<version>/SHA256SUMS
sha256sum --ignore-missing -c SHA256SUMS
chmod +x fontist-<version>-linux-x86_64`,
      },
    ],
    proof: [
      { value: 'v2', label: 'setup-fontist GitHub Action' },
      { value: '3', label: 'runner platforms: Ubuntu, macOS, Windows' },
      { value: '{formulas}', label: 'installation formulas' },
      { value: '2', label: 'standalone executable platforms: Linux, macOS' },
    ],
    related: [
      { label: 'GitHub Actions integration', href: '/integrations/github-actions', note: 'Integration' },
      { label: 'CI/CD & Servers', href: '/guide/use-cases/server-side', note: 'Guide · use case' },
      { label: 'Docker & Containers', href: '/guide/use-cases/containerized', note: 'Guide · use case' },
      { label: 'Cloud VMs', href: '/guide/use-cases/cloud-vms', note: 'Guide · use case' },
      { label: 'Private Formula Repositories', href: '/guide/private-repositories', note: 'Guide' },
      { label: 'setup-fontist action', href: 'https://github.com/fontist/setup-fontist', note: 'GitHub' },
    ],
    guideSlugs: ['server-side', 'containerized', 'cloud-vms'],
  },
  {
    slug: 'licensing',
    navLabel: 'For licensing & compliance',
    eyebrow: 'Use case · Font vendors, licensing & compliance',
    title: 'License-aware font distribution you can audit.',
    deck: 'Every formula carries its license and source. Classify what you install, require acceptance where a license demands it, and distribute private or commercial type through private formula repositories.',
    metaTitle: 'Fontist for font vendors, licensing, and compliance — auditable, license-aware font distribution',
    metaDescription:
      'Classify formulas by license, record checksums and import provenance, require agreement acceptance, and distribute licensed fonts through private repositories.',
    problems: [
      {
        title: 'Fonts enter without a license record',
        body: 'Files arrive through design archives, apps, and build steps with no record of origin or terms.',
      },
      {
        title: 'Obligations travel with the file',
        body: 'OFL 1.1 attaches conditions to redistribution, modification, and Reserved Font Names; commercial foundries attach their own terms.',
      },
      {
        title: 'Compliance needs provenance',
        body: 'Auditors ask where a font came from, what version it is, and what it may be embedded in.',
      },
      {
        title: 'Licensed type cannot go public',
        body: 'Foundry fonts must be installable by builds without publishing formulas to a public registry.',
      },
    ],
    outcomes: [
      {
        title: 'License classification on every formula',
        body: 'Formula records are grouped into open source, freely distributable, platform restricted, bundled software, and unknown. The license reference documents permissions and SPDX identifiers across 22 license entries.',
        href: '/licenses',
        linkLabel: 'License reference',
      },
      {
        title: 'Consent where it is required',
        body: 'Formulas can carry a required license agreement. fontist install shows the terms and needs confirmation unless --accept-all-licenses is passed for an unattended run.',
        href: '/guide/formula-structure',
        linkLabel: 'Formula structure',
      },
      {
        title: 'Private formula repositories',
        body: 'Host formulas for licensed or internal fonts in a private Git repository, register them with fontist repo setup, and install by name like any public formula.',
        href: '/guide/private-repositories',
        linkLabel: 'Private repositories guide',
      },
      {
        title: 'Provenance on record',
        body: 'Formula v5 resources declare URLs, SHA-256 checksums, and file sizes; typed import_source metadata records the upstream Google commit, SIL version, macOS asset, or Windows capability behind a formula.',
        href: '/trust',
        linkLabel: 'Trust & provenance',
      },
    ],
    quickstarts: [
      {
        title: 'Register a private foundry repository',
        code: `fontist repo setup acme https://github.com/acme/fontist-formulas.git
fontist repo update acme
fontist install "Acme Grotesk" --accept-all-licenses`,
      },
      {
        title: 'Inspect embedded font metadata',
        code: `fontisan info AcmeGrotesk-Regular.otf --format json`,
      },
      {
        title: 'Review the license reference for a family',
        code: `fontist list "Acme Grotesk"
open https://www.fontist.org/licenses`,
      },
    ],
    proof: [
      { value: '{formulas}', label: 'classified formulas' },
      { value: '22', label: 'license reference entries' },
      { value: '5', label: 'license categories' },
      { value: 'SHA-256', label: 'checksum on every declared resource' },
    ],
    related: [
      { label: 'License reference', href: '/licenses', note: 'Reference' },
      { label: 'Private Formula Repositories', href: '/guide/private-repositories', note: 'Guide' },
      { label: 'Creating a Formula', href: '/guide/create-formula', note: 'Guide' },
      { label: 'Formula Structure', href: '/guide/formula-structure', note: 'Guide' },
      { label: 'Trust & provenance', href: '/trust', note: 'Platform' },
      { label: 'Capabilities', href: '/capabilities', note: 'Platform' },
      { label: 'Fontist CLI reference', href: 'https://www.fontist.org/fontist/cli/', note: 'Documentation' },
    ],
    guideSlugs: ['desktop-publishing'],
  },
  {
    slug: 'ai-pipelines',
    navLabel: 'For AI & document pipelines',
    eyebrow: 'Use case · AI & document pipelines',
    title: 'Deterministic fonts for AI-generated documents.',
    deck: 'Agents can draft text, HTML, and PDF pipelines; they still need fonts that exist, render as intended, and are licensed for the job. Fontist gives automated pipelines a scriptable, verifiable font layer.',
    metaTitle: 'Fontist for AI and document pipelines — scriptable, validated font provisioning',
    metaDescription:
      'Provision fonts unattended, validate generated font files, subset or instance them on demand, and query the formula registry with machine-readable output.',
    problems: [
      {
        title: 'Generated CSS can name a missing font',
        body: 'An agent can emit a document or stylesheet that references a family the machine does not have.',
      },
      {
        title: 'Generated files need validation',
        body: 'Font files produced or downloaded by a pipeline need structural checks before a renderer or browser sees them.',
      },
      {
        title: 'Each target wants a different artifact',
        body: 'Document pipelines need subsets or static instances; web targets need WOFF2.',
      },
      {
        title: 'Automation cannot answer prompts',
        body: 'Unattended runs need explicit license acceptance and paths that downstream tools can parse.',
      },
    ],
    outcomes: [
      {
        title: 'Unattended provisioning',
        body: 'fontist manifest install runs without prompts when passed --accept-all-licenses, and fontist manifest locations returns exact paths for downstream tools.',
        href: 'https://www.fontist.org/fontist/guide/manifests',
        linkLabel: 'Manifest guide',
      },
      {
        title: 'Validation as a gate',
        body: 'fontisan validate runs profile-based checks, including the 229-check Fontspector parity profile, and can validate collections face by face.',
        href: 'https://www.fontist.org/fontisan/guide/validation/',
        linkLabel: 'Validation guide',
      },
      {
        title: 'On-demand conversion and subsetting',
        body: 'Convert to WOFF2 for generated pages, subset to the glyphs a document actually uses, or instance a variable font at the axis values a design calls for.',
        href: 'https://www.fontist.org/fontisan/cli/subset',
        linkLabel: 'Subset reference',
      },
      {
        title: 'Machine-readable discovery',
        body: 'fontist find returns fonts by format, variable axis, or category, with --json for pipelines; fontisan info and validate emit text, YAML, or JSON.',
        href: 'https://www.fontist.org/fontist/cli/',
        linkLabel: 'Fontist CLI reference',
      },
    ],
    quickstarts: [
      {
        title: 'Provision fonts for a document job',
        code: `fontist manifest install fonts.yml --accept-all-licenses --hide-licenses
fontist manifest locations fonts.yml`,
      },
      {
        title: 'Validate and subset a generated font',
        code: `fontisan validate generated.ttf -t production
fontisan subset generated.ttf --chars "The quick brown fox" --output subset.ttf`,
      },
      {
        title: 'Find a variable font by axis',
        code: `fontist find --axes wght,wdth --json`,
      },
    ],
    proof: [
      { value: '229', label: 'Fontspector parity checks' },
      { value: '10+', label: 'font formats read and written' },
      { value: 'JSON · YAML', label: 'machine-readable output' },
      { value: '{formulas}', label: 'installation formulas' },
    ],
    related: [
      { label: 'Capabilities', href: '/capabilities', note: 'Platform' },
      { label: 'Trust & provenance', href: '/trust', note: 'Platform' },
      { label: 'Document Generation', href: '/guide/use-cases/document-generation', note: 'Guide · use case' },
      { label: 'PDF Generation', href: '/guide/use-cases/pdf-generation', note: 'Guide · use case' },
      { label: 'Validation guide', href: 'https://www.fontist.org/fontisan/guide/validation/', note: 'Documentation' },
      { label: 'Fontisan CLI reference', href: 'https://www.fontist.org/fontisan/cli/', note: 'Documentation' },
    ],
    guideSlugs: ['document-generation', 'pdf-generation'],
  },
]

export const AUDIENCE_BY_SLUG: Record<string, Audience> = Object.fromEntries(
  AUDIENCES.map((a) => [a.slug, a]),
)

export function findAudience(slug: string): Audience | undefined {
  return AUDIENCE_BY_SLUG[slug]
}

// The seven VitePress-era use-case articles under src/content/guide/use-cases.
export interface GuideUseCase {
  slug: string
  title: string
  blurb: string
}

export const GUIDE_USE_CASES: GuideUseCase[] = [
  {
    slug: 'document-generation',
    title: 'Document Generation',
    blurb: 'Reproducible document builds with Pandoc, Asciidoctor, and LaTeX.',
  },
  {
    slug: 'pdf-generation',
    title: 'PDF Generation',
    blurb: 'Fonts for PDF toolchains in Ruby, Python, and JavaScript.',
  },
  {
    slug: 'desktop-publishing',
    title: 'Desktop Publishing',
    blurb: 'Install fonts for InDesign, Illustrator, and Scribus workflows.',
  },
  {
    slug: 'web-development',
    title: 'Web Development',
    blurb: 'Download and manage fonts for self-hosted web projects.',
  },
  {
    slug: 'server-side',
    title: 'CI/CD & Servers',
    blurb: 'Reproducible font installation on build servers and runners.',
  },
  {
    slug: 'containerized',
    title: 'Docker & Containers',
    blurb: 'Bake fonts into container images and Kubernetes workloads.',
  },
  {
    slug: 'cloud-vms',
    title: 'Cloud VMs',
    blurb: 'Provision fonts on AWS, Azure, and GCP virtual machines.',
  },
]

// Primary navigation. Plain links stay in NavBar; the menus below render as
// dropdowns so the bar holds three groups plus four links.
export const NAV_MENUS: NavMenu[] = [
  {
    id: 'solutions',
    label: 'Solutions',
    groups: [
      {
        heading: 'Use cases',
        links: [
          { href: '/use-cases', label: 'All use cases', sub: 'Choose a path by role' },
          ...AUDIENCES.map((a) => ({ href: `/use-cases/${a.slug}`, label: a.navLabel, sub: a.eyebrow.split('· ')[1] })),
        ],
      },
      {
        heading: 'Platform',
        links: [
          { href: '/capabilities', label: 'Capabilities', sub: 'Every font operation in one stack' },
          { href: '/trust', label: 'Trust & provenance', sub: 'Integrity, licensing, and releases' },
          { href: '/integrations/github-actions', label: 'GitHub Actions', sub: 'Install fonts on runners' },
        ],
      },
    ],
  },
  {
    id: 'registry',
    label: 'Registry',
    groups: [
      {
        heading: 'Browse',
        links: [
          { href: '/v1/formulas', label: 'Formulas', sub: 'Installation recipes' },
          { href: '/publishers', label: 'Publishers', sub: 'Open source font sources' },
          { href: '/families', label: 'Families', sub: 'Canonical font families' },
          { href: '/licenses', label: 'Licenses', sub: 'Permissions and SPDX' },
          { href: '/unicode', label: 'Unicode', sub: 'Blocks, scripts, and coverage' },
          { href: '/compare', label: 'Compare fonts', sub: 'Specimens side by side' },
        ],
      },
    ],
  },
]

export const NAV_LINKS: NavLink[] = [
  { href: '/guide', label: 'Guide' },
  { href: '/blog', label: 'News' },
  { href: '/about', label: 'About' },
]

// Footer columns. `external: true` links are checked as URLs, not routes.
export interface FooterColumn {
  title: string
  links: (NavLink & { external?: boolean })[]
}

export const FOOTER_COLUMNS: FooterColumn[] = [
  {
    title: 'Solutions',
    links: [
      { href: '/use-cases', label: 'Use cases' },
      { href: '/capabilities', label: 'Capabilities' },
      { href: '/trust', label: 'Trust & provenance' },
      { href: '/compare', label: 'Compare fonts' },
    ],
  },
  {
    title: 'Reference',
    links: [
      { href: '/guide', label: 'Practical guide' },
      { href: '/faq', label: 'FAQ' },
      { href: '/integrations/github-actions', label: 'GitHub Actions' },
      { href: '/about', label: 'About Fontist' },
      { href: '/blog', label: 'News' },
      { href: '/reports', label: 'Reports' },
    ],
  },
  {
    title: 'Registry',
    links: [
      { href: '/v1/formulas', label: 'Formulas' },
      { href: '/publishers', label: 'Publishers' },
      { href: '/families', label: 'Families' },
      { href: '/licenses', label: 'Licenses' },
      { href: '/unicode', label: 'Unicode' },
    ],
  },
  {
    title: 'Ecosystem',
    links: [
      { href: 'https://www.fontist.org/fontist/', label: 'Fontist CLI', external: true },
      { href: 'https://www.fontist.org/fontisan/', label: 'Fontisan', external: true },
      { href: 'https://github.com/fontist/formulas', label: 'Formulas repo', external: true },
      { href: 'https://github.com/fontist/setup-fontist', label: 'Setup action', external: true },
    ],
  },
]
