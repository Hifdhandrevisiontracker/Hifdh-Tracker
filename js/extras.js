/* ==========================================================================
   My Companion — Surah info, sajdah, manzil and word roots (Step 21)
   data/meta2.json (from Quranic Universal Library metadata + word-root database):
     saj: [[ayahIndex, 1=required/0=optional], …]   man: first ayah index of each of the 7 manzils
     ruk: first ayah index of each ruku (558)          rev: revelation order of each surah
     R:   roots [arabic letters, latin letters]         W: per ayah, the root number of each word (0 = none)
   ========================================================================== */
let QMETA=null,QMETA_LOAD=null,SAJ=null;
function metaLoad(){
  if(QMETA)return Promise.resolve(QMETA);
  if(QMETA_LOAD)return QMETA_LOAD;
  QMETA_LOAD=fetch('data/meta2.json').then(r=>{if(!r.ok)throw new Error(r.status);return r.json()}).then(d=>{
    if(!d||d.v!==1||!Array.isArray(d.W)||d.W.length!==AYAH_TOTAL)throw new Error('shape');
    QMETA=d;SAJ=new Map(d.saj.map(([i,req])=>[i,req]));return d;
  });
  QMETA_LOAD.catch(()=>{QMETA_LOAD=null});
  return QMETA_LOAD;
}
const sajOf=i=>SAJ&&SAJ.has(i)?SAJ.get(i):null;            // null = no sajdah, 1 required, 0 optional
const sajLabel=i=>sajOf(i)==null?'':'۩ '+t('si_sajdah');   // the same mark for all 15 (madhabs differ on which are obligatory)
const manzilOf=i=>{if(!QMETA)return 0;let m=1;QMETA.man.forEach((st,k)=>{if(i>=st)m=k+1});return m};

/* ---------------- Word roots ---------------- */
const rootOf=(i,w)=>QMETA&&QMETA.W[i]?(QMETA.W[i][w-1]||0):0;
function rootPlaces(rid){
  const out=[];let n=0;
  for(let i=0;i<AYAH_TOTAL;i++){const ws=QMETA.W[i];let hit=null;for(let k=0;k<ws.length;k++)if(ws[k]===rid){(hit=hit||[]).push(k+1,k+1);n++}if(hit)out.push([i,hit])}
  return {places:out,n};
}
function rootLine(i,w){
  if(!QMETA){metaLoad().then(()=>{if(rdState().wsel)rdBubble()}).catch(()=>{});return ''}
  const rid=rootOf(i,w);if(!rid)return '';
  const [ar]=QMETA.R[rid-1];
  return `<button type="button" class="rd-bub-root" onclick="rdBubbleHide();openRootSheet(${rid})">${esc(t('rt_root'))}: <bdi><b lang="ar" dir="rtl">${esc(ar)}</b></bdi> <span aria-hidden="true">›</span></button>`;
}
async function openRootSheet(rid){
  try{await Promise.all([metaLoad(),loadMushaf()])}catch(e){toast(t('sim_err'));return}
  const [ar,lat]=QMETA.R[rid-1],{places,n}=rootPlaces(rid);
  rdSheet(`${rdSheetHead(t('rt_title'))}
    <div class="rt-head"><div class="rt-ar" lang="ar" dir="rtl">${esc(ar)}</div><div class="mu">${esc(lat)} · ${esc(t('rt_count',{n,a:places.length}))}</div></div>
    <div class="sim-list">${places.slice(0,120).map(([j,rg])=>{const [s,a]=ayahRef(j),pg=pageOfAyah(s,a);
      return `<button type="button" class="sim-item" onclick="closeModal();rdGo(${pg},${j})"><div class="sim-meta"><b>${esc(surahName(s-1))} ${s}:${a}</b><span>${esc(t('rd_page_n',{p:pg}))}</span></div>${simAyahHtml(j,rg)}</button>`}).join('')}</div>
    ${places.length>120?`<div class="mu" style="margin:8px 2px">${esc(t('rt_more',{n:places.length-120}))}</div>`:''}
    <div class="tf-src mu">${esc(t('rt_src'))}</div>`,t('rt_title'));
}

