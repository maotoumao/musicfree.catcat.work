---
outline: deep
---

# 主题包开发

这一页写给想自己制作主题包的开发者，只适用于桌面版。只是安装主题的话，看 [如何安装主题包](/usage/pc/install-theme) 即可。

主题包能做两件事：

- **改样式**：用 CSS 覆盖桌面版的配色、背景图、圆角等设计变量（token），也可以写任意 CSS。
- **动态背景**：在窗口底层放一个网页（iframe），播放视频或动画。

本页按 1.0.0 起的语义 token 写。0.x 时代的旧主题包仍能安装，桌面版会把旧变量映射到新 token（Win7 版和 macOS 旧版除外）<Since desktop="1.0.1" />，但新主题请直接用新 token。

::: warning 旧主题不要混用新旧变量
只要 `index.css` 里声明任何一个 `--color-` 开头的新 token，桌面版就不再把它当旧主题，旧变量的映射会整体失效。给旧主题加新 token 之前，先把配色全部改写成新 token。
:::

::: tip 最快的上手方式
在 [主题包仓库](https://github.com/maotoumao/MusicFreeThemePacks/tree/v1/source/themes) 里找一个和你想做的效果接近的主题，复制它的文件夹，在此基础上修改。
:::

## 文件结构与打包

```
my-theme/
├── config.json          # 必须：主题信息
├── index.css            # 必须：主题样式
├── imgs/                # 图片、视频等资源，目录名随意
│   └── preview.webp
└── iframes/             # 只有动态背景需要
    └── app.html
```

打包时把**文件夹里的内容**（不是文件夹本身）压缩成 ZIP，使 `config.json` 位于压缩包根目录，再把扩展名改为 `.mftheme`（直接用 `.zip` 也能安装）。

## 主题配置（config.json）

```json
{
  "name": "我的主题",
  "preview": "@/imgs/preview.webp",
  "description": "一句话介绍这个主题",
  "author": "你的名字",
  "authorUrl": "https://github.com/yourname",
  "version": "1.0.0",
  "tags": ["暗色", "自然"]
}
```

| 字段 | 说明 |
| :--- | :--- |
| `name` | **必填**。主题名称，显示在主题页。没有它主题包会被当作无效 |
| `preview` | 预览图，`@/` 开头的图片路径；纯色主题也可以填 `#` 开头的颜色值，如 `"#1e1e1e"` |
| `thumb` | 【本地主题】卡片用的缩略图，`@/` 开头的图片路径；不填时用 `preview`。主题市场不使用 |
| `description` | 主题描述 |
| `author` | 作者 |
| `authorUrl` | 作者主页，`http(s)` 链接 |
| `version` | 版本号，`x.y.z` 格式 |
| `tags` | 标签，只用于主题市场分类（见 [发布到主题市场](/theme-pack/publish)） |
| `iframe.app` | 动态背景的网页：`@/` 开头的本地 HTML，或 `https://` 开头的网址（主题市场只收本地 HTML）。见 [动态背景](#动态背景) |
| `blurHash` | 动态背景加载完成前显示的模糊占位图，[BlurHash](https://blurha.sh/) 编码字符串，只在有 `iframe` 时生效 |

桌面版本身只要求 `name`；提交到主题市场时，`name`、`author`、`preview`、`description`、`version`、`tags` 都要填。

## 资源路径（@/）

`@/` 指主题包根目录。下面这些位置里的 `@/` 会被换成实际路径：

- `config.json` 的 `preview`、`thumb`、`iframe.app`；
- `index.css` 里的 `url(@/...)` 和 `@import "@/..."`；
- 动态背景的入口 HTML 里的 `src="@/..."`、`href="@/..."`，以及 `<style>` 和 `style` 属性里的 `url(@/...)`。

其他位置不要依赖自动替换，包括 `poster`、`srcset` 属性，JS 里拼出来的路径，以及被 `@import`、`<link>`、`<script>` 引入的文件内部。路径不能跳出主题包目录，`@/../` 之类会被忽略，资源加载失败。

文件名和目录名只用字母、数字、`-`、`_`，不要带空格、`#`、`%` 或中文，否则路径可能替换失败或加载不到。

## 主题样式（index.css）

`index.css` 会注入到主窗口、桌面歌词窗口和迷你模式窗口。绝大多数主题只需要在 `:root` 上覆盖 token：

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

没覆盖的 token 保持默认值（深色、翠绿主色）。

### 常用 token

| 分组 | Token | 作用 |
| :--- | :--- | :--- |
| 背景 | `--color-bg-base` | 窗口最底层；侧栏、播放栏、抽屉、弹窗的半透明底色都叠在它上面 |
| | `--color-bg-sidebar`、`--color-bg-player` | 侧栏、底部播放栏 |
| | `--color-bg-surface`、`--color-bg-surface-raised` | 卡片、列表行悬停；输入框、标签等需要突出的元素 |
| | `--color-bg-drawer`、`--color-bg-modal`、`--color-bg-popover`、`--color-bg-overlay` | 播放队列抽屉、弹窗、右键菜单和下拉、弹窗遮罩 |
| | `--color-bg-fullscreen`、`--color-bg-placeholder` | 全屏播放器底色、封面和头像加载前的占位 |
| 填充 | `--color-fill-brand`（`-hover`、`-muted`） | 主色：主按钮、进度条、选中项 |
| | `--color-fill-neutral`（`-hover`、`-active`）、`--color-fill-subtle`（`-hover`） | 普通按钮、弱化的按钮和背景 |
| 文字 | `--color-text-primary`、`--color-text-secondary`、`--color-text-muted` | 主要、次要、弱化文字 |
| | `--color-text-placeholder`、`--color-text-disabled` | 输入框占位、禁用 |
| | `--color-text-brand`、`--color-text-on-brand` | 主色文字、主色按钮上的文字 |
| 边框 | `--color-border-default`、`-subtle`、`-strong`、`-focus`、`-brand` | 各级边框 |
| 状态 | `--color-status-{info,warn,danger}-{bg,border,text}`、`--color-status-success-text` | 提示、警告、错误、成功 |
| 其他 | `--color-favorite` | 收藏红心 |
| | `--color-control-thumb` | <Since desktop="1.0.1" /> 开关、进度条的圆形旋钮 |
| | `--bg-image` | 主窗口背景图，见下一节 |
| | `--radius-*`、`--shadow-*`、`--blur-*` | 圆角、阴影、毛玻璃模糊半径 |

完整列表和默认值见桌面版源码 [global.scss](https://github.com/maotoumao/MusicFreeDesktop/blob/master/src/renderer/bootstrap/global.scss)（§ 2 语义层）和 [themeExtras.scss](https://github.com/maotoumao/MusicFreeDesktop/blob/master/src/renderer/bootstrap/themeExtras.scss)。字号、间距、布局尺寸等也是 token，但改了容易让界面错位，不建议动。

### 背景图

`--bg-image` 是主窗口的 `background-image`，桌面歌词和迷你模式不使用它。尺寸、位置用 `body[data-window='main']` 单独设置：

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

`<body>` 上的 `data-window` 是 `main`（主窗口）、`lyric`（桌面歌词）或 `minimode`（迷你模式）。要写只对某个窗口生效的样式时用它限定，尤其不要给不带限定的 `body`、`#root` 设背景，否则迷你模式、桌面歌词这些透明窗口也可能被铺满。

### 文字对比度

背景是图片或视频时，文字很容易看不清。主要文字（`--color-text-primary`）和背景的对比度应不低于 4.5:1，次要文字尽量也达到。背景偏亮时，调暗 `--color-bg-base` 一系的颜色，或者给图片本身压暗。

### 内容区遮罩 <Since desktop="1.0.1" /> {#content-scrim}

`--color-bg-content-scrim` 铺在主内容区（歌单、搜索结果等页面）下面、背景之上，用来压暗背景、提高文字对比度，例如：

```css
:root {
  --color-bg-content-scrim: rgba(0, 0, 0, 0.2);
}
```

- 仅作用于主内容区，侧栏和播放栏仍由 `--color-bg-sidebar`、`--color-bg-player` 控制。
- 有动态背景的主题、旧版主题没设置它时，桌面版会给一个保守的默认遮罩（Win7 版和 macOS 旧版不加）；想完全透明就明确设为 `transparent`。旧版主题要设它，先看本页开头的提醒。
- 1.0.0 会忽略这个 token，不要只靠它保证主要文字可读。

### 自定义 CSS

`index.css` 里可以写任意 CSS，但界面的类名属于内部实现，版本更新时可能改名或调整结构。能用 token 实现的效果尽量用 token。

## 动态背景

在 `config.json` 中加入 `iframe.app`，桌面版会在主窗口最底层铺满一个 iframe 显示这个网页，界面叠在它上面：

```json
{
  "name": "我的动态主题",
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

### 沙箱限制

背景网页运行在沙箱里（`sandbox="allow-scripts"`）：

- **可以**：运行脚本、播放视频和动画、用 canvas / WebGL 绘图、加载主题包内的资源（`@/` 路径）、访问网络资源。
- **不能依赖**：MusicFree 的页面、数据和存储；弹出窗口、提交表单或让主窗口跳转。网页自己也用不了 `localStorage`、IndexedDB 和 Cookie，访问时会报错。
- **收不到** 任何来自播放器的信息（当前歌曲、播放状态等），也接收不到鼠标点击（`pointer-events: none`）。

本地 HTML 会被读入后用 `srcdoc` 加载，网页里用相对路径引用文件不可靠，统一用 `@/`。`https://` 网址直接加载，断网时背景会是空的，尽量把资源打包进主题。

### 性能建议

背景每帧都在变，叠在上面的毛玻璃（`backdrop-filter`）也要每帧重算，部分机器会把 GPU 占满。

- 带动态背景的主题，桌面版会自动关闭界面上的 `backdrop-filter` <Since desktop="1.0.1" />，同时把侧栏底色的不透明度提到至少 0.85（Win7 版和 macOS 旧版不调整），免得没了毛玻璃后侧栏文字看不清；你自己写的 CSS 也不要在侧栏、播放栏等元素上加 `backdrop-filter`，需要时改用更不透明的底色。
- 动画尽量只用一个 `requestAnimationFrame` 循环驱动并限制帧率（例如 30 fps），避免大面积 `text-shadow`、`filter` 这类逐帧重绘的效果。
- 视频偏亮时，在网页里用 `filter: brightness()` 压暗，并相应调暗 `--color-bg-base` 一系的颜色。这样在所有版本上都有效。

## 调试

改完重新打包安装，再到【本地主题】里点一下新装的主题才会应用。建议先删掉旧的那份，免得两份分不清。

背景网页可以先在浏览器里直接打开调试（`@/` 路径要临时换成相对路径）。

## 分享主题包

- 想上架桌面版的主题市场，看 [发布到主题市场](/theme-pack/publish)。
- 自己分发的话，按 [文件结构与打包](#文件结构与打包) 一节打包成 `.mftheme` 发给别人，安装方法见 [如何安装主题包](/usage/pc/install-theme)。
