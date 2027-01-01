/* ==========================================================================
   My Companion — Audio downloads (Step 14)
   Settings → Audio downloads (also from the player's settings):
   • list of reciters → one page per reciter with "Download whole Qur'an" and surah-by-surah download / delete
   • progress, pause, cancel, resume, Wi-Fi only, storage used
   Files are saved in the phone's cache storage ("companion-audio-v1"); the service worker plays them back, also offline.
   A surah is only marked "downloaded" after the whole file arrived and its size was checked.
   ========================================================================== */

const AD_CACHE='companion-audio-v1';
const AD_KEY='hifdh_audio_dl';          // { reciterId: { surahNumber: bytes } }
const AD_SET='hifdh_audio_dlset';       // { wifi: bool, juz: bool }
const AD_QKEY='hifdh_audio_dlq';        // an unfinished download, so it can be resumed later
let AD_OPEN=false, AD_VIEW=null;
const DL={rec:null,q:[],state:'idle',cur:null,curBytes:0,doneBytes:0,totalBytes:0,err:null,ctrl:null,run:0,tick:0};

/* ---------------------------- Helpers ----------------------------------------- */
const adIdx=()=>{const o=ld(AD_KEY,{});return (o&&typeof o==='object')?o:{}};
const adSet=()=>{const o=ld(AD_SET,{});return (o&&typeof o==='object')?o:{}};
function adMark(id,s,b){const o=adIdx();(o[id]=o[id]||{})[s]=b;sv(AD_KEY,o)}
function adUnmark(id,s){const o=adIdx();if(o[id]){delete o[id][s];if(!Object.keys(o[id]).length)delete o[id]}sv(AD_KEY,o)}
const adHas=(id,s)=>Boolean((adIdx()[id]||{})[s]);
const adCount=id=>Object.keys(adIdx()[id]||{}).length;
const adBytes=id=>Object.values(adIdx()[id]||{}).reduce((a,b)=>a+(+b||0),0);
function adFmt(b){
  b=Math.max(0,+b||0);
  if(b>=1e9)return (b/1e9).toFixed(b>=1e10?0:1)+' GB';
  if(b>=1e6)return Math.round(b/1e6)+' MB';
  return Math.max(1,Math.round(b/1e3))+' KB';
}
/* size of one surah: exact for whole-surah files, an estimate (≈) for ayah-by-ayah reciters */
function adSurahSize(rec,s){
  if(rec.type!=='ayah')return rec.bytes[s-1];
  return Math.max(0,Math.round(rec.a*QuranData.Sura[s][1]+rec.b*AU.data.chars[s-1]));
}
const adExact=rec=>rec.type!=='ayah';
const adRecTotal=rec=>{let n=0;for(let s=1;s<=114;s++)n+=adSurahSize(rec,s);return n};
const adApprox=(rec,b)=>(adExact(rec)?'':'≈ ')+adFmt(b);

/* ---------------------------- Network rules ----------------------------------- */
const adConn=()=>navigator.connection||navigator.mozConnection||navigator.webkitConnection||null;
function adNetOk(){
  if(!adSet().wifi)return true;
  const c=adConn();
  if(c&&c.type)return c.type!=='cellular';
  return true;                                   // this browser cannot tell: we asked once when starting
}

