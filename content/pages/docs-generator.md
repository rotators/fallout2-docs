---
title: Documentation Generator
output: docs-generator.html
description: Notes for the static documentation generator migration.
---

# Documentation Generator

This page is generated from Markdown by the local C# documentation generator.
It documents the Markdown source and shared template pipeline.

The generator is intentionally small:

- it renders Markdown pages from `content/pages`
- the shared layout lives in `content/templates/layout.html`
- shared assets and data files are copied from the repository root
- the output directory is `_site`

Run it from the repository root:

```powershell
dotnet run --project tools/FoDocs.Generator -- --clean
```

The generated site is written to `_site`.

Validate the generated output with:

```powershell
tools\Validate-Site.ps1
```

The validation script checks local generated pages, internal links and anchors,
automatic floating TOCs, full-width page flags, and leftover root-level HTML.

Check external links separately with `python tools/Audit-ExternalLinks.py` after
building. It checks HTTP(S) links across the generated pages, follows redirects,
and writes `.fodocs-cache/external-links.json`. Use `--url` for a targeted recheck
and `--output` to keep a separate report. It does not download linked archives or
verify external fragments. Access-denied responses and redirects to login pages
need manual review; a successful HTTP response alone does not prove the intended
content is still available.

## Markdown rendering

Inline text supports links, backtick code spans, **bold** using paired double
asterisks or underscores, and *emphasis* using single markers. Emphasis can be
nested and used in headings, lists, table cells, and link labels. Underscores
inside words and filenames stay literal. Backslash escapes preserve punctuation;
code spans and fenced code preserve Markdown markers as written. Use longer
backtick delimiters to include a backtick inside an inline code span.

The renderer supports a deliberate Markdown subset, with custom fenced blocks
for site data and raw HTML. It is not a full CommonMark implementation.
After building the generator, run `python tools/Test-MarkdownRendering.py` to
check rendering and block ordering.

## Documentation update date

The index's update date is generated from documentation inputs: `content/`,
published CSS and root `.sym`/`.txt` files, and the `img/`, `highslide/`, and
`symbols/` asset directories. Tooling changes and build output do not count.

In a clean Git checkout, the date comes from the latest commit affecting those
inputs, in UTC. Uncommitted edits and new files use their source modification
times, bounded below by the committed date. A local deletion uses the date it
is first observed by a build, since the deleted file has no timestamp.

The ignored `.fodocs-cache/` directory remembers a content fingerprint and date
for local edits. Unchanged rebuilds, including `--clean`, retain that date even
if source timestamps change. A clean checkout always uses Git history. Without
Git history, the generator warns and falls back to source timestamps and the
same cache; that fallback cannot recover historical dates from a fresh archive.
Keep the cache for stable local builds and use a full Git checkout in CI.

After building the generator, run `python tools/Test-DocumentationDate.py` to
check committed dates, local changes, rebuild stability, and unrelated commits.

## Generated page list

Browse the [site index](index.html) by topic. The generator discovers pages
under `content/pages` and prints each output path when run with `--verbose`.

## Source Notes

Pages keep their public URLs by setting `output` in frontmatter:

```markdown
---
title: DAT File Format
output: dat.html
width: full
toc: auto
---
```

The optional `width: full` setting lets generated reference pages use the full
viewport width for wide tables. Omit it for normal prose-heavy pages.
The optional `toc: auto` setting generates a floating menu from `h2` through
`h4` headings.

Simple Markdown is supported today: headings, paragraphs, links, inline code,
fenced code blocks, ordered and unordered lists, pipe tables, fenced `raw-html`
blocks for page-specific interactive islands, fenced `toc` blocks for curated
floating page navigation, frontmatter `toc: auto` for generated floating page
navigation, fenced `fallout-palette` blocks
for compact color palette data, fenced `symbol-table` blocks for large symbol
references backed by `content/data`, and fenced `tsv-table` blocks for generated
reference tables. The renderer is deliberately conservative and has no external
package dependency yet.

When a Markdown URL contains literal parentheses, percent-encode them as `%28`
and `%29`.
