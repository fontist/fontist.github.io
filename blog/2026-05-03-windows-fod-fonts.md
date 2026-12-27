---
title: "Installing Windows supplementary fonts with Features on Demand"
description: "Fontist 3.0 can install over 100 Windows supplementary fonts — Japanese, Korean, Pan-European, and more — using Windows Features on Demand, automatically via PowerShell."
authors:
  - Ronald Tse
date: 2026-05-03
---

# Installing Windows supplementary fonts with Features on Demand

<BlogByline />

Windows 10 and 11 ship with a large catalog of fonts, but many are not
installed by default. These supplementary fonts — covering Japanese, Korean,
Chinese, Arabic, Hebrew, Thai, Pan-European, and many other scripts — are
available as Features on Demand (FOD) but require manual installation through
Settings or PowerShell.

Fontist 3.0 now installs these fonts automatically. A single command is all it
takes:

```sh
$ fontist install "Meiryo"
```

## The problem

Windows does not install all available fonts by default to save disk space.
Fonts like Meiryo (Japanese), Batang (Korean), Arial Nova (Pan-European), and
Plantagenet Cherokee are available as optional Features on Demand but require
either navigating through Windows Settings or running PowerShell commands with
admin privileges.

For CI pipelines running on Windows, this is especially inconvenient.
Documents that reference these fonts fail to render correctly when the fonts
are missing.

The manual route is worse than it looks. A Settings dialog cannot be driven
by a build script at all. The PowerShell route can, but it means knowing the
internal capability name for every font you need, running an elevated shell,
and writing the detection logic yourself so that a re-run does not attempt to
reinstall a capability that is already present. Multiply that by a document
that needs a dozen families across several scripts, and the "quick PowerShell
one-liner" becomes a maintenance project.

Fontist takes that whole responsibility off your hands. You name the font the
way a document names it, and Fontist deals with the capability.

## How it works

When you install a Windows FOD font through Fontist, it:

1. Checks whether the required Windows capability is already installed using
   `Get-WindowsCapability`
2. If not present, installs it using `Add-WindowsCapability -Online`
3. Verifies the font files are now available in `C:\Windows\Fonts\`

This uses the Formula v5 schema with a `source: windows_fod` resource type,
which tells Fontist to handle installation through the operating system rather
than downloading an archive.

That last sentence is the interesting part, because it makes a Windows FOD
installation structurally different from every other Fontist installation.
Normally Fontist downloads an archive, verifies its checksum, extracts the font
files, and copies them into the installation location itself. For a Windows FOD
font, Fontist does none of that. It asks Windows to install a capability, and
Windows fetches and installs the font on its own schedule, from its own source,
into its own directory.

Two consequences follow, and both are worth knowing before you rely on it.

First, the fonts land in `C:\Windows\Fonts`, which is the system font
directory. They are therefore available to every user and every application on
that machine, not only to the account that ran the command. That is usually
exactly what you want for a build agent, and it is also not something to do
casually on a shared workstation.

Second, the download is Windows' to make. Fontist does not fetch these files
and does not cache them in its own download cache, so the machine needs to
reach Windows' capability source on the first install. An air-gapped runner
cannot install an FOD font this way.

The formula records what Windows needs in order to do any of this. Alongside
the usual font metadata, a Windows FOD formula carries a typed provenance block
naming the capability and the minimum Windows version that supports it:

```yaml
import_source:
  type: windows
  capability_name: Language.Fonts.Jpan~~~und-JPAN~0.0.1.0
  min_windows_version: "10.0"
```

That block is what lets Fontist map a family name such as "Meiryo" onto the
capability Windows calls `Language.Fonts.Jpan`, and refuse cleanly on a Windows
version that does not offer it, instead of failing halfway through a download.

## Before you begin

Fontist needs its formula index before it can resolve any font name, so a fresh
machine needs two commands:

```sh
$ gem install fontist
$ fontist update
Formulas have been successfully updated.
```

## Installing a font

Install any Windows FOD font by name:

```sh
$ fontist install "Meiryo"
```

```sh
$ fontist install "Arial Nova"
```

```sh
$ fontist install "Plantagenet Cherokee"
```

Use `--accept-all-licenses` for non-interactive installs:

```sh
$ fontist install "Meiryo" --accept-all-licenses
```

Fontist matches names case-insensitively, so `meiryo`, `Meiryo` and `MEIRYO`
all resolve. All matching styles of the family are installed by default, which
for a family such as Meiryo means Regular, Italic, Bold and Bold Italic arrive
together rather than one at a time.

A document pipeline rarely needs one family, so several can be requested in a
single call:

```sh
$ fontist install "Meiryo" "Batang" "Arial Nova" --accept-all-licenses
```

When several fonts are requested, Fontist keeps going if one of them cannot be
installed, and reports every result at the end rather than stopping at the
first failure. In a build log that difference matters: you learn that two of
three families succeeded and which one did not, instead of a stack trace that
leaves you guessing about the other two.

For a project that knows its font dependencies up front, a manifest is tidier
than a long command line. A manifest is a YAML file naming families and the
styles each one needs:

```yaml
Meiryo:
  - Regular
  - Bold
