/* claude.ai 版：開頁最先執行。1) localStorage 不能用時改用記憶體；2) 把「下載」交給 claude.ai 的 downloads 功能（頁面自己的 <a download> 在這裡會被擋） */
(function(){
  try{ localStorage.setItem('__t','1'); localStorage.removeItem('__t'); }
  catch(e){ const m={}; const shim={getItem:k=>(k in m?m[k]:null),setItem:(k,v)=>{m[k]=String(v);},removeItem:k=>{delete m[k];},clear:()=>{for(const k in m) delete m[k];},key:i=>Object.keys(m)[i]||null,get length(){return Object.keys(m).length;}};
    try{ Object.defineProperty(window,'localStorage',{value:shim,configurable:true}); }catch(e2){} }
  const _ac=HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click=function(){
    if(this.hasAttribute('download')&&/^blob:/.test(this.href)){ const nm=this.getAttribute('download')||'download', href=this.href;
      fetch(href).then(r=>r.blob()).then(b=>window.__saveDl(nm,b)).catch(()=>window.__saveDl(nm,null)); return; }
    return _ac.call(this); };
  window.__saveDl=async function(name,blob){
    try{ const d=window.claude&&await window.claude.use('downloads'); if(!d||!blob) throw 0; await d.save({filename:name,data:blob}); if(window.flash) flash('已下載 ✦ '+name); }
    catch(e){ if(window.flash) flash('這裡沒辦法下載檔案，請改用電腦版網站下載備份'); } };
})();
