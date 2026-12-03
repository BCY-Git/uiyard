import {tau,wave,random,clamp,imprint} from './drawing.mjs';

function leaf(d,x,y,length,angle,fill,vein,width=.23){
  d.local(x,y,angle,()=>{
    const {c,path}=d;
    c.beginPath();c.moveTo(0,0);
    c.bezierCurveTo(length*.30,-length*width,length*.81,-length*width,length,0);
    c.bezierCurveTo(length*.66,length*width,length*.30,length*width,0,0);
    c.fillStyle=fill;c.fill();
    path([[0,0],[length*.9,0]],null,vein,1.3);
    for(let j=1;j<=5;j++){
      const u=j/7,h=Math.sin(Math.PI*u)*length*width*.59;
      path([[u*length,0],[(u+.10)*length,-h]],null,vein,.8);
      path([[u*length,0],[(u+.09)*length,h]],null,vein,.8);
    }
  });
}
export function tea(d,k,t){
  const {c,rect,ellipse,txt,path,gradient}=d,bone='#efe5d0',ink='#374b38';
  rect(0,0,960,540,gradient(0,0,810,540,['#c9d3ad','#a8b998','#98aa89']));
  // A linen napkin crosses the tabletop beneath the glazed cup.
  path([[0,0],[352,0],[178,540],[0,540]],'#e3d7b8');
  for(let i=0;i<280;i+=9)path([[i,0],[i-172,540]],null,'rgba(109,111,76,.19)',1);
  txt('Thé',38,143,86,ink,'Georgia');txt('de trois',40,196,49,ink,'Georgia');txt('heures',40,243,49,ink,'Georgia');
  txt('INFUSION  /  03',44,280,15,ink,'monospace');
  txt(['FIRST POUR','LEAF UNFURL','SURFACE STUDY'][k],43,485,14,ink,'monospace');
  leaf(d,204,392,100,-.7,'#667954','#b5bd87');leaf(d,239,366,69,-1.65,'#536b4d','#a9ba87');
  d.camera();
  const x=609,y=268;
  c.save();c.shadowColor='rgba(50,64,42,.26)';c.shadowOffsetY=11;c.shadowBlur=18;
  ellipse(x+7,y+10,190,179,'#a7af8e');c.restore();
  ellipse(x,y,190,183,bone,'#9da68a',2);ellipse(x,y,176,169,null,'#b6bba4',2);
  ellipse(x+141,y-87,47,25,bone,'#989f85',2,-.57);ellipse(x+147,y-91,26,12,'#a1b193',null,1,-.57);
  ellipse(x,y,153,153,'#f7edd7','#959f83',2);ellipse(x,y,141,141,gradient(x-140,y-125,x+130,y+130,['#9b9e77','#f2e3bf','#c5c6a5']));
  const fill=k===0?69+wave(t)*63:131;
  ellipse(x,y,fill,fill,gradient(x-100,y-120,x+100,y+114,['#79552e','#ae7c40','#d9ab5d']));
  ellipse(x,y,fill-4,fill-4,null,'rgba(250,221,152,.48)',1.4);
  if(k===0){
    const a=.6+.35*Math.cos(t*tau);c.save();c.globalAlpha=a;
    path([[818,0],[846,0],[659,221],[651,226]],gradient(650,220,824,0,['#e6bb75','#f1deb0','#a99a72']));
    for(let i=0;i<3;i++)ellipse(650,227,9+((t*3+i/3)%1)*24,4+((t*3+i/3)%1)*12,null,'#ecd099',1);c.restore();
  }
  // Narrow reflections sit on the liquid above the submerged shapes.
  d.arc(x,y,fill-7,3.58+.08*Math.sin(t*tau),4.82+.08*Math.sin(t*tau),'rgba(252,230,176,.59)',2);
  if(k===1){
    for(let i=0;i<5;i++){
      const a=i*tau/5+.36+.25*wave(t);
      const bx=x+Math.cos(a)*21,by=y+Math.sin(a)*21;
      leaf(d,bx+3,by+4,30+wave(t)*59,a,'rgba(73,58,32,.28)','rgba(95,76,37,.18)',.24);
      leaf(d,bx,by,30+wave(t)*59,a,'#56683c','#9ca56a',.24);
    }
  }
  if(k===2){
    const drop=wave(t);
    c.save();c.beginPath();c.arc(x,y,130,0,tau);c.clip();
    for(let j=0;j<4;j++){
      const f=(t+j/4)%1;c.globalAlpha=1-f;ellipse(x+18,y-19,3+f*149,3+f*149,null,'#f9daa0',2.4);
    }
    c.restore();ellipse(x+18,y-25-drop*46,5,7,'#edd196');
  }
}
export function citrus(d,k,t){
  const {c,rect,path,txt,ellipse,local,arc,gradient}=d,bg='#f5e6c6',ink='#384d34',red='#b63723';
  rect(0,0,960,540,bg);path([[0,0],[300,0],[246,540],[0,540]],'#e7d6ad');
  txt('Citrus',40,169,75,ink,'Georgia');txt('sinensis',42,222,44,ink,'Georgia');
  path([[43,247],[256,247]],null,ink);txt('BLOOD ORANGE',44,274,15,red,'monospace');
  txt(['TRANSVERSE CUT','CONTINUOUS PEEL','FRESH PRESS'][k],44,487,14,ink,'monospace');
  d.camera();
  function slice(x,y,r,rotation){
    local(x,y,rotation,()=>{
      ellipse(3,5,r,r,'#b75b32');
      ellipse(0,0,r,r,'#e77636','#b65129',2);ellipse(0,0,r*.92,r*.92,'#f6d595');
      for(let i=0;i<11;i++){
        const a=i*tau/11+.021,b=(i+1)*tau/11-.021;
        c.beginPath();c.moveTo(Math.cos((a+b)/2)*8,Math.sin((a+b)/2)*8);c.arc(0,0,r*.85,a,b);c.closePath();
        c.fillStyle=['#cb492b','#a62e25','#d95b31','#bb392a'][i%4];c.fill();
        for(let j=0;j<17;j++){
          const angle=a+.04+random(i*84+j)*(b-a-.08),rad=r*(.17+random(j*17+i)*.60);
          path([[Math.cos(angle)*rad,Math.sin(angle)*rad],[Math.cos(angle)*(rad+4),Math.sin(angle)*(rad+4)]],null,'rgba(255,199,118,.53)',1.6);
        }
      }
    });
  }
  function orange(x,y,r){
    ellipse(x,y,r,r*.97,gradient(x-r,y-r,x+r,y+r,['#f29b42','#dc6d32','#aa4123']));
    for(let i=0;i<370;i++){
      const a=random(i)*tau,rr=r*Math.sqrt(random(i+446))*.95;
      ellipse(x+rr*Math.cos(a),y+rr*Math.sin(a)*.96,1.5,1.05,i%3?'rgba(115,65,28,.24)':'rgba(255,209,120,.64)');
    }
    leaf(d,x-3,y-r*.87,r*.68,-.58,'#4d693c','#abba72');
  }
  if(k===0){
    const gap=wave(t);ellipse(599,417,186,21,'rgba(121,102,66,.16)');
    orange(587-gap*68,272,120);slice(601+gap*89,295,104,-.25+gap*.36);
  }else if(k===1){
    const f=wave(t);ellipse(615,450,58+19*f,7+2*f,'rgba(107,84,43,.14)');
    orange(606,223,104);
    const points=Array.from({length:110},(_,i)=>{
      const u=i/109;return [604+Math.sin(u*tau*2.2)*((1-u*.7)*95),232+u*(31+f*204)];
    });
    path(points,null,'#b85328',21);path(points.map(([x,y])=>[x,y-3]),null,'#ef9c48',13);
    path(points.map(([x,y])=>[x,y-8]),null,'#f6cc83',2);
  }else{
    const f=wave(t);path([[470,244],[700,244],[679,452],[493,452]],'rgba(250,245,223,.68)','#849480',3);
    const y=416-f*115,half=92+(416-y)*.10;
    path([[585-half,y],[585+half,y],[673,442],[499,442]],gradient(0,y,0,450,['#eb8546','#ba442e']));
    ellipse(585,y,half,7,'#eea15e');path([[496,264],[509,411]],null,'#fffae9',3);
    const dx=584+Math.sin(t*tau)*12;slice(dx,158,67,-.45+f*.33);
    for(let j=0;j<4;j++){const u=(t*2+j/4)%1;ellipse(dx-8+u*4,225+(y-225)*u*u,2+u*2,4+u*2,'#df7239')}
  }
}