Batang:
  - Regular
```

```sh
$ fontist manifest install --confirm-license manifest.yml
```

Committing that file next to your other dependencies is what turns a font
requirement into something a reviewer can see.

## Using in CI

On GitHub Actions Windows runners, FOD font installation works out of the box
since the runners have admin privileges:

```yaml
- name: Install fonts
  run: gem install fontist && fontist install "Meiryo" --accept-all-licenses
  shell: pwsh
```

Two options are worth adding in a pipeline. `--no-progress` keeps download
progress bars out of a non-interactive log, and `--hide-licenses` suppresses
license text you have already accepted on the command line. `--force` installs
even when the font is already present, which is how you guarantee a re-run
leaves the file where you expect it.

Caching shortens the second run. Fontist's home directory is
`%USERPROFILE%\.fontist` on Windows, and caching it between jobs means formula
fetches and any non-FOD downloads are reused. Remember that FOD fonts
themselves are downloaded by Windows and so are not in that cache.

## Verifying an installation

Because Windows puts these fonts in the system font directory, you want to
confirm the result rather than trust the exit status alone. Fontist searches
every font location it knows about — the system font directory, the per-user
font directory, and its own font library — regardless of where it installed
anything, so a capability Windows installed is visible to the very next
command:

```sh
$ fontist status "Meiryo"
```

That returns the installed paths together with the formula that provided them.
To see the whole family with its per-style status:

```sh
$ fontist list "Meiryo"
```

Each style is reported as installed or not installed, which is the quickest way
to tell a successful capability install from a partially completed one.

For a manifest, `fontist manifest locations` answers the same question for
every entry at once, and returns a distinct exit status when something is
missing, naming the font that was not found. That is the check to put at the
start of a job that is about to depend on the fonts being there.

## Working with an installed font

Once the font is on the machine, the rest of Fontist applies to it normally.
Fontist can transform a font while installing it, using the Fontisan font
engine: converting between TrueType, OpenType, WOFF and WOFF2, subsetting a font
to just the characters a document uses, extracting one member of a collection
file, or bundling files into a collection. `fontist convert` runs the same
operations on a font file you already have, without installing anything, and
never overwrites its source.

That combination is useful for the FOD families in particular, because so many
of them are collection files covering large non-Latin character sets. A
Japanese or Korean family installed for a build is often far larger than the
page being rendered needs.

## Requirements

- Windows 10 (version 1607) or later
- Administrator privileges (required by `Add-WindowsCapability`)
- Internet connectivity (Windows downloads the font capability on first install)

For context, Fontist's general Windows support covers Windows 11 and Windows 10
fully, including the per-user font directory; Windows 8 and 8.1 with the system
and Fontist locations only; and Windows 7 with limited support, since its
extended support has ended. Fontist is tested on Windows 10 and later.

To check which FOD font capabilities are available on your system, run:

```powershell
Get-WindowsCapability -Online -Name "Language.Fonts.*"
```

## Troubleshooting

**The install fails with a privileges error.** `Add-WindowsCapability` requires
an elevated session. Run the command from an administrator shell, or run it on
a build agent that already has administrative rights, as GitHub Actions Windows
runners do.

**The font is reported as unavailable on this Windows version.** Each FOD
formula records the capability name and the minimum Windows version that offers
it. A family that a given Windows release does not publish as a capability
cannot be installed this way on that release, and Fontist tells you so rather
than attempting a download that cannot succeed.

**The install fails on a machine with no internet access.** Windows fetches the
capability itself, so an offline runner cannot complete an FOD installation.
Either run the job where Windows can reach its capability source, or use a
Fontist formula that downloads an archive directly.

**Nothing seems to happen on a re-run.** That is the expected behavior. The
first step is a capability check, so an already-installed font is detected and
left alone. Use `fontist status` to confirm what is present, and `--force` when
you genuinely want the installation repeated.

## Available fonts

Fontist supports 24 Windows FOD capability groups containing 100 font families.

<details>
<summary>Click to expand the full list</summary>

### Arabic Script Supplemental Fonts

- Aldhabi
- Andalus
- Arabic Typesetting
- Microsoft Uighur
- Sakkal Majalla
- Simplified Arabic
- Simplified Arabic Fixed
- Traditional Arabic
- Urdu Typesetting

### Bangla Script Supplemental Fonts

- Shonar Bangla
- Vrinda

### Canadian Aboriginal Syllabics Supplemental Fonts

- Euphemia

### Cherokee Supplemental Fonts

- Plantagenet Cherokee

### Chinese (Simplified) Supplemental Fonts

- DengXian
- FangSong
- KaiTi
- SimHei

### Chinese (Traditional) Supplemental Fonts

- DFKai-SB
- MingLiU
- MingLiU_HKSCS
- PMingLiU

### Devanagari Supplemental Fonts

- Aparajita
- Kokila
- Mangal
- Sanskrit Text
- Utsaah

### Ethiopic Supplemental Fonts

- Nyala

### Gujarati Supplemental Fonts

- Shruti

### Gurmukhi Supplemental Fonts

- Raavi

### Hebrew Supplemental Fonts

- Aharoni Bold
- David
- FrankRuehl
- Gisha
- Levenim MT
- Miriam
- Miriam Fixed
- Narkisim
- Rod

### Japanese Supplemental Fonts

- BIZ UDGothic
- BIZ UDPGothic
- BIZ UDMincho Medium
- BIZ UDPMincho Medium
- Meiryo
- Meiryo UI
- MS Mincho
- MS PMincho
- UD Digi Kyokasho N-B
- UD Digi Kyokasho NK-B
- UD Digi Kyokasho NK-R
- UD Digi Kyokasho NP-B
- UD Digi Kyokasho NP-R
- UD Digi Kyokasho N-R
- Yu Mincho

### Kannada Supplemental Fonts

- Tunga

### Khmer Supplemental Fonts

- DaunPenh
- Khmer UI
- MoolBoran

### Korean Supplemental Fonts

- Batang
- BatangChe
- Dotum
- DotumChe
- Gulim
- GulimChe
- Gungsuh
- GungsuhChe

### Lao Supplemental Fonts

- DokChampa
- Lao UI

### Malayalam Supplemental Fonts

- Kartika

### Odia Supplemental Fonts

- Kalinga

### Pan-European Supplemental Fonts

- Arial Nova
- Arial Nova Cond
- Georgia Pro
- Georgia Pro Cond
- Gill Sans Nova
- Gill Sans Nova Cond
- Neue Haas Grotesk Text Pro
- Rockwell Nova
- Rockwell Nova Cond
- Verdana Pro
- Verdana Pro Cond

### Sinhala Supplemental Fonts

- Iskoola Pota

### Syriac Supplemental Fonts

- Estrangelo Edessa

### Tamil Supplemental Fonts

- Latha
- Vijaya

### Telugu Supplemental Fonts

- Gautami
- Vani

### Thai Supplemental Fonts

- Angsana New
- AngsanaUPC
- Browallia New
- BrowalliaUPC
- Cordia New
- CordiaUPC
- DilleniaUPC
- EucrosiaUPC
- FreesiaUPC
- IrisUPC
- JasmineUPC
- KodchiangUPC
- Leelawadee
- LilyUPC

</details>

## What else is new in Fontist 3.0

Windows FOD support is part of the Fontist 3.0 release, which also includes
these improvements:

**Formula v5 schema.**
Formulas now support multiple font formats (TTF, OTF, WOFF2), variable font
metadata, and import provenance. See our earlier post on Formula v5 for the full details.

**Platform-aware font selection.**
Manifests now validate operating system compatibility before attempting to
install platform-specific fonts, preventing errors when a font is only
available on one platform.

**Skip license prompts for already-installed fonts.**
If a font is already present on the current operating system, Fontist skips the
license confirmation step, reducing friction when re-running installations.

**Lazy formulas initialization.**
The formulas repository is no longer cloned at startup. Fontist defers this
until the first operation that actually needs formulas, making initial startup
faster.

**Index rebuild speedup.**
The index rebuild process has been optimized for large formula repositories,
reducing the time needed to refresh the font index.

## Conclusion

Windows FOD font support rounds out Fontist's platform coverage. Together with
macOS supplementary fonts, Google Fonts, SIL fonts, and Microsoft Office fonts,
Fontist now provides automated installation of openly-licensed fonts across all
major platforms.

Install Fontist and try it:

```sh
$ gem install fontist
$ fontist install "Meiryo"
```

To go deeper on what the current formula schema can express, see
[Fontist Formula v5](/blog/2026-04-14-formula-v5/). To understand how a formula
is put together, see
[Creating custom Fontist font formulas](/blog/2024-03-02-creating-formulas/).
