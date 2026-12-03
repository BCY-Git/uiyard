import {tau,wave,imprint} from './drawing.mjs';
export function beacon(d,k,t){
  const {c,rect,ellipse,path,txt,gradient}=d, ink='#193b43',foam='#c7d8bd',red='#c45740';
  c.save();d.camera();
  rect(0,0,960,540,gradient(0,0,0,474,['#819e9e','#d5d9bb','#ede2ba']));
  ellipse(763-4*wave(t),105,50,50,'#e7ba7d');
  for(let i=0;i<5;i++)path(Array.from({length:46},(_,j)=>[j*23,140+i*11+Math.sin(j*.17+i)*8]),null,'rgba(234,230,196,.48)',2);
  const water=k===1?309-wave(t)*59:292;
  rect(0,water,960,540-water,'#426f71');
  for(let row=0;row<18;row++){
    const pts=Array.from({length:120},(_,j)=>[j*8.3,water+5+row*14+Math.sin(j*.22+row*1.5+t*tau)* (row<3?2:4)]);
    path(pts,null,row%3===0?'#9eb7a3':'#345c60',row%3===0?1.5:2);
  }
  path([[-20,372],[80,303],[139,276],[175,263],[243,264],[327,320],[388,344],[452,375],[404,393],[0,439]],ink);
  for(let i=0;i<13;i++)path([[i*29,380-i%3*8],[i*29+32,352-i%3*8]],null,'#416362',1.5);
  for(let i=0;i<9;i++){
    const x=764+12*Math.sin(t*tau+i*.66),y=water+6+i*8;
    path([[x-7-i*2,y],[x+5+i*2,y]],null,'rgba(237,201,145,.38)',1.5);
  }
  const x=184;
  path([[x-29,270],[x-15,104],[x+15,104],[x+31,270]],'#efdfbd',ink,2);
  path([[x-19,152],[x+20,152],[x+23,186],[x-22,186]],red);
  rect(x-23,99,46,7,ink);rect(x-17,75,34,24,'#e2c786');
  for(const m of [-17,0,17])rect(x+m,75,2,25,ink);
  path([[x-25,75],[x,57],[x+25,75]],ink);rect(x-2,48,3,11,ink);
  if(k===0){
    const beam=Math.sin(t*tau), reach=650*beam;
    path([[x,87],[x+reach,87-Math.abs(reach)*.09],[x+reach,87+Math.abs(reach)*.13]],gradient(x,87,x+reach+.001,87,['rgba(255,240,164,.83)','rgba(255,245,179,.08)']));
    ellipse(x,87,5,5,'#fff0ae');
  }
  if(k===1){
    rect(643,198,10,195,ink);for(let i=0;i<14;i++)rect(650,203+i*13,i%3===0?22:11,2,ink);
    path([[620,water],[635,water-6],[635,water+6]],'#f0bc77');
    txt(((309-water)/40+.6).toFixed(1)+' m',678,water+5,18,ink,'monospace');
  }
  if(k===2){
    const by=water+37+7*Math.sin(t*tau*2);
    ellipse(698,water+43,28+5*wave(t),4,'rgba(28,61,63,.37)');
    d.local(698,by,Math.sin(t*tau)*.13,()=>{
      path([[-24,0],[-12,-11],[-7,-36],[7,-36],[12,-11],[24,0],[17,7],[-17,7]],red,ink,2);
      rect(-3,-52,6,19,ink);ellipse(0,-52,4,4,'#f5cc82');
      c.save();c.globalAlpha=wave(t*2)*.8;ellipse(0,-52,12,12,null,'#f7e1a6',2);c.restore();
    });
  }
  c.restore();
  rect(0,445,960,95,'#173841');txt('Harbour Light',38,510,53,'#eee1be','Georgia');
  txt(['LANTERN SWEEP','TIDE GAUGE','MARKER SIGNAL'][k],912,501,17,foam,'monospace','right');
}
export function tempo(d,k,t){
  const {c,rect,path,ellipse,txt,local,ticks,gradient}=d,pink='#e6b5af',ink='#463846',red='#a64344',yellow='#edc681';
  rect(0,0,960,540,'#edc7bc');
  for(let i=0;i<11;i++)rect(0,i*54,960,1,'#dfb7ac');
  txt('Tempo',36,151,84,ink,'Georgia');txt('quattro',41,214,53,red,'Georgia');path([[42,240],[265,240]],null,ink);
  txt('RHYTHM OBJECTS',43,268,15,ink,'monospace');
  txt(['01   PENDULUM','02   POLYRHYTHM','03   ACCENT WHEEL'][k],43,479,15,ink,'monospace');
  d.camera();
  if(k===0){
    ellipse(603,429,167,21,'rgba(117,75,75,.19)');
    path([[487,414],[551,92],[655,92],[725,414]],gradient(470,100,710,400,['#8b4f42','#b27155','#8a4e44']),ink,3);
    path([[523,352],[566,112],[642,112],[687,352]],'#383a41','#d4aa77',3);
    for(let i=0;i<12;i++){const y=130+i*18;path([[585,y],[i%3===0?623:612,y]],null,'#c6b391',1.4)}
    local(604,351,Math.sin(t*tau*2)*.56,()=>{
      rect(3,-229,7,229,'rgba(18,25,31,.36)');rect(-3,-232,6,232,'#e6ceb0');path([[-11,-146],[11,-146],[15,-122],[-15,-122]],yellow,ink,1.7);
      ellipse(0,0,11,11,yellow,ink,2);
    });rect(503,393,205,6,'#76483e');txt('M.M.',605,388,16,'#f0d2a1','Georgia','center');
  }else if(k===1){
    rect(337,93,566,340,ink);txt('PULSE SEQUENCER',363,133,16,'#f2d1b6','monospace');
    for(let row=0;row<3;row++){
      const beats=[3,4,6][row],f=t*beats;
      txt(String(beats),367,210+row*79,32,pink,'Georgia');
      for(let j=0;j<beats;j++){
        const x=426+j*(435/beats);rect(x,177+row*79,435/beats-8,44,'#645261');
        const distance=Math.min(Math.abs(f-j),beats-Math.abs(f-j));
        c.save();c.globalAlpha=Math.max(0,1-distance)**1.4;rect(x,177+row*79,435/beats-8,44,[yellow,'#e99175','#9bb7a7'][row]);c.restore();
        rect(x+4,181+row*79,435/beats-17,2,'rgba(249,228,197,.33)');
      }
    }
  }else{
    const x=598,y=264;ellipse(x,y,183,183,'#624957',ink,3);ticks(x,y,157,48,'#e3bba1',5);
    for(let i=0;i<8;i++){
      const a=(i/8-.25)*tau;
      ellipse(x+110*Math.cos(a),y+110*Math.sin(a),i%2?13:20,i%2?13:20,i%2?pink:yellow);
    }
    local(x+3,y+5,t*tau-Math.PI/2,()=>path([[-16,-9],[132,0],[-16,9]],'rgba(40,26,40,.38)'));
    local(x,y,t*tau-Math.PI/2,()=>{path([[-16,-9],[132,0],[-16,9]],'#e4927c',ink,1.6);ellipse(0,0,15,15,'#e5bf9c',ink,2)});
  }
}
