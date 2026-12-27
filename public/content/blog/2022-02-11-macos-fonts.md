---
title: Installing macOS-specific add-on fonts
description: Learn how to install macOS-specific add-on fonts via the fontist command-line interface.
authors:
  - Ronald Tse
  - Alexey Morozov
date: 2022-02-11
---

# Installing macOS-specific add-on fonts

<BlogByline />

Fontist now allows installing macOS-specific add-on fonts via the `fontist`
command-line interface.

## Introduction

macOS comes with an amazingly beautiful set of fonts. These fonts typically
require commercial licenses to be used on other platforms, so macOS makes good
on the Apple reputation that design comes essential and affordable.

Designers using Apple products often rely on Apple supplied typefaces,
some of the commonly used fonts include:

* Avenir Next
* Canela
* Futura
* Georgia
* Palatino

## How macOS distributes fonts

Since macOS 11 (Big Sur), the font list provided by macOS grew sufficiently
large that many fonts are now downloaded upon demand.
macOS fonts are now distributed in one of these two ways:

* supplied by the default installation
* downloadable on demand

The second route is older than that suggests. Since macOS 10.12 (Sierra), the
system has shipped a supplementary fonts framework, shared with iOS, for
dynamically downloading and installing a wide range of licensed fonts on
demand. What changed at macOS 11 is how much of the catalog moved into it.

There are two ways a user normally triggers such a download, and both end in
the same place. An application is allowed to trigger the installation of these
fonts when it needs them, as Apple's own "DownloadFont" sample code
demonstrates. Or you search within `Font Book.app`, locate the font, and click
download. Either way the font comes off Apple's Mobile Asset Server rather than
off the installation media.

That is the mechanism Fontist taps into. Because the fonts are Apple's to serve,
this only works on macOS: Fontist does not allow installing macOS-specific fonts
on other platforms, because the licenses for those fonts do not allow it. This
is a deliberate refusal, not a missing feature.

