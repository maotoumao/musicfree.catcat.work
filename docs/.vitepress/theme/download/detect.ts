// 按浏览器信息判断访问设备，只用于推荐默认安装包，判断不准时页面仍列出全部文件。

/** 芯片；armv7 / x86 为 32 位 */
export type CpuArch = 'arm64' | 'armv7' | 'x64' | 'x86';

export type Platform =
  /** arch 为 null 表示判断不出 ABI */
  | { os: 'android'; arch: CpuArch | null }
  /** 鸿蒙 5 及以上，不直接支持安卓应用；4 及以下的 UA 带 Android，算 android */
  | { os: 'harmony' }
  | { os: 'ios' }
  /** legacy：Windows 7 / 8 / 8.1；bits32：32 位系统，无可用安装包 */
  | { os: 'windows'; legacy: boolean; bits32: boolean }
  /** arch 为 null 表示判断不出芯片 */
  | { os: 'macos'; arch: 'arm64' | 'x64' | null }
  /** armv7 / x86 为 32 位，没有可用安装包 */
  | { os: 'linux'; arch: CpuArch | null }
  | { os: 'unknown' };

export interface UaHints {
  /** navigator.userAgentData.getHighEntropyValues 的结果（仅 Chromium 系），拿不到的字段为 undefined */
  architecture?: string;
  bitness?: string;
  /** Windows 上：7 / 8 / 8.1 为 0.x，10 起为 1 及以上 */
  platformVersion?: string;
  /** 64 位 Windows 上运行的 32 位浏览器 */
  wow64?: boolean;
}

/**
 * 高熵信息给出的芯片；没有 architecture 时返回 null，没有 bitness 时按 64 位算。
 * bitness 是浏览器自身的位数：64 位安卓手机上的 32 位浏览器会得到 armv7。v7 包在 64 位手机上也能装能用，
 * 对真正的 32 位系统又是唯一可用的包，所以有意按浏览器位数推荐，不要改回一律 arm64。
 */
function archFromHints(hints: UaHints | undefined): CpuArch | null {
  const arch = hints?.architecture?.toLowerCase();
  const bits32 = hints?.bitness === '32';
  if (arch === 'arm') {
    return bits32 ? 'armv7' : 'arm64';
  }
  if (arch === 'x86') {
    return bits32 ? 'x86' : 'x64';
  }
  return null;
}

/** Mac 没有 32 位安装包可言，只认 arm64 / x64 */
function macArch(hints: UaHints | undefined): 'arm64' | 'x64' | null {
  const arch = archFromHints(hints);
  return arch === 'arm64' || arch === 'x64' ? arch : null;
}

/**
 * ua：navigator.userAgent；maxTouchPoints：区分 iPadOS（它的 UA 伪装成 Mac）与安卓平板的「桌面版网站」模式。
 * Windows 版本看 "Windows NT x.y"：6.x 为 7 / 8 / 8.1，10.0 为 10 / 11。
 * Chromium 精简 UA 后一律报 "Windows NT 10.0; Win64; x64"，所以有高熵信息时以 platformVersion / bitness 为准。
 */
export function detectPlatform(ua: string, maxTouchPoints = 0, hints?: UaHints): Platform {
  // 鸿蒙 5 及以上的 UA 形如 "(Phone; OpenHarmony 5.0)"。要先于 Android 判断：有的第三方浏览器会同时带上 Android
  if (/OpenHarmony/i.test(ua)) {
    return { os: 'harmony' };
  }
  if (/Android/i.test(ua)) {
    return { os: 'android', arch: archFromHints(hints) };
  }
  if (/iPhone|iPad|iPod/i.test(ua) || (/Macintosh/i.test(ua) && maxTouchPoints > 1)) {
    return { os: 'ios' };
  }
  const win = ua.match(/Windows NT (\d+)\.(\d+)/i);
  if (win) {
    const platformMajor = hints?.platformVersion ? Number(hints.platformVersion.split('.')[0]) : NaN;
    const uaBits32 = !/Win64|WOW64|x64|amd64|arm64|aarch64/i.test(ua);
    return {
      os: 'windows',
      legacy: Number(win[1]) < 10 || platformMajor === 0,
      bits32: hints?.bitness === '64' || hints?.wow64 ? false : hints?.bitness === '32' ? true : uaBits32,
    };
  }
  if (/Macintosh|Mac OS X/i.test(ua)) {
    return { os: 'macos', arch: macArch(hints) };
  }
  // 只认 Linux；FreeBSD 等其他 X11 系统没有对应安装包
  if (/Linux/i.test(ua) && !/CrOS/i.test(ua)) {
    // 安卓平板请求桌面版网站时 UA 是 "X11; Linux x86_64"，触屏的 Linux 判断不准，交给用户自己选
    if (maxTouchPoints > 1) {
      return { os: 'unknown' };
    }
    // 高熵信息比 UA 准（Chromium 精简 UA 固定写 x86_64）
    if (hints?.architecture) {
      return { os: 'linux', arch: archFromHints(hints) };
    }
    if (/aarch64|arm64/i.test(ua)) {
      return { os: 'linux', arch: 'arm64' };
    }
    if (/x86_64|amd64/i.test(ua)) {
      return { os: 'linux', arch: 'x64' };
    }
    if (/armv7|armv8l/i.test(ua)) {
      return { os: 'linux', arch: 'armv7' };
    }
    if (/i[3-6]86/i.test(ua)) {
      return { os: 'linux', arch: 'x86' };
    }
    return { os: 'linux', arch: null };
  }
  return { os: 'unknown' };
}

/** 浏览器里取高熵 UA 信息（仅 Chromium 系支持），失败或不支持返回 undefined */
export async function readUaHints(): Promise<UaHints | undefined> {
  const data = (globalThis.navigator as any)?.userAgentData;
  if (!data?.getHighEntropyValues) {
    return undefined;
  }
  try {
    const values = await data.getHighEntropyValues(['architecture', 'bitness', 'platformVersion', 'wow64']);
    return {
      architecture: values.architecture,
      bitness: values.bitness,
      platformVersion: values.platformVersion,
      wow64: values.wow64,
    };
  } catch {
    return undefined;
  }
}
