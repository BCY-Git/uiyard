# 揭纸显影

准备 Node.js（使用支持当前 Playwright 的 LTS 版本）、Python 3、桌面 Chrome 以及带 libx264 的 FFmpeg。在仓库根目录运行：

```sh
npm ci --prefix motion
python3 motion/peel.py --out tidal.mp4
python3 motion/peel.py --art 我的原画.png --out 我的揭纸.mp4
```

原画接受 PNG、JPEG、WebP。模板会等比缩放原图。默认用自带工作台输出 1280 × 720、30 fps、6 秒的静音 MP4。可用 `--background 桌面.jpg` 换底图，也可用 `--frames 120 --fps 30` 改为四秒。输出文件名须为新路径。浏览器位于自定义目录时，通过 `UIYARD_CHROME` 指定可执行文件。
