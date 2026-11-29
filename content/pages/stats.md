---
title: sfall Stats.ini
output: stats.html
description: Define Windows sfall derived-stat formulas, including SPECIAL shifts and multipliers, rounding, minimums, and bonus stats for maximum HP.
---

# sfall Stats.ini

Windows sfall 4.4.2 can calculate derived stats from a loose INI file. In [ddraw.ini](cfg.html), select the file with `[Misc] DerivedStats`. This example reads `sfall\Stats.ini` relative to the game directory. An empty setting or missing file leaves the engine's built-in calculation active. [File selection, defaults and parser](https://github.com/sfall-team/sfall/blob/b8fe8cb4e309d3cf74fbed58a22cc581a00bd090/sfall/Modules/Stats.cpp#L313-L364)

```ini
[Misc]
DerivedStats=sfall\Stats.ini
```

## Numbered stat sections

Use a decimal output stat ID as the section name. The distributed file includes maximum HP (7), maximum AP (8), armor class (9), melee damage (11), carry weight (12), sequence (13), healing rate (14), critical chance (15), radiation resistance (31) and poison resistance (32). The loader scans IDs 7–32 and skips damage thresholds and damage resistances at 17–30. Missing keys inherit sfall's initialized coefficients for that stat. When replacing a formula, set any inherited multiplier you want to remove to zero. [Distributed formulas](https://github.com/sfall-team/sfall/blob/b8fe8cb4e309d3cf74fbed58a22cc581a00bd090/artifacts/config_files/Stats.ini)

| Field | Meaning |
|---|---|
| `base` | Integer added after rounding the weighted sum. |
| `min` | Lower bound on the calculated base value, before separate bonuses to the output stat. |
| `shiftN` | Integer added to SPECIAL input `N` before multiplication. |
| `multiN` | Multiplier for input `N`. Decimal fractions are accepted. |

Suffixes `0` through `6` mean Strength, Perception, Endurance, Charisma, Intelligence, Agility and Luck, in order. Add up all seven `(SPECIAL[N] + shiftN) * multiN` terms, take the floor of the sum once, add `base`, then apply `min`. For example, a negative sum of −0.5 rounds down to −1. [Stat calculation](https://github.com/sfall-team/sfall/blob/b8fe8cb4e309d3cf74fbed58a22cc581a00bd090/sfall/Modules/Stats.cpp#L157-L186)

## Maximum AP and HP examples

The following `sfall\Stats.ini` uses the standard maximum AP and HP formulas. It makes the choice of inputs for maximum HP explicit.

```ini
[Main]
HPDependOnBonusStats=0

[8]
base=5
multi5=0.5

[7]
base=15
multi0=1
multi2=2
```

At Agility 7, the AP contribution is 3.5, so maximum AP before separate bonuses is `5 + floor(3.5) = 8`. Agility 8 raises it to 9. This calculation uses effective Agility.

For HP, take a character with base Strength 5 and base Endurance 6. With no bonuses, the base maximum HP is `15 + 5 + 2*6 = 32`. Apply a +2 Endurance bonus and recalculate. With `HPDependOnBonusStats=0`, maximum HP from this formula stays at 32. Set it to 1 and effective Endurance 8 gives `15 + 5 + 2*8 = 36`. The switch controls the SPECIAL inputs for maximum HP. Separate HP bonuses can still affect the displayed total. [Selection of base or effective SPECIAL](https://github.com/sfall-team/sfall/blob/b8fe8cb4e309d3cf74fbed58a22cc581a00bd090/sfall/Modules/Stats.cpp#L166-L185)

For SPECIAL contributions to individual skills and the cost of buying a skill rank, see [sfall Skills.ini](skills.html).
