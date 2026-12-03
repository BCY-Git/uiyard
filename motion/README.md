# 揭纸显影

准备 Node.js（使用支持当前 Playwright 的 LTS 版本）、Python 3、桌面 Chrome 以及带 libx264 的 FFmpeg。在仓库根目录运行：

```sh
npm ci --prefix motion
python3 motion/peel.py --out tidal.mp4
python3 motion/peel.py --art 我的原画.png --out 我的揭纸.mp4
```

原画接受 PNG、JPEG、WebP。模板会等比缩放原图。默认用自带工作台输出 1280 × 720、30 fps、6 秒的静音 MP4。可用 `--background 桌面.jpg` 换底图，也可用 `--frames 120 --fps 30` 改为四秒。输出文件名须为新路径。浏览器位于自定义目录时，通过 `UIYARD_CHROME` 指定可执行文件。

## 重绘动效案例

CY Motion 案例库的 14 组习作各含三种动作，每支 9 秒、60 fps、1280 × 720。制作拆解中的三个镜头从对应 MP4 抽取，时间点按钮可从 0、3、6 秒开始回看。

十组图形习作的原画与动作位于 `motion/catalog/`。在仓库根目录运行 `node motion/catalog/render.mjs` 更新这十组在 `gallery/media/` 的视频、封面及镜头缩略图。也可只重绘指定系列，例如 `node motion/catalog/render.mjs loom prism`。在 `motion/catalog/direction.mjs` 调整各镜头的焦点与推近幅度。案例名称、分层步骤和制作提示见 `gallery/motion-studies.json`。
