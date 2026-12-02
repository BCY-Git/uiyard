# 揭纸显影

准备 Node.js（使用支持当前 Playwright 的 LTS 版本）、Python 3、桌面 Chrome 以及带 libx264 的 FFmpeg。在仓库根目录运行：

```sh
npm ci --prefix motion
python3 motion/peel.py --out tidal.mp4
python3 motion/peel.py --art 我的原画.png --out 我的揭纸.mp4
```

原画接受 PNG、JPEG、WebP。模板会等比缩放原图。默认用自带工作台输出 1280 × 720、30 fps、6 秒的静音 MP4。可用 `--background 桌面.jpg` 换底图，也可用 `--frames 120 --fps 30` 改为四秒。输出文件名须为新路径。浏览器位于自定义目录时，通过 `UIYARD_CHROME` 指定可执行文件。

## 重绘动效案例

十组图形短片的原画与动作位于 `motion/catalog/`。每支成片按 1280 × 720、24 fps 绘制 144 帧，用 H.264 编码成六秒静音循环。运行 `node motion/catalog/render.mjs` 更新这十组作品在 `gallery/media/` 的 MP4 与 JPG 封面，或指定系列，例如 `node motion/catalog/render.mjs loom prism`。文字、顺序与短片对应关系见 `gallery/motion-studies.json`。
