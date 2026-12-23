---
outline: deep
---

# Build an example plugin

## Development approaches

To add a feature to the app, implement the functions defined by the plugin protocol. There are three common approaches.

The first works without network requests. Assemble the data directly and convert it into a format the plugin can use.

The second calls an API directly. For example, you can run your own web server to provide music, make requests using `axios` in the plugin, and convert the responses into a format the plugin can use.

The third works like a web crawler. Fetch the original HTML, parse it with `cheerio` to extract the data you need, then process it into a format the plugin can use.

## Example plugin

This example uses the third-party music website [Freesound](https://freesound.org/) to build a plugin that supports search, playback, and importing individual tracks. Here's what the Freesound page looks like:

![freesound](/public/img/freesound.png)

Search for anything to see the results, which are also available directly in the DOM. Search URLs follow this pattern: `https://freesound.org/search/?q=keyword`. Parse the DOM to get all the information about a track.

![freesound1](/public/img/freesound1.png)

![freesound2](/public/img/freesound2.png)

We'll use the third approach. To implement search, follow the [search function in the plugin protocol](/en/plugin/protocol.html#search-search).

### Step 1: Set up the plugin

Start with the basic plugin structure:

```javascript
module.exports = {
  platform: "FreeSound", // Plugin name
  version: "0.0.0", // Version number
  cacheControl: "no-store", // We can parse musicItem directly, so use no-store or omit this field.
  async search(query, page, type) {
    // TODO: Implement search here.
  },
};
```

### Step 2: Implement search

First, fetch the HTML for the search page. You can use axios, a common library for making network requests in frontend projects.

Start by writing a search function that requests the page:

```javascript
const axios = require("axios");

module.exports = {
  platform: "FreeSound", // Plugin name
  version: "0.0.0", // Version number
  cacheControl: "no-store", // We can parse musicItem directly, so use no-store or omit this field.
  async search(query, page, type) {
    if (type === "music") {
      // Check the type because we can only search for music.
      // Fetch the site's HTML.
      const rawHtml = (
        await axios.get("https://freesound.org/search", {
          params: {
            q: query,
            page,
          },
          timeout: 10000, // Set a 10-second timeout.
        })
      ).data;
      // TODO: Parse the HTML next.
    }
  },
};
```

This example sets a 10-second `timeout`. The default is only 2 seconds (15 seconds on desktop 1.0.2 and earlier). See [Runtime environment](/en/plugin/runtime#network) for details.

Next, parse the HTML and turn it into the `IMusicItem` type that plugins use. The `cheerio` library parses HTML elements quickly with jQuery-like syntax. Based on the DOM structure, the code looks like this:

```javascript
const axios = require("axios");
const cheerio = require('cheerio');

module.exports = {
    platform: "FreeSound", // Plugin name
    version: "0.0.0", // Version number
    cacheControl: "no-store", // We can parse musicItem directly, so use no-store or omit this field.
    async search(query, page, type) {
        if (type === "music") {
            // Check the type because we can only search for music.
            // Fetch the site's HTML.
            const rawHtml = (
                await axios.get("https://freesound.org/search", {
                    params: {
                        q: query,
                        page,
                    },
                    timeout: 10000, // Set a 10-second timeout.
                })
            ).data;

            // Parse the HTML.
            const $ = cheerio.load(rawHtml);
            // Store the search results.
            const searchResults = [];
            // Get all results.
            const resultElements = $('.bw-search__result');
            // Parse each result.
            resultElements.each((index, element) => {
                const playerElement = $(element).find('.bw-player');
                // id
                const id = playerElement.data('sound-id');
                // Audio title
                const title = playerElement.data('title');
                // Artist
                const artist = $(element).find('.col-12.col-lg-12.middle a').text();
                // Album artwork
                const artwork = playerElement.data('waveform');
                // Music source
                const url = playerElement.data('mp3');
                // Use any album name, or leave it out.
                const album = '来自FreeSound的音频';

                searchResults.push({
                    // The id field is required.
                    id,
                    title,
                    artist,
                    artwork,
                    album,
                    url
                })
            });
            return {
                isEnd: true,
                data: searchResults
            }
        }
    },
};
```

The plugin is now complete. It always returns `isEnd: true` and doesn't check for another page. You can extend it to support pagination.


Here's how the plugin looks on desktop after installation:

![freesound3](/public/img/freesound3.png)

Try a search:

![freesound4](/public/img/freesound4.png)

![freesound5](/public/img/freesound5.png)


Here's how it looks on Android:

![freesound3](/public/img/freesound6.png)

Try a search:

![freesound3](/public/img/freesound7.png)

![freesound3](/public/img/freesound8.png)


## Complete code

Find the complete plugin code on [GitHub](https://github.com/maotoumao/MusicFreePlugins/blob/master/example/freesound.js) or [Gitee](https://gitee.com/maotoumao/MusicFreePlugins/blob/master/example/freesound.js).

Follow the steps above and import the plugin using **Install Local Plugin**. You can also install it from the URL `https://gitee.com/maotoumao/MusicFreePlugins/raw/master/example/freesound.js`.


## Plugin template

If you prefer to start with a template, MusicFree provides one on [GitHub](https://github.com/maotoumao/MusicFreePluginTemplate) and [Gitee](https://gitee.com/maotoumao/MusicFreePluginTemplate). Follow the README to use it.