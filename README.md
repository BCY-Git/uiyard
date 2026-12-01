# UIyard

**让设计有风格，让作品动起来。**

[打开在线案例库](https://bcy-git.github.io/uiyard/)

UIyard 社区版包含《套色》版画商店、三支《潮汐帖》动效成片，以及可用自己的图片制作 MP4 的揭纸模板。

![《套色》版画商店](examples/press/cover.jpg)

## 打开案例库

安装 Node.js 后，在仓库根目录运行 `npm run build`，用浏览器打开 `dist/index.html`。首页包含全部视频，可离线体验。点「网站设计」可选购版画、切换纸张、查看购物袋，并下载完整案例 HTML。也可以直接打开 [《套色》源码](examples/press/index.html)。

发布在线案例库时，将社区构建的 `dist/index.html` 放到本仓库的 `gh-pages` 分支根目录。

## 用自己的图做视频

参照[揭纸模板](motion/README.md)安装渲染依赖，运行：

```sh
python3 motion/peel.py --art 我的原画.png --out 我的揭纸.mp4
```

## 社区版和 Pro 版

社区版提供《套色》的一套完整设计和揭纸渲染源码，光影扫过、卡片悬浮提供成片供观赏。Pro 版在相同的基础渲染器上增加完整模板、双方案对比、改稿包导出与桌面和手机交互短片编译。

## 许可

社区原创代码采用 [MIT 许可](LICENSE)。示例图片与成片按[素材使用说明](ASSETS.md)授权。项目依赖保留各自的许可证。
