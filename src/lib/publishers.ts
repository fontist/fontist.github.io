// Open source font publishers — the data behind /publishers and
// /publishers/<slug> (fontist/fontist.github.io#6).
//
// Two kinds of publisher are featured:
//   - source collections generated from a public font library (Google Fonts,
//     SIL International), matched by the formula registry's `sourceType`;
//   - open source foundries and projects whose formulas were curated
//     individually, matched by an explicit list of formula slugs.
//
// Counts on the pages are computed from public/formulas-data.json at build
// time — nothing here hardcodes totals.

export interface Publisher {
  slug: string
  name: string
  kind: 'source' | 'foundry'
  homepage: string
  description: string
  /** Registry sourceType for generated collections (google, sil). */
  sourceType?: string
  /** Explicit formula slugs for curated foundries/projects. */
  formulaSlugs?: string[]
}

export const PUBLISHERS: Publisher[] = [
  {
    slug: 'google-fonts',
    name: 'Google Fonts',
    kind: 'source',
    homepage: 'https://fonts.google.com/',
    description:
      'The open-source font library from Google. Google Fonts formulas are generated from the google/fonts repository and every one is openly licensed.',
    sourceType: 'google',
  },
  {
    slug: 'sil-international',
    name: 'SIL International',
    kind: 'source',
    homepage: 'https://scripts.sil.org/',
    description:
      'Fonts from SIL International, the language-technology organization behind the SIL Open Font License and writing-system fonts for languages around the world.',
    sourceType: 'sil',
  },
  {
    slug: 'adobe',
    name: 'Adobe',
    kind: 'foundry',
    homepage: 'https://github.com/adobe-fonts',
    description:
      'Adobe’s open-source Source family — Source Code Pro, Source Sans Pro, Source Serif Pro, and Source Han Sans.',
    formulaSlugs: ['source'],
  },
  {
    slug: 'jetbrains',
    name: 'JetBrains',
    kind: 'foundry',
    homepage: 'https://www.jetbrains.com/',
    description: 'JetBrains Mono, the open-source monospace typeface for developers.',
    formulaSlugs: ['jetbrains_mono'],
  },
  {
    slug: 'lxgw',
    name: 'LXGW',
    kind: 'foundry',
    homepage: 'https://github.com/lxgw',
    description:
      'LXGW’s open-source CJK typefaces, including LXGW WenKai, LXGW Neo XiHei, LXGW Neo ZhiSong, and LXGW Heart Serif.',
    formulaSlugs: [
      'lxgw_wenkai',
      'lxgw_wenkai_tc',
      'lxgw_neo_xihei',
      'lxgw_neo_zhisong',
      'lxgw_xihei_cl',
      'lxgw_xihei_mn',
      'lxgw_zhisong_cl',
      'lxgw_zhisong_mn',
      'lxgw_heart_serif',
      'lxgw_fasmart_gothic',
    ],
  },
  {
    slug: 'noto',
    name: 'Noto',
    kind: 'foundry',
    homepage: 'https://fonts.google.com/noto',
    description:
      'The Noto family from Google, designed for comprehensive Unicode coverage — here the curated Noto Sans, Noto Sans CJK, and Noto Serif CJK formulas.',
    formulaSlugs: ['noto_sans_ext', 'noto_sans_cjk', 'noto_serif_cjk'],
  },
  {
    slug: 'gust',
    name: 'GUST e-foundry',
    kind: 'foundry',
    homepage: 'https://www.gust.org.pl/projects/e-foundry/',
    description:
      'The TeX Gyre typefaces and TeX Gyre Math from GUST, the Polish TeX Users Group.',
    formulaSlugs: ['tex', 'tex_gyre_math'],
  },
  {
    slug: 'liberation',
    name: 'Liberation Fonts',
    kind: 'foundry',
    homepage: 'https://github.com/liberationfonts/liberation-fonts',
    description: 'The Liberation font family — Liberation Mono, Liberation Sans, and Liberation Serif.',
    formulaSlugs: ['liberation'],
  },
  {
    slug: 'dejavu',
    name: 'DejaVu',
    kind: 'foundry',
    homepage: 'https://dejavu-fonts.github.io/',
    description: 'The DejaVu font family — DejaVu Sans, DejaVu Serif, and DejaVu Sans Mono.',
    formulaSlugs: ['dejavu'],
  },
  {
    slug: 'gnu-freefont',
    name: 'GNU FreeFont',
    kind: 'foundry',
    homepage: 'https://www.gnu.org/software/freefont/',
    description: 'GNU FreeFont — the FreeMono, FreeSans, and FreeSerif families from the GNU Project.',
    formulaSlugs: ['gnu_freefont'],
  },
  {
    slug: 'wine',
    name: 'Wine',
    kind: 'foundry',
    homepage: 'https://gitlab.winehq.org/wine/wine/-/tree/master/fonts',
    description: 'The Wine fonts — replacement fonts shipped with the Wine project.',
    formulaSlugs: ['wine'],
  },
  {
    slug: 'stix',
    name: 'STIX Fonts',
    kind: 'foundry',
    homepage: 'https://www.stixfonts.org/',
    description: 'STIX Two — scientific and technical publishing typefaces (STIX Two Text and STIX Two Math).',
    formulaSlugs: ['stix'],
  },
  {
    slug: 'courier-prime',
    name: 'Courier Prime',
    kind: 'foundry',
    homepage: 'https://quoteunquoteapps.com/',
    description:
      'Courier Prime and its companions — Courier Prime Code, Cyrillic, Sans, and Medium and SemiBold — from Quote-Unquote Apps.',
    formulaSlugs: [
      'courier_prime',
      'courier_prime_code',
      'courier_prime_cyrillic',
      'courier_prime_medium_and_semibold',
      'courier_prime_sans',
    ],
  },
  {
    slug: 'dotcolon',
    name: 'Dotcolon',
    kind: 'foundry',
    homepage: 'https://dotcolon.net/',
    description:
      'Open-source display and text typefaces from Dotcolon — Eunomia, F1.8, Ferrum, Nacelle, Route 159, and others.',
    formulaSlugs: [
      'eunomia',
      'f1.8',
      'fa-1',
      'ferrum',
      'kizashi',
      'melete',
      'medio',
      'nacelle',
      'penna',
      'route_159',
      'seshat',
      'tenderness',
    ],
  },
  {
    slug: 'modi',
    name: 'MODI Project',
    kind: 'foundry',
    homepage: 'https://modi.jpn.org/',
    description:
      'Japanese fonts from the MODI Project — Cinderella, ASATTE, Kurobara Gothic, Mushin, Memoir, and others.',
    formulaSlugs: [
      'akabara-cinderella',
      'asatte',
      'cinderella',
      'emoir-kaku',
      'hizumin-kana',
      'iroha-mochi',
      'irohakakuc',
      'irohamaru',
      'irohamaru_mikami',
      'komorebi_gothic',
      'kurobara-cinderella',
      'kurobara_gothic',
      'manabiya',
      'memoir',
      'mushin',
      'senobi_gothic',
      'shiasatte_bold',
    ],
  },
  {
    slug: 'fontopo',
    name: 'Fontopo',
    kind: 'foundry',
    homepage: 'https://fontopo.com/',
    description:
      'Japanese fonts from Fontopo — BokutachinoGothic, FontopoNIHONGO, KodomoRounded, HarenosoraMincho, and others.',
    formulaSlugs: [
      'bokutachinogothic',
      'bokutachinogothic2bold',
      'bokutachinogothic2regular',
      'buddhism',
      'fontopofontopo',
      'fontoponeutral',
      'fontoponihongo',
      'fontoponikukyu',
      'fontopooriental',
      'fontoposolid',
      'fontoposubway',
      'fontoposunnyday',
      'harenosoramincho',
      'kodomorounded',
      'kokorominchoutai',
    ],
  },
  {
    slug: 'fontdasu',
    name: 'Fontdasu',
    kind: 'foundry',
    homepage: 'https://fontdasu.com/',
    description: 'Shippori Mincho, Shippori Antique, and Mochiy Pop One from Fontdasu.',
    formulaSlugs: ['shippori_mincho', 'shippori_antique', 'mochiy_pop_one_otf_extrabold'],
  },
  {
    slug: 'ipa',
    name: 'IPA',
    kind: 'foundry',
    homepage: 'https://moji.or.jp/ipafont/',
    description:
      'The IPA and IPAex fonts from Japan’s Information-technology Promotion Agency (IPA).',
    formulaSlugs: ['ipa', 'ipaex'],
  },
  {
    slug: 'inter',
    name: 'Inter',
    kind: 'foundry',
    homepage: 'https://rsms.me/inter/',
    description: 'Inter — the open-source UI typeface by Rasmus Andersson.',
    formulaSlugs: ['inter'],
  },
  {
    slug: 'fira-code',
    name: 'Fira Code',
    kind: 'foundry',
    homepage: 'https://github.com/tonsky/FiraCode',
    description: 'Fira Code — an open-source monospaced programming font with programming ligatures.',
    formulaSlugs: ['fira_code'],
  },
  {
    slug: 'overpass',
    name: 'Overpass',
    kind: 'foundry',
    homepage: 'https://overpassfont.org/',
    description: 'Overpass — the open-source typeface family from the Overpass project.',
    formulaSlugs: ['overpass'],
  },
  {
    slug: 'space-grotesk',
    name: 'Space Grotesk',
    kind: 'foundry',
    homepage: 'https://fonts.floriankarsten.com/',
    description: 'Space Grotesk — the open-source sans-serif family from Florian Karsten’s project.',
    formulaSlugs: ['space_grotesk'],
  },
  {
    slug: 'juliamono',
    name: 'JuliaMono',
    kind: 'foundry',
    homepage: 'https://github.com/cormullion/juliamono',
    description: 'JuliaMono — an open-source monospaced font created for the Julia programming language.',
    formulaSlugs: ['juliamono'],
  },
  {
    slug: 'hasklig',
    name: 'Hasklig',
    kind: 'foundry',
    homepage: 'https://github.com/i-tu/Hasklig',
    description: 'Hasklig — a Haskell programming font with ligatures.',
    formulaSlugs: ['hasklig'],
  },
  {
    slug: 'martian-mono',
    name: 'Martian Mono',
    kind: 'foundry',
    homepage: 'https://evilmartians.com/',
    description: 'Martian Mono — an open-source monospaced font family from Evil Martians.',
    formulaSlugs: ['martian_mono'],
  },
  {
    slug: 'mutsuki',
    name: 'Mutsuki',
    kind: 'foundry',
    homepage: 'https://mandel59.github.io/mutsuki/',
    description: 'The Mutsuki Japanese kana fonts from the Mutsuki project.',
    formulaSlugs: ['mutsuki', 'mutsuki_kana'],
  },
]

export const PUBLISHER_BY_SLUG: Record<string, Publisher> = Object.fromEntries(
  PUBLISHERS.map((p) => [p.slug, p]),
)

export function findPublisher(slug: string): Publisher | undefined {
  return PUBLISHER_BY_SLUG[slug]
}

/** Does a registry formula belong to this publisher? */
export function publisherMatches(
  publisher: Publisher,
  formula: { slug: string; sourceType: string },
): boolean {
  if (publisher.sourceType) return formula.sourceType === publisher.sourceType
  return publisher.formulaSlugs?.includes(formula.slug) ?? false
}
