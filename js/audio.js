/* ==========================================================================
   My Companion — Qur'an audio (Step 14)
   • 17 reciters. Three kinds:
       ayah    one small file per ayah (best for repeating)
       surah   one file per surah + the start/end time of every ayah (highlight follows; repeat works too)
       listen  one file per surah, no ayah times (listen only)
   • Player bar, play settings (From / To, repeat, speed), reciter list
   • Downloaded audio (audio-dl.js) is played from the phone by the service worker, so it works offline
   Audio files come from the free Qur'an audio servers (Quran.com / Tarteel / QuranicAudio).
   ========================================================================== */

const AU_KEY='hifdh_audio2';
const AU_SPEEDS=[0.75,1,1.25];
const AU_REPS=[0,1,2,3,5,7,10];               // 0 = ∞
const AU_STYLE={'Murattal':'au_st_murattal','Muallim (teaching)':'au_st_muallim','Streaming':'au_st_streaming','Murattal (1444H)':'au_st_1444','With children (repeat)':'au_st_kids','Taraweeh':'au_st_taraweeh'};
const pad3=n=>String(n).padStart(3,'0');

const AU={
  data:null, load:null, err:null, tim:{}, timLoad:{},
  rec:null, speed:1, eachN:1, setN:1, only:false,        // saved settings
  from:0, to:AYAH_TOTAL-1, runSet:1, contin:false, setDone:0, eachDone:0,
  state:'idle',                                          // idle | loading | playing | paused
  cur:null,                                              // ayah being played (position in the sequence)
  hl:null,                                               // ayah to highlight (null when we have no time for it)
  fileKey:'', el:null, pre:null, timer:null, tok:0, pf:null, pt:null
};
(function(){
  const S=ld(AU_KEY,null)||{};
  AU.rec=typeof S.rec==='string'?S.rec:'afasy';
  AU.speed=AU_SPEEDS.includes(S.speed)?S.speed:1;
  AU.eachN=AU_REPS.includes(S.eachN)?S.eachN:1;
  AU.setN=AU_REPS.includes(S.setN)?S.setN:1;
  AU.only=Boolean(S.only);
})();
const auSave=()=>sv(AU_KEY,{rec:AU.rec,speed:AU.speed,eachN:AU.eachN,setN:AU.setN,only:AU.only});

/* ---------------------------- Data -------------------------------------------- */
function auInit(){
  if(AU.data)return Promise.resolve(AU.data);
  if(AU.load)return AU.load;
  AU.load=fetch('data/audio/reciters.json').then(r=>{if(!r.ok)throw new Error('http');return r.json()}).then(d=>{
    if(!d||!Array.isArray(d.reciters)||!d.reciters.length||!Array.isArray(d.chars)||d.chars.length!==114)throw new Error('shape');
    AU.data=d;
    if(!d.reciters.some(x=>x.id===AU.rec))AU.rec=d.reciters[0].id;
    return d;
  }).catch(e=>{AU.load=null;AU.err=e;throw e});
  return AU.load;
}
const auList=()=>AU.data?AU.data.reciters:[];
const auRecById=id=>auList().find(x=>x.id===id)||null;
const auRec=()=>auRecById(AU.rec);
const auRecName=r=>r?(LANG==='ar'&&r.ar?r.ar:r.en):'';
const auStyleName=r=>{const k=AU_STYLE[r.style];return k?t(k):r.style};
function auReciterName(){const r=auRec();return r?auRecName(r):'…'}
function auTimes(rec){                      // ayah start/end times of a "surah" reciter
  if(AU.tim[rec.id])return Promise.resolve(AU.tim[rec.id]);
  if(AU.timLoad[rec.id])return AU.timLoad[rec.id];
  AU.timLoad[rec.id]=fetch('data/audio/t-'+rec.id+'.json').then(r=>{if(!r.ok)throw new Error('http');return r.json()}).then(d=>{
    if(!d||!d.t||!d.t['114'])throw new Error('shape');
    AU.tim[rec.id]=d.t;return d.t;
  });
  AU.timLoad[rec.id].catch(()=>{delete AU.timLoad[rec.id]});
  return AU.timLoad[rec.id];
}
/* [from,to] in milliseconds inside the surah file, or null if this ayah has no time */
function auTiming(rec,i){
  const T=AU.tim[rec.id];if(!T)return null;
  const [s,a]=ayahRef(i),arr=T[s];
  if(!arr)return null;
  const f=arr[(a-1)*2],e=arr[(a-1)*2+1];
  return (f==null||f<0||e==null||e<0)?null:[f,e];
}
function auUrlAyah(rec,i){const [s,a]=ayahRef(i);return rec.base+pad3(s)+pad3(a)+'.mp3'}
function auUrlSurah(rec,s){return rec.tpl.replace('{n3}',pad3(s)).replace('{n}',String(s))}

