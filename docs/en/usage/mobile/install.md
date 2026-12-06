---
outline: deep

next: 'Android – Install plugins'
---

<script setup>
import { ref, onMounted } from 'vue'

const appName = 'MusicFree for Android'
const latestVersion = ref(null);

const updateList = [
  'https://gitee.com/maotoumao/MusicFree/raw/master/release/version.json',
  'https://raw.githubusercontent.com/maotoumao/MusicFree/master/release/version.json',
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
Choose an installer for your device in the [Android downloads section](/en/download#android).
:::

An early version has an [introductory video](https://mp.weixin.qq.com/s?__biz=MzkxOTM5MDI4MA==&mid=2247483706&idx=1&sn=03426d8c322ec52b4a7164d74c227fa0&chksm=c1a3901df6d4190b08e62e85953ae3c4a4516de9d9939fe9bcc535bc9b1b3a35f8e7c45bd9f2#rd). Feel free to watch it, though some details have changed in the latest version.

You can find the latest download links for {{ appName }} through these channels:

## :orange_heart: WeChat Official Account

Every update is announced on the Yizhi Maotoumao WeChat Official Account. You can also reply with `MusicFree` to get the download link:

<div class="wechat-channel"><img src="/public/img/wechat_channel.jpg" /></div>

## :yellow_heart: Github

Updates also go to GitHub (when we remember…). You can download the latest version from the repository's Releases page:

[MusicFree for Android GitHub Releases](https://github.com/maotoumao/MusicFree/releases)

## :blue_heart: Website downloads (China mirror)

Choose an installer on the [download page](/en/download#android), then click **China mirror**. For older releases, see **All versions (GitHub Releases)** at the bottom of the page.
