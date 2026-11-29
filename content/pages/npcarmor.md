---
title: NPC Armor Appearance (npcarmor.ini)
output: npcarmor.html
description: Configure companion armor art, fallback FIDs, and allowed weapon animations for sfall's NPC Armor Appearance script.
---

# NPC Armor Appearance (npcarmor.ini)

The NPC Armor Appearance mod uses `npcarmor.ini` to choose a companion's [critter art](lst.html) when their worn armor changes. Install `gl_npcarmor.int` under `data\scripts` and the INI in the Fallout 2 game directory. The inspected script reads the file on game load under sfall 4 or later. The chosen art must also exist in the game's resources. [Installation instructions](https://github.com/sfall-team/sfall/blob/b8fe8cb4e309d3cf74fbed58a22cc581a00bd090/artifacts/mods/readme.txt) · [Script initialization](https://github.com/sfall-team/sfall/blob/b8fe8cb4e309d3cf74fbed58a22cc581a00bd090/artifacts/mods/gl_npcarmor.ssl#L165-L211)

| Section | Fields and meaning |
|---|---|
| `[ArmorTypes]` | Each key names an armor group. Its value is a comma-separated list of decimal armor item PIDs. Use the same group name in the sections below. |
| `[Default]` | Optional shared critter art FID for each armor group. |
| `[1]`, `[2]`, … | Each companion has a critter `PID`, a `Default` FID for their ordinary appearance, optional per-group armor FIDs, and a `WeaponAnims` list. Number sections consecutively. Scanning stops at the first section with no usable PID. |

## From equipped item to companion art

This excerpt uses Sulik's assignments from the distributed example.

```ini
[ArmorTypes]
Metal=2,240,380
Robe=113,524

[Default]
Robe=16777218

[1]
PID=16777313
Default=16777280
Metal=16777323
WeaponAnims=1,3,4,6,14
```

Equipping **item PID 2** selects the `Metal` group. Sulik's **critter PID 16777313** selects section `[1]`. Its `Metal` value selects **art FID 16777323**. Equipping robe PID 113 instead uses the shared robe FID 16777218 because Sulik has no `Robe` key. If neither level provides a usable mapping, the script falls back to the companion's `Default`. Removing armor also uses that companion default. When a selected FID has no matching art, the wield handler leaves the art unchanged. [Distributed INI](https://github.com/sfall-team/sfall/blob/b8fe8cb4e309d3cf74fbed58a22cc581a00bd090/artifacts/config_files/npcarmor.ini#L15-L40) · [Selection and art lookup](https://github.com/sfall-team/sfall/blob/b8fe8cb4e309d3cf74fbed58a22cc581a00bd090/artifacts/mods/gl_npcarmor.ssl#L36-L129)

## Weapon animation codes

`WeaponAnims` contains decimal animation codes from the [weapon PRO](pro.html#weapon-payload). For a listed companion, a nonzero weapon animation must appear in the list to pass the script's check. Animation 0 follows the engine's normal handling. In the example, Sulik allows code 4 (spear), while code 5 (pistol) is absent. Codes 11–15 refer to additional sfall weapon animations. When adapting this file, verify the [prototype PID](pro.html), the critter FID and its installed animations separately. [Weapon check](https://github.com/sfall-team/sfall/blob/b8fe8cb4e309d3cf74fbed58a22cc581a00bd090/artifacts/mods/gl_npcarmor.ssl#L57-L79)
