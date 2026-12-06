---
outline: deep
---

# FAQ – Desktop


## “Entry point not found” on Windows 7, 8, or 8.1

Newer Electron versions no longer support Windows 7, 8, or 8.1. MusicFree provides a separate build for these systems using an older Electron version, with no guarantee of how well it will run.

Use the `...-legacy-setup.exe` installer on Windows 7, 8, or 8.1.

:::danger
On Windows 10 or 11, either `setup.exe` works, **but the build without `legacy` is recommended and may work better**.

Avoid switching between the two builds when installing, as you may lose data.
:::

## How do I install theme packs?

Newer versions have a built-in theme marketplace. Go to **Theme Gallery** → **Theme Marketplace** and select a theme to install.

For local theme packs, see [Install theme packs](/en/usage/pc/install-theme).


## How do I apply an action to multiple songs?

In a playlist, hold `Shift` to select a range of songs, then right-click. You can also hold `Ctrl` (`⌘` on Mac) to select songs individually or press `Ctrl + A` (`⌘ + A` on Mac) to select all songs before right-clicking.


## “The file is damaged” on a Mac with an Apple M-series chip

After installing MusicFree, open Terminal and enter:

```
xattr -r -d com.apple.quarantine /Applications/MusicFree.app
```

Press Enter. You can now open MusicFree.
