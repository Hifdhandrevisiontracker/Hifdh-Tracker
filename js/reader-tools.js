/* ==========================================================================
   My Companion — reading tools for the Mushaf
   • Download button: the surah on the page, in the chosen reciter (player bar, surah info, Go to). Files: audio-dl.js
   • Back to my page after a jump · screen stays on while reading or listening
   • Sleep timer · help when a recitation is not saved and there is no internet
   ========================================================================== */

/* ---------------------------- Download button --------------------------------- */
/* state of a group of surahs for the chosen reciter: none | run | wait | pause | ok */
function rtDlState(list){
  const id=AU.rec;
  if(!list.length)return {k:'none'};
  const mine=DL.state!=='idle'&&DL.rec===id;
  if(mine){
    const q=list.filter(s=>DL.q.includes(s));
    if(q.length){
      if(DL.state==='paused')return {k:'pause',s:q[0]};
      const s=q.find(x=>x===DL.cur);
      if(!s)return {k:'wait',s:q[0]};
      const rec=auRecById(id),tot=rec?adSurahSize(rec,s):0;
      return {k:'run',s,p:tot?Math.min(99,Math.round(DL.curBytes/tot*100)):0};
    }
  }
  return {k:list.every(s=>adHas(id,s))?'ok':'none',s:list[0]};
}
function rtDlInner(st){
  if(st.k==='run')return `<span class="dl-ring" style="--p:${st.p}"></span><small class="dl-pct">${st.p}%</small>`;
  if(st.k==='wait')return '<span class="dl-ring" style="--p:0"></span>';
  if(st.k==='pause')return `<span class="dl-ring" style="--p:0"></span><span class="dl-mid">${RD_ICO.pause}</span>`;
  return st.k==='ok'?RD_ICO.saved:RD_ICO.down;
}
const rtDlText=st=>st.k==='ok'?t('ad_btn_ok'):st.k==='run'?st.p+'%':st.k==='wait'?t('ad_queued'):st.k==='pause'?t('ad_paused'):t('ad_download');
function rtDlLabel(list,st){
  const s=list.map(x=>surahName(x-1)).join(' · ');
  return {ok:t('ad_btn_ok_l',{s}),run:t('ad_btn_run_l',{s,p:st.p}),wait:s+': '+t('ad_queued'),pause:s+': '+t('ad_paused')}[st.k]||t('ad_btn_l',{s});
}
/* list = surah numbers, or 'page' for whatever is on the screen. txt = also show a word next to the icon */
function rtDlBtn(list,cls,txt){
  const ss=rtDlList(list),st=rtDlState(ss);
  return `<button type="button" class="dl-b ${cls||''} ${st.k}" data-adb="${list==='page'?'page':ss.join(',')}"${txt?' data-txt="1"':''} aria-label="${esc(rtDlLabel(ss,st))}" onclick="rtDlTap(this.dataset.adb)">${rtDlBody(st,txt)}</button>`;
}
const rtDlBody=(st,txt)=>`<span class="dl-i">${rtDlInner(st)}</span>${txt?`<span>${esc(rtDlText(st))}</span>`:''}`;
const rtDlList=v=>v==='page'?[...new Set(rdPagesOfUnit(rdUnitOf(rdState().page)).flatMap(rdSurahsOn))]:String(v).split(',').map(Number).filter(Boolean);
/* every download button on the screen follows the download (called by audio-dl.js) */
function rtDlSync(){
  document.querySelectorAll('[data-adb]').forEach(b=>{
    const ss=rtDlList(b.dataset.adb),st=rtDlState(ss),sig=ss.join()+st.k+(st.p||0);
    if(b.__sig===sig)return;
    b.__sig=sig;
    b.classList.remove('none','run','wait','pause','ok');b.classList.add(st.k);
    b.setAttribute('aria-label',rtDlLabel(ss,st));
    b.innerHTML=rtDlBody(st,b.dataset.txt);
  });
  if(document.getElementById('rtDlProg'))rtDlSheet();
}
async function rtDlTap(v){
  try{await auInit()}catch(e){toast(t('au_err_data'));return}
  const list=rtDlList(v);
  if(list.length>1){rtDlPick(list);return}
  const s=list[0],st=rtDlState([s]);
  if(st.k==='ok')return rtDlDelete(s);
  if(st.k!=='none')return rtDlSheet();
  adStart(AU.rec,[s]);
}
async function rtDlDelete(s){await adAskDelete(AU.rec,s);rtDlSync()}
/* more than one surah on the page: ask which one */
function rtDlPick(list){
  const rec=auRec();
  rdSheet(`${rdSheetHead(t('ad_pick'))}
    <div class="mu" style="margin:8px 2px 10px;font-size:.84rem">${esc(auRecName(rec))}</div>
    <div class="list-card">${list.map(s=>`<div class="list-row static"><span class="q-sno">${s}</span><span class="list-body"><span class="list-title">${esc(surahName(s-1))}</span><span class="list-sub">${esc(adApprox(rec,adSurahSize(rec,s)))}</span></span>${rtDlBtn([s],'',true)}</div>`).join('')}</div>`,t('ad_pick'));
}
/* progress with Pause / Resume / Cancel */
function rtDlSheet(){
  const rec=auRecById(DL.rec);
  if(!rec||DL.state==='idle'){if(document.getElementById('rtDlProg'))closeModal();return}
  const html=adProgHtml(rec).replace('id="adProg"','');
  const box=document.getElementById('rtDlProg');
  if(box){box.innerHTML=html;return}
  rdSheet(`${rdSheetHead(t('ad_title'))}<div class="mu" style="margin:8px 2px 0;font-size:.84rem">${esc(auRecName(rec))}</div><div id="rtDlProg" style="margin-top:10px">${html}</div>
    <button type="button" class="list-row" style="margin-top:10px" onclick="closeModal();openAudioManager()"><span class="rv-ico" aria-hidden="true">${RD_ICO.down}</span><span class="list-body"><span class="list-title">${esc(t('ad_all_recs'))}</span></span><span class="chev">›</span></button>`,t('ad_title'));
}

