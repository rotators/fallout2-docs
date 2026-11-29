---
title: Fallout 2 Karma and Reputation Tables
output: karma.html
description: How Fallout 2 reads karmavar.txt and genrep.txt to display Karma entries, reputation titles, and Skilldex cards on the character screen.
---

# Fallout 2 Karma and Reputation Tables

The character screen uses `data\karmavar.txt` to list earned reputations such as Berserker. It uses `data\genrep.txt` to choose a title such as Defender for the player's overall Karma score. Scripts change the underlying [game global variables](gam.html). Editing either table changes how the character screen presents those values. Town reputations have their own [city-to-GVAR mapping](content_config.html).

## karmavar.txt

| Column | Meaning |
|---|---|
| 1. GVAR | Zero-based index in `data\vault13.gam`. Index 0 selects the overall Karma display. For other indexes, any nonzero value displays the entry. |
| 2. Picture | Zero-based entry in `art\skilldex\skilldex.lst` for the selected card's [FRM](frm.html). |
| 3. Name | Message ID in `text\<language>\game\editor.msg` for an ordinary entry's list label and card title. The special GVAR 0 row uses message 125 for its title. |
| 4. Description | Message ID in the same file for the selected card's description, including the GVAR 0 card. |

Two rows from Fallout 2 illustrate the difference.

```text
# gvar, picture, name, description
0, 48, 1000, 1100
3, 49, 1001, 1101
```

When GVAR 3 is nonzero, the English entry reads **Berserker** (message 1001). Selecting it shows `REPBRSRK.FRM` (picture 49) and message 1101. At zero the entry disappears. The first row supplies picture 48 and description 1100 for the overall Karma card. To change the rank printed beside its score, edit the thresholds and rank messages below.

## genrep.txt

Each row has two decimal fields. The first is the minimum signed Karma score for the rank. The second is the rank's name in `editor.msg`. CE sorts thresholds from highest to lowest, then uses the first one less than or equal to the current value of GVAR 0.

```text
# Minimum score, rank message ID (two adjacent Fallout 2 entries)
250, 3003
-249, 3004
```

With the shipped English messages, a score of **249** displays `Karma: 249 (Wanderer)`. At **250** the display becomes `Karma: 250 (Defender)`. The full table ends with threshold `-2147483648`, which covers the lowest signed 32-bit score. If the score falls below every configured threshold, the overall Karma row is omitted.

## Editing and validation

- Both loaders read lines with a 256-byte buffer. Use short rows of decimal integers separated by commas, spaces, or tabs. Blank lines, whole-line `#` comments, and rows missing a required field are skipped. Extra fields are ignored.
- Check each GVAR against the target game's global list, each picture against the [Skilldex art list](lst.html), and each name and description against the active language's [MSG file](msg.html). Keep message IDs consistent across translations.
- CE orders `karmavar.txt` entries by ascending GVAR and `genrep.txt` entries by descending threshold. Give each rank a distinct threshold so the title at the boundary is unambiguous.

The examples use the Fallout 2 data files and English messages. The pinned CE implementation shows how the character screen parses the tables and selects the displayed row. [Table readers and comparison functions](https://github.com/fallout2-ce/fallout2-ce/blob/93feb5df89835d3d2d579d119c63ab4a6d5ea7ff/src/character_editor.cc#L7248-L7436) · [Karma list and card rendering](https://github.com/fallout2-ce/fallout2-ce/blob/93feb5df89835d3d2d579d119c63ab4a6d5ea7ff/src/character_editor.cc#L5398-L5443)
