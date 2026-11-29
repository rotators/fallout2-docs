# External link audit — 2026-09-14

Checked 395 unique HTTP(S) URLs extracted from all generated HTML pages. Fragment
variants were combined because fragments are not sent to the server. HEAD was
used first, with GET fallback for selected error responses; linked archives were
not downloaded. This checks availability, not the correctness of every external
page or fragment. Detailed machine results are in the ignored
`.fodocs-cache/external-links.json` and `external-links-recheck.json` files.

## Findings and changes

- 306 URLs returned successful responses on the first pass, including 21 redirects.
- Six returned 404. Four now have verified replacements: the CE audio source is
  `src/audio.cc`, [Packrat](https://github.com/rotators/packrat) has its own
  repository (identified by the Fo1in2 Packrat README), and the sfall home and
  combat documentation are available under
  [sfall-team.github.io/sfall](https://sfall-team.github.io/sfall/).
- The berenm repository also returned 404 from GitHub's repository API. Removed
  its download/example link and retained a historical note alongside the existing
  Falltergeist alternative. Cached search content still describes the former
  repository and must not be treated as live verification.
- RIX.TXT's direct URL returned 404 on HEAD and GET. The specification index also
  redirected to a 404; cached search results still show both pages. Retained the
  historical attribution, removed the broken link, and kept the working
  FileFormat.Info encyclopedia summary. No replacement for the original file
  was verified.
- Two MultimediaWiki connections failed initially; both returned 200 on retry.
- 81 URLs returned 403. Left their links intact: this does not prove their pages
  are missing. Representative NMA and Fandom checks through the web tool were
  also blocked. These remain unverified, listed below.
- Updated moved int2ssl and sfall structure references to sfall-team; replaced
  five HTTP URLs with the HTTPS destinations observed during the audit; used
  NirSoft's canonical www hostname.
- The former IDA 7 download link now leads to a generic shop. Replaced it with
  the verified [IDA Free product page](https://hex-rays.com/ida-free) and corrected
  its version-specific label.
- Timeslip's old website redirects to a SourceForge profile. Updated the URL and
  label while retaining the separately linked archived website.
- The save editor author's Google Site redirects to Google sign-in. Kept the
  link with a sign-in label; existing mirrored downloads and NMA thread remain.
- Kept intentional redirects for latest releases, download delivery, Discord,
  and store age gates. These should not be replaced with temporary URLs.

## Recheck

Run `python tools/Audit-ExternalLinks.py` after regenerating the site. Use
`--url URL --output .fodocs-cache/recheck.json` for individual failures.
No publishing was performed during this audit.

## Access denied — manual verification outstanding

| URL | Referencing pages |
|---|---|
| [https://fallout.fandom.com/wiki/AI.txt_%28Fallout_2%29](https://fallout.fandom.com/wiki/AI.txt_%28Fallout_2%29) | ai_txt.html |
| [https://fallout.fandom.com/wiki/DAT_file](https://fallout.fandom.com/wiki/DAT_file) | dat.html |
| [https://fallout.fandom.com/wiki/Fallout_2_script_library](https://fallout.fandom.com/wiki/Fallout_2_script_library) | index.html, ssl.html |
| [https://fallout.fandom.com/wiki/Fallout_Bible](https://fallout.fandom.com/wiki/Fallout_Bible) | index.html |
| [https://falloutmod.fandom.com/wiki/Objects_in_Fallout_2](https://falloutmod.fandom.com/wiki/Objects_in_Fallout_2) | pipboy_txt.html |
| [https://falloutmods.fandom.com/wiki/AAF_File_Format](https://falloutmods.fandom.com/wiki/AAF_File_Format) | aaf.html |
| [https://falloutmods.fandom.com/wiki/ACM_File_Format](https://falloutmods.fandom.com/wiki/ACM_File_Format) | acm.html |
| [https://falloutmods.fandom.com/wiki/AI.TXT_File_Format](https://falloutmods.fandom.com/wiki/AI.TXT_File_Format) | ai_txt.html |
| [https://falloutmods.fandom.com/wiki/BIO_File_Format](https://falloutmods.fandom.com/wiki/BIO_File_Format) | bio.html |
| [https://falloutmods.fandom.com/wiki/CFG_File_Format_%28settings%29](https://falloutmods.fandom.com/wiki/CFG_File_Format_%28settings%29) | cfg.html |
| [https://falloutmods.fandom.com/wiki/CITY.TXT_File_Format](https://falloutmods.fandom.com/wiki/CITY.TXT_File_Format) | worldmap_config.html |
| [https://falloutmods.fandom.com/wiki/DAT_file_format](https://falloutmods.fandom.com/wiki/DAT_file_format) | dat.html |
| [https://falloutmods.fandom.com/wiki/FON_File_Format](https://falloutmods.fandom.com/wiki/FON_File_Format) | fon.html |
| [https://falloutmods.fandom.com/wiki/FRM_File_Format](https://falloutmods.fandom.com/wiki/FRM_File_Format) | frm.html |
| [https://falloutmods.fandom.com/wiki/Fallout_2_High_Resolution_Patch](https://falloutmods.fandom.com/wiki/Fallout_2_High_Resolution_Patch) | cfg.html, rix.html |
| [https://falloutmods.fandom.com/wiki/Fallout_of_Nevada](https://falloutmods.fandom.com/wiki/Fallout_of_Nevada) | mods.html |
| [https://falloutmods.fandom.com/wiki/GAM_File_Format](https://falloutmods.fandom.com/wiki/GAM_File_Format) | gam.html |
| [https://falloutmods.fandom.com/wiki/GCD_File_Format](https://falloutmods.fandom.com/wiki/GCD_File_Format) | gcd.html |
| [https://falloutmods.fandom.com/wiki/INT_File_Format](https://falloutmods.fandom.com/wiki/INT_File_Format) | int.html |
| [https://falloutmods.fandom.com/wiki/LIP_File_Format](https://falloutmods.fandom.com/wiki/LIP_File_Format) | lip.html |
| [https://falloutmods.fandom.com/wiki/LST_File_Format](https://falloutmods.fandom.com/wiki/LST_File_Format) | lst.html |
| [https://falloutmods.fandom.com/wiki/MAP_File_Format](https://falloutmods.fandom.com/wiki/MAP_File_Format) | map.html |
| [https://falloutmods.fandom.com/wiki/MSK_File_Format](https://falloutmods.fandom.com/wiki/MSK_File_Format) | msk.html |
| [https://falloutmods.fandom.com/wiki/MVE_File_Format](https://falloutmods.fandom.com/wiki/MVE_File_Format) | mve.html |
| [https://falloutmods.fandom.com/wiki/PAL_File_Format](https://falloutmods.fandom.com/wiki/PAL_File_Format) | pal.html |
| [https://falloutmods.fandom.com/wiki/PRO_File_Format](https://falloutmods.fandom.com/wiki/PRO_File_Format) | pro.html |
| [https://falloutmods.fandom.com/wiki/SAV_File_Format](https://falloutmods.fandom.com/wiki/SAV_File_Format) | savegame.html |
| [https://falloutmods.fandom.com/wiki/SVE_File_Format](https://falloutmods.fandom.com/wiki/SVE_File_Format) | mve.html, sve.html |
| [https://falloutmods.fandom.com/wiki/Worldmap.dat_File_Format](https://falloutmods.fandom.com/wiki/Worldmap.dat_File_Format) | worldmap_dat.html |
| [https://falloutmods.fandom.com/wiki/Worldmap.txt_File_Format](https://falloutmods.fandom.com/wiki/Worldmap.txt_File_Format) | msk.html |
| [https://nma-fallout.com/resources/authors/forgotten-knight.50553/](https://nma-fallout.com/resources/authors/forgotten-knight.50553/) | mods.html |
| [https://nma-fallout.com/resources/categories/fallout-2.5/](https://nma-fallout.com/resources/categories/fallout-2.5/) | index.html |
| [https://nma-fallout.com/resources/dims-mapper.139/](https://nma-fallout.com/resources/dims-mapper.139/) | tools.html |
| [https://nma-fallout.com/resources/fallout-1-2-critters-editor.100/](https://nma-fallout.com/resources/fallout-1-2-critters-editor.100/) | tools.html |
| [https://nma-fallout.com/resources/fallout-2-worldmap-editor-alfa-version.101/](https://nma-fallout.com/resources/fallout-2-worldmap-editor-alfa-version.101/) | tools.html |
| [https://nma-fallout.com/resources/fo2-to-fo1-map-converter.98/](https://nma-fallout.com/resources/fo2-to-fo1-map-converter.98/) | tools.html |
| [https://nma-fallout.com/resources/last-hope-mod.59/](https://nma-fallout.com/resources/last-hope-mod.59/) | mods.html |
| [https://nma-fallout.com/resources/sfall-script-editor.77/](https://nma-fallout.com/resources/sfall-script-editor.77/) | index.html |
| [https://nma-fallout.com/threads/218045/](https://nma-fallout.com/threads/218045/) | fo1in2.html |
| [https://nma-fallout.com/threads/fo2-engine-tweaks-sfall.178390/](https://nma-fallout.com/threads/fo2-engine-tweaks-sfall.178390/) | index.html |
| [https://ns1.nma-fallout.com/threads/how-to-recolor-sprites-automatically-a-python-script-to-replace-colors-in-frm-files.222796/](https://ns1.nma-fallout.com/threads/how-to-recolor-sprites-automatically-a-python-script-to-replace-colors-in-frm-files.222796/) | tools.html |
| [https://steamdb.info/app/38400/](https://steamdb.info/app/38400/) | index.html |
| [https://steamdb.info/app/38410/](https://steamdb.info/app/38410/) | index.html |
| [https://store.epicgames.com/en-US/p/fallout](https://store.epicgames.com/en-US/p/fallout) | index.html |
| [https://store.epicgames.com/en-US/p/fallout-2](https://store.epicgames.com/en-US/p/fallout-2) | index.html |
| [https://www.nexusmods.com/fallout2/mods/19](https://www.nexusmods.com/fallout2/mods/19) | tools.html |
| [https://www.nexusmods.com/fallout2/mods/45](https://www.nexusmods.com/fallout2/mods/45) | mods.html |
| [https://www.nexusmods.com/fallout2/mods/67](https://www.nexusmods.com/fallout2/mods/67) | mods.html |
| [https://www.nma-fallout.com/forums/fallout-general-modding.18/](https://www.nma-fallout.com/forums/fallout-general-modding.18/) | mods.html, tools.html |
| [https://www.nma-fallout.com/members/ardent.58592/](https://www.nma-fallout.com/members/ardent.58592/) | mods.html |
| [https://www.nma-fallout.com/members/magnus.53781/](https://www.nma-fallout.com/members/magnus.53781/) | mods.html |
| [https://www.nma-fallout.com/members/mib88.48653/](https://www.nma-fallout.com/members/mib88.48653/) | mods.html |
| [https://www.nma-fallout.com/members/sduibek.61380/](https://www.nma-fallout.com/members/sduibek.61380/) | mods.html |
| [https://www.nma-fallout.com/resources/bis-mapper.55/](https://www.nma-fallout.com/resources/bis-mapper.55/) | index.html, tools.html |
| [https://www.nma-fallout.com/resources/categories/fallout-1.2/](https://www.nma-fallout.com/resources/categories/fallout-1.2/) | mods.html |
| [https://www.nma-fallout.com/resources/categories/fallout-2.5/](https://www.nma-fallout.com/resources/categories/fallout-2.5/) | mods.html |
| [https://www.nma-fallout.com/resources/categories/utilities.7/](https://www.nma-fallout.com/resources/categories/utilities.7/) | tools.html |
| [https://www.nma-fallout.com/resources/f2wedit.99/](https://www.nma-fallout.com/resources/f2wedit.99/) | tools.html |
| [https://www.nma-fallout.com/resources/falche-fallout-1-editor.15/](https://www.nma-fallout.com/resources/falche-fallout-1-editor.15/) | tools.html |
| [https://www.nma-fallout.com/resources/fallout-2-proto-manager.73/](https://www.nma-fallout.com/resources/fallout-2-proto-manager.73/) | index.html |
| [https://www.nma-fallout.com/resources/fallout-dat-explorer-ii.140/](https://www.nma-fallout.com/resources/fallout-dat-explorer-ii.140/) | tools.html |
| [https://www.nma-fallout.com/resources/fallout-protomanager.126/](https://www.nma-fallout.com/resources/fallout-protomanager.126/) | tools.html |
| [https://www.nma-fallout.com/resources/fallout-v-1-3-5-patch-by-teamx-unofficial.53/](https://www.nma-fallout.com/resources/fallout-v-1-3-5-patch-by-teamx-unofficial.53/) | mods.html |
| [https://www.nma-fallout.com/resources/titanium-frm-browser-english.105/](https://www.nma-fallout.com/resources/titanium-frm-browser-english.105/) | tools.html |
| [https://www.nma-fallout.com/threads/announcement-whispering-winds.214400/](https://www.nma-fallout.com/threads/announcement-whispering-winds.214400/) | mods.html |
| [https://www.nma-fallout.com/threads/ardents-fallout-2-mod-announcement.190992/](https://www.nma-fallout.com/threads/ardents-fallout-2-mod-announcement.190992/) | mods.html |
| [https://www.nma-fallout.com/threads/cant-use-custom-made-elevator-from-elevator-ini-in-sfall-moddiers-folder.219495/](https://www.nma-fallout.com/threads/cant-use-custom-made-elevator-from-elevator-ini-in-sfall-moddiers-folder.219495/) | elevators.html |
| [https://www.nma-fallout.com/threads/dims-mapper-troubleshooting.220757/](https://www.nma-fallout.com/threads/dims-mapper-troubleshooting.220757/) | tools.html |
| [https://www.nma-fallout.com/threads/f2wedit.215841/](https://www.nma-fallout.com/threads/f2wedit.215841/) | tools.html |
| [https://www.nma-fallout.com/threads/fallout-2-savegame-editor.185130/](https://www.nma-fallout.com/threads/fallout-2-savegame-editor.185130/) | tools.html |
| [https://www.nma-fallout.com/threads/fallout-2-weapons-redone-v2-3.181694/](https://www.nma-fallout.com/threads/fallout-2-weapons-redone-v2-3.181694/) | mods.html |
| [https://www.nma-fallout.com/threads/fallout-dat-files.160366/](https://www.nma-fallout.com/threads/fallout-dat-files.160366/) | dat.html |
| [https://www.nma-fallout.com/threads/fallout-fixt-next-release-will-be-some-time-in-dec-2019.194562/](https://www.nma-fallout.com/threads/fallout-fixt-next-release-will-be-some-time-in-dec-2019.194562/) | mods.html |
| [https://www.nma-fallout.com/threads/fallout-yesterday.219083/](https://www.nma-fallout.com/threads/fallout-yesterday.219083/) | mods.html |
| [https://www.nma-fallout.com/threads/megamod-version-2-47-bug-reports-and-suggestions.212333/](https://www.nma-fallout.com/threads/megamod-version-2-47-bug-reports-and-suggestions.212333/) | mods.html |
| [https://www.nma-fallout.com/threads/new-tools-for-fallout-1-2.196393/](https://www.nma-fallout.com/threads/new-tools-for-fallout-1-2.196393/) | tools.html |
| [https://www.nma-fallout.com/threads/quantums-fallout-modding-how-to-videos.220015/](https://www.nma-fallout.com/threads/quantums-fallout-modding-how-to-videos.220015/) | index.html |
| [https://www.nma-fallout.com/threads/rpu-talking-heads-addon.220886/](https://www.nma-fallout.com/threads/rpu-talking-heads-addon.220886/) | mods.html |
| [https://www.nma-fallout.com/threads/teamx-documents-russian-to-english-translation.179561/](https://www.nma-fallout.com/threads/teamx-documents-russian-to-english-translation.179561/) | ai_txt.html, bio.html |
| [https://www.nma-fallout.com/threads/the-complete-fallout-1-2-artwork.191548/](https://www.nma-fallout.com/threads/the-complete-fallout-1-2-artwork.191548/) | index.html |
| [https://www.nma-fallout.com/threads/worldmap-quick-question.154894/](https://www.nma-fallout.com/threads/worldmap-quick-question.154894/) | msk.html |