/* ---------------------------- Audio element ----------------------------------- */
function auEl(){
  if(AU.el)return AU.el;
  const e=new Audio();
  e.crossOrigin='anonymous';e.preload='auto';e.setAttribute('playsinline','');
  e.addEventListener('ended',auOnEnded);
  e.addEventListener('error',auOnError);
  e.addEventListener('waiting',()=>{if(AU.state==='playing'){AU.state='loading';rdOnAudio()}});
  e.addEventListener('playing',()=>{if(AU.state==='loading'||AU.state==='paused'){AU.state='playing';rdOnAudio()}});
  AU.el=e;
  return e;
}
function auSetRate(e){e.defaultPlaybackRate=AU.speed;e.playbackRate=AU.speed;try{e.preservesPitch=true}catch(_){}}

/* ---------------------------- Starting ---------------------------------------- */
const auFirstVisible=()=>{
  const r=rdState();
  if(r.sel!=null)return r.sel;
  const v=rdVisibleAyahIdx();
  return v.length?v[0]:0;
};
const auSurahEnd=s=>QuranData.Sura[s][0]+QuranData.Sura[s][1]-1;

/* opts: {from,to,only,runSet} from the settings panel; nothing = "play from here onward" */
async function auPlayAyah(i,opts){
  try{await auInit()}catch(e){toast(t('au_err_data'));return}
  const rec=auRec();if(!rec)return;
  if(rec.type==='surah'){try{await auTimes(rec)}catch(e){toast(t('au_err_data'));return}}
  const tok=++AU.tok;
  if(opts&&opts.from!=null){AU.from=opts.from;AU.to=opts.to;AU.only=!!opts.only;AU.runSet=opts.runSet}
  else{AU.from=i;AU.to=AYAH_TOTAL-1;AU.only=false;AU.runSet=1}
  AU.contin=false;AU.setDone=0;AU.eachDone=0;
  AU.cur=i;
  if(rec.type==='listen')toast(t('au_listen_note'));
  if(tok!==AU.tok)return;
  rdSelectNone();
  auStartCur();
}
function rdSelectNone(){const r=rdState();if(r.sel!=null||r.wsel){r.sel=null;r.selTo=null;r.wsel=null;rdBubbleHide();}}
function auStartCur(){
  const rec=auRec(),e=auEl(),i=AU.cur;
  if(!rec||i==null)return;
  const [s,a]=ayahRef(i);
  clearInterval(AU.timer);AU.timer=null;
  auSetRate(e);
  AU.state='loading';
  if(rec.type==='ayah'){
    AU.fileKey='';AU.hl=i;
    e.src=auUrlAyah(rec,i);
    e.play().catch(auPlayErr);
    // get the next ayah ready so there is no gap
    if(i<AYAH_TOTAL-1){
      if(!AU.pre){AU.pre=new Audio();AU.pre.crossOrigin='anonymous';AU.pre.preload='auto'}
      AU.pre.src=auUrlAyah(rec,i+1);
    }
  }else if(rec.type==='surah'){
    const tm=auTiming(rec,i);
    AU.hl=tm?i:null;
    auLoadSurah(rec,s,auSeekMs(rec,i));
    e.play().catch(auPlayErr);
    AU.timer=setInterval(auTick,50);
  }else{
    AU.hl=null;
    auLoadSurah(rec,s,0);
    e.play().catch(auPlayErr);
  }
  auMedia(rec,s,a);
  rdOnAudio();
}
/* where to start inside the surah file for ayah i (an ayah without a time starts after the one before it) */
function auSeekMs(rec,i){
  const tm=auTiming(rec,i);
  if(tm)return tm[0];
  const [s]=ayahRef(i),first=QuranData.Sura[s][0];
  for(let k=i-1;k>=first;k--){const p=auTiming(rec,k);if(p)return p[1]}
  return 0;
}
function auLoadSurah(rec,s,startMs){
  const e=auEl(),key=rec.id+':'+s;
  if(AU.fileKey===key&&e.readyState>=1){e.currentTime=startMs/1000;return}
  AU.fileKey=key;
  e.src=auUrlSurah(rec,s);
  const once=()=>{e.removeEventListener('loadedmetadata',once);try{e.currentTime=startMs/1000}catch(_){}};
  e.addEventListener('loadedmetadata',once);
}
function auPlayErr(err){
  if(err&&err.name==='AbortError')return;            // a newer play() replaced this one
  auFail();
}
function auFail(){
  const rec=auRec();
  AU.state='paused';clearInterval(AU.timer);AU.timer=null;
  if(!ofOffer())toast(navigator.onLine===false?t('au_err_offline'):t('au_err_play'),4200);
  rdOnAudio();
}
function auOnError(){
  const e=AU.el;
  if(!e||!e.src||AU.state==='idle')return;
  auFail();
}

