// Localize the interface in place. Embedded works, artwork and editable fields retain their own language.
const yardLocale = (() => {
  const preference = 'uiyard.language';
  let current = 'en';
  try { if (localStorage.getItem(preference)==='zh-CN') current='zh-CN'; } catch {}
  const original = new WeakMap();
  const attributes = ['aria-label','aria-roledescription','title','alt','placeholder'];
  const skip = 'script,style,noscript,textarea,pre,code,iframe,[translate="no"],[contenteditable],.specimen,.art,#draft';
  function english(value) {
    if (!value || !/[\u3400-\u9fff]/.test(value)) return value;
    const word=value.trim();
    if (Object.hasOwn(yardEnglish,word)) return value.replace(word,()=>yardEnglish[word]);
    const count=word.match(/^当前展示 (\d+) 个案例$/);
    if(count) return count[1]+(count[1]==='1'?' case':' cases');
    const arrow=word.match(/^(← )?(.+?)( [→↗↓])?$/);
    if(arrow && (arrow[1] || arrow[3]) && Object.hasOwn(yardEnglish,arrow[2])){
      return (arrow[1]||'')+yardEnglish[arrow[2]]+(arrow[3]||'');
    }
    // Compound captions are assembled from the same labels as the case cards.
    const parts=word.split(/(\s+·\s+|　→　)/);
    if(parts.length>1) return value.replace(word,()=>parts.map(p=>Object.hasOwn(yardEnglish,p)?yardEnglish[p]:p).join(''));
    return value;
  }
  function translate(node,key,read,write) {
    let cache=original.get(node);
    const value=read();
    const old=cache?.get(key);
    if(!old && (!value || !/[\u3400-\u9fff]/.test(value))) return;
    const source=old && old.display===value ? old.source : value;
    const display=current==='en' ? english(source) : source;
    if(!cache) {cache=new Map();original.set(node,cache);}
    cache.set(key,{source,display});
    if(display!==value) write(display);
  }
  function visit(node) {
    if(node.nodeType===Node.TEXT_NODE){
      translate(node,'text',()=>node.data,text=>{node.data=text});
    } else if(node.nodeType===Node.ELEMENT_NODE && !node.matches(skip)){
      for(const key of attributes) if(node.hasAttribute(key)){
        translate(node,key,()=>node.getAttribute(key),text=>node.setAttribute(key,text));
      }
      for(const child of node.childNodes) visit(child);
    }
  }
  function sync(){
    document.documentElement.lang=current;
    document.getElementById('yard-language').value=current;
    document.getElementById('language-code').textContent=current==='en'?'EN':'中';
    visit(document.documentElement);
  }
  const menu=document.getElementById('yard-language');
  menu.addEventListener('change',()=>{
    current=menu.value==='zh-CN'?'zh-CN':'en';
    try {localStorage.setItem(preference,current)} catch {}
    sync();
    document.dispatchEvent(new Event('yardlanguagechange'));
  });
  sync();
  new MutationObserver(records=>{
    for(const record of records){
      const element=record.target.nodeType===Node.ELEMENT_NODE?record.target:record.target.parentElement;
      if(!element || element.closest(skip)) continue;
      if(record.type==='attributes'){
        const key=record.attributeName;
        if(element.hasAttribute(key)) translate(element,key,()=>element.getAttribute(key),text=>element.setAttribute(key,text));
      }else if(record.type==='characterData') visit(record.target);
      else for(const added of record.addedNodes) visit(added);
    }
  }).observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:attributes});
  function mark(section){
    for(const link of document.querySelectorAll('.yard-nav [data-nav]')){
      if(link.dataset.nav===section) link.setAttribute('aria-current','page');
      else link.removeAttribute('aria-current');
    }
  }
  return {english,mark,get language(){return current}};
})();
