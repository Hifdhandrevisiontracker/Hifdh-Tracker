/* ==========================================================================
   My Companion — Tafsir & word by word (Step 20)
   • Tafsir comes live from QuranEnc.com (one surah at a time), and every surah opened is saved on
     this phone, so it works offline next time. Saved surahs are refreshed after 30 days, so the
     latest version from QuranEnc is used (their terms). The text is shown exactly as published.
   • Word-by-word meanings (English) come from data/wbw-en.json (Quranic Universal Library),
     numbered like the Digital Khatt Mushaf words.
   ========================================================================== */

const TF_CACHE='companion-tafsir-v1';
const TF_API='https://quranenc.com/api/v1/';
/* kind: 'translation' API for Al-Mukhtasar, 'tafsir' API for As-Sa'di. ver = version shown on QuranEnc.com */
const TF_SOURCES=[
  {id:'mukh_ar',key:'arabic_mokhtasar',kind:'translation',lang:'ar',dir:'rtl',name:'tf_mukh_ar',ver:'1.0.0'},
  {id:'mukh_en',key:'english_mokhtasar',kind:'local',file:'data/quran/tafsir-en-v1.json',lang:'en',dir:'ltr',name:'tf_mukh_en',ver:''},   // built in (QuranEnc no longer serves the English edition)
  {id:'mukh_uz',key:'uzbek_mokhtasar',kind:'translation',lang:'uz',dir:'ltr',name:'tf_mukh_uz',ver:'1.0.0',cyr:true},
  {id:'mukh_id',key:'indonesian_mokhtasar',kind:'translation',lang:'id',dir:'ltr',name:'tf_mukh_id',ver:'1.0.0'},
  {id:'saadi_ar',key:'arabic_saadi',kind:'tafsir',lang:'ar',dir:'rtl',name:'tf_saadi_ar',ver:'1.0.0'},
];
const TF_DEF={ar:'mukh_ar',en:'mukh_en',uz:'mukh_uz',ms:'mukh_id'};
function tfCur(){const id=ld('hifdh_tafsir',null);return TF_SOURCES.find(x=>x.id===id)||TF_SOURCES.find(x=>x.id===(TF_DEF[LANG]||'mukh_en'))}
function tfSet(id){sv('hifdh_tafsir',id);if(typeof rdSheetRender==='function'&&$('rdSheetBody'))rdSheetRender()}