/* ---------------------------- Moving on --------------------------------------- */
function auAdvance(){
  AU.eachDone++;
  if(AU.eachN===0||AU.eachDone<AU.eachN)return AU.cur;           // say it again
  AU.eachDone=0;
  if(AU.cur<AU.to)return AU.cur+1;
  if(AU.contin)return null;
  AU.setDone++;
  if(AU.runSet===0||AU.setDone<AU.runSet)return AU.from;          // do the whole set again
  if(AU.only||AU.to>=AYAH_TOTAL-1)return null;
  AU.contin=true;AU.to=AYAH_TOTAL-1;                               // carry on to the end of the Qur'an
  return AU.cur+1;
}
function auPassEnd(){
  const rec=auRec();
  if(rec.type==='listen'){
    const [s]=ayahRef(AU.cur);
    if(SL.end&&slAtEnd(auSurahEnd(s),-1))return;
    if(s>=114){auStop();return}
    AU.cur=QuranData.Sura[s+1][0];
    auStartCur();return;
  }
  const prev=AU.cur,prevS=ayahRef(prev)[0];
  const n=auAdvance();
  if(slAtEnd(prev,n))return;
  if(n==null){auStop();return}
  AU.cur=n;
  const ns=ayahRef(n)[0];
  if(rec.type==='ayah'||ns!==prevS||n!==prev+1){auStartCur();return}
  AU.hl=auTiming(rec,n)?n:null;                                     // same file, next ayah: just move the highlight
  rdOnAudio();
  auMedia(rec,ns,ayahRef(n)[1]);
}
function auOnEnded(){
  if(AU.state==='idle')return;
  const rec=auRec();
  if(rec.type==='surah'&&AU.cur!=null){AU.cur=auSurahEnd(ayahRef(AU.cur)[0])}   // the surah file is over: treat it as the surah's last ayah done
  auPassEnd();
}
function auTick(){
  const e=AU.el,rec=auRec();
  if(!e||!rec||rec.type!=='surah'||AU.state==='idle'||AU.state==='paused'||AU.cur==null)return;
  if(e.seeking||e.readyState<2)return;
  const t0=e.currentTime*1000,tm=auTiming(rec,AU.cur);
  if(tm){
    if(t0>=tm[1]-10)auPassEnd();
    return;
  }
  // an ayah without a time (a few surahs of one reciter): follow the file until the next timed ayah
  const [s]=ayahRef(AU.cur),last=auSurahEnd(s);
  for(let m=AU.cur+1;m<=last;m++){
    const nt=auTiming(rec,m);
    if(nt){if(t0>=nt[0]-40){AU.cur=m;AU.hl=m;rdOnAudio()}return}
  }
}

