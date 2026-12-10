/* ===== 雲端同步（claude.ai 版專用）=====
   資料放在登入者自己的私人區 data/users/<id>/（連頁面擁有者都看不到）。
   做法：整份記帳資料（R、S）切成小段存成文件；meta 文件記「第幾版、哪台裝置、幾段」。
   寫入順序：先寫新版的資料段 → 再改 meta → 最後刪舊版，所以中途斷線不會讀到半份。 */
(function(){
  const CK='casevoraCloud_v1', CH=50000;
  const C={ver:0,col:null,st:'connecting',rev:0,dev:Math.random().toString(36).slice(2,8),busy:false,timer:null,last:0,msg:'',remote:null,hold:false,sub:null};
  window.CLOUD=C;
  const lm=()=>{ try{ return JSON.parse(localStorage.getItem(CK))||{}; }catch(e){ return {}; } };
  const sm=o=>{ try{ localStorage.setItem(CK,JSON.stringify(o)); }catch(e){} };
  const hasLocal=()=>R.length>0||S.recurring.length>0||S.debts.length>0||S.goals.length>0||S.ot.days.length>0||S.ot.bases.length>0||S.acctInitDone||S.accounts.some(a=>Number(a.init)!==0)||S.accounts.length!==DEF_ACCTS.length||S.phrases.join()!=='吃飯,平日加班,休息加班';
  const split=s=>{ const a=[]; for(let i=0;i<s.length;i+=CH) a.push(s.slice(i,i+CH)); return a.length?a:['']; };
  const tm=t=>{ const d=new Date(t); return `${d.getMonth()+1}/${d.getDate()} ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`; };
  function place(){ const p=document.getElementById('cloudPill'), ph=document.querySelector('#phead .phead'); if(!p||!ph) return; let e=ph.querySelector('.cloudInline'); if(!e){ e=document.createElement('div'); e.onclick=()=>go('settings'); ph.appendChild(e); } e.textContent=p.textContent; e.className='cloudInline'+(p.className?' '+p.className:''); }
  function ui(){ const p=document.getElementById('cloudPill'), b=document.getElementById('cloudBar'); if(!p) return;
    const T={connecting:'☁️ 連線中…',off:'☁️ 沒連上雲端',synced:`☁️ 已同步${C.last?' '+tm(C.last):''}`,syncing:'☁️ 同步中…',dirty:'☁️ 等著上傳…',pull:'☁️ 更新中…',conflict:'⚠️ 需要你選一邊',error:'⚠️ 同步失敗，點我看看'};
    p.textContent=T[C.st]||''; p.className=C.st==='conflict'||C.st==='error'||C.st==='off'?'bad':'';
    place();
    if(C.st==='conflict'){ b.hidden=false; b.innerHTML=`<b>⚠️ 這台和雲端的資料不一樣</b><div class="small">${C.msg}</div><div class="row" style="margin-top:8px"><button class="primary" onclick="CLOUDX.useCloud()">用雲端的（蓋掉這台）</button><button onclick="CLOUDX.useLocal()">用這台的（蓋掉雲端）</button></div><div class="small muted" style="margin-top:6px">選之前，建議先到「設定」下載備份。</div>`; }
    else if(C.st==='newer'){ b.hidden=false; b.innerHTML=`<b>☁️ 別台裝置有新資料</b><div class="row" style="margin-top:8px"><button class="primary" onclick="CLOUDX.useCloud()">更新到這台</button></div>`; }
    else { b.hidden=true; b.innerHTML=''; }
    const s=document.getElementById('cloudState'); if(s) s.innerHTML=cloudStateHTML(); }
  function cloudStateHTML(){ const m={connecting:'連線中…',off:'沒連上雲端（要在 claude.ai 登入才會同步）',synced:`已同步${C.last?'，最後一次 '+tm(C.last):''}`,syncing:'同步中…',dirty:'有新的修改，幾秒後自動上傳',pull:'從雲端更新中…',conflict:'這台和雲端不一樣，請在上方選一邊',newer:'別台裝置有新資料',error:C.msg||'同步失敗'}; return esc(m[C.st]||''); }
  function set(st,msg){ C.st=st; if(msg!==undefined) C.msg=msg; ui(); }
  const with10=(p)=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no(new Error('逾時')),10000))]);
  async function push(){ if(!C.col||C.busy||C.hold) return; C.busy=true; set('syncing'); const v0=C.ver;
    try{ const old=await with10(C.col.doc('meta').get()), om=old.exists?old.data():null;
      const rs=split(JSON.stringify(R)), ss=split(JSON.stringify(Object.assign({},S,{bg:undefined}))), rev=Date.now();
      for(let i=0;i<rs.length;i++) await with10(C.col.doc(`d${rev}_r${i}`).set({t:rs[i]}));
      for(let i=0;i<ss.length;i++) await with10(C.col.doc(`d${rev}_s${i}`).set({t:ss[i]}));
      await with10(C.col.doc('meta').set({rev,dev:C.dev,nr:rs.length,ns:ss.length,n:R.length,ts:Date.now()}));
      C.rev=rev; C.last=Date.now(); sm({rev,dirty:C.ver!==v0});
      if(om&&om.rev&&om.rev!==rev){ for(let i=0;i<om.nr;i++) C.col.doc(`d${om.rev}_r${i}`).delete().catch(()=>{}); for(let i=0;i<om.ns;i++) C.col.doc(`d${om.rev}_s${i}`).delete().catch(()=>{}); }
      set('synced'); }
    catch(e){ set('error','上傳失敗：'+((e&&e.message)||e)+'。資料還在這台，稍後會再試。'); }
    C.busy=false; if(C.ver!==v0&&C.st==='synced') schedule(); }
  function schedule(){ if(!C.col||C.hold) return; clearTimeout(C.timer); set('dirty'); C.timer=setTimeout(push,2500); }
  async function pull(m){ set('pull');
    try{ const rd=await Promise.all([...Array(m.nr)].map((_,i)=>with10(C.col.doc(`d${m.rev}_r${i}`).get()))), sd=await Promise.all([...Array(m.ns)].map((_,i)=>with10(C.col.doc(`d${m.rev}_s${i}`).get())));
      if(rd.some(x=>!x.exists)||sd.some(x=>!x.exists)) throw new Error('雲端資料還沒寫完，稍後再試');
      const nr=JSON.parse(rd.map(x=>x.data().t).join('')), ns=JSON.parse(sd.map(x=>x.data().t).join(''));
      if(!Array.isArray(nr)) throw new Error('雲端資料格式不對');
      R=nr; { const keepBg=S&&S.bg; S=fixS(Object.assign(defaultS(),ns,keepBg?{bg:keepBg}:{})); } _persist(); C.rev=m.rev; C.last=m.ts||Date.now(); sm({rev:m.rev,dirty:false}); C.hold=false;
      try{ applyLook(); applyBg(); }catch(e){} try{ if(syncDebtRecur()) _persist(); }catch(e){}
      if(document.querySelector('.modal')) set('synced'); else { set('synced'); try{ go(page); }catch(e){} }
      return true; }
    catch(e){ set('error','更新失敗：'+((e&&e.message)||e)); return false; } }
  function onMeta(snap){ if(snap.metadata&&snap.metadata.fromCache&&!C.first) return;
    const m=snap.exists?snap.data():null, L=lm(), dirty=!!L.dirty; if(m) C.remote=m;
    if(!C.first){ C.first=true;
      if(!m){ C.rev=0; if(hasLocal()){ push(); } else set('synced'); return; }
      C.remote=m;
      if(L.rev===m.rev){ C.rev=m.rev; C.last=m.ts; if(dirty) schedule(); else set('synced'); return; }
      if(!hasLocal()||(!dirty&&L.rev)){ pull(m); return; }
      C.hold=true; set('conflict',`雲端有 ${m.n||0} 筆紀錄（${tm(m.ts)} 上傳），這台也有自己的資料。`); return; }
    if(!m||m.dev===C.dev||m.rev===C.rev) return;
    C.remote=m;
    if(!dirty&&!C.busy){ if(document.querySelector('.modal')||document.querySelector('input:focus,textarea:focus')){ set('newer'); } else pull(m); }
    else if(!C.busy){ C.hold=true; set('conflict',`別台裝置在 ${tm(m.ts)} 上傳了新資料，這台也有還沒上傳的修改。`); } }
  window.CLOUDX={
    useCloud:async()=>{ const m=C.remote; if(!m) return; C.hold=false; await pull(m); },
    useLocal:async()=>{ C.hold=false; await push(); },
    pushNow:async()=>{ if(C.st==='conflict') return; clearTimeout(C.timer); await push(); if(window.flash&&C.st==='synced') flash('已上傳到雲端 ✦'); },
    pullNow:async()=>{ if(!C.remote){ if(window.flash) flash('雲端還沒有資料'); return; } if(!confirm('要用雲端的資料蓋掉這台嗎？（這台還沒上傳的修改會不見）')) return; C.hold=false; await pull(C.remote); if(window.flash&&C.st==='synced') flash('已從雲端更新 ✦'); } };
  /* 包住 persist：每次存檔都標記「有新修改」，幾秒後自動上傳 */
  window._persist=persist;
  persist=function(){ const ok=_persist(); if(ok) C.ver++; if(ok&&C.col){ const L=lm(); L.dirty=true; sm(L); if(C.first&&!C.hold) schedule(); } else if(ok){ const L=lm(); L.dirty=true; sm(L); } return ok; };
  window.addEventListener('beforeunload',()=>{ /* 最後一刻不保證傳得出去，資料仍在這台 */ });
  installCardHTML=function(){ return `<div class="card"><h2>☁️ 雲端同步</h2>
    <div class="small muted" style="margin-bottom:8px">這是 claude.ai 版：資料會自動存到你 claude.ai 帳號的私人區，手機、電腦用<b>同一個帳號</b>開這個頁面，就是同一份。</div>
    <div id="cloudState" class="notice small">${cloudStateHTML()}</div>
    <div class="row" style="margin-top:8px"><button class="primary" onclick="CLOUDX.pushNow()">⬆️ 現在上傳</button><button onclick="CLOUDX.pullNow()">⬇️ 從雲端更新</button></div>
    <div class="muted small" style="margin-top:8px">⚠️ 照片附件（繳費截圖）只存在這台裝置，不會同步。換裝置前，還是建議到下面「下載備份」存一份。備份檔有薪資，不要傳給別人。</div></div>`; };
  /* 狀態標籤、衝突提示 */
  document.body.insertAdjacentHTML('beforeend','<style>#cloudPill{display:none}.phead .badge{display:none!important}.cloudInline{display:inline-block;margin-top:8px;background:var(--card,#fff);color:var(--ink,#333);border:2px solid var(--line,#ddd);border-radius:99px;padding:3px 12px;font-size:calc(13px*var(--fs,1));cursor:pointer}.cloudInline.bad{border-color:#d9534f;color:#b02a37}#cloudPillOld{position:fixed;left:10px;bottom:calc(10px + env(safe-area-inset-bottom,0px));z-index:60;background:var(--card,#fff);color:var(--ink,#333);border:2px solid var(--line,#ddd);border-radius:99px;padding:5px 12px;font-size:calc(13px*var(--fs,1));cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.12)}#cloudPill.bad{border-color:#d9534f;color:#b02a37}#cloudBar{position:fixed;left:10px;right:10px;top:calc(10px + env(safe-area-inset-top,0px));z-index:70;background:#fff7e0;color:#3b2e00;border:2px solid #e0a100;border-radius:14px;padding:12px 14px;box-shadow:0 6px 20px rgba(0,0,0,.25);max-width:520px;margin:0 auto}</style><div id="cloudPill" onclick="go(\'settings\')" title="點一下到設定看雲端同步">☁️ 連線中…</div><div id="cloudBar" hidden></div>');
  ui(); { const ph=document.getElementById('phead'); if(ph) new MutationObserver(place).observe(ph,{childList:true}); }
  /* 連線 */
  (async()=>{ try{
      const [db,user]=await Promise.all([claude.use('db'),claude.use('user')]); const id=user&&await user.id();
      if(!db||!id){ set('off'); return; }
      C.col=db.collection('data/users/'+id);
      const t=setTimeout(()=>{ if(!C.first) set('off','連線比較慢，還在等雲端回應…'); },10000);
      C.sub=C.col.doc('meta').onSnapshot(s=>{ clearTimeout(t); onMeta(s); },e=>{ set('error','雲端連線失敗：'+((e&&e.code)||e)); });
    }catch(e){ set('off'); } })();
})();
/* 還原備份：用頁面內的確認框 */
(function(){ const rf=window.restoreFile; if(typeof rf==='function'&&window.__askRestore) window.restoreFile=function(f){ window.__askRestore(f,rf); }; })();
