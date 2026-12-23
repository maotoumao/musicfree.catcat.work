---
outline: deep
---

# 运行环境 <Since android="next" desktop="next" />

插件的 JavaScript 运行环境与 App 隔离。已安装的插件最多分在 4 个运行时里，共用一个运行时的插件也共用全局对象。**不要往 `globalThis`、`window` 或 `self` 上写数据**，也不要修改内置对象的原型或共享库。

两端都用严格模式执行 CommonJS 模块。用 `module.exports` 导出插件。MusicFree 只识别加载结束时已经定义好的方法。

## 可以直接用什么 {#globals}

插件里可以直接用 `require`、`module`、`exports` 和 [`env`](/plugin/protocol#env-capabilities)，不要从 `globalThis` 上取。用 `env.getUserVariables()` 或 `env.userVariables` 读用户变量，用 `env.os`、`env.appVersion` 和 `env.lang` 判断系统、App 版本和界面语言。

除了 `Promise`、`Map`、`Intl` 等 JavaScript 内置对象，还可以用这些全局 API。

| 用途 | 可用的 API |
| --- | --- |
| 网络 | `fetch`、`Headers`、`Request`、`Response`、异步 `XMLHttpRequest`、`AbortController`、`AbortSignal`、`FormData` |
| 数据和编码 | `URL`、`URLSearchParams`、`Buffer`、`Blob`、`File`、`FileReader`、`TextEncoder`、`TextDecoder`、`atob`、`btoa`、`structuredClone` |
| 流和事件 | `ReadableStream`、`WritableStream`、`TransformStream`、`TextEncoderStream`、`TextDecoderStream` 等流 API，以及 `Event`、`CustomEvent`、`EventTarget`、`DOMException` |
| 定时和调度 | `setTimeout`、`setInterval`、`setImmediate` 和对应的 `clear*`，`queueMicrotask`、`requestAnimationFrame`、`requestIdleCallback` 和对应的 `cancel*` |
| 其他 | `crypto.getRandomValues`、`performance.now()`、`performance.timeOrigin`、`navigator.product`、`console` |

`require` 支持 [8 个内置 npm 包](/plugin/internal-pkgs) 和 `musicfree/storage`（也叫 `@musicfree/storage`）。为兼容旧插件，`@react-native-cookies/cookies` 也能引入，但不会读写 Cookie。其他模块名会抛错。

插件无法访问 App 内部对象、原生模块、Node.js 或 Electron API。没有 DOM、`global`、`WebSocket` 或 `alert`。插件里的 `process.env` 指向 `env`，`globalThis.process.env` 是空对象。

## 网络请求 {#network}

只支持 HTTP 和 HTTPS，不使用 HTTP 缓存。iOS 版只能请求 `https://` 地址和本地网络里的 `http://` 地址。普通请求默认使用 `Accept-Encoding: gzip` 和 `User-Agent: MusicFree/<版本号>`，可以自行设置 `User-Agent`。

- 每个插件有自己的 `axios` 实例，默认超时 **2 秒**。需要更久可以写 `axios.get(url, { timeout: 5000 })`。超时或连接被拒绝时，检查 `error.code`（`ERR_NETWORK`）和 `error.cause`。
- `axios` 默认跟随重定向，最多 20 次，超限报 `ERR_FR_TOO_MANY_REDIRECTS`。最终地址可读 `res.request.responseURL` 或 `res.request.res.responseUrl`。

想自己处理 3xx，把 `maxRedirects` 设为 `0`，并用 `validateStatus` 接受 3xx 响应。

```javascript
const axios = require("axios");

async function getWithoutRedirects(url) {
  return axios.get(url, {
    maxRedirects: 0,
    validateStatus: status => status >= 200 && status < 400,
  });
}
```

`fetch` 没有默认超时，但仍受下方的[请求时限](#limits)约束。它总是跟随重定向，最终地址看 `res.url`，`res.redirected` 始终为 `false`。没有 `res.body` 流，读取内容请用 `res.text()`、`res.json()` 或 `res.arrayBuffer()`。

### Cookie {#cookie}

每个插件单独保存 Cookie，重建实例时保留。重启 App 后只保留带过期时间且未过期的 Cookie。

`axios`、`fetch` 和 XHR 默认都会发送匹配的 Cookie，并保存响应里的 Cookie。

- 手动设置 `Cookie` 请求头后，默认只用你写的 Cookie，本次也不会自动保存 Cookie。同站重定向会保留这个头，跨站重定向会去掉它。
- 想同时用已保存的 Cookie，显式设置 `withCredentials: true`（`fetch` 用 `credentials: 'include'`）。同名时以手写的为准，只补上缺少的名字。
- 设置 `withCredentials: false`（`fetch` 用 `credentials: 'omit'`）会关闭自动发送和保存，手写的头仍会发出。

读取响应头时，`axios` 的 `res.headers["set-cookie"]` 每条 Cookie 各占一项，不要按逗号拆分。`fetch` 会把多条合成一个字符串，没有 `getSetCookie()`。

## 保存数据 {#storage}

更新插件、插件卡死或崩溃、手机内存不足时，MusicFree 可能会重建插件实例。顶层代码会重新执行，**模块级变量可能丢失**。

| 存储 | 每个插件的上限 | 适合保存 |
| --- | --- | --- |
| `musicfree/storage` | 10 MB | 重启后还要用的数据，卸载插件时清空 |
| `storage.session` | 1 MB | 翻页游标等临时数据。实例重建时保留，更新或卸载插件、退出 App 时清空 |

两者都同步读写字符串。`getItem(key)` 找不到时返回 `null`，用 `setItem(key, value)` 写入，`removeItem(key)` 删除。超出上限的写入不生效，会记日志，不抛错。

1.0.2 及更早版本的手机端没有 `musicfree/storage`，桌面端没有 `storage.session`。下面的例子在旧版上会跳过不支持的操作。请在插件方法里调用这两个函数。

```javascript
let storage;
try {
  storage = require("musicfree/storage");
} catch (err) {
  // 旧版手机端
}

const session = storage && storage.session;

function saveProgress(playlistId, cursor) {
  if (storage) storage.setItem("lastPlaylist", String(playlistId));
  if (session) session.setItem("cursor", String(cursor));
}

function readProgress() {
  return {
    playlistId: storage ? storage.getItem("lastPlaylist") : null,
    cursor: session ? session.getItem("cursor") : null,
  };
}
```

保存对象时用 `JSON.stringify`，并带上数据版本号。读取时如果解析失败或不认识这个版本，就当作没有保存过。

## 时间和大小限制 {#limits}

| 操作 | 限制 |
| --- | --- |
| 加载插件 | 10 秒。超时后不再自动加载，更新插件、在插件管理中关闭后重新打开，或重启 App 后可重试 |
| 连续计算 | 手机端限 10 秒 CPU 时间，连续执行约 30 秒也会中断。桌面端连续约 5 秒无响应就会中断 |
| 网络请求 | 每次最长 120 秒，响应最大 32 MB。同时最多 64 个请求，同一主机最多 5 个 |
| 方法返回值 | 按估算最大 16 MB，最深 64 层，其中 `ArrayBuffer` 和 `TypedArray` 合计最多 1 MB |

计算超限会重建运行时，共用它的其他插件也可能需要重新加载。被中断的插件仍可使用，插件列表会显示连续异常次数，任意一次方法调用成功后清零。手机端因连续执行约 30 秒而中断的不计入次数。

等待网络的时间计入调用时限，不计入连续计算时间。播放时单次取音源、取歌词各限 10 秒，换源搜索限 8 秒。用户主动搜索没有额外的调用时限。调大 `axios` 的 `timeout` 不会延长这些时限。

## 哪些写法不可靠 {#pitfalls}

- 不要在加载时发请求或启动定时器，也不要依赖 `setInterval` 一直轮询。把请求放在 `search`、`getMediaSource` 等方法里。
- 把入参当作只读快照。修改不会传回 App，请直接返回结果。
- 返回普通对象或数组。只保留对象自身可枚举的字段，函数和 Symbol 会被忽略，`Date` 会调用 `toJSON()`。循环引用、读取时报错的属性或超出限制都可能导致 `RESULT_INVALID`。

## 两端还有哪些差异 {#differences}

| 写法或情况 | 手机端 | 桌面端 |
| --- | --- | --- |
| 在 `let x` 声明前执行 `typeof x` | 得到 `"undefined"` | 报 `ReferenceError` |
| 给 `const` 重新赋值 | 即使那一行不会执行，整个插件也加载失败 | 执行到那一行才报 `TypeError` |
| 异步生成器 `async function*` | 加载失败 | 支持 |
| `Date.parse("2024/01/02")` | 可能得到 `NaN` | 能解析。两端通用请写 `"2024-01-02"` |
| 内存耗尽 | 可能导致整个 App 退出 | 插件可能全部中断，主界面仍可用 |

`Intl` 的默认语言和排序结果可能不同，需要一致时请指定语言。错误栈、`Function.prototype.toString()`、新内置对象、定时器精度、请求头的大小写和顺序、网络协议和代理设置也可能不同。判断平台用 `env.os` 或 `process.platform`。

## 从 1.0.2 及更早版本升级 {#upgrade}

### 桌面端

- 严格模式下，给未声明的变量赋值会报错。引入未知模块时，旧版返回 `null`，现在会抛错。移除对 `WebAssembly`、`SharedArrayBuffer`、`Atomics` 的依赖。
- `axios` 默认超时从 15 秒改为 2 秒，开始自动管理 Cookie。检查超时处理和登录状态。没有请求体时，别依赖 `axios` 发出手写的 `Content-Type`。
- `responseType: 'arraybuffer'` 现在返回 `ArrayBuffer`。用 `axios` 读取文字时会按 charset 或 BOM 解码，但 `new TextDecoder('gbk')` 会报 `RangeError`。
- 旧存储里的非字符串值会转成 JSON 字符串。检查读取逻辑，并确认用到的 `cheerio` 接口在 `1.0.0-rc.12` 可用。
- 定时器返回数字，`setInterval` 最短间隔为 4 毫秒。`setImmediate` 和 Promise 回调按加入队列的顺序执行。

### 手机端

- 移除对 App 全局变量和原生模块的依赖。现在可以直接用 `Buffer`，也可以用 `process.ensurePluginInitialized` 等待插件加载完成。
- 旧版自动保存的 Cookie 不会迁移，首次使用时需要重新获取。用户变量里填写的 Cookie 不受影响。
- 检查设置过 `maxRedirects: 0` 的请求是否处理了 3xx。如果自己解析 `set-cookie`，请检查[新的返回格式](#cookie)。
- `env.lang` 现在跟随界面语言。`for (let …)` 里的闭包能读到每轮各自的值。不要用顶层 `arguments` 取参数。
