---
outline: deep
---

# 常见问题 - PC 版


## Win7/8/8.1 报错：无法找到入口

最新版的 electron 已经不支持 win7/8/8.1，所以特意单独针对这部分操作系统降版本打的包，不确保体验。

安装链接中的 `...-legacy-setup.exe` 即适用于 win7/8/8.1 的安装包。

:::danger
win10/11 可以安装任意一个 setup.exe，**但最好安装不带`legacy`标记的，体验可能会好一点**。

另外，两个版本不要串着装，不然可能会丢数据。
:::

## 主题包怎么装

新版本已经内置了主题市场，在【主题广场】-【主题市场】里直接选择安装即可。

本地的主题包请看这里：[如何安装主题包](/usage/pc/install-theme)


## 如何批量操作歌曲

在歌单内，按住 `shift` 操作歌曲，然后右键操作即可。也可以按住 `Ctrl`（Mac 上为 `⌘`）逐个选择歌曲，或按 `Ctrl + A`（Mac 上为 `⌘ + A`）全选后右键操作。


## Mac M芯片 提示文件已损坏

安装软件后打开控制台，输入：

```
xattr -r -d com.apple.quarantine /Applications/MusicFree.app
```

回车，即可正常使用软件。

## 音效页提示「音效组件加载失败」

音效组件没能加载时会显示这个提示，此时歌曲仍以原声播放，也无法导入音效包。可以先关闭音效；如果一直出现，请到 [桌面版 Github issue](https://github.com/maotoumao/MusicFreeDesktop/issues) 反馈。
