---
title: sfall Perks.ini
output: perks.html
description: Configure Windows sfall perk and trait overrides, register extra perks, and test skill or game-variable requirements.
---

# sfall Perks.ini

Windows sfall 4.4.2 reads perk and trait definitions from a loose INI file selected by `[Misc] PerksFile` in [ddraw.ini](cfg.html). For this example, put the following setting in `ddraw.ini` and create `sfall\Perks.ini` under the game directory. [File selection and enable switches](https://github.com/sfall-team/sfall/blob/b8fe8cb4e309d3cf74fbed58a22cc581a00bd090/sfall/Modules/Perks.cpp#L1420-L1432)

```ini
[Misc]
PerksFile=sfall\Perks.ini
```

## Sections and IDs

| Section | What it controls |
|---|---|
| `[Perks]` | `Enable=1` activates numbered perk definitions. Sections `[0]` through `[118]` override built-in records. Omitted fields retain their engine values. Some built-in perks also have hardcoded effects. |
| `[119]` through `[255]` | Extra perk definitions. The loader scans the whole range and skips sections whose `Ranks` is missing or −1. Set a positive rank limit for a perk the player can select. |
| `[Traits]` | A separate `Enable=1` activates trait overrides. For example, `[t0]` addresses trait 0. `NoHardcode=1` disables its built-in behavior. `StatMod` and `SkillMod` take pipe-separated ID/amount pairs, such as `SkillMod=0|20|1|-5` for +20 Small Guns and −5 Big Guns. |
| `[PerksTweak]` | Named adjustments to specific engine effects, such as `MasterTraderBonus`. The distributed file lists the accepted keys and ranges. |

The distributed template sets both enable switches to 0. The loader defaults each missing switch to 1 once it opens the selected file, so set them explicitly when sharing a mod. [Distributed template](https://github.com/sfall-team/sfall/blob/b8fe8cb4e309d3cf74fbed58a22cc581a00bd090/artifacts/config_files/Perks.ini) · [Perk registration](https://github.com/sfall-team/sfall/blob/b8fe8cb4e309d3cf74fbed58a22cc581a00bd090/sfall/Modules/Perks.cpp#L897-L986)

## Eligibility and effects

`Level` gives the minimum player level. `STR`, `PER`, `END`, `CHR`, `INT`, `AGL` and `LCK` can add SPECIAL requirements. `Skill1` and `Skill2` select skills, with −1 meaning unused. Setting bit `0x04000000` in a selector makes the remaining bits a [game global variable index](gam.html). A positive `Skill1Mag` or `Skill2Mag` is an inclusive minimum. `Type=0` uses the first requirement, `1` accepts either, and `2` requires both. [Requirement fields and examples](https://github.com/sfall-team/sfall/blob/b8fe8cb4e309d3cf74fbed58a22cc581a00bd090/artifacts/config_files/Perks.ini)

`Name` and `Desc` supply the displayed text. `Image` selects a zero-based [Skilldex art entry](lst.html). `Stat` and `StatMag` define a stat adjustment. Extra perks can also apply `Stat1` and `Stat2` with their matching `Mag` keys, and `Skill3` through `Skill5` with their matching `Mod` keys. Put eligibility checks in the first two skill slots and skill rewards in the extra effect slots. [Extra perk fields](https://github.com/sfall-team/sfall/blob/b8fe8cb4e309d3cf74fbed58a22cc581a00bd090/sfall/Modules/Perks.cpp#L946-L998) · [Effect application](https://github.com/sfall-team/sfall/blob/b8fe8cb4e309d3cf74fbed58a22cc581a00bd090/sfall/Modules/Perks.cpp#L610-L632)

## An extra perk gated by a global

This example uses available perk ID 119 and tests the existing value of GVAR 4. It grants ten points of carry weight (stat 12) when selected. Use a free perk ID and the intended global index for your own mod.

```ini
[Perks]
Enable=1

[Traits]
Enable=0

[119]
Name=Trail Hauler
Desc=Your carrying capacity increases by 10.
Image=72
Ranks=1
Level=6
Type=0
Skill1=67108868
Skill1Mag=2
Stat1=12
Stat1Mag=10
```

The decimal selector `67108868` is `0x04000000 + 4`. At a perk selection, compare two level-6 characters who have yet to take Trail Hauler. With GVAR 4 equal to 1, the perk is absent. With the global equal to 2, the perk appears and can be selected once. If neither character sees it, first check the file path, `[Perks] Enable` and `[119] Ranks`. Once registered, eligibility depends on the saved character's level, rank and live GVAR value.
