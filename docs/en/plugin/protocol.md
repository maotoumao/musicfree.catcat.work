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

Omit this field if possible. It specifies the compatible app versions and defaults to `">0.0.0"`, meaning all versions are supported. It also follows semantic versioning.

Android prevents installation if the installed app version doesn't meet this constraint. Enable **Ignore the plugin's app compatibility requirement** in Settings to skip the check. The desktop app ignores this field.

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

Clicking **Update Plugin** fetches the file at `srcUrl` and compares its `version` with the installed version:

- Android: If the remote plugin's contents have changed and its version is `>=` the installed version, MusicFree downloads it and replaces the installed plugin automatically.
- Desktop: MusicFree updates the plugin only if the remote version is `>` the installed version. Increase the version number with each release.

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

The plugin's cache policy can be `no-cache`, `no-store`, or `cache`. It mainly applies to the results of `getMediaSource`, and caching is limited to plugin results rather than the music files. For compatibility with older plugins, Android still follows these rules. The desktop app ignores the field:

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
- If the field is omitted, Android passes `"playlist"` and desktop passes `"sheet"`.

Set this field to make playlist search behavior explicit.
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
If `getMediaSource` is omitted, MusicFree uses `qualities[quality].url` for the requested quality or the `url` field on the input `mediaItem` as the music source, when available.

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
  /** Music source */
  url: string;
  /** Music source URL lifetime in seconds */
  maxAge?: number;
  /** Actual audio quality returned */
  quality?: "low" | "standard" | "high" | "super";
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
| `userAgent` | `string` | User agent needed to request the actual URL. Omit if already set in `headers`. Prefer putting all headers there, since the desktop app reads `user-agent` only from `headers`. |
| `maxAge` <Badge type="tip" text="Android" /> | `number` | How long, in seconds, the music source URL can be reused. `0` disables caching and fetches a fresh URL each time. A negative value means the URL remains valid indefinitely. The default is 10 minutes. If the URL expires, use its actual lifetime. |
| `quality` | `string` | Actual audio quality returned. Optional. |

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

::: details Function signature

```javascript
interface ILyricSource {
  rawLrc?: string; // Lyrics as text
  translation?: string; // Translation as text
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
| `rawLrc` | `string` | Timestamped lyrics in text format, such as `[00:00.00] First Lyric` |
| `translation` | `string` | Timestamped translation in text format, such as `[00:00.00] 第一句歌词` |

::: warning
On Android, MusicFree only reads `rawLrc` and `translation` from the result. If `rawLrc` is missing, the song is treated as having no lyrics.
:::


::: details 🌰 Example
Get the lyrics for a song:

```javascript
module.exports = {
  // ...

  async getLyric(musicItem) {
    return {
      rawLrc: "[00:00.00] First Lyric", // Lyrics as text
      translation: "[00:00.00] 第一句歌词", // Lyrics as text
    };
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
On desktop, there is a default tag whose ID is an empty string, typically used to return the default recommended playlists. On Android, the app selects the first tag returned by `getRecommendPlaylistTags` by default.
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
