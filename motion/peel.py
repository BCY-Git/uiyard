"""Render one replaceable print as a silent 720p MP4."""
import argparse
import json
import os
from pathlib import Path
import subprocess
import tempfile

ROOT = Path(__file__).resolve().parent


def main():
    parser = argparse.ArgumentParser(description="从原画制作揭纸 MP4")
    parser.add_argument("--art", type=Path, default=ROOT / "assets/example/tidal-index.png")
    parser.add_argument("--background", type=Path, default=ROOT / "assets/example/workbench.png")
    parser.add_argument("--out", type=Path, required=True)
    parser.add_argument("--frames", type=int, default=180)
    parser.add_argument("--fps", type=int, default=30)
    args = parser.parse_args()
    target = args.out.absolute()
    if target.suffix.lower() != ".mp4" or target.exists():
        parser.error("--out 请指定新的 .mp4 文件")
    if args.frames < 2 or args.fps < 1:
        parser.error("至少需要 2 帧，帧率必须为正数")
    image = args.art.resolve(strict=True)
    background = args.background.resolve(strict=True)
    target.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=target.parent) as tmp:
        config = dict(out=tmp, frames=args.frames, fps=args.fps, pilot=False,
                      art=str(image), background=str(background), scene=str(ROOT / "assets/paper-peel.mjs"))
        subprocess.run(["node", ROOT / "scripts/render.mjs", json.dumps(config)], check=True)
        # Publish only a complete encode; a concurrent render cannot overwrite an existing file.
        os.link(Path(tmp) / "master.mp4", target)
    print(target)


if __name__ == "__main__":
    main()
