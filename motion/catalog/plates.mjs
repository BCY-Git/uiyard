import {frameCamera} from './direction.mjs';
import {tools,paper} from './drawing.mjs';
import {umbra,aperture,prism} from './optics.mjs';
import {airmail,loom,nightline} from './printed.mjs';
import {tea,citrus} from './still-life.mjs';
import {beacon,tempo} from './rhythm.mjs';
const plates={umbra,aperture,prism,airmail,loom,'night-line':nightline,tea,citrus,beacon,tempo};
export const ids=Object.keys(plates);
export function draw(canvas,id,effect,turn){
  const c=canvas.getContext('2d',{alpha:false});
  c.save();c.scale(canvas.width/960,canvas.height/540);
  c.save();
  const drawing = tools(c);
  drawing.camera = () => frameCamera(c,id,effect,turn);
  plates[id](drawing,effect,turn);
  c.restore();
  // Keep the fine finishing grain registered to the frame to avoid subpixel shimmer.
  paper(c);c.restore();
}

export function prepare({id,index}) {
  const canvas=document.createElement('canvas');
  canvas.width=1280; canvas.height=720;
  return t=>{ draw(canvas,id,index,t); return canvas; };
}
