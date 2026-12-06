---
outline: deep
prev: 'Android – Install plugins'
next: 'Desktop – Install plugins'
---

<script setup>
import { ref, onMounted } from 'vue'

const appName = 'MusicFree Desktop'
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

# Install the app <Badge type="tip" v-if="latestVersion" :text="`Latest: ${latestVersion?.version}`" />

::: tip Download the installer
Choose an installer for your device in the [Desktop downloads section](/en/download#desktop).
:::

You can find the latest download links for {{ appName }} through these channels:


## :orange_heart: WeChat Official Account

Every update is announced on the Yizhi Maotoumao WeChat Official Account. You can also reply with `MusicFree` or `桌面版` to get the download link:

<div class="wechat-channel"><img src="/img/wechat_channel.jpg" /></div>

## :yellow_heart: Github

Updates also go to GitHub (when we remember…). You can download the latest version from the repository's Releases page:

[MusicFree Desktop GitHub Releases](https://github.com/maotoumao/MusicFreeDesktop/releases)

## :blue_heart: Website downloads (China mirror)

Choose an installer on the [download page](/en/download#desktop), then click **China mirror**. For older releases, see **All versions (GitHub Releases)** at the bottom of the page.


## :question: Which file should I install?

- Windows 10 or later: MusicFree-{version}-win32-x64-setup.exe (portable: MusicFree-{version}-win32-x64-portable.zip)

- Windows 7 through Windows 8.1: MusicFree-{version}-win32-x64-legacy-setup.exe (portable: MusicFree-{version}-win32-x64-legacy-portable.zip)

- macOS with Apple silicon (M-series): MusicFree-{version}-darwin-arm64.dmg

- macOS with an Intel chip: MusicFree-{version}-darwin-x64.dmg

- The regular macOS installers require macOS 13 or later. If your Intel Mac runs macOS 10.13 through 12, download the legacy installer ending in `darwin-x64-legacy.dmg` from version 1.0.1 or later. Version 1.0.0 does not include a legacy installer.

- Linux: Use MusicFree-{version}-linux-amd64.deb / .rpm or MusicFree-{version}-linux-arm64.deb / .rpm, depending on your distribution and architecture.