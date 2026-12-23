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

# 插件协议

本节介绍一个标准的 MusicFree 插件应该满足的数据结构，也就是通过 `module.exports` 导出的对象应当有哪些字段。

:::details 完整示例

```javascript
module.exports = {
  // 插件名称
  platform: "某插件",
  // 插件作者
  author: "插件作者",
  // 插件版本号
  version: "0.0.0",
  // 插件更新地址
  srcUrl: "https://example.catcat.work/xxx.js",
  // 支持的搜索类型
  supportedSearchType: ["music", "album", "artist", "playlist"],
  // 提示文案
  hints: {
    importMusicItem: [
      "1. 导入单曲时注意，输入的 URL 应该符合 xxx 格式",
      "2. 导入单曲的第二条注意事项",
    ],
    importPlaylist: [
      "1. 导入歌单时注意，输入的 URL 应该符合 xxx 格式",
      "2. 导入歌单的第二条注意事项",
    ],
  },
  // 搜索
  async search(query, page, type) {
    // 搜索的具体逻辑
  },
  // 获取音乐的真实 url
  async getMediaSource(mediaItem, quality) {
    // ...
  },
  // 获取音乐详情
  async getMusicInfo(musicItem) {
    // ...
  },
  // 获取歌词
  async getLyric(musicItem) {
    // ...
  },
  // 获取专辑详情
  async getAlbumInfo(albumItem, page) {
    // ...
  },
  // 获取歌单详情
  async getPlaylistInfo(playlistItem, page) {
    // ...
  },
  // 获取作者作品
  async getArtistWorks(artistItem, page, type) {
    // ...
  },
  // 导入单曲
  async importMusicItem(urlLike) {
    // ...
  },
  // 导入歌单
  async importPlaylist(urlLike) {
    // ...
  },
  // 获取榜单列表
  async getTopLists() {
    // ...
  },
  // 获取榜单详情
  async getTopListDetail(topListItem, page) {
    // ...
  },
  // 获取推荐歌单 tag
  async getRecommendPlaylistTags() {
    // ...
  },
  // 获取某个 tag 下的所有歌单
  async getRecommendPlaylistsByTag(tag, page) {
    // ...
  },
  // 获取某个音乐的评论
  async getMusicComments(musicItem, page) {
    // ...
  }
};
```

:::

## 插件属性

插件属性用来说明插件的一些基础信息，以下字段如果 **没有特殊说明，均为必填**。

### 插件名称 (platform)

任意合法的字符串即可。插件名是插件的唯一标识，同名的插件会被认为是同一个插件。插件名不能为“本地”，否则无法安装。
::: details 🌰 举个例子：

```javascript
module.exports = {
  // 插件名
  platform: "某插件",

  // ... 其他字段
};
```

:::

### 插件作者 (author) <Badge type="tip" text="可选" />

插件的作者，可省略。此字段只用于展示。

::: details 🌰 举个例子：

```javascript
module.exports = {
  // 插件作者
  author: "某位大佬",

  // ...其他字段
};
```

:::

### 插件版本号 (version) <Badge type="tip" text="可选" />

插件版本号，可省略，默认值：`"0.0.0"` 版本。

