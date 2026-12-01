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
function atlasMarkup(){
  const t=atlasText, items=atlasData.catalog;
  const groups=Object.entries(atlasGroups).map(([key,pair])=>{
    const count=key==='all'?items.length:items.filter(m=>m.group===key).length;
    return '<button type="button" data-atlas-group="'+key+'" aria-pressed="'+(atlasGroup===key)+'">'+t(pair)+' <small>'+count+'</small></button>';
  }).join('');
  const cards=items.filter(m=>atlasGroup==='all'||m.group===atlasGroup).map(m=>{
    const name=yardLocale.language==='en'?m.name:m.zh;
    return `<a href="#studio/${m.id}" class="atlas-study"><img width="900" height="550" src="${atlasData.posters[m.id]}" alt="${name} · ${t(m.purpose)}">
      <div class="atlas-byline"><h3>${name}</h3><span class="atlas-palette" aria-hidden="true">${m.colors.map(c=>'<i style="background:'+c+'"></i>').join('')}</span></div>
      <p>${t(m.material)}</p><div class="atlas-meta"><span>${t(m.purpose)}</span><span>${atlasData.models[m.id]?t(['Try demo','操作演示']):t(['View study','查看预览'])} ↗</span></div></a>`;
  }).join('');
  return `<header class="atlas-heading"><div><p>UIyard / ${t(['Web Design','网站设计'])}</p><h2>${t(['Dashboard studies','后台设计图集'])}</h2></div><a href="${atlasData.pro?'#works':'#press'}">${atlasData.pro?t(['Browse website projects','浏览网站作品']):t(['Visit Offset Press','体验《套色》'])} ↗</a></header>
    <div class="atlas-filters" role="group" aria-label="${t(['Filter by style','按风格筛选'])}">${groups}</div><div class="atlas-studies">${cards}</div>`;
}
function atlasSection(){
  return '<section class="studio-atlas container" data-studio-atlas aria-label="'+atlasText(['Dashboard studies','后台设计图集'])+'">'+atlasMarkup()+'</section>';
}
function refreshAtlas(){
  for(const el of document.querySelectorAll('[data-studio-atlas]'))el.innerHTML=atlasMarkup();
}
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-atlas-group]');if(!b)return;
  atlasGroup=b.dataset.atlasGroup;refreshAtlas();
  document.querySelector('[data-atlas-group="'+atlasGroup+'"]')?.focus({preventScroll:true});
});
function openStudio(host,id){
  const meta=atlasData.catalog.find(m=>m.id===id);
  if(!meta){host.innerHTML=atlasSection();return}
  const t=atlasText, live=!!atlasData.models[id], name=yardLocale.language==='en'?meta.name:meta.zh;
  host.innerHTML=`<section class="atlas-detail"><div class="container atlas-detailbar"><a href="#dashboards">← ${t(['All dashboard studies','全部后台案例'])}</a>
    <strong>${name}</strong><span>${meta.block}</span></div>
    ${live?'<iframe sandbox="allow-scripts allow-forms" title="'+name+'"></iframe>':'<figure class="container atlas-proof"><img src="'+atlasData.posters[id]+'" alt="'+name+'"><figcaption>'+t(meta.material)+' · '+t(meta.purpose)+'<br>'+t(['The interactive workspace is included in UIyard Pro.','完整交互工作区收录于 UIyard Pro。'])+'</figcaption></figure>'}</section>`;
  const frame=host.querySelector('iframe');
  activeStudio={host,id,frame};
  if(frame)frame.srcdoc=demoDocument(atlasData,meta,yardLocale.language);
}
document.addEventListener('yardlanguagechange',()=>{
  refreshAtlas();
  if(['dashboards','studio'].includes(location.hash.slice(1).split('/')[0]))document.title='UIyard · '+atlasTitle();
  if(!activeStudio?.host.isConnected||!activeStudio.host.querySelector('.atlas-detail'))return;
  const {host,id,frame}=activeStudio;
  if(!frame){openStudio(host,id);return}
  const meta=atlasData.catalog.find(m=>m.id===id), name=yardLocale.language==='en'?meta.name:meta.zh;
  host.querySelector('.atlas-detailbar a').textContent='← '+atlasText(['All dashboard studies','全部后台案例']);
  host.querySelector('.atlas-detailbar strong').textContent=name;frame.title=name;
  frame.contentWindow.postMessage({type:'uiyard:language',language:yardLocale.language},'*');
});
