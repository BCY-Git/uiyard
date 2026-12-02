// Usage: node motion/catalog/render.mjs [study-id ...] after installing motion's dependencies.
// The original artwork is drawn by plates.mjs. Every film is 144 deterministic frames at 24 fps.
import {openBrowser} from '../scripts/browser.mjs';
import {build} from 'esbuild';
import {readFile,rename,mkdtemp,rm} from 'node:fs/promises';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
const studies=JSON.parse(await readFile(new URL('../../gallery/motion-studies.json',import.meta.url),'utf8'));
const media=fileURLToPath(new URL('../../gallery/media/',import.meta.url));
const code=await build({entryPoints:[fileURLToPath(new URL('plates.mjs',import.meta.url))],bundle:true,format:'iife',globalName:'Plates',write:false});
const browser=await openBrowser();
const requested=process.argv.slice(2);
const frames=144;
async function encode(page,study,index){
  const effect=study.effects[index], temp=await mkdtemp(join(media,'.plate-'));
  const output=join(temp,effect.id+'.mp4');
  const encoder=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-vcodec','mjpeg','-framerate','24','-i','pipe:0','-an','-c:v','libx264','-threads','2','-preset','fast','-crf','25','-pix_fmt','yuv420p','-movflags','+faststart',output],{stdio:['pipe','ignore','inherit']});
  const exited=once(encoder,'close');
  try{
    for(let frame=0;frame<frames;frame++){
      const jpeg=await page.evaluate(([id,fx,t])=>{
        const canvas=document.querySelector('canvas');Plates.draw(canvas,id,fx,t);
        return canvas.toDataURL('image/jpeg',.90).split(',')[1];
      },[study.id,index,frame/frames]);
      const bytes=Buffer.from(jpeg,'base64');
      if(!encoder.stdin.write(bytes))await once(encoder.stdin,'drain');
    }
    encoder.stdin.end();
    const [status]=await exited;if(status!==0)throw new Error('Encoding failed for '+effect.id);
    const cover=spawn('ffmpeg',['-loglevel','error','-y','-ss','1.75','-i',output,'-frames:v','1','-vf','scale=960:540','-q:v','5',join(temp,effect.id+'.jpg')],{stdio:'inherit'});
    const [coverStatus]=await once(cover,'close');
    if(coverStatus!==0)throw new Error('Poster extraction failed for '+effect.id);
    await rename(output,join(media,effect.id+'.mp4'));
    await rename(join(temp,effect.id+'.jpg'),join(media,effect.id+'.jpg'));
  }finally{encoder.kill();await rm(temp,{recursive:true,force:true})}
}
try{
  const setup=async()=>{
    const page=await browser.newPage();await page.setContent('<canvas width="1280" height="720"></canvas>');
    await page.addScriptTag({content:code.outputFiles[0].text});return page;
  };
  const pages=await Promise.all([setup(),setup(),setup()]);
  const ids=await pages[0].evaluate(()=>Plates.ids);
  if(requested.some(id=>!ids.includes(id)))throw Error('Unknown plate id');
  const queue=studies.filter(s=>(requested.length?requested:ids).includes(s.id));
  await Promise.all(pages.map(async page=>{
    while(queue.length){const study=queue.shift();for(let i=0;i<study.effects.length;i++)await encode(page,study,i);console.log('Rendered '+study.id)}
  }));
}finally{await browser.close()}
