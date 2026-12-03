import {tau,wave,random,clamp} from './drawing.mjs';

export function airmail(d,k,t){
  const {c,local,rect,path,ellipse,txt,arc}=d, red='#ae4837',blue='#2f5368',paper='#f1e7c8',ink='#263d44';
  rect(0,0,960,540,'#80928b');
  for(let i=-500;i<1100;i+=24)path([[i,540],[i+460,0]],null,'rgba(48,75,69,.12)',1);
  d.camera();
  local(485,266,-.045,()=>{
    c.save();c.shadowColor='rgba(28,42,38,.32)';c.shadowBlur=12;c.shadowOffsetY=7;rect(-384,-201,768,402,paper);c.restore();rect(-384,-201,768,402,paper);
    c.save();c.beginPath();c.rect(-384,-201,768,402);c.clip();
    for(let i=-440;i<430;i+=48)for(const y of [-201,189]){
      path([[i,y+13],[i+12,y],[i+25,y],[i+13,y+13]],red);
      path([[i+23,y+13],[i+35,y],[i+47,y],[i+35,y+13]],blue);
    }c.restore();
    txt('PAR AVION',-352,-143,25,blue,'monospace');path([[-353,-130],[-205,-130]],null,blue,2);
    txt('Air Mail',-355,26,76,ink,'Georgia');txt('CORRESPONDANCE  /  17',-350,59,14,red,'monospace');
    if(k===1){
      const pts=Array.from({length:85},(_,i)=>{const u=i/84;return [-324+u*580,140-48*Math.sin(u*Math.PI)-u*u*159]});
      c.save();c.setLineDash([5,6]);path(pts,null,'#828c81',1.4);c.restore();
      const u=wave(t),edge=Math.floor(u*84);
      const tip=[-324+u*580,140-48*Math.sin(u*Math.PI)-u*u*159];
      path([...pts.slice(0,edge+1),tip],null,red,3);
      for(const [x,y] of [pts[0],pts[84]]){ellipse(x,y,5,5,paper,red,2)}
      const [x,y]=tip;local(x,y,-.35,()=>path([[17,0],[-11,-8],[-4,0],[-11,8]],blue));
    }else{
      path([[-12,61],[291,61]],null,'#acac97');path([[-12,88],[239,88]],null,'#acac97');path([[-12,115],[276,115]],null,'#acac97');
      txt('PORTO  /  LYS',-347,151,16,blue,'monospace');
    }
    function stamp(dx,dy,rotation){
      local(253+dx,-95+dy,rotation,()=>{
        rect(-63,-66,126,136,'#e5d9b6');rect(-55,-57,110,114,blue);
        for(let i=-59;i<=60;i+=10)for(const side of [-1,1])ellipse(i,side*66,3,3,paper);
        for(let i=-57;i<=58;i+=10)for(const side of [-1,1])ellipse(side*63,i,3,3,paper);
        path([[-48,22],[-21,-12],[-5,3],[15,-35],[48,22]],'#a1b6a3');path([[-48,30],[5,0],[14,10],[31,-6],[48,20],[48,34],[-48,34]],'#d6c699');
        txt('POSTES',-44,-36,12,paper,'monospace');txt('17',27,49,16,paper,'Georgia');
      });
    }
    if(k===2){
      const lift=wave(t);rect(158,-170,189,155,'#d9cbac');
      for(let i=0;i<15;i++)ellipse(180+i*10,-9,2.6,2.6,'#8d8f79');
      c.save();c.shadowColor='rgba(61,61,43,.36)';c.shadowBlur=2+9*lift;c.shadowOffsetX=3+6*lift;c.shadowOffsetY=2+9*lift;
      local(-lift*18,0,0,()=>stamp(-lift*68,-lift*14,-lift*.24));c.restore();
    }else stamp(0,0,.06);
    if(k===0){
      const contact=wave(t),inked=clamp((contact-.49)*4);
      function postmark(x,y,color){
        ellipse(x,y,47,47,null,color,3);ellipse(x,y,41,41,null,color,1);
        txt('L Y O N',x,y-11,12,color,'monospace','center');txt('17  VIII',x,y+8,13,color,'monospace','center');
        arc(x,y,28,.4,2.7,color,1);
        for(let j=0;j<3;j++)path(Array.from({length:35},(_,i)=>[x+38+i*2,y-8+j*7+Math.sin(i*.24)*2]),null,color,1.2);
      }
      c.save();c.globalAlpha=inked;postmark(177,-63,red);c.restore();
      local(106+71*contact,-140+77*contact,-.38+.38*contact,()=>{
        c.save();c.globalAlpha=.24+(1-inked)*.43;ellipse(3,5,46,46,ink);c.restore();
        c.globalAlpha=1-inked;{ellipse(0,0,39,39,'#684b39');ellipse(-5,-6,23,23,'#ae7351');ellipse(-8,-10,15,15,'#be8c64')}
      });
    }
  });
}
export function nightline(d,k,t){
  const {c,rect,path,ellipse,txt,local,gradient}=d,ink='#182c36',white='#f1e6ce',orange='#ec704b',aqua='#8ebfaf';
  rect(0,0,960,540,ink);
  if(k===0){
    c.save();d.camera();
    rect(0,0,960,348,gradient(0,0,0,348,['#172a38','#36505a','#78908c']));
    for(let i=0;i<30;i++){const x=i*36-12*wave(t),h=32+random(i)*95;rect(x,298-h,31,h,'#304852');for(let j=0;j<3;j++)rect(x+5+j*7,309-h,3,5,'#c5aa7c')}
    const pos=-410+wave(t)*725;
    local(pos,263,0,()=>{
      rect(0,5,470,68,'#dfd9bf');rect(0,46,470,23,orange);
      for(let i=0;i<12;i++){rect(11+i*38,13,29,26,'#344b52');rect(13+i*38,15,8,22,'#728988')}
      rect(185,10,41,60,ink);rect(189,14,15,36,aqua);rect(208,14,15,36,aqua);
      for(const x of [34,100,358,434]){ellipse(x,73,12,12,'#15232c');ellipse(x,73,5,5,'#677679')}
      path([[466,44],[557,29],[557,57]],gradient(466,44,557,44,['rgba(255,227,156,.48)','rgba(255,227,156,0)']));ellipse(466,44,4,3,'#fff0a7');
    });
    rect(0,344,960,14,ink);rect(0,358,960,7,orange);
    c.save();c.translate(-22*wave(t),0);
    for(let i=0;i<5;i++){rect(i*230+38,102,5,232,ink);path([[i*230+40,107],[i*230+76,84],[i*230+101,84]],null,ink,4);rect(i*230+79,86,22,3,'#f6cf98')}
    c.restore();c.restore();
    txt('Last train',40,442,77,white,'Georgia');txt('NIGHT LINE     /     EASTBOUND',46,487,16,aqua,'monospace');
  }else if(k===1){
    txt('Interchange',45,113,72,white,'Georgia');
    c.save();d.camera();
    const a=[[0,371],[277,371],[431,218],[705,218],[960,394]],b=[[104,540],[295,348],[514,348],[646,216],[819,44]];
    path(a,null,orange,13);path(b,null,aqua,13);
    for(const [x,y] of [...a.slice(1,-1),...b.slice(1,-1)])ellipse(x,y,9,9,ink,white,3);
    const f=wave(t)*3, idx=Math.min(2,Math.floor(f)),u=f-idx, stops=[[277,371],[430,218],[644,218],[819,44]];
    const x=stops[idx][0]*(1-u)+stops[idx+1][0]*u,y=stops[idx][1]*(1-u)+stops[idx+1][1]*u;
    ellipse(x,y,15,15,white,ink,3);txt('JUNCTION',642,193,12,white,'monospace');c.restore();txt('NIGHT LINE   /   CONNECTIONS',48,482,14,aqua,'monospace');
  }else{
    txt('Departures',47,125,76,white,'Georgia');txt('NIGHT LINE    /    PLATFORM 02',49,164,15,aqua,'monospace');
    c.save();d.camera();
    const now=t<.5?'NORTH':'SOUTH',next=t<.5?'SOUTH':'NORTH',phase=t*2%1;
    for(let i=0;i<5;i++){
      const x=49+i*173, p=clamp((phase-.25-i*.04)/.25);
      rect(x,213,159,167,'#31434a');txt(p<.5?now[i]:next[i],x+79,347,126,white,'Georgia','center');
      if(p>0&&p<1){const hi=80*Math.abs(Math.cos(p*Math.PI));rect(x,296-hi,159,hi,'#475759');c.save();c.beginPath();c.rect(x,296-hi,159,hi);c.clip();txt(p<.5?now[i]:next[i],x+79,347,126,white,'Georgia','center');c.restore()}
      rect(x,294,159,4,ink);rect(x+4,295,4,8,'#adb8a5');
    }
    c.restore();txt('DESTINATION',49,422,15,orange,'monospace');
  }
}
// The travelling lift pattern crosses yarn colours continuously, including at the loop seam.
const yarnStops = [[0,[189,89,66]],[4.5,[189,89,66]],[5.5,[242,223,185]],
  [8.5,[242,223,185]],[9.5,[83,122,118]],[11.5,[83,122,118]],
  [12.5,[36,60,69]],[20,[36,60,69]]];
