const atlasGroups={all:['All studies','全部案例'],paper:['Paper & ink','纸张与印墨'],land:['Landscape','风景与刊物'],light:['Light & optics','暗房与光学']};
let atlasGroup='all', activeStudio=null;
const atlasText=pair=>pair[yardLocale.language==='en'?0:1];
function demoDocument(data,meta,lang){
  const model=data.models[meta.id];
  const config=JSON.stringify({model,meta,image:data.images[model.photo],print:meta.id==='proofroom'?data.images.tidal:null,lang}).replace(/</g,'\\u003c');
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
  return [m.name,m.zh,m.block,...m.material,...m.purpose,...atlasGroups[m.group],family?.tags,'后台管理 dashboard admin workspace'].join(' ');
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
    ${Object.entries(caseDesks).filter(([,d])=>d.studios.includes(id)).map(([key,d])=>'<a class="related-desk-link" href="#desk/'+key+'">'+t(d.name)+' ↗</a>').join('')}<strong>${name}</strong><span>${meta.block}</span></div>
    ${live?'<iframe sandbox="allow-scripts allow-forms" title="'+name+'"></iframe>':'<figure class="container atlas-proof"><img src="'+atlasData.posters[id]+'" alt="'+name+'"><figcaption>'+t(meta.material)+' · '+t(meta.purpose)+'<br>'+t(['The interactive workspace is included in UIyard Pro.','完整交互工作区收录于 UIyard Pro。'])+'</figcaption></figure>'}</section>`;
  const frame=host.querySelector('iframe');
  activeStudio={host,id,frame};
  if(frame)frame.srcdoc=demoDocument(atlasData,meta,yardLocale.language);
}
document.addEventListener('yardlanguagechange',()=>{

  if(location.hash.startsWith('#studio/'))document.title='UIyard · '+atlasTitle();
  if(!activeStudio?.host.isConnected||!activeStudio.host.querySelector('.atlas-detail'))return;
  const {host,id,frame}=activeStudio;
  if(!frame){openStudio(host,id);return}
  const meta=atlasData.catalog.find(m=>m.id===id), name=yardLocale.language==='en'?meta.name:meta.zh;
  host.querySelector('.atlas-detailbar a').textContent='← '+atlasText(['All dashboard studies','全部后台案例']);
  const linked=host.querySelector('.related-desk-link');
  if(linked)linked.textContent=atlasText(caseDesks[linked.hash.split('/')[1]].name)+' ↗';
  host.querySelector('.atlas-detailbar strong').textContent=name;frame.title=name;
  frame.contentWindow.postMessage({type:'uiyard:language',language:yardLocale.language},'*');
});
