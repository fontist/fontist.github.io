---
title: "Introducing Fontist: the extensible font manager"
description: Fontist installs fonts on Windows, Linux and macOS from one command, without a graphical interface and without a person watching the prompt — a formula registry, a CLI and a Ruby API for automated systems.
authors:
  - Ronald Tse
  - Alexey Morozov
date: 2022-02-11
---

# Introducing Fontist: the extensible font manager

<BlogByline />

*This article was first published on 2022-02-11 and rewritten on 2026-12-28. It
describes Fontist as it is documented today, so the commands and behavior below
are the current ones rather than those of the first release.*

## The problem

Font installation was designed for a person sitting in front of one machine.
You open Font Book on macOS or the font settings panel on Windows, you click,
you confirm a dialog, and the font lands somewhere the operating system has
chosen. That works beautifully right up to the moment a machine has to do it
by itself.

Automated systems hit that moment constantly. A document pipeline that renders
a PDF needs the typeface the document asks for. A continuous integration job
that snapshots a rendered page needs the exact same font files on every run, or
the snapshot is meaningless. A container image that ships without the fonts its
application expects produces output that looks wrong in a way nobody notices
until a customer does.

Before Fontist there was no cross-platform answer to this. What existed fell
into three buckets, and none of them survive contact with automation:

* **Graphical interfaces** — macOS Font Book, the Windows font settings page.
  They require a display, a pointer, and a human being.
* **Platform-specific command-line tools** — each operating system has its own
  way to register a font, its own font directories, and its own rules about who
  may write to them. A script that works on one platform says nothing about the
  other two.
* **Manual downloads** — find the archive, fetch it, unpack it, copy the right
  files into the right place, and hope the next machine gets the same version.

The licensing layer makes it worse. The most useful fonts are frequently not
freely redistributable. macOS ships a large catalog of supplementary fonts
that Apple licenses for use on Apple-branded systems; Windows ships a large
catalog of supplementary fonts that Microsoft publishes as optional
capabilities; Microsoft Office ships a set of fonts that many documents depend
on. None of those can simply be bundled into a Docker image and republished. A
real solution has to install them *on the platform that is entitled to them*,
and has to refuse where it is not.

Fontist exists to be that solution.

## What Fontist is

Fontist is a cross-platform font installer. It finds and downloads fonts for
Windows, Linux and macOS, and it is built specifically for automated and
unattended management of font installations on modern operating systems.

Three properties define it:

* **It is scripted, not clicked.** Every operation has a command-line form and a
  Ruby API form. Nothing requires a terminal prompt that a job cannot answer.
* **It is recipe-driven.** Fontist does not hard-code any font. Every font it
  can install is described by a small YAML file called a *formula*, and formulas
  live in a Git repository you can replace, extend, or keep private.
* **It is honest about licensing.** A formula carries its license text. Fontist
  shows it, requires an explicit acceptance, and enforces platform restrictions
  so that a platform-licensed font is never installed somewhere its license does
  not allow.

The result is that a build job can state a font dependency the same way it
states any other dependency, and get the same file, in the same place, with the
same license status, on every platform it runs on.

## How formulas work

A formula is a recipe. It tells Fontist where a font package comes from, how to
verify the download, which font files the package contains, and which family and
style each of those files belongs to.

A formula has three parts. Metadata names the package and points at its homepage
and license. Resources describe the downloads: a list of mirror URLs, a SHA256
checksum, a file size, and the font format the resource provides. Fonts map
family names and styles onto the files inside the package.

Here is the real Courier Prime formula, abbreviated to the metadata, its single
resource, and the Regular style:

```yaml
schema_version: 5
name: Courier Prime
description: Courier Prime
homepage: http://quoteunquoteapps.com

resources:
  Courier_Prime.zip:
    urls:
    - https://quoteunquoteapps.com/courierprime/downloads/courier-prime.zip
    - https://web.archive.org/web/20260505172844/https://quoteunquoteapps.com/courierprime/downloads/courier-prime.zip
    sha256: d5d4faf1bee0d1f52bab1103cbfdfb354976331c86f999c110c22a098cb12d73
    file_size: 193595
    format: ttf

fonts:
- name: Courier Prime
  styles:
  - family_name: Courier Prime
    type: Regular
    full_name: CourierPrime
    post_script_name: CourierPrime
    version: '1.203'
    copyright: Copyright (c) 2013 Quote-Unquote Apps.
    font: Courier Prime.ttf
    formats:
    - ttf
```

