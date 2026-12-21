# bili-dynamic-upower-badge

B站首页「动态」悬停弹窗 · 充电专属视频角标（Tampermonkey 油猴脚本）

## 功能

- 在 B站首页顶部「动态」悬停弹窗的历史动态列表中，自动识别视频动态（`a[href*="/video/BV"]`）
- 请求 B站视频信息接口 `x/web-interface/view?bvid=`，看 `data.is_upower_exclusive` 是否为 `true`
- 是充电专属视频：
  - 在缩略图右上角补上与动态详情页一致的「⚡充电专属」角标（样式数值照搬 `.bili-dyn-card-video__badge` 的计算样式：`#ff6699` 粉底、12px 白字、高 19px、圆角 2px；用 `transform: scale(.68)` 等比缩放，`top/right: 4px` 贴齐右上角，适配弹窗小缩略图）
  - 在标题前加上和弹窗里「专栏」标签同款的「充电」标签（规则照搬 `.all-in-one-article-title .article-tag`：`--brand_pink` 文字 + 1px 描边、圆角 2px、12px）
- 非视频动态（专栏等）不处理，不重复请求（按 bvid 缓存）

## 过滤开关

油猴菜单里点「过滤动态充电视频 (已开启/已关闭)」切换：

- 已开启：弹窗里隐藏充电专属的视频动态
- 已关闭：正常显示，只加角标和「充电」标签

状态用 `GM_setValue` 持久化（key：`bili-upower-filter`）。

## 安装

需要先装有 Tampermonkey（篡改猴）。

安装脚本：

```
https://raw.githubusercontent.com/GakkiOvO/bili-dynamic-upower-badge/main/bili-dynamic-upower-badge.user.js
```

## 说明

- `@match https://www.bilibili.com/*`，只在首页生效
- 通过 `MutationObserver` 监听弹窗出现与列表变化，`GM_xmlhttpRequest` 调接口（`@connect api.bilibili.com`）
- 角标 `pointer-events: none`，不影响点击
