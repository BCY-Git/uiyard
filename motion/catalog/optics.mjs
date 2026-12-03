import {tau,wave,random,imprint} from './drawing.mjs';

export function umbra(d,k,t){
  const {c,rect,ellipse,path,txt,arc,ticks,gradient}=d;
  const cream='#f5e1b8', brass='#e8ac70', x=624,y=269,r=131;
  rect(0,0,960,540,gradient(0,0,870,530,['#0e142b','#202b46','#121a32']));
  for(let i=0;i<146;i++)ellipse((960+960*random(i)+Math.sin(t*tau)*(i%3+1)*1.6)%960,540*random(i+169),i%8===0?1.4:.65,i%8===0?1.4:.65,i%5===0?brass:'#b8c8cf');
  imprint(d,'OBSERVATORY   /   LUNAR STUDIES','SELENOGRAPHIC PLATE   ·   UMBRA',brass);
  txt('Umbra',38,278,94,cream,'Georgia');txt(['O C C U L T A T I O N','T E R M I N A T O R','O R B I T S'][k],44,311,13,brass);
  path([[44,345],[245,345]],null,'#7b7e85');txt(['01   Contact sheet','02   Mare surfaces','03   Resonant paths'][k],44,371,16,cream,'monospace');
  d.camera();
  ellipse(x,y,191,191,null,'#64707d',.8);ticks(x,y,193,72,'#87919b',3);
  const halo=c.createRadialGradient(x,y,r*.85,x,y,r*1.4);
  halo.addColorStop(0,'rgba(237,181,114,.20)');halo.addColorStop(1,'rgba(237,181,114,0)');
  ellipse(x,y,r*1.4,r*1.4,halo);
  if(k===2){
    for(let j=0;j<3;j++) {
      const rx=72+j*43,ry=48+j*29,angle=-.35+j*.37;
      ellipse(x,y,rx,ry,null,j===1?brass:'#8a9aa7',1.2,angle);
      const a=t*tau*(j+1)+j,px=rx*Math.cos(a),py=ry*Math.sin(a);
      const sx=x+px*Math.cos(angle)-py*Math.sin(angle),sy=y+px*Math.sin(angle)+py*Math.cos(angle);
      const radius=(9-j*1.3)*(1+.22*Math.sin(a));
      ellipse(sx+1.5,sy+3,radius+1,radius,'#192136');
      ellipse(sx,sy,radius,radius,gradient(sx-radius,sy-radius,sx+radius,sy+radius,[cream,brass,'#836857']));
    }
    ellipse(x,y,22,22,brass);ellipse(x-6,y-6,8,8,'#f8ce8b');return;
  }
  c.save();c.beginPath();c.arc(x,y,r,0,tau);c.clip();
  ellipse(x,y,r,r,gradient(x-r,y-r,x+r,y+r,k===0?['#ffe7ab','#e19d57','#995337']:['#f7e6ca','#c5b69f','#978f89']));
  for(let i=0;i<110;i++){
    const a=random(i+939)*tau,rr=Math.sqrt(random(i+777))*r,cr=2+random(i+99)**3*14;
    const cx=x+Math.cos(a)*rr,cy=y+Math.sin(a)*rr;
    ellipse(cx,cy,cr,cr*.72,'rgba(83,65,65,.16)');
    arc(cx,cy,cr*.73,.1,2.5,'rgba(255,239,198,.30)',1.4);
  }
  if(k===0){
    const cx=x-270+wave(t)*280, cy=y-11;
    const edge=c.createRadialGradient(cx,cy,119,cx,cy,137);
    edge.addColorStop(0,'#192135');edge.addColorStop(.62,'rgba(30,35,53,.97)');edge.addColorStop(1,'rgba(55,46,56,0)');
    ellipse(cx,cy,137,137,edge);
  }
  else {
    // A half-disc and a curved terminator sweep the shaded face without sliding its craters.
    c.beginPath();c.moveTo(x,y-r);c.bezierCurveTo(x+(wave(t)*2-1)*170,y-r*.72,x+(wave(t)*2-1)*170,y+r*.72,x,y+r);
    c.arc(x,y,r,Math.PI/2,-Math.PI/2,true);c.closePath();c.fillStyle='rgba(17,28,50,.84)';c.fill();
  }
  c.restore();ellipse(x,y,r,r,null,'#d6bf9d',1);
}
function landscape(d,x,y,w,h,offset=0){
  const {c,rect,path,ellipse}=d;
  c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
  rect(x,y,w,h,'#e6c597');ellipse(x+w*.72+offset,y+h*.22,19,19,'#cd6842');
  for(let j=0;j<3;j++){
    const pts=[[x,y+h]];
    for(let i=0;i<=90;i++){
      const u=i/90;
      pts.push([x+u*w,y+h*(.37+j*.19+Math.sin(u*13+j+offset*.01*(j+1))*.095+Math.sin(u*28+j)*.036)]);
    }
    pts.push([x+w,y+h]);path(pts,['#aca489','#75897b','#445d53'][j]);
  }c.restore();
}
export function aperture(d,k,t){
  const {c,rect,ellipse,path,txt,ticks,local,gradient}=d;
  const ivory='#e8e2c9',black='#1a2525',x=501,y=270;
  rect(0,0,960,540,'#cfcebc');
  for(let j=0;j<540;j+=6)rect(0,j,960,1,'rgba(54,64,53,.065)');
  rect(20,23,920,494,ivory);rect(31,34,898,472,'#455451');
  for(const sx of [48,911])for(const sy of [52,487]){ellipse(sx,sy,6,6,'#a9b0a3');path([[sx-3,sy+2],[sx+3,sy-2]],null,black,1.5)}
  txt('OCTANT',70,130,29,ivory,'Georgia');txt('OPTICAL WORKS',72,152,12,ivory,'monospace');
  txt('Nº 8',70,425,51,ivory,'Georgia');txt(['IRIS DIAPHRAGM','SPLIT FOCUS','ZOOM FINDER'][k],72,453,13,ivory,'monospace');
  ellipse(x+5,y+8,211,211,'#34403d');ellipse(x,y,212,212,gradient(312,40,666,490,['#faf1d6','#6e7971','#eee4c5']));
  ellipse(x,y,203,203,black);ticks(x,y,186,104,'#c0c0a9',5);ellipse(x,y,177,177,'#46514b','#818e7c',2);ellipse(x,y,162,162,'#111d1e');
  c.save();c.beginPath();c.arc(x,y,153,0,tau);c.clip();
  d.camera();
  const zoom=k===2?1+wave(t)*.9:1;
  const field=()=>landscape(d,x-163*zoom,y-160*zoom,326*zoom,320*zoom,Math.sin(t*tau)*5);
  field();
  if(k===1){c.save();c.beginPath();c.rect(x-154,y-155,308,155);c.clip();c.translate((1-wave(t))*48,0);field();c.restore();path([[x-145,y],[x+145,y]],null,'#f4e5bc',1)}
  if(k===0){
    const hole=33+wave(t)*77;
    for(let i=0;i<8;i++)local(x,y,i*tau/8,()=>{
      const tip=[hole,0],next=[hole*Math.cos(tau/8),hole*Math.sin(tau/8)];
      path([tip,next,[147,158],[209,50],[192,-75]],i%2?'#4c5b57':'#52625b','#24352f',1.6);
    });
  }else{
    path([[x-20,y],[x-7,y]],null,ivory,2);path([[x+7,y],[x+20,y]],null,ivory,2);
    path([[x,y-20],[x,y-7]],null,ivory,2);path([[x,y+7],[x,y+20]],null,ivory,2);
  }
  const glass=c.createLinearGradient(360,128,648,408);
  glass.addColorStop(0,'rgba(207,234,218,.18)');glass.addColorStop(.38,'rgba(221,236,216,0)');glass.addColorStop(.84,'rgba(255,245,212,.07)');glass.addColorStop(1,'rgba(25,47,48,.16)');
  rect(x-155,y-155,310,310,glass);
  c.restore();
  const dial=2.5+wave(t)*1.1;
  local(x,y,dial,()=>path([[180,0],[197,0]],null,'#f48d4f',5));
  txt('f /',784,223,23,ivory,'Georgia');txt(k===0?(11-wave(t)*8.2).toFixed(1):k===1?'5.6':'4.0',777,268,42,ivory,'Georgia');
  path([[778,284],[860,284]],null,'#b3bdac');txt(k===2?Math.round(35+wave(t)*35)+' mm':'50 mm',779,315,17,ivory,'monospace');
}
export function prism(d,k,t){
  const {c,rect,path,ellipse,txt,gradient}=d, palette=['#ff7864','#ffab69','#fbd77d','#81d7ad','#73b9f1','#aa9bef'];
  rect(0,0,960,540,gradient(0,0,960,540,['#17192c','#202539','#101522']));
  for(let x=40;x<940;x+=30)for(let y=44;y<510;y+=30)rect(x,y,1.2,1.2,'#56586b');
  txt('Spectral',39,99,62,'#ece4cf','Georgia');txt('OPTICAL BENCH     /     THREE STUDIES',43,132,13,'#c7bdbe','monospace');
  imprint(d,'LABORATORY   ·   P–03',['I    /    DISPERSION','II    /    DEFLECTION','III    /    RECOMBINATION'][k],'#a8a7b6');
  c.save();d.camera();
  const angle=k===1?(wave(t)-.5)*.48:0;
  const cx=k===2?465:435,cy=303;
  function prismPoints(x,y,r,rotation){
    return Array.from({length:3},(_,i)=>[x+Math.cos(-Math.PI/2+i*tau/3+rotation)*r,y+Math.sin(-Math.PI/2+i*tau/3+rotation)*r]);
  }
  const spread=k===0?.32+.68*wave(t):1;
  const endY=k===1?65*Math.sin(t*tau):0;
  const scatter=(i,x)=>300+endY*(x-cx)/490+(i-2.5)*41*spread*(x-cx)/450;
  const stop=k===2?685:960;
  const rear=prismPoints(cx+12,cy-8,115,angle);
  path(rear,'rgba(126,167,198,.10)','#61718a',1);
  for(let i=0;i<6;i++){
    const pts=[[cx,300],[stop,scatter(i,stop)]];
    c.save();c.globalAlpha=.24;path(pts,null,palette[i],12);c.restore();path(pts,null,palette[i],3.4);
    if(k===2)path([[stop,scatter(i,stop)],[730+wave(t)*85,301]],null,palette[i],2.8);
  }
  path([[0,320],[cx-69,320],[cx,300]],null,'#f7ebcf',4);
  const tri=prismPoints(cx,cy,115,angle);
  path(tri,gradient(cx-110,cy-80,cx+85,cy+90,['rgba(208,242,247,.05)','rgba(180,212,234,.37)','rgba(135,128,206,.08)']),'#d2dee8',2);
  for(let i=0;i<3;i++)path([tri[i],rear[i]],null,'rgba(198,222,238,.62)',1.3);
  path([tri[0],[cx+7,cy+27],tri[2]],null,'#8a9ba9',1);
  for(let i=0;i<6;i++){
    const u=(t*2+i*.08)%1, px=cx+(stop-cx)*u;
    c.save();c.globalAlpha=.72*Math.sin(Math.PI*u)**2;ellipse(px,scatter(i,px),4,1.9,palette[i]);c.restore();
  }
  if(k===2){path(prismPoints(696,302,65,Math.PI), 'rgba(194,213,233,.16)','#c9d6dc',1.5);path([[730+wave(t)*85,301],[960,301]],null,'#fff0dd',4)}
  c.restore();
  for(let i=0;i<36;i++)rect(45+i*12,451,i%5===0?1.6:1,i%5===0?12:5,'#a09ba4');
  txt('λ   400 – 700 nm',44,488,16,'#d3c9bd','monospace');ellipse(cx,300,4,4,'#fff0d9');
}
