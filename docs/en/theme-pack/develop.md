---
outline: deep
---

# Theme pack development

This page is for developers who want to make their own theme packs. Theme packs are desktop-only. If you only want to install a theme, see [Install a theme pack](/en/usage/pc/install-theme).

A theme pack can do two things:

- **Restyle the app**: override the desktop app's design variables (tokens) for colors, background image, corner radius and so on with CSS. You can also write any other CSS.
- **Animated background**: put a web page (an iframe) at the bottom of the window to play a video or an animation.

This page covers the semantic tokens used since 1.0.0. Older 0.x theme packs still install, and the desktop app maps their old variables to the new tokens (except on the Win7 and legacy macOS builds) <Since desktop="1.0.1" />, but new themes should use the new tokens directly.

::: warning Don't mix old and new variables in a legacy theme
As soon as `index.css` declares any new token starting with `--color-`, the desktop app stops treating it as a legacy theme and the old-variable mapping is dropped entirely. Before adding new tokens to a legacy theme, rewrite all of its colors with the new tokens.
:::

::: tip The quickest way to start
Find a theme close to what you want in the [theme pack repository](https://github.com/maotoumao/MusicFreeThemePacks/tree/v1/source/themes), copy its folder, and edit from there.
:::

## File structure and packaging

```
my-theme/
├── config.json          # required: theme info
├── index.css            # required: theme styles
├── imgs/                # images, videos and other assets; any folder name works
│   └── preview.webp
└── iframes/             # only for animated backgrounds
    └── app.html
```

To package it, zip **the contents of the folder** (not the folder itself) so that `config.json` sits at the root of the archive, then change the extension to `.mftheme` (a plain `.zip` also installs).

## Theme configuration (config.json)

```json
{
  "name": "My Theme",
  "preview": "@/imgs/preview.webp",
  "description": "One line about this theme",
  "author": "Your name",
  "authorUrl": "https://github.com/yourname",
  "version": "1.0.0",
  "tags": ["暗色", "自然"]
}
```

| Field | Description |
| :--- | :--- |
| `name` | **Required.** The theme name shown on the theme page. Without it the pack is treated as invalid |
| `preview` | Preview image, a path starting with `@/`. A solid-color theme can use a color starting with `#` instead, such as `"#1e1e1e"` |
| `thumb` | Thumbnail for the card under **Local Theme**, a path starting with `@/`. Falls back to `preview`. Not used by the Theme Marketplace |
| `description` | Theme description |
| `author` | Author |
| `authorUrl` | Author's homepage, an `http(s)` link |
| `version` | Version, in `x.y.z` format |
| `tags` | Tags, only used to categorize the Theme Marketplace (see [Publish to the Theme Marketplace](/en/theme-pack/publish)) |
| `iframe.app` | The animated background page: a local HTML file starting with `@/`, or a URL starting with `https://` (the Theme Marketplace only accepts local HTML). See [Animated background](#animated-background) |
| `blurHash` | A [BlurHash](https://blurha.sh/) string shown as a blurred placeholder until the animated background loads. Only used with `iframe` |

The desktop app itself only needs `name`. To submit to the Theme Marketplace, `name`, `author`, `preview`, `description`, `version` and `tags` are all required.

## Asset paths (@/)

`@/` means the root of the theme pack. It is replaced with the real path in these places:

- `preview`, `thumb` and `iframe.app` in `config.json`;
- `url(@/...)` and `@import "@/..."` in `index.css`;
- `src="@/..."`, `href="@/..."`, and `url(@/...)` in `<style>` blocks and `style` attributes of the animated background's entry HTML.

Don't rely on replacement anywhere else, including `poster` and `srcset` attributes, paths built in JS, and the contents of files pulled in through `@import`, `<link>` or `<script>`. Paths cannot leave the theme pack folder: something like `@/../` is ignored and the asset fails to load.

Use only letters, digits, `-` and `_` in file and folder names. Spaces, `#`, `%` or non-ASCII characters can make the path fail to be replaced or to load.

## Theme styles (index.css)

`index.css` is injected into the main window, the desktop lyrics window and the mini mode window. Most themes only need to override tokens on `:root`:

```css
:root {
  --color-bg-base: rgb(78, 99, 112);
  --color-bg-sidebar: rgba(78, 99, 112, 0.4);
  --color-bg-player: rgba(78, 99, 112, 0.85);
  --color-fill-brand: rgb(95, 156, 229);
  --color-text-primary: rgb(252, 252, 252);
  --color-text-secondary: rgb(170, 170, 170);
}
```

Tokens you don't override keep their defaults (dark, with an emerald accent).

### Common tokens

| Group | Token | Used for |
| :--- | :--- | :--- |
| Background | `--color-bg-base` | The bottom layer of the window. The semi-transparent sidebar, player bar, drawer and dialogs sit on top of it |
| | `--color-bg-sidebar`, `--color-bg-player` | Sidebar, bottom player bar |
| | `--color-bg-surface`, `--color-bg-surface-raised` | Cards and list row hover; inputs, tags and other elements that need to stand out |
| | `--color-bg-drawer`, `--color-bg-modal`, `--color-bg-popover`, `--color-bg-overlay` | Play queue drawer, dialogs, context menus and dropdowns, dialog backdrop |
| | `--color-bg-fullscreen`, `--color-bg-placeholder` | Full-screen player background, placeholder before covers and avatars load |
| Fill | `--color-fill-brand` (`-hover`, `-muted`) | Accent: primary buttons, progress bars, selected items |
| | `--color-fill-neutral` (`-hover`, `-active`), `--color-fill-subtle` (`-hover`) | Regular buttons, low-emphasis buttons and backgrounds |
| Text | `--color-text-primary`, `--color-text-secondary`, `--color-text-muted` | Primary, secondary, muted text |
| | `--color-text-placeholder`, `--color-text-disabled` | Input placeholders, disabled |
| | `--color-text-brand`, `--color-text-on-brand` | Accent-colored text, text on accent buttons |
| Border | `--color-border-default`, `-subtle`, `-strong`, `-focus`, `-brand` | Borders by emphasis |
| Status | `--color-status-{info,warn,danger}-{bg,border,text}`, `--color-status-success-text` | Info, warning, error, success |
| Other | `--color-favorite` | The favorite heart |
| | `--color-control-thumb` | <Since desktop="1.0.1" /> The round knob on switches and sliders |
| | `--bg-image` | Main window background image, see the next section |
| | `--radius-*`, `--shadow-*`, `--blur-*` | Corner radius, shadows, frosted-glass blur radius |

For the full list and defaults, see [global.scss](https://github.com/maotoumao/MusicFreeDesktop/blob/master/src/renderer/bootstrap/global.scss) (§ 2, the semantic layer) and [themeExtras.scss](https://github.com/maotoumao/MusicFreeDesktop/blob/master/src/renderer/bootstrap/themeExtras.scss) in the desktop source. Font sizes, spacing and layout sizes are tokens too, but changing them easily breaks the layout, so leave them alone.

### Background image

`--bg-image` is the main window's `background-image`; desktop lyrics and mini mode don't use it. Set its size and position separately on `body[data-window='main']`:

```css
:root {
  --bg-image: url("@/imgs/bg.webp");
}

body[data-window='main'] {
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
}
```

`data-window` on `<body>` is `main` (main window), `lyric` (desktop lyrics) or `minimode` (mini mode). Use it to scope styles to one window. In particular, don't set a background on an unqualified `body` or `#root`, or transparent windows such as mini mode and desktop lyrics may be covered by it too.

### Text contrast

With an image or video background, text easily becomes hard to read. Primary text (`--color-text-primary`) should have a contrast ratio of at least 4.5:1 against the background, and secondary text should get close. If the background is bright, darken the `--color-bg-base` family or darken the image itself.

### Content scrim <Since desktop="1.0.1" /> {#content-scrim}

`--color-bg-content-scrim` sits under the main content area (playlists, search results and other pages) and above the background. Use it to dim the background and raise text contrast, for example:

```css
:root {
  --color-bg-content-scrim: rgba(0, 0, 0, 0.2);
}
```

- It only affects the main content area. The sidebar and player bar are still controlled by `--color-bg-sidebar` and `--color-bg-player`.
- If a theme with an animated background, or a legacy theme, doesn't set it, the desktop app applies a conservative default scrim (not on the Win7 and legacy macOS builds). Set it to `transparent` explicitly if you want none. For a legacy theme, see the warning at the top of this page first.
- 1.0.0 ignores this token, so don't rely on it alone to keep primary text readable.

### Custom CSS

You can write any CSS in `index.css`, but the app's class names are internal and may be renamed or restructured in updates. Use tokens wherever they can do the job.

## Animated background

Add `iframe.app` to `config.json` and the desktop app fills the bottom of the main window with an iframe showing that page, with the interface on top:

```json
{
  "name": "My Animated Theme",
  "preview": "@/imgs/preview.webp",
  "blurHash": "L00vPAM|E2-.%1RkNGxtIDtPxtMz",
  "iframe": {
    "app": "@/iframes/app.html"
  }
}
```

```html
<!-- iframes/app.html -->
<!DOCTYPE html>
<html>
  <head>
    <meta charset="UTF-8" />
    <style>
      html, body { margin: 0; width: 100%; height: 100%; overflow: hidden; background: #000; }
      video { width: 100%; height: 100%; object-fit: cover; filter: brightness(0.7); }
    </style>
  </head>
  <body>
    <video src="@/imgs/bg.mp4" autoplay muted loop playsinline></video>
  </body>
</html>
```

### Sandbox restrictions

The background page runs in a sandbox (`sandbox="allow-scripts"`):

- **Can**: run scripts, play videos and animations, draw with canvas / WebGL, load assets from the theme pack (`@/` paths), and load resources from the network.
- **Can't rely on**: MusicFree's pages, data or storage; opening windows, submitting forms or navigating the main window. The page can't use its own `localStorage`, IndexedDB or cookies either; accessing them throws an error.
- **Doesn't receive** any information from the player (current song, playback state and so on), and doesn't receive mouse clicks (`pointer-events: none`).

A local HTML file is read and loaded through `srcdoc`, so relative paths inside the page are unreliable; always use `@/`. An `https://` URL is loaded directly and the background stays empty when offline, so bundle assets into the theme when you can.

### Performance tips

The background changes every frame, so any frosted glass (`backdrop-filter`) on top of it is recomputed every frame too, which can max out the GPU on some machines.

- For themes with an animated background, the desktop app turns off `backdrop-filter` across the interface <Since desktop="1.0.1" />, and raises the sidebar background's opacity to at least 0.85 (not on the Win7 and legacy macOS builds) so its text stays readable without the frosted glass. Don't add `backdrop-filter` to the sidebar, player bar and similar elements in your own CSS either; use a more opaque color instead.
- Drive animations from a single `requestAnimationFrame` loop with a capped frame rate (30 fps, for example), and avoid large `text-shadow`, `filter` and similar effects that repaint every frame.
- If the video is bright, dim it in the page with `filter: brightness()` and darken the `--color-bg-base` family to match. This works on every version.

## Debugging

After a change, repackage and install it again, then click the newly installed theme under **Local Theme** to apply it. Remove the old copy first so you don't mix the two up.

You can debug the background page by opening it directly in a browser first (temporarily change the `@/` paths to relative ones).

## Share your theme pack

- To list it in the desktop Theme Marketplace, see [Publish to the Theme Marketplace](/en/theme-pack/publish).
- To share it yourself, package it as a `.mftheme` file as described in [File structure and packaging](#file-structure-and-packaging) and send it to others. See [Install theme packs](/en/usage/pc/install-theme) for how to install it.
