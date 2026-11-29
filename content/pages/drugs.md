---
title: sfall Drugs.ini
output: drugs.html
description: Configure Fallout 2 sfall drug effect limits, withdrawal duration, addiction globals, and character-screen messages and art.
---

# sfall Drugs.ini

In Windows sfall, `[Misc] DrugsFile` in `ddraw.ini` points to a loose INI file relative to the game directory. For example, set `DrugsFile=sfall\Drugs.ini` and put the file in the game's `sfall` directory. An empty setting leaves this module's overrides inactive. The drug [item PRO](pro.html) supplies the stat changes, delayed stages, addiction chance, withdrawal effect and onset. This file controls the queue limit, withdrawal duration and character-screen entry. [sfall configuration template](https://github.com/sfall-team/sfall/blob/b8fe8cb4e309d3cf74fbed58a22cc581a00bd090/artifacts/config_files/Drugs.ini)

## Sections and fields

| Section / key | Meaning |
|---|---|
| `[main] Count` | Number of numbered sections to scan, starting at `[1]`, capped at 50. Default 0. A missing section or nonpositive PID is skipped. |
| `[main] JetWithdrawal` | Set to 1 to allow Jet addiction to expire. Default 0 retains its special behavior. |
| `PID` | Positive item prototype ID. Use the mod's assigned drug PID. |
| `NumEffects` | Positive limit on pending delayed drug-effect events for this critter and PID. At or above the limit, another dose grants no new effects. Zero allows unlimited stacking. Default −1 keeps the engine limit for a built-in drug and becomes zero for a custom drug. |
| `AddictTime` | Duration of withdrawal in game minutes. A positive value overrides the usual 10,080 minutes (seven days). Zero uses the default. Jet's expiry also depends on `JetWithdrawal`. |
| `GvarID` | For a custom drug, a positive index in the [game global list](gam.html) tracks addiction. Zero leaves the custom mapping unset. An out-of-range index cannot drive the character-screen entry. |
| `TextID` | Positive title ID in the active language's `game\editor.msg`. The description uses `TextID + 100`. |
| `FrmID` | Zero-based index into `art\skilldex\skilldex.lst` for the selected entry's picture. |

For the built-in drug table (Nuka-Cola, Buffout, Mentats, Psycho, RadAway, Beer, Booze, Jet and the Deck of Tragic Cards), sfall reads only `NumEffects` and `AddictTime` as per-PID overrides. The engine supplies the existing addiction mapping. For custom entries sharing an addiction GVAR, the screen shows it once, using the first eligible entry. Built-in addiction GVARs (21–26, 295 and 296) use the engine's presentation. [sfall lookup, queue limits and display](https://github.com/sfall-team/sfall/blob/b8fe8cb4e309d3cf74fbed58a22cc581a00bd090/sfall/Modules/Drugs.cpp#L61-L239)

## Example custom chem

Suppose a mod defines drug PID 900, allocates GVAR 750 in `data\vault13.gam`, and supplies messages 6000 and 6100 in `editor.msg`. These numbers are example assignments. Choose entries that belong to your mod.

```ini
[main]
Count=1

[1]
PID=900
NumEffects=2
AddictTime=1440
GvarID=750
TextID=6000
FrmID=53
```

If a dose queues both delayed stages from the PRO, those two pending events reach the limit. Once one expires, the queue check permits another dose. If the character becomes addicted and GVAR 750 is set, the character screen shows title 6000. Selecting it uses description 6100 and Skilldex picture 53. Withdrawal lasts one game day. To diagnose a missing card, check the live GVAR, the two [MSG entries](msg.html), and the [art-list index](lst.html). [sfall INI loader](https://github.com/sfall-team/sfall/blob/b8fe8cb4e309d3cf74fbed58a22cc581a00bd090/sfall/Modules/Drugs.cpp#L285-L365)
