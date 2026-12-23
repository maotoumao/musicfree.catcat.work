---
outline: deep
---

# Things to keep in mind

## Plugin syntax

Both platforms support `async/await` and async arrow functions such as `const f = async () => 1`. Mobile doesn't support async generators. Test on both platforms before publishing and check the [syntax differences](/en/plugin/runtime#differences).

## Debugging

- Code that works in Node.js may fail in the app. Check the [available globals and modules](/en/plugin/runtime#globals).
- If a request fails, check the [timeout, redirects, and cookie settings](/en/plugin/runtime#network). For playback issues, also check the [time limit for source lookups](/en/plugin/runtime#limits).
- Use `console.warn` or `console.error` in release builds. Keep cookies, passwords, and other credentials out of logs.
