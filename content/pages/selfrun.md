---
title: Self-running Demos (SDF and VCR)
output: selfrun.html
description: Fallout 2 selfrun descriptor offsets and variable-length records for recorded keyboard and mouse input.
---

# Self-running demos (SDF and VCR)

In the alexbatalov Fallout 2 CE implementation, the main menu enumerates `selfrun\*.sdf`. Each descriptor names a starting [map](map.html) and a recording in the same `selfrun` directory. Playback loads the map and feeds the recorded input to the game. The newer fallout2-ce/fallout2-ce revision `93feb5d` leaves the SelfRun menu action empty. Use a build with playback support when testing a demo. [Playback setup](https://github.com/alexbatalov/fallout2-ce/blob/832582349381b8ba9016d17b4cec7d1ccd812c69/src/main.cc#L465-L482) · [Newer menu handler](https://github.com/fallout2-ce/fallout2-ce/blob/93feb5df89835d3d2d579d119c63ab4a6d5ea7ff/src/main.cc#L221-L228)

## SDF descriptor

| File offset | Bytes | Field |
|---|---|---|
| `0x00` | 13 | Recording filename including extension, e.g. `DEMO.VCR`. |
| `0x0D` | 13 | Map filename including extension, e.g. `ARVILL2.MAP`. |
| `0x1A` | 4 | Big-endian signed stop-key code. The recorder uses Ctrl+R (18), stored as `00 00 00 12`. |

The descriptor occupies **30 bytes**. Read each filename as a fixed 13-byte field and interpret the name up to its first NUL. When writing, leave room for the terminator. The C structure occupies 32 bytes in memory because of alignment, but the writer emits the three fields consecutively. [Structure and constants](https://github.com/alexbatalov/fallout2-ce/blob/832582349381b8ba9016d17b4cec7d1ccd812c69/src/selfrun.h#L6-L24) · [Descriptor reader and writer](https://github.com/alexbatalov/fallout2-ce/blob/832582349381b8ba9016d17b4cec7d1ccd812c69/src/selfrun.cc#L196-L250)

## VCR event stream

The file starts with the initial-state record. Every record has a 12-byte header with three big-endian unsigned 32-bit words: type at offset 0, elapsed time in milliseconds at 4, and update counter at 8. Time and counter start at zero. The payload follows immediately, with all multibyte values big-endian.

| Type | Payload in disk order | Total record size |
|---|---|---|
| 1 — initial state | Signed 32-bit mouse X, mouse Y and keyboard layout | 24 bytes |
| 2 — keyboard | One signed 16-bit recorded key code | 14 bytes |
| 3 — mouse | Signed 32-bit horizontal delta, vertical delta and button state | 24 bytes |

For example, an initial state, a key event and a mouse event start at byte offsets **0, 24 and 38** and occupy 62 bytes in all. Advance by the type's record size, even when the next header is unaligned. The file carries no record count or end marker. For a validator, EOF at a record boundary is a complete stream. Flag a partial header, a truncated payload, or an unknown type at its byte offset. [Event definitions](https://github.com/alexbatalov/fallout2-ce/blob/832582349381b8ba9016d17b4cec7d1ccd812c69/src/vcr.h#L40-L73) · [VCR reader and writer](https://github.com/alexbatalov/fallout2-ce/blob/832582349381b8ba9016d17b4cec7d1ccd812c69/src/vcr.cc#L365-L439)