/* ---------------------------- Files ------------------------------------------- */
async function adDownloadSurah(rec,s){
  const cache=await caches.open(AD_CACHE);
  DL.ctrl=new AbortController();
  const sig=DL.ctrl.signal;
  if(rec.type!=='ayah'){
    const url=auUrlSurah(rec,s),exp=rec.bytes[s-1];
    const hit=await cache.match(url);
    if(hit){const l=+hit.headers.get('content-length');if(l&&l===exp)return l}
    const res=await fetch(url,{signal:sig,mode:'cors'});
    if(!res.ok)throw new Error('http '+res.status);
    const len=+res.headers.get('content-length')||0;
    let got=0;
    if(res.body&&res.body.tee){
      const [b1,b2]=res.body.tee();
      const hd=new Headers();hd.set('Content-Type',res.headers.get('Content-Type')||'audio/mpeg');
      if(len)hd.set('Content-Length',String(len));
      const put=cache.put(url,new Response(b1,{status:200,headers:hd}));
      const rd=b2.getReader();
      const drain=(async()=>{for(;;){const x=await rd.read();if(x.done)break;got+=x.value.length;DL.curBytes=got;adUiTick()}})();
      const rs=await Promise.allSettled([put,drain]);
      const bad=rs.find(x=>x.status==='rejected');
      if(bad){await cache.delete(url).catch(()=>{});throw bad.reason}
    }else{
      const blob=await res.blob();got=blob.size;
      await cache.put(url,new Response(blob,{status:200,headers:{'Content-Type':'audio/mpeg','Content-Length':String(got)}}));
    }
    const ok=got>0&&(len?got===len:Math.abs(got-exp)<=exp*0.02);
    if(!ok){await cache.delete(url).catch(()=>{});throw new Error('size')}
    return got;
  }
  // ayah-by-ayah: four small files at a time; ayahs that are already saved are skipped (this is what makes "resume" exact)
  const first=QuranData.Sura[s][0],n=QuranData.Sura[s][1];
  let next=0,sum=0;
  const worker=async()=>{
    try{
      while(next<n){
        const k=next++,url=auUrlAyah(rec,first+k);
        const hit=await cache.match(url);
        if(hit){const b=await hit.blob();sum+=b.size;DL.curBytes=sum;continue}
        const res=await fetch(url,{signal:sig,mode:'cors'});
        if(!res.ok)throw new Error('http '+res.status);
        const blob=await res.blob();
        if(!blob.size)throw new Error('size');
        await cache.put(url,new Response(blob,{status:200,headers:{'Content-Type':'audio/mpeg','Content-Length':String(blob.size)}}));
        sum+=blob.size;DL.curBytes=sum;adUiTick();
      }
    }catch(e){next=n;throw e}
  };
  await Promise.all([worker(),worker(),worker(),worker()]);
  return sum;
}
async function adDeleteSurah(id,s){
  const rec=auRecById(id);if(!rec)return;
  try{
    const cache=await caches.open(AD_CACHE);
    if(rec.type!=='ayah')await cache.delete(auUrlSurah(rec,s));
    else{const first=QuranData.Sura[s][0],n=QuranData.Sura[s][1];await Promise.all(Array.from({length:n},(_,k)=>cache.delete(auUrlAyah(rec,first+k))))}
  }catch(e){}
  adUnmark(id,s);
}

