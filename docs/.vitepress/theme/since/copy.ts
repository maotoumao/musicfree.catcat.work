// 版本徽章 <Since> 的文案。繁体由构建期转换（见 copies.ts），英文缺字段时回退简体。

export const copy = {
  platform: { android: '安卓', desktop: '桌面' },
  /** 已合进 App 的 master、还没发版：{p} 换成平台名 */
  next: '{p} 待发布',
  /** 已发版：{p} 平台名，{v} 版本号 */
  since: '{p} {v}+',
  /** 悬停提示 */
  nextTitle: '{p}版待发布：已开发完成，将在下个版本支持',
  sinceTitle: '{p}版从 {v} 开始支持',
};

export const copyEn: typeof copy = {
  platform: { android: 'Android', desktop: 'Desktop' },
  next: '{p} unreleased',
  since: '{p} {v}+',
  nextTitle: 'Unreleased on {p}: done, coming in the next release',
  sinceTitle: 'Supported on {p} since {v}',
};