Four details in that shape do most of the work in practice.

**The checksum makes installations reproducible.** A resource is not considered
fetched until its SHA256 digest matches. Two machines that install the same
formula get byte-identical font files, which is the property a reproducible
build actually needs. The file size is recorded too, so a truncated download is
caught rather than installed. Note also that a resource carries a *list* of
URLs — the vendor's own first, an archived copy second — so the formula keeps
working when the vendor moves the file.

**Styles are first-class, not inferred.** One font family usually arrives as
several files — Regular, Bold, Italic, Bold Italic, and sometimes far more. A
formula enumerates them, giving each a family name, a style type, a full name
and a PostScript name. That is why you can ask for one family and receive every
style of it, or ask for a single style, or ask for a whole formula at once.

**Collections are described explicitly.** TrueType and OpenType collection
files bundle several fonts into one file. A formula's collection section maps
each member of the collection to its own family and style, so a single `.ttc`
file can serve several distinct families without ambiguity.

Formulas also carry the license. An openly-licensed font declares its open
license text. A font that requires accepting a EULA carries that EULA, and
Fontist will print it and wait — unless the caller has already accepted it.
Formulas can be restricted to platforms, which is how the macOS and Windows
system font catalogs are kept off the platforms their licenses exclude.

Formulas can also be generated rather than hand-written. Given an archive of
font files, `fontist create-formula` detects the font files inside it, reads
their embedded metadata, and writes the YAML for you — including the checksum.
Hand-editing is still available, and an `override` key lets a formula author
correct metadata that is wrong inside the font itself, which is common in older
typefaces that predate modern naming conventions.

## Where formulas come from

The default source is the public Fontist formulas repository, which contains
more than 4,000 formula files. It is not a hand-curated list of favorites: most
of it is imported from upstream catalogs and refreshed automatically.

* **Google Fonts**, the largest collection of freely licensed fonts, is imported
  from the Google Fonts repository and Developer API, which supply TrueType
  files, variable fonts and WOFF2 files as separate sources.
* **SIL International** fonts, which serve smaller language communities whose
  scripts are often not yet covered by mainstream fonts, are imported from SIL's
  releases.
* **macOS supplementary fonts** are imported from Apple's asset catalogs.
  Because each macOS version ships a different catalog, the formulas are
  versioned by framework version, and Fontist picks the one your system can
  actually download.
* **Windows supplementary fonts** are imported as Features on Demand
  capabilities.
* **Curated and contributed formulas** cover everything else, from TeX
  distributions to individual typefoundries.

Imported formulas record where they came from. A typed provenance block stores
the upstream commit, release version, API version or asset identifier, which is
what lets Fontist tell whether an imported formula has fallen behind its source.
That provenance is also why the same font can exist in several formula files at
once: a Google formula is not versioned by filename because the service always
points at the latest files, while macOS and SIL formulas are, because those
catalogs genuinely carry multiple versions side by side.

You are not limited to the public repository. A Fontist repository is any Git
repository containing formula YAML files, reachable over HTTPS or SSH, and
`fontist repo setup` registers one under a name you choose. This is the
supported route for commercial fonts you have purchased: the formula and the
font archive stay private, the installation mechanics do not.

## What an installation actually does

Running an installation is deliberately uninteresting, which is the point.

Fontist first checks whether the requested font is already present. It searches
every location it knows about — the operating system's system font directory,
the operating system's per-user font directory, and its own font library —
regardless of which location it was asked to install into. A font that another
application already installed is therefore discovered and reused instead of
downloaded again.

If the font is missing, Fontist resolves the request against its formula index,
downloads the resource, verifies the checksum, extracts the font files from
whatever archive format the package uses, and copies them into the installation
location. If the font requires license acceptance and the caller has not
accepted it, Fontist prints the license and stops.

