---
title: CE Content Configuration
output: content_config.html
description: Modern Fallout 2 CE game.cfg content settings, patch precedence, migration, shipped defaults, and compatibility boundaries.
toc: auto
---

# CE Content Configuration

The modern [fallout2-ce/fallout2-ce](https://github.com/fallout2-ce/fallout2-ce) fork separates game-content choices from user/runtime settings. Its `config\game.cfg` describes starting conditions, UI assets, movies, combat adjustments, and other content. `config\game#patch.cfg` overlays selected keys without requiring a copy of the entire base file.

This reference targets revision `fe35a604df04043fa97ce957c7499f290e9b8f95`, inspected on 2026-09-18. The catalog covers all keys in the distributed `files/ce.dat/config/game.cfg` at that revision. It is not a claim that all original Fallout, older CE, or sfall builds support these files, nor an exhaustive inventory of undocumented reader-only settings. Shipped defaults below come from that asset; reader fallback values are a separate mechanism. No in-game test was performed.

## Which Configuration?

| File | Role |
|---|---|
| `fallout2.cfg` | Runtime/user configuration, including resource roots, display, sound volume, and preferences. |
| `config\game.cfg` | Resource-loaded game-content defaults; distributed inside `ce.dat`. |
| `config\game#patch.cfg` | Resource-loaded overlay of individual content keys. Can also be written by legacy migration. |
| `ddraw.ini` | Legacy sfall settings and compatibility input; not an alias for game.cfg. Only selected fields migrate. |
| `f2_res.ini` | Legacy high-resolution settings; selected fields migrate to runtime or content configuration. |

See [CFG/INI](cfg.html) for the broader file families. Older parser descriptions there should not be assumed to describe this pinned fork's conversions and comment syntax.

## Loading and Precedence

`contentConfigInit` runs after resource database initialization and is guarded against reinitializing an already-initialized configuration. It performs these operations in order:

1. Attempt sfall migration to the loose patch path.
2. Attempt high-resolution-patch content migration to that path.
3. Initialize the content dictionary.
4. Read `config\game.cfg` through the resource filesystem.
5. Read `config\game#patch.cfg` into the same dictionary, also through the resource filesystem.

Later key assignments replace earlier values; keys omitted from the patch keep their base values. Lists are strings at this layer: assigning `premade_paths`, for example, replaces the entire list rather than appending entries. An explicitly empty value is still a present key and can replace a nonempty base value.

[DAT/loose-file precedence](dat.html) first selects the resource for each path. This explicit two-file merge does not imply automatic key-by-key merging of every same-named `game.cfg` in every archive. Prefer a small patch to copying a complete shipped base file, which can hide future defaults.

With the usual `master_patches=DATA`, the loose patch is `DATA\config\game#patch.cfg`. The `#` is literal in the filename. It is unrelated to comment handling inside the file. Migration writes under the configured existing master-patches directory, not automatically beside the executable.

The content initializer ignores the return values of the two config reads: a missing file does not directly abort initialization here. Missing keys then depend on individual consumer defaults and error handling; absence of the base file is not guaranteed equivalent to the shipped configuration. Restart after edits. There is no live-reload interface in this initializer, and some consumers cache values at startup.

## Syntax and Conversions

```ini
[movies]
endgame_credits_file=modcredits.txt

[worldmap]
travel_delay=66
```

Use section headers and `key=value` assignments. Keys and values are trimmed; section/key lookup is case-insensitive. Start each file with an explicit section, not bare assignments. Values are not typed until a consumer requests them, so an unknown key does not necessarily produce an error.

The current parser strips text starting at the first semicolon. Only if no semicolon exists does it search for `#`. This is not a quote-aware parser or a simple earliest-of-two-markers rule. Avoid either character inside values. Quotes do not provide general escaping, and a value such as `path="name"` should not be assumed to have its quotes removed. A section is recognized when the first non-whitespace character is `[`, allowing ordinary bracket text elsewhere in values.

The line buffer is 2048 bytes. Keep each physical line within 2047 bytes including its newline, with no continuation syntax. Long list settings can exceed the limit even when their individual elements are short.

The ordinary integer getter uses `strtol` with base 0: decimal, `0x` hexadecimal, and leading-zero octal forms are recognized. It deliberately does not reject conversion errors or unconsumed suffixes. A malformed present value can become zero instead of selecting a fallback. Use `824`, not `0824`, for a decimal HHMM value unless the specific consumer explicitly uses decimal parsing. List readers can have different rules.

Boolean getters convert through the integer getter and test nonzero. Use `0` and `1`, not `false` and `true`; the latter strings do not mean what a JSON-style parser would infer. Missing, empty, zero, and disabled are not universally interchangeable. For example, movie filename overrides ignore empty strings, while an empty `endgame_credits_file` intentionally skips credits.

## Starting Conditions

| `[start]` key | Shipped value | Meaning |
|---|---|---|
| `year` | 2241 | Starting calendar year. |
| `month` | 6 | Zero-based month; 0 is January. |
| `day` | 24 | Zero-based day; 0 is the first day of the month. |
| `time` | 824 | Starting 24-hour HHMM time, 08:24. |
| `map` | empty | Custom starting map filename; empty leaves the normal start. |
| `worldmap_x`, `worldmap_y` | -1, -1 | Starting party marker position; -1 uses the starting map's area. |
| `worldmap_view_x`, `worldmap_view_y` | -1, -1 | Initial world-map viewport; -1 retains the default upper-left view. |
| `model_male`, `model_female` | `hmwarr`, `hfprim` | Starting player art models. |
| `model_male_default`, `model_female_default` | `hmjmps`, `hfjmps` | Default player art models. |
| `pipboy` | 0 | 1 makes it available at game start; 2 only bypasses the vault-suit movie check. |

The distributed calendar values denote July 25, 2241, not June 24. These are content choices, not a mechanism for rewriting the date, position, or player state already stored in a save. Model names require compatible critter art/list entries; see [LST](lst.html).

## Maps, Karma, and Items

| Section/key | Shipped value | Meaning |
|---|---|---|
| `[maps] disable_special_map_ids` | 0 | 1 applies transition tile/elevation/rotation overrides even to Fallout 2 map ids 19 and 37. |
| `[karma] frms` | empty | Comma-separated character-screen karma art numbers. |
| `[karma] points` | empty | Threshold list; should contain one fewer entry than `frms`. |
| `[items] stimpak` | 40 | Healing-item PID. |
| `[items] super_stimpak` | 144 | Super stimpak PID. |
| `[items] healing_powder` | 273 | Healing powder PID. |

These identifiers reference existing resources. Assigning a PID does not create a prototype, and changing healing-item identities does not automatically rewrite scripts or inventory objects. Keep threshold/art lists paired; the shipped example is `frms=47,48,49` with `points=-100,100`.

## Dialogue and Menu

| Section/key | Shipped value | Meaning |
|---|---|---|
| `[dialog] no_exit_hotkey` | 1 | Prevent the `0` key from escaping dialogue at any time. |
| `[dialog] gender_words` | 0 | Enable `<MaleText^FemaleText>` alternatives in dialogue MSG text. |
| `[dialog] start_gdialog_fix` | 0 | 1 honors talking-head mood passed to `start_gdialog`, except -1. The outside-`talk_p_proc` crash fix remains enabled independently. |
| `[misc] window_title` | empty | OS title in windowed mode; empty falls back to the version title. |
| `[main_menu] version_string` | empty | Custom version text; documented to support up to two `%d` version placeholders. Do not supply arbitrary printf directives. |
| `[main_menu] font_color` | 0 | Version/copyright color and flags; 0 retains normal behavior. |
| `[main_menu] big_font_color` | 0 | Menu-button text color override. |
| `[main_menu] offset_x`, `offset_y` | 0, 0 | Menu-button offsets. |
| `[main_menu] scale_buttons_and_text` | 0 | Enable scaling of high-resolution button panel, buttons, and labels. |
| `[main_menu] main_menu_panel_offset_x`, `main_menu_panel_offset_y` | 16, 15 | High-resolution panel offsets. |
| `[main_menu] credits_offset_x`, `credits_offset_y` | 0, 0 | Copyright-line offsets, not scrolling credits positions. |

The distributed `font_color` comment defines the low byte as the color (normal color 0x3C) and flags in the first byte: 1 for version-only, 2 underline, 4 monospace. These are packed runtime settings, not CSS RGB colors. See [Credits](credits.html) for the separate scrolling renderer; menu offsets do not style that file.

## Sound and Movies

| `[sound]` key | Shipped stem |
|---|---|
| `main_menu_music` | `07desert` |
| `worldmap_music` | `23world` |
| `worldmap_car_music` | `20car` |
| `endgame_movie_music0` | `akiss` |
| `endgame_movie_music1` | `10labone` |
| `map_loading_sound` | `wind2` |

These select music/ambience assets; they are not volume controls or [sound-effect cache](sound_effects.html) entries. Volume and sound enablement remain runtime preferences.

`[movies] movie1` through `movie32` override filenames under `art\cuts`. Key numbering is one-based, while script movie ids are zero-based: `movie1` is id 0. Empty overrides are ignored by `gameMovieInit`'s override loop, not treated as an explicit deletion of the default. For a renamed intro, see [how CE locates the movie, French subtitles, and palette](sve.html#fallout-lookup).

| Keys | Shipped values, in order |
|---|---|
| `movie1` through `movie6` | `iplogo.mve`, `intro.mve`, `elder.mve`, `vsuit.mve`, `afailed.mve`, `adestroy.mve` |
| `movie7` through `movie12` | `car.mve`, `cartucci.mve`, `timeout.mve`, `tanker.mve`, `enclave.mve`, `derrick.mve` |
| `movie13` through `movie17` | `artimer1.mve`, `artimer2.mve`, `artimer3.mve`, `artimer4.mve`, `credits.mve` |
| `movie18` through `movie32` | empty |

| Other `[movies]` key | Shipped value | Meaning |
|---|---|---|
| `endgame_play_after_slideshow` | 1 | Automatically run the final sequence after slides. Does not disable explicit `endgame_movie` calls. |
| `endgame_movie_male`, `endgame_movie_female` | -1, -1 | Optional zero-based pre-credits movie ids; -1 selects none. |
| `endgame_credits_file` | `credits.txt` | Language-relative credits file; empty skips credits. |
| `artimer1`, `artimer2`, `artimer3`, `artimer4` | 90, 180, 270, 360 | Days after game start at which the dream sequences become available. |

See [MVE](mve.html), [SVE](sve.html), and [Ending Configuration](endings.html) for resource dependencies. A movie override changes a filename, not the script id used to request it. Credits text paths resolve below `text\<language>\`, unlike movie paths.

## Stats and Combat

`[stats] xp_table` is empty by default. A comma-separated list supplies cumulative XP thresholds starting at level 2, not per-level XP costs. For `50,100,200`, the highest configured level is 4. The reader limits accepted entries to its compiled maximum; invalid tokens can be skipped, shifting later thresholds. If none are accepted, the ordinary level limit remains. Supply strictly sensible increasing thresholds and test the resulting level cap rather than assuming malformed data will be rejected as a whole.

| `[combat]` key | Shipped value | Meaning |
|---|---|---|
| `inventory_ap_cost` | 4 | AP cost of entering inventory in combat. |
| `quick_pockets_ap_cost_reduction` | 2 | Reduction per Quick Pockets rank. |
| `damage_formula` | 0 | 0 default; 1 Glovz; 2 Glovz with damage-multiplier tweak; 5 Haenlomal's ammo formula. Other values are not documented choices here. |
| `bonus_hth_damage_fix` | 1 | Apply bonus hand-to-hand damage correction. |
| `remove_critical_time_limits` | 0 | Remove early-game restrictions on critical hits/misses. |
| `science_on_critters` | 0 | 1 enables Science/Repair on the player; 2 on all critters, extending normal restrictions. |
| `check_weapon_ammo_cost` | 1 | Pre-attack checks respect ammo cost and `HOOK_AMMOCOST` type 1; 0 retains one-loaded-round behavior. |
| `burst_enabled` | 0 | Enable modified burst distribution. |
| `burst_center_mult`, `burst_center_div` | 1, 3 | Center-group share of burst bullets. |
| `burst_target_mult`, `burst_target_div` | 1, 2 | Primary-target share of center-group bullets. |

The shipped comments specify that burst multipliers are capped at their divisors. Use positive divisors; this reference does not promise safe handling of every invalid arithmetic input. Changing damage formula is a mod-balance choice, not a general compatibility fix.

## Explosions and Skilldex

| Section/key | Shipped value | Meaning |
|---|---|---|
| `[explosions] emit_light` | 0 | Enable projectile/explosion light. |
| `[explosions] dynamite_min`, `dynamite_max` | 30, 50 | Dynamite damage range. |
| `[explosions] plastic_explosive_min`, `plastic_explosive_max` | 40, 80 | Plastic explosive damage range. |
| `[skilldex] lockpick`, `steal`, `traps` | 293 each | Skill cursor FRM numbers. |
| `[skilldex] first_aid`, `doctor`, `science`, `repair` | 293 each | Skill cursor FRM numbers. |

For explosion ranges, the distributed contract caps maximum at 9999 and minimum at maximum. Do not confuse these gameplay ranges with PRO weapon minimum/maximum damage. Cursor values require existing art and are not skill ids.

## World Map, Characters, and Text

| Section/key | Shipped value | Meaning |
|---|---|---|
| `[worldmap] town_map_hotkeys_fix` | 1 | Prevent number-key entry into unvisited town-map areas. |
| `[worldmap] travel_delay` | 0 | 0 updates each rendered frame; 1..150 is a delay in milliseconds. Reader clamps to 0..150. |
| `[worldmap] trail_markers` | 0 | 1 shows travel markers; 2 only while sneaking. |
| `[worldmap] terrain_info` | 0 | Show terrain information over the stopped party marker. |
| `[worldmap] disable_horrigan` | 0 | Skip the Horrigan encounter. |
| `[worldmap] city_reputation_list` | empty | Comma-separated `city_id:global_id` pairs, such as `0:5001,2:5003`. For overall Karma and earned reputations, see the [Karma text tables](karma.html). |
| `[characters] premade_paths` | empty | Comma-separated stems in `premade\`, without extensions; distributed limit is 11 characters each. |
| `[characters] premade_fids` | empty | Portrait FRM numbers in corresponding order. |
| `[text] extra_msg_file_list` | empty | Comma-separated game MSG stems; optional `filename:number` assigns explicit ids for `message_str_game`. |

Premade paths connect to [GCD](gcd.html) character data and [BIO](bio.html) text, not just portraits. Keep paired lists aligned. Reputation references use city and global ids, not MAP ids; see [world-map configuration](worldmap_config.html) and [GAM](gam.html). Extra message names resolve through the game-message subsystem; see [MSG](msg.html), and avoid collisions with other assigned ids.

## Legacy Migration

Migration is a selective conversion, not permanent bidirectional synchronization. The passed destination is `config\game#patch.cfg`, despite several older source comments still calling it game.cfg.

### sfall

Migration needs an initialized nonempty sfall configuration and an existing master-patches directory. It is skipped if the destination loose patch already exists, even if that file is empty or contains only unrelated keys. Otherwise, eligible nonempty settings are copied to a new patch. Many entries are skipped when their string exactly matches the migration table's default; string comparison is not numeric equivalence. A file is written only if something migrates.

Selected mappings include:

| Legacy source | Content destination |
|---|---|
| `[Misc] StartingMap`, `StartXPos/StartYPos`, `ViewXPos/ViewYPos` | `[start] map`, marker and viewport coordinates |
| `[Misc] MaleStartModel/FemaleStartModel`, `MaleDefaultModel/FemaleDefaultModel` | `[start]` model keys |
| `[Misc] StartYear/StartMonth/StartDay/StartTime` | `[start] year/month/day/time`; nonnegative, non-default values only, parsed in decimal during migration |
| `[Misc] PipBoyAvailableAtGameStart`, `DisableSpecialMapIDs` | `[start] pipboy`, `[maps] disable_special_map_ids` |
| `[Misc] KarmaFRMs/KarmaPoints`, `DialogueFix`, `DialogGenderWords`, `StartGDialogFix` | Karma lists and dialogue keys |
| `[Misc] VersionString`, `MainMenu*` color/offset entries | Corresponding `[main_menu]` fields |
| `[Sound] MainMenuMusic`, `WorldMapMusic`, `WorldMapCarMusic`, `EndGameMovieMusic0/1`, `MapLoadingSound` | Corresponding `[sound]` stems |
| `[Misc] Movie1..Movie32`, `MovieTimer_artimer1..4` | `[movies]` filenames and timing keys |
| `[Misc] DamageFormula`, `BonusHtHDamageFix`, `RemoveCriticalTimelimits`, `ScienceOnCritters`, `CheckWeaponAmmoCost` | Corresponding `[combat]` keys |
| `[Misc] InventoryApCost`, `QuickPocketsApCostReduction`, `ComputeSprayMod`, `ComputeSpray_*` ratios | Inventory and burst keys |
| `[Misc] ExplosionsEmitLight`, `Dynamite_DmgMin/Max`, `PlasticExplosive_DmgMin/Max` | `[explosions]` keys |
| `[Misc] Lockpick/Steal/Traps/FirstAid/Doctor/Science/Repair` | `[skilldex]` cursors |
| `[Misc] TownMapHotkeysFix`, `DisableHorrigan`, `CityRepsList` | Corresponding `[worldmap]` keys |
| `[Interface] WorldMapTravelMarkers`, `WorldMapTerrainInfo` | `[worldmap] trail_markers`, `terrain_info` |
| `[Misc] PremadePaths/PremadeFIDs`, `ExtraGameMsgFileList`, `XPTable` | Character lists, extra MSG list, XP table |

When `WorldMapFPSPatch` is enabled, `WorldMapDelay2` supplies travel delay (default 66), clamped to 1..150. `Fallout1Behavior=1` seeds automatic post-slide playback to 0 and male/female pre-credit movie ids to 10/11 if not already supplied to the migration result. It does not, by this conversion alone, enable every Fallout 1 behavior.

After migration, editing the old sfall value is not a reliable way to change its migrated counterpart. Inspect the generated patch. Removing that patch can trigger migration again; back it up rather than deleting it blindly. A migrated patch can override a mod's newly supplied base configuration.

### High-Resolution Patch

Content migration reads `f2_res.ini` beside the selected runtime configuration, opens the existing loose content patch, and fills missing target keys. Unlike sfall migration, it does not stop merely because the patch file exists. It runs after the sfall migration attempt and preserves already-present targets.

Under legacy `[MAINMENU]`, `MENU_BG_OFFSET_X` becomes `main_menu_panel_offset_x` after adding 30, and Y adds 19. Values equal to the content defaults 16/15 are not written. `SCALE_BUTTONS_AND_TEXT_MENU` maps to `scale_buttons_and_text`. Other display settings, including resolution, belong to the separate `fallout2.cfg` migration, not this content file. Migration writers require a writable loose directory; their output is not written back into ce.dat.

## Authoring and Compatibility Checks

Use minimal patches with explicit sections. Check the actual loose patch after the first launch, verify which resource wins for each of the two paths, and distinguish shipped values from consumer fallbacks. Test new-game settings with a new game, not solely an existing save. Check resource ids and all supported languages before distributing a patch.

Changes to combat, XP, message registration, or resource identities can affect an existing save even when the configuration itself is not stored in that save. Keep mod configuration versions consistent with test saves. An unknown key or a successful INI read is not evidence that a particular engine build implements a feature.

## Sources

- [Distributed game.cfg](https://github.com/fallout2-ce/fallout2-ce/blob/fe35a604df04043fa97ce957c7499f290e9b8f95/files/ce.dat/config/game.cfg): complete shipped-key catalog, values, and documented domains.
- [content_config.cc](https://github.com/fallout2-ce/fallout2-ce/blob/fe35a604df04043fa97ce957c7499f290e9b8f95/src/content_config.cc): two-file loading and migration order.
- [game_config_migration.cc](https://github.com/fallout2-ce/fallout2-ce/blob/fe35a604df04043fa97ce957c7499f290e9b8f95/src/game_config_migration.cc): eligibility, field mapping, default suppression, and output paths.
- [config.cc](https://github.com/fallout2-ce/fallout2-ce/blob/fe35a604df04043fa97ce957c7499f290e9b8f95/src/config.cc): parsing, numeric/boolean conversion, line limits, and dictionary overlay.
- [game.cc](https://github.com/fallout2-ce/fallout2-ce/blob/fe35a604df04043fa97ce957c7499f290e9b8f95/src/game.cc): content initialization and window-title selection.
- [stat.cc](https://github.com/fallout2-ce/fallout2-ce/blob/fe35a604df04043fa97ce957c7499f290e9b8f95/src/stat.cc), [worldmap.cc](https://github.com/fallout2-ce/fallout2-ce/blob/fe35a604df04043fa97ce957c7499f290e9b8f95/src/worldmap.cc), and [game_movie.cc](https://github.com/fallout2-ce/fallout2-ce/blob/fe35a604df04043fa97ce957c7499f290e9b8f95/src/game_movie.cc): checked XP, travel-delay, and movie-override consumers.