const TF_MEM={};                                   // "key/surah" → list of entries
const tfUrl=(src,s)=>`${TF_API}${src.kind}/sura/${src.key}/${s}`;
let TF_LOCAL=null;
async function tfSurah(src,s){
  const k=src.key+'/'+s;
  if(TF_MEM[k])return TF_MEM[k];
  if(src.kind==='local'){                         // whole tafsir in one file shipped with the app (works offline once loaded)
    if(!TF_LOCAL){const r=await fetch(src.file);if(!r.ok)throw new Error(r.status);TF_LOCAL=await r.json();if(!TF_LOCAL||!Array.isArray(TF_LOCAL.t))throw new Error('shape')}
    const out=[];const n=QuranData.Sura[s][1];
    for(let a=1;a<=n;a++){const i=ayahIdx(s,a);let v=TF_LOCAL.t[i];let note='';
      if(typeof v==='number'){const [s2,a2]=ayahRef(v);note=t('tf_with',{ref:s2+':'+a2});v=TF_LOCAL.t[v]}
      else if(TF_LOCAL.g&&TF_LOCAL.g[i]){const g=TF_LOCAL.g[i];const [,b]=ayahRef(g[g.length-1]);note=t('tf_explains',{a:s+':'+a,b:s+':'+b})}
      out.push({aya:String(a),translation:v,footnotes:null,note})}
    TF_MEM[k]=out;return out;
  }
  let cache=null,hit=null;
  try{cache=await caches.open(TF_CACHE);hit=await cache.match(tfUrl(src,s))}catch(_){}
  const old=hit&&(Date.now()-(+hit.headers.get('x-saved')||0)>30*864e5);
  if(hit&&!old){const d=await hit.json();TF_MEM[k]=d.result;return d.result}
  try{
    const res=await fetch(tfUrl(src,s));
    if(!res.ok)throw new Error(res.status);
    const d=await res.json();
    if(!d||!Array.isArray(d.result)||!d.result.length)throw new Error('shape');
    if(cache)cache.put(tfUrl(src,s),new Response(JSON.stringify(d),{headers:{'Content-Type':'application/json','x-saved':String(Date.now())}})).catch(()=>{});
    TF_MEM[k]=d.result;return d.result;
  }catch(e){
    if(hit){const d=await hit.json();TF_MEM[k]=d.result;return d.result}   // offline: an older saved copy is better than nothing
    throw e;
  }
}
/* The parts of a surah's tafsir that belong to one ayah */
function tfForAyah(src,list,a){
  if(src.kind!=='tafsir'){
    const x=list.find(r=>+r.aya===a);
    return x?[{text:x.translation,foot:x.footnotes,label:x.note||''}]:[];
  }
  // As-Sa'di: intro notes (range 0) belong to the next explained ayah; "المقطع" is Qur'an text (shown by the app already)
  const out=[];let pending=[];
  for(const r of list){
    const f=+r.from_aya,to=+r.to_aya;
    if(r.type==='المقطع')continue;
    if(!f&&!to){pending.push(r);continue}
    if(a>=f&&a<=to){out.push(...pending.map(p=>({text:p.text,label:p.type})),{text:r.text,label:f!==to?`${f}–${to}`:''});pending=[]}
    else if(f>a)break;
    else pending=[];
  }
  return out;
}
const tfEsc=s=>esc(String(s||'')).replace(/\n/g,'<br>');
function tfCredit(src){
  return src.kind==='local'?`${t(src.name)} · ${t('tf_publisher')} · ${t('tf_via_qul')}`:`${t(src.name)} · ${t('tf_publisher')} · QuranEnc.com${src.ver?' · V'+src.ver:''}`;
}
/* Body of the Tafsir tab in the ayah sheet */
function tfTabHtml(i){
  const src=tfCur(),[s,a]=ayahRef(i);
  const chips=`<select class="sh-pick" aria-label="${esc(t('rs_tab_tafsir'))}" onchange="tfSet(this.value)">${TF_SOURCES.map(x=>`<option value="${x.id}"${x.id===src.id?' selected':''}>${esc(t(x.name))}</option>`).join('')}</select>`;
  const key=src.key+'/'+s;
  if(!TF_MEM[key]){
    tfSurah(src,s).then(()=>{if(RD_SHEET_I===i&&RD_SHEET_TAB==='tafsir')rdSheetRender()})
      .catch(()=>{const b=$('tfBody');if(b&&RD_SHEET_I===i)b.innerHTML=`<div class="ai-status err">${esc(t('tf_err'))} <button class="linkbtn" onclick="rdSheetRender()">${esc(t('rd_retry'))}</button></div>`});
    return chips+`<div id="tfBody"><div class="rd-sheet-load" aria-busy="true"><div class="q-spin" aria-hidden="true"></div><div class="mu">${esc(t('tf_loading'))}</div></div></div>`;
  }
  const parts=tfForAyah(src,TF_MEM[key],a);
  const body=parts.length?parts.map(p=>`${p.label?`<div class="tf-lbl" dir="${src.dir}">${esc(p.label)}</div>`:''}<div class="tf-text" lang="${src.lang}" dir="${src.dir}">${tfEsc(p.text)}</div>${p.foot?`<div class="tf-foot" dir="${src.dir}">${tfEsc(p.foot)}</div>`:''}`).join('')
    :`<div class="mu" style="margin:12px 0">${esc(t('tf_none'))}</div>`;
  return chips+(src.cyr?`<div class="mu tf-note">${esc(t('tf_cyr_note'))}</div>`:'')+`<div id="tfBody">${body}</div>
    <div class="tf-src mu">${esc(tfCredit(src))}</div>
    ${src.kind==='local'?'':`<button class="g sm" style="margin-top:8px" onclick="tfSaveAll()">⬇️ ${esc(t('tf_save_all'))}</button>`}`;
}
/* Save the whole tafsir (all 114 surahs) for offline reading */
let TF_SAVING=false;
async function tfSaveAll(){
  if(TF_SAVING){toast(t('tf_saving_busy'));return}
  const src=tfCur();TF_SAVING=true;let ok=0;
  for(let s=1;s<=114;s++){
    try{await tfSurah(src,s);ok++}catch(e){}
    if(s%10===0||s===114)toast(t('tf_saving',{n:s}),1500);
  }
  TF_SAVING=false;
  toast(ok===114?t('tf_saved_all',{name:t(src.name)}):t('tf_saved_part',{n:ok}),4000);
}