/* ---------------- Surah info (tap the surah name at the top of the Mushaf) ---------------- */
async function openSurahInfo(s){
  if(!s){const r=rdState();s=rdSurahsOn(r.page)[0]||1}
  try{await metaLoad()}catch(e){}
  const m=QuranData.Sura[s],first=ayahIdx(s,1),last=ayahIdx(s,m[1]);
  const p1=pageOfAyah(s,1),p2=pageOfAyah(s,m[1]);
  const j1=juzOf(p1),j2=juzOf(p2);
  const ruk=QMETA?QMETA.ruk.filter(i=>i>=first&&i<=last).length:0;
  const saj=QMETA?QMETA.saj.filter(([i])=>i>=first&&i<=last):[];
  let simN=0;if(typeof QSIM!=='undefined'&&QSIM)for(let i=first;i<=last;i++)if(QSIM.s[i])simN++;
  const row=(k,v)=>`<div class="si-row"><span class="mu">${esc(k)}</span><b>${v}</b></div>`;
  rdSheet(`${rdSheetHead(t('si_title'))}
    <div class="si-head"><div class="si-ar" lang="ar" dir="rtl">سُورَةُ ${esc(m[4])}</div><div class="si-en">${s}. ${esc(surahName(s-1))}</div></div>
    <div class="card si-card">
      ${row(t('si_place'),esc(m[7]==='Meccan'?t('rd_meccan'):t('rd_medinan')))}
      ${QMETA?row(t('si_order'),esc(t('si_order_v',{n:QMETA.rev[s-1]}))):''}
      ${row(t('si_ayahs'),esc(String(m[1])))}
      ${row(t('si_pages'),esc(p1===p2?String(p1):p1+'–'+p2)+` <span class="mu">(${esc(tn('si_pages_n',p2-p1+1))})</span>`)}
      ${row(t('si_juz'),esc(j1===j2?String(j1):j1+'–'+j2))}
      ${ruk?row(t('si_ruku'),esc(String(ruk))):''}
      ${QMETA?row(t('si_manzil'),esc(String(manzilOf(first)))):''}
      ${saj.length?row('۩ '+t('si_sajdah'),saj.map(([i,req])=>{const [,a]=ayahRef(i);return `<button class="linkbtn" style="min-height:0;padding:0 2px" onclick="rdGo(${pageOfAyah(s,a)},${i})">${s}:${a}</button>`}).join(', ')):''}
      ${simN?row(t('sim_title'),esc(tn('si_sim_n',simN))):''}
    </div>
    <div class="si-btns">
      <button onclick="rdGo(${p1})">${gi('book')} ${esc(t('si_read'))}</button>
      <button class="g" onclick="closeModal();rdGo(${p1});setTimeout(()=>{AU.pf=${first};AU.pt=${last};auPlayAyah(${first},{from:${first},to:${last},only:true,runSet:AU.setN})},400)">▶ ${esc(t('si_listen'))}</button>
      <button class="g" onclick="closeModal();coStart(Array.from({length:${m[1]}},(_,k)=>${first}+k),'${esc(s+'. '+surahName(s-1))}')">${gi('quiz')} ${esc(t('si_test'))}</button>
      ${rtDlBtn([s],'g',true)}
    </div>
    <div class="tf-src mu">${esc(t('si_src'))}</div>`,t('si_title'));
}

/* ---------------- Manzil shortcuts (Go to → Juz) ---------------- */
function manzilChipsHtml(){
  if(!QMETA){metaLoad().then(()=>{if(typeof GT_OPEN!=='undefined'&&GT_OPEN&&GT_TAB==='juz')gtRender(true)}).catch(()=>{});return ''}
  return `<div class="gt-man"><span class="mu">${esc(t('si_manzil'))}</span>${QMETA.man.map((i,k)=>{const [s,a]=ayahRef(i);return `<button type="button" class="chip" onclick="rdGo(${pageOfAyah(s,a)},${i})">${k+1}</button>`}).join('')}</div>`;
}

/* Roots tab in the ayah sheet: every word with its root; tap a root to see all its ayahs */
function rootsTabHtml(i){
  if(!QMETA||!MUSHAF||(typeof WBW!=='undefined'&&!WBW)){
    Promise.all([metaLoad(),loadMushaf(),typeof wbwLoad==='function'?wbwLoad().catch(()=>{}):0]).then(()=>{if(RD_SHEET_I===i&&RD_SHEET_TAB==='roots')rdSheetRender()}).catch(()=>{});
    return `<div class="rd-sheet-load" aria-busy="true"><div class="q-spin" aria-hidden="true"></div><div class="mu">${esc(t('rd_loading'))}</div></div>`;
  }
  const W=dkWordsAll()[i]||[];
  const cnt={};QMETA.W.forEach(ws=>ws.forEach(r=>{if(r)cnt[r]=(cnt[r]||0)+1}));
  return `<div class="mu" style="font-size:.78rem;margin:0 2px 8px">${esc(t('rt_tab_hint'))}</div><div class="rt-list">${W.map((w,k)=>{const rid=rootOf(i,k+1);
    return `<button type="button" class="rt-row" ${rid?`onclick="openRootSheet(${rid})"`:'disabled'}><span class="rt-w" lang="ar" dir="rtl">${esc(w)}</span><span class="rt-m">${esc(typeof wbwOf==='function'?wbwOf(i,k+1):'')}</span>${rid?`<span class="rt-r"><b lang="ar" dir="rtl">${esc(QMETA.R[rid-1][0])}</b><small>${esc(tn('rt_times',cnt[rid]||0))}</small></span>`:`<span class="rt-r mu">—</span>`}</button>`}).join('')}</div>
    <div class="tf-src mu">${esc(t('rt_src'))}</div>`;
}
