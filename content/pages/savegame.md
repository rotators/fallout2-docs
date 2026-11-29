---
title: Fallout 2 Savegame Structure
output: savegame.html
description: Fallout 2 save slot structure, SAVE.DAT header and handler order, map/prototype sidecars, sfall sidecar notes, and Fallout 1 compatibility boundaries.
---

# Fallout 2 Savegame Structure

**Tools:** [Save editors and inspection tools](tools.html#saves).

Fallout 2 savegames are slot directories, not a single archive file. The central file is `SAVE.DAT`, but visited maps, automap data, companion prototype overrides, backups, and sfall/CE extension files can live beside it in the same `SAVEGAME\SLOT##` folder.

`SAVE.DAT` is not a normal Fallout [DAT](dat.html) archive. It is a big-endian binary stream written as a header followed by 27 save/load handler sections. The handler sections have no section id or length prefix in the file; the engine knows the order from its save/load handler table.

Fallout 1 uses the same broad slot concept and the same fixed header shape, but its handler order is not the same as Fallout 2. The detailed handler table and handler descriptions on this page are for Fallout 2 version `1.2R` and Fallout 2 Community Edition unless a Fallout 1 difference is stated explicitly.

## Slot Directory

Save slots are stored below `SAVEGAME\SLOT01` through `SAVEGAME\SLOT10`. Paths are relative to the configured master patches/data directory in the original engine and Fallout 2 CE.

| Path | Description |
|---|---|
| `SAVEGAME\SLOT##\SAVE.DAT` | Main save stream: header, player/global state, worldmap state, party state, queue state, and module-owned runtime data. |
| `SAVEGAME\SLOT##\*.SAV` | Compressed saved-map files copied from temporary `MAPS\*.SAV` files. Names match the map save names listed inside handler 3 of `SAVE.DAT`. |
| `SAVEGAME\SLOT##\AUTOMAP.SAV` | Slot copy of `MAPS\AUTOMAP.DB`, normally gzip-compressed. Handler 3 also stores the uncompressed DB size. See the [database layout and automap viewer](automap.html). |
| `SAVEGAME\SLOT##\proto\critters\*.pro` | Compressed saved prototype overrides for party-member critter PIDs. |
| `SAVEGAME\SLOT##\proto\items\*.pro` | Compressed saved prototype overrides for party-member item PIDs, when a party entry points at an item prototype. |
| `SAVEGAME\SLOT##\sfallgv.sav` | Fallout 2 CE/sfall-compatible sidecar for sfall global variables and extension sections. |
| `SAVEGAME\SLOT##\sfallfs.sav` | [Windows sfall virtual files](#sfall-virtual-files) saved by mod scripts. |
| `SAVEGAME\SLOT##\sfalldb.sav` | Windows sfall [map rest overrides and critter stat changes](#sfall-map-and-critter-overrides). |
| `*.BAK` | Temporary backup files made while overwriting a slot. They are normally removed after a successful save. |

The engine also uses temporary working files outside the slot. Before saving, it writes the current map state under `MAPS\*.SAV`, then compresses those files into the selected slot. When loading, it clears the working `MAPS\*.SAV` files and decompresses the slot's saved maps back into `MAPS\` before loading the current map.

## Compression

The map and prototype sidecar files in a save slot are gzip-compressed. The decompressed map `.SAV` data has the same broad structure as a saved [MAP](map.html) file. Saved party prototype files decompress to normal [PRO](pro.html) data.

`SAVE.DAT` itself is not gzip-compressed and is not a DAT archive. It should be read directly as a binary stream. Most numbers in the engine-owned save stream use the same big-endian file helpers as other Fallout binary formats.

## SAVE.DAT Header

The header is fixed-size in both Fallout 1 CE and Fallout 2 CE: `0x7563` bytes, or decimal `30051`. After the header, the game-specific handler sections follow immediately.

| Offset | Size | Field | Description |
|---|---|---|---|
| `0x0000` | `24` | Signature buffer | Contains `FALLOUT SAVE FILE`. Both CE implementations write a 24-byte buffer and validate only the first 18 bytes. |
| `0x0018` | `2` | Version word 0 | Major version. Both CE implementations write and expect `1`. |
| `0x001A` | `2` | Version word 1 | Minor version: Fallout 1 writes `1`; Fallout 2 writes and expects `2`. |
| `0x001C` | `1` | Release byte | Both CE implementations write ASCII `R`. The complete version is `1.1R` for Fallout 1 and `1.2R` for Fallout 2. |
| `0x001D` | `32` | Character name | Current dude/player name, fixed buffer. |
| `0x003D` | `30` | Save description | User-entered slot description, fixed buffer. The UI limits input to 29 characters plus terminator. |
| `0x005B` | `2` | Real day | Local real-world day of month when saved. |
| `0x005D` | `2` | Real month | Local real-world month, `1..12`. |
| `0x005F` | `2` | Real year | Local real-world year. |
| `0x0061` | `4` | Real time field | CE writes `hour + minute`, matching the original odd field rather than a normal clock encoding. |
| `0x0065` | `2` | Game month | Game date month from the game-time system. |
| `0x0067` | `2` | Game day | Game date day. |
| `0x0069` | `2` | Game year | Game date year. |
| `0x006B` | `4` | Game time | Current game time in engine ticks. |
| `0x006F` | `2` | Elevation | Current elevation when saved. |
| `0x0071` | `2` | Map index | Current map index from the map system. |
| `0x0073` | `16` | Current map save filename | Current map header name converted to a `.SAV` filename. |
| `0x0083` | `29792` | Preview image | Load/save thumbnail: `224 * 133` bytes of 8-bit indexed pixels. |
| `0x74E3` | `128` | Reserved | Both CE implementations write zero bytes and skip them when loading. |

The preview is captured from the isometric window and stored as raw indexed pixels. It is not an FRM, RIX, or image file with its own header.

The final offsets follow directly from the write order in both CE implementations: the fields before the preview occupy `0x83` bytes, the preview occupies `224 * 133 = 0x7460` bytes, and the reserved block therefore begins at `0x83 + 0x7460 = 0x74E3`. Adding the final `0x80` reserved bytes places the first handler byte at `0x7563`.

## Fallout 1 Compatibility

Fallout 1 and Fallout 2 use the same `0x7563`-byte header layout, with the version difference noted above. Their `SAVE.DAT` bodies must not be decoded with the same handler table.

Handler slots `0` through `14` have the same broad sequence in Fallout 1 CE and Fallout 2 CE. Beginning at slot `15`, Fallout 1 stores the queue immediately, while Fallout 2 postpones the queue until slot `24`. This shifts the intervening sections by one position. The code-level save-handler comparison is:

| # | Fallout 1 CE | Fallout 2 CE |
|---|---|---|
| `15` | `queue_save` | `traitsSave` |
| `16` | `trait_save` | `automapSave` |
| `17` | `automap_save` | `preferencesSave` |
| `18` | `save_options` | `characterEditorSave` |
| `19` | `editor_save` | `wmWorldMap_save` |
| `20` | `save_world_map` | `pipboySave` |
| `21` | `save_pipboy` | `gameMoviesSave` |
| `22` | `gmovie_save` | `skillsUsageSave` |
| `23` | `skill_use_slot_save` | `partyMembersSave` |
| `24` | `partyMemberSave` | `queueSave` |
| `25` | `intface_save` | `interfaceSave` |

Both tables end with an empty/finalization handler at slot `26`, but the bytes in slots `15` through `24` are not interchangeable. A parser should inspect the header version before selecting a handler schema: `1.1R` indicates the Fallout 1 layout and `1.2R` the Fallout 2 layout documented below.

## Fallout 2 SAVE.DAT Handler Order

After the header, a Fallout 2 `SAVE.DAT` contains 27 sections in hardcoded order. The file does not store section names or sizes. Fallout 2 CE logs the size read/written for each handler during debug builds, but those sizes are diagnostic output, not part of the format.

| # | Save handler | Load handler | Contents |
|---|---|---|---|
| `0` | `_DummyFunc` | `_PrepLoad` | No bytes are saved. Loading resets game state, sets the wait cursor, clears the current map name, and restores game time from the header. |
| `1` | `_SaveObjDudeCid` | `_LoadObjDudeCid` | One int32: the player's current combat id (`gDude->cid`). |
| `2` | `scriptsSaveGameGlobalVars` | `scriptsLoadGameGlobalVars` | All game global variables from the active [GAM](gam.html) global table. |
| `3` | `_GameMap2Slot` | `_SlotMap2Game` | Visited map list, map sidecar compression/decompression, companion PRO sidecar copying, and uncompressed automap DB size. |
| `4` | `scriptsSaveGameGlobalVars` | `scriptsSkipGameGlobalVars` | Duplicate copy of the game global variables. Loading reads and discards this second copy. |
| `5` | `_obj_save_dude` | `_obj_load_dude` | The player object in normal object serialization format, followed by the current center tile. |
| `6` | `critterSave` | `critterLoad` | Player critter state: sneak flag plus the dude's critter prototype data. |
| `7` | `killsSave` | `killsLoad` | Kill counts by kill type. |
| `8` | `skillsSave` | `skillsLoad` | Four tagged skill ids. |
| `9` | `randomSave` | `randomLoad` | No real random generator state in CE; both handlers call the roll reset helper. |
| `10` | `perksSave` | `perksLoad` | Perk ranks for each [PARTY.TXT](party_txt.html) description slot and each perk id. |
| `11` | `combatSave` | `combatLoad` | Combat state. If not in combat, only the combat-state word is present. In combat, turn/list/combat AI tracking data follows. |
| `12` | `aiSave` | `aiLoad` | Mutable [AI.TXT](ai_txt.html) packet records for party-member critter prototypes whose AI packet disposition is custom/mutable. |
| `13` | `statsSave` | `statsLoad` | Player character stats array: unspent skill points, level, experience, and related PC stat fields. |
| `14` | `itemsSave` | `itemsLoad` | In CE this shared handler returns without storing meaningful bytes. Older notes list this as unused. |
| `15` | `traitsSave` | `traitsLoad` | Two selected trait ids, with `-1` for unused slots. |
| `16` | `automapSave` | `automapLoad` | One int32 automap flag word. Detailed automap map data is handled separately through `AUTOMAP.SAV`. |
| `17` | `preferencesSave` | `preferencesLoad` | Gameplay/UI/audio preferences such as difficulty, violence, highlighting, volumes, brightness, and mouse sensitivity. |
| `18` | `characterEditorSave` | `characterEditorLoad` | Level-up UI state: last character-editor level and whether a free perk is available. |
| `19` | `wmWorldMap_save` | `wmWorldMap_load` | Serialized worldmap state, also used by [worldmap.dat](worldmap_dat.html). |
| `20` | `pipboySave` | `pipboyLoad` | No meaningful bytes in CE; the shared helper is effectively empty. |
| `21` | `gameMoviesSave` | `gameMoviesLoad` | [MVE](mve.html) movie-seen flags for Pip-Boy video archives and movie availability. |
| `22` | `skillsUsageSave` | `skillsUsageLoad` | Skill-use timestamps: `SKILL_COUNT * SKILLS_MAX_USES_PER_DAY` int32 values. |
| `23` | `partyMembersSave` | `partyMembersLoad` | Active party length, party inventory-count helper, party member object ids, and companion level-up tracking data. |
| `24` | `queueSave` | `queueLoad` | Timed event queue: count, event time, event type, owner object id, and event-type-specific payload. |
| `25` | `interfaceSave` | `interfaceLoad` | Interface bar enabled/hidden state, active hand slot, and combat/end button visibility. |
| `26` | `_DummyFunc` | `_EndLoad` | No bytes are saved. Loading restarts worldmap music, restores the dude name, refreshes UI, and requests combat if loaded into combat. |

## Handler Details

### Global Variables

Handlers 2 and 4 both write the entire global variable array from the game scripts module. CE's load path reads handler 2 into the active array and skips handler 4 into a temporary buffer. The duplicate exists in the original format and should be preserved by writers that want save compatibility.

The number of global variables is the active [GAM](gam.html) global count. If a mod changes `vault13.gam` or the global variable list, old saves can become difficult to interpret because these sections are raw arrays without names.

### Map Sidecars

Handler 3 starts by preparing party members for save, saving the current map into the working `MAPS\` directory, and copying party-member PRO files into the slot. It then scans `MAPS\*.SAV`, writes the count, writes each null-terminated filename, and gzip-compresses each working map save into the slot.

```text
int32 map_save_count
repeat map_save_count:
    char filename[] including trailing NUL
int32 automap_db_uncompressed_size
```

The matching load handler clears working saved maps and saved party PRO overrides, decompresses the slot's party PRO sidecars into `proto\critters` or `proto\items`, decompresses each listed map save into `MAPS\`, decompresses `AUTOMAP.SAV` into `MAPS\AUTOMAP.DB`, reads the stored automap DB size, and finally calls `mapLoadSaved` for the current map filename stored in the header.

The filename reader used by CE's load path accepts at most 14 bytes before the terminator. This matches short DOS-style map save names such as `ARROYO.SAV`. Long saved-map names are unsafe even if the filesystem allows them.

### Player Object

Handler 5 serializes the player object using the same object serializer used by MAP object lists. Before saving, CE temporarily clears the dude object's `OBJECT_NO_SAVE` flag and temporarily sets the dude script id to `-1`. After object serialization it restores those runtime fields and writes one extra int32: `gCenterTile`.

On load, CE reads a temporary object, copies it over the global dude object, restores the persistent object id, recreates the dude script, restores placement, and reads the center tile. This makes the section closely related to [MAP object serialization](map.html), but with player-specific fixups around scripts and object identity.

### Critter, Perk, Trait, Skill, and Stat State

Handlers 6, 8, 10, 13, 15, 18, and 22 together describe much of the player and companion character state:

| Handler | Fields |
|---|---|
| `6 critterSave` | One sneak flag plus the dude's critter prototype data. Older docs describe this as matching critter PRO data beginning at the critter-stat payload. |
| `8 skillsSave` | `NUM_TAGGED_SKILLS`, normally four int32 skill ids. |
| `10 perksSave` | `gPartyMemberDescriptionsLength * PERK_COUNT` int32 rank values. |
| `13 statsSave` | `PC_STAT_COUNT` int32 values. In normal Fallout 2 this includes unspent skill points, level, experience, and derived PC-level bookkeeping. |
| `15 traitsSave` | Two int32 trait ids. |
| `18 characterEditorSave` | One int32 last-level value plus one byte free-perk flag. |
| `22 skillsUsageSave` | Skill-use history array, used for per-day limitations such as First Aid and Doctor use. |

Many visible stats are not stored in just one place. For example, level and experience are PC stat values, base and bonus SPECIAL values are part of critter prototype data, perk ranks are stored per party-member description slot, and temporary radiation/poison/drug behavior can also involve queued events.

### Combat

Handler 11 starts with a big-endian 32-bit combat-state bitmask. If bit 0 is clear, handler 12 starts immediately after those four bytes, even if other state bits are set. If bit 0 is set, read the layout below. All offsets are relative to handler 11 and all remaining fields are big-endian signed 32-bit integers. [Combat-state test](https://github.com/alexbatalov/fallout2-ce/blob/832582349381b8ba9016d17b4cec7d1ccd812c69/src/combat.h#L79-L82) · [Combat writer](https://github.com/alexbatalov/fallout2-ce/blob/832582349381b8ba9016d17b4cec7d1ccd812c69/src/combat.cc#L2214-L2245)

| Offset | Field |
|---|---|
| `0x00` | Combat-state bitmask |
| `0x04`, `0x08`, `0x0C` | Turn running, free movement, accumulated combat experience |
| `0x10`, `0x14`, `0x18` | Combatant count, noncombatant count, total critters on this elevation (`N`) |
| `0x1C` | Player combat ID |
| `0x20` | Array of `N` combat IDs, in combat-list order |
| `0x20 + 4*N` | Array of `N` AI records in the same order. Each contains the object IDs of the dead ally, last target and last item (each may be −1), then the integer `lastMove`. |

For example, this active save has two critters with combat IDs 0 and 1. The first critter's last target has map object ID 42. Each group below is one four-byte word in disk order.

```text
0000  00000001 00000001 00000000 00000000  state, turn running, free move, XP
0010  00000002 00000000 00000002 00000000  combatants, noncombatants, N, player CID
0020  00000000 00000001                    both combat IDs
0028  FFFFFFFF 0000002A FFFFFFFF 00000000  first AI record
0038  FFFFFFFF FFFFFFFF FFFFFFFF 00000000  second AI record
```

Handler 12 begins at `0x48` here, or `32 + 20*N` bytes from the start of an active handler 11. Check that `N` fits the available bytes before advancing. On load, CE checks the current elevation's critter count, reorders the list by saved combat ID, then resolves the AI object IDs by type. The last move is a value and consumes one word even when all three references are absent. [Combat loader](https://github.com/alexbatalov/fallout2-ce/blob/832582349381b8ba9016d17b4cec7d1ccd812c69/src/combat.cc#L2109-L2206)

### Party AI

Handler 12 serializes mutable AI packets associated with party-member critter prototypes. CE iterates `gPartyMemberPids`, finds critter PIDs, gets the prototype's AI packet, and writes the packet only when its disposition marks it as mutable/custom.

Each stored AI packet is the same field sequence described by the [AI.TXT](ai_txt.html) page: packet number, distance/to-hit/HP/aggression settings, combat-message ranges, called-shot preferences, weapon/distance/target/drug/run modes, and three chem desire values. The saved data has no per-record count; the reader must reproduce the same party-member iteration to know how many packets to read.

### Worldmap State

Handler 19 writes the same worldmap state handled by [worldmap.dat](worldmap_dat.html). CE writes the Frank Horrigan flag, current area, world coordinates, visible encounter icon state, encounter ids, car state, city records, entrance visibility states, tile/subtile fog states, and special encounter records.

The save stream does not include the whole editable [worldmap text config trio](worldmap_config.html). It stores runtime state over the configuration data loaded from `worldmap.txt`, `city.txt`, and related message/list files.

### Party Members

Before map sidecars are written, CE prepares party members by clearing `OBJECT_NO_REMOVE` and `OBJECT_NO_SAVE` on non-player party objects and clearing removed/no-save script flags. After copying the map and prototype sidecars, CE restores those flags.

Handler 23 itself writes:

```text
int32 active_party_member_count
int32 party_member_item_count
repeat active_party_member_count - 1:
    int32 party_member_object_id
repeat party_description_count - 1:
    int32 level
    int32 num_level_ups
    int32 is_early
```

The player is party member 0 and is not written in the object-id loop. On load, object ids are resolved against loaded map objects. If an object cannot be found, CE has fallback/recovery behavior, but missing party objects are still a strong sign that the saved map/object sidecars and the party section disagree.

### Queue Events

Handler 24 stores the event queue as a count followed by queue records:

```text
int32 event_count
repeat event_count:
    uint32 event_time
    int32 event_type
    int32 owner_object_id_or_-2
    event-specific payload
```

All fields in this section are big-endian. Each entry starts with the 12-byte header above. The type determines how many bytes to consume after the owner ID. There is no entry length. [Fallout 2 event dispatch table](https://github.com/alexbatalov/fallout2-ce/blob/832582349381b8ba9016d17b4cec7d1ccd812c69/src/queue.cc#L53-L69) · [Queue writer](https://github.com/alexbatalov/fallout2-ce/blob/832582349381b8ba9016d17b4cec7d1ccd812c69/src/queue.cc#L191-L232)

| Type | Event | Payload bytes | Signed 32-bit fields in disk order |
|---|---|---|---|
| 0 | Drug effect | 24 | Three stat IDs, then three corresponding modifiers. The drug PID occupies no bytes here. |
| 1 | Knockout | 0 | None |
| 2 | Withdrawal | 12 | Start flag (nonzero starts withdrawal, zero ends it), drug PID, perk ID |
| 3 | Script timer | 8 | Script ID (`sid`), fixed parameter (`fixedParam`) |
| 4 | Game time | 0 | None |
| 5 | Poison | 0 | None |
| 6 | Radiation | 8 | Radiation level, healing flag |
| 7 | Flare | 0 | None |
| 8 | Explosion | 0 | None |
| 9 | Item trickle | 0 | None |
| 10 | Sneak | 0 | None |
| 11 | Explosion failure | 0 | None |
| 12 | Map update | 0 | None |
| 13 | Ambient sound effect | 0 | None |

The payload sizes above come from the individual serializers. In particular, the in-memory drug event contains an extra PID. Newer CE saves can store those PIDs separately in `sfallgv.sav`. [Drug effect writer](https://github.com/alexbatalov/fallout2-ce/blob/832582349381b8ba9016d17b4cec7d1ccd812c69/src/item.cc#L2908-L2916) · [Withdrawal writer](https://github.com/alexbatalov/fallout2-ce/blob/832582349381b8ba9016d17b4cec7d1ccd812c69/src/item.cc#L3028-L3037) · [Script timer writer](https://github.com/alexbatalov/fallout2-ce/blob/832582349381b8ba9016d17b4cec7d1ccd812c69/src/scripts.cc#L825-L833) · [Radiation writer](https://github.com/alexbatalov/fallout2-ce/blob/832582349381b8ba9016d17b4cec7d1ccd812c69/src/critter.cc#L667-L675)

This two-entry example uses offsets relative to the start of handler 24. After the count, a script timer for object 42 supplies two words of its own. The following poison event ends immediately after its owner ID.

```text
0000  00000002                                count = 2
0004  00000064 00000003 0000002A              time = 100, script timer, owner = 42
0010  04000001 00000007                       sid = 0x04000001, fixedParam = 7
0018  000000C8 00000005 0000002A              time = 200, poison, owner = 42
```

Handler 25 starts at relative offset `0x24` in this example. Stop on an unknown event type or a short payload. Guessing its size would move the cursor for every subsequent handler.

### Interface, Movies, Preferences, Automap Flags

These handlers are small but useful for save editors:

| Handler | Stored data |
|---|---|
| `16 automapSave` | One automap flag word. The heavy automap database is `AUTOMAP.SAV`. |
| `17 preferencesSave` | 13 int32 gameplay/UI settings, one float text-base-delay, four int32 volume values, one float brightness, and one float mouse sensitivity. |
| `21 gameMoviesSave` | `MOVIE_COUNT` bytes of movie-seen flags. |
| `25 interfaceSave` | Two booleans for interface bar state, one int32 current hand, and one boolean for combat/end button visibility. |

## sfallgv.sav

The optional `sfallgv.sav` sits beside `SAVE.DAT` in the slot directory. The following layout describes the **fallout2-ce/fallout2-ce** writer at revision `93feb5d`. Read the sections in order. Byte order changes within the file. Fields marked **native** are raw in-memory integers, little-endian on x86/x64.

| Order | Section | Bytes on disk |
|---|---|---|
| 1 | sfall globals | Native 32-bit count, then one 16-byte record per global. Each record holds a native 64-bit key, a signed 32-bit value and a reserved 32-bit word written as zero. An eight-byte string key occupies the key bytes directly. |
| 2 | Next unique object ID | One big-endian 32-bit counter. The loader restores it for future object allocation. |
| 3 | Compatibility fields | Four 32-bit zero words for added years, fake trait count, fake perk count and fake selectable perk count, in that order. |
| 4 | Saved arrays | Native 32-bit zero for the old-format count, then the native 32-bit number of saved arrays. Each array has a typed key, 32-bit flags, a 32-bit flat element count and that many typed elements. Associative arrays store alternating keys and values. |
| 5 | Queued drug-effect prototype IDs | Little-endian signed 32-bit count, followed by that many little-endian 32-bit PIDs in event order. |

Each array element starts with a native 32-bit type. Types `1` (integer) and `2` (float) carry four payload bytes. Type `3` (string) carries a native 32-bit byte length followed by the string, including its terminating zero in that length. The writer serializes pointer values as integer zero. [Global records](https://github.com/fallout2-ce/fallout2-ce/blob/93feb5df89835d3d2d579d119c63ab4a6d5ea7ff/src/sfall_global_vars.cc#L14-L100) · [Typed elements and array records](https://github.com/fallout2-ce/fallout2-ce/blob/93feb5df89835d3d2d579d119c63ab4a6d5ea7ff/src/sfall_arrays.cc#L893-L1119)

The reader accepts an older file ending after the globals and uses the starting object ID. If the counter is present but the four compatibility words end early, it restores the counter and stops. After those four words it expects the array header. The drug list is optional. A partial list is discarded as a whole because each PID belongs to the event at the same position. [CE sidecar writer and reader](https://github.com/fallout2-ce/fallout2-ce/blob/93feb5df89835d3d2d579d119c63ab4a6d5ea7ff/src/sfall_ext.cc#L149-L244)

The **alexbatalov/fallout2-ce** revision `8325823` writes eight zero words after the globals and reads only the globals. An editor that only changes a global value can patch the four value bytes in its record and preserve the entire suffix. Replacing that suffix with zeros would erase populated sections in a newer save. [Older writer](https://github.com/alexbatalov/fallout2-ce/blob/832582349381b8ba9016d17b4cec7d1ccd812c69/src/loadsave.cc#L1619-L1675) · [Older reader](https://github.com/alexbatalov/fallout2-ce/blob/832582349381b8ba9016d17b4cec7d1ccd812c69/src/loadsave.cc#L1756-L1772)

## sfall map and critter overrides

Windows sfall 4.4.2 writes `sfalldb.sav` directly beside `SAVE.DAT`. It records where the party can rest and which individual critters have modified stats. Read the uncompressed file from offset zero. Counts are unsigned little-endian 32-bit integers. [sfall slot writer](https://github.com/sfall-team/sfall/blob/b8fe8cb4e309d3cf74fbed58a22cc581a00bd090/sfall/Modules/LoadGameHook.cpp#L166-L176)

| Order | Field | Bytes following the field |
|---|---|---|
| 1 | Map rest count | 8 bytes per entry. A 32-bit map ID precedes four signed bytes. Elevations 0, 1 and 2 use the first three bytes in order. `FF` keeps the default, `00` disallows rest, and `01` allows it. Preserve the fourth byte. |
| 2 | Base stat count | 20 bytes per entry, each holding one base stat change. |
| 3 | Bonus stat count | 20 bytes per entry, in the same layout as the base changes. |
| 4 | Four-byte version marker | End of file for this writer. The bytes are `CC`, major, minor, build. |

Each stat entry holds five signed little-endian 32-bit words in order: unique object ID, prototype ID, stat index, current value, and value before the change. The object ID identifies the individual critter. Keep base and bonus changes in their respective lists, even when both name the same critter and stat. [Map record writer](https://github.com/sfall-team/sfall/blob/b8fe8cb4e309d3cf74fbed58a22cc581a00bd090/sfall/Modules/Worldmap.cpp#L534-L566) · [Rest override values](https://github.com/sfall-team/sfall/blob/b8fe8cb4e309d3cf74fbed58a22cc581a00bd090/sfall/Modules/Worldmap.cpp#L609-L647) · [Stat record definition and writer](https://github.com/sfall-team/sfall/blob/b8fe8cb4e309d3cf74fbed58a22cc581a00bd090/sfall/Modules/CritterStats.cpp)

This 36-byte example changes base Strength (stat 0) from 5 to 7 for object 42, critter PID `0x01000001`.

```text
0000  00 00 00 00               map rest count = 0
0004  01 00 00 00               base stat count = 1
0008  2A 00 00 00  01 00 00 01  object ID, prototype ID
0010  00 00 00 00  07 00 00 00  stat index, current value
0018  05 00 00 00               previous value
001C  00 00 00 00               bonus stat count = 0
0020  CC 04 04 02               sfall 4.4.2 marker
```

For this writer, three empty lists yield a 16-byte file. Locate the marker by walking the counts and checking that each list fits in the remaining bytes. The sfall loader also accepts older data ending after the map records when it cannot read a base stat count. [Stat reader](https://github.com/sfall-team/sfall/blob/b8fe8cb4e309d3cf74fbed58a22cc581a00bd090/sfall/Modules/CritterStats.cpp#L441-L478)

## sfall virtual files

Windows sfall stores persistent virtual files in `sfallfs.sav` beside `SAVE.DAT`. The save hook skips this sidecar when the virtual filesystem contains no files beyond sfall's internal entries. Otherwise the serializer writes only entries marked for saving that have a data buffer, so a present sidecar can contain a count of zero. [Slot writer](https://github.com/sfall-team/sfall/blob/b8fe8cb4e309d3cf74fbed58a22cc581a00bd090/sfall/Modules/LoadGameHook.cpp#L175-L188) · [File selection and serialization](https://github.com/sfall-team/sfall/blob/b8fe8cb4e309d3cf74fbed58a22cc581a00bd090/sfall/Modules/FileSystem.cpp#L429-L463)

Read one unsigned little-endian 32-bit entry count at file offset 0. Beginning at byte 4, repeat the following record for each virtual file. Offsets in the table are relative to the record start.

| Offset | Width | Field |
|---|---|---|
| `0x00` | 4 bytes | Payload length `L`, unsigned little-endian. |
| `0x04` | 128 bytes | Fixed filename buffer. Read the name up to its NUL terminator within these bytes. |
| `0x84` | 4 bytes | Saved read/write position within this virtual file (`wpos`), unsigned little-endian. |
| `0x88` | `L` bytes | Raw file contents. The next header follows immediately. |

For example, consider two virtual files, `a.bin` containing `41 42 43` with cursor 1 and `b.bin` containing `10 20` with cursor 0. The count is `02 00 00 00`. The first header starts at byte 4 and its payload at 140. The second header starts at **143** and its payload at 279. The file ends at byte 281. Use the length to advance the parser and preserve each stored cursor independently. An unchanged entry can be copied as its 136 header bytes plus its payload, including unused filename bytes. Check that each header and payload fits before advancing. [In-memory field declaration](https://github.com/sfall-team/sfall/blob/b8fe8cb4e309d3cf74fbed58a22cc581a00bd090/sfall/Modules/FileSystem.cpp#L34-L40)

## Save Overwrite and Backups

When overwriting an existing slot, CE first backs up `SAVE.DAT` as `SAVE.BAK`, renames existing slot `.SAV` files to `.BAK`, and copies `AUTOMAP.SAV` to `AUTOMAP.BAK` if it exists. If the save fails, it erases the partial save and restores the backups. If the save succeeds, the backup `.BAK` files are removed.

This means a slot can briefly contain both current and backup files during an interrupted save. Tools should avoid treating stray `.BAK` files as authoritative save content unless they are deliberately implementing recovery.

## Clean MAP vs Saved SAV

A saved map sidecar is a compressed runtime map snapshot. It preserves live objects, inventories, script records, map variables, local script variables, object flags, queued state, door/container state, critter combat data, and other values described on the [MAP page](map.html). Clean mapper-authored `.MAP` files describe initial state; saved `.SAV` maps describe state after gameplay.

The main `SAVE.DAT` map handler only lists and copies those sidecar files. The actual object/script/tile/map-variable payload is inside the decompressed saved MAP data.

## Compatibility Notes

- Do not use the Fallout 2 handler table for a Fallout 1 `1.1R` save. The handler order diverges at slot `15`.
- Do not reorder the 27 handler sections. There are no section tags in `SAVE.DAT`.
- Preserve the duplicate global-variable section unless targeting an engine that explicitly removed it.
- Changing [GAM](gam.html) global variable counts can make handlers 2 and 4 misalign.
- Changing [PARTY.TXT](party_txt.html) can change perk-rank, party AI, and party-member section sizes.
- Changing [SCRIPTS.LST](scripts_lst.html) or `local_vars=N` can break saved MAP script records and local-variable layouts.
- Changing [worldmap.txt](worldmap_config.html) or `city.txt` can make handler 19 worldmap state disagree with the newly loaded worldmap configuration.
- Changing PRO list indexes or party-member PIDs can make saved party PRO sidecars decompress to unexpected override paths.
- Editing queued events is risky unless every event type payload is decoded.
- Saved maps and saved prototypes are gzip-compressed sidecars; editing `SAVE.DAT` alone may not change the visible in-world state.

## Practical Parser Strategy

1. Open `SAVE.DAT` as an uncompressed binary file.
2. Read and validate the fixed `0x7563`-byte header.
3. Check the header version and select the matching game schema. The handler table below applies to Fallout 2 `1.2R`, not Fallout 1 `1.1R`.
4. Decode handler sections in exact engine order.
5. For handler 3, collect the saved map filenames and inspect the corresponding compressed `.SAV` files in the slot.
6. Decompress saved map files before parsing them with the [MAP format](map.html).
7. Decompress saved party PRO files before parsing them with the [PRO format](pro.html).
8. Load or model the same supporting tables as the game: [GAM](gam.html), [PARTY.TXT](party_txt.html), [AI.TXT](ai_txt.html), [SCRIPTS.LST](scripts_lst.html), worldmap config, and message files.
9. Treat unknown or module-owned sections as runtime state, not as independent named resources.

## Source Code Map

| Source symbol | Role |
|---|---|
| `LOAD_SAVE_SIGNATURE`, `LoadSaveSlotData` | Header signature and UI/header metadata fields. |
| `lsgSaveHeaderInSlot`, `lsgLoadHeaderInSlot` | Exact fixed header layout. |
| `_master_save_list`, `_master_load_list` | Hardcoded 27-section `SAVE.DAT` handler order. |
| `lsgPerformSaveGame`, `lsgLoadGameInSlot` | Top-level save/load flow, backup handling, and `sfallgv.sav` sidecar handling. |
| `_GameMap2Slot`, `_SlotMap2Game` | Map sidecar list, gzip copy/decompress behavior, party PRO sidecars, and automap DB sidecar. |
| `_obj_save_dude`, `_obj_load_dude` | Player object serialization and player-specific fixups. |
| `scriptsSaveGameGlobalVars`, `scriptsLoadGameGlobalVars`, `scriptsSkipGameGlobalVars` | Global variable sections and duplicate skip behavior. |
| `wmWorldMap_save`, `wmWorldMap_load` | Worldmap runtime state section. |
| `queueSave`, `queueLoad` | Timed event queue section. |
| `partyMembersSave`, `partyMembersLoad` | Party roster and companion level-up state. |
| `aiSave`, `aiLoad` | Mutable party AI packet state. |

## References

- [Fallout 1 Community Edition loadsave.cc](https://github.com/alexbatalov/fallout1-ce/blob/main/src/game/loadsave.cc)
- [Fallout 1 Community Edition version.h](https://github.com/alexbatalov/fallout1-ce/blob/main/src/game/version.h)
- [Fallout 2 Community Edition loadsave.cc](https://github.com/fallout2-ce/fallout2-ce/blob/main/src/loadsave.cc)
- [Fallout 2 Community Edition loadsave.h](https://github.com/fallout2-ce/fallout2-ce/blob/main/src/loadsave.h)
- [Fallout 2 Community Edition version.h](https://github.com/fallout2-ce/fallout2-ce/blob/main/src/version.h)
- [Fallout 2 Community Edition object.cc](https://github.com/fallout2-ce/fallout2-ce/blob/main/src/object.cc)
- [Fallout 2 Community Edition scripts.cc](https://github.com/fallout2-ce/fallout2-ce/blob/main/src/scripts.cc)
- [Fallout 2 Community Edition worldmap.cc](https://github.com/fallout2-ce/fallout2-ce/blob/main/src/worldmap.cc)
- [Fallout 2 Community Edition party_member.cc](https://github.com/fallout2-ce/fallout2-ce/blob/main/src/party_member.cc)
- [Fallout 2 Community Edition queue.cc](https://github.com/fallout2-ce/fallout2-ce/blob/main/src/queue.cc)
- [SAVE.DAT File Format - The Fallout Wiki](https://fallout.wiki/wiki/SAVE.DAT_File_Format)
- [SAV File Format - Vault-Tec Labs](https://falloutmods.fandom.com/wiki/SAV_File_Format)

## History

2026-07-25 - Verified the fixed header layout against Fallout 1 CE and Fallout 2 CE, corrected the reserved block offset to `0x74E3`, and documented the incompatible Fallout 1/Fallout 2 handler orders.

2026-05-07 - Added slot-level savegame structure, `SAVE.DAT` header, handler order, map/proto sidecars, sfall sidecar notes, and source-backed compatibility guidance.
