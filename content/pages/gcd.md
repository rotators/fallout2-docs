---
title: GCD File Format
output: gcd.html
description: Fallout and Fallout 2 GCD starting character profile layout, CritterProtoData fields, tagged skills, traits, and related tools/source references.
---

# GCD File Format

**Tools:** [Premade-character generation with CGCD](tools.html#character-templates).

GCD files contain starting character profiles. They are used together with [.BIO (biography) files](bio.html) to create premade characters.

In addition to the theme characters `combat.gcd`, `stealth.gcd`, and `diplomat.gcd`, there are three other files: `demo.gcd`, `blank.gcd`, and `player.gcd`.

Some of the derived stats from the file are not used but rather calculated by the engine instead.

All numeric fields are big-endian signed 32-bit integers. Both games start with the same fields as their respective critter [PRO](pro.html) records. They share offsets through kill type at `0x16C`. Fallout 2 adds one word for natural damage type before the name. Select the layout for the target game when reading or writing a profile.

### Structure

The offsets below apply to both games. The derived-stat and skill formulas in the Values column describe Fallout 2.

| Offset | Meaning | Values |
|---|---|---|
| **Game flags** |  |  |
| 0x0 | Dude state flags. These are the status bits controlled by `dudeEnableState` and `dudeDisableState`. Known bits are 0x00000001 - sneaking, 0x00000008 - level-up available, and 0x00000010 - addicted. Poisoned and radiated are not stored here. | Bitfield |
| **Primary stats** |  |  |
| 0x4 | Strength (ST) | 0 to 10 |
| 0x8 | Perception (PE) | 0 to 10 |
| 0xC | Endurance (EN) | 0 to 10 |
| 0x10 | Charisma (CH) | 0 to 10 |
| 0x14 | Intelligence (IN) | 0 to 10 |
| 0x18 | Agility (AG) | 0 to 10 |
| 0x1C | Luck (LK) | 0 to 10 |
| **Secondary stats** |  |  |
| 0x20 | Hit Points | = 15 + 2 * EN + ST |
| 0x24 | Action Points | = 5 + AG / 2 |
| 0x28 | Armor Class | = AG |
| 0x2C | Unarmed Damage (this is not used by the game! Melee Damage stat is used instead.) | - |
| 0x30 | Melee Damage | = ST - 5 |
| 0x34 | Carry Weight | = 25 + 25 * ST |
| 0x38 | Sequence | = 2 * PE |
| 0x3C | Healing Rate | = EN / 3 - This value will always be at least 1. |
| 0x40 | Critical Chance | = LK |
| 0x44 | Better Criticals / critical hit modifier stat | Usually 0 |
| 0x48 | Damage Threshold - normal | 0 to 999 |
| 0x4C | Damage Threshold - laser | 0 to 999 |
| 0x50 | Damage Threshold - fire | 0 to 999 |
| 0x54 | Damage Threshold - plasma | 0 to 999 |
| 0x58 | Damage Threshold - electrical | 0 to 999 |
| 0x5C | Damage Threshold - EMP | 0 to 999 |
| 0x60 | Damage Threshold - explosive | 0 to 999 |
| 0x64 | Damage Resistance - normal | 0 to 100 |
| 0x68 | Damage Resistance - laser | 0 to 100 |
| 0x6C | Damage Resistance - fire | 0 to 100 |
| 0x70 | Damage Resistance - plasma | 0 to 100 |
| 0x74 | Damage Resistance - electrical | 0 to 100 |
| 0x78 | Damage Resistance - EMP | 0 to 100 |
| 0x7C | Damage Resistance - explosive | 0 to 100 |
| 0x80 | Radiation Resistance | = 2 * EN |
| 0x84 | Poison Resistance | = 5 * EN |
| 0x88 | Age | 16 to 99 |
| 0x8C | Gender | 1 - female, 0 - male |
| **Bonuses to primary stats** |  |  |
| 0x90 | Bonus to strength | 0 to 10 |
| 0x94 | Bonus to perception | 0 to 10 |
| 0x98 | Bonus to endurance | 0 to 10 |
| 0x9C | Bonus to charisma | 0 to 10 |
| 0xA0 | Bonus to intelligence | 0 to 10 |
| 0xA4 | Bonus to agility | 0 to 10 |
| 0xA8 | Bonus to luck | 0 to 10 |
| **Bonuses to secondary stats** |  |  |
| 0xAC | Bonus HP | 0 to 999 |
| 0xB0 | Bonus AP | 0 to 999 |
| 0xB4 | Bonus AC | 0 to 999 |
| 0xB8 | Bonus to unarmed damage (NOTE: this is not used by the game! Melee Damage stat is used instead.) | - |
| 0xBC | Bonus to melee damage | 0 to 999 |
| 0xC0 | Bonus to carry weight | 0 to 999 |
| 0xC4 | Bonus to sequence | 0 to 99 |
| 0xC8 | Bonus to healing rate | 0 to 99 |
| 0xCC | Bonus to critical chance | 0 to 100 |
| 0xD0 | Bonus to critical hit modifier | 0 to 100 |
| 0xD4 | Bonus to DT (normal) | 0 to 999 |
| 0xD8 | Bonus to DT (laser) | 0 to 999 |
| 0xDC | Bonus to DT (fire) | 0 to 999 |
| 0xE0 | Bonus to DT (plasma) | 0 to 999 |
| 0xE4 | Bonus to DT (electrical) | 0 to 999 |
| 0xE8 | Bonus to DT (EMP) | 0 to 999 |
| 0xEC | Bonus to DT (explosive) | 0 to 999 |
| 0xF0 | Bonus to DR (normal) | 0 to 100 |
| 0xF4 | Bonus to DR (laser) | 0 to 100 |
| 0xF8 | Bonus to DR (fire) | 0 to 100 |
| 0xFC | Bonus to DR (plasma) | 0 to 100 |
| 0x100 | Bonus to DR (electrical) | 0 to 100 |
| 0x104 | Bonus to DR (EMP) | 0 to 100 |
| 0x108 | Bonus to DR (explosive) | 0 to 100 |
| 0x10C | Bonus to radiation resistance | 0 to 100 |
| 0x110 | Bonus to poison resistance | 0 to 100 |
| 0x114 | Bonus to age | 0 to 35 |
| 0x118 | Bonus to gender | Positive values - female, negative or zero - male |
| **Skills Bonus** |  |  |
| 0x11C | Small Guns | 0 to 300-(5+4*AG) |
| 0x120 | Big Guns | 0 to 300-(2*AG) |
| 0x124 | Energy Weapons | 0 to 300-(2*AG) |
| 0x128 | Unarmed | 0 to 300-(30+2*(ST+AG)) |
| 0x12C | Melee Weapons | 0 to 300-(20+2*(ST+AG)) |
| 0x130 | Throwing | 0 to 300-(4*AG) |
| 0x134 | First Aid | 0 to 300-(2*(PE+IN)) |
| 0x138 | Doctor | 0 to 300-(5+PE+IN) |
| 0x13C | Sneak | 0 to 300-(5+3*AG) |
| 0x140 | Lockpick | 0 to 300-(10+PE+AG) |
| 0x144 | Steal | 0 to 300-(3*AG) |
| 0x148 | Traps | 0 to 300-(10+PE+AG) |
| 0x14C | Science | 0 to 300-(4*IN) |
| 0x150 | Repair | 0 to 300-(3*IN) |
| 0x154 | Speech | 0 to 300-(5*CH) |
| 0x158 | Barter | 0 to 300-(4*CH) |
| 0x15C | Gambling | 0 to 300-(5*LK) |
| 0x160 | Outdoorsman | 0 to 300-(2*(EN+IN)) |
| **Critter proto fields** |  |  |
| 0x164 | Body type. The engine resets this to 0 after loading the player character. | 0 = biped |
| 0x168 | Experience value from the critter proto block. The engine resets this to 0 after loading the player character. | Usually 0 |
| 0x16C | Kill type from the critter proto block. The engine resets this to 0 after loading the player character. | Usually 0 |

### Game-specific offsets after kill type

| Field | Fallout 1 offset | Fallout 2 offset | Encoding |
|---|---|---|---|
| Natural damage type | Absent | `0x170` | Critter's unarmed damage type, normally 0 for the player |
| Character name | `0x170–0x18F` | `0x174–0x193` | Fixed 32-byte field, with zero padding for shorter names |
| First tagged skill | `0x190` | `0x194` | Skill index 0–17, or −1 for an unused slot |
| Second tagged skill | `0x194` | `0x198` | Same encoding |
| Third tagged skill | `0x198` | `0x19C` | Same encoding |
| Fourth tagged skill | `0x19C` | `0x1A0` | Usually unused (`FF FF FF FF`) |
| First trait | `0x1A0` | `0x1A4` | Trait index 0–15, or −1 for none |
| Second trait | `0x1A4` | `0x1A8` | Same encoding |
| Remaining character points | `0x1A8` | `0x1AC` | Points available to spend on primary stats |
| End of record | `0x1AC` (428 bytes) | `0x1B0` (432 bytes) | First byte after the final word |

To check a reader against shipped data, open `premade\combat.gcd`. The Fallout 1 file is 428 bytes and has `Max Stone` at `0x170`. The Fallout 2 file is 432 bytes and has `Narg` at `0x174`.

## CGCD character.txt

CGCD reads a text definition and writes a binary character profile. Start from the complete upstream `character.txt` because the writer looks up every key in the table below. Use its lowercase key names, spaces around `=`, one value per assignment, and `//` for line comments. Use decimal integers and a single ASCII word for the name. The tokenizer takes only the first value token, and later assignments to a key replace earlier ones. [Input template](https://github.com/rotators/cgcd/blob/e5bcc69a40aaa555cc56a76dd61b44dad44ca4fe/character.txt) · [Tokenizer and assignment parser](https://github.com/rotators/cgcd/blob/e5bcc69a40aaa555cc56a76dd61b44dad44ca4fe/Program.cs#L32-L196)

| Required keys | Destination in the output |
|---|---|
| `st`, `pe`, `en`, `ch`, `in`, `ag`, `lk` | Seven primary stats, in order, starting at `0x04`. |
| `age`, `gender` | Base stats at `0x88` and `0x8C`. |
| `sk_0` through `sk_17` | Eighteen skill bonuses starting at `0x11C`. Supply all eighteen, including zero bonuses. |
| `name` | ASCII name starting at `0x174`. The writer pads shorter names to 32 bytes. Keep it within 32 bytes because longer names shift every following field. |
| `tag_1` through `tag_4` | Four skill indexes starting at `0x194`. An unused slot is encoded as −1. The writer accepts −1 for each slot. |
| `trait_1`, `trait_2` | Two trait indexes starting at `0x1A4`, with −1 for an unused slot. |
| `char_points` | Unspent primary-stat points at `0x1AC`. |
| `style` | Appearance-mod style at `0x1B4`, following a zero word at `0x1B0`. |

For example, replace these lines in a copy of the supplied template, leaving its other assignments in place. Run `cgcd.exe character.txt Scout.gcd` to select the input and output explicitly.

```text
name = Scout
sk_0 = 12
tag_1 = 6
trait_1 = -1
char_points = 2
style = 1
```

The result gives Small Guns a bonus of 12, tags First Aid in the first slot, and leaves the first trait unused. Numeric values are written as big-endian 32-bit words. The writer accepts values outside the template's suggested ranges, so check them against the target game's stat, skill and trait tables.

With a name of at most 32 ASCII bytes, this CGCD revision writes **440 bytes**: the 432-byte Fallout 2 layout followed by the zero and style words. A tool exporting a stock Fallout 2 record can take the first 432 bytes. For a native Fallout 1 layout, copy bytes before `0x170`, skip the four-byte natural damage type, then copy `0x174` through `0x1AF` inclusive. That produces 428 bytes with the name at `0x170`. Check the character's stat and skill choices against Fallout 1 rules as well. [CGCD writer](https://github.com/rotators/cgcd/blob/e5bcc69a40aaa555cc56a76dd61b44dad44ca4fe/Program.cs#L189-L252)

## Tools

- [CGCD](https://fodev.net/files/archive/fo2/cgcd.zip) - [source](https://github.com/rotators/cgcd)
- [Synalysis grammar collection](http://www.synalysis.net/formats.xml)

## Source code

- [Fallout 1 CE GCD reader and writer](https://github.com/alexbatalov/fallout1-ce/blob/f33143d0db9066d4c654464f66aba58871e4c81e/src/game/critter.cc#L909-L1032)
- [Fallout 2 CE GCD reader and writer](https://github.com/fallout2-ce/fallout2-ce/blob/93feb5df89835d3d2d579d119c63ab4a6d5ea7ff/src/critter.cc#L1035-L1155)
- [Fallout 2 Community Edition CritterProtoData structure](https://github.com/fallout2-ce/fallout2-ce/blob/main/src/proto_types.h)
- [Fallout 2 Community Edition skill indexes](https://github.com/fallout2-ce/fallout2-ce/blob/main/src/skill_defs.h)
- [Fallout 2 Community Edition trait indexes](https://github.com/fallout2-ce/fallout2-ce/blob/main/src/trait_defs.h)

## History

2020-01-17 - Ported from [https://falloutmods.fandom.com/wiki/GCD_File_Format](https://falloutmods.fandom.com/wiki/GCD_File_Format)