/* ---------------------------- Download job ------------------------------------ */
function adQSave(){
  if(DL.q.length&&DL.rec)sv(AD_QKEY,{rec:DL.rec,q:DL.q});else sv(AD_QKEY,null);
}
(function(){                                   // an interrupted download is offered again
  try{
    const q=ld(AD_QKEY,null);
    if(q&&q.rec&&Array.isArray(q.q)&&q.q.length){DL.rec=q.rec;DL.q=q.q.filter(x=>x>=1&&x<=114);DL.state='paused';DL.err='interrupted';}
  }catch(e){}
})();
async function adStart(id,list){
  try{await auInit()}catch(e){toast(t('au_err_data'));return}
  const rec=auRecById(id);if(!rec)return;
  if(DL.state!=='idle'&&DL.rec&&DL.rec!==id){toast(t('ad_busy'));return}
  const todo=list.filter(s=>!adHas(id,s));
  if(!todo.length)return;
  const bytes=todo.reduce((a,s)=>a+adSurahSize(rec,s),0);
  let free=null;
  try{if(navigator.storage&&navigator.storage.estimate){const e=await navigator.storage.estimate();free=(e.quota||0)-(e.usage||0)}}catch(_){}
  let msg=t('ad_confirm',{size:adApprox(rec,bytes),n:todo.length});
  if(free!=null&&free<bytes*1.05)msg=t('ad_confirm_low',{size:adApprox(rec,bytes),free:adFmt(Math.max(0,free))});
  else if(bytes<60e6&&todo.length<=2)msg='';
  if(adSet().wifi&&!(adConn()&&adConn().type)&&bytes>60e6)msg+=(msg?'\n\n':'')+t('ad_wifi_ask');
  if(msg&&!confirm(msg))return;
  try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist()}catch(_){}
  const same=DL.rec===id&&DL.q.length,going=same&&DL.state==='run';   // already downloading: just join the queue
  DL.rec=id;
  DL.q=same?[...new Set(DL.q.concat(todo))]:todo.slice();
  DL.state='run';DL.err=null;DL.doneBytes=same?DL.doneBytes:0;
  DL.totalBytes=DL.doneBytes+DL.q.reduce((a,s)=>a+adSurahSize(rec,s),0);
  adQSave();if(!going)adLoop();adRender(true);
}
async function adLoop(){
  const me=++DL.run,rec=auRecById(DL.rec);
  if(!rec)return;
  while(DL.state==='run'&&DL.q.length&&me===DL.run){
    if(!adNetOk()){DL.state='paused';DL.err='wifi';break}
    const s=DL.q[0];DL.cur=s;DL.curBytes=0;adRender(true);
    try{
      const got=await adDownloadSurah(rec,s);
      if(me!==DL.run)return;
      adMark(rec.id,s,got);DL.doneBytes+=adSurahSize(rec,s);DL.q.shift();DL.cur=null;adQSave();
    }catch(e){
      if(me!==DL.run)return;
      if(DL.state!=='run')break;                   // paused or cancelled by the user
      DL.state='paused';DL.err=navigator.onLine===false?'offline':(e&&e.message==='size'?'size':'net');
      break;
    }
  }
  if(me!==DL.run)return;
  if(!DL.q.length&&DL.state==='run'){
    DL.state='idle';DL.cur=null;DL.err=null;adQSave();
    toast(t('ad_done'));
  }
  adRender(true);
}
function adPause(){
  if(DL.state!=='run')return;
  DL.state='paused';DL.err='user';
  try{DL.ctrl&&DL.ctrl.abort()}catch(_){}
  adRender(true);
}
function adResume(){
  if(DL.state!=='paused'||!DL.q.length)return;
  DL.state='run';DL.err=null;
  DL.totalBytes=DL.doneBytes+DL.q.reduce((a,s)=>a+adSurahSize(auRecById(DL.rec),s),0);
  adLoop();adRender(true);
}
async function adCancel(){
  if(DL.state==='idle')return;
  const rec=auRecById(DL.rec),cur=DL.cur;
  DL.run++;DL.state='idle';DL.err=null;
  try{DL.ctrl&&DL.ctrl.abort()}catch(_){}
  DL.q=[];DL.cur=null;adQSave();
  if(rec&&cur&&!adHas(rec.id,cur))await adDeleteSurah(rec.id,cur);   // remove the half-saved surah
  adRender(true);
}
window.addEventListener('online',()=>{if(DL.state==='paused'&&(DL.err==='offline'||DL.err==='net'))adResume()});

/* ---------------------------- Pages ------------------------------------------- */
function openAudioManager(){
  closeModal();
  AD_OPEN=true;AD_VIEW=null;
  adRender();
  auInit().then(()=>{if(AD_OPEN)adRender()}).catch(()=>{if(AD_OPEN)adRender()});
}
function adBack(){
  if(AD_VIEW){AD_VIEW=null;adRender();return}
  AD_OPEN=false;fpClose();
}
function adOpenRec(id){AD_VIEW=id;adRender();adVerify(id)}
async function adVerify(id){
  const rec=auRecById(id);if(!rec)return;
  let changed=false;
  try{
    const cache=await caches.open(AD_CACHE);
    const idx=adIdx()[id]||{};
    for(const s of Object.keys(idx)){
      const url=rec.type!=='ayah'?auUrlSurah(rec,+s):auUrlAyah(rec,QuranData.Sura[+s][0]);
      if(!(await cache.match(url))){adUnmark(id,s);changed=true}
    }
  }catch(e){}
  if(changed){if(typeof rtDlSync==='function')rtDlSync();if(AD_OPEN&&AD_VIEW===id)adRender(true)}
}
const adErrText=()=>({wifi:'ad_err_wifi',offline:'ad_err_offline',net:'ad_err_net',size:'ad_err_size',interrupted:'ad_err_int',user:'ad_paused'}[DL.err]||'ad_paused');

