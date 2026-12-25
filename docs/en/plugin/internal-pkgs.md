---
outline: deep
---

# Built-in npm packages

The new [plugin runtime](/en/plugin/runtime) includes the same package versions on mobile and desktop. Load them directly with `require` and leave them out of your bundle.

| npm package | Both platforms | Purpose |
| --- | --- | --- |
| crypto-js | 4.2.0 | Encryption and decryption |
| dayjs | 1.11.21 | Date and time utilities |
| axios | 1.21.1 | [Network requests](/en/plugin/runtime#network) |
| big-integer | 1.6.52 | Large integers |
| qs | 6.15.3 | Query string parsing and serialization |
| he | 1.2.0 | HTML entity encoding and decoding |
| cheerio | 1.0.0-rc.12 | HTML parsing |
| webdav | 5.10.0 | WebDAV access |

```javascript
const axios = require("axios");
```

Use webpack or a similar tool to bundle other npm packages, such as `lodash`, with your plugin. Packages with native dependencies won't work.

In MusicFree 1.0.2 and earlier, package versions may differ between platforms. Test on the versions you support.
