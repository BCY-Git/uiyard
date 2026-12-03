import React,{useEffect,useRef,useState} from 'react';

const times=['18:00','18:30','19:00','19:30'];
const dayTimes=['08:00','10:00','13:00','15:00'];
const stockFloor=12,stockTarget=24;

export function Operations({demo}){
  const {meta,model}=demo;
  const {layout,stages,actions,resources,rows}=model;
  const slots=meta.id==='routeplan'?dayTimes:times;
  const [lang,setLang]=useState(demo.lang);
  const [records,setRecords]=useState(()=>rows.map(seed=>({...seed,...demo.saved?.[seed.id]})));
  const [selected,choose]=useState(records.find(r=>r.id===demo.focusRow)?.id??records[0].id),[query,search]=useState(''),[filter,setFilter]=useState(-1);
  const [assignment,setAssignment]=useState(0),[slot,setSlot]=useState(0),[feedback,announce]=useState(null);
  const panel=useRef(null);
  const tr=pair=>pair?.[lang==='en'?0:1]??'';
  const tx=(en,zh)=>tr([en,zh]);
  const localTitle=tx(meta.name,meta.zh);
  const row=records.find(r=>r.id===selected);
  useEffect(()=>{
    function language(event){
      if(event.source===parent&&event.data?.type==='uiyard:language'&&['en','zh-CN'].includes(event.data.language))setLang(event.data.language);
    }
    addEventListener('message',language);
    return ()=>removeEventListener('message',language);
  },[]);
  useEffect(()=>{document.documentElement.lang=lang;document.title=localTitle+' · CY Yard';},[lang,localTitle]);
  useEffect(()=>{
    let preferredResource=row.resource??0,preferredSlot=row.slot??0;
    if(layout==='schedule'&&row.stage===0){
      const free=slots.findIndex((_,i)=>!records.some(r=>r.stage!==0&&r.resource===preferredResource&&r.slot===i));
      if(free>=0)preferredSlot=free;
    }
    if(meta.id==='linepress'&&row.stage===0){
      const free=resources.findIndex((_,i)=>!records.some(r=>r.stage===1&&r.resource===i));
      if(free>=0)preferredResource=free;
    }
    setAssignment(preferredResource);setSlot(preferredSlot);announce(null);
  },[selected]);
  const quantity=r=>r.n+' '+tr(model.unit);
  const visible=records.filter(r=>(filter===-1||r.stage===filter)&&
    [r.id,...r.title,...r.note,...(resources[r.resource]||[])].join(' ').toLowerCase().includes(query.trim().toLowerCase()));
  const firstVisible=visible[0]?.id;
  const selectedVisible=visible.some(r=>r.id===selected);
  useEffect(()=>{if(firstVisible&&!selectedVisible)choose(firstVisible)},[firstVisible,selectedVisible]);
  function select(r){
    choose(r.id);
    if(matchMedia('(max-width:760px)').matches)requestAnimationFrame(()=>{panel.current?.scrollIntoView({block:'start'});panel.current?.focus({preventScroll:true});});
  }
  function save(change){
    const updated={...row,...change};
    const next=records.map(r=>r.id===updated.id?updated:r);setRecords(next);
    parent.postMessage({type:'uiyard:workflow-change',id:meta.id,row:row.id,
      value:{stage:updated.stage,n:updated.n,resource:updated.resource,slot:updated.slot}},'*');
    announce(['Saved','已保存']);
  }
  const hasConflict=layout==='schedule'&&records.some(r=>r.id!==row.id&&r.stage!==0&&r.resource===assignment&&r.slot===slot);
  const pressBusy=meta.id==='linepress'&&records.some(r=>r.id!==row.id&&r.stage===1&&r.resource===assignment);
  function advance(){
    if(layout==='stock')save(row.stage===0?{stage:1}:{stage:2,n:stockTarget});
    if(layout==='ledger')save({stage:row.stage+1});
    if(layout==='loans')save(row.stage===0?{stage:1,resource:assignment}:{stage:0,resource:null});
    if(layout==='board'&&(row.stage===1||!pressBusy))save(row.stage===0?{stage:1,resource:assignment}:{stage:2});
    if(layout==='schedule'&&row.stage===1)save({stage:2});
  }
  function equipmentMark(id){
    const paths=[
      'M16 10q10-9 18 0t-1 18q-9 8-17 0t0-18 M31 28l11 11 M34 26l11 11',
      'M14 10h24v6H14z M26 16v21 M24 17L11 39 M28 17l13 22',
      'M11 19l8-5 8 3 13 13-8 8-14-12z M17 16l9 9 M24 26l5 5',
      'M12 13h7l3 10-3 12H8l1-10z M32 13h7l3 12 1 10H31l-3-12z M21 22h8',
      'M13 10h23v28H13z M20 8h10v5H20z M18 20h13 M18 25h13 M18 30h8'
    ];
    return <svg aria-hidden="true" viewBox="0 0 50 46" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round"><path d={paths[rows.findIndex(r=>r.id===id)]}/></svg>;
  }
  const tag=r=><span className={'op-tag phase-'+r.stage}><i/>{tr(stages[r.stage])}</span>;
  const itemButton=(r,body)=><button type="button" className="op-record" data-record={r.id} aria-pressed={selected===r.id}
    key={r.id} onClick={()=>select(r)}>{body}</button>;
  const fields=layout==='schedule'?row.stage<2:row.stage===0;
  const editable=layout==='loans'||row.stage<2;
  function summary(){
    if(layout==='stock')return [records.filter(r=>r.stage!==2).reduce((sum,r)=>sum+stockTarget-r.n,0),tx('packs to receive','包待补足')];
    if(layout==='loans')return [records.filter(r=>r.stage===0).length,tx('available to borrow','件可出借')];
    if(layout==='ledger')return [records.filter(r=>r.stage===0).reduce((sum,r)=>sum+r.n,0),tr(model.unit)+' · '+tr(stages[0])];
    if(layout==='schedule')return [records.filter(r=>r.stage===0).length,tr(stages[0])];
    return [records.filter(r=>r.stage<2).length,tx('open jobs','项进行中')];
  }
  const [total,totalUnit]=summary();
  return <main className={'operations layout-'+layout+' op-'+meta.id} style={{'--op-wash':meta.colors[0],'--op-accent':meta.colors[1],'--op-ink':meta.colors[2]}}>
    <header className="op-mast"><strong>{meta.name}</strong><span>{tr(model.brand)}</span></header>
    <div className="op-title"><div><h1>{localTitle}</h1><p>{tr(meta.purpose)}</p></div><div className="op-total"><b>{total.toLocaleString()}</b><span>{totalUnit}</span></div></div>
    {meta.id==='linepress'&&<div className="op-machines" aria-label={tx('Press occupancy','机台占用')}>
      {resources.map((name,i)=>{const job=records.find(r=>r.stage===1&&r.resource===i);return <div key={i}><i className={job?'busy':''}/><strong>{tr(name)}</strong><span>{job?job.id:tx('Available','空闲可分配')}</span></div>})}
    </div>}
    <section className="op-controls" aria-label={tx('Record filters','记录筛选')}><div className="op-tabs">
      {[['All','全部'],...stages].map((s,k)=><button key={k} aria-pressed={filter===k-1} onClick={()=>setFilter(k-1)}>{tr(s)} <small>{k===0?records.length:records.filter(r=>r.stage===k-1).length}</small></button>)}
      </div><input type="search" value={query} aria-label={tx('Search records','搜索记录')} placeholder={tx('Search name or ID…','搜索名称或编号…')} onChange={e=>search(e.target.value)}/></section>
    <div className="op-split"><section className="op-work" aria-label={tr(meta.material)}>
      {visible.length===0?<p className="op-empty">{tx('No matching records.','当前筛选下没有记录。')} <button onClick={()=>{search('');setFilter(-1)}}>{tx('Clear filters','清除筛选')}</button></p>:
      layout==='board'?<div className="op-board">{stages.map((s,i)=><section key={i}><h2><i/>{tr(s)} <small>{visible.filter(r=>r.stage===i).length}</small></h2>
        {visible.filter(r=>r.stage===i).map(r=>itemButton(r,<><small>{r.id}</small><b>{tr(r.title)}</b><span>{tr(r.note)}</span><footer>{r.resource==null?quantity(r):tr(resources[r.resource])}</footer></>))}</section>)}</div>:
      layout==='schedule'?<div className="op-schedule"><h2>{tx('Resource schedule','资源时段表')}</h2><div className="op-timetable" style={{'--cols':resources.length}}>
        <span/>{resources.map((r,i)=><strong key={i}>{tr(r)}</strong>)}
        {slots.map((s,i)=><React.Fragment key={s}><time>{s}</time>{resources.map((_,j)=>{
          const r=visible.find(r=>r.stage!==0&&r.slot===i&&r.resource===j);
          return <div className="op-slot" key={j}>{r?itemButton(r,<><b>{tr(r.title)}</b><small>{tr(stages[r.stage])}</small></>):<span aria-hidden="true">—</span>}</div>
        })}</React.Fragment>)}</div>
        {visible.some(r=>r.stage===0)&&<div className="op-unscheduled"><h2>{tr(stages[0])}</h2>{visible.filter(r=>r.stage===0).map(r=>itemButton(r,<><b>{tr(r.title)}</b><span>{quantity(r)}</span></>))}</div>}</div>:
      layout==='loans'?<div className="op-equipment">{visible.map(r=>itemButton(r,<>
        <div className="op-equipment-head">{equipmentMark(r.id)}<small>{r.id}</small></div><b>{tr(r.title)}</b><span>{tr(r.note)}</span>
        <footer>{tag(r)}<strong>{r.resource==null?'—':tr(resources[r.resource])}</strong></footer></>))}</div>:
      <div className={'op-register '+layout}><header><span>{tx('Record','记录')}</span><span>{layout==='stock'?tx('Stock / target','库存 / 目标'):layout==='loans'?tx('Borrower','借用人'):tr(model.unit)}</span><span>{tx('Status','状态')}</span></header>
        {visible.map(r=>itemButton(r,<><span><small>{r.id}</small><b>{tr(r.title)}</b><em>{tr(r.note)}</em></span>
          <span className="op-figure">{layout==='stock'?<><b>{r.n} <small>/ {stockTarget}</small></b><i className="op-meter"><i style={{width:Math.min(100,r.n/stockTarget*100)+'%'}}/></i></>:
            layout==='loans'?(r.resource==null?'—':tr(resources[r.resource])):(meta.id==='reimburse'?'¥ ':'')+r.n}</span>{tag(r)}</>))}</div>}
    </section><section className="op-inspector" hidden={!firstVisible} ref={panel} tabIndex="-1" aria-label={tx('Selected record','所选记录')}>
      <div className="op-detail-top"><small>{row.id}</small>{tag(row)}</div><h2>{tr(row.title)}</h2><p>{tr(row.note)}</p>
      <dl>{layout==='ledger'&&<><dt>{meta.id==='reimburse'?tx('Original order','关联订单'):tx('Attribution','署名人')}</dt><dd>{meta.id==='reimburse'?(row.order||'OP-'+(800+Number(row.id.slice(3)))):['N. Xu','Z. Shen','Y. Meng','J. Lu','X. Wei'][rows.findIndex(r=>r.id===row.id)]}</dd></>}
        {model.unit&&<><dt>{layout==='stock'?tx('On hand','现有库存'):meta.id==='reimburse'?tx('Claim amount','申请金额'):meta.id==='licensing'?tx('Image count','授权幅数'):layout==='board'?tx('Workload','工作量'):tx('Quantity','数量')}</dt><dd>{quantity(row)}</dd></>}
        {layout==='stock'&&<><dt>{tx('Reorder threshold','补货警戒线')}</dt><dd>{stockFloor} {tr(model.unit)}</dd><dt>{tx('Replenishment','本批补货')}</dt><dd>{Math.max(0,stockTarget-row.n)} {tr(model.unit)}</dd></>}
        {row.resource!=null&&<><dt>{tr(model.resource)}</dt><dd>{tr(resources[row.resource])}</dd></>}
        {row.slot!=null&&<><dt>{tx('Time','时段')}</dt><dd>{slots[row.slot]}</dd></>}</dl>
      {fields&&resources.length>0&&<label>{tr(model.resource)}<select value={assignment} onChange={e=>{setAssignment(Number(e.target.value));announce(null)}}>{resources.map((n,i)=><option key={i} value={i}>{tr(n)}</option>)}</select></label>}
      {layout==='schedule'&&fields&&<label>{tx('Time','时段')}<select value={slot} onChange={e=>{setSlot(Number(e.target.value));announce(null)}}>{slots.map((s,i)=><option key={s} value={i}>{s}</option>)}</select></label>}
      {hasConflict&&fields&&<p className="op-warning" role="status">{tx('This person already has a booking in this slot.','该人员在此时段已有安排，请改选。')}</p>}
      {pressBusy&&row.stage===0&&<p className="op-warning" role="status">{tx('This press is running another batch.','该机台正在印制其他批次。')}</p>}
      {layout==='schedule'&&fields&&<button className="op-primary" disabled={hasConflict||(row.stage===1&&assignment===row.resource&&slot===row.slot)} onClick={()=>save({stage:1,resource:assignment,slot})}>{row.stage===1?tx('Reschedule','改期'):tr(actions[0])}</button>}
      {editable&&(layout!=='schedule'||row.stage===1)&&<button className="op-primary" disabled={row.stage===0&&pressBusy} onClick={advance}>{tr(actions[row.stage])}</button>}
      {layout==='ledger'&&row.stage===0&&<button className="op-secondary" onClick={()=>save({stage:3})}>{tr(actions[2])}</button>}
      <span className="op-feedback" role="status">{feedback?tr(feedback):''}</span>
    </section></div>
  </main>;
}
