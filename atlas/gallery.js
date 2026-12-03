const atlasGroups={all:['All studies','全部案例'],paper:['Paper & ink','纸张与印墨'],land:['Landscape','风景与刊物'],light:['Light & optics','暗房与光学'],supply:['Supply & production','物料与生产'],service:['Service desks','服务与工单'],planning:['Planning & rights','排期与授权']};
let atlasGroup='all', activeStudio=null;
const atlasText=pair=>pair[yardLocale.language==='en'?0:1];
function demoDocument(data,meta,lang){
  const model=workflowModel(data,meta.id);
  const saved=model.layout?restoreWorkflow(meta.id):undefined;
  const focusRow=meta.id==='reimburse'?requestedClaim:null;requestedClaim=null;
  const config=JSON.stringify({model,meta,saved,focusRow,image:data.images[model.photo],print:meta.id==='proofroom'?data.images.tidal:null,lang}).replace(/</g,'\\u003c');
  return '<!doctype html><html lang="'+lang+'"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+meta.name+'</title><style>'+data.css+'</style><body><div id="app"></div><script>window.atlasDemo='+config+';<\/script><script>'+data.runtime.replace(/<\/script/gi,'<\\/script')+'<\/script><!-- shadcn/ui\n'+data.license+' --></body></html>';
}
function atlasTitle(){
  const [route,id]=location.hash.slice(1).split('/');
  const meta=route==='studio'&&atlasData.catalog.find(m=>m.id===id);
  return meta?(yardLocale.language==='en'?meta.name:meta.zh):atlasText(['Dashboard studies','后台设计图集']);
}
function studioTile(m){
  const t=atlasText;
  const name=yardLocale.language==='en'?m.name:m.zh;
  return `<a href="#studio/${m.id}" class="atlas-study"><img width="900" height="550" src="${atlasData.posters[m.id]}" alt="${name} · ${t(m.purpose)}">
      <div class="atlas-byline"><h3>${name}</h3><span class="atlas-palette" aria-hidden="true">${m.colors.map(c=>'<i style="background:'+c+'"></i>').join('')}</span></div>
      <p>${t(m.material)}</p><div class="atlas-meta"><span>${t(m.purpose)}</span><span>${atlasData.models[m.id]?t(['Try demo','操作演示']):t(['View study','查看预览'])} ↗</span></div></a>`;
}
function studioText(m){
  const family=Object.values(caseDesks).find(d=>d.studios.includes(m.id));
  const model=atlasData.models[m.id];
  return [m.name,m.zh,m.block,...(model?.layout?[...model.brand,...model.stages.flat(),...model.actions.flat(),...(model.resource||[])]:[]),...m.material,...m.purpose,...atlasGroups[m.group],family?.tags,'后台管理 dashboard admin workspace'].join(' ');
}
function projectWorkflows(id){
  return atlasData.catalog.filter(m=>m.family===id).map(m=>'<a data-workflow-link="'+m.id+'" href="#studio/'+m.id+'">'+atlasText([m.name,m.zh])+' ↗</a>').join('');
}
function groupControls(){
  return Object.entries(atlasGroups).map(([key,names])=>'<button type="button" data-atlas-group="'+key+'" aria-pressed="'+(atlasGroup===key)+'">'+atlasText(names)+'</button>').join('');
}
function deskSearch(id){const d=caseDesks[id];return [...d.name,...d.component,...d.brand,...d.task,d.tags].join(' ')}
function openStudio(host,id){
  const meta=atlasData.catalog.find(m=>m.id===id);
  if(!meta){location.replace('#dashboards');return}
  const t=atlasText, live=!!atlasData.models[id], name=yardLocale.language==='en'?meta.name:meta.zh;
  host.innerHTML=`<section class="atlas-detail"><div class="container atlas-detailbar"><a href="#dashboards">← ${t(['All dashboard studies','全部后台案例'])}</a>
    ${Object.entries(caseDesks).filter(([,d])=>d.studios.includes(id)).map(([key,d])=>'<a class="related-desk-link" href="#desk/'+key+'">'+t(d.name)+' ↗</a>').join('')}${meta.family&&caseDesks[meta.family]?'<a class="workflow-front" href="'+deskFront(meta.family)+'">'+t(caseDesks[meta.family].front)+' ↗</a>':''}<strong>${name}</strong><span>${meta.block}</span></div>
    ${live?'<iframe sandbox="allow-scripts allow-forms" title="'+name+'"></iframe>':'<figure class="container atlas-proof"><img src="'+atlasData.posters[id]+'" alt="'+name+'"><figcaption>'+t(meta.material)+' · '+t(meta.purpose)+'<br>'+t(['The interactive workspace is included in CY Yard Pro.','完整交互工作区收录于 CY Yard Pro。'])+'</figcaption></figure>'}</section>`;
  const frame=host.querySelector('iframe');
  activeStudio={host,id,frame};
  if(frame)frame.srcdoc=demoDocument(atlasData,meta,yardLocale.language);
}
document.addEventListener('yardlanguagechange',()=>{

  if(location.hash.startsWith('#studio/'))document.title='CY Yard · '+atlasTitle();
  if(!activeStudio?.host.isConnected||!activeStudio.host.querySelector('.atlas-detail'))return;
  const {host,id,frame}=activeStudio;
  if(!frame){openStudio(host,id);return}
  const meta=atlasData.catalog.find(m=>m.id===id), name=yardLocale.language==='en'?meta.name:meta.zh;
  host.querySelector('.atlas-detailbar a').textContent='← '+atlasText(['All dashboard studies','全部后台案例']);
  const front=host.querySelector('.workflow-front');
  if(front)front.textContent=atlasText(caseDesks[meta.family].front)+' ↗';
  const linked=host.querySelector('.related-desk-link');
  if(linked)linked.textContent=atlasText(caseDesks[linked.hash.split('/')[1]].name)+' ↗';
  host.querySelector('.atlas-detailbar strong').textContent=name;frame.title=name;
  frame.contentWindow.postMessage({type:'uiyard:language',language:yardLocale.language},'*');
});