/* ---------------- Word by word ---------------- */
let WBW=null,WBW_LOAD=null;
function wbwLoad(){
  if(WBW)return Promise.resolve(WBW);
  if(WBW_LOAD)return WBW_LOAD;
  WBW_LOAD=fetch('data/wbw-en.json').then(r=>{if(!r.ok)throw new Error(r.status);return r.json()}).then(d=>{
    if(!d||d.v!==1||!Array.isArray(d.w)||d.w.length!==AYAH_TOTAL)throw new Error('shape');
    WBW=d.w;return WBW;
  });
  WBW_LOAD.catch(()=>{WBW_LOAD=null});
  return WBW_LOAD;
}
const wbwOf=(i,w)=>WBW&&WBW[i]?(WBW[i][w-1]||''):'';
function wbwTabHtml(i){
  if(!WBW||!MUSHAF){
    Promise.all([wbwLoad(),loadMushaf()]).then(()=>{if(RD_SHEET_I===i&&RD_SHEET_TAB==='wbw')rdSheetRender()})
      .catch(()=>{const b=$('wbwBody');if(b)b.innerHTML=`<div class="ai-status err">${esc(t('wbw_err'))}</div>`});
    return `<div id="wbwBody"><div class="rd-sheet-load" aria-busy="true"><div class="q-spin" aria-hidden="true"></div><div class="mu">${esc(t('rd_loading'))}</div></div></div>`;
  }
  const W=dkWordsAll()[i]||[];
  return `<div class="mu" style="font-size:.78rem;margin:0 2px 8px">${gi('sound')} ${esc(t('wa_tab_hint'))}</div><div class="wbw-grid" dir="rtl">${W.map((w,k)=>`<button type="button" class="wbw-cell" onclick="wbwPlay(${i},${k+1},this)"><div class="wbw-ar" lang="ar">${esc(w)}</div><div class="wbw-en" lang="en" dir="ltr">${esc(wbwOf(i,k+1))}</div></button>`).join('')}</div>
    ${waRowHtml(ayahRef(i)[0])}<div class="tf-src mu">${esc(t('wbw_src'))} ${esc(t('wa_src'))}</div>`;
}
/* Tapping a word of the selected ayah: its meaning appears in the ayah menu */
function wbwBubbleLine(){
  const r=rdState();if(!r.wsel)return '';
  if(!WBW){wbwLoad().then(()=>{if(rdState().wsel)rdBubble()}).catch(()=>{});return ''}
  const W=(typeof dkWordsAll==='function'&&dkWordsAll())||[];
  const ar=(W[r.wsel.i]||[])[r.wsel.w-1]||'';
  const m=wbwOf(r.wsel.i,r.wsel.w);
  return `<div class="rd-bub-word"><button type="button" class="wa-btn" aria-label="${esc(t('wa_listen'))}" onclick="wbwPlay(${r.wsel.i},${r.wsel.w},document.querySelector('.rd-sp .w.wsel'))">${gi('sound')}</button><b lang="ar" dir="rtl">${esc(ar)}</b>${m?`<span lang="en" dir="ltr">${esc(m)}</span>`:''}</div>`;
}

/* ---------------- Hear a word (Quran.com word-by-word audio) ---------------- */
const WA_HOST='https://audio.qurancdn.com/wbw/';
let WA=null,WA_EL=null;
const p3=n=>String(n).padStart(3,'0');
function wbwAudioNo(i,w){                 // the Mushaf splits a few words that are one recording (e.g. 37:130)
  if(WBW&&WBW[i]&&w>WBW[i].length)return WBW[i].length;
  return w;
}
function wbwPlay(i,w,el){
  const [s,a]=ayahRef(i);
  if(typeof AU!=='undefined'&&AU.state==='playing'&&typeof auToggle==='function')auToggle();   // pause the recitation
  if(!WA){WA=new Audio();WA.preload='auto';WA.addEventListener('ended',wbwFlashOff);WA.addEventListener('error',()=>{wbwFlashOff();toast(t(navigator.onLine===false?'wa_offline_tip':'wbw_audio_err'),4500)})}
  wbwFlashOff();
  const go=()=>{
    WA.src=WA_HOST+`${p3(s)}_${p3(a)}_${p3(wbwAudioNo(i,w))}.mp3`;
    waKeep(WA.src);
    if(el){el.classList.add('wplay');WA_EL=el}
    WA.play().catch(e=>{if(e&&e.name!=='AbortError'&&e.name!=='NotSupportedError'){wbwFlashOff();toast(t(navigator.onLine===false?'wa_offline_tip':'wbw_audio_err'),4500)}});
  };
  if(!WBW)wbwLoad().then(go,go);else go();
}
function wbwFlashOff(){if(WA_EL){WA_EL.classList.remove('wplay');WA_EL=null}}

/* ---------------- Word audio offline ----------------
   Played words are kept automatically; a whole surah can be saved from the Word by word tab.
   Files go in the same phone storage as downloaded recitations ("companion-audio-v1"), which the
   offline helper (sw.js) already serves without internet and never deletes on app updates. */
