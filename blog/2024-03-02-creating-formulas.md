---
title: Creating custom Fontist font formulas
description: Easily create Fontist font formulas from font packages hosted online.
authors:
  - Ronald Tse
  - Alexey Morozov
date: 2024-03-02
---

# Creating custom Fontist font formulas

<BlogByline />

*This article was first published on 2024-03-02 and updated on 2026-12-28. The
local formula directory it describes moved when the formula repository moved to
the v5 branch, and the article now describes the current formula schema.*

Easily create Fontist font formulas from font packages hosted online.

## Purpose

Consider this scenario: you require a specific font for either your Continuous
Integration system or your software.

If the font is already available as a
[Fontist font formula](https://www.fontist.org/formulas/),
you can directly install that font.

But what if *it's not there yet*?

You can easily create a Fontist font formula from a *package hosted online*,
even if it is complex and has an archive-in-archive structure.

That last clause is doing more work than it seems to. Font packages are
assembled by typefoundries, software vendors and platform vendors, with no
agreed shape: one arrives as a ZIP of TTF files, another as a self-extracting
Windows executable, a third as an Apple XAR package, and plenty as an archive
containing a second archive. Fontist does not ask you to repackage any of them.
You point it at what the vendor actually publishes.

## What a formula is

A formula is a YAML file that tells Fontist three things: where a font package
comes from, how to verify the download, and which font files inside the package
belong to which family and style.

The `resources` section handles the first two. A resource has a filename, a
list of mirror URLs, a SHA256 checksum, and a file size. The checksum is what
makes an installation reproducible — two machines installing the same formula
get byte-identical files, and a truncated download is caught instead of
installed.

The `fonts` section handles the third. Each entry names a family and enumerates
its styles, giving each a family name, a style type, a full name, a PostScript
name, a version and the filename it lives in. Enumerating styles explicitly
rather than inferring them is what lets one command install a whole family, or
just the Bold, or everything a formula contains.

A collection file needs its own treatment, because one TrueType or OpenType
collection carries several distinct fonts. The collection section maps each
member of the file to its own family and style, so a single `.ttc` can serve
several families without ambiguity.

Two more sections decide how a formula may be used. The license — an open
license text, or a EULA that must be accepted — is carried in the formula, which
is why Fontist can show you exactly what you are agreeing to and refuse to
proceed until you do. A platform restriction keeps a font whose license ties it
to one operating system off every other one.

## Creating a Fontist font formula from a package

Hand-writing all of that is possible, but the generator is recommended for data
accuracy and convenience: it reads the metadata embedded in the font files
themselves, so family names and style names come from the font rather than from
a guess.

First you need to create a formula providing a URL to an archive:

```sh
$ fontist create-formula http://example.com/archive.pkg
some_font.yml formula has been successfully created
```

A local file works just as well as a URL, which is convenient when the vendor's
download page is not scriptable:

```sh
$ wget https://www.latofonts.com/files/Lato2OFL.zip
$ fontist create-formula lato.zip
```

The generated file is named after the archive. `lato.zip` becomes `lato.yml`,
and that filename is the formula's name — the thing you later pass to
`fontist install --formula`.

Then this formula should be placed in a formula repository, then the Fontist
font formula index needs to be rebuilt:

```sh
$ cp some_font.yml ~/.fontist/versions/v5/formulas/Formulas/
$ fontist rebuild-index
```

That's it! Now the fonts from the package can be installed and used:

```sh
$ fontist install "Some Font"
Fonts installed at:
- /Users/john/.fontist/fonts/some_font.ttf
```

One note on that second command, because Fontist has two indexes and they are
easy to confuse. `fontist rebuild-index` rebuilds the *formula* index — the
lookup from font name to formula, which is what you just changed by adding a
file. The separate `fontist index rebuild` command rebuilds the *system font*
index, which is the record of fonts already installed on the machine. Adding a
formula needs the first; it does not need the second.

## Naming, filtering and mirroring

Generated formulas are right often enough to be the default, and wrong in
predictable ways. Five options cover the common corrections.

**`--name`** overrides the formula name instead of deriving it from the fonts.

**`--subdir`** extracts fonts only from a specific subdirectory of the archive,
using shell-style patterns. Useful when a package ships documentation and source
files alongside the fonts:

```sh
$ fontist create-formula https://example.com/fonts.zip --subdir "fonts/otf"
```

**`--file-pattern`** filters by filename instead, which is how you take only one
format out of a package that ships several:

```sh
$ fontist create-formula https://example.com/fonts.zip --file-pattern "*.otf"
```

**`--name-prefix`** adds a prefix to every font family name in the generated
formula. This one exists for a specific and important reason: it lets
compatibility and replacement fonts be distinguished from the originals they
imitate. The Fontist formulas for the Wine project's replacement fonts are
generated this way, so a document asking for a Microsoft family does not
silently resolve to a lookalike:

```sh
$ fontist create-formula https://dl.winehq.org/wine/source/10.x/wine-10.18.tar.xz \
    --subdir fonts \
    --file-pattern '*.ttf' \
    --name-prefix 'Wine '
```

Every font in that formula ends up prefixed with `Wine `, which is honest in a
way that matters — a substitute installed under the original name produces
output that looks right and is not.

**`--mirror`** adds further download URLs for the same archive, and can be
repeated. Mirrors are what keep a formula installable when a vendor reorganizes
its website:

```sh
$ fontist create-formula https://example.com/fonts.zip \
    --mirror https://mirror1.example.com/fonts.zip \
    --mirror https://mirror2.example.com/fonts.zip
```

## Correcting metadata with override

The generator reads the metadata embedded in each font's OpenType name table.
Older fonts frequently get that wrong. A common case is a family whose styles
carry *different* family names in the metadata, which scatters the styles
across several families instead of gathering them under one — and a font you
cannot address by family name is a font you cannot install by family name.

The `override` key fixes this in the formula rather than in the font. It
replaces the metadata Fontist uses internally and changes nothing in the font
files themselves:

```yaml
fonts:
  - name: Original font name
    styles:
      - family_name: Original family name
        type: Original style
        override:
          family_name: Overridden family name
          type: Overridden style
          preferred_family_name: Overridden preferred family name
```

The Fontist documentation's example is the Frutiger family Adobe published in
1994. Those fonts use numbers to name the individual styles, and those numbers
are what sits in the OpenType family field — "Frutiger 45 Light", for instance.
They also predate the OpenType *preferred family* field, which is a later
addition to the format. Overriding the preferred family name on each style
gathers them back under one family, which lets Fontist build a correct index and
install the whole set with a single command:

```sh
$ fontist install "Frutiger" --preferred-family
```

If you meet a family that will not resolve by name no matter how you spell it,
this is almost always the reason, and `override` is the fix.

## Contributing a Fontist font formula

If the font formula you created is of a font that is openly licensed,
please feel free to contribute it to the official
[Fontist font formulas repository](https://github.com/fontist/formulas)
so others could also use it.

To do so, please create a Pull Request to the repository and add the formula
YAML file (`*.yaml`) to it. A member of the Fontist team will then attend to
the contribution as soon as we can.

Check the license before you do. The formula is published alongside its license
text, and the point of the registry is that a user can see what a font allows
before installing it.

## Private font formulas

If the font package in question is not to be shared online
(such as a purchased, commercially-licensed font), Fontist supports
[Custom Fontist repositories](https://github.com/fontist/fontist/#custom-fontist-repositories)
to manage your own fonts and your own formulas.

A Fontist repository is any Git repository containing formula YAML files,
reachable over HTTPS or SSH. Registering one is a single command that fetches
its formulas and remembers the name and URL:

```sh
$ fontist repo setup acme https://example.com/acme/formulas.git
```

From then on the formulas in that repository are found by the ordinary install
command, with no further flag. `fontist repo list` shows what is registered,
`fontist repo update acme` pulls the newest changes, and
`fontist repo remove acme` unregisters it.

For a private repository, pass a token as a URL parameter so that nothing has to
be typed interactively. On GitLab, a project access token with read access to
the repository is the right scope:

```sh
$ fontist repo setup acme https://example.com/acme/formulas.git?private_token=${TOKEN}
```

If the repository is private, the *archive* the formula downloads is usually
private too. Authorization for that is expressed in the formula, as request
headers on the resource URL — which works with GitHub release assets, where a
token with the repository scope is needed to fetch them:

```yaml
resources:
  fonts.zip:
    urls:
      - url: https://example.com/repos/acme/formulas/releases/assets/38777461
        headers:
          Accept: application/octet-stream
          Authorization: token ghp_1234567890abcdefghi
```

Together those two pieces mean a commercial font can be installed by a
continuous integration job with the same one-line command as an open one, while
the archive itself never becomes public.

## Which schema to write

Formulas carry an explicit schema version as of Formula v5, and the field is
what tells Fontist how to interpret everything else:

```yaml
schema_version: 5
```

If `schema_version` is missing, Fontist treats the formula as a v4 formula. That
is deliberate: an existing private or custom formula repository keeps working
unchanged across a Fontist upgrade, and no migration is forced on anyone.

Writing to v5 buys three things a v4 formula cannot express. Resources can
declare the font *format* they provide, so one formula can offer TTF, OTF, WOFF
and WOFF2 rather than one implicit desktop download. Variable fonts can be
represented, with their axes named. And a formula can record where it was
imported from, which is what makes upstream update detection possible.

For existing formulas there is a migration command, and it takes a dry-run flag
so you can see what it would change first:

```sh
$ fontist migrate-formulas ./Formulas ./output --dry-run
```

A hand-written formula for a package you host yourself does not need any of
this. The v4 shape is still valid and still supported.

## Compression methods supported

Fontist implements support for many compression methods, some of those
not even readily available on popular OS platforms.

Currently, Fontist supports decompression of files of the following archival
methods commonly used for font packages:

* [Cabinet / CAB](https://en.wikipedia.org/wiki/Cabinet_(file_format))
  (extension: `*.cab`), the file format from Microsoft.
* [cpio](https://en.wikipedia.org/wiki/Cpio) (extension: `*.cpio`),
  the Unix "copy in and out" utility, defined in IEEE Std 1003.2 ("POSIX.2").
* [ZIP](https://en.wikipedia.org/wiki/ZIP_(file_format)) (extension: `*.zip`)
  and ZIP-based [self-extracting archives](https://en.wikipedia.org/wiki/Self-extracting_archives)
  (extension: `*.exe`).
* [gzip](https://en.wikipedia.org/wiki/Gzip) (extension: `*.gzip`) commonly used on Unix systems.
* [OLE](https://en.wikipedia.org/wiki/Object_Linking_and_Embedding) from Microsoft
  used in the packaging of the
  [Windows Installer](https://en.wikipedia.org/wiki/Windows_Installer) archives
  (extension: `*.msi`, `*.msp`).
* [RPM](https://en.wikipedia.org/wiki/RPM_Package_Manager) (extension: `*.rpm`)
  installation packages used on Linux systems.
* [tar](https://en.wikipedia.org/wiki/Tar_(computing)) the Unix archival format.
* [XAR](https://en.wikipedia.org/wiki/Xar_(archiver)) (extensions: `*.xar`, `*.pkg`, `*.xip`) from Apple,
  [used in macOS installation packages and the App Store](https://forums.developer.apple.com/forums/thread/133985).

Fontist relies on the [`excavate`](https://github.com/fontist/excavate/)
Ruby library for decompression, with the latest list of supported compression
methods available
[here](https://github.com/fontist/excavate/blob/main/lib/excavate/archive.rb#L14).

Fontist now also supports decompression of files through the comprehensive
[`libarchive`](https://www.libarchive.org) library
(the [Fontist version of libarchive in Ruby](https://github.com/fontist/ffi-libarchive-binary[ffi-libarchive])).
This enhancement opens up the
possibility of supporting a wider range of compression methods.

## Conclusion

Fontist now supports a growing number of fonts and can serve as a convenient
method to install fonts programmatically, especially for continuous integration
systems.

Discover new fonts you can use with `fontist` and which packages you found
online could be converted into font formulas.

For what the current schema can express, read
[Fontist Formula v5](/blog/2026-04-14-formula-v5/). For the wider picture of how
formulas, installation locations and manifests fit together, read
[Introducing Fontist](/blog/2022-02-11-introducing-fontist/).
