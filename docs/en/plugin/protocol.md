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

# Plugin protocol

This section describes the data structure of a standard MusicFree plugin: the fields on the object exported through `module.exports`.

:::details Complete example

```javascript
module.exports = {
  // Plugin name
  platform: "某插件",
  // Plugin author
  author: "插件作者",
  // Plugin version
  version: "0.0.0",
  // Plugin update URL
  srcUrl: "https://example.catcat.work/xxx.js",
  // Supported search types
  supportedSearchType: ["music", "album", "artist", "playlist"],
  // Help text
  hints: {
    importMusicItem: [
      "1. When importing a track, enter a URL in the xxx format.",
      "2. Second note about importing a track.",
    ],
    importPlaylist: [
      "1. When importing a playlist, enter a URL in the xxx format.",
      "2. Second note about importing a playlist.",
    ],
  },
  // Search
  async search(query, page, type) {
    // Search implementation
  },
  // Get the actual playback URL for a song
  async getMediaSource(mediaItem, quality) {
    // ...
  },
  // Get song details
  async getMusicInfo(musicItem) {
    // ...
  },
  // Get lyrics
  async getLyric(musicItem) {
    // ...
  },
  // Get album details
  async getAlbumInfo(albumItem, page) {
    // ...
  },
  // Get playlist details
  async getPlaylistInfo(playlistItem, page) {
    // ...
  },
  // Get an artist's works
  async getArtistWorks(artistItem, page, type) {
    // ...
  },
  // Import a track
  async importMusicItem(urlLike) {
    // ...
  },
  // Import a playlist
  async importPlaylist(urlLike) {
    // ...
  },
  // List charts
  async getTopLists() {
    // ...
  },
  // Get chart details
  async getTopListDetail(topListItem, page) {
    // ...
  },
  // Get recommended playlist tags
  async getRecommendPlaylistTags() {
    // ...
  },
  // Get all playlists for a tag
  async getRecommendPlaylistsByTag(tag, page) {
    // ...
  },
  // Get comments on a song
  async getMusicComments(musicItem, page) {
    // ...
  }
};
```

:::

## Plugin properties

Plugin properties describe the plugin. The fields below are **required unless otherwise noted**.

### Plugin name (platform)

Use any valid string. The name uniquely identifies the plugin, so plugins with the same name are treated as one. The reserved name `"本地"` (“Local”) prevents the plugin from being installed.
::: details 🌰 Example

```javascript
module.exports = {
  // Plugin name
  platform: "某插件",

  // ... Other fields
};
```

:::

### Plugin author (author) <Badge type="tip" text="Optional" />

The plugin author. This optional field is for display only.

::: details 🌰 Example

```javascript
module.exports = {
  // Plugin author
  author: "某位大佬",

  // ... Other fields
};
```

:::

### Plugin version (version) <Badge type="tip" text="Optional" />

The plugin version. It defaults to `"0.0.0"` if omitted.

