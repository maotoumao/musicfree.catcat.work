---
outline: deep
---

# Basic media types

## Overview

Basic media types are the data structures MusicFree uses internally to store songs, artists, albums, playlists, lyrics, and other media.

A plugin typically converts data from an external source into a media structure that MusicFree recognizes, or uses one of MusicFree's media structures to look up more information.

For example:

- Searching for songs takes a keyword and a page number and returns an array of song objects. In TypeScript:

```typescript
// Example only. Plugins do not define searchMusic.
type searchMusic = (keyword: string, page: number) => Promise<MusicItem[]>;
```

- Looking up a song's music source takes a song object and returns the actual playback URL. In TypeScript:

```typescript
// Example only. The plugin protocol uses a different signature.
type getMediaSource = (musicItem: MusicItem) => Promise<string>;
```

These examples show how basic media types are used. The sections below describe the types MusicFree defines.

## Base type: IMediaBase

All media types defined by MusicFree extend IMediaBase:

```typescript
interface IMediaBase {
  // Media source
  platform: string;
  // Media ID
  id: string;
}
```

Every media type has a `platform` field that identifies its source (usually the plugin name) and an `id` field that uniquely identifies the item.

In general, `platform` and `id` together form the primary key for all media types.

## Song type: IMusicItem

MusicFree defines the song type as follows:

```typescript
interface IMusicItem extends IMediaBase {
  // Media source
  platform: string;
  // Media ID
  id: string;
  /** Artist */
  artist: string;
  /** Song title */
  title: string;
  /** Duration (seconds) */
  duration?: number;
  /** Album name */
  album?: string;
  /** Album artwork */
  artwork?: string;
  /** Default music source */
  url?: string;
  /** Embedded music source for each audio quality, e.g. { standard: { url: "https://..." } }. See the return value of getMediaSource for the fields. */
  source?: Partial<Record<"low" | "standard" | "high" | "super", IMediaSourceResult>>;
  /** Details for each audio quality, e.g. { standard: { url: "https://...", size: 123456 } } */
  qualities?: Partial<Record<"low" | "standard" | "high" | "super", { url?: string; size?: number }>>;
  /** Alias */
  alias?: string;
  /** Lyrics URL (desktop only. Prefer returning lyrics from getLyric.) */
  lrc?: string;
  /** Lyrics text (desktop only. Prefer returning lyrics from getLyric.) */
  rawLrc?: string;
  // Add your own fields here.
  [k: string | number | symbol]: any;
}
```

All songs in the MusicFree protocol should conform to `IMusicItem`.

Each quality entry in `source` has the same fields as the return value of [Get the music source](./protocol.md#get-media-source), including the optional `loudness` and `peak`. `url` may be omitted, but only sources with a non-empty `url` are usable.

During playback, MusicFree picks the source in this order: the return value of `getMediaSource` first. If it yields no usable source, MusicFree tries `source[q]` and then `qualities[q].url` for each quality in the fallback order, and finally the top-level `url`. Downloads: Android calls only `getMediaSource`. When `getMediaSource` yields nothing, the desktop app falls back to the item's own direct links (`source[q]`, `qualities[q].url`, then the top-level `url`), and accepts only http(s) direct links, not HLS or DASH.

## Artist type: IArtistItem

MusicFree defines the artist type as follows:

```typescript
interface IArtistItem extends IMediaBase {
  // Media source
  platform: string;
  /** id */
  id: string;
  /** Artist name */
  name: string;
  /** Follower count */
  fans?: number;
  /** Bio */
  description?: string;
  /** Avatar */
  avatar: string;
  /** List of the artist's songs */
  musicList?: IMusicItem[];
  /** List of the artist's albums */
  albumList?: IAlbumItem[];
}
```

All artists in the MusicFree protocol should conform to `IArtistItem`.

## Album type: IAlbumItem

MusicFree defines the album type as follows:

```typescript
interface IAlbumItem extends IMediaBase {
  // Media source
  platform: string;
  // Media ID
  id: string;
  /** Cover artwork */
  artwork?: string;
  /** Title */
  title: string;
  /** Description */
  description?: string;
  /** Total number of works */
  worksNum?: number;
  /** Play count */
  playCount?: number;
  /** Release date */
  date?: string;
  /** Track list */
  musicList?: IMusicItem[];
  // Album artist
  artist?: string;
}
```

All albums in the MusicFree protocol should conform to `IAlbumItem`.

## Playlist type: IPlaylistItem

MusicFree calls this type `IPlaylistItem` (older docs called it `IMusicSheetItem`). Its structure is similar to `IAlbumItem`, but some fields have different meanings. For example, `artist` identifies the artist for an album and the user who created it for a playlist. Charts use the same data structure. The `IPlaylistItem` signature is:

```typescript
interface IPlaylistItem extends IMediaBase {
  // Media source
  platform: string;
  // Media ID
  id: string;
  /** Cover artwork */
  artwork?: string;
  /** Title */
  title: string;
  /** Description */
  description?: string;
  /** Total number of songs */
  worksNum?: number;
  /** Play count */
  playCount?: number;
  /** Track list */
  musicList?: IMusicItem[];
  /** Playlist creation date (timestamp in milliseconds) */
  createAt?: number;
  // Playlist creator
  artist?: string;
}
```

All playlists in the MusicFree protocol should conform to `IPlaylistItem`.

## Comment type: IComment

MusicFree defines the comment type `IComment` as follows:
```typescript
interface IComment {
    id?: string;
    // Username
    nickName: string;
    // Avatar
    avatar?: string;
    // Comment text
    comment: string;
    // Like count
    like?: number;
    // Comment time (timestamp in milliseconds)
    createAt?: number;
    // Location
    location?: string;
    // Replies (only one level is displayed)
    replies?: Omit<IComment, 'replies'>[];
}
```

All comments in the MusicFree protocol should conform to `IComment`.