function adProgHtml(rec){
  if(DL.state==='idle'||!DL.rec)return '';
  const mine=DL.rec===rec.id;
  const done=DL.doneBytes+(DL.cur?DL.curBytes:0),tot=Math.max(1,DL.totalBytes);
  const pct=Math.min(99,Math.round(done/tot*100));
  const run=DL.state==='run';
  const nm=auRecById(DL.rec);
  return `<div class="card ad-prog" id="adProg">
    <div class="row" style="gap:8px"><b style="min-width:0">${esc(run?t('ad_downloading'):t('ad_paused'))}${nm&&!mine?' · '+esc(auRecName(nm)):''}</b><span class="mu" style="font-size:.84rem">${pct}%</span></div>
    <div class="ad-bar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div>
    <div class="mu" style="font-size:.8rem;margin-top:6px">${esc(t('ad_prog_sub',{done:adFmt(done),total:adApprox(nm||rec,tot),n:DL.q.length}))}${DL.cur?' · '+esc(t('ad_now',{s:surahName(DL.cur-1)})):''}</div>
    ${!run?`<div class="ad-err">${esc(t(adErrText()))}</div>`:''}
    <div class="row" style="gap:8px;margin-top:10px;justify-content:flex-start">
      ${run?`<button class="g sm" onclick="adPause()">${esc(t('ad_pause'))}</button>`:`<button class="sm" onclick="adResume()">${esc(t('ad_resume'))}</button>`}
      <button class="g sm" onclick="adCancel()">${esc(t('ad_cancel'))}</button>
    </div></div>`;
}
let AD_LAST=0;
function adUiTick(){                              // light update while bytes arrive (no full redraw)
  const now=Date.now();if(now-AD_LAST<350)return;AD_LAST=now;
  if(typeof rtDlSync==='function')rtDlSync();
  if(!AD_OPEN)return;
  const p=document.getElementById('adProg');
  const rec=auRecById(DL.rec);
  if(p&&rec){
    const done=DL.doneBytes+DL.curBytes,tot=Math.max(1,DL.totalBytes),pct=Math.min(99,Math.round(done/tot*100));
    const bar=p.querySelector('.ad-bar i');if(bar)bar.style.width=pct+'%';
    const sp=p.querySelector('.row .mu');if(sp)sp.textContent=pct+'%';
    const sub=p.querySelectorAll('.mu')[1];if(sub)sub.textContent=t('ad_prog_sub',{done:adFmt(done),total:adApprox(rec,tot),n:DL.q.length})+(DL.cur?' · '+t('ad_now',{s:surahName(DL.cur-1)}):'');
  }
  if(DL.cur){
    const r=document.getElementById('adr-'+DL.cur);
    const rc=auRecById(DL.rec);
    if(r&&rc){const x=r.querySelector('.ad-sub');if(x)x.textContent=adFmt(DL.curBytes)+' / '+adApprox(rc,adSurahSize(rc,DL.cur))}
  }
}
async function adStorageInfo(){
  const el=document.getElementById('adStore');if(!el)return;
  try{
    if(navigator.storage&&navigator.storage.estimate){
      const e=await navigator.storage.estimate();
      const free=Math.max(0,(e.quota||0)-(e.usage||0));
      el.textContent=t('ad_free',{free:adFmt(free)});
    }
  }catch(e){}
}
function adToggleSet(k){
  const o=adSet();o[k]=!o[k];sv(AD_SET,o);
  if(k==='wifi'&&o.wifi&&!(adConn()&&adConn().type))alert(t('ad_wifi_unknown'));
  adRender(true);
}
function adRender(keep){
  if(typeof rtDlSync==='function')rtDlSync();
  if(!AD_OPEN)return;
  const body=document.getElementById('adBody'),y=(keep&&body)?body.scrollTop:0;
  const set=adSet();
  let html;
  if(!AU.data){
    html=`${fpHead(t('ad_title'))}<div class="fp-body" id="adBody"><div class="rd-sheet-load" style="padding:40px 0"><div class="q-spin" aria-hidden="true"></div><div class="mu">${esc(AU.err?t('au_err_data'):t('rd_loading'))}</div></div></div>`;
  }else if(!AD_VIEW){
    html=adListHtml(set);
  }else{
    html=adRecHtml(AD_VIEW,set);
  }
  fpShow(html,'ad');
  const nb=document.getElementById('adBody');if(nb&&y)nb.scrollTop=y;
  adStorageInfo();
}
function adListHtml(set){
  let total=0;auList().forEach(r=>{total+=adBytes(r.id)});
  const rec0=DL.rec?auRecById(DL.rec):null;
  const row=r=>{
    const c=adCount(r.id),b=adBytes(r.id);
    return `<button type="button" class="list-row" onclick="adOpenRec('${r.id}')">
      <span class="list-body"><span class="list-title">${esc(auRecName(r))}</span>
      <span class="list-sub">${esc(auStyleName(r))} · ${r.kbps} kbps · ${esc(t('ad_whole',{size:adApprox(r,adRecTotal(r))}))}</span>
      <span class="list-sub" style="color:${c?'var(--ac)':'var(--mu)'}">${esc(c?t('ad_saved',{n:c,size:adFmt(b)}):t('ad_none'))}</span></span><span class="chev">›</span></button>`;
  };
  const groups=[['ayah','au_g_ayah'],['surah','au_g_surah'],['listen','au_g_listen']];
  return `${fpHead(t('ad_title'))}<div class="fp-body" id="adBody">
    <div class="card"><div class="row"><div><b>${esc(t('ad_on_phone'))}</b><div class="mu" style="font-size:.84rem" id="adStore"></div></div><b style="font-size:1.1rem">${esc(adFmt(total))}</b></div></div>
    <div class="list-card" style="margin-top:10px"><button type="button" role="checkbox" aria-checked="${Boolean(set.wifi)}" class="rv-opt${set.wifi?' on':''}" onclick="adToggleSet('wifi')"><span class="list-body"><span class="list-title">${esc(t('ad_wifi'))}</span><span class="list-sub">${esc(t('ad_wifi_sub'))}</span></span><span class="rv-chk" aria-hidden="true">${set.wifi?'✓':''}</span></button></div>
    ${DL.state!=='idle'&&rec0?adProgHtml(rec0).replace('class="card ad-prog"','class="card ad-prog" style="margin-top:10px"'):''}
    ${groups.map(([ty,k])=>`<div class="sec-lbl" style="margin-top:16px">${esc(t(k))}</div><div class="list-card">${auList().filter(r=>r.type===ty).map(row).join('')}</div>`).join('')}
    <div class="mu" style="margin:14px 4px 24px;font-size:.78rem;line-height:1.6">${esc(t('ad_note'))}</div>
  </div>`;
}
function adRecHtml(id,set){
  const rec=auRecById(id);
  if(!rec){AD_VIEW=null;return adListHtml(set)}
  const have=adCount(id),left=[];
  for(let s=1;s<=114;s++)if(!adHas(id,s))left.push(s);
  const leftBytes=left.reduce((a,s)=>a+adSurahSize(rec,s),0);
  const busyHere=DL.state!=='idle'&&DL.rec===id;
  const rowFor=s=>{
    const has=adHas(id,s),active=busyHere&&DL.cur===s&&DL.state==='run',queued=busyHere&&DL.q.includes(s);
    const size=has?adFmt((adIdx()[id]||{})[s]):adApprox(rec,adSurahSize(rec,s));
    let act;
    if(has)act=`<span class="ad-ok" aria-label="${esc(t('ad_saved_one'))}">${RD_ICO.check}</span><button type="button" class="rd-ib" aria-label="${esc(t('btn_delete'))}" onclick="adAskDelete('${id}',${s})">${RD_ICO.trash}</button>`;
    else if(active)act=`<span class="q-spin small" aria-label="${esc(t('ad_downloading'))}"></span>`;
    else if(queued)act=`<span class="mu" style="font-size:.74rem">${esc(t('ad_queued'))}</span>`;
    else act=`<button type="button" class="rd-ib" aria-label="${esc(t('ad_download'))}" onclick="adStart('${id}',[${s}])">${RD_ICO.down}</button>`;
    return `<div class="list-row static ad-srow" id="adr-${s}"><span class="q-sno">${s}</span><span class="list-body"><span class="list-title">${esc(surahName(s-1))}</span><span class="list-sub ad-sub">${esc(size)}</span></span><span class="ad-act">${act}</span></div>`;
  };
  let list='',lastJ=0;
  if(set.juz){
    for(let s=1;s<=114;s++){
      const j=gtJuzOfAyah(s,1);
      if(j!==lastJ){list+=`<div class="gt-juzh">${esc(t('juz_n',{n:j}))}</div>`;lastJ=j}
      list+=rowFor(s);
    }
  }else for(let s=1;s<=114;s++)list+=rowFor(s);
  const bigBtn=busyHere?'':(left.length?`<button class="bigbtn" onclick="adStart('${id}',[${left.join(',')}])">${esc(have?t('ad_rest',{n:left.length,size:adApprox(rec,leftBytes)}):t('ad_all',{size:adApprox(rec,leftBytes)}))}</button>`:`<div class="card" style="text-align:center;color:var(--ac);font-weight:600">${esc(t('ad_all_done'))}</div>`);
  return `${fpHead(auRecName(rec))}<div class="fp-body" id="adBody">
    <div class="mu" style="margin:2px 4px 10px;font-size:.86rem">${esc(auStyleName(rec))} · ${rec.kbps} kbps${rec.type==='listen'?' · '+esc(t('ad_listen_only')):''}</div>
    <div class="card"><div class="row"><div><b>${esc(t('ad_saved',{n:have,size:adFmt(adBytes(id))}))}</b><div class="mu" style="font-size:.8rem">${esc(t('ad_whole',{size:adApprox(rec,adRecTotal(rec))}))}</div></div></div></div>
    ${busyHere||(DL.state!=='idle'&&DL.rec&&DL.rec!==id)?adProgHtml(rec).replace('class="card ad-prog"','class="card ad-prog" style="margin-top:10px"'):''}
    ${bigBtn}
    ${have&&!busyHere?`<button class="g" style="width:100%;margin-top:10px" onclick="adAskDeleteAll('${id}')">${esc(t('ad_del_all'))}</button>`:''}
    ${rec.type==='ayah'?`<div class="mu" style="margin:10px 4px;font-size:.78rem">${esc(t('ad_ayah_note'))}</div>`:''}
    <div class="list-card" style="margin-top:12px"><button type="button" role="checkbox" aria-checked="${Boolean(set.juz)}" class="rv-opt${set.juz?' on':''}" onclick="adToggleSet('juz')"><span class="list-body"><span class="list-title">${esc(t('ad_by_juz'))}</span></span><span class="rv-chk" aria-hidden="true">${set.juz?'✓':''}</span></button></div>
    <div style="margin-top:10px" class="list-card ad-list">${list}</div>
    <div style="height:30px"></div>
  </div>`;
}
async function adAskDelete(id,s){
  const rec=auRecById(id);if(!rec)return;
  if(!confirm(t('ad_del_one_q',{s:surahName(s-1),r:auRecName(rec)})))return;
  await adDeleteSurah(id,s);adRender(true);
}
async function adAskDeleteAll(id){
  const rec=auRecById(id);if(!rec)return;
  if(!confirm(t('ad_del_all_q',{r:auRecName(rec),size:adFmt(adBytes(id))})))return;
  for(const s of Object.keys(adIdx()[id]||{}))await adDeleteSurah(id,+s);
  adRender(true);
}