Three named locations are supported, and the choice matters for automation:

* **`fontist`** is the default: Fontist's own per-user font library, at
  `~/.fontist/fonts/{formula-key}/` unless configured otherwise. It needs no
  administrative rights, and it is keyed by formula so that two packages
  containing files with the same name cannot collide.
* **`user`** is the operating system's per-user font directory — for example
  `~/Library/Fonts` on macOS, `~/.local/share/fonts` on Linux, and
  `%LOCALAPPDATA%\Microsoft\Windows\Fonts` on Windows. It also needs no
  administrative rights, and it makes the font visible to the user's
  applications. Fontist writes into a `fontist` subdirectory to avoid cluttering
  the directory.
* **`system`** is the operating system's system-wide font directory, which needs
  administrative rights and makes the font available to every user.

Two platform details are worth knowing. On Windows, Fontist installs into
directories rather than registering fonts in the registry, which modern Windows
supports and which keeps the installation easy to reverse. On macOS,
supplementary fonts are installed into the OS-version-specific asset directory
that the system itself manages, and that location cannot be overridden — the
system downloads the font, so the system decides where it lives.

## Caches, and why they exist

Downloading and unpacking a font archive is slow, and a continuous integration
fleet will ask for the same fonts over and over. Fontist keeps two caches.

The **download cache**, at `~/.fontist/downloads`, holds font files fetched by
ordinary installations. Re-running an installation with a warm cache skips the
network entirely. The global `--no-cache` option forces a fresh download when
you want one, and `fontist cache clear` empties the cache when you do not.

The **import cache**, at `~/.fontist/import_cache`, is a maintainer-only cache
of the font archives downloaded while generating formulas. Formula imports
re-read hundreds of upstream archives, so skipping repeats matters; `fontist
cache clear-import` empties it. `fontist cache info` reports the location, size
and file count of both.

Fontist also maintains an index of the fonts already installed on the system, so
that "is this font here?" does not mean parsing every font file on disk each
time. The first index rebuild parses everything and takes minutes; subsequent
rebuilds use file-level caching and finish in seconds. `fontist index rebuild`,
`fontist index build`, `fontist index info` and `fontist index clear` manage it,
and the incremental `build` is the faster choice when you just want to pick up
newly installed fonts.

## The command-line interface

The `fontist` executable is the primary interface, and it is built to be driven
by a script. Searches are case-insensitive. Errors are reported through the exit
status, so a pipeline fails loudly when a font cannot be installed. Every
command accepts a small set of global options: `--quiet` to print only critical
errors, `--verbose` to print debug output including formulas excluded from a
search, `--no-cache` to bypass the download cache, and `--preferred-family` to
match on a font's preferred family name instead of its default family name.

Installing a font is one argument:

```sh
$ fontist install "segoe ui"
These fonts are found or installed:
- /Users/user/.fontist/fonts/SEGOEUI.TTF
- /Users/user/.fontist/fonts/SEGOEUIB.TTF
- /Users/user/.fontist/fonts/SEGOEUII.TTF
- /Users/user/.fontist/fonts/SEGOEUIZ.TTF
```

All matching styles are installed by default. Several fonts can be installed in
one call, and the call does not stop at the first failure — it installs what it
can and reports every result at the end, which is far more useful in a log than
a stack trace on the first miss. Passing `--formula` installs an entire formula
rather than one family, and a partial formula name produces suggestions instead
of an error.

The options that matter most for automation are `--accept-all-licenses`, which
records license acceptance on the command line, `--hide-licenses` to suppress
the license text in a log, `--no-progress` to keep progress bars out of a
non-interactive terminal, and `--force` to install even when the font is already
present, which is how you guarantee the file is in the location you asked for.

Around `install` sits the rest of the toolkit. `fontist list` reports, per
formula, which styles exist and which of them are installed. `fontist status`
returns the installed paths of a font along with the formula that provided it.
`fontist uninstall` removes a font and reports what it removed.

