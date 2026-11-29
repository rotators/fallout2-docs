---
title: Mapper Target Files
output: mapper_targets.html
description: Layout of the Fallout 2 mapper's target.dat bookkeeping header and per-prototype .tgt records, with 32-bit and 64-bit offsets.
---

# Mapper target files

The Fallout 2 mapper stores its next target ID in `target.dat` and target records for individual [prototypes](pro.html) in `.tgt` files. The mapper opens these as loose binary files under its development prototype directory. Its default base is `\fallout2\dev\proto\`. A parser for [DAT resource archives](dat.html) would look for an archive tree in a file that contains just three native fields.

## Resolving a target filename

Start with a prototype PID. Its type selects the object directory and its low index selects a filename from that type's [prototype list](lst.html). Replace the filename extension with `.tgt` under the mapper's development tree. For example, Fallout 2 item PID `0x00000007` selects the seventh entry in `proto\items\items.lst`, which is `00000013.pro`. The resulting paths are:

```text
\fallout2\dev\proto\target.dat
\fallout2\dev\proto\items\00000013.tgt
```

The header is shared across object types. The individual target filename follows the list entry even when its numeric basename differs from the PID. [Path construction and target I/O](https://github.com/fallout2-ce/fallout2-ce/blob/93feb5df89835d3d2d579d119c63ab4a6d5ea7ff/src/mapper/mp_targt.cc#L60-L188)

## target.dat

The inspected CE reader and writer copy native C structures directly. For the PC layouts below, integers are signed 32-bit little-endian values. Choose the layout for the producing binary. The 64-bit column assumes ordinary eight-byte pointer alignment.

| Field | 32-bit offset / width | 64-bit offset / width | Meaning on load |
|---|---|---|---|
| List tail | `0x00` / 4 | `0x00` / 8 | Saved pointer value. The mapper clears it. |
| Count | `0x04` / 4 | `0x08` / 4 | The mapper resets the in-memory count to zero. |
| Next target ID | `0x08` / 4 | `0x0C` / 4 | Retained as the next ID to allocate. |
| Header size | 12 bytes | 16 bytes | Entire file written by the header routine. |

For example, updating only the next ID in a 32-bit header requires changing four bytes at offset 8. The count does not specify the number of records in any one `.tgt` file. [Header declaration](https://github.com/fallout2-ce/fallout2-ce/blob/93feb5df89835d3d2d579d119c63ab4a6d5ea7ff/src/mapper/mp_targt.cc#L17-L32) · [Header load and reset](https://github.com/fallout2-ce/fallout2-ce/blob/93feb5df89835d3d2d579d119c63ab4a6d5ea7ff/src/mapper/mp_targt.cc#L100-L145)

## Per-prototype .tgt records

The first record starts at byte zero. Offsets in this table are relative to each record.

| Field | 32-bit offset / width | 64-bit offset / width |
|---|---|---|
| Prototype PID | `0x00` / 4 | `0x00` / 4 |
| Target ID (TID) | `0x04` / 4 | `0x04` / 4 |
| Eight opaque words | `0x08` / 32 | `0x08` / 32 |
| Next-record pointer value | `0x28` / 4 | `0x28` / 8 |
| Remaining 29 opaque words | `0x2C` / 116 | `0x30` / 116 |
| Trailing alignment padding | None | `0xA4` / 4 |
| Record size | `0xA0` (160 bytes) | `0xA8` (168 bytes) |

A nonzero next value means another full record follows **immediately**. A zero value ends the chain. For a two-target 32-bit fixture, put the records at offsets 0 and 160, with a nonzero link at 40 and a zero link at 200. The file ends at 320 bytes. The loader rebuilds the links in memory as it reads. An editor changing a TID can preserve the original link bytes, opaque words and padding. Check that every indicated record fits, and report any bytes left after the terminal record. [Record declaration](https://github.com/fallout2-ce/fallout2-ce/blob/93feb5df89835d3d2d579d119c63ab4a6d5ea7ff/src/mapper/mp_targt.h#L7-L49) · [Sequential loader](https://github.com/fallout2-ce/fallout2-ce/blob/93feb5df89835d3d2d579d119c63ab4a6d5ea7ff/src/mapper/mp_targt.cc#L190-L241)