/* ---------------------------- Controls ---------------------------------------- */
function auStop(){
  AU.tok++;
  clearInterval(AU.timer);AU.timer=null;
  if(AU.el){try{AU.el.pause()}catch(_){}}
  AU.state='idle';AU.cur=null;AU.hl=null;AU.eachDone=0;AU.setDone=0;AU.contin=false;
  try{if(navigator.mediaSession)navigator.mediaSession.playbackState='none'}catch(_){}
  rdOnAudio();
}
function auToggle(){
  if(AU.state==='idle'){auPlayAyah(auFirstVisible());return}
  const e=auEl();
  if(AU.state==='paused'){
    AU.state='loading';
    const rec=auRec();
    if(rec&&rec.type==='surah'&&!AU.timer)AU.timer=setInterval(auTick,50);
    e.play().catch(auPlayErr);
    rdOnAudio();
  }else{
    e.pause();AU.state='paused';rdOnAudio();
  }
}
function auPrev(){auStep(-1)}
function auNext(){auStep(1)}
function auStep(d){
  const rec=auRec();
  if(AU.state==='idle'||AU.cur==null){auPlayAyah(auFirstVisible());return}
  AU.eachDone=0;
  if(rec&&rec.type==='listen'){
    const [s]=ayahRef(AU.cur),n=Math.min(114,Math.max(1,s+d));
    AU.cur=QuranData.Sura[n][0];auStartCur();return;
  }
  const n=Math.min(AYAH_TOTAL-1,Math.max(0,AU.cur+d));
  if(n===AU.cur)return;
  AU.cur=n;
  if(n<AU.from)AU.from=n;
  if(n>AU.to)AU.to=n;
  auStartCur();
}
function auCycleRepeat(){
  const seq=[1,2,3,0];
  const k=seq.indexOf(AU.eachN);
  AU.eachN=seq[(k+1)%seq.length];
  AU.eachDone=0;auSave();
  toast(AU.eachN===0?t('au_each_inf'):(AU.eachN===1?t('au_each_off'):t('au_each_n',{n:AU.eachN})));
  rdOnAudio();
}
function auCycleSpeed(){
  const k=AU_SPEEDS.indexOf(AU.speed);
  AU.speed=AU_SPEEDS[(k+1)%AU_SPEEDS.length];auSave();
  if(AU.el)auSetRate(AU.el);
  rdOnAudio();
}
function auMedia(rec,s,a){
  try{
    if(!navigator.mediaSession||typeof MediaMetadata==='undefined')return;
    const ms=navigator.mediaSession;
    ms.metadata=new MediaMetadata({title:`${surahName(s-1)} ${rec.type==='listen'?'':s+':'+a}`.trim(),artist:auRecName(rec),album:'My Companion'});
    ms.playbackState='playing';
    ms.setActionHandler('play',()=>{if(AU.state==='paused')auToggle()});
    ms.setActionHandler('pause',()=>{if(AU.state!=='paused')auToggle()});
    ms.setActionHandler('previoustrack',auPrev);
    ms.setActionHandler('nexttrack',auNext);
    ms.setActionHandler('stop',auStop);
  }catch(_){}
}
/* Called from the reciter list / downloads: pick a reciter (and carry on where we were if it was playing) */
function auSetReciter(id){
  const rec=auRecById(id);if(!rec)return;
  const wasI=(AU.state!=='idle')?(AU.cur!=null?AU.cur:null):null;
  const keep={from:AU.from,to:AU.to,only:AU.only,runSet:AU.runSet};
  AU.rec=id;auSave();
  if(wasI!=null){
    const ps=AU.state==='paused';
    auPlayAyah(wasI,keep).then(()=>{if(ps)auToggle()});
  }else rdOnAudio();
}

