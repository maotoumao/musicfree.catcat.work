---
outline: deep
---

# FAQ – General

## Why can't I find a particular song? Does MusicFree support VIP tracks?

🙅‍ MusicFree itself **has no concept of VIP tracks**. Search behavior depends on **how the plugin implements it**. If you're using an example plugin, see the [example plugins disclaimer](https://github.com/maotoumao/MusicFreePlugins).

> These plugins are examples. They use publicly available APIs and filter out all VIP, paid, and preview tracks. Use them only for learning and reference, keep your use lawful and reasonable, and avoid any commercial use.<br /> **The example plugin repository has no plans to add anything that bypasses these restrictions.**

## Why can't some plugins import playlists or individual tracks?

For the same reason as above.

## Why are some songs missing when I import a playlist or an individual track?

For the same reason as above.

## Why won't a song play, or why does it play only in part?

**It's usually a plugin issue. Ask the plugin author to fix it.**

The same reason applies here. Check these cases as well:

1. If playback stops after one song while the mobile app is in the background, check whether background activity is allowed in your system settings.

2. If playback pauses on a particular song, the song may be unavailable and **Stop playback when a song fails** may be enabled on Android, or **When playback fails** may be set to **Pause playback** on desktop.

3. If neither of those explains it, the song's music source URL may be a dead link. Playback pauses automatically in that case.

4. If a song consistently plays only in part, it's probably a VIP preview track that the plugin failed to filter out.

5. If a song occasionally plays only a small part, the music source URL returned by the plugin may expire. Try playing the song again.

## Why do different audio qualities sound the same, or why can't I switch between them?

The same reasoning applies. The plugin determines which audio qualities are available. If a quality is missing, the app automatically substitutes a higher or lower one according to your settings.

## Can MusicFree support a particular audio quality?

The plugin determines which audio qualities are available. MusicFree defines four quality levels, and each plugin chooses which ones to support.


## Why does plugin installation fail?

When installing from a URL, enter a **link ending in `.json` or `.js`**, rather than pasting JSON. For a plugin hosted on GitHub, use the raw file URL instead of the link to the file's GitHub page.

If the URL is correct and points to a MusicFree plugin, a network error may be the cause. Try again later, or download the plugin and install it from a local file.

## What do the plugin list messages mean? <Since android="next" desktop="next" />

These messages appear when a plugin has trouble loading or running. Your playlists and other data aren't affected.

- **This plugin has failed x times in a row**: The plugin froze or crashed, so MusicFree interrupted it. It stays on and you can keep using it. The message disappears after the plugin runs successfully once. If the number keeps going up, update the plugin or contact its author.

- **Failed to load. Turn it off and on to retry**: The plugin took too long to load or couldn't be read. Turn it off and on in the plugin manager, or restart MusicFree.

- **Failed to parse plugin**: The plugin file has an error or uses something this version doesn't support. Update the plugin or contact its author.

## Some plugins stopped working after an update <Since android="next" desktop="next" />

MusicFree now runs plugins separately from the app. Plugins can no longer read or change the app's own data, and a frozen plugin no longer freezes the app. Most plugins are unaffected, but a few older ones need changes from their authors.

Update the plugin in the plugin manager first. If there's no update option, get the latest version from where you downloaded it. If it still doesn't work, contact its author and share the [Runtime environment](/en/plugin/runtime) page with them.

On Android, cookies that plugins saved automatically don't carry over, so plugins fetch them again when needed. Anything you entered in user variables is unaffected.

## Can I change the names of downloaded files?

On desktop, go to **Settings** → **Download** → **File name format** to change how downloaded files are named.

Android does not currently support changing the format. It uses “Song title - Artist”.

## Does MusicFree plan to charge or add ads?

There are no such plans, now or in the future. A GitHub star is enough 😈


## Is MusicFree on app stores affiliated with this project?

No. The project publishes releases only on GitHub and through the Yizhi Maotoumao WeChat Official Account.


## An effect pack fails to import

Each message has a different cause:

- **Not a valid effect pack** (on desktop: **Can't read this file**): The file isn't an `.mfeffect` pack or an Equalizer APO parameter file, or the pack's contents are invalid. Common cases:
  - For Equalizer APO, only the ParametricEQ format (with `Filter` lines) is supported, not GraphicEQ. Files with more than 20 enabled filters can't be imported either.
  - On Android, a WAV imported on its own is in an unsupported format (only 1, 2, or 4 channels, 16/24-bit PCM, or 32-bit float are supported).

- **Can't read this effect pack. You may need a newer app version.**: The pack may have been made for a newer version. Update MusicFree to the latest version and try again.

- **File is too large**: The pack is larger than 20 MB, or its unzipped contents exceed the limits. A WAV imported on its own is larger than 10 MB, or an Equalizer APO file is larger than 256 KB or has more than 1000 lines.

- **The pack is missing a required audio file**: A WAV file in the pack is missing, damaged, in an unsupported format, or larger than 10 MB. If only some presets in the pack have this problem, only those presets are skipped.

- **Audio exceeds 4 seconds**: WAV impulse responses can be at most 4 seconds long. Trim it and import again.

- **Download failed. Check your network.**: Downloading from a link failed. Check the link and your connection, then try again.

If the import confirmation says some presets will be skipped, only those presets have problems, and the rest import normally. For all limits, see [Effect pack development](/en/effect-pack/develop).

## Music gets quieter when effects are on

MusicFree may lower the overall volume when the equalizer or certain effects are on to prevent distortion. This is normal. You can turn up the system volume a little.
