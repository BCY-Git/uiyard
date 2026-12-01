import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, extname, join } from 'node:path';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { openBrowser } from './browser.mjs';

// motion.py creates the output staging directory and validates the numeric inputs.
const config = JSON.parse(process.argv[2]);
const skillRoot = dirname(dirname(fileURLToPath(import.meta.url)));
const imageTypes = new Map([['.png','png'],['.jpg','jpeg'],['.jpeg','jpeg'],['.webp','webp']]);
async function bitmap(path) {
  const mime = imageTypes.get(extname(path).toLowerCase());
  if (!mime) throw Error('原画和底图支持 PNG、JPEG、WebP');
  return 'data:image/' + mime + ';base64,' + (await readFile(path)).toString('base64');
}
const [art, background, bundle] = await Promise.all([
  bitmap(config.art), bitmap(config.background),
  build({entryPoints:[config.scene], bundle:true, format:'iife', globalName:'ProductScene',
    nodePaths:[join(skillRoot,'node_modules')], write:false}),
]);
const last = config.frames-1;
const sampleFrames = new Set([0,.25,.5,.75,1].map(p=>Math.round(p*last)));
const pilotDir = join(config.out,'pilot');
await mkdir(pilotDir);
const browser = await openBrowser();
let encoder;
try {
  const page = await browser.newPage({viewport:{width:1280,height:720}, deviceScaleFactor:1});
  await page.setContent('<style>*{margin:0}canvas{display:block}</style>');
  await page.addScriptTag({content:bundle.outputFiles[0].text});
  await page.evaluate(async ({art, background, frames})=>{
    window.drawFrame = await ProductScene.prepareScene(art, background, {frameCount:frames});
  }, {art, background, frames:config.frames});

  async function* capture() {
    const order = config.pilot ? sampleFrames : Array.from({length:config.frames},(_,i)=>i);
    for (const frame of order) {
      const encoded = await page.evaluate(async n=>{
        await window.drawFrame(n);
        const canvas = document.querySelector('canvas');
        if (!canvas?.width || !canvas.height) throw Error('场景未生成画布');
        return canvas.toDataURL('image/png').split(',')[1];
      },frame);
      const bytes = Buffer.from(encoded,'base64');
      if (sampleFrames.has(frame)) await writeFile(join(pilotDir,'frame-'+String(frame).padStart(4,'0')+'.png'),bytes);
      yield bytes;
    }
  }
  if (config.pilot) {
    for await (const frame of capture()) { /* Capture writes the requested pilot frames. */ }
  } else {
    encoder = spawn('ffmpeg',['-v','error','-nostdin','-n','-f','image2pipe','-framerate',String(config.fps),
      '-c:v','png','-i','pipe:0','-an','-c:v','libx264','-preset','fast','-crf','14','-pix_fmt','yuv420p',
      '-movflags','+faststart',join(config.out,'master.mp4')], {stdio:['pipe','ignore','inherit']});
    const finished = once(encoder,'close').then(([code])=>{if(code!==0) throw Error('母版编码失败，退出码 '+code);});
    await Promise.all([finished, pipeline(Readable.from(capture()),encoder.stdin)]);
  }
} finally {
  if (encoder && encoder.exitCode === null) encoder.kill();
  await browser.close();
}