/* ---------------------------- Player bar -------------------------------------- */
function auRenderBar(){
  const el=$('rdPlayer');if(!el)return;
  const rec=auRec(),st=AU.state;
  const ref=AU.cur!=null?(()=>{const [s,a]=ayahRef(AU.cur);return rec&&rec.type==='listen'?surahName(s-1):`${surahName(s-1)} ${s}:${a}`})():'';
  const spin=st==='loading';
  const b=(fn,ico,label,cls)=>`<button type="button" class="${cls||''}" aria-label="${esc(label)}" onclick="${fn}">${ico}</button>`;
  const rep=AU.eachN===1?'':`<i class="badge">${AU.eachN===0?'∞':AU.eachN}</i>`;
  el.innerHTML=`<div class="rd-pl-top">
      <button type="button" class="rd-pl-rec" onclick="auOpenReciters()"><span>${esc(rec?auRecName(rec):t('au_reciter'))}</span><i aria-hidden="true">▾</i></button>
      <span class="rd-pl-pos" aria-live="polite">${SL.at||SL.end?`<i class="sl-pos">${gi('moon')} ${esc(slText())}</i>`:''}${esc(ref)}</span>
    </div>
    <div class="rd-pl-row">
      ${b('auStop()',RD_ICO.stop,t('au_stop'),st==='idle'?'dim':'')}
      ${b('auPrev()',RD_ICO.prev,t('au_prev'))}
      <button type="button" class="play${spin?' spin':''}" aria-label="${esc(st==='playing'||st==='loading'?t('au_pause'):t('au_play'))}" onclick="auToggle()">${st==='playing'||st==='loading'?RD_ICO.pause:RD_ICO.play}</button>
      ${b('auNext()',RD_ICO.next,t('au_next'))}
      <button type="button" class="${AU.eachN===1?'dim':'on'}" aria-label="${esc(t('au_each'))}" onclick="auCycleRepeat()">${RD_ICO.repeat}${rep}</button>
      <button type="button" class="spd${AU.speed===1?' dim':' on'}" aria-label="${esc(t('au_speed'))}" onclick="auCycleSpeed()">${AU.speed}×</button>
      ${rtDlBtn('page')}
      ${b('auOpenPanel()',RD_ICO.gear,t('au_settings'))}
    </div>`;
  if(typeof rdTestPlayUpd==='function')rdTestPlayUpd();
  wkSync();
}

/* ---------------------------- Play settings panel ----------------------------- */
function auOpts(vals,sel,fmt){return vals.map(v=>`<option value="${v}"${String(v)===String(sel)?' selected':''}>${esc(fmt?fmt(v):v)}</option>`).join('')}
const auSurahOpts=sel=>auOpts(Array.from({length:114},(_,i)=>i+1),sel,s=>s+'. '+surahName(s-1));
const auAyahOpts=(s,sel)=>auOpts(Array.from({length:QuranData.Sura[s][1]},(_,i)=>i+1),sel);
const auRepFmt=v=>v===0?'∞':String(v);
async function auOpenPanel(){
  try{await auInit()}catch(e){toast(t('au_err_data'));return}
  const rec=auRec();
  const playing=AU.state!=='idle'&&AU.pf!=null;
  const i0=playing?AU.pf:auFirstVisible(),[s0,a0]=ayahRef(i0);
  const j0=playing?AU.pt:auSurahEnd(s0),[s1,a1]=ayahRef(j0);
  const listen=rec&&rec.type==='listen';
  const dis=listen?' disabled':'';
  rdSheet(`${rdSheetHead(t('au_settings'))}
    <button type="button" class="list-row" style="margin-top:12px" onclick="auOpenReciters()"><span class="rv-ico" aria-hidden="true">${gi('headphones')}</span><span class="list-body"><span class="list-title">${esc(t('au_reciter'))}</span><span class="list-sub">${esc(rec?auRecName(rec)+' · '+auStyleName(rec):'')}</span></span><span class="chev">›</span></button>
    ${listen?`<div class="mu" style="margin:10px 2px;font-size:.84rem">${esc(t('au_listen_note'))}</div>`:''}
    <div class="au-grid">
      <div class="au-lbl">${esc(t('au_from'))}</div>
      <select id="auFs"${dis} onchange="auPanelSurah('F')" aria-label="${esc(t('au_from'))}">${auSurahOpts(s0)}</select>
      <select id="auFa"${dis} aria-label="${esc(t('au_from'))}">${auAyahOpts(s0,a0)}</select>
      <div class="au-lbl">${esc(t('au_to'))}</div>
      <select id="auTs"${dis} onchange="auPanelSurah('T')" aria-label="${esc(t('au_to'))}">${auSurahOpts(s1)}</select>
      <select id="auTa"${dis} aria-label="${esc(t('au_to'))}">${auAyahOpts(s1,a1)}</select>
    </div>
    <div class="au-grid2">
      <label for="auSet">${esc(t('au_set'))}</label><select id="auSet"${dis}>${auOpts(AU_REPS,AU.setN,auRepFmt)}</select>
      <label for="auEach">${esc(t('au_each'))}</label><select id="auEach"${dis}>${auOpts(AU_REPS,AU.eachN,auRepFmt)}</select>
      <label for="auSpd">${esc(t('au_speed'))}</label><select id="auSpd">${auOpts(AU_SPEEDS,AU.speed,v=>v+'×')}</select>
    </div>
    <label class="au-chk"><input type="checkbox" id="auOnly"${AU.only?' checked':''}${dis}> <span>${esc(t('au_only'))}</span></label>
    <div class="mu" style="margin:2px 2px 12px;font-size:.78rem">${esc(t('au_only_sub'))}</div>
    <button class="bigbtn" onclick="auApply()">${esc(t('au_apply'))}</button>
    ${slHtml()}
    <button type="button" class="list-row" style="margin-top:12px" onclick="closeModal();openAudioManager()"><span class="rv-ico" aria-hidden="true">${RD_ICO.down}</span><span class="list-body"><span class="list-title">${esc(t('ad_title'))}</span><span class="list-sub">${esc(t('ad_menu_sub'))}</span></span><span class="chev">›</span></button>`,t('au_settings'));
}
function auPanelSurah(w){
  const s=+$('au'+w+'s').value,sel=$('au'+w+'a');
  sel.innerHTML=auAyahOpts(s,w==='T'?QuranData.Sura[s][1]:1);
}
function auApply(){
  const f=ayahIdx(+$('auFs').value,+$('auFa').value),to=ayahIdx(+$('auTs').value,+$('auTa').value);
  if(f>to){toast(t('au_range_bad'));return}
  AU.setN=+$('auSet').value;AU.eachN=+$('auEach').value;AU.speed=+$('auSpd').value;AU.only=$('auOnly').checked;
  auSave();
  AU.pf=f;AU.pt=to;
  closeModal();
  if(AU.el)auSetRate(AU.el);
  auPlayAyah(f,{from:f,to,only:AU.only,runSet:AU.setN});
}

