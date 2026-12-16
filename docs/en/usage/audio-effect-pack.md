---
outline: deep
---

# Effect pack format

This page is for people who want to make their own effect packs. If you only want to use sound effects, see [Use sound effects](/en/usage/audio-effect).

::: tip The quickest way to start
Adjust the equalizer or an effect in the app, then export it. The `.mfeffect` file you get is a valid effect pack. Unzip it and edit from there.
:::

## File structure

An effect pack is a ZIP archive renamed to `.mfeffect`. It must have `manifest.json` in its root. Other files are WAV files (impulse responses) used by the presets, for example:

```
my-pack.mfeffect
├── manifest.json
└── ir/
    └── hall.wav
```

Only `manifest.json` and the WAV files it references are read. Other files are ignored.

## manifest.json

```json
{
  "format": 1,
  "id": "example.my-pack",
  "name": "My Effect Pack",
  "author": "Someone",
  "description": "An example",
  "presets": [
    {
      "id": "warm",
      "name": "Warm",
      "kind": "eq",
      "nodes": [
        {
          "id": "eq",
          "type": "eq",
          "bands": [
            { "filter": "lowshelf", "freq": 120, "q": 0.7, "gain": 3 },
            { "filter": "peaking", "freq": 3000, "q": 1, "gain": -2 }
          ]
        }
      ]
    },
    {
      "id": "hall",
      "name": "Hall",
      "kind": "effect",
      "nodes": [
        { "id": "conv", "type": "convolver", "ir": "ir/hall.wav", "wet": 0.3, "dry": 1 }
      ],
      "knobs": [
        {
          "id": "mix",
          "label": "Reverb",
          "default": 0.5,
          "targets": [{ "node": "conv", "param": "wet", "from": 0, "to": 0.6 }]
        }
      ]
    }
  ]
}
```

### Pack fields

| Field | Required | Description |
| --- | --- | --- |
| `format` | Yes | Pack format version. Currently `1` |
| `id` | Yes | Pack ID: 1–128 characters, letters, digits, `.`, `_`, and `-` only. Can't be `builtin`. Importing a pack with the same ID replaces the installed one |
| `name` | Yes | Name, up to 64 characters |
| `chainVersion` | No | Version of the effect spec the presets use. Currently `1`, and `1` if omitted |
| `author` | No | Author, up to 256 characters |
| `description` | No | Description, up to 1000 characters |
| `license` | No | License, up to 64 characters |
| `homepage` | No | Home page. Only `http://` or `https://` URLs are accepted |
| `presets` | Yes | List of presets, 1–32 |

Text longer than the limit is truncated.

### Preset fields

| Field | Required | Description |
| --- | --- | --- |
| `id` | Yes | Preset ID. Same rules as the pack ID, and unique within the pack |
| `name` | Yes | Name, up to 64 characters |
| `kind` | Yes | `eq`: listed with equalizer presets. `effect`: listed with effects |
| `nodes` | Yes | Processing nodes, 1–7, applied in order. See below |
| `knobs` | No | Adjustment knobs, up to 2. See below |

## Processing nodes

Every node has an `id` (unique within the preset, 1–64 characters, can't start with `_`) and a `type`. Add `"bypass": true` to skip a node. The other parameters are listed below. Missing values use the default, and out-of-range values are clamped to the range.

| type | Parameter | Range | Default |
| --- | --- | --- | --- |
| `gain` | `db` | -24 to 12 dB | 0 |
| `eq` | `bands` | 1–20 bands, see the next table | — |
| `stereo` (stereo width) | `width` | 0 to 2 (0 is mono, 1 is unchanged, above 1 is wider) | 1 |
| `crossfeed` | `cutoff` / `feed` | 300 to 2000 Hz / 1 to 15 dB | 700 / 4.5 |
| `compressor` | `threshold` | -60 to 0 dB | -18 |
| | `ratio` | 1 to 20 | 3 |
| | `knee` | 0 to 24 dB | 6 |
| | `attack` | 0.1 to 100 ms | 10 |
| | `release` | 10 to 2000 ms | 150 |
| | `makeup` | 0 to 24 dB | 0 |
| `limiter` | `ceiling` / `release` | -12 to 0 dBFS / 10 to 500 ms | -1 / 100 |
| `reverb` | `roomSize` / `damping` / `width` | 0 to 1 each | 0.5 / 0.5 / 1 |
| | `wet` / `dry` | 0 to 1 each | 0.25 / 1 |
| | `preDelay` | 0 to 200 ms | 0 |
| `convolver` | `ir` | Relative path of a WAV file in the pack, such as `ir/hall.wav` | Required |
| | `wet` / `dry` | 0 to 1 each | 0.3 / 1 |
| | `normalize` | `true` / `false`: whether to normalize the impulse response's level | `true` |

Each `eq` band:

| Field | Description |
| --- | --- |
| `filter` | Required: `peaking`, `lowshelf`, `highshelf`, `lowpass`, `highpass`, or `notch` |
| `freq` | Required. Center or cutoff frequency, 20 to 20000 Hz |
| `q` | Required. 0.1 to 10 |
| `gain` | Gain, -24 to 12 dB. Used only by `peaking`, `lowshelf`, and `highshelf`. Default 0 |

Each preset can have up to 2 `convolver` nodes. The `ir` path can be up to 256 characters, can't start with `/`, can't contain `..`, `\`, or empty segments, and must end with `.wav`.

You don't need to add clipping protection to your presets. The app reserves headroom automatically and adds a limiter at the end.

## Knobs

Knobs appear in the effect's adjustment panel. Each knob can control up to 8 parameters:

| Field | Description |
| --- | --- |
| `id` | Knob ID. Same rules as the preset ID |
| `label` | Display name, up to 64 characters |
| `default` | Default position, 0 to 1. 0.5 if omitted |
| `targets` | Parameters it controls, 1–8 |

Each item in `targets` has `node` (node ID), `param` (parameter name), `from`, and `to`. As the knob turns from 0 to 1, the parameter moves linearly from `from` to `to`. For `eq` nodes, write the parameter as `bands.<index>.gain`, `bands.<index>.freq`, or `bands.<index>.q`, with the index starting at 0. A `convolver` can only be controlled through `wet` and `dry`.

## Limits

| Item | Limit |
| --- | --- |
| Effect pack file | 20 MB |
| Total size after unzipping | 50 MB |
| Files in the archive | 32 |
| `manifest.json` | 256 KB |
| Each WAV file | 10 MB, up to 4 seconds long |
| WAV channels | 1, 2, or 4 |
| WAV sample rate | 8 kHz to 192 kHz |
| WAV format | 16-bit PCM, 24-bit PCM, or 32-bit float |

## Checks during import

- Unknown fields are ignored. Out-of-range values are clamped, which isn't an error.

- If a preset has a problem (invalid format, a missing or unusable WAV, or a WAV longer than 4 seconds), only that preset is skipped. The rest are imported, and the import confirmation lists skipped presets and why.

- If `format` is newer than the app supports, or `chainVersion` is newer and a preset uses a node type the app doesn't recognize, you'll see a message that you may need a newer app version.

- If every preset is skipped, the whole pack fails to import.

## Share an effect pack

Besides sending the `.mfeffect` file directly, you can host the pack online and add an install link to a web page:

```
musicfree://effect/<URL-encoded download URL>
```

For example, if the download URL is `https://example.com/my-pack.mfeffect`, the link is `musicfree://effect/https%3A%2F%2Fexample.com%2Fmy-pack.mfeffect`. When someone taps it, MusicFree downloads the pack and shows the import confirmation. Nothing is installed until they confirm.
