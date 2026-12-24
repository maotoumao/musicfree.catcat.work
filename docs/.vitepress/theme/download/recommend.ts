// 按设备从一个版本的文件里挑推荐项：primary 是主按钮，alternatives 是并列的次要按钮。

import type { Arch, Kind, Os, Product, Release, ReleaseFile } from './contract.ts';
import type { Platform } from './detect.ts';

export interface Recommendation {
  product: Product;
  primary: ReleaseFile | null;
  alternatives: ReleaseFile[];
  /** 没有可用安装包的原因：32 位 Windows、iOS；无则为 null */
  unsupported: 'win32' | 'ios' | null;
}

/** 设备对应的产品；判断不出返回 null（页面同时展示两个产品） */
export function productFor(platform: Platform): Product | null {
  switch (platform.os) {
    case 'android':
    case 'harmony':
      return 'android';
    case 'windows':
    case 'macos':
    case 'linux':
      return 'desktop';
    default:
      return null;
  }
}

function find(files: ReleaseFile[], os: Os, arch: Arch, kind: Kind): ReleaseFile | null {
  return files.find(f => f.os === os && f.arch === arch && f.kind === kind) ?? null;
}

function compact(list: Array<ReleaseFile | null>): ReleaseFile[] {
  return list.filter((f): f is ReleaseFile => f !== null);
}

/** 依次取第一个存在的作为 primary，其余存在的作为 alternatives */
function pick(product: Product, candidates: Array<ReleaseFile | null>): Recommendation {
  const [primary = null, ...alternatives] = compact(candidates);
  return { product, primary, alternatives, unsupported: null };
}

export function recommend(platform: Platform, release: Release | null): Recommendation | null {
  const product = productFor(platform);
  if (platform.os === 'ios') {
    return { product: 'android', primary: null, alternatives: [], unsupported: 'ios' };
  }
  // 32 位 Windows 不管读没读到版本都没有可用的包，先说清楚
  if (platform.os === 'windows' && platform.bits32) {
    return { product: 'desktop', primary: null, alternatives: [], unsupported: 'win32' };
  }
  if (!product || !release) {
    return null;
  }
  const files = release.files;
  switch (platform.os) {
    case 'android': {
      // 判断出 ABI 时给对应的包；判断不出时按大多数手机给 arm64。通用包始终并列
      const abi: Arch = platform.arch ?? 'arm64';
      return pick(product, [find(files, 'android', abi, 'apk'), find(files, 'android', 'universal', 'apk')]);
    }
    case 'harmony':
      // 只能借助兼容工具安装安卓版，按 arm64 推荐；页面另外给出提示
      return pick(product, [find(files, 'android', 'arm64', 'apk'), find(files, 'android', 'universal', 'apk')]);
    case 'windows':
      return platform.legacy
        ? pick(product, [find(files, 'windows', 'x64', 'legacy-setup'), find(files, 'windows', 'x64', 'legacy-portable')])
        : pick(product, [find(files, 'windows', 'x64', 'setup'), find(files, 'windows', 'x64', 'portable')]);
    case 'macos': {
      const order: Arch[] = platform.arch === 'x64' ? ['x64', 'arm64'] : ['arm64', 'x64'];
      // 判断出芯片时只给对应的包；判断不出时两个都给，Apple 芯片在前
      const archs = platform.arch ? [platform.arch] : order;
      return pick(product, archs.map(a => find(files, 'macos', a, 'dmg')));
    }
    case 'linux': {
      // 32 位 Linux 没有安装包，不给主推荐，页面仍列出全部文件
      if (platform.arch === 'armv7' || platform.arch === 'x86') {
        return pick(product, []);
      }
      const archs: Arch[] = platform.arch ? [platform.arch] : ['x64', 'arm64'];
      return pick(
        product,
        archs.flatMap(a => [find(files, 'linux', a, 'deb'), find(files, 'linux', a, 'rpm')]),
      );
    }
    default:
      return null;
  }
}