/* ---------------------------- Reciter list ------------------------------------ */
async function auOpenReciters(){
  try{await auInit()}catch(e){toast(t('au_err_data'));return}
  const groups=[['ayah','au_g_ayah','au_g_ayah_sub'],['surah','au_g_surah','au_g_surah_sub'],['listen','au_g_listen','au_g_listen_sub']];
  const row=r=>{
    const on=r.id===AU.rec;
    const dl=(typeof adCount==='function')?adCount(r.id):0;
    const sub=`${auStyleName(r)} · ${r.kbps} kbps${dl?' · '+t('au_dl_count',{n:dl}):''}`;
    return `<button type="button" role="radio" aria-checked="${on}" class="rv-opt${on?' on':''}" onclick="auPickReciter('${r.id}')">
      <span class="au-radio${on?' on':''}" aria-hidden="true"></span>
      <span class="list-body"><span class="list-title">${esc(auRecName(r))}</span><span class="list-sub">${esc(sub)}</span></span></button>`;
  };
  const [cs]=ayahRef(auFirstVisible()),sn=surahName(cs-1);
  const here=(typeof adHas==='function')?auList().filter(r=>adHas(r.id,cs)):[];
  const hereHtml=`<div class="sec-lbl" style="margin-top:12px">${esc(t('au_dl_here',{s:sn}))}</div>`+(here.length
    ?`<div class="list-card" role="radiogroup">${here.map(row).join('')}</div>`
    :`<div class="mu" style="font-size:.84rem;margin:2px 2px 4px">${esc(t('au_dl_none',{s:sn}))}</div>`);
  rdSheet(`${rdSheetHead(t('au_reciter'))}
    ${hereHtml}
    ${groups.map(([ty,k,ks])=>`<div class="sec-lbl" style="margin-top:14px">${esc(t(k))}</div><div class="mu" style="font-size:.78rem;margin:-2px 2px 6px">${esc(t(ks))}</div>
      <div class="list-card" role="radiogroup">${auList().filter(r=>r.type===ty).map(row).join('')}</div>`).join('')}
    <button type="button" class="list-row" style="margin-top:14px" onclick="closeModal();openAudioManager()"><span class="rv-ico" aria-hidden="true">${RD_ICO.down}</span><span class="list-body"><span class="list-title">${esc(t('ad_title'))}</span><span class="list-sub">${esc(t('ad_menu_sub'))}</span></span><span class="chev">›</span></button>`,t('au_reciter'));
}
function auPickReciter(id){closeModal();auSetReciter(id)}

/* Start loading the reciter list early (it is tiny) so the first tap on Play is quick */
if(typeof window!=='undefined')setTimeout(()=>{auInit().catch(()=>{})},1500);
