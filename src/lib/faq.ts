// FAQ data — the "How do I $X?" reference page (fontist/fontist.github.io#24).
// Each item is rendered on /faq and emitted as FAQPage structured data.
// Answers are HTML fragments (links and inline <code> / <pre> markup).

export interface FaqItem {
  id: string
  question: string
  answer: string
}

export interface FaqGroup {
  id: string
  title: string
  items: FaqItem[]
}

export const FAQ_GROUPS: FaqGroup[] = [
  {
    id: 'install',
    title: 'Install Fontist',
    items: [
      {
        id: 'install-fontist',
        question: 'How do I install Fontist?',
        answer:
          '<p>Fontist is a Ruby gem. With Ruby 3.0 or later and Git installed, run:</p>' +
          '<pre><code>gem install fontist\nfontist version\nfontist update</code></pre>' +
          '<p><code>fontist update</code> fetches the formula registry on first use. See ' +
          '<a href="/guide/installation">Installing Fontist</a> for platform prerequisites ' +
          '(Linux, macOS, and Windows).</p>',
      },
      {
        id: 'install-without-ruby',
        question: 'How do I install Fontist without Ruby?',
        answer:
          '<p>Each <a href="https://github.com/fontist/fontist/releases" rel="noopener">GitHub release</a> ' +
          'ships self-contained executables for Linux and macOS ' +
          '(<code>fontist-&lt;version&gt;-linux-x86_64</code>, <code>-linux-arm64</code>, ' +
          '<code>-macos-arm64</code>, <code>-macos-x86_64</code>), plus <code>.deb</code> and ' +
          '<code>.rpm</code> packages. Standalone executables need Git 2.43 or newer. ' +
          'See <a href="/guide/installation#install-without-ruby">Install without Ruby</a>.</p>',
      },
      {
        id: 'setup-github-actions',
        question: 'How do I set up Fontist in GitHub Actions?',
        answer:
          '<p>Use the official action:</p>' +
          '<pre><code>- name: Setup Fontist\n  uses: fontist/setup-fontist@v2\n\n- run: fontist install "Roboto"</code></pre>' +
          '<p>It supports caching, manifests, and private formula repositories. See ' +
          '<a href="/integrations/github-actions">GitHub Actions integration</a>.</p>',
      },
      {
        id: 'update-fontist',
        question: 'How do I update Fontist or its formula registry?',
        answer:
          '<p>Update the gem with <code>gem update fontist</code> and refresh the formula ' +
          'registry with <code>fontist update</code>. <code>fontist version</code> prints the ' +
          'Fontist version and the formulas repository revision.</p>',
      },
    ],
  },
  {
    id: 'install-fonts',
    title: 'Install fonts',
    items: [
      {
        id: 'install-a-font',
        question: 'How do I install a font?',
        answer:
          '<p>Pass a font name or a formula name:</p>' +
          '<pre><code>fontist install "Roboto"\nfontist install "roboto"\nfontist install "Fira Code" "Open Sans"</code></pre>' +
          '<p>Fontist resolves the name to a formula, downloads the font, and installs it to ' +
          '<code>~/.fontist/fonts/</code>. See <a href="/guide/usage#install-a-font-or-a-formula">Using Fontist</a>.</p>',
      },
      {
        id: 'install-a-whole-formula',
        question: 'How do I install every font in a formula?',
        answer:
          '<pre><code>fontist install --formula "Roboto"</code></pre>' +
          '<p>Without <code>--formula</code> (<code>-F</code>) Fontist resolves a single family ' +
          'by name. With it, every font declared by the formula is installed.</p>',
      },
      {
        id: 'install-a-specific-style',
        question: 'How do I install a specific style, version, or format?',
        answer:
          '<p>Use a manifest to pick styles, and install options to select a version or format:</p>' +
          '<pre><code># fonts.yml\nRoboto:\n  - Regular\n  - Bold\nFira Code:</code></pre>' +
          '<pre><code>fontist manifest install fonts.yml\nfontist install "Roboto" --version 2.0\nfontist install "Roboto" --format woff2\nfontist install "Roboto" --static\nfontist install "Roboto" --variable</code></pre>' +
          '<p><code>--format</code> accepts <code>ttf</code>, <code>otf</code>, <code>woff</code>, ' +
          '<code>woff2</code>, <code>ttc</code>, <code>otc</code>, and <code>dfont</code>; if the ' +
          'formula does not ship the requested format, Fontist transcodes it with Fontisan. ' +
          'Use <code>--collection-index N</code> to extract one member of a TTC/OTC collection.</p>',
      },
      {
        id: 'accept-licenses-non-interactively',
        question: 'How do I install fonts without license prompts?',
        answer:
          '<p>Pass <code>--accept-all-licenses</code> (and usually <code>--hide-licenses</code>) ' +
          'for unattended installs:</p>' +
          '<pre><code>fontist install --accept-all-licenses --hide-licenses "Roboto"</code></pre>' +
          '<p>This records your agreement for the run — it does not change the license terms. ' +
          'See the <a href="/licenses">license reference</a>.</p>',
      },
      {
        id: 'install-location',
        question: 'How do I install fonts into the system or user font directory?',
        answer:
          '<p>Use <code>--location</code>:</p>' +
          '<pre><code>fontist install --location user "Roboto"\nfontist install --location system "Roboto"</code></pre>' +
          '<p>The default is <code>fontist</code> (<code>~/.fontist/fonts/</code>). System installs ' +
          'may need administrator rights.</p>',
      },
      {
        id: 'install-platform-restricted',
        question: 'How do I install platform-restricted fonts?',
        answer:
          '<p>Install them on the platform they are licensed for — for example, run the install ' +
          'on a macOS runner for macOS-only fonts. Formulas declare their supported platforms ' +
          'with <code>platforms:</code> (e.g. <code>macos</code>, <code>windows</code>), and ' +
          'Fontist will not install a platform-restricted font on another OS.</p>',
      },
      {
        id: 'install-from-manifest',
        question: 'How do I install a project’s fonts from a manifest?',
        answer:
          '<pre><code>fontist manifest install fonts.yml --accept-all-licenses --hide-licenses</code></pre>' +
          '<p>A manifest is a YAML file mapping font names to styles (or to nothing for all ' +
          'styles). Get the resolved paths back with:</p>' +
          '<pre><code>fontist manifest locations fonts.yml</code></pre>' +
          '<p>See <a href="/guide/usage#pin-fonts-with-a-manifest">Using Fontist</a>. In GitHub ' +
          'Actions, the setup action caches <code>manifest.yml</code> / ' +
          '<code>manifest.yaml</code> automatically.</p>',
      },
    ],
  },
  {
    id: 'manage',
    title: 'Find and manage fonts',
    items: [
      {
        id: 'find-font-names',
        question: 'How do I find the exact font or formula name?',
        answer:
          '<pre><code>fontist list "Roboto"</code></pre>' +
          '<p><code>fontist list</code> shows the formula, family, styles, and whether each style ' +
          'is installed. You can also browse the registry at ' +
          '<a href="/v1/formulas">/v1/formulas</a> or search the site.</p>',
      },
      {
        id: 'find-installed-paths',
        question: 'How do I find where a font is installed?',
        answer:
          '<pre><code>fontist status "Roboto"\nfontist status\nfontist manifest locations fonts.yml</code></pre>' +
          '<p><code>fontist status</code> prints paths of installed fonts (and system fonts); ' +
          '<code>fontist manifest locations</code> returns paths as YAML for scripts.</p>',
      },
      {
        id: 'uninstall-fonts',
        question: 'How do I uninstall a font?',
        answer:
          '<pre><code>fontist uninstall "Roboto"</code></pre>' +
          '<p><code>fontist remove</code> is an alias. It removes fonts installed by Fontist.</p>',
      },
      {
        id: 'change-fontist-directory',
        question: 'How do I change where Fontist stores its files?',
        answer:
          '<p>Set <code>FONTIST_PATH</code> (default <code>~/.fontist</code>):</p>' +
          '<pre><code>FONTIST_PATH=~/.fontist_new fontist update</code></pre>' +
          '<p>Fonts install to <code>$FONTIST_PATH/fonts</code>. See ' +
          '<a href="/guide/installation#where-fontist-stores-files">Where Fontist stores files</a>.</p>',
      },
      {
        id: 'use-behind-proxy',
        question: 'How do I use Fontist behind a proxy?',
        answer:
          '<p>Fontist fetches formulas through Git, so configure Git’s proxy settings:</p>' +
          '<pre><code>git config --global http.proxy http://user:pass@proxyhost:port</code></pre>' +
          '<p>See the <a href="https://www.fontist.org/fontist/guide/proxy" rel="noopener">proxy guide</a> for HTTPS and SOCKS examples.</p>',
      },
      {
        id: 'offline-archives',
        question: 'How do I install fonts on a machine without internet access?',
        answer:
          '<p>Pack fonts into an archive on a connected machine, copy it, and install from it:</p>' +
          '<pre><code>fontist archive create ogc-fonts.zip "Roboto" "Courier Prime"\nfontist archive install ogc-fonts.zip</code></pre>' +
          '<p><code>fontist archive install</code> verifies each file against the manifest, and ' +
          'later <code>fontist install</code> / <code>fontist status</code> calls find the fonts ' +
          'locally. See the <a href="https://www.fontist.org/fontist/guide/archive" rel="noopener">Font Archives guide</a>.</p>',
      },
    ],
  },
  {
    id: 'integrations',
    title: 'fontconfig and CI',
    items: [
      {
        id: 'use-fontconfig',
        question: 'How do I use Fontist with fontconfig?',
        answer:
          '<pre><code>fontist install --update-fontconfig "courier prime"\nfontist fontconfig update\nfontist fontconfig remove</code></pre>' +
          '<p>This writes <code>~/.config/fontconfig/conf.d/10-fontist.conf</code> (under ' +
          '<code>$XDG_CONFIG_HOME</code> when set) pointing fontconfig at the Fontist font ' +
          'directory, runs <code>fc-cache</code>, and adds alias rules for font relationships. ' +
          'See <a href="/guide/usage#use-fontist-with-fontconfig">Using Fontist with fontconfig</a>.</p>',
      },
      {
        id: 'use-in-docker',
        question: 'How do I use Fontist in Docker or Kubernetes?',
        answer:
          '<p>Install the gem in the image and accept licenses non-interactively, or mount a ' +
          'pre-populated <code>~/.fontist</code> cache. Dockerfile, Compose, and Kubernetes ' +
          'examples are in <a href="/guide/use-cases/containerized">Docker &amp; Containers</a>.</p>',
      },
      {
        id: 'use-in-ci',
        question: 'How do I use Fontist in CI systems?',
        answer:
          '<p>In GitHub Actions use <code>fontist/setup-fontist@v2</code>. On any other runner, ' +
          'install Ruby 3.0+ and run <code>gem install fontist</code>, then install fonts with ' +
          '<code>--accept-all-licenses</code>:</p>' +
          '<pre><code>fontist manifest install fonts.yml --accept-all-licenses --hide-licenses</code></pre>' +
          '<p>See <a href="/integrations/github-actions">GitHub Actions integration</a> and the ' +
          '<a href="/guide/use-cases/server-side">CI/CD &amp; Servers</a> guide.</p>',
      },
    ],
  },
  {
    id: 'formulas',
    title: 'Formulas and archives',
    items: [
      {
        id: 'create-formula',
        question: 'How do I create my own formula?',
        answer:
          '<pre><code>fontist create-formula https://example.com/fonts.zip --name "My Fonts"</code></pre>' +
          '<p>The command downloads (or opens) an archive, detects the font files and license ' +
          'text, and writes a YAML formula. See <a href="/guide/create-formula">Create a Formula</a> ' +
          'and the <a href="/guide/formula-structure">Formula Structure Reference</a>.</p>',
      },
      {
        id: 'private-formula-repo',
        question: 'How do I use a private formula repository?',
        answer:
          '<pre><code>fontist repo setup acme https://example.com/acme/formulas.git\nfontist repo update acme\nfontist repo list\nfontist repo remove acme</code></pre>' +
          '<p>Once set up, fonts from the repository install by name like any other. See ' +
          '<a href="/guide/private-repositories">Private Formula Repositories</a>.</p>',
      },
      {
        id: 'private-download-auth',
        question: 'How do I authenticate private font downloads in a formula?',
        answer:
          '<p>Add <code>headers</code> to the resource URL in the formula:</p>' +
          '<pre><code>resources:\n  fonts.zip:\n    urls:\n      - url: https://example.com/assets/123\n        headers:\n          Accept: application/octet-stream\n          Authorization: token ghp_...</code></pre>' +
          '<p>See <a href="/guide/private-repositories">Private Formula Repositories</a> for the ' +
          'full example.</p>',
      },
      {
        id: 'formula-yaml-reference',
        question: 'How do I know which YAML fields a formula can contain?',
        answer:
          '<p>A formula is validated against the JSON Schema in fontist/formulas: schema v5 at ' +
          '<a href="/schema/formula-v5.schema.json"><code>/schema/formula-v5.schema.json</code></a> ' +
          'and the optional v6 metadata extension at ' +
          '<a href="/schema/formula-v6.schema.json"><code>/schema/formula-v6.schema.json</code></a>. ' +
          'Every field is documented in the ' +
          '<a href="/guide/formula-structure">Formula Structure Reference</a>.</p>',
      },
      {
        id: 'archive-formats',
        question: 'How do I know which archive formats Fontist can extract?',
        answer:
          '<p>Fontist extracts archives with Omnizip, including ZIP, 7z, RAR, TAR, gzip, CPIO, ' +
          'ISO, XAR, RPM, OLE/MSI, and CAB (including <code>.exe</code> installers), and extracts ' +
          'nested archives recursively. In a formula, the <code>extract</code> block sets ' +
          '<code>format</code>, <code>file</code>, and <code>options</code> ' +
          '(for example <code>fonts_sub_dir</code>). See ' +
          '<a href="/guide/usage#archives-extraction-and-formats">Archives, extraction, and formats</a>.</p>',
      },
      {
        id: 'install-font-formats',
        question: 'How do I download a font in a specific file format?',
        answer:
          '<pre><code>fontist install "Roboto" --format woff2</code></pre>' +
          '<p>Formulas declare their formats (<code>ttf</code>, <code>otf</code>, <code>woff2</code>, ' +
          '<code>ttc</code>, <code>otc</code>, <code>dfont</code>). If the requested format is not ' +
          'available, Fontist transcodes the font with Fontisan when possible; pass ' +
          '<code>--fallback-to-original</code> to keep the original file if conversion fails.</p>',
      },
      {
        id: 'contribute-formula',
        question: 'How do I contribute a formula to the public registry?',
        answer:
          '<p>Generate the formula with <code>fontist create-formula</code>, check that it follows ' +
          'the <a href="/guide/formula-structure">Formula Structure Reference</a>, and open a pull ' +
          'request against <a href="https://github.com/fontist/formulas" rel="noopener">fontist/formulas</a>. ' +
          'Organizations can also keep formulas in a ' +
          '<a href="/guide/private-repositories">private repository</a>.</p>',
      },
    ],
  },
  {
    id: 'troubleshooting',
    title: 'Troubleshooting',
    items: [
      {
        id: 'font-not-found',
        question: 'How do I fix a “font not found” error?',
        answer:
          '<ol><li>Refresh the formula registry: <code>fontist update</code>.</li>' +
          '<li>Check the exact family and style names: <code>fontist list "Font Name"</code>.</li>' +
          '<li>Try the formula name directly, or browse <a href="/v1/formulas">/v1/formulas</a>.</li>' +
          '<li>If no formula exists, <a href="/guide/create-formula">create one</a>.</li></ol>',
      },
      {
        id: 'installation-fails',
        question: 'How do I fix a failed installation?',
        answer:
          '<p>Common causes:</p><ul>' +
          '<li><strong>Network issues</strong> — check connectivity, or configure a proxy.</li>' +
          '<li><strong>SHA256 mismatch</strong> — the formula may be outdated; run <code>fontist update</code>.</li>' +
          '<li><strong>Permission denied</strong> — check write access to <code>~/.fontist/</code>, or install with <code>--location user</code>.</li>' +
          '<li><strong>Native build failures</strong> during <code>gem install</code> — install a compiler and Ruby headers (see <a href="/guide/installation#troubleshooting">Installing Fontist</a>).</li></ul>',
      },
      {
        id: 'font-not-showing',
        question: 'How do I fix a font that is not showing up in applications?',
        answer:
          '<p>Verify the install with <code>fontist status "Font Name"</code>, then restart the ' +
          'application. On systems using fontconfig (Linux, or LibreOffice and GIMP), run ' +
          '<code>fontist fontconfig update</code> so applications discover the Fontist directory. ' +
          'Some apps only read system font directories — install with <code>--location user</code> ' +
          'or <code>--location system</code> in that case.</p>',
      },
    ],
  },
]

/** Plain-text form of an HTML fragment (for structured data). */
export function stripHtml(html: string): string {
  return html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim()
}

export function allFaqItems(): FaqItem[] {
  return FAQ_GROUPS.flatMap((group) => group.items)
}