**Manifests** are the piece that turns Fontist into a dependency manager. A
manifest is a YAML file naming fonts and the styles each one needs.
`fontist manifest install` installs everything in it, and `fontist manifest
locations` returns the installed path of every entry — or a distinct exit status
and a message naming exactly which font is missing, which is precisely what a
build step wants to know. Because a manifest is a file, a project can commit its
font dependencies next to its other dependencies.

Fontist can also transform fonts while installing them, using its sibling
project Fontisan: extracting one member of a collection, converting between
TrueType, OpenType, WOFF and WOFF2, subsetting a font to the characters a
document actually uses, and bundling files into a collection. `fontist convert`
runs the same operations on files you already have without installing anything,
and never overwrites its source. Variable fonts get first-class treatment too:
where a family ships both static and variable files, you can ask for the static
files, the variable files, both, or a static instance cut from the variable font
at specific axis values.

Two smaller commands round out the surface. `fontist config` reads and writes
Fontist's own settings — the default installation location, the font library
path, and the download timeouts. And `fontist help` lists everything above.

## Making fonts visible to other software

Installing a font into Fontist's own library is not always enough, because not
every application looks there.

On Linux, and on the other platforms where it is available, `fontconfig` is the
layer that hands fonts to applications; it is what LibreOffice, GIMP and many
other programs consult. Fontist can register its font paths with fontconfig in
one step, either with the `--update-fontconfig` option on `install` or by
calling `fontist fontconfig update` directly. That writes a Fontist-specific
configuration file at `~/.config/fontconfig/conf.d/10-fontist.conf`, and
`fontist fontconfig remove` takes it back out. Installing to the `user` or
`system` location reaches the applications that read the operating system's own
font directories instead.

For web work there is a third route. `fontist css` prints the Google Fonts CSS2
URL for a Google family, reading only the formula and touching neither the
network nor your font library, so a stylesheet can reference a hosted font
without a build step. `fontist css --local` goes the other way: it builds a
self-hosted stylesheet from fonts Fontist has already installed, copying one
file per style into an output directory and writing an `@font-face` rule for
each.

## The Ruby API

Everything the command line does is also a Ruby call, which is what lets an
application resolve fonts at run time instead of shelling out.

`Fontist::Font` is the entry point. `Fontist::Font.find` looks for a font across
the operating system directories and the Fontist library and returns its paths;
it accepts a location, an alternative name to fall back to, and an alternative
location, which covers the common case of a document that names a font your
platform does not have. `Fontist::Font.install` installs it, taking a
confirmation flag or a custom license-acceptance proc so the prompt can be
routed somewhere a script controls. `Fontist::Font.all` returns every supported
font as a model object.

`Fontist::Manifest` handles manifests: build one from a hash or a file, ask for
its locations, or install everything it names.

`Fontist::Formula` exposes the registry itself — find the formula that provides
a font, list the styles a formula offers, or list every registered formula.
`Fontist::Fontconfig` mirrors the fontconfig commands.

One architectural note that matters for a certain class of user. Fontist works
inside Ruby's non-main Ractors through an explicit boot-and-worker split:
read-only global content — the installed-font indexes, the font paths, the module
settings — is captured once, deeply frozen, and published to every Ractor, while
per-Ractor memos stay with the Ractor that derived them. A worker that skips the
boot phase gets an explicit error rather than a silently empty index.

## The ecosystem

Fontist is one instrument in a small suite, and knowing the division of labour
saves a lot of confusion.

* **Fontist** installs and manages fonts: discovery, download, license
  acceptance, installation, and the formula registry.
* **Fontisan** is the font processor underneath it — a pure-Ruby library for
  reading, writing, converting, validating and subsetting every major font
  format from legacy Type 1 through WOFF2, including UFO source compilation.
* **Formulas** is the registry itself, published as a searchable index of every
  formula with its license, so you can find a font and check what you are
  allowed to do with it before you install it.
* **setup-fontist** is the official GitHub Action, for pipelines that would
  rather declare a step than maintain a script.

The documentation is split the same way, with Fontist, Fontisan and the formula
index each carrying their own reference.

## Getting started

Install the gem:

```sh
$ gem install fontist
$ fontist update
Formulas have been successfully updated.
```

