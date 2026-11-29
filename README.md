# Fallout 1 & 2 Engine and File Format Documentation

This repository contains static HTML documentation for Fallout 1 and Fallout 2
engine behavior, resource formats, modding data, reverse-engineering notes, and
tooling references.

The hosted copy is available at:

https://fodev.net/files/fo2/

## Audience

These notes are intended for:

- mod authors editing Fallout 1/2 data files
- tool authors writing readers, validators, converters, or editors
- reverse engineers comparing executable behavior with community notes
- maintainers documenting sfall, Fallout 2 Community Edition, and related tools

The documentation is mostly written from a practical compatibility point of view:
what the game, tools, and common modding workflows actually read, write, or
depend on.

## Where to Start

- `index.html` is the main entry point and resource index.
- File formats are documented in pages such as `dat.html`,
  `frm.html`, `pro.html`, `map.html`,
  `int.html`, and `ssl.html`.
- Executable and reverse-engineering references include
  `structs.html`, `symbols.html`,
  `fallout2_re.html`, and `sfall_refs.html`.
- Tool and project lists live in `tools.html` and `mods.html`.

Useful reading paths:

- Art and interface work: `DAT`, `FRM`, `PAL/COL`, `LST`, `PRO`
- Script work: `SSL`, `INT`, `MSG`, `SCRIPTS.LST`, `MAP`
- Data editing: `DAT`, `PRO`, `MAP`, `MSG`, `GAM`, `CFG/INI`
- Reverse engineering: structures, symbols, Fallout 2 RE references, sfall refs

## Repository Shape

The published site is static HTML plus CSS. Documentation pages are authored in
Markdown and generated into `_site/`.

- `style.css` - shared page styling
- `img/` - images used by pages
- `highslide/` - bundled image viewer assets used by older pages
- `symbols/` - supporting symbol/reference pages
- `fallout2.sym` - symbol data
- `content/` - Markdown sources, data files, and templates
- `tools/FoDocs.Generator/` - .NET 10 static site generator

Pages should be reviewed from `_site/` after running the generator.

## Generating the Site

Markdown pages in `content/pages` are rendered into the output site and keep
the public `.html` URLs used by the hosted copy.

Requirements:

- .NET 10 SDK

Generate the site:

```powershell
dotnet run --project tools/FoDocs.Generator -- --clean
```

The output is written to `_site/`. Generated files and .NET build artifacts are
ignored by Git.

For a separate preview, pass `--output` with a new or empty directory under the
repository root. The generator adds an empty `.fodocs-output/` directory there
so subsequent `--clean` builds can recognize it. A populated custom directory
without this marker can receive an incremental build, but cleaning it is refused.

Validate the generated site:

```powershell
tools\Validate-Site.ps1
```

The validation script checks generated pages, unique IDs, local links and anchors, automatic
TOCs, full-width page flags, and leftover root-level generated HTML files.

Browse the [site index](https://fodev.net/files/fo2/) by topic, or see the
[Markdown sources](content/pages/) for the current page inventory.

Source work should happen under `content/pages`, and the generated `_site/`
directory is the best target for checking pages before publishing.

## Publishing

`publish.bat` builds, validates, and incrementally publishes the site using the
small PHP endpoint in `tools/publish/`. See [setup and dry-run instructions](tools/publish/README.md)
for VPS installation, authentication, and optional deletion of obsolete files.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for writing conventions, source/reference
expectations, and lightweight validation checks.

Good contributions include:

- clarifying ambiguous format fields
- adding verified engine behavior
- documenting cross-file dependencies
- adding small examples or validation notes
- fixing broken links, invalid markup, or stale tool references
- marking uncertain legacy notes as unverified instead of presenting them as fact

## Source and Verification Notes

When possible, prefer source-backed statements and cite the relevant project or
page. Common anchors include Fallout 2 Community Edition, sfall, original tools,
known community writeups, and direct binary/resource inspection.

If behavior differs between Fallout 1, Fallout 2, Fallout 2 Community Edition,
sfall, or a modding tool, document the distinction explicitly.
