/* ==========================================================================
   My Companion — Revision Coach (Step 18)
   Test yourself ayah by ayah inside the Mushaf page:
   the next ayah is hidden → recite → Show → mark ✓ Correct, ~ Unsure or ✗ Mistake.
   Every mark is saved at once, so leaving the app simply pauses the session.
   Mistakes build a list of weak spots that can be tested again later.
   Stored on this phone in "hifdh_coach".
   ========================================================================== */

const CO_KEY='hifdh_coach';
function coLoad(){
  const o=ld(CO_KEY,null)||{};
  return {
    stats:(o.stats&&typeof o.stats==='object')?o.stats:{},
    sessions:Array.isArray(o.sessions)?o.sessions.filter(x=>x&&Array.isArray(x.list)&&x.list.length):[],
  };
}
function coSave(c){c.sessions=c.sessions.slice(0,40);sv(CO_KEY,c)}

/* weakness of one ayah: mistakes count most, correct answers slowly heal it */
const coScore=x=>Math.max(0,3*(x.m||0)+(x.h||0)-2*(x.c||0));
function coWeak(limit){
  const st=coLoad().stats;
  return Object.keys(st).map(k=>Object.assign({i:+k},st[k]))
    .filter(x=>Number.isInteger(x.i)&&x.i>=0&&x.i<AYAH_TOTAL&&coScore(x)>0)
    .sort((a,b)=>coScore(b)-coScore(a)||b.last-a.last)
    .slice(0,limit||9999);
}
function coWeakByJuz(){
  const m={};
  coWeak().forEach(x=>{const [s,a]=ayahRef(x.i),j=juzOf(pageOfAyah(s,a));m[j]=(m[j]||0)+(x.m||0)+(x.h||0)});
  return Object.keys(m).map(j=>({j:+j,n:m[j]})).sort((a,b)=>b.n-a.n);
}
const coRef=i=>{const [s,a]=ayahRef(i);return `${surahName(s-1)} ${s}:${a}`};
const coListTitle=list=>{
  const lo=Math.min(...list),hi=Math.max(...list);
  return typeof rdRangeRef==='function'?rdRangeRef(lo,hi).replace(' · ',' '):coRef(lo)+' – '+coRef(hi);
};
const coActive=()=>{const r=rdState();return r.coach||null};
const coCur=s=>s&&s.pos<s.list.length?s.list[s.pos]:null;
function coCounts(s){
  const v=Object.values(s.res||{});
  return {c:v.filter(x=>x==='c').length,h:v.filter(x=>x==='h').length,m:v.filter(x=>x==='m').length};
}