`fontist update` fetches the formula repository. Some Fontist dependencies
include native C extensions, so a gem installation needs build tools — a
compiler and the Ruby development headers on Linux, the Xcode Command Line
Tools on macOS, and a Ruby installer with the development kit on Windows. Git is
required, because formulas are fetched as a Git repository.

If you would rather not install Ruby at all, every release on the GitHub
Releases page ships a self-contained `fontist` executable for Linux and macOS,
plus Debian and RPM packages. The standalone executable and the gem share the
same home directory, so the two can be used side by side:

```sh
$ curl -LO https://github.com/fontist/fontist/releases/download/v<version>/fontist-<version>-linux-x86_64
$ curl -LO https://github.com/fontist/fontist/releases/download/v<version>/SHA256SUMS
$ sha256sum --ignore-missing -c SHA256SUMS
$ chmod +x fontist-<version>-linux-x86_64
$ ./fontist-<version>-linux-x86_64 version
```

Then install something and look at what you got:

```sh
$ fontist install "Roboto"
$ fontist status "Roboto"
$ fontist list "Roboto"
```

Put a manifest next to your project's other dependencies and install it in one
step:

```yaml
Segoe UI:
  - Regular
  - Bold
Roboto Mono:
  - Regular
```

```sh
$ fontist manifest install --confirm-license manifest.yml
$ fontist manifest locations manifest.yml
```

In a continuous integration job, the shape that works is short and explicit:

```yaml
- name: Install fonts
  run: |
    gem install fontist
    fontist install "Roboto" --accept-all-licenses --no-progress
```

Cache `~/.fontist/` between runs and the second build stops downloading
anything.

## Status, honestly

Fontist is mature and in daily production use, and it is also still moving
quickly. Both halves of that sentence matter.

What you can rely on today: cross-platform installation across Windows, Linux
and macOS; a formula registry of more than 4,000 formula files spanning Google
Fonts, SIL, the macOS and Windows system catalogs, Microsoft Office and
curated contributions; SHA256-verified, reproducible downloads; explicit license
acceptance and platform enforcement; three named installation locations;
manifests; a CLI and a Ruby API covering the same core operations; variable-font
selection and instancing; format conversion and subsetting.

What has limits:

* **Platform-licensed fonts stay platform-licensed.** Fontist will not install a
  macOS supplementary font on Linux, and that is a deliberate refusal rather than
  a missing feature. If your pipeline needs a font whose license ties it to one
  operating system, that part of the pipeline has to run on that operating
  system.
* **Installing to the `system` location needs administrative rights.** On Windows
  that means an elevated shell; on Linux and macOS it means `sudo`. The `user`
  and `fontist` locations exist so most jobs never need either.
* **Not every archive format is supported.** Fontist extracts a wide range of
  them — ZIP, 7z, gzip, tar, CAB, MSI/MSP, RPM, XAR and more — through its
  extraction libraries, but a package in an exotic format will need its formula
  written by hand.
* **Font discovery on an older or unusual desktop may be incomplete.** Fontist
  reads the font directories each platform defines. An application that hides
  fonts somewhere unconventional will not be found automatically.
* **Windows support is tested on Windows 10 and later.** Earlier versions may
  work and are not actively tested.

The formula schema is versioned explicitly, so new fields can be added without
changing how existing formulas are interpreted. Formulas that predate the current
schema keep working, which means a private formula repository does not need
migrating just because Fontist was upgraded.

## Where to go next

* The [Fontist documentation](https://www.fontist.org/fontist/) for the full CLI
  and API reference.
* The [formula index](https://www.fontist.org/formulas/) to find a font and read
  its license before installing it.
* The [Fontist formulas repository](https://github.com/fontist/formulas) if you
  want to contribute a formula for an openly licensed font.
* The [Fontist source](https://github.com/fontist/fontist) and the
  [Fontisan source](https://github.com/fontist/fontisan).
* [Creating custom Fontist font formulas](/blog/2024-03-02-creating-formulas/)
  for the practical side of adding a font, and
  [Fontist Formula v5](/blog/2026-04-14-formula-v5/) for what the current schema
  can express.