const WA_CACHE='companion-audio-v1', WA_KEY='hifdh_wa_dl', WA_AVG=50*1024;
const waIdx=()=>{const o=ld(WA_KEY,{});return (o&&typeof o==='object')?o:{}};
const waUrl=(s,a,w)=>WA_HOST+`${p3(s)}_${p3(a)}_${p3(w)}.mp3`;
function waSurahUrls(s){
  const out=[];const n=QuranData.Sura[s][1];
  for(let a=1;a<=n;a++){const i=ayahIdx(s,a),c=(WBW&&WBW[i]?WBW[i].length:0);for(let w=1;w<=c;w++)out.push(waUrl(s,a,w))}
  return out;
}
async function waKeep(url){              // keep a word that was just played (small, ~50 KB)
  try{const c=await caches.open(WA_CACHE);if(!(await c.match(url)))await c.add(url)}catch(_){}
}
let WA_BUSY=null;
async function waSaveSurah(s){
  if(WA_BUSY){toast(t('wa_busy'));return}
  try{await wbwLoad()}catch(e){toast(t('wbw_err'));return}
  const urls=waSurahUrls(s);if(!urls.length)return;
  try{                                   // enough room on the phone? (needs the size plus a little spare)
    if(navigator.storage&&navigator.storage.estimate){const e=await navigator.storage.estimate();const free=(e.quota||0)-(e.usage||0);
      if(e.quota&&free<urls.length*WA_AVG*1.2){toast(t('wa_no_space',{size:waFmt(urls.length*WA_AVG)}),5000);return}}
    if(navigator.storage&&navigator.storage.persist)navigator.storage.persist();
  }catch(_){}
  WA_BUSY={s,done:0,n:urls.length};waRefresh();
  let bytes=0,fail=0,c;
  try{c=await caches.open(WA_CACHE)}catch(e){WA_BUSY=null;toast(t('wa_fail'));return}
  let k=0;
  const worker=async()=>{
    while(k<urls.length&&WA_BUSY){
      const u=urls[k++];
      try{
        let hit=await c.match(u);
        if(!hit){const r=await fetch(u);if(!r.ok)throw 0;await c.put(u,r.clone());hit=r}
        bytes+=+(hit.headers.get('content-length')||WA_AVG);
      }catch(_){fail++}
      if(WA_BUSY){WA_BUSY.done++;if(WA_BUSY.done%25===0)waRefresh()}
    }
  };
  await Promise.all([worker(),worker(),worker(),worker()]);
  const stopped=!WA_BUSY;WA_BUSY=null;
  if(!stopped&&fail<=Math.max(2,urls.length*0.01)){const o=waIdx();o[s]=bytes;sv(WA_KEY,o);toast(t('wa_saved',{name:surahName(s-1)}),3500)}
  else if(!stopped)toast(t('wa_partial',{n:fail}),5000);
  waRefresh();
}
function waStop(){WA_BUSY=null;waRefresh()}
async function waRemove(s){
  try{await wbwLoad();const c=await caches.open(WA_CACHE);await Promise.all(waSurahUrls(s).map(u=>c.delete(u)))}catch(_){}
  const o=waIdx();delete o[s];sv(WA_KEY,o);toast(t('wa_removed'));waRefresh();
}
const waFmt=b=>b>=1048576?(b/1048576).toFixed(b>=10485760?0:1)+' MB':Math.max(1,Math.round(b/1024))+' KB';
/* The save / remove row under the Word by word tab */
function waRowHtml(s){
  const saved=waIdx()[s];
  if(WA_BUSY&&WA_BUSY.s===s)return `<div class="wa-row" id="waRow"><span class="mu">${esc(t('wa_saving',{a:WA_BUSY.done,b:WA_BUSY.n}))}</span><button class="g sm" onclick="waStop()">${esc(t('wa_stop'))}</button></div>`;
  if(saved)return `<div class="wa-row" id="waRow"><span class="mu">✓ ${esc(t('wa_is_saved',{name:surahName(s-1),size:waFmt(saved)}))}</span><button class="g sm" onclick="waRemove(${s})">${esc(t('wa_remove'))}</button></div>`;
  const n=WBW?waSurahUrls(s).length:0;
  return `<div class="wa-row" id="waRow"><span class="mu">${esc(t('wa_offline_q',{name:surahName(s-1),n,size:waFmt(n*WA_AVG)}))}</span><button class="g sm" onclick="waSaveSurah(${s})">⬇️ ${esc(t('wa_save'))}</button></div>`;
}
function waRefresh(){
  const el=document.getElementById('waRow');
  if(el&&RD_SHEET_I!=null){const [s]=ayahRef(RD_SHEET_I);el.outerHTML=waRowHtml(s)}
}
