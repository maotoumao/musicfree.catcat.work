// 更新日志页的界面文案。繁体由构建期转换（见 copies.ts），英文缺字段时回退简体。

export const copy = {
  product: { android: '安卓版', desktop: '桌面版' },
  /** 开发中的版本（changelog 里的 Unreleased） */
  unreleased: '开发中',
  prerelease: '预发布',
  /** 英文页里某个版本没有英文说明、显示中文时的提示 */
  fallback: '',
  /** {n} 换成折叠的版本数 */
  showOlder: '更早的 {n} 个版本',
  viewSource: '在 GitHub 查看原文',
  allReleases: '所有版本与安装包（GitHub Releases）',
  unavailable: '暂时无法读取更新日志，请到 GitHub 查看。',
};

export const copyEn: typeof copy = {
  product: { android: 'Android', desktop: 'Desktop' },
  unreleased: 'In development',
  prerelease: 'Pre-release',
  fallback: 'No English notes for this version. Showing Chinese.',
  showOlder: 'Older versions ({n})',
  viewSource: 'View on GitHub',
  allReleases: 'All versions and installers (GitHub Releases)',
  unavailable: 'The changelog is unavailable right now. Please view it on GitHub.',
};
