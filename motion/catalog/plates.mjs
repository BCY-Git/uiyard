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
  plates[id](tools(c),effect,turn);
  paper(c);c.restore();
}
