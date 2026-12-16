---
outline: deep
---

# 音效包格式

这一页写给想自己制作音效包的用户。只是使用音效的话，看 [如何使用音效](/usage/audio-effect) 即可。

::: tip 最快的上手方式
在 App 里调好均衡器或音效后导出，得到的 `.mfeffect` 就是一个合法的音效包，解压后可以照着修改。
:::

## 文件结构

音效包是一个扩展名改为 `.mfeffect` 的 ZIP 压缩包，根目录必须有 `manifest.json`，其余是预设用到的 WAV 文件（脉冲响应），例如：

```
my-pack.mfeffect
├── manifest.json
└── ir/
    └── hall.wav
```

只会读取 `manifest.json` 和其中引用到的 WAV 文件，其他文件会被忽略，但文件夹和未引用的文件也计入条目数上限（见 [限制](#限制)）。

## manifest.json

```json
{
  "format": 1,
  "id": "example.my-pack",
  "name": "我的音效包",
  "author": "某某",
  "description": "一个示例",
  "presets": [
    {
      "id": "warm",
      "name": "温暖",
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
      "name": "大厅",
      "kind": "effect",
      "nodes": [
        { "id": "conv", "type": "convolver", "ir": "ir/hall.wav", "wet": 0.3, "dry": 1 }
      ],
      "knobs": [
        {
          "id": "mix",
          "label": "混响量",
          "default": 0.5,
          "targets": [{ "node": "conv", "param": "wet", "from": 0, "to": 0.6 }]
        }
      ]
    }
  ]
}
```

### 音效包字段

| 字段 | 必填 | 说明 |
| --- | --- | --- |
| `format` | 是 | 音效包格式版本，目前为 `1` |
| `id` | 是 | 音效包 ID，1～128 个字符，只能包含字母、数字和 `.` `_` `-`；不能是 `builtin`；建议统一使用小写。再次导入时，ID 相同（不区分大小写）的音效包会覆盖原来的 |
| `name` | 是 | 名称，最长 64 个字符 |
| `chainVersion` | 否 | 预设使用的音效规范版本，目前为 `1`，省略时按 `1` 处理 |
| `author` | 否 | 作者，最长 256 个字符 |
| `description` | 否 | 简介，最长 1000 个字符 |
| `license` | 否 | 许可，最长 64 个字符 |
| `homepage` | 否 | 主页，只接受 `http://` 或 `https://` 开头的地址 |
| `presets` | 是 | 预设列表，1～32 个 |

文字超过长度上限时会被截断。

### 预设字段

| 字段 | 必填 | 说明 |
| --- | --- | --- |
| `id` | 是 | 预设 ID，1～128 个字符，只能包含字母、数字和 `.` `_` `-`，在包内不能重复 |
| `name` | 是 | 名称，最长 64 个字符 |
| `kind` | 是 | `eq`：出现在均衡器的预设里；`effect`：出现在音效里 |
| `nodes` | 是 | 处理节点，1～7 个，按顺序处理，见下文 |
| `knobs` | 否 | 调节旋钮，最多 2 个，只在 `effect` 预设的调节面板里显示，见下文 |

## 处理节点

每个节点都有 `id`（预设内唯一，1～64 个字符，不能以 `_` 开头）和 `type`，可以加 `"bypass": true` 暂时跳过这个节点。其余参数如下，省略时使用默认值，超出范围时会被限制在范围内。

| type | 参数 | 范围 | 默认值 |
| --- | --- | --- | --- |
| `gain` 增益 | `db` | -24 ～ 12 dB | 0 |
| `eq` 均衡 | `bands` | 1～20 个频段，见下表 | — |
| `stereo` 立体声宽度 | `width` | 0 ～ 2（0 为单声道，1 为原样，大于 1 更宽） | 1 |
| `crossfeed` 耳机串馈 | `cutoff` / `feed` | 300 ～ 2000 Hz / 1 ～ 15 dB | 700 / 4.5 |
| `compressor` 压缩器 | `threshold` | -60 ～ 0 dB | -18 |
| | `ratio` | 1 ～ 20 | 3 |
| | `knee` | 0 ～ 24 dB | 6 |
| | `attack` | 0.1 ～ 100 ms | 10 |
| | `release` | 10 ～ 2000 ms | 150 |
| | `makeup` | 0 ～ 24 dB | 0 |
| `limiter` 限幅器 | `ceiling` / `release` | -12 ～ 0 dBFS / 10 ～ 500 ms | -1 / 100 |
| `reverb` 混响 | `roomSize` / `damping` / `width` | 均为 0 ～ 1 | 0.5 / 0.5 / 1 |
| | `wet` / `dry` | 均为 0 ～ 1 | 0.25 / 1 |
| | `preDelay` | 0 ～ 200 ms | 0 |
| `convolver` 卷积 | `ir` | 包内 WAV 文件的相对路径，如 `ir/hall.wav` | 必填 |
| | `wet` / `dry` | 均为 0 ～ 1 | 0.3 / 1 |
| | `normalize` | `true` / `false`，是否对脉冲响应做音量归一 | `true` |
| `builtin` 内置音效引用 | `id` / `knobs` | `id` 为内置音效标识，`knobs` 为参数值 | — |

`eq` 的每个频段：

| 字段 | 说明 |
| --- | --- |
| `filter` | 必填：`peaking`、`lowshelf`、`highshelf`、`lowpass`、`highpass`、`notch` |
| `freq` | 必填，中心频率 / 截止频率，20 ～ 20000 Hz |
| `q` | 必填，0.1 ～ 10 |
| `gain` | 增益，-24 ～ 12 dB，只对 `peaking`、`lowshelf`、`highshelf` 有效，默认 0 |

`builtin` 节点建议直接使用 App 导出的内容，保留原有的 ID 和参数名。

`ir` 是包内的相对路径：最长 256 个字符，用 `/` 分隔，不能以 `/` 或 `http:` 之类的协议前缀开头，不能包含 `\`、空段、`.` 或 `..` 段，扩展名为 `.wav`（不区分大小写）。

每个预设最多 2 个 `convolver` 节点。均衡预设和音效同时使用时，最多共有 2 个 `convolver` 生效，优先保留均衡预设里的。

不需要在预设里自己加防削波的处理：App 会自动预留音量余量，并在最后加一个限幅器。

## 调节旋钮

只有 `kind` 为 `effect` 的预设会在调节面板里显示旋钮；`eq` 预设里的旋钮按默认位置生效。每个旋钮可以同时控制最多 8 个参数：

| 字段 | 说明 |
| --- | --- |
| `id` | 旋钮 ID，1～128 个字符，只能包含字母、数字和 `.` `_` `-`，在同一个预设内不能重复 |
| `label` | 显示的名称，最长 64 个字符 |
| `default` | 默认位置，0 ～ 1，省略时为 0.5 |
| `targets` | 控制的参数列表，1～8 个 |

`targets` 里每一项写 `node`（节点 ID）、`param`（参数名）、`from`、`to`：旋钮从 0 转到 1 时，参数从 `from` 线性变到 `to`。`eq` 节点的参数写成 `bands.<序号>.gain`、`bands.<序号>.freq` 或 `bands.<序号>.q`，序号从 0 开始；`convolver` 只能控制 `wet` 和 `dry`。

## 限制

| 项目 | 上限 |
| --- | --- |
| 音效包文件 | 20 MB |
| 解压后总大小 | 50 MB |
| 压缩包内条目数 | 32 个（文件夹和未引用的文件也计入） |
| `manifest.json` | 256 KB |
| 单个 WAV | 10 MB，时长不超过 4 秒 |
| WAV 声道数 | 1、2 或 4 |
| WAV 采样率 | 8 kHz ～ 192 kHz |
| WAV 格式 | 16 位 PCM、24 位 PCM 或 32 位浮点 |

## 导入时的检查

- 不认识的字段会被忽略，数值超出范围会被限制在范围内，不算错误。

- 某个预设有问题（格式有误、缺少或无法使用的 WAV、WAV 超过 4 秒）时，只跳过这个预设，其余照常导入，导入确认里会列出跳过的预设和原因。

- `format` 大于 App 支持的版本，或者 `chainVersion` 更高、并且用到了 App 不认识的节点类型或内置音效时，会提示「可能需要更新 App」。

- 所有预设都被跳过时，整个音效包导入失败。

## 分享音效包

除了直接发送 `.mfeffect` 文件，也可以把音效包放到网上，在网页里加一个安装链接：

```
musicfree://effect/<经过 URL 编码的下载地址>
```

下载地址只接受 `http://` 或 `https://`。例如下载地址是 `https://example.com/my-pack.mfeffect`，链接就是 `musicfree://effect/https%3A%2F%2Fexample.com%2Fmy-pack.mfeffect`。用户点击后，MusicFree 会下载音效包并显示导入确认，不会在用户确认前安装。

只有系统已把 MusicFree 关联到这类链接时才能直接打开（例如安卓版）。打不开的用户可以先下载音效包，再从文件导入，所以建议同时提供 `.mfeffect` 的下载地址。
