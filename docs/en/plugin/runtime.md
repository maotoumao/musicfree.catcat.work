---
outline: deep
---

# Plugin runtime <Since android="next" desktop="next" />

Plugins run in JavaScript runtimes separate from the app. Installed plugins share up to four runtimes, so several plugins may share a global object. **Keep data off `globalThis`, `window`, and `self`.** Leave built-in prototypes and shared libraries unchanged.

Both platforms run CommonJS modules in strict mode. Export your plugin with `module.exports`. Define all methods before the module finishes loading. MusicFree won't pick up methods added later.

## Available APIs {#globals}

Use `require`, `module`, `exports`, and [`env`](/en/plugin/protocol#env-capabilities) directly in your plugin. They aren't properties of `globalThis`. Read user variables with `env.getUserVariables()` or `env.userVariables`. Check the platform, app version, and interface language with `env.os`, `env.appVersion`, and `env.lang`.

Alongside JavaScript built-ins such as `Promise`, `Map`, and `Intl`, you can use these global APIs.

| Purpose | APIs |
| --- | --- |
| Networking | `fetch`, `Headers`, `Request`, `Response`, asynchronous `XMLHttpRequest`, `AbortController`, `AbortSignal`, `FormData` |
| Data and encoding | `URL`, `URLSearchParams`, `Buffer`, `Blob`, `File`, `FileReader`, `TextEncoder`, `TextDecoder`, `atob`, `btoa`, `structuredClone` |
| Streams and events | Stream APIs including `ReadableStream`, `WritableStream`, `TransformStream`, `TextEncoderStream`, and `TextDecoderStream`, plus `Event`, `CustomEvent`, `EventTarget`, and `DOMException` |
| Scheduling | `setTimeout`, `setInterval`, `setImmediate` and their `clear*` methods, `queueMicrotask`, `requestAnimationFrame`, `requestIdleCallback` and their `cancel*` methods |
| Other | `crypto.getRandomValues`, `performance.now()`, `performance.timeOrigin`, `navigator.product`, `console` |

`require` supports the [eight built-in npm packages](/en/plugin/internal-pkgs) and `musicfree/storage` (also available as `@musicfree/storage`). For compatibility, `@react-native-cookies/cookies` still loads, but it can't read or write cookies. Other module names throw an error.

Plugins can't access app internals, native modules, Node.js, or Electron APIs. There's no DOM, `global`, `WebSocket`, or `alert`. In plugin code, `process.env` refers to `env`. Reading `globalThis.process.env` gives you an empty object.

## Network requests {#network}

Only HTTP and HTTPS are supported. Requests bypass the HTTP cache. On iOS, plugins can request only `https://` URLs and `http://` URLs on the local network. Ordinary requests use `Accept-Encoding: gzip` by default. You can override the default `User-Agent`, `MusicFree/<version>`.

- Each plugin has its own `axios` instance with a **2-second** default timeout. For a longer timeout, use `axios.get(url, { timeout: 5000 })`. For timeouts or refused connections, check `error.code` (`ERR_NETWORK`) and `error.cause`.
- By default, `axios` follows up to 20 redirects and reports `ERR_FR_TOO_MANY_REDIRECTS` if it exceeds the limit. Read the final URL from `res.request.responseURL` or `res.request.res.responseUrl`.

To handle 3xx responses yourself, set `maxRedirects` to `0` and accept 3xx status codes with `validateStatus`.

```javascript
const axios = require("axios");

async function getWithoutRedirects(url) {
  return axios.get(url, {
    maxRedirects: 0,
    validateStatus: status => status >= 200 && status < 400,
  });
}
```

`fetch` has no default timeout, though the [request limit](#limits) still applies. It always follows redirects. Check `res.url` for the final URL. The value of `res.redirected` is always `false`. There is no `res.body` stream. Read the response with `res.text()`, `res.json()`, or `res.arrayBuffer()`.

### Cookies {#cookie}

MusicFree keeps separate cookies for each plugin. Cookies survive an instance restart. Only unexpired cookies with an expiration date survive an app restart.

By default, `axios`, `fetch`, and XHR send matching cookies and save cookies from responses.

- If you set a `Cookie` header, MusicFree sends only that header's cookies by default and skips saving cookies for this request. It keeps the header on same-site redirects and drops it on cross-site redirects.
- To include saved cookies too, set `withCredentials: true` or use `credentials: 'include'` with `fetch`. Your header takes precedence. MusicFree adds only cookies whose names are missing from it.
- Set `withCredentials: false` or use `credentials: 'omit'` with `fetch` to disable automatic sending and saving. MusicFree still sends any `Cookie` header you set.

In `axios`, `res.headers["set-cookie"]` contains one entry per cookie. Don't split entries on commas. With `fetch`, you get one combined string and there's no `getSetCookie()` method.

## Saving data {#storage}

A plugin update, a stalled runtime, a crash, or low memory on mobile can cause MusicFree to recreate your plugin instance. Top-level code runs again and **module-level variables can lose their values**.

| Storage | Per plugin | Lifetime |
| --- | --- | --- |
| `musicfree/storage` | 10 MB | Survives app restarts. Uninstalling the plugin clears it. |
| `storage.session` | 1 MB | Use for temporary data such as pagination cursors. Survives instance restarts. Updating or uninstalling the plugin or quitting the app clears it. |

Both stores work synchronously and hold strings. Use `setItem(key, value)` to write, `getItem(key)` to read, and `removeItem(key)` to delete. A missing key returns `null`. Writes over the limit have no effect and log an error without throwing.

In version 1.0.2 and earlier, mobile lacks `musicfree/storage` and desktop lacks `storage.session`. This example skips unavailable operations. Call these functions from your plugin methods.

```javascript
let storage;
try {
  storage = require("musicfree/storage");
} catch (err) {
  // Older mobile versions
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

For objects, include a data version and use `JSON.stringify`. Treat unreadable data or an unknown version as a missing entry.

## Time and size limits {#limits}

| Operation | Limit |
| --- | --- |
| Loading | 10 seconds. After a timeout, MusicFree won't load that plugin again until you update it, turn it off and on in the plugin manager, or restart the app. |
| Continuous computation | Mobile allows 10 seconds of CPU time or about 30 seconds of uninterrupted execution, whichever comes first. Desktop interrupts the plugin after about 5 seconds without a response. |
| Requests | 120 seconds per request, 32 MB per response. Up to 64 simultaneous requests in total and 5 per host. |
| Method result | Up to an estimated 16 MB and 64 levels deep, including up to 1 MB of `ArrayBuffer` and typed array data in total. |

Exceeding the computation limit restarts the runtime. Other plugins sharing it may need to reload. An interrupted plugin stays available. The plugin list shows how many times in a row it has failed, and the count resets after any successful method call. Interruptions caused by the 30-second limit on mobile aren't counted.

Waiting for the network counts toward the call's time limit but uses no computation time. During playback, each source or lyrics lookup has a 10-second limit. Searching for an alternative source has an 8-second limit. User-initiated searches have no additional time limit. Increasing the `axios` timeout won't extend these limits.

## Patterns to avoid {#pitfalls}

- Avoid requests and timers at load time. Move requests into methods like `search` or `getMediaSource`. Don't rely on `setInterval` to poll indefinitely.
- Treat arguments as read-only snapshots. The app won't see changes you make to them. Return the result instead.
- Return plain objects or arrays. Only an object's own enumerable fields survive. Functions and symbols are omitted, and dates use `toJSON()`. Circular references, getters that throw, or oversized results can cause `RESULT_INVALID`.

## Platform differences {#differences}

| Case | Mobile | Desktop |
| --- | --- | --- |
| `typeof x` before `let x` | Returns `"undefined"` | Throws `ReferenceError` |
| Reassigning a `const` | The entire plugin fails to load, even in unreachable code | Throws `TypeError` when that line runs |
| Async generators (`async function*`) | Plugin fails to load | Supported |
| `Date.parse("2024/01/02")` | May return `NaN` | Parses successfully. Use `"2024-01-02"` for both platforms. |
| Running out of memory | May crash the entire app | May interrupt all plugins while the main UI stays available |

Specify a locale when using `Intl` for consistent sorting. Default locales, stack traces, `Function.prototype.toString()`, newer built-ins, timer precision, header casing and order, network protocols, and proxy settings can vary. Use `env.os` or `process.platform` to identify the platform.

## Upgrading from 1.0.2 or earlier {#upgrade}

### Desktop

- In strict mode, assigning to an undeclared variable throws an error. Unknown modules used to return `null` and now throw. Remove dependencies on `WebAssembly`, `SharedArrayBuffer`, and `Atomics`.
- The default `axios` timeout dropped from 15 seconds to 2. Cookies are now managed automatically. Check timeout handling and sign-in flows. Avoid relying on a custom `Content-Type` for requests without a body.
- `responseType: 'arraybuffer'` now returns an `ArrayBuffer`. `axios` decodes text using the charset or BOM, but `new TextDecoder('gbk')` throws a `RangeError`.
- Existing non-string values in storage are converted to JSON text. Check how you read them and verify that your `cheerio` calls work with `1.0.0-rc.12`.
- Timers return numbers. The minimum `setInterval` delay is 4 ms. Callbacks scheduled with `setImmediate` and promises run in the order they were queued.

### Mobile

- Remove dependencies on app globals and native modules. You can now use `Buffer` directly and await `process.ensurePluginInitialized` for the plugin to finish loading.
- Cookies saved automatically by older versions don't carry over. Fetch them again on first use. Cookies entered as user variables are unaffected.
- Check that requests with `maxRedirects: 0` handle 3xx responses. If you parse `set-cookie` yourself, check the [new header format](#cookie).
- `env.lang` now follows the interface language. Closures in a `for (let …)` loop capture each iteration's value. Avoid reading parameters from top-level `arguments`.
