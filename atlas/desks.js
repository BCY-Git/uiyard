// Original UIyard components. Each project shares a session-scoped model between its card and workspace.
const caseDesks = {
  press: {
    brand:['Offset Press','套色'], name:['Print desk','印务台'], component:['Order queue','订单队列'],
    task:['Place a print order, then take it through packing and dispatch.','在商店下单，再到印务台装袋、发货。'],
    front:['Print shop','版画商店'], studios:['imprint','proofroom'],
    tags:'电商 订单 印刷 商店 发货 版画 套色 fulfilment fulfillment order store shop printing shipping',
    stages:[['Received','待装袋'],['Packed','待发货'],['Dispatched','已发货']],
    actions:[['Pack','装袋'],['Dispatch','发货']],
    seed:[
      {id:'OP-1048',title:['Tidal Index','潮汐帖'],note:['A4 · 2 prints','A4 · 2 张'],step:0},
      {id:'OP-1047',title:['Under the Viaduct','桥下'],note:['A3 · 1 print','A3 · 1 张'],step:1},
      {id:'OP-1046',title:['Lunar Passage','月径'],note:['A4 · 1 print','A4 · 1 张'],step:2}
    ]
  }
};
const deskFilters=new Map();
const deskRows=new Map();
function rowsFor(id){
  if(!deskRows.has(id)){
    const seeds=caseDesks[id].seed;
    let rows=seeds;
    try{
      const saved=JSON.parse(sessionStorage.getItem(deskKey(id)));
      if(Array.isArray(saved)&&saved.length&&saved.every(r=>r&&typeof r.id==='string'&&
        [r.title,r.note].every(p=>Array.isArray(p)&&p.length===2&&p.every(s=>typeof s==='string'))&&
        Number.isInteger(r.step)&&r.step>=0&&r.step<caseDesks[id].stages.length))rows=saved;
    }catch{}
    deskRows.set(id,rows.map(r=>({...r})));
  }
  return deskRows.get(id);
}
function deskKey(id){return 'uiyard.case-desk.v1.'+(atlasData.pro?'pro.':'community.')+id}
function saveRows(id,rows){
  deskRows.set(id,rows);
  try{sessionStorage.setItem(deskKey(id),JSON.stringify(rows))}catch{}
  refreshDesks(id);
}
function safeDesk(value){return String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function deskFront(id){return atlasData.pro?'#work/'+id+'/'+designChoices[id]:'#press'}
function deskAction(id,row,index){
  const d=caseDesks[id], tr=atlasText;
  const label=id==='fieldnotes'?(index>0?tr(['Make lead','设为头篇']):''):tr(d.actions[row.step]||['','']);
  if(!label)return '<span class="desk-done">'+(id==='fieldnotes'?tr(['Lead story','本期头篇']):tr(d.stages[row.step]))+'</span>';
  return '<button type="button" data-desk-action="'+safeDesk(row.id)+'" aria-label="'+safeDesk(label+' · '+tr(row.title))+'">'+label+' <span aria-hidden="true">'+(id==='fieldnotes'?'↑':'→')+'</span></button>';
}
function deskWidget(id,compact=false){
  const d=caseDesks[id], tr=atlasText,rows=rowsFor(id);
  const stage=compact?-1:(deskFilters.get(id)??-1);
  const list=rows.map((r,index)=>({r,index})).filter(({r})=>stage===-1||r.step===stage);
  const filters=!compact&&id!=='fieldnotes'?'<div class="desk-filters">'+[[['All','全部'],-1],...d.stages.map((name,i)=>[name,i])].map(([name,i])=>'<button type="button" data-desk-filter="'+i+'" aria-pressed="'+(i===stage)+'">'+tr(name)+' <small>'+(i===-1?rows.length:rows.filter(r=>r.step===i).length)+'</small></button>').join('')+'</div>':'';
  const entries=(compact?list.slice(0,2):list).map(({r,index})=>'<li><span class="desk-code">'+safeDesk(id==='fieldnotes'?String(index+1).padStart(2,'0'):r.id)+'</span><div class="desk-item"><strong>'+safeDesk(tr(r.title))+'</strong><small>'+safeDesk(tr(r.note))+'</small></div>'+(!compact&&id!=='fieldnotes'?'<span class="desk-stage">'+tr(d.stages[r.step])+'</span>':'')+deskAction(id,r,index)+'</li>').join('');
  return '<div class="desk-widget theme-'+id+'" data-desk-widget="'+id+'" data-compact="'+compact+'"><div class="desk-mast"><b>'+tr(d.component)+'</b><span>'+tr(['Demo','演示'])+' / '+String(rows.length).padStart(2,'0')+'</span></div>'+filters+'<ol>'+entries+'</ol>'+(!entries?'<p class="desk-empty">'+tr(['No records at this stage.','当前状态没有记录。'])+'</p>':'')+'</div>';
}
function refreshDesks(id){
  const focused=document.activeElement, widget=focused?.closest('[data-desk-widget]');
  const rowId=focused?.dataset.deskAction, filter=focused?.dataset.deskFilter;
  for(const el of document.querySelectorAll('[data-desk-widget]')){
    const key=el.dataset.deskWidget;
    if(id&&key!==id)continue;
    const temp=document.createElement('template');temp.innerHTML=deskWidget(key,el.dataset.compact==='true');
    const next=temp.content.firstElementChild;el.replaceWith(next);
    if(el===widget){
      const controls=[...next.querySelectorAll('button')];
      const match=controls.find(b=>rowId!==undefined?b.dataset.deskAction===rowId:b.dataset.deskFilter===filter);
      const target=match||next.querySelector('[data-desk-action]')||next; if(target===next)next.tabIndex=-1;
      target.focus({preventScroll:true});
    }
  }
}
document.addEventListener('click',event=>{
  const button=event.target.closest('[data-desk-action],[data-desk-filter]');
  if(!button)return;
  const id=button.closest('[data-desk-widget]').dataset.deskWidget;
  if(button.hasAttribute('data-desk-filter')){deskFilters.set(id,Number(button.dataset.deskFilter));refreshDesks(id);return}
  const rows=rowsFor(id), row=rows.find(r=>r.id===button.dataset.deskAction);
  if(!row)return;
  if(id==='fieldnotes'){saveRows(id,[row,...rows.filter(r=>r!==row)]);return}
  if(row.step<caseDesks[id].stages.length-1)saveRows(id,rows.map(r=>r===row?{...r,step:r.step+1}:r));
});
function deskCard(id){
  const d=caseDesks[id],tr=atlasText;
  return '<article class="component-tile">'+deskWidget(id,true)+'<div class="component-caption"><small>'+tr(d.brand)+' / '+tr(['Component','组件'])+'</small><h3><a href="#component/'+id+'">'+tr(d.component)+' ↗</a></h3></div></article>';
}
function showDesk(host,id,component){
  const d=caseDesks[id],tr=atlasText;
  const poster=atlasData.posters[d.studios[0]];
  host.innerHTML='<section class="desk-page container theme-'+id+'"><nav class="desk-breadcrumb"><a href="#library">← '+tr(['Design library','网站设计案例库'])+'</a><a href="'+deskFront(id)+'">'+tr(d.front)+' ↗</a></nav>'+
    '<div class="desk-pagehead"><div><p>'+tr(d.brand)+' / '+tr(component?['Component','组件']:['Management','后台管理'])+'</p><h1>'+tr(component?d.component:d.name)+'</h1><p>'+tr(d.task)+'</p></div><div class="desk-swatch" style="background-image:url('+poster+')" aria-hidden="true"></div></div>'+
    '<nav class="desk-switch"><a href="#desk/'+id+'" aria-current="'+(!component?'page':'false')+'">'+tr(d.name)+'</a><a href="#component/'+id+'" aria-current="'+(component?'page':'false')+'">'+tr(d.component)+'</a></nav>'+deskWidget(id)+
    (!component?'<aside class="desk-related"><h2>'+tr(['Related workspaces','配套工作区'])+'</h2>'+d.studios.map(key=>{const m=atlasData.catalog.find(x=>x.id===key);return '<a href="#studio/'+key+'">'+tr([m.name,m.zh])+' · '+tr(m.purpose)+' ↗</a>'}).join('')+'</aside>':'')+'</section>';
  document.title='UIyard · '+tr(component?d.component:d.name);
}
const printNames={tide:['Tidal Index','潮汐帖'],bridge:['Under the Viaduct','桥下'],phase:['Lunar Passage','月径']};
window.addEventListener('message',event=>{
  const data=event.data;
  if(!data||data.type!=='uiyard:case')return;
  const frame=[...document.querySelectorAll('iframe[data-site-case]')].find(f=>event.source===f.contentWindow);
  if(!frame)return;
  const id=frame.dataset.siteCase;
  if(id==='press'&&data.action==='order'&&/^OP-[A-Z0-9-]{5,40}$/.test(data.code)&&Object.hasOwn(printNames,data.print)&&Number.isSafeInteger(data.total)&&data.total>0&&Number.isSafeInteger(data.qty)&&data.qty>0){
    const rows=rowsFor(id);if(rows.some(r=>r.id===data.code))return;
    const title=printNames[data.print].map((s,i)=>s+(data.lines>1?(i?' 等':' +'):''));
    saveRows(id,[{id:data.code,title,note:[data.qty+' prints · ¥'+data.total,data.qty+' 张 · ¥'+data.total],step:0},...rows]);
  }else if(caseDesks[id]?.receive)caseDesks[id].receive(data,frame);
});