const liftColours = Array.from({length:641},(_,i)=>{
  const distance=i/32;
  const end=yarnStops.findIndex(([stop])=>stop>=distance);
  const [lo,a]=yarnStops[Math.max(0,end-1)], [hi,b]=yarnStops[end];
  const mix=hi===lo?0:(distance-lo)/(hi-lo);
  return 'rgb('+a.map((c,j)=>Math.round(c+(b[j]-c)*mix)).join(',')+')';
});
export function loom(d,k,t){
  const {c,rect,path,txt,ellipse,local}=d,dark='#243c45',white='#f2dfb9',rust='#bd5942',green='#537a76';
  rect(0,0,960,540,'#e4d8bb');rect(29,25,902,490,'#d0bd96');
  const left=285,top=52,w=605,h=439,step=10;
  rect(left-12,top-10,w+24,h+24,'#705c48');rect(left,top,w,h,'#35474a');
  c.save();c.beginPath();c.rect(left,top,w,h);c.clip();d.camera();
  const edge=k===2?35+wave(t)*22:59, pick=wave(t)*40;
  for(let col=0;col<60;col++){
    const x=left+col*step;
    path([[x,top],[x+1,top+h]],null,col%5<3?'#d5b784':'#e3d4b5',3);
  }
  for(let row=0;row<43;row++){
    const y=top+row*10+5;
    const amount=k===0?clamp(pick-row+1):1;
    const width=amount>0?edge:0;
    for(let col=0;col<width;col++){
      const diamond=(Math.abs(col%20-10)+Math.abs((row+(k===1?wave(t)*10:0))%20-10));
      const colr=k===1?liftColours[Math.round(diamond*32)]:diamond<5?rust:diamond<9?white:diamond<12?green:dark;
      const threadWidth=Math.min(1,width-col)*10;
      rect(left+col*10,y,threadWidth,7*amount,colr);
      if((col+row)%2===0)rect(left+col*10+1,y,Math.min(threadWidth,3),6*amount,'rgba(247,233,201,.23)');
    }
    if(k===2&&row%2===0){const x=left+edge*10;path([[x,y],[x+14,y+2],[x+25,y+5+Math.sin(t*tau+row)*3]],null,row%4===0?rust:white,2)}
  }
  if(k===0){
    const x=left+15+(w-30)*(.5+.49*Math.sin(t*tau*3)),y=top+pick*10+8;
    ellipse(x+3,y+5,37,7,'rgba(35,36,29,.32)');
    local(x,y,0,()=>{path([[-36,0],[-22,-8],[20,-8],[36,0],[20,8],[-20,8]],'#ac784a','#553b30',2);ellipse(0,0,14,4,'#f3dfbd')});
  }
  c.restore();
  txt('JACQUARD',54,89,17,dark,'monospace');txt('Warp',49,211,68,dark,'Georgia');txt('& Weft',49,277,58,dark,'Georgia');
  path([[54,309],[239,309]],null,dark);txt(['SHUTTLE','LIFT PLAN','SELVEDGE'][k],54,337,16,dark,'monospace');
  for(const [i,colr] of [dark,green,white,rust].entries())rect(54+i*35,427,29,25,colr);
  txt('WOVEN SAMPLE',54,482,13,dark,'monospace');
}
