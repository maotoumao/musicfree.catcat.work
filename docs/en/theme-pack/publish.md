---
outline: deep
---

# Publish to the Theme Marketplace

This page covers submitting a theme to the desktop Theme Marketplace. For how to write the theme itself, see [Theme pack development](/en/theme-pack/develop).

The desktop Theme Marketplace comes from the [MusicFreeThemePacks](https://github.com/maotoumao/MusicFreeThemePacks) repository: open a PR against the `v1/source` branch, and once it's merged and published, your theme shows up in the Theme Marketplace.

## Submission requirements

The Theme Marketplace is stricter than the desktop app itself. Make sure your submission meets these requirements:

- Put the theme in `themes/<folder-name>/`, with `config.json` and `index.css` at its root. Folder and subfolder names may only use letters, digits, `-` and `_`.
- `config.json` must have `name`, `author`, `preview`, `description`, `version` and `tags`. Don't add an `id`; the repository assigns it.
- `version` must be `x.y.z`.
- `preview` must be an image in a subfolder (`@/folder/file`) or a 3-, 6- or 8-digit hex color such as `#fff`, `#1e1e1e` or `#1e1e1ecc`.
- For an animated background, set `iframe.app` to an `@/….html` file in the pack; URLs aren't supported.
- Pick 1 to 5 `tags` from the repository's [`tags.json`](https://github.com/maotoumao/MusicFreeThemePacks/blob/v1/source/tags.json) and copy their `label` values exactly (they are in Simplified Chinese). Themes with an animated background must include the tag whose `key` is `dynamic`.
- Asset sizes:

  | Item | Limit |
  | :--- | :--- |
  | Each image | 500 KB |
  | Each video | 5 MB |
  | Whole theme pack | 10 MB |

  WebP is recommended for images.

`thumb` and `blurHash` are reported as unknown fields; you can ignore that.

## Submit a new theme

1. Fork the repository, branch from `v1/source`, and put your theme folder in `themes/`.
2. Run `npm install` and `npm run validate:theme <folder-name>` locally and fix any errors.
3. Open a PR against `v1/source`.

## Update an existing theme

Edit the theme's folder in the repository, bump `version` in `config.json`, run the validation again, and open a PR.

See the repository's [CONTRIBUTING.md](https://github.com/maotoumao/MusicFreeThemePacks/blob/v1/source/CONTRIBUTING.md) for details.