In fact, macOS
[Font Book supports removal of the supplied fonts](https://support.apple.com/en-hk/guide/font-book/fntbk1000/mac)
to be installed on demand after a font is manually removed, so all fonts are
technically available to the system at any time.

## Framework versioning, and why it matters

This is the part that surprises people. The supplementary font catalog for
each macOS version is bound to a specific *framework version*, and different
framework versions contain different sets of fonts — and often different
versions of the same font.

A macOS system is only able to download fonts from the catalog version
corresponding to its framework version. That is Apple's constraint, not
Fontist's, and Fontist respects it rather than pretending otherwise.

In Fontist Formulas, each supplementary font is therefore backed by a formula
that states the framework version it belongs to, using the `catalog_version`
attribute. The same font consequently has different formulas for different
macOS versions, and the platform tag on those formulas follows the pattern
`macos-fontX`, where `X` is the catalog version number.

The mapping from macOS version to framework version looks like this:

| macOS version | Framework version | Platform tag |
|---|---|---|
| 10.12 (Sierra) | 3 | `macos-font3` |
| 10.13 (High Sierra) | 4 | `macos-font4` |
| 10.14 (Mojave) | 5 | `macos-font5` |
| 10.15 (Catalina) | 6 | `macos-font6` |
| 11 (Big Sur) | 6 | `macos-font6` |
| 12 (Monterey) | 7 | `macos-font7` |
| 13 (Ventura) | 7 | `macos-font7` |
| 14 (Sonoma) | 7 | `macos-font7` |
| 15 (Sequoia) | 7 | `macos-font7` |
| 26 (Tahoe) and later | 8 | `macos-font8` |

You do not have to think about any of this in the normal case. Fontist detects
your macOS version and picks the appropriate formula, so one command does the
right thing on every supported release:

```sh
$ fontist install "Al Bayan"
# On macOS 15: installs the Font7 version formula
# On macOS 26: installs the Font8 version formula
```

You do have to think about it when a font is not available to your system. A
font that only exists in the Font8 catalog cannot be downloaded by a machine
running an older macOS, because Apple does not serve it there. Fontist reports
that plainly instead of failing mid-download:

```sh
$ fontist install "Font8OnlyFont"
Error: Font 'Font8OnlyFont' is only available for: macos-font8.
Your current platform is: macos. Your macOS version is: 14.2.1.
This font requires macOS 26.0 or later.
This font cannot be installed on your system.
```

If you hit that, the fix is not a Fontist flag — it is running the installation
on a macOS version whose catalog contains the font.

## Available fonts on macOS systems

The full list of available fonts for each macOS version is published by Apple:

* [Fonts included with macOS Tahoe](https://support.apple.com/en-us/122869)
* [Fonts included with macOS Sequoia](https://support.apple.com/en-us/120414)
* [Fonts included with macOS Sonoma](https://support.apple.com/en-us/108939)
* [Fonts included with macOS Ventura](https://support.apple.com/en-us/HT213266)
* [Fonts included with macOS Monteray](https://support.apple.com/en-us/HT212587)
* [Fonts included with macOS Big Sur](https://support.apple.com/en-in/HT211240)
* [Fonts included with macOS Catalina](https://support.apple.com/en-us/101429)
* [Fonts included with macOS Mojave](https://support.apple.com/en-us/101177)
* [Fonts included with macOS High Sierra](https://support.apple.com/en-us/101178)
* [Fonts included with macOS Sierra](https://support.apple.com/en-us/101179)

Because the catalogs differ, the list for the version you actually run is the
authoritative one.

## Installing macOS fonts

Fontist makes it possible for the user to bypass the macOS Font Book UI and
installing these specially licensed fonts in a continuous integration (CI)
manner on macOS environments.

Here's how to install macOS fonts through Fontist.

First update the collection of Fontist font formulas using the
`fontist update` command:

```sh
$ fontist update
Formulas have been successfully updated.
```

Now individual fonts can be installed by referring to their font names:

```sh
$ fontist install "Canela"
...
Font "Canela" not found locally.
FONT LICENSE ACCEPTANCE REQUIRED FOR "Canela":

Fontist can install this font if you accept its licensing conditions.

FONT LICENSE BEGIN ("Canela")
-----------------------------------------------------------------------
For use on Apple-branded Systems
...
-----------------------------------------------------------------------
FONT LICENSE END ("Canela")

Do you accept all presented font licenses, and want Fontist to download these fonts for you?
=> TYPE 'Yes' or 'No': Yes
...
Installing font "macos/canela".
Fonts installed at:
- /Users/john/.fontist/fonts/Canela.ttc
```

Read that first line again: *not found locally*. Fontist checks the machine
before it checks the network, and it searches every font location it knows
about — the system font directory, the per-user font directory, and its own
font library — regardless of where anything was installed. A font that is
already on the Mac for any reason is reused rather than downloaded a second
time.

The license prompt in the middle of that transcript is the other half of the
story. The formula carries the font's license text, Fontist prints it, and
nothing is installed until it is accepted. The line reading "For use on
Apple-branded Systems" is the actual license term, and it is the reason none of
this works off macOS.

One structural note about where these fonts end up. A supplementary font
installed on macOS goes into the OS-version-specific asset directory that the
system itself manages, under `/System/Library/AssetsV2/`, and that location is
not configurable. Fontist is asking the system to install its own font, so the
system decides where it lives.

## Using macOS fonts in continuous integration

In a continuous integration (CI) system it is important that the installs
do not require user interaction.

The Fontist CLI provides flags for the system to answer mandatory prompts
at time of execution:

* The `--accept-all-licenses` flag allows the `install` command to install a
font, while providing explicit acceptance through a command-line option.

The `--force` flag ensures that `fontist` installs the font even if it's already
present in the system, thereby guaranteeing its presence in the target path.

```sh
$ fontist install --accept-all-licenses --force "Canela"
```

Two more flags belong in a pipeline. `--no-progress` keeps download progress
bars out of a non-interactive log, and `--hide-licenses` suppresses license text
you have already accepted on the command line. Without the second, a job that
installs a dozen Apple-licensed families prints a page of license text per font
and buries the one line you actually needed.

Several families can be installed in one call, which keeps a job definition
short:

```sh
$ fontist install "Canela" "Avenir Next" "Futura" --accept-all-licenses
```

If one of those cannot be installed, Fontist carries on with the rest and
reports every result at the end, so a log tells you which families succeeded
rather than stopping at the first miss.

Where the font lands is worth choosing deliberately too. The default is
Fontist's own per-user font library, which needs no administrative rights. Pass
`--location=user` to install into `~/Library/Fonts/fontist` instead, which is
how you make the font visible to applications that read the operating system's
own font directories; `--location=system` targets `/Library/Fonts/fontist`
machine-wide and needs administrative rights.

## Example using a macOS font in a generated design

The following demonstration shows how useful this is in a CI environment.

The "Canela" font is a commonly-used commercial font that comes free with
macOS, and the "_The Blood Is At The Doorstep_" movie poster uses the Canela font.

This is the original poster:

![Original poster](https://i.imgur.com/ZsNgRCZ.png)
_Source: mdfilmfest.com License: All Rights Reserved._
[Link to poster](https://fontsinuse.com/uses/18269/the-blood-is-at-the-doorstep-movie-poster)

And we will generate the same using a CI.

### Prerequisites

Install the Canela font on macOS using
[Fontist](https://github.com/fontist/fontist):

```sh
$ fontist install Canela
```

### Generating an image

We can generate the title using ImageMagick in a CI environment.

As described on the
[ImageMagic `convert` page](https://imagemagick.org/script/convert.php), we can
use the `magick convert` command to generate this exact same title.

The command to generate the title:

```sh
$ magick convert \
   -size 800x1066 canvas:black \
   -font Canela-Regular-Regular \
   -pointsize 180 \
   -fill white \
   -kerning 0  -interword-spacing 180 -annotate +25+170 'T H E' \
   -kerning 22 -annotate +35+340 'BLOOD' \
   -kerning 60 -interword-spacing 75  -annotate +60+510 'IS AT' \
   -kerning 0  -interword-spacing 180 -annotate +25+680 'T H E' \
   -kerning 60 -annotate +35+850 'DOOR' \
   -kerning 95 -annotate +35+1020 'STEP' \
   poster.png
```

The generated version is pretty much identical (except for the background)!

![Generated poster](https://i.imgur.com/waGfDP8.png)

## Troubleshooting

**The font is refused as unavailable on your macOS version.** Each supplementary
font formula states the framework version it belongs to, and a macOS system can
only download from the catalog matching its own framework version. Fontist
names the platform tag and the macOS version required; the fix is to run the
installation on a system whose catalog contains the font.

**The install stops at a license prompt.** That is by design. Pass
`--accept-all-licenses` to accept on the command line.

**You are trying this on Linux or Windows.** Fontist will not install
macOS-specific fonts on other platforms, because those fonts are licensed for
Apple-branded systems. A CI job that needs one has to run on macOS.

**Nothing happens on a re-run.** Expected — Fontist found the font already
present and left it alone. `fontist status "Canela"` shows the installed paths
and the formula that provided them, and `fontist list "Canela"` shows the family
style by style.

## Conclusion

Fontist provides you with a convenient way to install fonts outside of
system limitations, allowing CI systems to utilize macOS licensed fonts
without user interaction.

As always, if you need help with the new functionality, please post at the
 [Fontist Issues page](https://github.com/fontist/fontist/issues)!
