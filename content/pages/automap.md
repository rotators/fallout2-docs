---
title: AUTOMAP.DB File Format
output: automap.html
description: Fallout 2 automap directory, elevation records, tile packing, and a local viewer for AUTOMAP.DB and save-slot AUTOMAP.SAV files.
toc: auto
---

# AUTOMAP.DB File Format

Fallout 2 keeps explored local map geometry in `MAPS\AUTOMAP.DB`. When saving a slot, the engine copies that database to `SAVEGAME\SLOT##\AUTOMAP.SAV`, normally with gzip compression. On load it restores the working DB. The automap flag word in `SAVE.DAT` is separate from these geometry records. [Savegame structure](savegame.html).

## Automap viewer

Open a local DB or its gzip-wrapped slot copy, then choose a map ID and elevation. The selectors list recorded entries. The sample has two maps and three entries. Click a cell or focus the image and use the arrow keys to inspect its position in the stored grid.

```raw-html
<section class="viewer-panel binary-viewer" id="automap-panel" aria-label="Automap viewer">
    <div class="binary-controls">
        <label>Database or slot copy <input type="file" accept=".db,.sav,.gz"></label>
        <label>Map ID <select name="map"></select></label>
        <label>Elevation <select name="elevation"></select></label>
        <button type="button">Load sample</button>
    </div>
    <p role="status"></p>
    <p class="entry-info" aria-live="polite"></p>
    <canvas width="200" height="200" tabindex="0" aria-label="Stored map grid. Use arrow keys to inspect a cell."></canvas>
    <p class="automap-legend"><span>Wall</span> · <span>Scenery</span> · <span>Reserved</span></p>
    <output aria-live="polite"></output>
</section>
<script src="viewers/inspector.js" defer></script>
<script src="viewers/automap.js" defer></script>
```

## Database header

The layout below describes version 1 at `fallout2-ce/fallout2-ce` revision `93feb5df`. Unwrap any outer gzip layer before interpreting the header. All four-byte integers in the DB are big-endian.

| DB offset | Size | Meaning |
|---|---|---|
| 0 | 1 byte | Version, `1`. |
| 1 | 4 bytes | Total database length in bytes, including the header. |
| 5 | 1,920 bytes | 160 map IDs × 3 elevations × 4 bytes per signed record offset. Map IDs and elevations are zero-based. |
| 1,925 onward | Variable | Elevation records. Find each one through its directory slot. |

Read the directory word at `5 + 4 * (3 * map_id + elevation)`. A negative offset disables recording for that slot. A zero offset means no record has been written. A positive offset is measured from the beginning of the unwrapped DB. Rewriting an entry can move later records, so use the directory from the same file. [CE directory and record handling](https://github.com/fallout2-ce/fallout2-ce/blob/93feb5df89835d3d2d579d119c63ab4a6d5ea7ff/src/automap.cc) and [header definition](https://github.com/fallout2-ce/fallout2-ce/blob/93feb5df89835d3d2d579d119c63ab4a6d5ea7ff/src/automap.h).

## Elevation record

| Relative offset | Size | Meaning |
|---|---|---|
| 0 | 4 bytes | Stored payload length, excluding this five-byte record header. |
| 4 | 1 byte | Storage flag: `0` for a raw plane, `1` for graph-library LZSS. |
| 5 | Stored length | Payload that supplies 10,000 decoded bytes. |

For example, the viewer sample's first directory word is `00 00 07 85`. Map 0, elevation 0 therefore starts at byte 1,925. Its record begins `00 00 27 10 00`: 10,000 bytes, raw. The first payload byte at 1,930 is `18` hex. Its four two-bit cells, most significant first, are `00 01 10 00`: empty, wall, scenery, empty.

For flag 1, decode each control byte from least significant bit to most significant. A set bit introduces a literal byte. A clear bit introduces two bytes `a, b`: the ring offset is `a | ((b & 0xF0) << 4)` and the match length is `3 + (b & 0x0F)`. The ring is 4,096 bytes; the initial write position is 4,078 and preceding positions hold ASCII spaces. Write each emitted byte back into the ring, including during overlapping matches. Stop at 10,000 output bytes. This entry-level encoding applies independently of the outer slot gzip. [CE entry reader](https://github.com/fallout2-ce/fallout2-ce/blob/93feb5df89835d3d2d579d119c63ab4a6d5ea7ff/src/automap.cc#L995-L1055) and [graph decompressor](https://github.com/fallout2-ce/fallout2-ce/blob/93feb5df89835d3d2d579d119c63ab4a6d5ea7ff/src/graph_lib.cc#L504-L577).

## Reading the map grid

Each row contains 50 bytes for 200 stored cells. There are 200 rows. For stored coordinates `(x, y)`, read byte `50 * y + floor(x / 4)`, shift right by `6 - 2 * (x % 4)`, then mask with `3`. Value 0 is empty, 1 marks a wall, and 2 marks scenery. The viewer highlights reserved value 3 separately. The stock encoder records seen objects, omits the automap-blocking scenery prototype, and derives the packed horizontal position from `200 - (tile % 200)`. The viewer reports stored columns so its coordinates can be checked directly against the bytes. [CE tile packing](https://github.com/fallout2-ce/fallout2-ce/blob/93feb5df89835d3d2d579d119c63ab4a6d5ea7ff/src/automap.cc#L1130-L1164).

The viewer accepts inputs and expanded databases up to 8 MiB. It checks version, file length, record bounds and storage flags. A newly initialized database can contain a complete directory and no recorded elevations.
