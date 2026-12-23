---
outline: deep
---

# 注意事项

## 插件语法

两端都支持 `async/await` 和异步箭头函数（如 `const f = async () => 1`）。手机端不支持异步生成器。发布前请在两端都试一下，尤其要留意[两端的语法差异](/plugin/runtime#differences)。

## 调试插件

- 在 Node.js 里能执行的代码，在 App 里未必能用。请核对[可用的全局对象和模块](/plugin/runtime#globals)。
- 请求失败时，先检查[超时、重定向和 Cookie 设置](/plugin/runtime#network)。取音源时还要留意[方法调用的时限](/plugin/runtime#limits)。
- 正式版可以用 `console.warn` 或 `console.error` 排查问题。不要把 Cookie、密码或其他凭据写进日志。