/* ---------------- Starting, pausing, finishing ---------------- */
function coStart(list,title,opts){
  opts=opts||{};
  list=[...new Set(list)].filter(i=>Number.isInteger(i)&&i>=0&&i<AYAH_TOTAL);
  if(!list.length){toast(t('co_empty'));return}
  if(opts.shuffle){for(let k=list.length-1;k>0;k--){const j=Math.floor(Math.random()*(k+1));[list[k],list[j]]=[list[j],list[k]]}}
  else list.sort((a,b)=>a-b);
  if(opts.max)list=list.slice(0,opts.max);
  const s={id:Date.now().toString(36),title:title||coListTitle(list),list,pos:0,rev:false,res:{},start:Date.now(),end:null,used:0,shuffle:!!opts.shuffle};
  const c=coLoad();c.sessions.unshift(s);coSave(c);
  coOpen(s);
}
function coResume(id){
  const s=coLoad().sessions.find(x=>x.id===id);
  if(!s||s.end)return;
  coOpen(s);
}
function coOpen(s){
  closeModal();if(typeof fpClose==='function')fpClose();
  if(typeof AU!=='undefined'&&AU.state!=='idle'&&typeof auStop==='function')auStop();
  const i=coCur(s),[sa,aa]=ayahRef(i);
  openReader(pageOfAyah(sa,aa));
  const r=rdState();
  s._t=Date.now();s.rev=false;
  r.coach=s;r.sel=null;r.selTo=null;
  r.ui=false;rdApplyUi();
  if(!r.test){r.test=true;r.shown=new Set();r.hint=new Set();const el=$('rd');if(el)el.classList.add('test')}
  rdMarkAll();rdUpdateAbar();rdRefit();
}
/* Save the session as it is now (called after every mark) */
function coStore(s){
  const c=coLoad(),k=c.sessions.findIndex(x=>x.id===s.id);
  const now=Date.now();if(s._t){s.used=(s.used||0)+(now-s._t);s._t=now}
  const copy=Object.assign({},s);delete copy._t;
  if(k>=0)c.sessions[k]=copy;else c.sessions.unshift(copy);
  coSave(c);
}
function coPause(silent){
  const r=rdState(),s=r.coach;if(!s)return;
  coStore(s);s._t=null;r.coach=null;
  if(!silent)toast(t('co_paused'));
}
function coQuit(){             // ✕ on the panel: keep it paused and leave test mode
  coPause();
  const r=rdState();if(r.test)rdToggleTest();
}
function coFinish(){
  const r=rdState(),s=r.coach;if(!s)return;
  s.end=Date.now();coStore(s);r.coach=null;
  if(r.test)rdToggleTest();
  coSummary(s.id);
}
function coSummary(id){
  const s=coLoad().sessions.find(x=>x.id===id);if(!s)return;
  const n=coCounts(s),miss=s.list.filter(i=>s.res[i]==='m'||s.res[i]==='h');
  const great=!n.m&&!n.h;
  rdSheet(`${rdSheetHead(t('co_done_title'))}
    <div class="co-sum"><div class="co-sum-big">${great?gi('star'):gi('leaf')}</div>
      <div class="mu" style="text-align:center">${esc(great?t('co_done_great'):t('co_done_keep'))}</div>
      <div class="co-sum-row"><span class="co-c">✓ ${n.c}</span><span class="co-h">~ ${n.h}</span><span class="co-m">✗ ${n.m}</span></div>
      <div class="mu" style="text-align:center;font-size:.8rem">${esc(s.title)} · ${esc(coMins(s.used))}</div>
    </div>
    ${miss.length?`<button class="bigbtn" onclick="coStart([${miss.join(',')}],'${esc(t('co_retest_title'))}')">${gi('loop')} ${esc(tn('co_retest',miss.length))}</button>`:''}
    <button class="g bigbtn" onclick="closeModal();setTab('coach')">${esc(t('co_back_coach'))}</button>`,t('co_done_title'));
}
const coMins=ms=>{const m=Math.max(1,Math.round((ms||0)/60000));return tn('co_min',m)};

