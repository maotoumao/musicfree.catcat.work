// 构建期数据加载器：安卓版的更新日志（见 load.ts）
import { loadChangelog, type ChangelogData } from './load.ts';

declare const data: ChangelogData;
export { data };

export default {
  load: () => loadChangelog('android'),
};
