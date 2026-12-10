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

/* claude.ai 檢視器裡 alert／confirm 不會出現（confirm 直接當「取消」），所以：alert 改成頁面內的提示框；confirm 改成「再按一次確認」；還原備份用專門的確認框 */
(function(){
  function box(msg,btns){ const w=document.createElement('div'); w.style.cssText='position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;padding:16px';
    const b=document.createElement('div'); b.style.cssText='background:#fff;color:#222;border-radius:16px;padding:18px;max-width:420px;width:100%;max-height:80vh;overflow:auto;font:16px/1.6 system-ui,sans-serif;box-shadow:0 10px 40px rgba(0,0,0,.3)';
    const t=document.createElement('div'); t.style.whiteSpace='pre-wrap'; t.textContent=msg; b.appendChild(t);
    const r=document.createElement('div'); r.style.cssText='display:flex;gap:8px;justify-content:flex-end;margin-top:14px';
    btns.forEach(([label,fn,main])=>{ const x=document.createElement('button'); x.textContent=label; x.style.cssText='padding:10px 18px;border-radius:12px;border:1px solid #ccc;font:inherit;cursor:pointer;'+(main?'background:#b58300;color:#fff;border-color:#b58300':'background:#fff'); x.onclick=()=>{ w.remove(); fn&&fn(); }; r.appendChild(x); });
    b.appendChild(r); w.appendChild(b); document.body.appendChild(w); }
  window.alert=function(m){ box(String(m),[['知道了',null,true]]); };
  let last='',lastT=0;
  window.confirm=function(m){ m=String(m); if(window.__forceYes){ window.__forceYes=false; return true; }
    const now=Date.now(); if(m===last&&now-lastT<8000){ last='';return true; }
    last=m; lastT=now; box(m+'\n\n（要繼續的話，請在 8 秒內再按一次同一個按鈕）',[['知道了',null,true]]); return false; };
  window.__askRestore=function(f,run){ const rd=new FileReader(); rd.onload=()=>{ let n=0; try{ const d=JSON.parse(rd.result); n=Array.isArray(d.records)?d.records.length:0; }catch(e){ return alert('無法讀取：這不是本工具的備份檔。'); }
    box('備份檔內有 '+n+' 筆紀錄。\n還原會「取代」這個雲端版目前的資料（並同步到你的其他裝置），確定嗎？',[['取消'],['確定還原',()=>{ window.__forceYes=true; run(f); setTimeout(()=>{window.__forceYes=false;},60000); },true]]); }; rd.readAsText(f); };
})();