/* ---------------- During a test ---------------- */
function coReveal(){const s=coActive();if(!s)return;s.rev=true;rdMarkAll();rdUpdateAbar()}
function coHint(){const s=coActive();if(!s)return;const r=rdState();r.hint.add(coCur(s));rdMarkAll();rdUpdateAbar()}
function coGrade(k){
  const s=coActive();if(!s)return;
  const i=coCur(s);if(i==null)return;
  if(!s.rev){coReveal();return}
  s.res[i]=k;
  const c=coLoad(),x=c.stats[i]||{m:0,h:0,c:0,last:0};
  x[k]=(x[k]||0)+1;x.last=Date.now();c.stats[i]=x;coSave(c);
  s.pos++;s.rev=false;
  const r=rdState();r.hint.delete(i);
  if(s.pos>=s.list.length){coStore(s);coFinish();return}
  coStore(s);
  coGoCur();
}
function coBack(){             // undo the last mark
  const s=coActive();if(!s||!s.pos)return;
  s.pos--;const i=s.list[s.pos],k=s.res[i];
  if(k){const c=coLoad(),x=c.stats[i];if(x&&x[k])x[k]--;coSave(c);delete s.res[i]}
  s.rev=false;coStore(s);coGoCur();
}
/* make sure the current ayah is on screen (turns the page when needed) */
function coGoCur(){
  const s=coActive();if(!s)return;
  const i=coCur(s),[sa,aa]=ayahRef(i),p=pageOfAyah(sa,aa);
  if(!rdPagesOfUnit(RD_UNIT).includes(p)){
    const r=rdState(),u=rdUnitOf(p);
    if(RD_PANELS&&Math.abs(u-RD_UNIT)===rdStep()&&!s.shuffle)rdSlide(u>RD_UNIT?1:-1);
    else{r.page=p;rdSave();rdPaint()}
  }else{rdMarkAll()}
  rdUpdateAbar();
}
/* Which ayahs are shown: everything except the current ayah and the ones still to come */
function coSyncShown(){
  const r=rdState(),s=r.coach;if(!s)return;
  const todo=new Set(s.list.slice(s.pos+(s.rev?1:0)));
  r.shown=new Set(rdVisibleAyahIdx().filter(i=>!todo.has(i)));
}
/* The test panel at the bottom of the Mushaf page */
function coPanelHtml(){
  const s=coActive();if(!s)return '';
  const i=coCur(s),n=coCounts(s);
  const top=`<div class="rd-test-lbl co-lbl"><b>${esc(t('co_title'))}</b> · ${esc(coRef(i))} · ${s.pos+1}/${s.list.length} · <span class="co-c">✓${n.c}</span> <span class="co-h">~${n.h}</span> <span class="co-m">✗${n.m}</span></div>`;
  const pause=`<button class="g sm co-ic" aria-label="${esc(t('co_pause'))}" onclick="coQuit()">${gi('pause')}</button>`;
  const back=s.pos?`<button class="g sm co-ic" aria-label="${esc(t('co_undo'))}" onclick="coBack()">↶</button>`:'';
  if(!s.rev)return `<div class="rd-test">${top}<div class="q-testbtns co-btns">${pause}${back}
      <button class="g sm" onclick="coHint()">${gi('bulb')} ${esc(t('rd_hint'))}</button>
      <button class="sm" onclick="coReveal()">${esc(t('co_show'))}</button></div></div>`;
  return `<div class="rd-test">${top}<div class="q-testbtns co-btns">${pause}
      <button class="sm co-bm" onclick="coGrade('m')">✗ ${esc(t('co_mistake'))}</button>
      <button class="sm co-bh" onclick="coGrade('h')">~ ${esc(t('co_unsure'))}</button>
      <button class="sm co-bc" onclick="coGrade('c')">✓ ${esc(t('co_correct'))}</button></div></div>`;
}

