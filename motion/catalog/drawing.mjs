// The plates are composed in 960 × 540 units. Each scene is a periodic function of one turn.
export const tau = Math.PI * 2;
export const wave = t => (1 - Math.cos(t * tau)) / 2;
export const clamp = x => Math.max(0,Math.min(1,x));
export function random(i) {
  const n = Math.sin(i * 31.137 + 12.421) * 48931.313;
  return n - Math.floor(n);
}
export function tools(c) {
  function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
  function ellipse(x,y,rx,ry,fill,stroke,width=1,angle=0){
    c.beginPath();c.ellipse(x,y,Math.max(.02,rx),Math.max(.02,ry),angle,0,tau);
    if(fill){c.fillStyle=fill;c.fill()} if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
  }
  function path(points,fill,stroke,width=1){
    c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
    if(fill){c.closePath();c.fillStyle=fill;c.fill()}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
  }
  function txt(value,x,y,size,color,font='Arial',align='left'){
    c.fillStyle=color;c.font=size+'px '+font;c.textAlign=align;c.fillText(value,x,y)
  }
  function local(x,y,angle,fn){
    c.save();c.translate(x,y);c.rotate(angle);fn();c.restore()
  }
  function gradient(x1,y1,x2,y2,stops){
    const g=c.createLinearGradient(x1,y1,x2,y2);
    stops.forEach((color,i)=>g.addColorStop(i/(stops.length-1),color));return g
  }
  function arc(x,y,r,a,b,color,width=1){
    c.beginPath();c.arc(x,y,r,a,b);c.lineWidth=width;c.strokeStyle=color;c.stroke()
  }
  function ticks(x,y,r,n,color,length=7){
    for(let i=0;i<n;i++){
      const a=i*tau/n,outer=r+(i%5===0?length*1.8:length);
      path([[x+r*Math.cos(a),y+r*Math.sin(a)],[x+outer*Math.cos(a),y+outer*Math.sin(a)]],null,color,i%5===0?1.8:1);
    }
  }
  return {c,rect,ellipse,path,txt,local,gradient,arc,ticks};
}
export function imprint(d, upper, lower, color){
  d.txt(upper,40,44,13,color,'monospace');
  d.txt(lower,920,505,13,color,'monospace','right');
}
let grain;
export function paper(c){
  if(!grain){
    grain=document.createElement('canvas');grain.width=grain.height=160;
    const g=grain.getContext('2d');
    for(let i=0;i<1900;i++){
      g.fillStyle=i%2?'rgba(0,0,0,.13)':'rgba(255,255,255,.17)';
      g.fillRect(random(i+21)*160,random(i+5092)*160,random(i+232)*1.5+.25,1);
    }
  }
  c.save();c.globalAlpha=.48;c.fillStyle=c.createPattern(grain,'repeat');c.fillRect(0,0,960,540);c.restore();
}
