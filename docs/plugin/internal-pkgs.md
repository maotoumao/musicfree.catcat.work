---
outline: deep
---

# 内置的 npm 包

在新的[运行环境](/plugin/runtime)中，手机端和桌面端内置的 npm 包及版本相同。可以直接用 `require` 引入，不需要打包进插件。

| npm 包名 | 两端版本 | 用途 |
| --- | --- | --- |
| crypto-js | 4.2.0 | 加解密 |
| dayjs | 1.11.21 | 日期和时间 |
| axios | 1.21.1 | [网络请求](/plugin/runtime#network) |
| big-integer | 1.6.52 | 大整数运算 |
| qs | 6.15.3 | 查询参数解析和序列化 |
| he | 1.2.0 | HTML 实体编码和解码 |
| cheerio | 1.0.0-rc.12 | HTML 解析 |
| webdav | 5.10.0 | 访问 WebDAV 服务 |

```javascript
const axios = require("axios");
```

其他 npm 包（如 `lodash`）需要用 webpack 等工具打包进插件，且不能依赖原生模块。

1.0.2 及更早版本两端的内置库版本可能不同，兼容旧版时请在对应版本上测试。
