// 下载页的全部界面文案。

export const copy = {
  /** 拼在识别结果前：detectedPrefix + platform.xxx */
  detectedPrefix: '当前设备：',
  platform: {
    android: 'Android',
    /** 鸿蒙 5 及以上 */
    harmony: '鸿蒙（HarmonyOS）',
    ios: 'iPhone / iPad',
    /** Windows 10 / 11 */
    windows: 'Windows 10 / 11',
    /** Windows 7 / 8 / 8.1 */
    windowsLegacy: 'Windows 7 / 8 / 8.1',
    /** 32 位 Windows */
    windows32: '32 位 Windows',
    /** 判断不出芯片的 Mac */
    mac: 'Mac',
    macArm: 'Mac（Apple 芯片）',
    macIntel: 'Mac（Intel 芯片）',
    /** 判断不出架构的 Linux */
    linux: 'Linux',
    linuxX64: 'Linux（x64）',
    linuxArm: 'Linux（ARM64）',
  },
  unsupported: {
    /** iPhone / iPad 访问：没有 iOS 版 */
    ios: 'MusicFree 暂无 iOS 或 iPadOS 版。',
    /** 32 位 Windows：只提供 64 位安装包 */
    win32: 'MusicFree 桌面版只支持 64 位 Windows，无法在 32 位 Windows 上运行。',
  },
  /** 鸿蒙 5 及以上访问时，显示在识别结果下方 */
  harmonyNote: 'MusicFree 暂无鸿蒙版。鸿蒙 5 及以上需借助兼容工具安装安卓版，可能无法正常运行。',
  productName: {
    android: '安卓版',
    desktop: '桌面版',
  },
  /** 主按钮前缀，后接 files.xxx，如「下载」+「Windows 10 / 11 安装版」 */
  downloadPrefix: '下载 ',
  /** 主按钮下方一行：heroGithubPrefix + 链接文字 lineGithub */
  heroGithubPrefix: '也可以从这里下载：',
  /** 国内线路（Cloudflare R2）的链接文字 */
  lineR2: '国内线路',
  /** GitHub 线路的链接文字 */
  lineGithub: 'GitHub',
  /** 国内线路不可用、主按钮直接指向 GitHub 时的提示 */
  githubOnly: '此安装包将从 GitHub 下载。',
  loading: '正在获取下载信息……',
  /** 判断不出设备，或该设备没有推荐包时 */
  chooseBelow: '请在下方按设备选择安装包。',
  channel: {
    stable: '稳定版',
    prerelease: '测试版',
  },
  /** 读不到国内线路、改用 GitHub 数据时的提示 */
  githubFallback: '暂时读不到国内线路的数据，当前只提供 GitHub 下载链接，暂无更新说明。',
  /** 正在看测试版时的提示（推荐区与产品区块都用） */
  prereleaseNote: '测试版可能不稳定。',
  table: {
    file: '安装包',
    size: '大小',
    download: '下载线路',
  },
  /** 复制 SHA-256 校验值的按钮 */
  shaCopy: '复制 SHA-256 校验值',
  shaCopied: '已复制',
  /** 该版本没有可识别的安装包（只能去 Release 页） */
  noFiles: '没找到可识别的安装包，可以到这个版本的 GitHub 发布页看看。',
  notesTitle: '更新说明',
  /** 本版本的 GitHub Release 页 */
  releasePage: '本版发布页',
  /** 全部历史版本（GitHub Releases 列表） */
  history: '所有版本（GitHub Releases）',
  /** 国内线路与 GitHub 都读不到 */
  loadFailed: '暂时获取不到下载信息，请到 GitHub Releases 下载。',
  /** 每种安装包的说明，键为 os-arch-kind */
  files: {
    'android-arm64-apk': 'Android arm64-v8a（大多数手机）',
    'android-armv7-apk': 'Android armeabi-v7a（较早的 32 位手机）',
    'android-x64-apk': 'Android x86_64（64 位 x86 模拟器或设备）',
    'android-x86-apk': 'Android x86（32 位 x86 模拟器或设备）',
    'android-universal-apk': 'Android 通用包（不确定架构时选这个）',
    'windows-x64-setup': 'Windows 10 / 11 安装版',
    'windows-x64-portable': 'Windows 10 / 11 免安装版（解压即用）',
    'windows-x64-legacy-setup': 'Windows 7 / 8 / 8.1 安装版',
    'windows-x64-legacy-portable': 'Windows 7 / 8 / 8.1 免安装版（解压即用）',
    'macos-arm64-dmg': 'macOS 版（Apple M 系列芯片）',
    'macos-x64-dmg': 'macOS 版（Intel 芯片）',
    'macos-x64-legacy-dmg': 'macOS 10.13～12 旧版（Intel 芯片）',
    'linux-x64-deb': 'Linux x64（amd64）· deb（Debian、Ubuntu 等）',
    'linux-x64-rpm': 'Linux x64（amd64）· rpm（Fedora、openSUSE 等）',
    'linux-arm64-deb': 'Linux ARM64 · deb（Debian、Ubuntu 等）',
    'linux-arm64-rpm': 'Linux ARM64 · rpm（Fedora、openSUSE 等）',
  },
};