需要遵循 [semver 格式](https://semver.org/lang/zh-CN/)，如果在 APP 内安装或更新插件，会依靠此字段判断插件版本号，并决定是否安装或更新插件。

::: details 🌰 举个例子：

```javascript
module.exports = {
  // 插件版本号
  version: "0.0.0",

  // ...其他字段
};
```

:::

### 匹配的安卓版 APP 版本号 (appVersion) <Badge type="danger" text="已废弃" /> <Badge type="tip" text="可选" />

不需要填写此字段，新版本的安卓版和桌面版都会忽略它。

1.0.2 及更早的安卓版会检查此字段。如果填写的版本范围不包含当前 app 的版本，插件可能无法安装或使用。

::: details 🌰 举个例子：

```javascript
module.exports = {
  // 匹配的安卓版 APP 版本号
  appVersion: ">0.0.0",

  // ...其他字段
};
```

:::

### 插件更新地址 (srcUrl) <Badge type="tip" text="可选" />

插件的更新地址，指向插件的 `js` 文件的真实地址，即：`http://xxxx.js` ，可省略。

::: tip
如果存在此字段，软件内插件页就会出现 **更新插件** 按钮。

点击【更新插件】按钮后，会获取 `srcUrl` 字段指向的文件，并取其 `version` 字段与已安装的插件版本做对比。如果远程插件的内容有变化，且版本 `>=` 本地插件的版本，则会用远程的插件覆盖本地插件。自动更新的规则相同。

1.0.2 及更早的桌面版只有远程插件的版本 `>` 本地插件的版本时才会更新，因此每次发布新版本时记得提高版本号。

另外，安卓版通过链接安装插件时，会优先把安装用的链接作为插件的更新地址。
:::

::: details 🌰 举个例子：

```javascript
module.exports = {
  // 插件更新地址
  srcUrl:
    "https://gitee.com/maotoumao/MusicFreePlugins/raw/v0.1/dist/xxx/index.js",

  // ...其他字段
};
```

:::

### 主键 (primaryKey) <Badge type="danger" text="已废弃" /> <Badge type="tip" text="可选" />

建议忽略此字段，新版本 app 已不再使用。

主键，通常是插件方法中必须的参数，取值为字符串数组，可省略，默认为 `["id"]`。

如果第三方源除了 `id` 外，需要其他字段辅助定位资源，则需要把这字段添加到主键数组中。

::: details 🌰 举个例子：

假如来自 `A` 源的媒体除了 `ID` 外，还需要一个 `aid` 来唯一标识，那么来自 `A` 源的基础类型可能如下：

```typescript
interface IMusicItemA extends IMusicItem {
  // ... MusicItem的所有属性

  // 额外的 aid
  aid: string;
}
```

而这种情况下，对应的插件设置如下：

```javascript
module.exports = {
  // 媒体主键
  primaryKey: ["id", "aid"],

  // ...其他字段
};
```

:::

### 缓存策略 (cacheControl) <Badge type="danger" text="已废弃" /> <Badge type="tip" text="可选" />

建议忽略此字段，改为在 [获取音源](#获取音源-getmediasource) 函数的返回值中通过 `maxAge` 字段指定音源 URL 的有效期。

插件的缓存策略，取值为 `no-cache` 、 `no-store`、或 `cache`，主要用于 getMediaSource 方法返回的结果（注意不是音乐文件本身的缓存，是插件结果的缓存）。为了兼容旧插件，`getMediaSource` 的返回值没有 `maxAge` 时，会按如下规则处理此字段：

- `cache`：音源 URL 永久缓存，相当于 `maxAge: -1`；
- `no-store`：始终获取最新的音源 URL，相当于 `maxAge: 0`；
- `no-cache` 或不填：按默认有效期（10 分钟）缓存。

### 提示文案 (hints) <Badge type="tip" text="可选" />

在部分场景下（如导入歌单时）需要用到的提示文案。可省略。

该字段值为一个对象，对象的键值如下表：

|        键名        |   值类型   |              说明               |
| :----------------: | :--------: | :-----------------------------: |
| `importPlaylist` | `string[]` | 导入歌单的浮层/弹窗上的提示文案（旧版键名 `importMusicSheet` 仍然兼容） |
| `importMusicItem`  | `string[]` | 导入单曲的浮层/弹窗上的提示文案 |

::: details 🌰 举个例子：

```javascript
module.exports = {
  hints: {
    // 导入歌单浮层上的提示
    importPlaylist: [
      "注意事项：导入歌单时需要XXX",
      "第二点注意事项，导入歌单时需要XXX",
    ],
    // 导入单曲浮层上的提示
    importMusicItem: [
      "注意事项：导入单曲时需要XXX",
      "第二点注意事项，导入单曲时需要XXX",
    ],
  },

  // ...其他字段
};
```

:::

### 用户变量 (userVariables) <Badge type="tip" text="可选" />

用户变量，用来定义一些在插件中会使用到的，由用户定义的变量。

该字段值是一个数组，数组的每一项是个对象，其键值如下表：

|  键名   |  值类型  |                说明                |
| :-----: | :------: | :--------------------------------: |
|  `key`  | `string` |             该变量的键             |
| `name`  | `string` | 该变量展示在软件面板中的名称，可选；不填时展示 `key` |
| `hint`  | `string` |   输入框中的提示文案，可选   |

定义后，插件中可通过 `env.getUserVariables()` 获取用户输入的值。

::: tip
客户端为插件提供了 `env` 对象。除了 `env.getUserVariables()`，还可以通过 `env.capabilities` 判断客户端支持哪些能力，详见 [宿主能力 (env.capabilities)](#env-capabilities)。
:::

::: details 🌰 举个例子：

在插件中以如下方式定义：

```javascript
module.exports = {
  userVariables: [
    {
      key: "test1",
      name: "变量1",
      hint: "请输入变量1",
    },
    {
      key: "test2",
    },
  ],

  // ...其他字段
};
```

在插件管理中对应插件的用户变量面板如下：

<div class="img-container"><img src="/img/user-variables.jpg" /></div>

在插件中，你可以在任意一个地方调用：

```javascript

function someFunc(){
  const userVariables = env.getUserVariables(); // 返回 { test1: "", test2: "" }
}

module.exports = {
  userVariables: [
    {
      key: "test1",
      name: "变量1",
      hint: "请输入变量1",
    },
    {
      key: "test2",
    },
  ],

  // ...其他字段
};
```
:::

### 支持的搜索类型 (supportedSearchType) <Badge type="tip" text="可选" />

此字段作为插件函数中 `search` 方法的辅助字段，用来说明插件支持的搜索类型。

该字段是一个数组，取值是 `search` 方法支持的所有搜索类型 (`type`)，即：`"music", "playlist", "album", "artist", "lyric"`。

::: tip
- 如果填写此字段，则软件会认为 `search` 方法仅支持此字段支持的搜索类型。

- 如果不填此字段，则软件会认为 `search` 方法支持所有的搜索类型。
:::

::: warning
歌单的搜索类型在旧版本中叫做 `"sheet"`，新版本改为 `"playlist"`。为了兼容旧插件：

- 如果此字段中写的是 `"sheet"`，搜索歌单时传入的 `type` 是 `"sheet"`；
- 如果此字段中写的是 `"playlist"`，搜索歌单时传入的 `type` 是 `"playlist"`；
- 如果不填此字段，会先传入 `"playlist"`。没有搜到歌单或报错时，再传入 `"sheet"` 试一次，并在本次运行期间记住有效的写法。

1.0.2 及更早的桌面版在不填此字段时只传入 `"sheet"`，因此建议填写此字段。
:::

::: details 🌰 举个例子：
```javascript
module.exports = {
  supportedSearchType: ["music", "album", "playlist", "artist", "lyric"]
  // ...其他字段
};
```
:::


## 插件函数

> 在开始之前，你也可以先看一下 [typescript 文档](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html#functions) 关于函数类型的部分。

插件导出的函数用来定义插件的一些功能，如请求数据等。**所有函数都可以省略**，省略则意味着插件未实现对应的功能。

::: tip
插件功能缺失时，反映在 UI 上可能表现为：

- 功能无法使用（如点击歌曲无法播放）；
- 不展示该插件（如在不导出 `search` 函数时搜索结果中不展示某插件的搜索结果、在不导出 `getTopLists` 时候不展示排行榜等）。
  :::

插件函数基本上都是 **异步函数**，返回值是 `Promise` 类型。下文中，如果返回值类型是 `Promise<T>`，则表示这个异步函数需要返回 `T` 类型。

比如一个没有入参的插件函数 `pluginMethod`，其返回值是 `Promise<string>`，在实现时，你需要写成：

```javascript
// 比如这是某个插件函数
async function pluginMethod() {
  return "字符串";
}
```

### 搜索 (search)

搜索函数，可省略。当用户在 app 内点击搜索、下拉刷新、触达搜索底部时调用。

::: warning
- `search` 函数缺失时，该插件不会出现在软件的搜索结果页中。

- 当插件中定义【支持的搜索类型】 (即`supportedSearchType`字段) 时，`search` 函数将会仅处理 `supportedSearchType` 中定义的类型。
:::

::: details 函数签名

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

/** 搜索函数签名 */
type search = <T extends SupportMediaType>(
    query: string,
    page: number,
    type: T,
) => Promise<ISearchResult<T>>
```

:::

**参数**

- 入参：

函数接收 3 个参数

| 参数名  |                    类型                     | 说明                                                                   |
| :-----: | :-----------------------------------------: | :--------------------------------------------------------------------- |
| `query` |                  `string`                   | 搜索的关键词                                                           |
| `page`  |                  `number`                   | 从 `1` 开始的页码                                                      |
| `type`  | `"music" \| "album" \| "artist" \| "playlist" \| "lyric"` | 搜索类型，取值为左侧五者之一；<br/> 含义依次为：歌曲、专辑、作者、歌单、歌词；<br/> 歌单类型在旧版本中叫做 `"sheet"`，详见 [支持的搜索类型](#支持的搜索类型-supportedsearchtype) |

- 返回值

返回值是个 `Promise` 对象，其内容键值类型如下：
| 键名 | 类型 | 说明 |
| :-------------: | :-----------: | :---- |
| `isEnd` | `boolean` | 搜索是否结束；如果 `isEnd` 被置为 `true`，说明当前已经到达最后一页；<br />此值如果不传，默认为 `true` |
| `data` | `IMediaItem[]` | `data`的类型和入参中的搜索类型 `type` 有关。<br/> 如果搜索类型是`music`，`data`的类型是 `IMusicItem[]`；<br /> 如果搜索类型是`album`，`data`的类型是 `IAlbumItem[]`；<br /> 如果搜索类型是`artist`，`data`的类型是 `IArtistItem[]`；<br /> 如果搜索类型是`playlist`，`data`的类型是 `IPlaylistItem[]`；<br/> 如果搜索类型是`lyric`，`data`的类型是 `IMusicItem[]`； |

::: tip
`data` 对象数组中，无论数组的元素为何种类型，均会自动为每一个元素添加 `platform` 属性，其值为插件名。

换句话说，`data` 数组的每一个元素的 `platform` 属性都会被忽略。
:::

::: warning
注意：你可以在搜索结果或者基本媒体类型中扩展任何可被序列化的字段；这些字段在下文的获取音源方法中等也会被传入，因此最好保持你的插件基于“基本媒体类型”有固定字段的扩展，防止字段不兼容的情况发生。
:::

::: details 🌰 举个例子：
你需要在搜索函数中判断用户搜索的类型，并返回对应的内容：

```typescript
module.exports = {
  // 搜索
  async search(query, page, type) {
    // 搜索音乐
    if (type === "music") {
      return {
        isEnd: true,
        data: [], // MusicItem 类型的数组
      };
    }
    // 搜索专辑
    else if (type === "album") {
      return {
        isEnd: true,
        data: [], // AlbumItem 类型的数组
      };
    }
    // 搜索歌单
    else if (type === "playlist") {
      return {
        isEnd: true,
        data: [], // PlaylistItem 类型的数组
      };
    }
    // 搜索作者
    else if (type === "artist") {
      return {
        isEnd: true,
        data: [], // ArtistItem 类型的数组
      };
    }
    // 搜索歌词
    else if (type === "lyric") {
      return {
        isEnd: true,
        data: [], // MusicItem 类型的数组
      };
    }
  },
};
```

:::

### 获取音源 (getMediaSource)

获取音乐的真实 url，可省略。

当用户在 app 内点击播放、下载时调用。

::: warning
播放时先按音质依次调用 `getMediaSource`；函数缺失或都拿不到可用音源时，再逐档尝试 `mediaItem` 的 `source[q]` <Since desktop="1.0.2" />、`qualities[q].url`，最后用顶层 `url`（如有）作为真实音源。

`getMediaSource` 的第二个参数为音质。如果你在函数内没有针对这个参数做判断，APP 内的表现会是所有的音质都相同；如果你只针对特定的音质返回了音乐源，APP 内的表现会是只有特定音质的音频。
:::

::: warning
APP 内调用时，如果当前音质的音乐不存在（函数返回 `null` 或抛出异常），则会自动再次调用该函数，根据用户设置传入一个更高（或者更低）的音质。直至找到一个有效音质；或者播放/下载失败，根据用户设置跳过当前歌曲或暂停播放。
:::

::: details 函数签名

```javascript
interface IMediaSourceResult {
  /** 请求URL所需要的headers */
  headers?: Record<string, string>;
  /** 请求URL所需要的user-agent */
  userAgent?: string;
  /** 音源（内嵌在 MusicItem.source 里时可省略，但只有带非空 url 的音源才能用） */
  url?: string;
  /** 音源 URL 的有效期（秒） */
  maxAge?: number;
  /** 实际返回的音质 */
  quality?: "low" | "standard" | "high" | "super";
  /** 文件大小（字节） */
  size?: number;
  /** 积分响度（LUFS） */
  loudness?: number;
  /** 峰值（dBFS） */
  peak?: number;
}

// 获取媒体源函数签名
type getMediaSource = (
  mediaItem: IMusicItem,
  quality?: "low" | "standard" | "high" | "super"
) => Promise<IMediaSourceResult | null>;
```

:::

**参数**

- 入参：

函数接收 2 个参数

|   参数名    |                    类型                    | 说明                                                                                                |
| :---------: | :----------------------------------------: | :-------------------------------------------------------------------------------------------------- |
| `mediaItem` |                `IMusicItem`                | 要获取源的媒体对象，是 `IMusicItem` 类型                                                            |
|  `quality`  | `"low" \| "standard" \| "high" \| "super"` | 音质，取值为左侧四者之一；<br/> 含义依次为：低音质、标准音质、高音质、超高音质；默认音质由用户设置决定 |

- 返回值

返回值是个 `Promise` 对象，其内容键值类型如下：
| 键名 | 类型 | 说明 |
| :-------------: | :-----------: | :---- |
| `url` | `string` | 媒体对象的真实 `url` |
| `headers`| `Record<string, string>` | 请求真实 `url` 时需要的一些额外请求头，如果没有可省略 |
| `userAgent`| `string` | <Since desktop="1.0.2" /> 请求真实 `url` 时需要的 `userAgent`。`headers` 里已有 `User-Agent`（不区分大小写）时以 `headers` 为准，否则使用这里的值 |
| `maxAge` | `number` | <Since desktop="1.0.2" /> 音源 URL 可以重复使用的时间，单位为秒。`0` 表示不缓存，每次都重新获取；负数表示永久有效；不填默认为 10 分钟；`Infinity` 等同于永久。这是播放解析时链接的复用上限：客户端可以在这个时间内复用链接，也可能提前重新获取，音质回退等结果不保证会被复用。如果音源 URL 有过期时间，可以按实际的有效期填写 |
| `quality` | `string` | 实际返回的音质，可省略 |
| `size` | `number` | <Since desktop="1.0.2" /> 音频文件大小，单位为字节，可省略 |
| `loudness` | `number` | 积分响度，单位 LUFS，可省略，详见 [响度与峰值](#loudness-peak) |
| `peak` | `number` | 峰值，单位 dBFS，可省略，详见 [响度与峰值](#loudness-peak) |

#### 响度与峰值 <Since android="1.0.2" desktop="1.0.2" /> {#loudness-peak}

`loudness` 和 `peak` 都是可选字段，只描述音频本身，两者相互独立，可以只填其中一个。目前 MusicFree 只校验这两个值并随音源解析结果传递，暂未用于播放处理。两个字段都只接受范围内的有限数。

- `loudness`：这条 `url` 解码后整首歌的积分响度，单位 LUFS，按 ITU-R BS.1770 测量，按原始声道布局计算。拿不到就不填，不要用 `0` 之类的值占位。MusicFree 接收 `-70` ~ `0`，超出范围按未知处理，插件不需要自己钳制。
- `peak`：所有声道、整首歌里的最大峰值，单位 dBFS。最好是 true peak（dBTP），只有 sample peak 也可以。`0` 表示测得满幅，不是未知；拿不到就不填。MusicFree 接收 `-60` ~ `+6`，超出范围按未知处理，插件不需要自己钳制。

如果你手里的是别的形式的数据，可以这样换算：

| 你手里的数据 | 怎么填 |
| :--- | :--- |
| 绝对积分响度（LUFS / LKFS，按 BS.1770 测） | 直接填 `loudness` |
| ReplayGain 2.0 track gain（参考 -18 LUFS） | `loudness = -18 - gain` |
| Opus `R128_TRACK_GAIN`（Q7.8 定点，参考 -23 LUFS，相对头部 output gain） | 已应用头部 output gain 时，`loudness = -23 - R128_TRACK_GAIN / 256` |
| 相对增益，参考电平 R 已知，**且**确认按 BS.1770 测、增益定义为 `R - L`、没有被截断或另行加工 | `loudness = R - gain` |
| ReplayGain 1.0（与 2.0 共用标签名，算法不同）、参考电平未知、或增益被截断过（例如偏响的曲目一律给 0） | 不填 |
| 线性峰值 p（p > 0，可以大于 1） | `peak = 20 * log10(p)` |
| 线性峰值为 0、静音、未知，或换算后超出范围 | 不填 |
| 峰值已是 dBFS / dBTP | 直接填 `peak` |

`MusicItem.source`（搜索结果等处内嵌的各音质音源）里每个音质的对象也支持同样的字段，比如：

```javascript
// getMediaSource 的返回值
return {
  url: "https://example.catcat.work/song.flac",
  quality: "super",
  loudness: -9.4,
  peak: -0.3,
};

// 内嵌在搜索结果里
{
  id: "123",
  title: "...",
  source: {
    standard: { url: "https://example.catcat.work/song.mp3", loudness: -9.6, peak: -0.8 },
    super: { url: "https://example.catcat.work/song.flac", loudness: -9.4, peak: -0.3 },
  },
}
```

两个字段的测量对象都是解码后、任何播放增益、音效、下混之前的整首音频。不同音质（尤其是有损编码）的峰值可能不同，建议各自测量；同一母带的响度可以共用。

::: details 🌰 举个例子：
你需要在获取音源函数中判断音质，并返回真实音源：

```javascript
const axios = require("axios");

// 获取音源
module.exports = {
  async getMediaSource(mediaItem, quality) {
    // 根据媒体对象获取源信息
    const fakeResult = (
      await axios.get("https://example.catcat.work/getMediaUrl", {
        params: {
          id: mediaItem.id,
          quality: quality,
        },
      })
    ).data;

    // 转化为插件可识别的返回值
    return {
      url: fakeResult.sourceUrl,
    };
  },
};
```

:::

### 获取音乐详情 (getMusicInfo)

获取音乐详情的方法，可省略。当用户在 app 内点击播放时调用。

::: tip
播放时会先执行 `getMediaSource` 获取音源，接下来执行 `getMusicInfo` 获取完整的音乐信息。<br/> 比如某些搜索结果中不包含专辑封面的歌曲，就可以在这里补充完整。
:::

::: details 函数签名

```javascript
// 获取音乐详情函数签名
type getMusicInfo = (
  musicBase: MediaBase
) => Promise<Partial<IMusicItem> | null>;
```

:::

**参数**

- 入参：

函数接收 1 个参数

|   参数名    |     类型     | 说明                                       |
| :---------: | :----------: | :----------------------------------------- |
| `musicItem` | `IMusicItem` | 要获取详细信息的音乐，是 `IMusicItem` 类型 |

- 返回值

返回值是个 `Promise<Partial<IMusicItem>>` 对象，`Promise` 的内容是该音乐（即入参的 `musicItem`）的部分或者全部属性，会与原有的音乐信息合并。其中 `platform`、`id` 字段不会被修改。

::: details 🌰 举个例子：

```javascript
module.exports = {
  // 其他属性或方法...

  async getMusicInfo(musicItem) {
    // 根据音乐获取音乐详细信息
    return {
      artwork: "https://example.catcat.work/coverimage.png",
    };
  },
};
```

:::

### 获取歌词 (getLyric)

获取歌词，可省略。切换歌曲时会调用；搜索的歌词也会调用此函数获取具体歌词内容。

歌词有两种返回方式，可以同时使用：

- **行级歌词**：`rawLrc`、`translation`、`romanization` 三个字符串，内容是标准的行级 LRC 或纯文本。所有版本的客户端都能显示。
- **结构化歌词** <Since android="1.0.1" desktop="1.0.1" />：`lines` 数组，可以携带逐字时间、译文、音译、演唱者、背景人声等信息，详见下文 [结构化 / 逐字歌词](#structured-lyric)。

::: details 函数签名

```typescript
interface ILyricSource {
  /** 原文：标准行级 LRC 或纯文本 */
  rawLrc?: string;
  /** 译文：标准行级 LRC 或纯文本 */
  translation?: string;
  /** 音译：标准行级 LRC 或纯文本（新增） */
  romanization?: string;
  /** 结构化歌词（新增）。有效时优先读取 */
  lines?: RawLyricLine[];
  /** @deprecated 旧协议的歌词 URL，请改用 rawLrc */
  lrc?: string;
}

/** 一行：一次演唱的时间区间，以及这句话的各种写法 */
interface RawLyricLine {
  /** 开始时刻，毫秒，从曲目开头算起。必填 */
  start: number;
  /** 结束时刻，毫秒，从曲目开头算起。不知道就不填 */
  end?: number;
  /** 原文。必填 */
  original: RawLyricText;
  /** 译文 */
  translation?: RawLyricText;
  /** 音译（不限于拉丁字母） */
  romanization?: RawLyricText;
  /** 演唱者标识：不透明字符串，只表示「相同 / 不同」 */
  voice?: string;
  /** 是否为背景人声（和声、叠句） */
  isBackground?: boolean;
}

/** 一段文本：整串字符串，或一组带时间的片段。原文、译文、音译共用 */
type RawLyricText = string | RawLyricSegment[];

interface RawLyricSegment {
  /** 开始时刻，毫秒，从曲目开头算起 */
  start: number;
  /** 结束时刻，毫秒，从曲目开头算起。不知道就不填 */
  end?: number;
  /** 这一段文字。各片段按顺序直接拼接就是完整文本 */
  text: string;
}

// 获取歌词函数签名
type getLyric = (musicItem: IMusicItem) => Promise<ILyricSource | null>;
```

:::

**参数**

- 入参：

函数接收 1 个参数

|   参数名    |     类型     | 说明                                       |
| :---------: | :----------: | :----------------------------------------- |
| `musicItem` | `IMusicItem` | 要获取详细信息的音乐，是 `IMusicItem` 类型 |

- 返回值

返回值是个 `Promise` 对象，其内容键值类型如下：
| 键名 | 类型 | 说明 |
| :-------------: | :-----------: | :---- |
| `rawLrc`| `string` | 原文。带时间戳的文本格式的歌词文件，如 `[00:00.00] First Lyric`；也可以是不带时间戳的纯文本 |
| `translation`| `string` | 译文。带时间戳的文本格式的翻译文件，如 `[00:00.00] 第一句歌词`；也可以是不带时间戳的纯文本 |
| `romanization` | `string` | <Since android="1.0.1" desktop="1.0.1" /> 音译（如罗马音、拼音）。格式与 `translation` 相同 |
| `lines` | `RawLyricLine[]` | <Since android="1.0.1" desktop="1.0.1" /> 结构化歌词，可以携带逐字时间。详见 [结构化 / 逐字歌词](#structured-lyric) |
| `lrc` | `string` | <Badge type="danger" text="已废弃" /> 旧协议遗留的歌词文件 URL，不保证各端都会读取，请改用 `rawLrc` |

`rawLrc`、`translation`、`romanization` 只能是标准的行级 LRC 或纯文本，不要带行内时间标记（如 `<00:01.00>`）或其他格式；逐字时间请通过 `lines` 返回。

::: warning
旧版本的客户端不认识 `lines` 和 `romanization`，其中安卓版只会读取返回值中的 `rawLrc` 和 `translation`，没有 `rawLrc` 时会被认为没有歌词。因此即使返回了 `lines`，也建议同时返回 `rawLrc` 兜底。
:::


::: details 🌰 举个例子：
根据音乐获取歌词：

```javascript
module.exports = {
  // ...

  async getLyric(musicItem) {
    return {
      rawLrc: "[00:00.00] First Lyric", // 文本格式的歌词
      translation: "[00:00.00] 第一句歌词", // 文本格式的翻译
    };
  },
};
```

:::

#### 结构化 / 逐字歌词 (lines) <Since android="1.0.1" desktop="1.0.1" /> {#structured-lyric}

如果音源能提供逐字时间（每个字或每个词什么时候唱），或者想区分对唱的演唱者、标出背景人声，可以在返回值里加上 `lines`。

::: tip
安卓版和桌面版均从 `1.0.1` 版本开始支持结构化歌词。更早的版本会忽略 `lines`，只显示行级歌词。
:::

`lines` 是一个数组，每一项（`RawLyricLine`）表示一行歌词，即一次演唱的时间区间，以及这句话的原文、译文、音译：

| 键名 | 类型 | 说明 |
| :-------------: | :-----------: | :---- |
| `start` | `number` | **必填**。这一行开始的时刻，单位毫秒，从曲目开头（0 ms）算起 |
| `end` | `number` | 这一行结束的时刻，单位毫秒，从曲目开头算起。不知道就不填，不要拿下一行的 `start` 凑 |
| `original` | `RawLyricText` | **必填**。原文 |
| `translation` | `RawLyricText` | 译文 |
| `romanization` | `RawLyricText` | 音译，如罗马音、拼音；不限于拉丁字母 |
| `voice` | `string` | 演唱者标识。可以是任意字符串（如 `"v1"`、`"v2"`），客户端不关心具体内容，只用它判断两行是不是同一个人唱的 |
| `isBackground` | `boolean` | 这一行是否为背景人声（和声、叠句）。和 `voice` 互不影响：同一个演唱者也可以有背景行 |

原文、译文、音译的类型都是 `RawLyricText`，有两种写法：

- 字符串：整行文字，没有逐字时间；
- `RawLyricSegment[]`：一组带时间的片段，用来表示逐字（或逐词）时间。

每个片段（`RawLyricSegment`）的键值如下：

| 键名 | 类型 | 说明 |
| :-------------: | :-----------: | :---- |
| `start` | `number` | **必填**。这个片段开始的时刻，单位毫秒，从曲目开头算起（不是相对所在行的偏移） |
| `end` | `number` | 这个片段结束的时刻，单位毫秒，从曲目开头算起。不知道就不填 |
| `text` | `string` | **必填**。这个片段的文字。各片段的 `text` 按顺序直接拼接就是完整的一行，客户端不会在片段之间插入空格或其他分隔符 |

##### 插件需要遵守的规则

1. 所有时间都是 **毫秒**，从曲目 0 ms 起算，而且是最终值。如果音源的歌词带有 `[offset:]` 之类的偏移，需要插件先算进去。
2. 每一行必须有 `start` 和 `original`。没有时间轴的歌词（纯文本）不要放进 `lines`，只放在 `rawLrc` 里。
3. 片段按阅读顺序排列，后一个片段的 `start` 不能比前一个小。做不到时可以合并相邻片段，或者这一行直接给字符串。
4. 片段的 `start` 必须落在所在行的时间区间内（不早于行的 `start`；行有 `end` 时不晚于行的 `end`）。
5. 每个字符（包括空格和标点）恰好属于一个片段，不重复也不遗漏。片段的时长可以为 0。
6. 行与行可以在时间上重叠，`start` 也可以相同（对唱、叠句、背景人声）。数组的顺序不代表任何含义，客户端会按 `start` 排序。
7. 译文、音译可以写在每一行里，也可以放在顶层的 `translation` / `romanization` 字符串里由客户端合并，规则见 [客户端如何选用这些数据](#lyric-source-selection)。
8. 只返回可以 JSON 序列化的纯数据（不要有函数、`Date`、类实例等）。同一首歌每次返回的内容应当一致，因为结果会被长期缓存。
9. 拿不到逐字数据时，照常返回行级歌词，不要抛出异常。
10. 客户端支持结构化歌词（见 [宿主能力](#env-capabilities)）且返回了有效的 `lines` 时，`rawLrc` 可以省略。但仍然 **建议同时返回 `rawLrc`**，否则不认识 `lines` 的旧版本客户端会显示无歌词。

客户端会忽略它不认识的字段，后续协议只会新增可选字段，不会改变已有字段的含义。

##### 客户端如何选用这些数据 {#lyric-source-selection}

插件同时返回了 `lines` 和顶层的字符串时，客户端按下面的规则决定用哪一份：

1. **原文**：只要 `lines` 里有至少一行有效，原文就全部取自 `lines`，此时不会读取顶层的 `rawLrc`。
2. **译文和音译**：两者分别判断，规则相同。以译文为例：
   - `lines` 里只要有任意一行带了 `translation`，译文就只用行内的，顶层的 `translation` 会被忽略；
   - `lines` 里没有任何一行带 `translation`，客户端会把顶层的 `translation` 合并到 `lines` 上：
     - 顶层的 `translation` 带时间戳时，按时间就近匹配：每一行取时间最接近的一句译文，两者相差不能超过 300 ms，一句译文最多只会配给一行；配不上的行就没有译文。
     - 顶层的 `translation` 是纯文本时，按行号逐行对应。
     - 背景行（`isBackground` 为 `true`）不参与合并。
3. `lines` 缺失、不是数组、为空，或者没有任何一行有效时，完全按行级歌词处理：使用 `rawLrc` + `translation` + `romanization`。**只返回 `rawLrc` / `translation` 的旧插件，行为与之前完全一致。**

::: tip
- 对同一种文本（译文或音译），要么所有需要的行都写在行内，要么全部交给顶层字符串。不要只在一部分行里写，再指望剩下的行由顶层字符串补齐，因为只要有一行写在了行内，顶层的同名字符串就不会再被读取。
- 用哪一份数据与用户的设置无关。至于是否显示译文 / 音译、逐字高亮的样式、背景人声和演唱者如何展示，都由客户端决定，不同的端、不同的版本可能不一样。
:::

##### 不合规的数据会怎样

客户端不会尝试修复不合规的数据，只会逐级降级：逐字片段 → 整行字符串 → 去掉这段文本 → 去掉这一行 → 放弃整个 `lines`。例如：

| 情况 | 处理方式 |
| :---- | :---- |
| `lines` 不是数组、超过 3000 行，或者没有任何一行有效 | 放弃 `lines`，按行级歌词处理 |
| 某一行的 `start` 不是非负数，或者 `original` 没有可显示的文字 | 去掉这一行 |
| 某段文本里片段的时间不合规（早于所在行的 `start`、晚于所在行的 `end`、比前一个片段的 `start` 小等） | 这段文本降级为字符串（把各片段的文字拼起来），失去逐字效果 |
| 某段文本既不是字符串也不是数组、超过 300 个片段，或者有片段的 `text` 不是字符串 | 去掉这段文本；如果它是 `original`，整行都会被去掉 |
| `end` 不是数字，或者小于 `start` | 当作没有填 `end` |
| 时间带小数 | 四舍五入到整数毫秒 |

##### 宿主能力 (env.capabilities) <Since android="1.0.1" desktop="1.0.1" /> {#env-capabilities}

插件可以通过 `env.capabilities` 判断宿主（也就是运行插件的客户端）支持哪些能力。支持结构化歌词的客户端中，`env.capabilities.structuredLyric` 为 `true`。

```typescript
interface PluginEnv {
  // ...getUserVariables 等其他字段

  /** 宿主能力声明 */
  capabilities?: {
    /** 客户端是否会读取 getLyric 返回的 lines */
    readonly structuredLyric?: boolean;
  };
}
```

- `env.capabilities` 是静态、只读的，由客户端的版本决定，不会随调用变化，也 **与用户的任何设置无关**（比如用户关掉了译文或音译的显示，它依然是 `true`）。
- **缺失即不支持**：旧版本的客户端没有 `env.capabilities`，整个对象或其中某一项不存在都应当视为不支持。因此判断时要写成 `env.capabilities?.structuredLyric === true`，不要直接访问 `env.capabilities.structuredLyric`。
- 这个判断是可选的，主要用来在不支持的客户端上省掉获取逐字数据的开销（例如少发一次请求）。不做判断、每次都返回 `lines`，结果同样正确。

::: details 🌰 举个例子：
在支持结构化歌词的客户端上返回逐字歌词，同时返回 `rawLrc` 兜底：

```javascript
module.exports = {
  // ...

  async getLyric(musicItem) {
    // 行级歌词：所有版本的客户端都能显示，建议始终返回
    const result = {
      rawLrc: "[00:01.00]你好 世界\n[00:05.00]再见",
      translation: "[00:01.00]Hello world\n[00:05.00]Goodbye",
    };

    // 客户端支持结构化歌词时，再去获取 / 组装逐字数据
    if (env.capabilities?.structuredLyric === true) {
      result.lines = [
        {
          start: 1000,
          end: 4000,
          // 逐字歌词：各片段的 text 直接拼接就是这一行的完整文字（空格也要归到某个片段里）
          original: [
            { start: 1000, end: 1500, text: "你" },
            { start: 1500, end: 2200, text: "好 " },
            { start: 2200, end: 3000, text: "世" },
            { start: 3000, end: 4000, text: "界" },
          ],
        },
        {
          start: 5000,
          // 这一行没有逐字数据，直接给字符串
          original: "再见",
        },
      ];
      // 这里没有在行内写 translation，客户端会把上面顶层的 translation 按时间合并到每一行
    }

    return result;
  },
};
```

:::

### 获取专辑详情 (getAlbumInfo)

获取专辑详情，可省略。

当用户进入到专辑详情页时调用，用来补全 `albumItem` 缺失的属性，以及获取专辑下的音乐列表。

::: details 函数签名

```javascript
interface IGetAlbumInfoResult = {
    isEnd?: boolean;
    musicList: IMusicItem[],
    albumItem?: Partial<IAlbumItem>
}
type getAlbumInfo = (albumItem: IAlbumItem, page: number) => Promise<IGetAlbumInfoResult>;
```

:::

**参数**

- 入参：

函数接收 2 个参数

|   参数名    |     类型     | 说明                                       |
| :---------: | :----------: | :----------------------------------------- |
| `albumItem` | `IAlbumItem` | 要获取详细信息的专辑，是 `IAlbumItem` 类型 |
|   `page`    |   `number`   | 页码，从 `1` 开始                          |

- 返回值

返回值是个 `Promise` 对象，其内容键值类型如下：
| 键名 | 类型 | 说明 |
| :-------------: | :-----------: | :---- |
| `isEnd` | `boolean` | 专辑内歌曲是否已经到达页尾；默认是 `true` |
| `musicList` | `IMusicItem[]` | 专辑内的歌曲列表 |
| `albumItem` | `Partial<IAlbumItem>` | 专辑的一部分字段或者全部字段，用于补充专辑内的其他信息，如简介等。<br/> **仅当 `page <= 1` 时可选返回，其他情况不需要返回此字段** |

::: details 🌰 举个例子：
根据专辑简略信息获取专辑内的歌曲：

```javascript
module.exports = {
  // ...

  async getAlbumInfo(albumItem, page) {
    if (page <= 1) {
      return {
        isEnd: false,
        musicList: [],
        albumItem: {
          description: "这是专辑的补充说明",
        },
      };
    }

    // 其他页码正常返回
    return {
      isEnd: true,
      musicList: [],
    };
  },
};
```

:::

### 获取歌单详情 (getPlaylistInfo)

获取歌单详情，可省略。此函数和获取专辑详情类似。

当用户进入到歌单详情页时调用，用来补全 `playlistItem` 缺失的属性，以及获取歌单下的音乐列表。

::: tip
此函数在旧版本中叫做 `getMusicSheetInfo`，返回值中的 `playlistItem` 叫做 `sheetItem`。新版本 app 仍然兼容旧的写法，插件中同时存在新旧两种写法时，优先调用新的函数。
:::

::: details 函数签名

```javascript
interface IGetPlaylistInfoResult = {
    isEnd?: boolean;
    musicList: IMusicItem[],
    playlistItem?: Partial<IPlaylistItem>
}

type getPlaylistInfo = (playlistItem: IPlaylistItem, page: number) => Promise<IGetPlaylistInfoResult>;
```

:::

**参数**

- 入参：

函数接收 2 个参数

|   参数名    |       类型        | 说明                                            |
| :---------: | :---------------: | :---------------------------------------------- |
| `playlistItem` | `IPlaylistItem` | 要获取详细信息的歌单，是 `IPlaylistItem` 类型 |
|   `page`    |     `number`      | 页码，从 `1` 开始                               |

- 返回值

返回值是个 `Promise` 对象，其内容键值类型如下：
| 键名 | 类型 | 说明 |
| :-------------: | :-----------: | :---- |
| `isEnd` | `boolean` | 歌单内歌曲是否已经到达页尾；默认是 `true` |
| `musicList` | `IMusicItem[]` | 歌单内的歌曲列表 |
| `playlistItem` | `Partial<IPlaylistItem>` | 歌单的一部分字段或者全部字段，用于补充歌单内的其他信息，如简介等。<br/> **仅当 `page <= 1` 时可选返回，其他情况不需要返回此字段** |

::: details 🌰 举个例子：
根据歌单简略信息获取歌单内的歌曲：

```javascript
module.exports = {
  // ...

  async getPlaylistInfo(playlistItem, page) {
    if (page <= 1) {
      return {
        isEnd: false,
        musicList: [],
        playlistItem: {
          description: "这是歌单的补充说明",
        },
      };
    }

    // 其他页码正常返回
    return {
      isEnd: true,
      musicList: [],
    };
  },
};
```

:::

### 获取作者作品 (getArtistWorks)

获取作者作品，可省略。

当用户进入作者详情页时调用，用来获得作者的歌曲/专辑信息。

::: details 函数签名

```javascript
type ArtistMediaType = 'music' | 'album';

type getArtistWorks = <T extends ArtistMediaType>(
    artistItem: ArtistItem,
    page: number,
    type: T,
) => Promise<ISearchResult<T>>;
```

:::

**参数**

- 入参：

函数接收 3 个参数

|    参数名    |         类型         | 说明                                        |
| :----------: | :------------------: | :------------------------------------------ |
| `artistItem` |    `IArtistItem`     | 要获取详细信息的作者，是 `IArtistItem` 类型 |
|    `page`    |       `number`       | 页码，从 `1` 开始                           |
|    `type`    | `'music' \| 'album'` | 作品类型，取值为左侧二者之一；<br/> 含义依次为：歌曲、专辑 |

- 返回值

返回值是个 `Promise` 对象，其内容键值类型如下：
| 键名 | 类型 | 说明 |
| :-------------: | :-----------: | :---- |
| `isEnd` | `boolean` | 当前作者的歌曲或者专辑页是否已经到达页尾；默认是 `true` |
| `data` | `IMediaItem[]` | `data`的类型和入参中的搜索类型 `type` 有关。<br/> 如果搜索类型是`music`，`data`的类型是 `IMusicItem[]`；<br /> 如果搜索类型是`album`，`data`的类型是 `IAlbumItem[]`； |

::: details 🌰 举个例子：
根据作者信息获取作者的作品：

```javascript
module.exports = {
  // ...

  async getArtistWorks(artistItem, page, type) {
    // 获取作者的音乐
    if (type === "music") {
      return {
        isEnd: true,
        data: [],
      };
    }
    // 获取作者的专辑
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

### 导入单曲 (importMusicItem)

导入单曲，可省略。

当用户进入插件管理页，点击“导入单曲”，输入 URL 并确认后会调用此方法。

::: warning
此函数缺失时，插件管理页不会出现 “导入单曲” 按钮。
:::

::: details 函数签名

```javascript
// 导入单曲
type importMusicItem = (urlLike: string) => Promise<IMusicItem>;
```

:::

**参数**

- 入参：

函数接收 1 个参数

|  参数名   |   类型   | 说明                                                                                                                                               |
| :-------: | :------: | :------------------------------------------------------------------------------------------------------------------------------------------------- |
| `urlLike` | `string` | 用户输入的文本，可能包含 `url` 或 `id` 等信息。<br /> 一般来说，你需要在函数体内用正则表达式或者字符串匹配找到 `url` 或者 `id`，然后做进一步处理。 |

- 返回值

返回值是个 `Promise<IMusicItem>` 对象。

::: details 🌰 举个例子：

```javascript
const axios = require("axios");

module.exports = {
  // ...

  async importMusicItem(urlLike) {
    // 导入单曲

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

### 导入歌单 (importPlaylist)

导入歌单，可省略。

当用户进入插件管理页，点击“导入歌单”，输入 URL 并确认后会调用此方法。

::: warning
此函数缺失时，插件管理页不会出现 “导入歌单” 按钮。

此函数在旧版本中叫做 `importMusicSheet`，新版本 app 仍然兼容。
:::

::: details 函数签名

```javascript
// 导入歌单
type importPlaylist = (urlLike: string) => Promise<IMusicItem[]>;
```

:::

**参数**

- 入参：

函数接收 1 个参数

|  参数名   |   类型   | 说明                                                                                                                                               |
| :-------: | :------: | :------------------------------------------------------------------------------------------------------------------------------------------------- |
| `urlLike` | `string` | 用户输入的文本，可能包含 `url` 或 `id` 等信息。<br /> 一般来说，你需要在函数体内用正则表达式或者字符串匹配找到 `url` 或者 `id`，然后做进一步处理。 |

- 返回值

返回值是个 `Promise<IMusicItem[]>` 对象，即一个音乐类型的数组。

::: details 🌰 举个例子：

```javascript
const axios = require("axios");

module.exports = {
  // ...

  async importPlaylist(urlLike) {
    // 导入歌单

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

### 获取榜单列表 (getTopLists)

获取榜单列表，可省略。

当用户进入榜单页面时会调用此方法。

::: warning
此函数缺失时，榜单页的 tab 中不会显示此插件。

如果榜单的参数不会经常变化，可以直接硬编码在函数中。
:::

::: details 函数签名

```javascript
/** 榜单分组信息 */
interface IPlaylistGroupItem {
  title?: string;
  data: Array<IPlaylistItem>;
}

// 获取榜单信息
type getTopLists = () => Promise<IPlaylistGroupItem[]>;
```

:::

**参数**

- 入参：

函数没有入参。

- 返回值

返回值是个 `Promise<IPlaylistGroupItem[]>` 数组，即榜单分组信息。**数组的每一项**键值类型如下：

|  键名   |        类型         | 说明                                                                                                                                                                    |
| :-----: | :-----------------: | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `title` |      `string`       | 分组名。如果不需要分组，则忽略此字段。                                                                                                                                  |
| `data`  | `IPlaylistItem[]` | 榜单对象数组。<br />注意：这里的榜单仅仅是数据结构和歌单相同，进入榜单页时并不会调用 `getPlaylistInfo` 函数，而是会调用下文的 `getTopListDetail` 获取榜单的详细信息。 |

::: details 🌰 举个例子：

```javascript
module.exports = {
  // ...

  async getTopLists() {
    // 获取榜单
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

### 获取榜单详情 (getTopListDetail)

获取榜单详情（榜单中的音乐），可省略。

当用户在榜单页点击某个具体的榜单时会调用此方法。

::: details 函数签名

```typescript
interface ITopListInfoResult {
  isEnd?: boolean;
  topListItem?: IPlaylistItem;
  musicList?: IMusicItem[];
}
// 获取榜单详情
type getTopListDetail = (
  topListItem: IPlaylistItem,
  page: number
) => Promise<ITopListInfoResult>;
```

:::

**参数**

- 入参：

函数接收 2 个参数

|    参数名     |       类型        | 说明                                                                      |
| :-----------: | :---------------: | :------------------------------------------------------------------------ |
| `topListItem` | `IPlaylistItem` | 榜单条目，即 `getTopLists` 返回的榜单分组列表中的某一个 `IPlaylistItem` |
|    `page`     |     `number`      | 页码，从 `1` 开始                                                         |

- 返回值

返回值是个 `Promise` 对象，其键值类型如下：

|     键名      |       类型        | 说明                            |
| :-----------: | :---------------: | :------------------------------ |
|    `isEnd`    |     `boolean`     | 是否到达列表结尾，默认为 `true` |
| `topListItem` | `IPlaylistItem` | 补充说明的歌单信息              |
|  `musicList`  |  `IMusicItem[]`   | 当前页码的歌曲                  |

::: details 🌰 举个例子：

```javascript
module.exports = {
  // ...

  async getTopListDetail(topListItem) {
    // 获取榜单详情

    return {
      musicList: [],
    };
  },
};
```

:::

### 获取推荐歌单 tag (getRecommendPlaylistTags)

获取热门歌单的 tag 分类，可省略。

当用户进入推荐歌单页，且点击对应插件时，会调用此函数。

::: tip
此函数在旧版本中叫做 `getRecommendSheetTags`，新版本 app 仍然兼容。
:::

::: details 函数签名

```typescript
interface ITag {
  // tag 的唯一标识
  id: string;
  // tag 标题
  title: string;
}

interface ITagGroup {
  // 分组标题
  title: string;
  // tag 列表
  data: ITag[];
}

interface IGetRecommendPlaylistTagsResult {
  // 固定的tag
  pinned?: ITag[];
  // 更多面板中的tag
  data?: ITagGroup[];
}

type getRecommendPlaylistTags = () => Promise<IGetRecommendPlaylistTagsResult>;
```

:::

**参数**

- 入参：

函数没有入参。

- 返回值

返回值是个 `Promise<IGetRecommendPlaylistTagsResult>` 对象。其内容键值类型如下：

|   键名   |     类型      | 说明                                                                                          |
| :------: | :-----------: | :-------------------------------------------------------------------------------------------- |
| `pinned` |    `ITag[]`     | 固定在顶部的 `tag`。每个 `tag` 至少包含 `id` 和 `title` 两个字段，`id` 不能为空字符串                              |
|  `data`  | `ITagGroup[]` | `tag` 分组数组。<br /> 每个分组可选包含一个标题 `title`，以及该分组下的所有 `ITag` 类型的标签 |

::: details 🌰 举个例子：

```javascript
module.exports = {
  // ...

  async getRecommendPlaylistTags() {
    // 获取推荐歌单 tag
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

### 获取某个 tag 下的所有歌单 (getRecommendPlaylistsByTag)

获取某个 `tag` 下的所有歌单列表，可省略。

当用户点击某个 `tag` 时会调用此方法。当点击某个具体的歌单时，会进入具体歌单页面，并调用 `getPlaylistInfo` 获取歌单信息。

::: tip
此函数在旧版本中叫做 `getRecommendSheetsByTag`，新版本 app 仍然兼容。
:::

::: details 函数签名

```typescript
// 获取某个 tag 下的所有歌单
type getRecommendPlaylistsByTag = (
  tag: ITag,
  page?: number
) => Promise<{
  isEnd: boolean;
  data: Array<IPlaylistItem>;
}>;
```

:::

**参数**

- 入参：

函数接收 2 个参数

| 参数名 |   类型   | 说明              |
| :----: | :------: | :---------------- |
| `tag`  |  `ITag`  | 某个 `tag`        |
| `page` | `number` | 页码，从 `1` 开始 |

:::warning
需要注意，第一个分类固定为【默认】，打开推荐歌单时会先用 `{ id: "", title: "" }` 作为 `tag` 调用此方法。请处理 `id` 为空字符串的情况，通常返回默认的推荐歌单。

1.0.2 及更早的安卓版默认选中 `getRecommendPlaylistTags` 返回的第一个 `tag`。
:::

- 返回值

返回值是个 `Promise` 对象，其键值类型如下：

|  键名   |        类型         | 说明                            |
| :-----: | :-----------------: | :------------------------------ |
| `isEnd` |      `boolean`      | 是否到达列表结尾，默认为 `true` |
| `data`  | `IPlaylistItem[]` | 歌单列表                        |

::: details 🌰 举个例子：

```javascript
module.exports = {
  // ...

  async getRecommendPlaylistsByTag(tagItem, page) {
    // 获取某个 tag 下的所有歌单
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


### 获取某个歌曲的评论 (getMusicComments) <Badge type="tip" text="安卓版" />

获取某个歌曲的评论，可省略。

当用户点击评论图标时会调用此方法。目前只有安卓版支持查看评论。

::: details 函数签名

```typescript
// 获取某个歌曲的评论
type getMusicComments = (
  musicItem: IMusicItem,
  page?: number
) => Promise<{
  isEnd: boolean;
  data: Array<IComment>;
}>;
```

:::

**参数**

- 入参：

函数接收 2 个参数

| 参数名 |   类型   | 说明              |
| :----: | :------: | :---------------- |
| `musicItem`  |  `IMusicItem`  | 某个歌曲       |
| `page` | `number` | 页码，从 `1` 开始 |


- 返回值

返回值是个 `Promise` 对象，其键值类型如下：

|  键名   |        类型         | 说明                            |
| :-----: | :-----------------: | :------------------------------ |
| `isEnd` |      `boolean`      | 是否到达列表结尾，默认为 `true` |
| `data`  | `IComment[]` | 评论列表                        |

::: details 🌰 举个例子：

```javascript
module.exports = {
  // ...

  async getMusicComments(musicItem, page) {
    // 获取某个歌曲的所有评论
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
