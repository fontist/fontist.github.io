---
title: GitHub Actions Integration
description: Use Fontist in your CI/CD pipelines with the official setup-fontist action for automated font installation.
---

# GitHub Actions Integration

Fontist provides an official GitHub Action for CI/CD integration. The [`fontist/setup-fontist`](https://github.com/fontist/setup-fontist) action installs Fontist and makes fonts available in your workflow, with caching, manifest support, and private formula repositories.

## Quick Start

Add this step to your workflow to install Fontist:

```yaml
- name: Setup Fontist
  uses: fontist/setup-fontist@v2
```

Then install the fonts you need:

```yaml
- name: Install fonts
  run: fontist install "Roboto"
```

## Complete Example

Here is a full workflow that provisions a manifest and generates a PDF:

```yaml
name: Generate PDF

on: [push]

jobs:
  build:
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v4

      - name: Setup Fontist
        uses: fontist/setup-fontist@v2

      - name: Install required fonts
        run: |
          fontist manifest install fonts.yml --accept-all-licenses --hide-licenses

      - name: Generate document
        run: |
          pandoc document.md -o document.pdf
```

## Requirements

The action installs Fontist with Ruby, so the runner needs **Ruby 3.2 or later**.

| Runner | Default Ruby | Works out of the box? |
|--------|--------------|-----------------------|
| `ubuntu-latest`, `ubuntu-24.04`, `ubuntu-24.04-arm` | 3.2+ | Yes |
| `ubuntu-22.04`, `ubuntu-22.04-arm` | 3.0.2 | No — add `ruby/setup-ruby` first |
| `macos-latest`, `macos-15`, `macos-26` | 3.2+ | Yes |
| `windows-latest`, `windows-2022`, `windows-2025` | Varies | No — add `ruby/setup-ruby` first |
| `windows-11-arm` | Not available | Not supported |

For runners that need a newer Ruby, add [`ruby/setup-ruby`](https://github.com/ruby/setup-ruby) before this action:

```yaml
- uses: ruby/setup-ruby@v1
  with:
    ruby-version: "3.2"
- uses: fontist/setup-fontist@v2
```

## Action Inputs

| Input | Description | Default |
|-------|-------------|---------|
| `fontist-version` | Exact version (e.g. `3.0.63`) or semver range (e.g. `~3.0`). | `latest` |
| `github-token` | Token used to fetch private formula repositories. | `${{ github.token }}` |
| `formula-repos` | Multiline list of private formula repositories, one `NAME URL` per line. | empty |
| `cache` | Whether to cache the tool and `~/.fontist` with `@actions/cache`. | `true` |
| `cache-dependency-path` | Globs that derive the `~/.fontist` cache key. | `manifest.yml`, `manifest.yaml` |

Outputs: `fontist-version` (the version installed) and `cache-hit` (whether `~/.fontist` was restored from cache).

## Manifests and caching

Declare your fonts in `fonts.yml` and let the action's default cache key pick it up:

```yaml
- uses: fontist/setup-fontist@v2

- name: Install fonts from manifest
  run: fontist manifest install fonts.yml --accept-all-licenses --hide-licenses

- name: Locate fonts for the next step
  run: fontist manifest locations fonts.yml
```

The action caches the Fontist installation in the runner tool cache and caches `~/.fontist` in the workflow cache. Both are keyed so a run with the same manifest restores fonts instead of downloading them again.

## Private formula repositories

Pass repositories through `formula-repos`; the action authenticates with `github-token` for each one:

```yaml
- uses: fontist/setup-fontist@v2
  with:
    formula-repos: |
      acme https://github.com/acme/fontist-formulas.git
      corp https://github.com/corp/fonts.git

- run: fontist install "Acme Grotesk" --accept-all-licenses
```

See the [private formula repositories guide](/guide/private-repositories) for the YAML layout of a private repository.

## Accepting licenses

Fonts that carry a required license agreement ask for confirmation interactively. For unattended runs, accept them explicitly:

```yaml
- name: Install fonts with license acceptance
  run: fontist install --accept-all-licenses "Calibri"
```

`--accept-all-licenses` records consent for the run; it does not change the terms. See the [license reference](/licenses) for permissions by category.

## Installing a whole formula

Use `--formula` to install every font declared by a formula rather than resolving one family name:

```yaml
- name: Install from formula
  run: fontist install --formula "Roboto"
```

## Troubleshooting

### Font not found

1. Check available names: `fontist list "Font"`
2. Refresh formulas: `fontist update`
3. Install a whole formula: `fontist install --formula "Formula Name"`

### Platform-specific fonts

Platform-restricted fonts only resolve on their platform. Gate them on the runner OS:

```yaml
- name: Install platform fonts
  run: |
    if [ "$RUNNER_OS" == "macOS" ]; then
      fontist install "Helvetica"
    fi
```

## More Information

- **Action repository**: [github.com/fontist/setup-fontist](https://github.com/fontist/setup-fontist)
- **Fontist documentation**: [fontist.org/fontist](https://www.fontist.org/fontist/)
- **Formulas index**: [fontist.org/v1/formulas](/v1/formulas)
