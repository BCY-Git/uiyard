let communityQuery='';
function publicProject(){
  const tr=atlasText,d=caseDesks.press;
  return '<article class="community-project"><a class="work-cover" href="#press"><img src="'+workAssets.pressCover+'" width="1000" height="640" alt="'+tr(d.front)+'"></a>'+deskWidget('press',true)+'<h3>'+tr(d.brand)+'</h3><p>'+tr(d.task)+'</p><div class="case-entry-links"><a href="#press">'+tr(d.front)+' ↗</a><a href="#desk/press">'+tr(d.name)+' ↗</a></div></article>';
}
function publicItems(){
  const studios=atlasData.catalog.map(m=>({kind:'admin',group:m.group,text:studioText(m),render:()=>studioTile(m)}));
  return [
    {kind:'works',group:'paper',text:deskSearch('press')+' management admin 后台',render:publicProject},
    ...studios,
    {kind:'components',text:deskSearch('press')+' component 组件',render:()=>deskCard('press')}
  ];
}
const publicRoutes=Object.freeze({all:'library',works:'works',admin:'dashboards',components:'components'});
function publicSection(){return Object.keys(publicRoutes).find(k=>publicRoutes[k]===location.hash.slice(1))||'all'}
function publicFilter(items,section){return items.filter(i=>section==='all'||i.kind===section||(section==='admin'&&i.kind==='works'))}
function paintPublicResults(){
  const grid=document.getElementById('public-results');if(!grid)return;
  const section=publicSection(),words=communityQuery.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const items=publicFilter(publicItems(),section).filter(i=>(section!=='admin'||atlasGroup==='all'||i.group===atlasGroup)&&words.every(w=>i.text.toLowerCase().includes(w)));
  grid.innerHTML=items.map(i=>i.render()).join('');
  const empty=document.getElementById('public-empty');empty.hidden=!!items.length;
}
function publicLibrary(){
  const root=document.getElementById('public-library'), tr=atlasText,section=publicSection(),items=publicItems();
  const labels={all:['All','全部'],works:['Projects','完整作品'],admin:['Management','后台管理'],components:['Components','组件']};
  root.innerHTML='<h2>'+tr(['Web design library','网站设计案例库'])+'</h2><div class="community-controls">'+Object.entries(labels).map(([key,n])=>'<button type="button" data-public-section="'+key+'" aria-pressed="'+(section===key)+'">'+tr(n)+' <small>'+publicFilter(items,key).length+'</small></button>').join('')+'<input type="search" aria-label="'+tr(['Search cases','搜索案例'])+'" placeholder="'+tr(['Search orders, print, components…','搜索订单、印刷、组件…'])+'"></div>'+
    (section==='admin'?'<div class="atlas-filters">'+groupControls()+'</div>':'')+'<div class="atlas-studies" id="public-results"></div><p id="public-empty" hidden>'+tr(['No matching cases.','没有找到符合条件的案例。'])+' <button type="button" data-clear-query>'+tr(['Clear filters','清除筛选'])+'</button></p>';
  const input=root.querySelector('input');input.value=communityQuery;input.oninput=()=>{communityQuery=input.value;paintPublicResults()};
  root.onclick=e=>{
    const sectionButton=e.target.closest('[data-public-section]'),group=e.target.closest('[data-atlas-group]');
    if(sectionButton){communityQuery='';atlasGroup='all';const hash='#'+publicRoutes[sectionButton.dataset.publicSection];if(hash===location.hash)publicLibrary();else location.hash=hash}
    if(group){atlasGroup=group.dataset.atlasGroup;publicLibrary();root.querySelector('[data-atlas-group][aria-pressed=true]').focus()}
    if(e.target.closest('[data-clear-query]')){communityQuery='';atlasGroup='all';publicLibrary();root.querySelector('input').focus()}
  };
  paintPublicResults();
}
