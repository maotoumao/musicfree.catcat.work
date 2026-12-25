---
outline: deep
---

<style scoped>
    .img-container {
        width: 100%;
        display: flex;
        justify-content: center;
    }
    
    .img-container img {
        width: 50%;
    }

    @media (max-width: 640px) {
        .img-container img {
            width: 100%;
        }
    }

</style>

# Introduction to plugins

## Overview

Plugins are central to MusicFree. With no plugins installed, MusicFree works as a <strong>local music player</strong>. Install plugins to <strong>add your own music sources</strong>. This guide explains how to develop them.

All of the app's <strong>underlying music functions</strong>, including playback, search, album details, lyrics, and playlist imports, use <strong>plugins</strong>.

::: tip 💡
If a music source can't play a track or lacks a feature such as playlist import, the plugin is usually the cause.
:::

<strong>MusicFree decides when to call a plugin method and how to handle the data it returns.</strong> The plugin uses the inputs to fetch or process data in a specific format. Even local playback works by loading a special built-in plugin.

<div class="img-container"><img src="/img/plugin-framework.png" /></div>

## Prerequisites

Before developing a plugin, you should be familiar with:

- JavaScript or TypeScript (ES7 syntax)
- The CommonJS module format
- The npm package manager and how to use npm packages
- Build tools such as webpack or Parcel (optional)
- JSBridge (optional)

## How plugins work

#### What a plugin is

A plugin is a `CommonJS module` that **exports a specific data structure**. If you've built a frontend project and configured `webpack.config.js`, the development process may feel familiar.

A plugin exports two broad categories of configuration: **properties** that describe the plugin, such as its name and version, and **functions** that MusicFree calls as needed, such as a function to look up music sources.

Every app action, such as looking up a music source URL or searching, **maps to a function exported by the plugin**. For example, looking up a music source calls `getMediaSource`, and searching calls `search`.

Here's a simple plugin structure:

```javascript
module.exports = {
  /** Properties that describe the plugin */
  platform: "MusicFree 插件", // Plugin name
  version: "0.0.0", // Plugin version

  /** Functions the app calls when needed */
  getMediaSource: function (musicItem) {
    // Find the actual playback URL for a song from this music source.
    return {
      url: "https://", // Music source URL
    };
  },
};
```

#### Where plugin files are stored

MusicFree saves installed plugins as local JavaScript files.

On mobile, for example, the app stores plugins at `Android/data/{packageName}/files/plugins`.

MusicFree's package name is `fun.upup.musicfree`. If you open `Android/data/fun.upup.musicfree/files/plugins` in your phone's file manager, you'll find a series of `xxx.js` files.

<div class="img-container"><img src="/img/plugin-list.jpg" /></div>

To view a file's contents, change its extension to `.txt` and open it. Remember to change it back afterward.

<div class="img-container"><img src="/img/plugin-content.jpg" /></div>


The fields in `module.exports` correspond to fields used by the app. For example, `platform` is the plugin name, `version` is the version number, and `srcUrl`, if present, is the remote address used for updates.

Plugin loading is tied closely to this implementation. Unless an app based on MusicFree makes significant changes, it's likely to store plugins as **local files** at `Android/data/{packageName}/files/plugins`, where MusicFree can also load them.

:::tip Summary
Installed plugins are copied to a fixed path. On Android it's `Android/data/fun.upup.musicfree/files/plugins`. On Windows it's `C:\Users\{userName}\AppData\Roaming\MusicFree\musicfree-plugins`.
:::

#### How plugins are installed

During installation, MusicFree first checks whether a plugin with the same name is already installed. It treats plugins with an identical `platform` value as the same plugin.

Next, MusicFree compares the `version` values. If the installed plugin has a higher version number than the one you're installing, installation fails.

Version numbers follow a format like `1.2.3`. MusicFree compares the parts from left to right, so `1.2.4 > 1.2.3` and `2.0.0 > 1.99.99`. **To install an older version, first uninstall the newer version.** You can also skip this check by enabling **Let older plugins replace newer ones** on Android or **Skip version check** on desktop.

If those checks pass, MusicFree installs the plugin by writing a `js` file to the plugin folder. To avoid conflicts, Android uses a hash of the plugin contents as the filename, while desktop **generates the filename at random**.


## Lifecycle

When MusicFree loads a plugin, it runs the top-level code and reads plugin information and methods from `module.exports`. At startup, the desktop app can use cached information for unchanged plugins without running their code.

Plugins run in a [JavaScript runtime](/en/plugin/runtime) separate from the app. MusicFree may recreate plugin instances. Use [plugin storage](/en/plugin/runtime#storage) for data you need to keep.

In version 1.0.2 and earlier, Android plugins shared the app's JavaScript environment and desktop loaded all plugins at startup.

::: warning
Plugins can make network requests. Only install plugins from sources you trust.
:::

## Develop a plugin

Use any development approach, as long as the result is a `CommonJS module` that `exports the MusicFree plugin protocol`.

To get started, build your plugin using [this template](https://github.com/maotoumao/MusicFreePluginTemplate). When development is complete, run:

```bash
npm run build
```

Then install `dist/plugin.js`.

You can also adapt the [example plugins](https://github.com/maotoumao/MusicFreePlugins). The installable files in the example repository are in the `dist` folder.


## Debug a plugin

You can call plugin methods in Node.js to check their return values. Test networking and storage in the app.

When debugging in Node.js, install any built-in npm packages the plugin uses, such as `axios`. If the plugin uses `env` (for example, `env.getUserVariables()`), mock a global `env` before importing the plugin:

```javascript
global.env = {
  getUserVariables: () => ({ test1: "测试值" }),
  appVersion: "1.0.0",
  os: "android",
  lang: "zh-CN",
  // Host capabilities. To test the unsupported case, remove the relevant entry or the entire capabilities object.
  capabilities: { structuredLyric: true },
};
const plugin = require("./plugin.js");
```

`env.capabilities` declares which features the client supports. It currently has one entry, `structuredLyric`, for [structured / word-by-word lyrics](/en/plugin/protocol#structured-lyric). The object is static and read-only. The client version determines its contents, regardless of user settings. Older clients omit this field, so **a missing capability means the feature is unsupported**. Check for support with `env.capabilities?.structuredLyric === true`. See [Host capabilities (env.capabilities)](/en/plugin/protocol#env-capabilities) for details.


::: danger
Plugins can import third-party packages such as lodash, but they must be <span style="color: var(--vp-c-danger-1)">pure JavaScript libraries</span>. Packages with native dependencies won't work.
:::



---

Next, skim [Basic media types](/en/plugin/basic-type) to learn about the common data structures used in plugins. Then you can start building a plugin using the protocol.