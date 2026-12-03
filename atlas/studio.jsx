// Page composition adapted from shadcn/ui dashboard-01 and sidebar-07, MIT.
import React, {useEffect, useRef, useState} from 'react';
import {Operations} from './operations';
import {createRoot} from 'react-dom/client';
import {SidebarInset, SidebarHeader, SidebarFooter, SidebarContent, SidebarGroup, SidebarMenu, SidebarMenuItem, SidebarMenuSub, SidebarMenuSubItem, Card, CardDescription, CardTitle, Table, TableBody, TableCell, TableHead, TableHeader, TableRow} from './primitives';

const demo=window.atlasDemo;
const states=['draft','review','ready'];
const stateNames={draft:['Draft','草稿'],review:['In review','待审核'],ready:['Ready','就绪']};
function Icon({name}) {
  const paths={menu:'M3 4h18v16H3z M9 4v16', grid:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z', list:'M4 6h16 M4 12h16 M4 18h16', flag:'M5 21V4h13l-3 4 3 4H5', folder:'M3 6h6l2 2h10v11H3z', trend:'m3 17 5-6 4 3 8-9', back:'m14 5-7 7 7 7'};
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true"><path d={paths[name]}/></svg>;
}
function Trend({rows,label,days}) {
  const bins=Array.from({length:days===7?7:8},()=>0);
  rows.forEach(r=>{const i=Math.floor((r.day-(31-days))*bins.length/days); if(i>=0 && i<bins.length)bins[i]+=r.units;});
  const max=Math.max(1,...bins), points=bins.map((v,i)=>[i*440/(bins.length-1),84-v*70/max]);
  const line=points.map(([x,y],i)=>(i?'L':'M')+x.toFixed(1)+' '+y.toFixed(1)).join(' ');
  return <svg role="img" aria-label={label+': '+bins.join(', ')} viewBox="0 0 440 92" preserveAspectRatio="none">
    <defs><linearGradient id="area" x2="0" y2="1"><stop stopColor="currentColor" stopOpacity=".32"/><stop offset="1" stopColor="currentColor" stopOpacity=".02"/></linearGradient></defs>
    {[22,47,72].map(y=><path key={y} d={'M0 '+y+'H440'} stroke="currentColor" opacity=".17" strokeDasharray="3 5"/>)}
    <path d={line+' L440 92 H0 Z'} fill="url(#area)"/><path d={line} fill="none" stroke="currentColor" strokeWidth="2.6" vectorEffect="non-scaling-stroke"/>
  </svg>;
}
function Studio(){
  const {meta,model,image}=demo;
  const archive=meta.block==='sidebar-07';
  const [lang,setLang]=useState(demo.lang),[collapsed,setCollapsed]=useState(false),[mobile,setMobile]=useState(false);
  const [workspace,setWorkspace]=useState('team'),[group,setGroup]=useState('all'),[days,setDays]=useState(30);
  const [query,setQuery]=useState(''),[rows,setRows]=useState(model.rows),[selected,setSelected]=useState(null);
  const dialog=useRef(null), groupLink=useRef(null);
  const tr=pair=>pair[lang==='zh-CN'?1:0], t=(en,zh)=>tr([en,zh]);
  useEffect(()=>{
    function receive(e){if(e.source===parent&&e.data?.type==='uiyard:language'&&['en','zh-CN'].includes(e.data.language))setLang(e.data.language)}
    function key(e){if(e.key==='Escape')setMobile(false);if((e.ctrlKey||e.metaKey)&&e.key==='b'){e.preventDefault();toggleSidebar()}}
    addEventListener('message',receive);addEventListener('keydown',key);
    return()=>{removeEventListener('message',receive);removeEventListener('keydown',key)};
  },[]);
  useEffect(()=>{document.documentElement.lang=lang;document.title=meta.name+' · CY Yard'},[lang,meta]);
  useEffect(()=>{if(selected&&!dialog.current.open)dialog.current.showModal()},[selected]);
  function toggleSidebar(){if(matchMedia('(max-width:680px)').matches)setMobile(v=>!v);else setCollapsed(v=>!v)}
  function filter(value){setGroup(value);setMobile(false);groupLink.current?.scrollIntoView({block:'nearest'})}
  const scoped=rows.filter(r=>workspace==='team'||r.owner===model.rows[0].owner);
  const period=scoped.filter(r=>r.day>=31-days);
  const visible=period.filter(r=>(group==='all'||r.state===group)&&[r.id,...r.title,r.owner].join(' ').toLowerCase().includes(query.trim().toLowerCase()));
  const row=rows.find(r=>r.id===selected), total=period.reduce((s,r)=>s+r.units,0);
  const stats=[[tr(model.metric),total],[tr(model.records),period.length],[t('In review','待审核'),period.filter(r=>r.state==='review').length]];
  const navButton=(key,label,icon)=><button type="button" aria-pressed={group===key} onClick={()=>filter(key)} title={label}><Icon name={icon}/><span>{label}</span></button>;
  return <div className={'shell '+meta.id+(archive?' archive':' overview')+(collapsed?' collapsed':'')+(mobile?' drawer-open':'')} style={{'--scene':'url("'+image+'")','--proof-art':demo.print?'url("'+demo.print+'")':undefined}}>
    {mobile&&<button className="scrim" aria-label={t('Close sidebar','收起侧栏')} onClick={()=>setMobile(false)}/>}
    <aside aria-label={t('Workspace navigation','工作区导航')}>
      <SidebarHeader><div className="mark" aria-hidden="true">{meta.name.slice(0,1)}</div><strong>{meta.name}</strong></SidebarHeader>
      <SidebarContent><label className="workspace"><span>{t('Workspace','工作区')}</span><select aria-label={t('Switch workspace','切换工作区')} value={workspace} onChange={e=>{setWorkspace(e.target.value);setGroup('all')}}><option value="team">{tr(model.team)}</option><option value="mine">{t('My desk','我的工作台')} · {model.rows[0].owner}</option></select></label>
      <SidebarGroup><p>{archive?t('Library','资料库'):t('Operations','运营')}</p><SidebarMenu>
        <SidebarMenuItem>{navButton('all',tr(model.records),archive?'folder':'grid')}</SidebarMenuItem>
        {archive?<SidebarMenuItem><details open><summary><Icon name="list"/><span>{t('Collections','档案分组')}</span></summary><SidebarMenuSub>{states.map(k=><SidebarMenuSubItem key={k}>{navButton(k,tr(stateNames[k]),'flag')}</SidebarMenuSubItem>)}</SidebarMenuSub></details></SidebarMenuItem>:
        states.map(k=><SidebarMenuItem key={k}>{navButton(k,tr(stateNames[k]),k==='ready'?'trend':'flag')}</SidebarMenuItem>)}
      </SidebarMenu></SidebarGroup></SidebarContent>
      <SidebarFooter><b>CY</b><span>CY Yard<br/><small>{t('Demo workspace','演示工作区')}</small></span></SidebarFooter>
    </aside>
    <SidebarInset><header className="bar"><button type="button" onClick={toggleSidebar} aria-label={t('Toggle sidebar','展开或收起侧栏')}><Icon name="menu"/></button><span>{meta.name}</span><i>/</i><b>{archive?t('Library','资料库'):t('Overview','概览')}</b><small>{t('Demo data','演示数据')}</small></header>
      <div className="sheet"><div className="hero"><div className="hero-art"/><div className="hero-copy"><p>{tr(meta.purpose)}</p><h1>{tr(model.title)}</h1></div></div>
      <div className="content"><div className="summary">
        <div className="metrics">{stats.map(([label,n])=><Card key={label}><CardDescription>{label}</CardDescription><CardTitle>{n}</CardTitle></Card>)}</div>
        <section className="trend"><div className="chart-top"><h2>{tr(model.metric)}</h2><div className="range">{[7,30].map(n=><button key={n} type="button" aria-pressed={days===n} onClick={()=>setDays(n)}>{n}{t('D','天')}</button>)}</div></div><Trend rows={period} days={days} label={tr(model.metric)}/></section>
      </div><section className="ledger" ref={groupLink}><div className="ledger-top"><h2>{group==='all'?tr(model.records):tr(stateNames[group])}</h2><input type="search" placeholder={t('Search records','搜索记录')} aria-label={t('Search records','搜索记录')} value={query} onChange={e=>setQuery(e.target.value)}/></div>
        <Table><TableHeader><TableRow>{[t('Record','记录'),t('Owner','负责人'),t('Status','状态')].map(k=><TableHead key={k}>{k}</TableHead>)}</TableRow></TableHeader>
        <TableBody>{visible.map(r=><TableRow key={r.id}><TableCell><button className="entry" onClick={()=>setSelected(r.id)}><small>{r.id}</small>{tr(r.title)}</button></TableCell><TableCell>{r.owner}</TableCell><TableCell><span className={'state '+r.state}>{tr(stateNames[r.state])}</span></TableCell></TableRow>)}</TableBody></Table>
        {!visible.length&&<p className="empty">{t('No matching records.','没有匹配的记录。')}</p>}</section></div></div>
    </SidebarInset>
    <dialog ref={dialog} onClose={()=>setSelected(null)}>{row&&<><button className="close" onClick={()=>dialog.current.close()} aria-label={t('Close details','关闭详情')}>×</button><small>{row.id}</small><h2>{tr(row.title)}</h2><p>{t('Owner','负责人')} · {row.owner}</p><p>{tr(model.metric)} · {row.units}</p><label>{t('Status','状态')} <select value={row.state} onChange={e=>setRows(rs=>rs.map(r=>r.id===row.id?{...r,state:e.target.value}:r))}>{states.map(k=><option value={k} key={k}>{tr(stateNames[k])}</option>)}</select></label></>}</dialog>
  </div>;
}
createRoot(document.getElementById('app')).render(demo.model.layout?<Operations demo={demo}/>:<Studio/>);
