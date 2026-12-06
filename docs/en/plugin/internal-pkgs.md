---
outline: deep
---

# Built-in npm packages

MusicFree includes the npm packages below. Plugins can use them directly without bundling their source code. In web development terms, these packages are all marked as external:

| npm package | Android version | Desktop version | Notes |
| ----------- | ----------- | ---------- | -------------------- |
| crypto-js | 4.2.0 | 4.2.0 | Encryption and decryption |
| dayjs | 1.11.21 | 1.11.23 | Date and time utilities |
| axios | 1.19.0 | 1.21.1 | Network requests |
| big-integer | 1.6.52 | 1.6.52 | Large integers |
| qs | 6.15.3 | 6.17.1 | Parameter serialization |
| he | 1.2.0 | 1.2.0 | HTML entity encoding and decoding |
| cheerio | 1.0.0-rc.12 | 1.2.0 (Windows 7 and legacy macOS builds: 1.0.0-rc.12) | HTML parsing |
| webdav | 5.10.0 | 5.10.0 | WebDAV |

::: warning
On Android, `axios` in plugins has a default timeout of **2 seconds**. For longer requests, set `timeout` explicitly, for example with `axios.get(url, { timeout: 10000 })`.
:::

For example, you can use `axios` directly in a plugin:

```javascript
const axios = require("axios");

module.exports = {
  // ... Plugin instance
  platform: "插件名",
  version: "0.0.0",
  // ...
};
```

To use `lodash` in a plugin, a direct import like this won't work:

```javascript
const lodash = require("lodash");
```

For packages that MusicFree doesn't include, such as `lodash`, use `webpack` or another tool to bundle the package's source code into your final plugin. Bundling is outside the scope of this guide.