const workflowSessions=new Map();
let requestedClaim=null;
function workflowModel(data,id){
  const model=data.models[id];
  if(id!=='reimburse')return model;
  const submitted=rowsFor('press').filter(r=>r.aftercare===true&&r.step===2&&Array.isArray(r.items))
    .map(r=>({id:'RF-'+r.id,order:r.id,title:r.title,note:['Return requested after dispatch','发货后申请售后'],
      n:r.items.reduce((sum,i)=>sum+i.unit*i.qty,0),stage:0,resource:null,slot:null}));
  return {...model,rows:[...submitted,...model.rows]};
}
function workflowStorageKey(id){return 'uiyard.workflow.v1.'+(atlasData.pro?'pro.':'community.')+id}
function validWorkflowRow(model,seed,value){
  if(!value || !Number.isInteger(value.stage)||value.stage<0||value.stage>=model.stages.length)return false;
  if(value.n!==seed.n&&!(model.layout==='stock'&&value.stage===2&&value.n===24))return false;
  const validIndex=(v,length)=>v===null||(Number.isInteger(v)&&v>=0&&v<length);
  return validIndex(value.resource,model.resources.length)&&validIndex(value.slot,model.layout==='schedule'?4:0);
}
function restoreWorkflow(id){
  const model=workflowModel(atlasData,id),key=workflowStorageKey(id);
  if(workflowSessions.has(key))return workflowSessions.get(key);
  let raw;try{raw=JSON.parse(sessionStorage.getItem(key))}catch{}
  const saved={};
  for(const seed of model.rows){const v=raw?.[seed.id];if(validWorkflowRow(model,seed,v))saved[seed.id]={n:v.n,stage:v.stage,resource:v.resource,slot:v.slot};}
  workflowSessions.set(key,saved);return saved;
}
window.addEventListener('message',event=>{
  const msg=event.data,studio=activeStudio;
  if(msg?.type!=='uiyard:workflow-change'||!studio?.frame?.isConnected||event.source!==studio.frame.contentWindow||msg.id!==studio.id)return;
  const model=workflowModel(atlasData,studio.id),seed=model?.layout&&model.rows.find(r=>r.id===msg.row);
  if(!seed||!validWorkflowRow(model,seed,msg.value))return;
  const {stage,n,resource,slot}=msg.value,saved=restoreWorkflow(studio.id);
  saved[seed.id]={stage,n,resource,slot};
  try{sessionStorage.setItem(workflowStorageKey(studio.id),JSON.stringify(saved))}catch{}
});
