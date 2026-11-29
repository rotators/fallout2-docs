---
title: sfall Skills.ini
output: skills.html
description: Configure Fallout 2 skill formulas, point costs, tag bonuses, and skill images in Windows sfall, with a worked Small Guns example.
---

# sfall Skills.ini

Windows sfall can read a loose INI file that defines how SPECIAL stats contribute to skills and how much each skill increase costs. Select the file under `[Misc]` in the game's [ddraw.ini](cfg.html). For the example below, place the file at `sfall\Skills.ini` relative to the game directory. An empty setting or a missing file leaves the overrides inactive. [sfall INI loader](https://github.com/sfall-team/sfall/blob/b8fe8cb4e309d3cf74fbed58a22cc581a00bd090/sfall/Modules/Skills.cpp#L335-L349)

```ini
[Misc]
SkillsFile=sfall\Skills.ini
```

## Fields in the skills section

For derived character values such as maximum AP or carry weight, see [Stats.ini](stats.html). To make a skill a prerequisite or reward for a perk, see [Perks.ini](perks.html).

Put the following keys under `[Skills]` in the selected file. Replace `N` with the zero-based Fallout skill ID, from 0 (Small Guns) through 17 (Outdoorsman). Each skill can be configured independently. [sfall configuration template](https://github.com/sfall-team/sfall/blob/b8fe8cb4e309d3cf74fbed58a22cc581a00bd090/artifacts/config_files/Skills.ini)

| Key | Meaning |
|---|---|
| `SkillN` | SPECIAL weights, separated by a pipe. Each term starts with a lowercase stat letter (`s p e c i a l` in SPECIAL order) followed by a number, which may be fractional. A supplied formula starts all weights at zero. If a stat repeats, the last weight wins. Omitting the key keeps the skill's standard stat contributions. |
| `SkillBaseN` | Integer base percentage added to the weighted stats. Defaults to the skill's base. |
| `SkillMultiN` | Percentage points per purchased rank before tag adjustments. The loader clamps the multiplier to 1–10. |
| `SkillCostN` | Pipe-separated integer thresholds. The price starts at one unspent skill point and rises by one at each threshold. |
| `SkillImageN` | Skill illustration index in the [Skilldex art list](lst.html). |
| `BasedOnPoints` | With 0 (default), the current skill level selects the price for the next rank. With 1, the number of additional ranks already invested selects it. Applies to all skills. |
| `TagSkillBonus` | Initial tagged-skill bonus, 0–100. Default 20. |
| `TagSkillMode` | Default 0. Set 1 to give the fourth skill from the Tag! perk the initial bonus, 2 to disable doubled gains on tagged skills, or 3 for both changes. |

## Small Guns from formula to purchase

Use this `sfall\Skills.ini` with an untagged Small Guns skill and no other bonuses or penalties.

```ini
[Skills]
Skill0=s1|i2|l1.5
SkillBase0=5
SkillMulti0=2
SkillCost0=30|50
BasedOnPoints=0
```

At Strength 6, Intelligence 6 and Luck 5, the weighted stats contribute `6 + 12 + 7.5 = 25.5`. Add the base of 5 and zero purchased ranks. The calculation truncates 30.5 to **30% Small Guns**. The formula replaces the usual Agility contribution. [Skill calculation](https://github.com/sfall-team/sfall/blob/b8fe8cb4e309d3cf74fbed58a22cc581a00bd090/sfall/Modules/Skills.cpp#L160-L208)

The cost list charges one point below 30, two from 30 through 49, and three from 50 onward within the supported table. At 30%, the next purchase costs **two** unspent points and raises Small Guns to **32%**. With `BasedOnPoints=1` the same character has zero purchased ranks, so the next purchase costs **one** unspent point and still raises Small Guns to **32%**. [Purchase lookup](https://github.com/sfall-team/sfall/blob/b8fe8cb4e309d3cf74fbed58a22cc581a00bd090/sfall/Modules/Skills.cpp#L210-L236) · [Threshold parser](https://github.com/sfall-team/sfall/blob/b8fe8cb4e309d3cf74fbed58a22cc581a00bd090/sfall/Modules/Skills.cpp#L370-L420)

If you omit `SkillCostN`, the default table charges one point at indices 0–100, two at 101–125, three at 126–150, four at 151–175, five at 176–200, and six at 201–511. To reproduce that table explicitly, write `101|126|151|176|201`. Each threshold is the first index at the higher price.