Use [semantic versioning](https://semver.org/lang/zh-CN/). MusicFree uses this field to compare versions when deciding whether to install or update a plugin.

::: details 🌰 Example

```javascript
module.exports = {
  // Plugin version
  version: "0.0.0",

  // ... Other fields
};
```

:::

### Compatible Android app version (appVersion) <Badge type="danger" text="Deprecated" /> <Badge type="tip" text="Optional" />

You don't need to set this field. Newer Android and desktop versions ignore it.

Android 1.0.2 and earlier check this field. If the range you set doesn't include the user's app version, the plugin may not install or work.

::: details 🌰 Example

```javascript
module.exports = {
  // Compatible Android app version
  appVersion: ">0.0.0",

  // ... Other fields
};
```

:::

### Plugin update URL (srcUrl) <Badge type="tip" text="Optional" />

An optional URL that points directly to the plugin's `js` file, for example `http://xxxx.js`.

::: tip
When this field is set, the plugin page shows an **Update Plugin** button.

Clicking **Update Plugin** fetches the file at `srcUrl` and compares its `version` with the installed version. If the remote plugin's contents have changed and its version is `>=` the installed version, MusicFree replaces the installed plugin with it. Automatic updates follow the same rule.

Desktop 1.0.2 and earlier update the plugin only if the remote version is `>` the installed version, so increase the version number with each release.

On Android, when you install a plugin from a link, MusicFree gives that link priority as the update URL.
:::

::: details 🌰 Example

```javascript
module.exports = {
  // Plugin update URL
  srcUrl:
    "https://gitee.com/maotoumao/MusicFreePlugins/raw/v0.1/dist/xxx/index.js",

  // ... Other fields
};
```

:::

### Primary key (primaryKey) <Badge type="danger" text="Deprecated" /> <Badge type="tip" text="Optional" />

Omit this field. Recent versions of MusicFree no longer use it.

The primary key lists fields that plugin methods typically require. This optional field is an array of strings and defaults to `["id"]`.

If a third-party source needs fields besides `id` to locate a resource, add them to the primary key array.

::: details 🌰 Example

Suppose media from source `A` needs an `aid` in addition to its `ID` to identify it uniquely. The base type for media from source `A` might look like this:

```typescript
interface IMusicItemA extends IMusicItem {
  // ... All MusicItem properties

  // Additional aid field
  aid: string;
}
```

In this case, configure the plugin as follows:

```javascript
module.exports = {
  // Media primary key
  primaryKey: ["id", "aid"],

  // ... Other fields
};
```

:::

### Cache policy (cacheControl) <Badge type="danger" text="Deprecated" /> <Badge type="tip" text="Optional" />

Omit this field and set the music source URL's lifetime with `maxAge` in the return value of [Get the music source](#get-media-source).

The plugin's cache policy can be `no-cache`, `no-store`, or `cache`. It mainly applies to the results of `getMediaSource`, and caching is limited to plugin results rather than the music files. For compatibility with older plugins, these rules apply when the return value of `getMediaSource` has no `maxAge`:

- `cache`: Cache the music source URL indefinitely, equivalent to `maxAge: -1`.
- `no-store`: Always fetch a fresh music source URL, equivalent to `maxAge: 0`.
- `no-cache` or omitted: Cache for the default lifetime of 10 minutes.

### Help text (hints) <Badge type="tip" text="Optional" />

Optional help text shown in certain situations, such as when importing a playlist.

This field is an object with the following keys:

| Key | Value type | Description |
| :----------------: | :--------: | :-----------------------------: |
| `importPlaylist` | `string[]` | Help text in the playlist import panel or dialog. The older `importMusicSheet` key is still supported. |
| `importMusicItem` | `string[]` | Help text in the track import panel or dialog. |

::: details 🌰 Example

```javascript
module.exports = {
  hints: {
    // Help text in the playlist import panel
    importPlaylist: [
      "Playlist import requires XXX.",
      "One more thing: playlist import requires XXX.",
    ],
    // Help text in the track import panel
    importMusicItem: [
      "Track import requires XXX.",
      "One more thing: track import requires XXX.",
    ],
  },

  // ... Other fields
};
```

:::

### User variables (userVariables) <Badge type="tip" text="Optional" />

Defines variables that users can set for the plugin to use.

This field is an array of objects with the following keys:

| Key | Value type | Description |
| :-----: | :------: | :--------------------------------: |
| `key` | `string` | The variable key. |
| `name` | `string` | Optional display name in the app panel. If omitted, the app displays `key`. |
| `hint` | `string` | Optional help text in the input field. |

Once defined, call `env.getUserVariables()` in the plugin to get the user-entered values.

::: tip
The client supplies an `env` object to the plugin. It provides `env.getUserVariables()` for user-entered values and `env.capabilities` for checking which features the client supports. See [Host capabilities (env.capabilities)](#env-capabilities).
:::

::: details 🌰 Example

Define the variables in the plugin like this:

```javascript
module.exports = {
  userVariables: [
    {
      key: "test1",
      name: "Variable 1",
      hint: "Enter variable 1",
    },
    {
      key: "test2",
    },
  ],

  // ... Other fields
};
```

Here's what the plugin's user variables panel looks like in Plugin Manager:

<div class="img-container"><img src="/img/user-variables.jpg" /></div>

You can call `env.getUserVariables()` anywhere in the plugin:

```javascript

function someFunc(){
  const userVariables = env.getUserVariables(); // Returns { test1: "", test2: "" }
}

module.exports = {
  userVariables: [
    {
      key: "test1",
      name: "Variable 1",
      hint: "Enter variable 1",
    },
    {
      key: "test2",
    },
  ],

  // ... Other fields
};
```
:::

### Supported search types (supportedSearchType) <Badge type="tip" text="Optional" /> {#supported-search-types}

This field describes the search types supported by the plugin's `search` method.

It is an array of the `type` values the `search` method supports: `"music", "playlist", "album", "artist", "lyric"`.

::: tip
- If you set this field, MusicFree assumes that `search` supports only the listed types.

- If you omit it, MusicFree assumes that `search` supports all types.
:::

::: warning
Older versions used `"sheet"` as the playlist search type. Newer versions use `"playlist"`. For compatibility with older plugins:

- If the array contains `"sheet"`, MusicFree passes `"sheet"` as the `type` when searching for playlists.
- If the array contains `"playlist"`, MusicFree passes `"playlist"` as the `type` when searching for playlists.
- If the field is omitted, MusicFree passes `"playlist"` first. If that fails or finds no playlists, it tries `"sheet"` and remembers whichever works until the app restarts.

Desktop 1.0.2 and earlier pass only `"sheet"` when the field is omitted, so we recommend setting it.
:::

::: details 🌰 Example
```javascript
module.exports = {
  supportedSearchType: ["music", "album", "playlist", "artist", "lyric"]
  // ... Other fields
};
```
:::


## Plugin functions

> Before you start, you can read about function types in the [TypeScript documentation](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html#functions).

A plugin's exported functions define what it can do, such as fetching data. **Every function is optional.** Omit a function if the plugin doesn't implement the corresponding feature.

::: tip
If a plugin omits a function, the UI may behave in one of these ways:

- The feature is unavailable. For example, clicking a song may fail to start playback.
- The plugin is hidden for that feature. For example, search results omit the plugin if it doesn't export `search`, and charts are hidden if it doesn't export `getTopLists`.
  :::

Plugin functions are generally **asynchronous** and return a `Promise`. A return type of `Promise<T>` below means the async function must return a value of type `T`.

For example, a plugin function `pluginMethod` that takes no arguments and returns `Promise<string>` can be written like this:

```javascript
// Example plugin function
async function pluginMethod() {
  return "字符串";
}
```

### Search (search) {#search-search}

Optional. MusicFree calls this function when the user searches, pulls down to refresh, or reaches the bottom of the search results.

::: warning
- If the plugin omits `search`, it won't appear on the app's search results page.

- If the plugin defines supported search types in `supportedSearchType`, `search` only handles the listed types.
:::

::: details Function signature

```javascript
type SupportMediaType = 'music' | 'album' | 'artist' | 'playlist' | 'lyric';
type SupportMediaItem = {
    music: IMusicItem;
    album: IAlbumItem;
    artist: IArtistItem;
    playlist: IPlaylistItem;
    lyric: IMusicItem;
};
interface ISearchResult<T extends SupportMediaType> {
    isEnd?: boolean;
    data: SupportMediaItem[T][];
}

/** Search function signature */
type search = <T extends SupportMediaType>(
    query: string,
    page: number,
    type: T,
) => Promise<ISearchResult<T>>
```

:::

**Parameters**

- Inputs:

The function takes three parameters:

| Parameter | Type | Description |
| :-----: | :-----------------------------------------: | :--------------------------------------------------------------------- |
| `query` | `string` | Search keyword |
| `page` | `number` | Page number, starting at `1` |
| `type` | `"music" \| "album" \| "artist" \| "playlist" \| "lyric"` | One of the five search types listed here.<br/> They correspond to songs, albums, artists, playlists, and lyrics, respectively.<br/> Older versions used `"sheet"` for playlists. See [Supported search types](#supported-search-types). |

- Return value

The function returns a `Promise` that resolves to an object with these fields:
| Key | Type | Description |
| :-------------: | :-----------: | :---- |
| `isEnd` | `boolean` | Whether the search has reached the last page. `true` means this is the last page.<br /> Defaults to `true` if omitted. |
| `data` | `IMediaItem[]` | The type of `data` depends on the input `type`.<br/> For `music`, it is `IMusicItem[]`.<br /> For `album`, it is `IAlbumItem[]`.<br /> For `artist`, it is `IArtistItem[]`.<br /> For `playlist`, it is `IPlaylistItem[]`.<br/> For `lyric`, it is `IMusicItem[]`. |

::: tip
MusicFree automatically sets `platform` to the plugin name on every item in the `data` array, regardless of its type.

Any `platform` value the plugin puts on an item in `data` is ignored.
:::

::: warning
You can add any serializable fields to search results or basic media types. MusicFree passes these fields to methods such as `getMediaSource`. Use a consistent set of extra fields alongside the basic media type to avoid incompatibilities.
:::

::: details 🌰 Example
Check what type the user searched for and return the corresponding results:

```typescript
module.exports = {
  // Search
  async search(query, page, type) {
    // Search for songs
    if (type === "music") {
      return {
        isEnd: true,
        data: [], // Array of MusicItem values
      };
    }
    // Search for albums
    else if (type === "album") {
      return {
        isEnd: true,
        data: [], // Array of AlbumItem values
      };
    }
    // Search for playlists
    else if (type === "playlist") {
      return {
        isEnd: true,
        data: [], // Array of PlaylistItem values
      };
    }
    // Search for artists
    else if (type === "artist") {
      return {
        isEnd: true,
        data: [], // Array of ArtistItem values
      };
    }
    // Search for lyrics
    else if (type === "lyric") {
      return {
        isEnd: true,
        data: [], // Array of MusicItem values
      };
    }
  },
};
```

:::

### Get the music source (getMediaSource) {#get-media-source}

Returns the actual playback URL for a song. This function is optional.

MusicFree calls it when the user plays or downloads a song.

::: warning
During playback, MusicFree calls `getMediaSource` for each quality in turn. If it is omitted or yields no usable source, MusicFree then tries `source[q]` <Since desktop="1.0.2" /> and `qualities[q].url` of the input `mediaItem` for each quality, and finally the top-level `url`, when available.

The second parameter of `getMediaSource` specifies the audio quality. If you ignore it, every quality will sound the same in the app. If you return a music source only for certain qualities, only those qualities will be available.
:::

::: warning
If the requested quality is unavailable (the function returns `null` or throws), MusicFree calls the function again with a higher or lower quality according to the user's settings. It keeps trying until it finds a valid quality or playback or download fails. On failure, the user's settings determine whether to skip the song or pause playback.
:::

::: details Function signature

```javascript
interface IMediaSourceResult {
  /** Headers required to request the URL */
  headers?: Record<string, string>;
  /** User agent required to request the URL */
  userAgent?: string;
  /** Music source (may be omitted when embedded in MusicItem.source, but only sources with a non-empty url are usable) */
  url?: string;
  /** Music source URL lifetime in seconds */
  maxAge?: number;
  /** Actual audio quality returned */
  quality?: "low" | "standard" | "high" | "super";
  /** File size in bytes */
  size?: number;
  /** Integrated loudness (LUFS) */
  loudness?: number;
  /** Peak level (dBFS) */
  peak?: number;
}

// Music source function signature
type getMediaSource = (
  mediaItem: IMusicItem,
  quality?: "low" | "standard" | "high" | "super"
) => Promise<IMediaSourceResult | null>;
```

:::

**Parameters**

- Inputs:

The function takes two parameters:

| Parameter | Type | Description |
| :---------: | :----------------------------------------: | :-------------------------------------------------------------------------------------------------- |
| `mediaItem` | `IMusicItem` | The media item to look up, of type `IMusicItem` |
| `quality` | `"low" \| "standard" \| "high" \| "super"` | One of the four audio quality levels listed here.<br/> They correspond to low, standard, high, and very high quality, respectively. The user's settings determine the default. |

- Return value

The function returns a `Promise` that resolves to an object with these fields:
| Key | Type | Description |
| :-------------: | :-----------: | :---- |
| `url` | `string` | The actual media URL |
| `headers` | `Record<string, string>` | Extra headers needed to request the actual URL. Omit if none are required. |
| `userAgent` | `string` | <Since desktop="1.0.2" /> User agent needed to request the actual URL. If `headers` already contains `User-Agent` (case-insensitive), that value wins; otherwise this value is used. |
| `maxAge` | `number` | <Since desktop="1.0.2" /> How long, in seconds, the music source URL can be reused. `0` disables caching and fetches a fresh URL each time. A negative value means the URL remains valid indefinitely. The default is 10 minutes. `Infinity` is the same as indefinitely. This is an upper bound on reusing the URL after playback resolution: MusicFree may reuse it within this time or fetch a fresh one sooner, and results such as quality fallbacks are not guaranteed to be reused. If the URL expires, use its actual lifetime. |
| `quality` | `string` | Actual audio quality returned. Optional. |
| `size` | `number` | <Since desktop="1.0.2" /> Audio file size in bytes. Optional. |
| `loudness` | `number` | Integrated loudness in LUFS. Optional. See [Loudness and peak](#loudness-peak). |
| `peak` | `number` | Peak level in dBFS. Optional. See [Loudness and peak](#loudness-peak). |

#### Loudness and peak <Since android="1.0.2" desktop="1.0.2" /> {#loudness-peak}

`loudness` and `peak` are optional and describe only the audio itself. They are independent, so you can provide just one. MusicFree currently only validates them and passes them along with the resolved music source. They are not used for playback processing yet. Both fields accept only finite numbers within the accepted range.

- `loudness`: Integrated loudness of the whole song, measured per ITU-R BS.1770 on the decoded audio at `url`, in LUFS, using the original channel layout. Omit it if unknown, and do not use a placeholder such as `0`. MusicFree accepts `-70` to `0` and treats values outside that range as unknown, so you do not need to clamp it.
- `peak`: The maximum peak across all channels over the whole song, in dBFS. A true peak (dBTP) is preferred, but a sample peak is acceptable. `0` means a measured full-scale peak, not unknown. Omit it if unknown. MusicFree accepts `-60` to `+6` and treats values outside that range as unknown, so you do not need to clamp it.

If your data is in another form, convert it like this:

| What you have | What to fill in |
| :--- | :--- |
| Absolute integrated loudness (LUFS / LKFS, measured per BS.1770) | Use it directly as `loudness` |
| ReplayGain 2.0 track gain (reference -18 LUFS) | `loudness = -18 - gain` |
| Opus `R128_TRACK_GAIN` (Q7.8 fixed point, reference -23 LUFS, relative to the header output gain) | If the header output gain is already applied: `loudness = -23 - R128_TRACK_GAIN / 256` |
| A relative gain with a known reference level R, **and** you have confirmed it was measured per BS.1770, defined as `R - L`, and not clipped or otherwise processed | `loudness = R - gain` |
| ReplayGain 1.0 (same tag names as 2.0 but a different algorithm), an unknown reference level, or a clipped gain (for example 0 for every loud track) | Omit |
| Linear peak p (p > 0, may exceed 1) | `peak = 20 * log10(p)` |
| Linear peak of 0, silence, unknown, or a result outside the accepted range | Omit |
| A peak already in dBFS / dBTP | Use it directly as `peak` |

The same fields work on each quality entry in `MusicItem.source` (for example, embedded in search results):

```javascript
// Return value of getMediaSource
return {
  url: "https://example.catcat.work/song.flac",
  quality: "super",
  loudness: -9.4,
  peak: -0.3,
};

// Embedded in a search result
{
  id: "123",
  title: "...",
  source: {
    standard: { url: "https://example.catcat.work/song.mp3", loudness: -9.6, peak: -0.8 },
    super: { url: "https://example.catcat.work/song.flac", loudness: -9.4, peak: -0.3 },
  },
}
```

Both are measured on the whole decoded song, before any playback gain, effects, or downmix. Peak levels can differ between qualities (especially lossy ones), so measure each separately. Loudness can be shared across qualities of the same master.

::: details 🌰 Example
Use the requested audio quality to look up and return the actual music source:

```javascript
const axios = require("axios");

// Get the music source
module.exports = {
  async getMediaSource(mediaItem, quality) {
    // Look up the music source for the media item.
    const fakeResult = (
      await axios.get("https://example.catcat.work/getMediaUrl", {
        params: {
          id: mediaItem.id,
          quality: quality,
        },
      })
    ).data;

    // Convert the response to the plugin protocol's return format.
    return {
      url: fakeResult.sourceUrl,
    };
  },
};
```

:::

### Get song details (getMusicInfo)

Optional. MusicFree calls this function when the user plays a song.

::: tip
When playback starts, MusicFree first calls `getMediaSource` for the music source, then `getMusicInfo` for the full song details.<br/> For example, use it to fill in album artwork missing from a search result.
:::

::: details Function signature

```javascript
// Song details function signature
type getMusicInfo = (
  musicBase: MediaBase
) => Promise<Partial<IMusicItem> | null>;
```

:::

**Parameters**

- Inputs:

The function takes one parameter:

| Parameter | Type | Description |
| :---------: | :----------: | :----------------------------------------- |
| `musicItem` | `IMusicItem` | The song to look up, of type `IMusicItem` |

- Return value

The function returns a `Promise<Partial<IMusicItem>>` that resolves to some or all of the fields for the input `musicItem`. MusicFree merges these with the existing song information, keeping `platform` and `id` as they were.

::: details 🌰 Example

```javascript
module.exports = {
  // Other properties or methods...

  async getMusicInfo(musicItem) {
    // Look up details for the song.
    return {
      artwork: "https://example.catcat.work/coverimage.png",
    };
  },
};
```

:::

### Get lyrics (getLyric)

Optional. MusicFree calls this function when the song changes and to fetch the lyrics for lyric search results.

You can return lyrics in either or both of these forms.

- **Line-level lyrics** use the `rawLrc`, `translation`, and `romanization` strings. Each can contain standard line-level LRC or plain text. All client versions can display line-level lyrics.
- **Structured lyrics** <Since android="1.0.1" desktop="1.0.1" /> use the `lines` array, which can include word-by-word timing, translations, romanization, singer identifiers, and background vocals. See [Structured / word-by-word lyrics](#structured-lyric) below.

::: details Function signature

```typescript
interface ILyricSource {
  /** Original lyrics in standard line-level LRC or plain text */
  rawLrc?: string;
  /** Translation in standard line-level LRC or plain text */
  translation?: string;
  /** Romanization in standard line-level LRC or plain text (new) */
  romanization?: string;
  /** Structured lyrics (new). Takes precedence when valid. */
  lines?: RawLyricLine[];
  /** @deprecated Lyrics URL from the old protocol. Use rawLrc instead. */
  lrc?: string;
}

/** A lyric line contains the time range of one sung phrase and its text in different forms. */
interface RawLyricLine {
  /** Start time in milliseconds from the start of the track. Required. */
  start: number;
  /** End time in milliseconds from the start of the track. Omit if unknown. */
  end?: number;
  /** Original lyrics. Required. */
  original: RawLyricText;
  /** Translation */
  translation?: RawLyricText;
  /** Romanization (can use scripts other than the Latin alphabet) */
  romanization?: RawLyricText;
  /** Opaque singer identifier. Equal identifiers indicate the same singer. */
  voice?: string;
  /** Whether this line is a background vocal (harmonies or overlapping phrases) */
  isBackground?: boolean;
}

/** A whole string or an array of timed fragments, used for the original, translation, and romanization. */
type RawLyricText = string | RawLyricSegment[];

interface RawLyricSegment {
  /** Start time in milliseconds from the start of the track */
  start: number;
  /** End time in milliseconds from the start of the track. Omit if unknown. */
  end?: number;
  /** Text for this fragment. Join the fragments in order to get the full text. */
  text: string;
}

// Lyrics function signature
type getLyric = (musicItem: IMusicItem) => Promise<ILyricSource | null>;
```

:::

**Parameters**

- Inputs:

The function takes one parameter:

| Parameter | Type | Description |
| :---------: | :----------: | :----------------------------------------- |
| `musicItem` | `IMusicItem` | The song to look up, of type `IMusicItem` |

- Return value

The function returns a `Promise` that resolves to an object with these fields:
| Key | Type | Description |
| :-------------: | :-----------: | :---- |
| `rawLrc` | `string` | Original lyrics as timestamped text, such as `[00:00.00] First Lyric`, or plain text without timestamps |
| `translation` | `string` | Translation as timestamped text, such as `[00:00.00] 第一句歌词`, or plain text without timestamps |
| `romanization` | `string` | <Since android="1.0.1" desktop="1.0.1" /> Phonetic rendering, such as rōmaji or pinyin. Uses the same format as `translation`. |
| `lines` | `RawLyricLine[]` | <Since android="1.0.1" desktop="1.0.1" /> Structured lyrics that can include word-by-word timing. See [Structured / word-by-word lyrics](#structured-lyric). |
| `lrc` | `string` | <Badge type="danger" text="Deprecated" /> Lyrics file URL from the old protocol. Support varies by client. Use `rawLrc` instead. |

Use only standard line-level LRC or plain text in `rawLrc`, `translation`, and `romanization`. Omit inline timestamps such as `<00:01.00>` and use `lines` for word-by-word timing.

::: warning
Older clients ignore `lines` and `romanization`. Older Android versions only read `rawLrc` and `translation` and treat a song as having no lyrics if `rawLrc` is missing. Returning `rawLrc` as a fallback is recommended even when you return `lines`.
:::


::: details 🌰 Example
Get the lyrics for a song:

```javascript
module.exports = {
  // ...

  async getLyric(musicItem) {
    return {
      rawLrc: "[00:00.00] First Lyric", // Lyrics as text
      translation: "[00:00.00] 第一句歌词", // Translation as text
    };
  },
};
```

:::

#### Structured / word-by-word lyrics (lines) <Since android="1.0.1" desktop="1.0.1" /> {#structured-lyric}

Add `lines` to the result if your music source provides timing for individual characters or words, or if you want to identify different singers in a duet or mark background vocals.

::: tip
Android and desktop support structured lyrics starting with version `1.0.1`. Earlier versions ignore `lines` and display only line-level lyrics.
:::

Each element of the `lines` array is a `RawLyricLine`. It describes the time range of one sung phrase and contains the original lyrics, translation, and romanization for that phrase.

| Key | Type | Description |
| :-------------: | :-----------: | :---- |
| `start` | `number` | **Required.** The start time of the line in milliseconds from the start of the track (0 ms). |
| `end` | `number` | The end time of the line in milliseconds from the start of the track. Omit if unknown, even if you have the next line's `start`. |
| `original` | `RawLyricText` | **Required.** Original lyrics. |
| `translation` | `RawLyricText` | Translation. |
| `romanization` | `RawLyricText` | Phonetic rendering, such as rōmaji or pinyin. Other scripts are also supported. |
| `voice` | `string` | Singer identifier. Use any string, such as `"v1"` or `"v2"`. The client compares these values only to tell whether the same singer sang two lines. |
| `isBackground` | `boolean` | Whether the line is a background vocal (harmonies or overlapping phrases). This field is independent of `voice`. The same singer can also have background lines. |

All three text forms use `RawLyricText`, which accepts either of these formats.

- A string containing the entire line without word-by-word timing.
- A `RawLyricSegment[]` array of timed fragments for individual characters or words.

Each fragment (`RawLyricSegment`) has these fields.

| Key | Type | Description |
| :-------------: | :-----------: | :---- |
| `start` | `number` | **Required.** The fragment's start time in milliseconds from the start of the track, not an offset from the start of its line. |
| `end` | `number` | The fragment's end time in milliseconds from the start of the track. Omit if unknown. |
| `text` | `string` | **Required.** The fragment's text. Joining each fragment's `text` in order gives the whole line. The client adds no spaces or other separators between fragments. |

##### Rules for plugins

1. Return final times in **milliseconds** from the start of the track (0 ms). If the source lyrics include an offset such as `[offset:]`, apply it before returning the result.
2. Every line must have `start` and `original`. Put untimed lyrics (plain text) in `rawLrc` only.
3. Put fragments in reading order. Each fragment's `start` must be greater than or equal to the preceding fragment's `start`. If you can't preserve this order, merge adjacent fragments or return a string for the line.
4. Each fragment's `start` must be within its line's time range. It must be at or after the line's `start` and at or before the line's `end`, if provided.
5. Each character, including spaces and punctuation, must belong to exactly one fragment. A fragment can have a duration of 0.
6. Lines can overlap or share the same `start`, as in duets, overlapping phrases, and background vocals. The client sorts by `start` and ignores the order of the array.
7. You can include translations and romanization in individual lines or return top-level `translation` and `romanization` strings for the client to merge. See [How the client selects lyric sources](#lyric-source-selection).
8. Return only JSON-serializable data. Leave out functions, `Date` objects, and class instances. Return consistent data for the same song because the client caches the result for a long time.
9. If word-by-word data is unavailable, return line-level lyrics as usual without throwing an error.
10. You can omit `rawLrc` if the client supports structured lyrics (see [Host capabilities](#env-capabilities)) and you return valid `lines`. **Returning `rawLrc` is still recommended** so older clients that ignore `lines` can display lyrics.

The client ignores unknown fields. Future versions of the protocol will only add optional fields and will preserve the meaning of existing fields.

##### How the client selects lyric sources {#lyric-source-selection}

When a plugin returns both `lines` and top-level strings, the client selects which data to use as follows.

1. **Original lyrics.** If `lines` contains at least one valid line, the client takes all original lyrics from `lines` and ignores the top-level `rawLrc`.
2. **Translation and romanization.** The client applies the same rules to each field independently. The following rules use translation as the example.
   - If any line in `lines` has a `translation`, the client uses only translations inside `lines` and ignores the top-level `translation`.
   - If no line in `lines` has a `translation`, the client merges the top-level `translation` into `lines`.
     - For timestamped `translation`, the client matches each line to the closest translation within 300 ms. Each translation can match at most one line. Unmatched lines have no translation.
     - For plain-text `translation`, the client matches lines by line number.
     - The client skips background lines (`isBackground` is `true`) when merging.
3. If `lines` is missing, isn't an array, is empty, or contains no valid lines, the client uses line-level lyrics from `rawLrc`, `translation`, and `romanization`. **Plugins that return only `rawLrc` and/or `translation` behave exactly as before.**

::: tip
- For each kind of text (translation or romanization), either include it in every line that needs it or provide it entirely in the top-level string. A single line with that field makes the client ignore the corresponding top-level string, so that string won't fill in missing lines.
- User settings have no effect on which data the client selects. The client decides whether to show translations and romanization, how word-by-word highlighting looks, and how to display background vocals and singers. These details can vary by platform and version.
:::

##### How the client handles invalid data

The client makes no attempt to repair invalid data. It falls back from timed fragments to a whole-line string, then drops the affected text, then drops the line, and finally discards the entire `lines` array.

| Case | What the client does |
| :---- | :---- |
| `lines` isn't an array, has more than 3000 lines, or contains no valid lines | Discards `lines` and uses line-level lyrics |
| A line's `start` isn't a nonnegative number, or `original` has no displayable text | Drops the line |
| A fragment has invalid timing, such as a `start` before the line's `start`, after the line's `end`, or before the previous fragment's `start` | Joins the fragments into a string, so that text loses word-by-word timing |
| A text value is neither a string nor an array, contains more than 300 fragments, or has a fragment whose `text` isn't a string | Drops that text. If it was `original`, drops the whole line. |
| `end` isn't a number or is less than `start` | Treats `end` as omitted |
| A time has a fractional part | Rounds to the nearest whole millisecond |

##### Host capabilities (env.capabilities) <Since android="1.0.1" desktop="1.0.1" /> {#env-capabilities}

Use `env.capabilities` to check which features the host (the client running the plugin) supports. On clients that support structured lyrics, `env.capabilities.structuredLyric` is `true`.

```typescript
interface PluginEnv {
  // ...getUserVariables and other fields

  /** Host capabilities */
  capabilities?: {
    /** Whether the client reads lines returned by getLyric */
    readonly structuredLyric?: boolean;
  };
}
```

- `env.capabilities` is static and read-only. Its value depends on the client version, stays the same across calls, and is **independent of all user settings**. For example, `structuredLyric` stays `true` if the user turns off translations or romanization.
- **A missing capability means the feature is unsupported.** Older clients omit `env.capabilities` entirely. Treat either a missing object or a missing entry as lack of support. Use optional chaining with `env.capabilities?.structuredLyric === true` to account for both.
- This check is optional. It mainly helps avoid the cost of fetching word-by-word data on unsupported clients, for example by saving a request. Returning `lines` every time without the check also gives correct results.

::: details 🌰 Example
Return word-by-word lyrics on clients that support structured lyrics, with `rawLrc` as a fallback.

```javascript
module.exports = {
  // ...

  async getLyric(musicItem) {
    // Line-level lyrics work on all client versions. We recommend always returning them.
    const result = {
      rawLrc: "[00:01.00]你好 世界\n[00:05.00]再见",
      translation: "[00:01.00]Hello world\n[00:05.00]Goodbye",
    };

    // Fetch or assemble word-by-word data if the client supports structured lyrics.
    if (env.capabilities?.structuredLyric === true) {
      result.lines = [
        {
          start: 1000,
          end: 4000,
          // Join the fragments' text to get the full line. Include each space in a fragment.
          original: [
            { start: 1000, end: 1500, text: "你" },
            { start: 1500, end: 2200, text: "好 " },
            { start: 2200, end: 3000, text: "世" },
            { start: 3000, end: 4000, text: "界" },
          ],
        },
        {
          start: 5000,
          // Return a string for a line without word-by-word data.
          original: "再见",
        },
      ];
      // With no per-line translation, the client merges the top-level translation into the lines by timestamp.
    }

    return result;
  },
};
```

:::

### Get album details (getAlbumInfo)

Optional. Returns album details.

MusicFree calls this function when the user opens an album page. It fills in missing `albumItem` fields and gets the album's track list.

::: details Function signature

```javascript
interface IGetAlbumInfoResult = {
    isEnd?: boolean;
    musicList: IMusicItem[],
    albumItem?: Partial<IAlbumItem>
}
type getAlbumInfo = (albumItem: IAlbumItem, page: number) => Promise<IGetAlbumInfoResult>;
```

:::

**Parameters**

- Inputs:

The function takes two parameters:

| Parameter | Type | Description |
| :---------: | :----------: | :----------------------------------------- |
| `albumItem` | `IAlbumItem` | The album to look up, of type `IAlbumItem` |
| `page` | `number` | Page number, starting at `1` |

- Return value

The function returns a `Promise` that resolves to an object with these fields:
| Key | Type | Description |
| :-------------: | :-----------: | :---- |
| `isEnd` | `boolean` | Whether the album's track list has reached its last page. Defaults to `true`. |
| `musicList` | `IMusicItem[]` | Track list for the album |
| `albumItem` | `Partial<IAlbumItem>` | Some or all album fields, used to fill in additional information such as the description.<br/> **You can return this optional field when `page <= 1`. It can be omitted on later pages.** |

::: details 🌰 Example
Get the album's songs from its basic information:

```javascript
module.exports = {
  // ...

  async getAlbumInfo(albumItem, page) {
    if (page <= 1) {
      return {
        isEnd: false,
        musicList: [],
        albumItem: {
          description: "Additional information about the album",
        },
      };
    }

    // Return the usual results for other pages.
    return {
      isEnd: true,
      musicList: [],
    };
  },
};
```

:::

### Get playlist details (getPlaylistInfo)

Optional. This function works like `getAlbumInfo`, but for playlists.

MusicFree calls this function when the user opens a playlist page. It fills in missing `playlistItem` fields and gets the playlist's track list.

::: tip
Older versions called this function `getMusicSheetInfo` and used `sheetItem` in place of `playlistItem` in the return value. Newer versions still support the old form. If a plugin provides both, MusicFree calls the newer function.
:::

::: details Function signature

```javascript
interface IGetPlaylistInfoResult = {
    isEnd?: boolean;
    musicList: IMusicItem[],
    playlistItem?: Partial<IPlaylistItem>
}

type getPlaylistInfo = (playlistItem: IPlaylistItem, page: number) => Promise<IGetPlaylistInfoResult>;
```

:::

**Parameters**

- Inputs:

The function takes two parameters:

| Parameter | Type | Description |
| :---------: | :---------------: | :---------------------------------------------- |
| `playlistItem` | `IPlaylistItem` | The playlist to look up, of type `IPlaylistItem` |
| `page` | `number` | Page number, starting at `1` |

- Return value

The function returns a `Promise` that resolves to an object with these fields:
| Key | Type | Description |
| :-------------: | :-----------: | :---- |
| `isEnd` | `boolean` | Whether the playlist has reached its last page. Defaults to `true`. |
| `musicList` | `IMusicItem[]` | Track list for the playlist |
| `playlistItem` | `Partial<IPlaylistItem>` | Some or all playlist fields, used to fill in additional information such as the description.<br/> **You can return this optional field when `page <= 1`. It can be omitted on later pages.** |

::: details 🌰 Example
Get the playlist's songs from its basic information:

```javascript
module.exports = {
  // ...

  async getPlaylistInfo(playlistItem, page) {
    if (page <= 1) {
      return {
        isEnd: false,
        musicList: [],
        playlistItem: {
          description: "Additional information about the playlist",
        },
      };
    }

    // Return the usual results for other pages.
    return {
      isEnd: true,
      musicList: [],
    };
  },
};
```

:::

### Get an artist's works (getArtistWorks)

Optional. Returns an artist's works.

MusicFree calls this function when the user opens an artist page to get the artist's songs or albums.

::: details Function signature

```javascript
type ArtistMediaType = 'music' | 'album';

type getArtistWorks = <T extends ArtistMediaType>(
    artistItem: ArtistItem,
    page: number,
    type: T,
) => Promise<ISearchResult<T>>;
```

:::

**Parameters**

- Inputs:

The function takes three parameters:

| Parameter | Type | Description |
| :----------: | :------------------: | :------------------------------------------ |
| `artistItem` | `IArtistItem` | The artist to look up, of type `IArtistItem` |
| `page` | `number` | Page number, starting at `1` |
| `type` | `'music' \| 'album'` | Type of work, either of the two values listed here.<br/> They correspond to songs and albums, respectively. |

- Return value

The function returns a `Promise` that resolves to an object with these fields:
| Key | Type | Description |
| :-------------: | :-----------: | :---- |
| `isEnd` | `boolean` | Whether the list of songs or albums for this artist has reached its last page. Defaults to `true`. |
| `data` | `IMediaItem[]` | The type of `data` depends on the input `type`.<br/> For `music`, it is `IMusicItem[]`.<br /> For `album`, it is `IAlbumItem[]`. |

::: details 🌰 Example
Get the artist's works from the artist information:

```javascript
module.exports = {
  // ...

  async getArtistWorks(artistItem, page, type) {
    // Get the artist's songs.
    if (type === "music") {
      return {
        isEnd: true,
        data: [],
      };
    }
    // Get the artist's albums.
    if (type === "album") {
      return {
        isEnd: false,
        data: [],
      };
    }
  },
};
```

:::

### Import a track (importMusicItem)

Optional. Imports a single track.

MusicFree calls this method after the user clicks **Import Track** on the plugin management page, enters a URL, and confirms.

::: warning
If the plugin omits this function, the plugin management page hides the **Import Track** button.
:::

::: details Function signature

```javascript
// Import a track
type importMusicItem = (urlLike: string) => Promise<IMusicItem>;
```

:::

**Parameters**

- Inputs:

The function takes one parameter:

| Parameter | Type | Description |
| :-------: | :------: | :------------------------------------------------------------------------------------------------------------------------------------------------- |
| `urlLike` | `string` | The user's input, which may contain a `url` or an `id`.<br /> Typically, use a regular expression or string matching in the function to extract the `url` or `id` for further processing. |

- Return value

The function returns a `Promise<IMusicItem>`.

::: details 🌰 Example

```javascript
const axios = require("axios");

module.exports = {
  // ...

  async importMusicItem(urlLike) {
    // Import a track.

    const id = urlLike.match(/http:\/\/www\.foo\.bar\/([0-9]+)/)[1];
    const musicItem = (
      await axios.get("http://bar.foo", {
        params: { id },
      })
    ).data;
    return musicItem;
  },
};
```

:::

### Import a playlist (importPlaylist)

Optional. Imports a playlist.

MusicFree calls this method after the user clicks **Import Playlist** on the plugin management page, enters a URL, and confirms.

::: warning
If the plugin omits this function, the plugin management page hides the **Import Playlist** button.

Older versions called this function `importMusicSheet`. Newer versions still support that name.
:::

::: details Function signature

```javascript
// Import a playlist
type importPlaylist = (urlLike: string) => Promise<IMusicItem[]>;
```

:::

**Parameters**

- Inputs:

The function takes one parameter:

| Parameter | Type | Description |
| :-------: | :------: | :------------------------------------------------------------------------------------------------------------------------------------------------- |
| `urlLike` | `string` | The user's input, which may contain a `url` or an `id`.<br /> Typically, use a regular expression or string matching in the function to extract the `url` or `id` for further processing. |

- Return value

The function returns a `Promise<IMusicItem[]>` that resolves to an array of songs.

::: details 🌰 Example

```javascript
const axios = require("axios");

module.exports = {
  // ...

  async importPlaylist(urlLike) {
    // Import a playlist.

    const id = urlLike.match(/http:\/\/www\.foo\.bar\/([0-9]+)/)[1];
    const musicItems = (
      await axios.get("http://bar.foo", {
        params: { id },
      })
    ).data;
    return musicItems;
  },
};
```

:::

### List charts (getTopLists)

Optional. Returns the list of charts.

MusicFree calls this method when the user opens the charts page.

::: warning
If the plugin omits this function, it won't appear as a tab on the charts page.

If the chart parameters rarely change, you can hard-code them in the function.
:::

::: details Function signature

```javascript
/** Chart group information */
interface IPlaylistGroupItem {
  title?: string;
  data: Array<IPlaylistItem>;
}

// List charts
type getTopLists = () => Promise<IPlaylistGroupItem[]>;
```

:::

**Parameters**

- Inputs:

The function takes no parameters.

- Return value

The function returns a `Promise<IPlaylistGroupItem[]>` that resolves to an array of chart groups. **Each array item** has these fields:

| Key | Type | Description |
| :-----: | :-----------------: | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `title` | `string` | Group name. Omit this field if grouping is unnecessary. |
| `data` | `IPlaylistItem[]` | Array of chart objects.<br /> Charts share the playlist data structure. When the user opens a chart, MusicFree calls `getTopListDetail` below to get its details. It does not call `getPlaylistInfo`. |

::: details 🌰 Example

```javascript
module.exports = {
  // ...

  async getTopLists() {
    // List charts.
    return [
      {
        title: "榜单类别1",
        data: [
          {
            id: "新歌榜的ID",
            description: "新歌榜的描述",
            artwork: "新歌榜的封面",
            title: "新歌榜",
          },
        ],
      },
    ];
  },
};
```

:::

### Get chart details (getTopListDetail)

Optional. Returns chart details, including the songs in the chart.

MusicFree calls this method when the user selects a chart on the charts page.

::: details Function signature

```typescript
interface ITopListInfoResult {
  isEnd?: boolean;
  topListItem?: IPlaylistItem;
  musicList?: IMusicItem[];
}
// Get chart details
type getTopListDetail = (
  topListItem: IPlaylistItem,
  page: number
) => Promise<ITopListInfoResult>;
```

:::

**Parameters**

- Inputs:

The function takes two parameters:

| Parameter | Type | Description |
| :-----------: | :---------------: | :------------------------------------------------------------------------ |
| `topListItem` | `IPlaylistItem` | A chart entry, i.e. an `IPlaylistItem` from the chart groups returned by `getTopLists` |
| `page` | `number` | Page number, starting at `1` |

- Return value

The function returns a `Promise` that resolves to an object with these fields:

| Key | Type | Description |
| :-----------: | :---------------: | :------------------------------ |
| `isEnd` | `boolean` | Whether the list has reached its end. Defaults to `true`. |
| `topListItem` | `IPlaylistItem` | Additional playlist information for the chart |
| `musicList` | `IMusicItem[]` | Songs on the current page |

::: details 🌰 Example

```javascript
module.exports = {
  // ...

  async getTopListDetail(topListItem) {
    // Get chart details.

    return {
      musicList: [],
    };
  },
};
```

:::

### Get recommended playlist tags (getRecommendPlaylistTags)

Optional. Returns the tags used to categorize popular playlists.

MusicFree calls this function when the user opens the recommended playlists page and selects the plugin.

::: tip
Older versions called this function `getRecommendSheetTags`. Newer versions still support that name.
:::

::: details Function signature

```typescript
interface ITag {
  // Unique tag ID
  id: string;
  // Tag title
  title: string;
}

interface ITagGroup {
  // Group title
  title: string;
  // List of tags
  data: ITag[];
}

interface IGetRecommendPlaylistTagsResult {
  // Pinned tags
  pinned?: ITag[];
  // Tags in the More panel
  data?: ITagGroup[];
}

type getRecommendPlaylistTags = () => Promise<IGetRecommendPlaylistTagsResult>;
```

:::

**Parameters**

- Inputs:

The function takes no parameters.

- Return value

The function returns a `Promise<IGetRecommendPlaylistTagsResult>` that resolves to an object with these fields:

| Key | Type | Description |
| :------: | :-----------: | :-------------------------------------------------------------------------------------------- |
| `pinned` | `ITag[]` | Tags pinned at the top. Each tag must have at least an `id` and a `title`. The `id` must be nonempty. |
| `data` | `ITagGroup[]` | Array of tag groups.<br /> Each group contains all its `ITag` entries and can include an optional `title`. |

::: details 🌰 Example

```javascript
module.exports = {
  // ...

  async getRecommendPlaylistTags() {
    // Get recommended playlist tags.
    return {
      pinned: [
        {
          id: "1",
          title: "纯音乐",
        },
      ],
      data: [
        {
          title: "年代",
          data: [
            {
              id: "101",
              title: "80后",
            },
            {
              id: "102",
              title: "90后",
            },
          ],
        },
      ],
    };
  },
};
```

:::

### Get all playlists for a tag (getRecommendPlaylistsByTag)

Optional. Returns all playlists for a given `tag`.

MusicFree calls this method when the user selects a tag. When the user selects a specific playlist, MusicFree opens that playlist's page and calls `getPlaylistInfo` for its details.

::: tip
Older versions called this function `getRecommendSheetsByTag`. Newer versions still support that name.
:::

::: details Function signature

```typescript
// Get all playlists for a tag
type getRecommendPlaylistsByTag = (
  tag: ITag,
  page?: number
) => Promise<{
  isEnd: boolean;
  data: Array<IPlaylistItem>;
}>;
```

:::

**Parameters**

- Inputs:

The function takes two parameters:

| Parameter | Type | Description |
| :----: | :------: | :---------------- |
| `tag` | `ITag` | The tag to look up |
| `page` | `number` | Page number, starting at `1` |

:::warning
The first category is always **Default**. When the user opens recommended playlists, MusicFree first calls this method with `{ id: "", title: "" }` as the `tag`. Handle an empty `id`, typically by returning your default recommended playlists.

Android 1.0.2 and earlier select the first tag returned by `getRecommendPlaylistTags` by default.
:::

- Return value

The function returns a `Promise` that resolves to an object with these fields:

| Key | Type | Description |
| :-----: | :-----------------: | :------------------------------ |
| `isEnd` | `boolean` | Whether the list has reached its end. Defaults to `true`. |
| `data` | `IPlaylistItem[]` | List of playlists |

::: details 🌰 Example

```javascript
module.exports = {
  // ...

  async getRecommendPlaylistsByTag(tagItem, page) {
    // Get all playlists for the tag.
    return {
      isEnd: false,
      data: [
        {
          title: "歌单1",
          id: "xxxx",
          artwork: "xxx",
          playCount: 122220,
        },
      ],
    };
  },
};
```

:::


### Get comments on a song (getMusicComments) <Badge type="tip" text="Android" />

Optional. Returns comments on a song.

MusicFree calls this method when the user taps the comments icon. Viewing comments is currently available only on Android.

::: details Function signature

```typescript
// Get comments on a song
type getMusicComments = (
  musicItem: IMusicItem,
  page?: number
) => Promise<{
  isEnd: boolean;
  data: Array<IComment>;
}>;
```

:::

**Parameters**

- Inputs:

The function takes two parameters:

| Parameter | Type | Description |
| :----: | :------: | :---------------- |
| `musicItem` | `IMusicItem` | The song to look up |
| `page` | `number` | Page number, starting at `1` |


- Return value

The function returns a `Promise` that resolves to an object with these fields:

| Key | Type | Description |
| :-----: | :-----------------: | :------------------------------ |
| `isEnd` | `boolean` | Whether the list has reached its end. Defaults to `true`. |
| `data` | `IComment[]` | List of comments |

::: details 🌰 Example

```javascript
module.exports = {
  // ...

  async getMusicComments(musicItem, page) {
    // Get all comments on the song.
    return {
      isEnd: false,
      data: [
        {
          id: "评论1",
          nickName: "用户名",
          avatar: "https://xxx.jpg",
          comment: "这是一条评论"
        },
      ],
    };
  },
};
```

:::
