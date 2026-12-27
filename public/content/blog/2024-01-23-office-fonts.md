---
title: Installing Microsoft Office fonts
description: Fontist now supports installing fonts from Microsoft Office packages.
authors:
  - Ronald Tse
  - Alexey Morozov
date: 2024-01-23
---

# Installing Microsoft Office fonts

<BlogByline />

*This article was first published on 2024-01-23 and updated on 2026-12-28. The
standalone `fontist` package it mentions as forthcoming has since shipped, and
that note now reflects the released form.*

Fontist now supports installing fonts from Microsoft Office packages.

## Introduction

Microsoft Office is still the premier office suite today, like it or not. One
reason is that it comes with a set of widely-used, well curated and high quality
fonts, including:

* for Latin, the Word default fonts like
[Cambria](https://en.wikipedia.org/wiki/Cambria_(typeface)) and
[Calibri](https://en.wikipedia.org/wiki/Calibri);

* for CJK, full glyph fonts like
[MS Mincho](https://learn.microsoft.com/en-us/typography/font-list/ms-mincho),
[MS PGothic](https://learn.microsoft.com/en-us/typography/font-list/ms-pgothic),
[MingLiU](https://learn.microsoft.com/en-us/typography/font-list/mingliu),
[SimHei](https://learn.microsoft.com/en-us/typography/font-list/simhei),
[SimSun](https://learn.microsoft.com/en-us/typography/font-list/simsun).

Fontist users have long requested fonts that are only available from Microsoft
Office, such as "MS PGothic"
([issue #70](https://github.com/fontist/formulas/issues/70#issuecomment-752422687) from 2020!).
"MS PGothic" is a font for the Japanese language that is commonly used,
including for documents issued by the Japanese government.

Wait... aren't there already freely-licensed, compatible fonts with
"MS PGothic"?

"HGPGothicM" is one of such, that is not only freely available, but it was also
produced by Ricoh, the same company that produced "MS PGothic".

While "HGPGothicM" is nearly identical, it is not:

* metric-compatible, which would cause layout flow issues;
* registered under the "MS PGothic" name, which would cause problems to software
  that open files using the font, such as LibreOffice and WPS Office.

NOTE: Differences between "MS PGothic" and "HGPGothicM" is found on
[Ricoh's page](https://industry.ricoh.com/en/font/true_type_font/).

Those two bullet points are worth unpacking, because they explain why "just use
the free clone" is not the answer that it looks like.

*Metric compatibility* is about the numbers inside the font: the advance width of
every glyph, and therefore where each line breaks. Two typefaces can look almost
identical at a glance and still lay text out differently, one glyph at a time.
Across a paragraph that difference accumulates — a line wraps a word earlier, a
table cell grows, a heading spills onto a second page. For a document that is
being regenerated rather than merely read, that is a defect, and it is invisible
until someone compares the output side by side.

*Name registration* is a separate problem, and a blunter one. A document does
not contain a font; it contains a font *name*, and the software opening the
document resolves that name against whatever is installed. A near-identical
substitute installed under its own name does not satisfy the reference. The
application either reports a missing font or silently falls back to something
else, and the document you carefully matched now renders in a typeface nobody
chose. That is why the clone cannot stand in for the original no matter how good
the outlines are: the name *is* the interface.

So the original files are genuinely needed, and the only legitimate source is
Microsoft Office itself. That is the gap this support closes.

## Available Office fonts

"Preview" versions of Microsoft Office software can be installed on Windows and
macOS machines for demonstrational purposes, and when installed, its fonts
become available on the computer.

Fontist has now implemented support for XAR decompression which allows usage of
fonts from within the "Office Preview" packages.

XAR is Apple's eXtensible Archive format — the format behind `.xar`, and behind
the `.pkg` and `.xip` packages used for macOS installation media and App Store
distribution. It is not a format that either Windows or the common Unix tools
unpack out of the box, which is precisely why support for it had to be written
before these packages could be opened. Fontist extracts archives through its own
extraction layer, which handles ZIP, 7z, gzip, tar, CAB, OLE-based installers,
RPM and XAR, and supplements that with the comprehensive `libarchive` library
where a format calls for it.

The ["Office Preview"](https://github.com/fontist/formulas/blob/v3/Formulas/office_preview.yml)
formula includes 91 new fonts, including "MS PGothic" and many others with
updated versions, totalling 149 fonts.

Here is the full list of fonts from the Office package.

<details>
<summary>Click to expand list</summary>

### Font listing of the Office preview package

* Abadi MT Condensed Extra Bold
* Abadi MT Condensed Light
* Arial
* Arial Black
* Arial Narrow
* Arial Rounded MT Bold
* Baskerville Old Face
* Batang
* BatangChe
* Bauhaus 93
* Bell MT
* Bernard MT Condensed
* Book Antiqua
* Bookman Old Style
* Bookshelf Symbol 7
* Braggadocio
* Britannic Bold
* Calibri
* Calibri Light
* Calisto MT
* Cambria
* Cambria Math
* Candara
* Century
* Century Gothic
* Century Schoolbook
* Colonna MT
* Comic Sans MS
* Consolas
* Constantia
* Copperplate Gothic Bold
* Corbel
* Curlz MT
* DengXian
* DengXian Light
* Desdemona
* Dotum
* DotumChe
* Edwardian Script ITC
* Engravers MT
* Eurostile
* FangSong
* Footlight MT Light
* Franklin Gothic Book
* Franklin Gothic Demi
* Franklin Gothic Demi Cond
* Franklin Gothic Heavy
* Franklin Gothic Medium
* Franklin Gothic Medium Cond
* Gabriola
* Garamond
* Gill Sans MT
* Gill Sans MT Condensed
* Gill Sans MT Ext Condensed Bold
* Gill Sans Ultra Bold
* Gloucester MT Extra Condensed
* Goudy Old Style
* Gulim
* GulimChe
* Gungsuh
* GungsuhChe
* HGGothicE
* HGMaruGothicMPRO
* HGMinchoE
* HGPGothicE
* HGPMinchoE
* HGPSoeiKakugothicUB
* HGSGothicE
* HGSMinchoE
* HGSSoeiKakugothicUB
* HGSoeiKakugothicUB
* Haettenschweiler
* Harrington
* Imprint MT Shadow
* KaiTi
* Kino MT
* Lucida Blackletter
* Lucida Bright
* Lucida Calligraphy
* Lucida Console
* Lucida Fax
* Lucida Handwriting
* Lucida Sans
* Lucida Sans Typewriter
* Lucida Sans Unicode
* MS Gothic
* MS Mincho
* MS PGothic
* MS PMincho
* MS Reference Sans Serif
* MS Reference Specialty
* MS UI Gothic
* MT Extra
* Malgun Gothic
* Malgun Gothic Semilight
* Marlett
* Matura MT Script Capitals
* Meiryo
* Microsoft Himalaya
* Microsoft JhengHei
* Microsoft New Tai Lue
* Microsoft Tai Le
* Microsoft YaHei
* Microsoft Yi Baiti
* MingLiU
* MingLiU-ExtB
* MingLiU_HKSCS
* MingLiU_HKSCS-ExtB
* Mistral
* Modern No. 20
* Mongolian Baiti
* Monotype Corsiva
* Monotype Sorts
* News Gothic MT
* Onyx
* PMingLiU
* PMingLiU-ExtB
* Palatino Linotype
* Perpetua
* Perpetua Titling MT
* Rockwell
* Rockwell Condensed
* Rockwell Extra Bold
* STHupo
* STLiti
* STXingkai
* STXinwei
* STZhongsong
* Segoe Print
* Segoe Script
* SimHei
* SimSun
* SimSun-ExtB
* Stencil
* Tahoma
* Trebuchet MS
* Tw Cen MT
* Tw Cen MT Condensed
* Tw Cen MT Condensed Extra Bold
* Verdana
* Webdings
* Wide Latin
* Wingdings
* Wingdings 2
* Wingdings 3
* Yu Gothic
* Yu Gothic Light
* Yu Gothic Medium
* Yu Mincho
</details>

## Installing Office fonts

Here's how to install "MS PGothic", "MS PMincho" and other Office fonts
through Fontist.

First update the collection of Fontist font formulas using the
`fontist update` command:

```sh
$ fontist update
Formulas have been successfully updated.
```

Now individual fonts can be installed by referring to their font names:

```sh
$ fontist install "MS PGothic"
Fonts installed at:
- /Users/john/.fontist/fonts/msgothic.ttc
```

Note what that output shows: a single `.ttc` file. Office ships several of its
families as TrueType collections rather than as one file per style, so asking
for one family installs the collection that carries it. All matching styles of
the family are installed by default.

Names are matched case-insensitively, and several families can be requested at
once:

```sh
$ fontist install "MS PGothic" "MS PMincho" "Cambria" --accept-all-licenses
```

When several fonts are requested and one of them cannot be installed, Fontist
carries on with the rest and reports every result at the end, rather than
abandoning the batch at the first miss.

Alternatively, all fonts from the same formula can be installed using the
formula name:

```sh
$ fontist install --formula office_preview
Fonts installed at:
- /Users/john/.fontist/fonts/Rockwell Extra Bold.ttf
- /Users/john/.fontist/fonts/webdings.ttf
- /Users/john/.fontist/fonts/Dengb.ttf
- /Users/john/.fontist/fonts/Candarai.ttf
- /Users/john/.fontist/fonts/Cambria.ttc
- /Users/john/.fontist/fonts/Verdana Bold.ttf
- /Users/john/.fontist/fonts/GillSansUltraBold.ttf
...
```

The formula name is the formula's filename, and the human-readable form works
just as well because Fontist derives it from the filename by replacing
underscores with spaces. It is not case-sensitive, so all three of
`--formula office_preview`, `--formula "Office Preview"` and
`--formula "office preview"` resolve to the same formula. A partial name does
not fail; Fontist offers the close matches it found and lets you pick one.

The Office fonts are Microsoft-licensed, so the formula carries the license text
and Fontist requires an acceptance before it will install. That is what the
`--accept-all-licenses` flag in the examples above is doing: recording the
acceptance on the command line so that no prompt appears.

## Verifying an installation

Fontist searches every font location it knows about — the operating system's
system font directory, the per-user font directory, and its own font library —
regardless of which location a font was installed into. A font that is already
on the machine for any reason is therefore found rather than downloaded a second
time, which is the behavior you want when a job re-runs.

To see where a family ended up:

```sh
$ fontist status "MS PGothic"
```

That returns the installed paths together with the formula that provided them.
To see the family style by style:

```sh
$ fontist list "MS PGothic"
```

Each style is reported as installed or not installed.

For a project that declares its font dependencies in a manifest, one command
answers the question for all of them. `fontist manifest locations` returns the
installed path of every entry, and returns a distinct exit status naming the
font that is missing when one is absent — which makes it a usable gate at the
start of a job that is about to depend on those fonts being present.

## Using Office fonts in continuous integration

`fontist` supports flags that can be utilized in continuous integration (CI)
systems.

For instance:

* The `--accept-all-licenses` flag allows the `install` command to install a
font, while providing explicit acceptance through a command-line option.

The `--force` flag ensures that `fontist` installs the font even if it's already
present in the system, thereby guaranteeing its presence in the target path.

```sh
$ fontist install --accept-all-licenses --force "MS PGothic"
```

Two more flags earn their place in a pipeline. `--no-progress` keeps download
progress bars out of a non-interactive log, and `--hide-licenses` suppresses
license text you have already accepted on the command line. Without the second,
a job that installs a dozen Microsoft-licensed families prints a great deal of
EULA text it does not need.

Where the fonts land is a choice worth making deliberately. By default Fontist
installs into its own per-user font library, which needs no administrative
rights and which Fontist organizes by formula so that two packages containing
same-named files cannot collide. The `--location=user` option installs into the
operating system's per-user font directory instead, which is how you make the
font visible to applications that read the system's own directories rather than
Fontist's; `--location=system` does the same machine-wide and needs
administrative rights.

If the job is caching between runs, Fontist's home directory is what to cache:
`~/.fontist` on Linux and macOS, `%USERPROFILE%\.fontist` on Windows. A warm
download cache means a re-run fetches nothing.

## Working with an installed Office font

The Office families arrive as ordinary font files, so the rest of Fontist
applies. Because so many of them are collections, the collection operations are
the ones you are most likely to want. A single member of a `.ttc` can be
extracted as a standalone font by index, which is how you get one specific
family out of a file that carries several.

Fontist can also convert between TrueType, OpenType, WOFF and WOFF2 while
installing, subset a font to the characters a document actually uses, or bundle
files into a collection. `fontist convert` runs the same operations on a font
file you already have without installing anything, and never overwrites its
source. Subsetting is worth remembering here: a full-glyph CJK family is large,
and a document that needs a few hundred characters does not need the rest.

## Troubleshooting

**"Font not found" for a family you know is in the Office package.** The formula
index on your machine is stale. Run `fontist update`, then retry.

**The same command needs a license answer every time.** The Office formula
carries a EULA. Pass `--accept-all-licenses` to answer it on the command line.

**Nothing downloads on a re-run.** Expected. Fontist checks whether the font is
already present before doing anything else, and it searches every font location
on the machine, so an existing installation is reused. Use `fontist status` to
see what is there, and `--force` when you want the installation repeated.

**You want the whole Office set, or one family, and got the other.** A bare
`fontist install "MS PGothic"` installs one family. The `--formula` option
installs the entire formula. They are different operations and the flag is what
selects between them.

## Conclusion

Fontist now supports a growing number of fonts and serve as a convenient
method to install fonts programmatically, especially on continuous integration
systems.

A standalone package of `fontist` is also available, so a build agent does not
need Ruby installed at all. Every release on the GitHub Releases page ships a
self-contained `fontist` executable for Linux and macOS, alongside Debian and
RPM packages, and the standalone build uses the same home directory as the gem —
so the two can be used side by side.

To see how a formula like this one is put together, read
[Creating custom Fontist font formulas](/blog/2024-03-02-creating-formulas/). For
what the current formula schema can express, read
[Fontist Formula v5](/blog/2026-04-14-formula-v5/).
