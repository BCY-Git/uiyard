// Deterministic capture shared by the public plates and the Pro studio scenes.
import {openBrowser} from '../scripts/browser.mjs';
import {build} from 'esbuild';
import {readFile, rename, mkdtemp, rm} from 'node:fs/promises';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {fps,duration} from './direction.mjs';

const gallery = new URL('../../gallery/',import.meta.url);
const media = fileURLToPath(new URL('media/',gallery));
const frames = fps*duration;
async function encode(page,id) {
  const tmp=await mkdtemp(join(media,'.capture-'));
  const video=join(tmp,id+'.mp4');
  const poster=join(tmp,id+'.jpg');
  const encoder=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-vcodec','mjpeg','-framerate',String(fps),'-i','pipe:0','-an','-c:v','libx264','-threads','2','-preset','fast','-crf','25','-maxrate','2200k','-bufsize','2200k','-g',String(fps),'-pix_fmt','yuv420p','-movflags','+faststart',video],{stdio:['pipe','ignore','inherit']});
  const exit=once(encoder,'close');
  try {
    for(let first=0;first<frames;first+=6) {
      const images=await page.evaluate(([from,total])=>{
        const images=[];
        for(let n=from;n<Math.min(from+6,total);n++){
          const canvas=window.paint(n/total);
          images.push(canvas.toDataURL('image/jpeg',.92).split(',')[1]);
        }
        return images;
      },[first,frames]);
      const bytes=Buffer.concat(images.map(img=>Buffer.from(img,'base64')));
      if(!encoder.stdin.write(bytes)) await once(encoder.stdin,'drain');
    }
    encoder.stdin.end();
    const [status]=await exit;
    if(status!==0) throw Error('Encoding failed for '+id);
    const cover=spawn('ffmpeg',['-v','error','-y','-ss','3.2','-i',video,'-frames:v','1','-vf','scale=960:540','-q:v','4',poster],{stdio:'inherit'});
    const [result]=await once(cover,'close');
    if(result!==0) throw Error('Poster extraction failed for '+id);
    const strip=join(tmp,id+'-steps.jpg');
    const selected=[30,225,425].map(n=>'eq(n\\,'+n+')').join('+');
    const stills=spawn('ffmpeg',['-v','error','-y','-i',video,'-vf','select='+selected+',scale=224:126,tile=3x1','-frames:v','1','-q:v','4',strip],{stdio:'inherit'});
    const [stripStatus]=await once(stills,'close');
    if(stripStatus!==0) throw Error('Chapter stills failed for '+id);
    await rename(strip,join(media,id+'-steps.jpg'));
    await rename(video,join(media,id+'.mp4'));
    await rename(poster,join(media,id+'.jpg'));
    console.log('Rendered '+id);
  } finally { encoder.kill(); await rm(tmp,{recursive:true,force:true}); }
}

export async function renderStudies(entry,ids,requested,inputs={}) {
  const catalog=JSON.parse(await readFile(new URL('motion-studies.json',gallery),'utf8'));
  const selected=requested.length?requested:ids;
  if(selected.some(id=>!ids.includes(id))) throw Error('Unknown study in '+selected.join(', '));
  const scenes=catalog.filter(s=>selected.includes(s.id)).flatMap(study=>
    study.effects.map((effect,index)=>({id:study.id,effect:effect.id,index})));
  const bundle=await build({entryPoints:[fileURLToPath(entry)],bundle:true,format:'iife',globalName:'Scene',write:false,nodePaths:[fileURLToPath(new URL('../node_modules/',import.meta.url))]});
  const browser=await openBrowser();
  try {
    async function worker(){
      while(scenes.length){
        const scene=scenes.shift();
        const page=await browser.newPage();
        try {
          await page.setContent('<!doctype html><body></body>');
          await page.addScriptTag({content:bundle.outputFiles[0].text});
          await page.evaluate(async args=>{window.paint=await Scene.prepare(args)}, {...scene,inputs});
          await encode(page,scene.effect);
        } finally { await page.close(); }
      }
    }
    await Promise.all([worker(),worker(),worker()]);
  } finally {await browser.close();}
}
