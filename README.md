# CY Yard

**让设计有风格，让作品动起来。**

[打开在线案例库](https://bcy-git.github.io/uiyard/)

CY Yard 社区版包含《套色》版画商店、CY Motion 的两部完整短片《霓虹立体书》和《小克剪辑 · 徐州漫游》，以及十四组、共四十二支动效习作，涵盖版画、唱片、光学、织物、交通导视和植物图鉴等题材，以及可用自己的图片制作 MP4 的揭纸模板。

![《套色》版画商店](examples/press/cover.jpg)

## 打开案例库

安装 Node.js 后，在仓库根目录运行 `npm ci`，再运行 `npm run build`，用浏览器打开 `dist/index.html`。离线文件包含全部视频。两部完整短片在首页和「动效」案例库内均可原位播放，社区版仅包含视频轨。点「网站设计」可选购版画、切换纸张、查看购物袋，并下载完整案例 HTML。也可以直接打开 [《套色》源码](examples/press/index.html)。

发布在线案例库时，将社区构建的 `dist/web/` 目录内容放到本仓库的 `gh-pages` 分支根目录，封面按需加载，短片在浏览到作品时加载。

## 用自己的图做视频

参照[揭纸模板](motion/README.md)安装渲染依赖，运行：

```sh
python3 motion/peel.py --art 我的原画.png --out 我的揭纸.mp4
```

## 社区版和 Pro 版

社区版提供《套色》的一套完整设计和揭纸渲染源码，光影扫过、卡片悬浮提供成片供观赏。Pro 版在相同的基础渲染器上增加完整模板、双方案对比、改稿包导出与桌面和手机交互短片编译。

## 许可

社区原创代码采用 [MIT 许可](LICENSE)。示例图片与成片按[素材使用说明](ASSETS.md)授权。项目依赖保留各自的许可证。

## 网站与后台案例

在[网站设计案例库](https://bcy-git.github.io/uiyard/#library)可直接操作《套色》的订单队列。前台模拟下单后，进入印务台查看同一订单的规格、数量和金额，随后装袋、发货。订单进度和案例卡共用当前标签页的演示数据。

在「后台管理」中也可以按风格查看已有工作区。六个案例的封面来自实际运行的后台。社区版可操作 Imprint 和 Proofroom，其他案例可放大预览，完整交互在 Pro 版中提供。演示记录只在本次预览内更新。

指标、趋势和表格的组合取自 [shadcn/ui dashboard-01](https://ui.shadcn.com/view/new-york-v4/dashboard-01)，工作区、侧栏折叠与分组导航取自 [sidebar-07](https://ui.shadcn.com/view/new-york-v4/sidebar-07)。项目从官方 registry 选用 Sidebar、Card、Table 组件并适配离线页面；第三方代码保留 [shadcn 的 MIT 声明](atlas/SHADCN-LICENSE)。排版、主题、业务数据和图库由 CY Yard 制作。
