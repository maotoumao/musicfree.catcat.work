---
outline: deep
---

# 发布到主题市场

这一页讲怎么把主题提交到桌面版的主题市场。主题本身怎么写，看 [主题包开发](/theme-pack/develop)。

桌面版的主题市场来自 [MusicFreeThemePacks](https://github.com/maotoumao/MusicFreeThemePacks) 仓库：向 `v1/source` 分支提交 PR，PR 合入、主题发布后，就会出现在主题市场里。

## 上架要求

主题市场比桌面版本身严格，提交时请满足以下要求：

- 主题放在 `themes/<文件夹名>/` 下，根目录必须有 `config.json` 和 `index.css`。文件夹名和子目录名只能用字母、数字、`-`、`_`。
- `config.json` 里 `name`、`author`、`preview`、`description`、`version`、`tags` 都要填，不要写 `id`（由仓库统一分配）。
- `version` 必须是 `x.y.z`。
- `preview` 必须是子目录里的图片（`@/目录/文件名`），或 `#fff`、`#1e1e1e`、`#1e1e1ecc` 这样 3、6、8 位的颜色值。
- 有动态背景的话，`iframe.app` 填包内的 `@/….html`，不支持网址。
- `tags` 从仓库的 [`tags.json`](https://github.com/maotoumao/MusicFreeThemePacks/blob/v1/source/tags.json) 里选 1～5 个，照抄其中的 `label`（简体原文，一字不差）；有动态背景的主题必须包含 `key` 为 `dynamic` 的那个标签。
- 资源大小：

  | 限制项 | 上限 |
  | :--- | :--- |
  | 单张图片 | 500 KB |
  | 单个视频 | 5 MB |
  | 整个主题包 | 10 MB |

  图片推荐用 WebP。

`thumb`、`blurHash` 会被提示为未知字段，可以忽略。

## 提交新主题

1. Fork 仓库，基于 `v1/source` 分支，把主题文件夹放进 `themes/`。
2. 本地运行 `npm install` 和 `npm run validate:theme <文件夹名>`，修到没有报错。
3. 向 `v1/source` 提交 PR。

## 更新已有主题

修改仓库里对应的主题文件夹，递增 `config.json` 里的 `version`，同样跑一遍校验后提交 PR。

详细说明见仓库的 [CONTRIBUTING.md](https://github.com/maotoumao/MusicFreeThemePacks/blob/v1/source/CONTRIBUTING.md)。
