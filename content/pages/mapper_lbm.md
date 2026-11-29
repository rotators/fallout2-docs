---
title: MAPPER2.LBM Artwork
output: mapper_lbm.html
description: Chunk layout, palette, pixel compression, and toolbar crop of the Fallout 1 and Fallout 2 mapper artwork.
---

# MAPPER2.LBM Artwork

Both games ship the mapper interface artwork at `data\MAPPER2.LBM`. Open it as an IFF packed bitmap. Bytes 0–3 spell `FORM`, bytes 4–7 give the big-endian form length (file size minus eight), and bytes 8–11 are `50 42 4D 20` (`PBM` followed by a space). Each decoded pixel is one palette index.

## Chunk map

Starting at byte 12, read a four-byte chunk ID, a big-endian unsigned 32-bit payload length, then the payload. If the length is odd, skip one pad byte before the next chunk. These are decimal **chunk-header offsets and payload lengths** from the shipped files.

| Chunk | Fallout 1 offset / length | Fallout 2 offset / length | Contents |
|---|---|---|---|
| `BMHD` | 12 / 20 | 12 / 20 | Width and height are the first two big-endian 16-bit fields. Both images are 640 × 480, depth 8, masking 0, compression 1. |
| `CMAP` | 40 / 768 | 40 / 768 | 256 RGB triples, one byte per component. |
| `DPPS` | 816 / 110 | 816 / 110 | Painting-program metadata. |
| `CRNG` | 934 / 8 each | 934 / 8 each | Sixteen color-range chunks. |
| `TINY` | 1190 / 1448 | 1190 / 1449 | Thumbnail. The Fallout 2 payload has a pad byte. |
| `BODY` | 2646 / 51889 | 2648 / 50675 | Compressed image bytes, followed by one IFF pad byte. |

An image reader can skip metadata chunks by length. An editor can preserve them and recalculate the `BODY` and `FORM` lengths when replacing the pixels.

## Decoding and display

Decode the `BODY` payload in row order, wrapping every 640 pixels. For control bytes 0–127, copy the next `control + 1` bytes. For 129–255, repeat the next byte `257 - control` times. Standard ByteRun1 treats 128 as a no-op. The inspected CE reader treats it as a 129-pixel repeat, so writers targeting the mapper should omit that control. Neither shipped image uses it. Both payloads expand to exactly 307,200 indices. Stop at the declared payload boundary to exclude the IFF pad.

For an artwork preview, look up each index in `CMAP`. To reproduce the CE toolbar colors, leave source index zero at zero. For other indices, shift each RGB component right by three, pack as RGB555 and use the game's [color table](pal.html) to find the system palette index. The mapper copies rows **380 through 479**, inclusive, into its 640 × 100 toolbar. Editing the top of the bitmap alone will leave this strip unchanged. [CE image decoder](https://github.com/fallout2-ce/fallout2-ce/blob/93feb5df89835d3d2d579d119c63ab4a6d5ea7ff/src/graph_lib.cc#L59-L202) · [Toolbar crop](https://github.com/fallout2-ce/fallout2-ce/blob/93feb5df89835d3d2d579d119c63ab4a6d5ea7ff/src/mapper/mapper.cc#L795-L848)
