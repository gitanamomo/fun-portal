# FreshJoy · Gina 的游乐园

[首页](https://gitanamomo.github.io/fun-portal/) · [Gina 自制](https://gitanamomo.github.io/fun-portal/#gina) · [原版存档](https://gitanamomo.github.io/fun-portal/archive/index.html) · [逐项审计](AUDIT.md)

一个静态娱乐导航，收录 65 张纸签（另有 5 个站内子游戏并入游戏分类），其中 15 张为 Gina 自制专题。点图标或简介会回弹后在新窗口打开项目，点爱心收藏，点详情查看子入口、源码和翻译入口。分类为全部、免费游戏、影视、音乐、阅读、趣味探索、Gina 自制、我的收藏。免费入口可能有广告、内购、地区限制或仅提供试玩。第三方站点的实时可用性以实际访问为准。

## 运行与结构

直接打开 index.html，或在根目录运行 `python3 -m http.server 8080` 后访问 http://localhost:8080/ 。GitHub Pages 使用 main 根目录，不需要构建。手机分类栏可以横滑。

- index.html 包含导航、搜索、电台、分类栏和对话框。
- data.js 保存目录。app.js 负责筛选、站内专题、弹跳、主题和收藏。偏好与收藏写入本地浏览器，继续读取旧版 fun_custom_sites 和 fun_fresh_theme。
- style.css 负责五种配色、动效和响应式排版。emoji/ 存放 [Microsoft Fluent Emoji](https://github.com/microsoft/fluentui-emoji) 的 WebP 版和 [MIT 许可](emoji/LICENSE.txt)。
- gina-games/ 保留原有五个独立游戏。archive/ 保留 1fbbc32 旧版界面，修正了移动到子目录后的游戏相对路径。历史页面不持续巡检。
- AUDIT.md 记录原入口、分入口、仓库和新增资源。package.json 和 vercel.json 保留备用部署支持。

## 2026-12-19 · 3.0

1. data.js 第 2–8 行收录小毛的准时下班、FreshJoy 站内分类、零点档案室、量子回廊、吉纳星阁、Gina 的小游戏铺和未解数学难题。小毛只保留一张。原 49 项保留 42 项，新增 23 项。站内五个子游戏单独筛选，不重复计入首页。
2. style.css 第 29、66–68 行用 `.sky` 绘制薄荷天空，用 `article:before` 和 `article:after` 叠出纸张与波点胶带。app.js 第 59、87、98 行的 card、hub、bounce 分别控制卡片、站内分类与回弹跳转。
3. 数独改用 Sudoku.com，移除失效掼蛋备用地址。电台改用 Nightride FM 的 Chillsynth。用站内直玩分类替代未经地区实测的网络承诺，去掉固定星数与全站免注册宣传。保留俄语翻译及开源入口。
4. 在 Chromium 的 320、375、390、768、920、1024、1340 像素宽度检查布局，测试专题、子入口、图标解码、搜索、收藏持久化、主题、随机推荐和延迟跳转。未在真实 iOS 设备验收。

## 2026-12-20 · 访问方式更新

- app.js 的 `networkMode(t)` 与 `networkBadge(t)` 给每张纸签和详情弹窗链接标注能否在中国大陆直接打开，只有两档：直连=可直接打开，需 VPN=通常无法直接访问。判定按访问域名的 `vpnHosts` 名单（Google、YouTube、俄语受限站、维基文库、Tubi、MangaDex 等），命中标 VPN，其余标直连。没有逐条大陆多运营商实测，地区、登录与线路差异仍可能适用；页脚同步说明。
- 卡片与详情链接改用 `target="_blank" rel="noopener noreferrer"` 在新窗口打开，站内专题 FreshJoy 仍在当前页弹分类对话框。style.css 的 `.net` 定义角标配色，兼容五种主题，`.links a .net` 去掉弹窗内多余间距。index.html 的资源版本参数升到 `?v=6` 以刷新缓存。
- 当日由三档简化为两档，移除先试直连；ARTE、加拿大国家电影局等实际可直连的站点从 VPN 名单移出。

## 2026-12-20 · 分类精简

- 移除「俄语专区」「开源」「站内直玩」三个分类，分类栏只剩全部、免费游戏、影视、音乐、阅读、趣味探索、Gina 自制、我的收藏。前两个是来源地/技术维度，与找娱乐内容无关；访问难度已由网络角标表达。
- 5 个站内子游戏（萤火虫记忆、森林 2048、森林消消乐、森林贪吃蛇、霓虹埠站内版）由独立分类并入「免费游戏」，app.js 的 `local` 数组 `cats` 改为 `game`，游戏分类达 34 项。
- data.js 原 7 个 `russia` 标签按内容归位：Yandex、DOS.Zone 归游戏，莫斯电影、HDRezka 归影视，俄语文学书架、Flibusta 归阅读，RuTracker 归趣味探索。外语站改用 `translate:true` 字段保留详情弹窗的中英翻译入口，共 7 项。
- 趣味探索精简：你画我猜只留游戏，Radio Garden 移入音乐，FMHY 作为资源索引保留。资源版本参数升到 `?v=6`。

## 修改指南

在 data.js 的数组中添加记录，保持 id 与 URL 唯一。例如自制游戏填写 `"cats":["gina","game"]`，图标字段 `"icon":"cat"` 对应 emoji/cat.webp。分入口使用 `"links":[["名称","https://example.org/"]]`。新增分类需同时修改 app.js 顶部 categories。仅放入可信网址和静态素材。更新时同步 index.html 中的版本参数，核对新旧链接的标题、状态与实际目的，再更新审计表和本说明。