/* ---------------------------- Back to my page ---------------------------------- */
const RB_TURNS=5;                                    // after this many page turns the new place is "my page"
function rbJump(from,to){
  const r=rdState();
  if(rdUnitOf(from)===rdUnitOf(to))return;
  if(r.back&&rdUnitOf(r.back.p)===rdUnitOf(to)){r.back=null;return}   // came back by another way
  if(!r.back||r.back.n>0)r.back={p:from,n:0};        // several jumps in a row still lead back to the page you were reading
}
function rbTurn(){
  const r=rdState();if(!r.back)return;
  if(rdUnitOf(r.back.p)===rdUnitOf(r.page)||++r.back.n>=RB_TURNS)r.back=null;
  rbDraw();
}
function rbGo(){
  const r=rdState();if(!r.back)return;
  const p=r.back.p;r.back=null;
  r.page=p;r.sel=null;r.selTo=null;r.wsel=null;r.focus=null;r.shown=new Set();r.hint=new Set();
  rdSave();rQuran();
}
function rbDraw(){
  const b=$('rdBackTo'),el=$('rd'),r=rdState();if(!b||!el)return;
  const on=Boolean(r.back),was=el.classList.contains('has-back');
  b.hidden=!on;
  if(on)b.innerHTML=`<span aria-hidden="true">↩</span> ${esc(t('rd_back_to',{p:r.back.p}))}`;
  el.classList.toggle('has-back',on);
  if(on!==was)rdRefit();
}

/* ---------------------------- Screen stays on ----------------------------------- */
const WK={lock:null,busy:false,touch:0,idle:10*60e3};  // without audio: lets go after 10 minutes without a touch
const wkOn=()=>rdState().awake!==false;
const wkWant=()=>document.visibilityState==='visible'&&TAB==='quran'&&wkOn()&&(AU.state==='playing'||AU.state==='loading'||Date.now()-WK.touch<WK.idle);
async function wkSync(){
  if(!('wakeLock' in navigator)||WK.busy)return;
  if(!wkWant()){const l=WK.lock;WK.lock=null;if(l)l.release().catch(()=>{});return}
  if(WK.lock&&!WK.lock.released)return;
  WK.busy=true;
  try{WK.lock=await navigator.wakeLock.request('screen')}catch(_){WK.lock=null}
  WK.busy=false;
  if(WK.lock&&!wkWant())wkSync();
}
function wkTouch(){WK.touch=Date.now();if(TAB==='quran')wkSync()}
document.addEventListener('pointerdown',wkTouch,{passive:true});
document.addEventListener('visibilitychange',wkSync);
setInterval(wkSync,30e3);
function wkToggle(){const r=rdState();r.awake=!wkOn();rdSave();wkSync();openReaderSettingsKeep()}

