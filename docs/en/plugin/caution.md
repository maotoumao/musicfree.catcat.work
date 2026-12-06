---
outline: deep
---

# Things to keep in mind

## Plugin syntax

Stick to syntax from before `ES8` where possible to avoid syntax errors on Android. `async/await` usually works, but Android may not support async arrow functions like this one:

``` javascript
const f = async () => {

}

```

To use ES10 operators such as `?.` and `??`, use `babel-cli` to transpile the code to `es5`. It should then work in most cases.

The desktop version rarely has unsupported syntax.

Android also runs plugin code in **strict mode** (`"use strict"`). Using undeclared variables will throw an error.

## Network requests
On Android, network requests include default headers. The first four in this example are fixed, apart from the version number in `User-Agent`, which changes with the app version:

```
accept: application/json, text/plain, */*
Accept-Encoding: gzip
Connection: Keep-Alive
User-Agent: okhttp/4.x.x
Host: musicfree.catcat.work
If-Modified-Since: Thu, 15 Feb 2024 06:07:49 GMT
```

If a request works in Node.js but fails in the app, check whether the default headers are responsible.


## Performance

On Android, plugins are loaded into the JavaScript engine through `Function` and run in the same environment as the app. They incur no serialization or deserialization overhead, so plugin methods can return large values, though processing them afterward may take longer.

On desktop, plugins run in an isolated sandbox in the main process. Return values are serialized before they reach the UI, so try to avoid returning very large values.

Avoid making requests too frequently or letting them take too long. The app limits request duration. On Android, `axios` in plugins has a default timeout of 2 seconds, and each music source lookup (`getMediaSource`) has a 10-second limit.

## Security

On Android, plugins and the app share the built-in npm packages.

Avoid changing settings in npm packages, as this can cause the app to malfunction and can pose a security risk. Users should also check plugins for behavior such as malicious requests. This security issue may be addressed in the future.