---
outline: deep
---

# Use sound effects

::: tip Version requirement
Sound effects will be available in the next release of MusicFree for Android and desktop (Windows / macOS / Linux). Earlier versions don't have this feature.
:::

Sound effect settings let you adjust the equalizer, choose an effect, and import effect packs made by others. Choosing **Flat** for the equalizer and **None** for effects turns sound effects off, and music plays as recorded.

![](/public/img/mobile-audio-effect-en.png)

## Android

On Android, the new sound effect settings replace the old system equalizer. Your previous equalizer settings are migrated when you update, though custom curves on some devices may be reset.

### Open sound effect settings

- Go to **Settings**, then tap **Sound Effects** under **Playback**.

- Or tap **Effects** below the cover on the Now Playing screen to open a quick panel. There you can switch the equalizer preset and effect. Tap **Open mixer** for the full settings. On short windows (such as in landscape), this entry is in the **More** menu at the top right of the Now Playing screen, as **Sound Effects**.

By default it's **Flat** with **None**, so no effects are applied. The export button in the top-right corner saves the current equalizer preset or effect as an effect pack and opens the system share sheet. The page has three tabs: **Equalizer**, **Effects**, and **Effect packs**.

### Equalizer

The equalizer has 10 bands (31 Hz – 16 kHz), each adjustable from -12 to +12 dB.

- At the top, choose one of 12 presets or **Custom**, which comes last: Flat, Pop, Rock, Classical, Jazz, Dance, Folk, Heavy Metal, Hip Hop, Vocal, Bass, and Treble. Tap the grid button to the right of the presets to see them all. When opened from the Now Playing quick panel, tapping **Custom** again while it's selected takes you to the mixer.

- Drag a slider up or down to adjust its band. Dragging switches to **Custom**. Double-tap a slider to reset that band to 0.

- To set all bands back to 0, choose **Flat**.

EQ presets imported from an effect pack or an Equalizer APO file can't be adjusted band by band. To adjust manually, switch back to **Custom** first.

### Effects

- **Built-in effects** include 11 effects:

  | Effect | Description |
  | --- | --- |
  | Bass Boost | Boosts the low end of kick drums and bass |
  | Vocal Boost | Brings vocals forward and cuts low-end muddiness |
  | Clarity | Brightens the highs while preserving detail |
  | Wide Stereo | Widens the stereo image |
  | Crossfeed | Gently blends the left and right channels |
  | Night Mode | Evens out loud and quiet parts and softens the bass |
  | Concert | Recreates the space and reverb of a live show |
  | Studio | Simulates reflections in a small room |
  | Karaoke | Adds a clear echo to vocals |
  | Hall | Simulates the long reverb of a hall |
  | 3D Surround | Widens the soundstage and adds depth |

- **Imported effects** come from effect packs. Tap **Manage** to go to the effect packs tab.

- Choose **None** to apply only the equalizer.

After choosing an effect, if it can be adjusted, tap **Adjust** below to change its settings (such as intensity, width, or space). **Restore defaults** resets them, and **Export** saves the current effect as an effect pack and shares it.

### Effect packs

On the **Effect packs** tab, tap **Import**, then choose **Import from file** or **Import from link**. Supported files:

- MusicFree effect packs (`.mfeffect`), which can contain several EQ presets and effects.

- Equalizer APO parameter files (`.txt`, ParametricEQ format, such as headphone correction files from AutoEq). They appear as equalizer presets.

- Impulse responses (`.wav`, up to 4 seconds). They appear under **Imported effects**.

Tapping an effect pack install link on a web page (starting with `musicfree://effect/`) also downloads the pack and starts the import.

Before importing, a confirmation shows how many presets will be imported and how many will be skipped, and lists some of them. Importing a pack that's already installed replaces the installed version.

Tap **⋮** next to an effect pack to export one of its presets (to send or save it through the system share sheet), or tap **Delete effect pack**. After deletion, an EQ preset in use from that pack switches back to Custom, and an effect in use switches to None.

## Desktop

### Open the sound effects page

- Go to **Settings** → **Playback**, find **Sound Effects**, and click **Open**.

- Or click the sound effects button (slider icon) on the right side of the player bar.

Choosing **Flat** for the equalizer and **None** for effects turns sound effects off.

### Equalizer

As on Android, there are 10 bands and 12 presets, plus **Custom**. Drag a slider to adjust it, or double-click it to reset it to 0. To set all bands back to 0, choose **Flat**. **Export** next to the page title saves the current equalizer as an effect pack.

### Effect presets

Choose **None**, one of the 11 built-in effects, or an imported effect. If the effect can be adjusted, you can then change its settings. **Restore defaults** resets them, and **Export** saves the current effect as an effect pack.

### Effect packs

Click **Import effect pack** and choose an `.mfeffect` pack or an Equalizer APO parameter file (`.txt`). You can also drag a pack into the window. On Windows and macOS, you can also open `.mfeffect` files with MusicFree directly. Clicking an effect pack install link on a web page (starting with `musicfree://effect/`) also imports the pack. The Windows portable version doesn't handle these links, so download the pack and import it from the file instead. You'll always be asked to confirm before anything is imported.

You can export presets from an installed pack or delete the whole pack. After deletion, any of its presets in use are turned off.

## Make your own effect pack

See [Effect pack development](/en/effect-pack/develop) for the file structure and limits.