/* ---------------------------- Sleep timer ---------------------------------------- */
const SL={at:0,end:false,tick:null};
const slLeft=()=>SL.at?Math.max(1,Math.ceil((SL.at-Date.now())/60e3)):0;
const slText=()=>SL.end?t('sl_end'):SL.at?t('sl_left',{n:slLeft()}):'';
function slSet(v){                                   // 0 = off, minutes, or 'end'
  clearInterval(SL.tick);SL.tick=null;
  SL.end=v==='end';SL.at=typeof v==='number'&&v>0?Date.now()+v*60e3:0;
  if(SL.at){
    let shown=slLeft();
    SL.tick=setInterval(()=>{
      if(Date.now()>=SL.at){slFire();return}
      if(slLeft()!==shown){shown=slLeft();auRenderBar()}
    },1000);
  }
  const box=$('slBox');if(box)box.innerHTML=slChips(v);
  auRenderBar();
}
function slFire(){
  const on=AU.state==='playing'||AU.state==='loading';
  slSet(0);
  if(on){auToggle();toast(t('sl_done'),4000)}        // pause, so Play carries on from the same ayah
}
/* called when an ayah is finished and the next one is about to start: true = stop here */
function slAtEnd(prev,next){
  if(!SL.end||next===prev)return false;
  if(prev!==auSurahEnd(ayahRef(prev)[0])&&prev!==AU.to)return false;
  slSet(0);auStop();toast(t('sl_done'),4000);
  return true;
}
function slChips(cur){
  const v=cur!==undefined?cur:(SL.end?'end':SL.at?-1:0);
  const c=(x,l,on)=>`<button type="button" role="radio" aria-checked="${on}" class="sl-c${on?' on':''}" onclick="slSet(${x==='end'?"'end'":x})">${esc(l)}</button>`;
  return c(0,t('sl_off'),v===0)+c(15,t('sl_min',{n:15}),v===15)+c(30,t('sl_min',{n:30}),v===30)+c('end',t('sl_end'),v==='end')+(SL.at?`<div class="mu sl-left">${esc(slText())}</div>`:'');
}
const slHtml=()=>`<div class="sec-lbl" style="margin-top:16px">${esc(t('sl_title'))}</div><div id="slBox" class="sl-row" role="radiogroup" aria-label="${esc(t('sl_title'))}">${slChips()}</div>`;

/* ---------------------------- No internet: offer what is saved --------------------- */
/* returns true when it could offer another reciter */
function ofOffer(){
  const i=AU.cur,rec=auRec();
  if(i==null||$('ofBox'))return Boolean($('ofBox'));
  const s=ayahRef(i)[0],have=auList().filter(r=>r.id!==AU.rec&&adHas(r.id,s));
  if(!have.length||$('modalRoot').innerHTML||TAB!=='quran')return false;
  const off=navigator.onLine===false;
  rdSheet(`${rdSheetHead(t(off?'of_title':'of_title_err'))}
    <div id="ofBox" class="mu" style="margin:8px 2px 10px;font-size:.88rem;line-height:1.6">${esc(t('of_sub',{s:surahName(s-1),r:auRecName(rec)}))}</div>
    <div class="list-card">${have.map(r=>`<button type="button" class="list-row" onclick="ofPlay('${r.id}')"><span class="rv-ico" aria-hidden="true">${RD_ICO.play}</span><span class="list-body"><span class="list-title">${esc(auRecName(r))}</span><span class="list-sub">${esc(auStyleName(r))}</span></span></button>`).join('')}</div>`,t('of_title'));
  return true;
}
function ofPlay(id){
  const i=AU.cur,keep={from:AU.from,to:AU.to,only:AU.only,runSet:AU.runSet};
  closeModal();
  if(i==null)return;
  AU.rec=id;auSave();
  auPlayAyah(i,keep);
}