/* ---------------- The Coach screen (Tools → Revision Coach) ---------------- */
let CO_WHAT='weak',CO_SHUF=false,CO_MAX=0,CO_J=30,CO_S=1,CO_P1=1,CO_P2=5;
function rCoach(s){
  subHeader(t('co_title'),t('co_tag'),'tools');
  const c=coLoad(),weak=coWeak(),paused=c.sessions.filter(x=>!x.end);
  const seg=(v,l)=>`<span role="tab" aria-selected="${CO_WHAT===v}" class="${CO_WHAT===v?'on':''}" onclick="CO_WHAT='${v}';render()">${esc(l)}</span>`;
  const opt=(k,v,l)=>`<span role="radio" aria-checked="${k===v}" class="${k===v?'on':''}" onclick="${l[1]}">${esc(l[0])}</span>`;
  let pick='';
  if(CO_WHAT==='weak')pick=`<div class="mu" style="margin:2px 2px 10px">${weak.length?esc(tn('co_weak_n',weak.length)):esc(t('co_weak_none'))}</div>`;
  else if(CO_WHAT==='juz')pick=`<select id="coJ" onchange="CO_J=+this.value" aria-label="${esc(t('co_what_juz'))}">${Array.from({length:30},(_,k)=>`<option value="${k+1}"${CO_J===k+1?' selected':''}>${esc(t('juz_n',{n:k+1}))}</option>`).join('')}</select>`;
  else if(CO_WHAT==='surah')pick=`<select id="coS" onchange="CO_S=+this.value" aria-label="${esc(t('co_what_surah'))}">${Array.from({length:114},(_,k)=>`<option value="${k+1}"${CO_S===k+1?' selected':''}>${k+1}. ${esc(surahName(k))}</option>`).join('')}</select>`;
  else pick=`<div class="two"><label class="f" style="margin:0">${esc(t('co_from_p'))}<input type="number" min="1" max="604" value="${CO_P1}" oninput="CO_P1=+this.value"></label><label class="f" style="margin:0">${esc(t('co_to_p'))}<input type="number" min="1" max="604" value="${CO_P2}" oninput="CO_P2=+this.value"></label></div>`;

  let h='';
  if(paused.length){
    const p=paused[0],n=coCounts(p);
    h+=`<div class="card co-resume"><div style="min-width:0"><div class="sec-lbl" style="margin:0 0 4px">${esc(t('co_paused_lbl'))}</div><b>${esc(p.title)}</b>
      <div class="mu" style="font-size:.8rem">${p.pos}/${p.list.length} · ✓${n.c} ~${n.h} ✗${n.m}</div></div>
      <button class="sm" onclick="coResume('${p.id}')">▶ ${esc(t('co_resume'))}</button></div>`;
  }
  h+=`<div class="sec">${esc(t('co_new'))}</div><div class="card">
    <div class="seg co-seg4" role="tablist">${seg('weak',t('co_what_weak'))}${seg('juz',t('co_what_juz'))}${seg('surah',t('co_what_surah'))}${seg('pages',t('co_what_pages'))}</div>
    <div style="margin-top:10px">${pick}</div>
    <div class="co-opts"><span class="mu">${esc(t('co_order'))}</span><div class="seg">${opt(CO_SHUF,false,[t('co_in_order'),'CO_SHUF=false;render()'])}${opt(CO_SHUF,true,[t('co_shuffle'),'CO_SHUF=true;render()'])}</div></div>
    <div class="co-opts"><span class="mu">${esc(t('co_how_many'))}</span><div class="seg3">${opt(CO_MAX,0,[t('co_all'),'CO_MAX=0;render()'])}${opt(CO_MAX,10,['10','CO_MAX=10;render()'])}${opt(CO_MAX,20,['20','CO_MAX=20;render()'])}</div></div>
    <button class="bigbtn" ${CO_WHAT==='weak'&&!weak.length?'disabled':''} onclick="coStartFromForm()">${esc(t('co_start'))}</button>
    <div class="mu" style="font-size:.78rem;margin-top:8px">${esc(t('co_how'))}</div>
  </div>`;

  h+=`<div class="sec">${esc(t('co_weak_title'))}</div>`;
  if(!weak.length)h+=`<div class="card mu">${esc(t('co_weak_empty'))}</div>`;
  else{
    const bj=coWeakByJuz().slice(0,6);
    h+=`<div class="pills" style="margin:0 2px 10px">${bj.map(x=>`<button type="button" class="pill co-jpill" onclick="CO_WHAT='juz';CO_J=${x.j};render()">${esc(t('juz_n',{n:x.j}))} · ${x.n}</button>`).join('')}</div>`;
    h+=`<div class="list-card">${weak.slice(0,8).map(x=>{const [sa,aa]=ayahRef(x.i);return `<button type="button" class="list-row" onclick="openReader(${pageOfAyah(sa,aa)},${x.i})">
      <span class="list-body"><span class="list-title">${esc(coRef(x.i))}</span><span class="list-sub">${esc(t('rd_page_n',{p:pageOfAyah(sa,aa)}))}</span></span>
      <span class="co-cnt">${x.m?`<span class="co-m">✗${x.m}</span>`:''}${x.h?`<span class="co-h">~${x.h}</span>`:''}${x.c?`<span class="co-c">✓${x.c}</span>`:''}</span></button>`}).join('')}</div>`;
  }

  const hist=c.sessions.slice(0,10);
  h+=`<div class="sec">${esc(t('co_history'))}</div>`;
  if(!hist.length)h+=`<div class="card mu">${esc(t('co_hist_empty'))}</div>`;
  else h+=`<div class="list-card">${hist.map(x=>{const n=coCounts(x);return `<button type="button" class="list-row" onclick="${x.end?`coSummary('${x.id}')`:`coResume('${x.id}')`}">
      <span class="list-body"><span class="list-title">${esc(x.title)}</span><span class="list-sub">${esc(fmtDate(tsDay(x.start),{day:'numeric',month:'short'}))} · ${esc(coMins(x.used))} · ${x.end?esc(t('co_done_short')):esc(t('co_paused_short',{a:x.pos,b:x.list.length}))}</span></span>
      <span class="co-cnt"><span class="co-c">✓${n.c}</span><span class="co-h">~${n.h}</span><span class="co-m">✗${n.m}</span></span></button>`}).join('')}</div>
    <div style="text-align:center;margin-top:6px"><button class="linkbtn" onclick="coClearAsk()">${esc(t('co_clear'))}</button></div>`;
  $('app').innerHTML=h;
}
function coStartFromForm(){
  const opts={shuffle:CO_SHUF,max:CO_MAX};
  const range=(a,b)=>{const o=[];for(let i=a;i<=b;i++)o.push(i);return o};
  const pagesList=(p1,p2)=>{const out=[];for(let p=p1;p<=p2;p++)ayahsOnPage(p).forEach(([s,a])=>out.push(ayahIdx(s,a)));return out};
  if(CO_WHAT==='weak'){const w=coWeak().map(x=>x.i);coStart(w,t('co_weak_title'),Object.assign({},opts,{max:CO_MAX||0}));return}
  if(CO_WHAT==='juz'){coStart(pagesList(JUZ_START[CO_J],juzEnd(CO_J)).filter(i=>{const [s,a]=ayahRef(i);return juzOf(pageOfAyah(s,a))===CO_J}),t('juz_n',{n:CO_J}),opts);return}
  if(CO_WHAT==='surah'){coStart(range(ayahIdx(CO_S,1),ayahIdx(CO_S,QuranData.Sura[CO_S][1])),CO_S+'. '+surahName(CO_S-1),opts);return}
  let a=Math.max(1,Math.min(604,CO_P1||1)),b=Math.max(1,Math.min(604,CO_P2||a));if(b<a)[a,b]=[b,a];
  coStart(pagesList(a,b),a===b?t('rd_page_n',{p:a}):t('co_pages_title',{a,b}),opts);
}
function coClearAsk(){
  rdSheet(`${rdSheetHead(t('co_clear'))}<div class="mu" style="margin:12px 2px">${esc(t('co_clear_q'))}</div>
    <div class="row" style="justify-content:flex-end;gap:8px"><button class="g sm" onclick="closeModal()">${esc(t('btn_cancel'))}</button><button class="d sm" onclick="sv(CO_KEY,{});closeModal();render()">${esc(t('co_clear'))}</button></div>`,t('co_clear'));
}
function coToolPill(){const w=coWeak().length,p=coLoad().sessions.filter(x=>!x.end).length;return p?t('co_pill_paused'):(w?tn('co_weak_n',w):t('co_pill_new'))}

/* From the ayah menu in the Mushaf: test the selected ayah(s) */
function coStartRange(lo,hi){const o=[];for(let i=lo;i<=hi;i++)o.push(i);rdState().sel=null;rdState().selTo=null;coStart(o,rdRangeRef(lo,hi).replace(' · ',' '))}
