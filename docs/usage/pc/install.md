---
outline: deep
prev: '安卓版-如何安装插件'
next: '桌面版-如何安装插件'
---

<script setup>
import { ref, onMounted } from 'vue'

const appName = 'MusicFree 桌面版'
const latestVersion = ref(null);

const updateList = [
  'https://gitee.com/maotoumao/MusicFreeDesktop/raw/master/release/version.json',
  'https://raw.githubusercontent.com/maotoumao/MusicFreeDesktop/master/release/version.json',
];

onMounted(async () => {
    for (let i = 0; i < updateList.length; ++i) {
        try {
        const rawInfo = await fetch(updateList[i]).then(_ => _.json());
        latestVersion.value = rawInfo;
        console.log(latestVersion)
        break;
        } catch { }
    }
})

</script>

<style scoped>
.wechat-channel {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    height: 160px;
}

.wechat-channel img {
    height: 160px;
}

</style>

# 如何安装应用 <Badge type="tip" v-if="latestVersion" :text="`最新版: ${latestVersion?.version}`" />

::: tip 下载安装包
到[桌面版下载区](/download#desktop)选择适合你设备的安装包。
:::

你可以从以下途径获取 {{ appName }} 的最新下载地址：


## :orange_heart: 公众号

每次更新时都会在公众号【一只猫头猫】推送，也可以在公众号回复【MusicFree】或【桌面版】获取下载地址:

<div class="wechat-channel"><img src="/img/wechat_channel.jpg" /></div>

## :yellow_heart: Github

更新时也会在 Github 同步更新（如果没有忘记的话...），你可以去 Github 仓库的 Releases 中下载最新版本：

[MusicFree 桌面版 Github Releases](https://github.com/maotoumao/MusicFreeDesktop/releases)

## :blue_heart: 网站下载页（国内线路）

在[下载页](/download#desktop)选好安装包，点「国内线路」下载。想要更早的版本，到下载页底部的「所有版本（GitHub Releases）」里找。


## :question: 我应该安装哪个文件

- Win10 及以上用户请安装 MusicFree-{version}-win32-x64-setup.exe（免安装版：MusicFree-{version}-win32-x64-portable.zip）

- Win7 至 Win 8.1 用户请安装 MusicFree-{version}-win32-x64-legacy-setup.exe（免安装版：MusicFree-{version}-win32-x64-legacy-portable.zip）

- Macos Apple 芯片（M 系列）用户请安装 MusicFree-{version}-darwin-arm64.dmg

- Macos Intel 用户请安装 MusicFree-{version}-darwin-x64.dmg

- macOS 正式安装包需要 macOS 13 及以上。如果你的 Intel Mac 运行 macOS 10.13～12，请下载 1.0.1 或更新版本中以 `darwin-x64-legacy.dmg` 结尾的旧版安装包。1.0.0 未提供旧版安装包。

- Linux 用户请根据系统和架构安装 MusicFree-{version}-linux-amd64.deb / .rpm 或 MusicFree-{version}-linux-arm64.deb / .rpm