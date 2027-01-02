/* ==========================================================================
   My Companion — Qur'an tab: the reading screen (Steps 13 + 14)
   • Exact 15-line Madinah (1421H) Mushaf pages, fitted to the whole screen; the bars slide over the page, so the text never moves
   • Swipe to turn pages · tap anywhere to show/hide the bars · press and hold an ayah for its menu
   • Sheets: translation, search, bookmarks, reading settings, text sources · Go-to page: reader-goto.js · Audio: audio.js
   ========================================================================== */

const ayahNumHtml=a=>`<span class="q-num" aria-hidden="true">${arNum(a)}</span>`;
const RD_FONT={dk:'DigitalKhatt',indopak:'DigitalKhatt IndoPak'};

let RD_TOK=0, RD_PANELS=null, RD_UNIT=1, RD_SPREAD=false, RD_BUSY=false, RD_PT=null, RD_SUPPRESS=0, RD_HOOKED=false, RD_LPT=null, RD_TAPT=0;

/* Small line icons (same style as the rest of the app) */
const RDI=(d,w)=>`<svg viewBox="0 0 24 24" width="${w||22}" height="${w||22}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const RD_ICO={
  sim:RDI('<rect x="3" y="5" width="12" height="12" rx="2"/><path d="M9 3h10a2 2 0 0 1 2 2v10"/>'),
  coach:RDI('<path d="M4 19V9l8-5 8 5v10"/><path d="m8.5 13.5 2.5 2.5 4.5-5"/>'),
  goto:RDI('<path d="M4 6h16M4 12h16M4 18h10"/>'),
  bm:RDI('<path d="M6 3h12v18l-6-4-6 4z"/>'),
  bmOn:RDI('<path d="M6 3h12v18l-6-4-6 4z" fill="currentColor"/>'),
  globe:RDI('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>'),
  more:RDI('<circle cx="12" cy="5" r="1.2" fill="currentColor"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/><circle cx="12" cy="19" r="1.2" fill="currentColor"/>'),
  note:RDI('<path d="M5 3h10l4 4v14H5z"/><path d="M14 3v5h5M8 13h8M8 17h6"/>'),
  share:RDI('<path d="M12 15V3M7 8l5-5 5 5M5 13v7h14v-7"/>'),
  play:RDI('<path d="M7 4.5v15l12-7.5z" fill="currentColor"/>'),
  pause:RDI('<path d="M8 5v14M16 5v14" stroke-width="3"/>'),
  stop:RDI('<rect x="6" y="6" width="12" height="12" rx="1.5" fill="currentColor"/>'),
  prev:RDI('<path d="M7 5v14M19 5v14L9 12z" fill="currentColor"/>'),
  next:RDI('<path d="M17 5v14M5 5v14l10-7z" fill="currentColor"/>'),
  repeat:RDI('<path d="M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3"/>'),
  gear:RDI('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',20),
  down:RDI('<path d="M12 3v12M7 10l5 5 5-5M5 20h14"/>',20),
  saved:RDI('<circle cx="12" cy="12" r="9"/><path d="M8 12.4l2.8 2.8L16 10"/>',20),
  info:RDI('<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.8v.1"/>',20),
  check:RDI('<path d="M5 12.5l4.5 4.5L19 7.5"/>',20),
  trash:RDI('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/>',20),
  close:RDI('<path d="M6 6l12 12M18 6L6 18"/>',20),
  chev:RDI('<path d="M9 6l6 6-6 6"/>',18)
};

/* ------------------------------ Small helpers ----------------------------- */
const rdStep=()=>RD_SPREAD?2:1;
const rdUnitOf=p=>RD_SPREAD?(p%2?p:p-1):p;
const rdNextSign=()=>rdState().turn==='mushaf'?-1:1;       // which side the next page waits on
const rdPagesOfUnit=u=>{
  if(u<1||u>604)return [];
  return RD_SPREAD?(u+1<=604?[u,u+1]:[u]):[u];
};
const rdVisibleAyahIdx=()=>{
  const out=[];
  rdPagesOfUnit(RD_UNIT).forEach(p=>ayahsOnPage(p).forEach(([s,a])=>out.push(ayahIdx(s,a))));
  return out;
};
function rdFont(name){
  if(!(document.fonts&&document.fonts.load))return Promise.resolve(true);
  const load=document.fonts.load('32px "'+name+'"','بسم').then(f=>f&&f.length>0).catch(()=>false);
  const to=new Promise(res=>setTimeout(()=>res(false),9000));
  return Promise.race([load,to]);
}
function rdSurahsOn(p){return [...new Set(ayahsOnPage(p).map(x=>x[0]))]}

/* ------------------------------ Shell ------------------------------------- */
function rdShellHtml(r){
  const ib=(fn,label,glyph,cls)=>`<button type="button" class="rd-ib${cls?' '+cls:''}" aria-label="${esc(label)}" onclick="${fn}">${glyph}</button>`;
  return `<div class="rd${rdIsNight()?' night':''}${r.test?' test':''}${r.fit==='fill'?'':' cmf'}" id="rd" data-ui="${r.ui?1:0}" data-view="${r.view}" onclick="rdRootClick(event)" oncontextmenu="return false">
    <div class="rd-top">
      <button type="button" class="rd-ib rd-back" aria-label="${esc(t('btn_back'))}" onclick="rdBack()">‹</button>
      ${ib('openReaderGoto()',t('rd_goto'),RD_ICO.goto,'rd-goto')}
      <button type="button" class="rd-title" onclick="openSurahInfo()" aria-label="${esc(t('si_title'))}"><b id="rdT1"></b><span id="rdT2"></span></button>
      ${ib("openReaderGoto('bm')",t('rv_bookmarks'),RD_ICO.bm)}${ib('openReaderTrPicker()',t('tp_title'),RD_ICO.globe)}${ib('openReaderMenu()',t('rv_menu'),RD_ICO.more)}
    </div>
    <div class="rd-hl" id="rdHl" aria-hidden="true"><span id="rdHl1"></span><span id="rdHl2"></span></div>
    <div class="rd-probe" id="rdProbe" aria-hidden="true"></div>
    <div class="rd-stage" id="rdStage"></div>
    <div class="rd-foot" id="rdFoot" aria-hidden="true"></div>
    <div class="rd-player" id="rdPlayer"></div>
    <div class="rd-abar" id="rdAbar" hidden></div>
    <div class="rd-bub" id="rdBub" hidden role="menu"></div>
  </div>`;
}

function rQuran(){
  const r=rdState();
  rdApplySize();
  setHdr('');$('app').innerHTML='';
  document.body.classList.add('rd-on');
  applyTheme(loadState());
  document.body.classList.toggle('rd-night',rdIsNight());
  $('rdRoot').innerHTML=rdShellHtml(r);
  rdApplyUi();
  rdHook();
  if(typeof metaLoad==='function'&&!QMETA)metaLoad().then(()=>{if(TAB==='quran')rdUpdateTop()}).catch(()=>{});
  if(typeof simLoad==='function'&&!QSIM)simLoad().then(()=>{if(TAB==='quran')rdMarkAll()}).catch(()=>{});
  if(typeof auRenderBar==='function')auRenderBar();
  if(!AU.data)auInit().then(()=>{auRenderBar();adVerify(AU.rec)}).catch(()=>{});
  wkTouch();
  rdPaint();
}
function rdLeave(){
  if(rdState().coach&&typeof coPause==='function')coPause(true);
  RD_TOK++;RD_PANELS=null;RD_BUSY=false;clearTimeout(RD_LPT);RD_PT=null;
  document.body.classList.remove('rd-on','rd-night');
  setTimeout(wkSync,0);
  const root=$('rdRoot');if(root)root.innerHTML='';
  applyTheme(loadState());                            // back to the app's own light
}
function rdApplyUi(){
  const r=rdState(),el=$('rd');if(!el)return;
  el.dataset.ui=r.ui?'1':'0';
}
/* The bars only slide over the page: nothing is re-fitted here, so the reader keeps their place */
function rdToggleUi(){const r=rdState();r.ui=!r.ui;rdApplyUi()}
/* Re-fit the three pages after the space around them changed (the words stay where they are, only the spacing moves) */
function rdRefit(){
  if(rdState().view==='page'&&RD_PANELS&&RD_PANELS[1].isConnected){
    RD_PANELS.forEach(rdFitPanel);
    rdMarkAll();
  }
}

function rdUpdateTop(){
  const r=rdState(),p=r.page;
  const names=rdSurahsOn(p).map(s=>surahName(s-1)).join(' · ');
  const pg=RD_SPREAD&&p<604?`${p} · ${p+1}`:String(p);
  const sub=t('juz_n',{n:juzOf(p)})+' · '+t('rd_page_of',{p:pg});
  const set=(id,v)=>{const e=$(id);if(e)e.textContent=v};
  const sj=(typeof sajOf==='function')?rdPagesOfUnit(rdUnitOf(p)).flatMap(pp=>ayahsOnPage(pp).map(([s,a])=>ayahIdx(s,a))).find(i=>sajOf(i)!=null):undefined;
  const sjTxt=sj!=null?' · ۩ '+t('si_sajdah'):'';
  set('rdT1',names);set('rdT2',sub+sjTxt);
  set('rdHl1',names);set('rdHl2',t('juz_n',{n:juzOf(p)})+' · '+t('hizb_n',{n:hzLast(p)})+sjTxt);
  set('rdFoot',pg);
  rtDlSync();
}

/* ------------------------------ Painting ---------------------------------- */
function rdMsgCard(html){const st=$('rdStage');if(st)st.innerHTML=`<div class="rd-msg">${html}</div>`}
async function rdPaint(){
  const r=rdState(),tok=++RD_TOK,stage=$('rdStage');
  if(!stage)return;
  rdUpdateTop();
  const usesDk=r.view==='page'&&r.script==='dk';
  const fs=flowScript(r);
  const need=usesDk?[]:[fs];
  const loading=usesDk?!MUSHAF:need.some(id=>!QTXT[id])||(r.view==='list'&&r.trs.some(id=>!QTXT[id]));
  if(loading)rdMsgCard(`<div class="q-spin" aria-hidden="true"></div><div class="mu">${esc(t('rd_loading'))}</div>`);
  try{
    if(usesDk){
      await loadMushaf();
      const ok=await rdFont(RD_FONT.dk);
      if(!ok)throw qErr('font');
    }else{
      await loadQText(fs);
      if(r.script==='indopak'&&r.view==='page'){const ok=await rdFont(RD_FONT.indopak);if(!ok)throw qErr('font')}
    }
    if(r.view==='list'){
      await Promise.all(r.trs.map(id=>loadQText(id).catch(e=>{r.errs[id]=e.kind||'net'})));
    }
  }catch(e){
    if(tok!==RD_TOK)return;
    if(e.kind==='font'){
      // The page font could not load: fall back to the Uthmani text for this visit (the saved choice is kept).
      r.fbFrom=r.fbFrom||r.script;toast(t('rv_font_fail'));
      r.script='ar';
      return rdPaint();
    }
    rdMsgCard(`<div class="rest-ico">${gi('book')}</div><div class="mu" style="margin-bottom:12px">${esc(e.kind==='check'?t('rd_check_failed'):t('rd_load_failed'))}</div>
      <button class="sm" onclick="rdRetry()">${esc(t('rd_retry'))}</button>`);
    return;
  }
  if(tok!==RD_TOK)return;
  if(!QTXT.ar)loadQText('ar').catch(()=>{});
  rdBuildStage();
}
function rdRetry(){const r=rdState();r.errs={};rdPaint()}

function rdBuildStage(){
  const r=rdState(),stage=$('rdStage');
  if(!stage)return;
  stage.innerHTML='';
  const W=stage.clientWidth,H=stage.clientHeight;
  RD_SPREAD=r.view==='page'&&W>=720&&W>H*1.15;
  RD_UNIT=rdUnitOf(r.page);
  if(RD_SPREAD)r.page=RD_UNIT;
  rdUpdateTop();
  if(r.view==='list'){
    stage.innerHTML=`<div class="rd-list" id="rdList">${rdListHtml(r)}</div>`;
    const l=$('rdList');if(l)l.scrollTop=0;
    rdMarkAll();rdUpdateAbar();rdFocusSel();
    return;
  }
  const track=document.createElement('div');
  track.className='rd-track';track.id='rdTrack';
  RD_PANELS=[0,1,2].map(()=>{const d=document.createElement('div');d.className='rd-sp';track.appendChild(d);return d});
  stage.appendChild(track);
  rdPlace();
  const step=rdStep();
  rdPaintPanel(RD_PANELS[1],RD_UNIT);
  rdPaintPanel(RD_PANELS[0],RD_UNIT-step);
  rdPaintPanel(RD_PANELS[2],RD_UNIT+step);
  rdMarkAll();rdUpdateAbar();
}
function rdPlace(){
  const track=$('rdTrack');if(!track||!RD_PANELS)return;
  const ns=rdNextSign();
  track.style.transition='none';track.style.transform='none';
  RD_PANELS.forEach((el,k)=>{el.style.transform=k===1?'none':`translateX(${(k===2?ns:-ns)*100}%)`});
}

function rdPaintPanel(panel,unit){
  const r=rdState();
  panel.dataset.u=unit;
  const pages=rdPagesOfUnit(unit);
  if(!pages.length){panel.innerHTML='';return}
  const flowId=flowScript(r);
  panel.innerHTML=pages.map(p=>r.script==='dk'?mpDkHtml(p):mpFlowHtml(p,QTXT[flowId],flowId)).join('');
  rdFitPanel(panel);
}
function rdFitPanel(panel){
  const mps=[...panel.querySelectorAll('.mp')];
  if(!mps.length)return;
  const g=mps.map(mpFrame);
  frPaint(g[0],mpInner(mps[0])[1]/15);
  if(!mps[0].classList.contains('dk')){mps.forEach(mp=>{const [W,H]=mpInner(mp);mpFitFlow(mp,W,H);frFit(mp)});return}
  const box=mps.map(mpInner);
  mps.forEach((mp,k)=>{
    if(mp.classList.contains('open'))mpFitOpen(mp,g[k]);
    else mpFitDk(mp,box[k][0],box[k][1],mpSizeDk(box[k][0],box[k][1]));
    frFit(mp);
  });
}
/* Put the printed border on a page. The probe marks the space between the bars, so a tap (or the test bar) never moves the page */
function mpFrame(mp){
  const e=$('rdProbe'),ph=mp.clientHeight,a=e.offsetTop,b=ph-a-e.clientHeight;
  const g=frGeo(mp.clientWidth,ph,a,b,a-RD_BARS[0],b-RD_BARS[1],rdState().fit==='fill'),v=(k,x)=>mp.style.setProperty(k,x.toFixed(2)+'px');
  v('--gx',g.x);v('--gy',g.y);v('--gw',g.w);v('--gh',g.h);v('--gt',g.t);v('--gtp',g.tp);v('--gbp',g.bp);v('--gtx',g.tx);v('--gtw',g.tw);v('--gpw',g.pw);
  v('--gpx',g.x+g.t+g.pad);v('--gpt',g.y+g.tp+g.t+g.pad*.4);v('--gpb',ph-(g.y+g.tp+g.h-g.t-g.pad*.4));v('--gbw',g.w-2*g.t-2*g.pad*.6);
  return g;
}
const RD_BARS=[54,80];                                // height of the bars without the phone's own edges (same numbers as .rd-probe)

/* Space for the text inside a page (without its margins) */
function mpInner(mp){
  const cs=getComputedStyle(mp);
  const W=mp.clientWidth-(parseFloat(cs.paddingLeft)||0)-(parseFloat(cs.paddingRight)||0);
  const H=mp.clientHeight-(parseFloat(cs.paddingTop)||0)-(parseFloat(cs.paddingBottom)||0);
  return [W,H];
}

/* Exact Mushaf page (Digital Khatt, 15 lines) */
function mpDkHtml(p){
  const lines=MUSHAF[p-1],open=p<3;
  const [s0,a0]=QuranData.Page[p];
  let i=ayahIdx(s0,a0),wn=0,h='';
  const bas=mushafBasmala();
  for(const L of lines){
    if(L==='@B'){h+=`<div class="mp-ln mp-bas" lang="ar" dir="rtl"><span class="mp-t">${esc(bas)}</span></div>`;continue}
    if(L[0]==='@'){const s=+L.slice(2);h+=`<div class="mp-ln mp-sur"><div class="mp-sur-box" lang="ar" dir="rtl">${frSura(s)}</div></div>`;continue}
    const cen=L[0]==='~',txt=cen?L.slice(1):L;
    const ws=txt.split(' ').map(wd=>{
      const mk=wd.charCodeAt(0)===0x06DD;
      // the ayah number keeps its own text (hidden); the circle and the number you see are drawn by styles.css
      const sp=mk?`<span class="w mk${wd.length>3?' n3':''}" data-i="${i}" data-n="${esc(wd.slice(1))}"><span class="mk-t">${esc(wd)}</span></span>`
        :`<span class="w" data-i="${i}" data-w="${++wn}">${esc(wd)}</span>`;
      if(mk){i++;wn=0}
      return sp;
    }).join(' ');
    h+=`<div class="mp-ln mp-a${cen?' c':''}" lang="ar" dir="rtl"><span class="mp-t">${ws}</span></div>`;
  }
  return `<div class="mp dk${open?' open':''}${DK_W[p]?'':' measure'}" data-p="${p}" data-odd="${p%2}">${frHtml(p,open)}${h}</div>`;
}
/* Line fitting. Every 15-line page gets the same letter size (DK.size × the text width) and the same row height, like the printed
   book. Every line is measured once at 100px with a small word gap (DK.gap), word by word, with its normal and its wide letters.
   A short line first gets wide letters (the long kaf, noon, ba … of the print, made by the font itself), then a small sideways stretch
   (at most DK.hi; the longest line of the whole Mushaf, on page 566, is squeezed to about .85); only what is left goes between the words. */
const DK={size:.055,space:.1,gap:.08,hi:1.04,lead:1.7,safe:.998};   // space = width of the font's own space (em)
/* Before a meem the font keeps the kaf narrow. An invisible joiner (U+200D) between them lets it be wide (عليكم), as in the print.
   It is only added on screen: no letter or mark changes, and the text files stay as they are. */
const DK_KAF=/(ك[\u064B-\u065F\u0670\u06D6-\u06ED\u08F0-\u08F3]*)(?=م)/g;
function dkWide(w,on){
  if(w.classList.contains('mk'))return;
  const t0=w.textContent,t1=t0.replace(/\u200D/g,''),t2=on?t1.replace(DK_KAF,'$1\u200D'):t1;
  if(t2!==t0)w.textContent=t2;
}
const DK_W={};                                        // page → [{w: width at 100px, n: word gaps, c: centred, g: what each word gains with wide letters}]
function mpWidthsDk(mp){
  const p=mp.dataset.p;
  if(DK_W[p])return DK_W[p];
  mp.classList.add('measure');                       // a new page is already built this way, so this costs two layouts only
  const ls=[...mp.querySelectorAll('.mp-a')],wd=ln=>[...ln.firstChild.children].map(w=>w.getBoundingClientRect().width);
  const out=ls.map(ln=>{
    const t0=ln.firstChild;
    return {w:t0.getBoundingClientRect().width,n:t0.children.length-1,c:ln.classList.contains('c'),g:wd(ln)};
  });
  mp.classList.add('wide');
  mp.querySelectorAll('.mp-a .w').forEach(w=>dkWide(w,true));
  ls.forEach((ln,k)=>{out[k].g=wd(ln).map((x,j)=>x-out[k].g[j])});
  mp.querySelectorAll('.mp-a .w').forEach(w=>dkWide(w,false));
  mp.classList.remove('measure','wide');
  return DK_W[p]=out;
}
/* Letter size from the width, or from the height on low screens */
const mpSizeDk=(W,H)=>Math.min(W*DK.size,H/15/DK.lead);
function mpFitDk(mp,W,H,size){
  const ls=mpWidthsDk(mp),col=W*Math.min(1,size/(W*DK.size))*DK.safe,k1=size/100;
  mp.style.setProperty('--fs',size+'px');
  mp.style.setProperty('--rh',H/15+'px');
  mp.querySelectorAll('.mp-a').forEach((ln,k)=>{
    const l=ls[k];if(l.c)return;
    let nat=l.w*k1;
    const ws=ln.firstChild.children,on=new Set();
    l.g.map((x,j)=>[x*k1,j]).filter(x=>x[0]>size*.03).sort((a,b)=>b[0]-a[0]||a[1]-b[1]).forEach(([x,j])=>{if(nat+x<=col){nat+=x;on.add(j)}});
    for(let j=0;j<ws.length;j++){ws[j].classList.toggle('wl',on.has(j));dkWide(ws[j],on.has(j))}
    const sx=Math.min(DK.hi,col/nat),extra=l.n?Math.max(0,(col/sx-nat)/l.n):0;
    ln.style.setProperty('--sx',sx.toFixed(5));
    ln.style.setProperty('--ws',(size*(DK.gap-DK.space)+extra).toFixed(3)+'px');
  });
}
/* Pages 1 and 2: seven lines in a circle. The size is the largest at which every line stays inside it */
function mpFitOpen(mp,g){
  const ls=mpWidthsDk(mp),R=g.o.r,row=R*.262,n=7,v=(k,x)=>mp.style.setProperty(k,x.toFixed(2)+'px');
  const off=n-ls.length;                              // page 2 begins with the basmala line
  const size=Math.min(R*.165,...ls.map((l,k)=>{const y=Math.abs(k+off-3)*row+row*.25;return 2*Math.sqrt(R*R-y*y)*.94/l.w*100}));
  v('--fs',size);v('--rh',row);
  v('--gpx',g.x+g.o.cx-R);v('--gpt',g.y+g.o.cy-R);v('--gpb',mp.clientHeight-(g.y+g.o.cy+R));
  v('--obx',g.x+g.o.x);v('--oby',g.y+g.o.y);v('--obw',g.o.w);v('--obh',g.o.b);
}

/* Other scripts: the page's ayahs flow like a paragraph, sized so the whole page fits */
function mpFlowHtml(p,q,scriptId){
  const list=ayahsOnPage(p);
  let h='',flow='';
  const flush=()=>{if(flow){h+=`<div class="mp-flow${scriptId==='indopak'?' ip':''}" lang="ar" dir="rtl">${flow}</div>`;flow=''}};
  for(const [s,a] of list){
    const i=ayahIdx(s,a);
    let text=q[i];
    if(a===1){
      flush();
      h+=`<div class="mp-ln mp-sur"><div class="mp-sur-box" lang="ar" dir="rtl">${frSura(s)}</div></div>`;
      if(scriptId==='indopak'){
        if(s!==1&&s!==9)h+=`<div class="mp-ln mp-bas" lang="ar" dir="rtl"><span class="mp-t">${esc(q[0].split(' ').slice(0,4).join(' '))}</span></div>`;
      }else{
        const sp=splitBasmala(s,text,scriptId);
        if(sp.basmala){h+=`<div class="mp-ln mp-bas" lang="ar" dir="rtl"><span class="mp-t">${esc(sp.basmala)}</span></div>`;text=sp.rest}
      }
    }
    const words=text.split(' ').filter(Boolean).map((wd,k)=>`<span class="w" data-i="${i}" data-w="${k+1}">${esc(wd)}</span>`).join(' ');
    flow+=words+(scriptId==='indopak'?'':` <span class="w mk q-num" data-i="${i}">${arNum(a)}</span>`)+' ';
  }
  flush();
  return `<div class="mp flow${scriptId==='indopak'?' ip':''}" data-p="${p}" data-odd="${p%2}">${frHtml(p)}<div class="mp-in">${h}</div></div>`;
}
function mpFitFlow(mp,W,H){
  const inn=mp.querySelector('.mp-in');
  let lo=10,hi=Math.min(48,W/8),best=lo;
  for(let k=0;k<9;k++){
    const mid=(lo+hi)/2;
    mp.style.setProperty('--fs',mid+'px');
    if(inn.offsetHeight<=H){best=mid;lo=mid}else hi=mid;
  }
  mp.style.setProperty('--fs',best+'px');
  return best;
}

/* List view: ayah by ayah, with the chosen translations */
function surahHeaderHtml(s){
  const meta=QuranData.Sura[s];
  const type=meta[7]==='Meccan'?t('rd_meccan'):t('rd_medinan');
  return `<div class="q-surah" id="q-s${s}">
    <div class="q-surah-ar" lang="ar" dir="rtl">سُورَةُ ${esc(meta[4])}</div>
    <div class="q-surah-sub">${esc(s+'. '+surahName(s-1))} · ${esc(tn('rd_ayahs',meta[1]))} · ${esc(type)}</div>
  </div>`;
}
function hiddenText(text,showFirst){
  if(!showFirst)return `<span class="q-mask">${esc(text)}</span>`;
  const w=text.split(' ');
  return `${esc(w[0])} <span class="q-mask">${esc(w.slice(1).join(' '))}</span>`;
}
function rdListHtml(r){
  const fs=flowScript(r),q=QTXT[fs],list=ayahsOnPage(r.page);
  let h='';
  for(const [s,a] of list){
    const i=ayahIdx(s,a);
    let text=q[i];
    if(a===1){
      h+=surahHeaderHtml(s);
      const sp=splitBasmala(s,text,fs);
      if(sp.basmala){h+=`<div class="q-basmala q-size${r.size}" lang="ar" dir="rtl">${esc(sp.basmala)}</div>`;text=sp.rest}
    }
    const hidden=r.test&&!r.shown.has(i);
    const inner=hidden?hiddenText(text,r.hint.has(i)):esc(text);
    const num=fs==='indopak'?'':' '+ayahNumHtml(a);
    h+=`<div class="q-row${r.sel===i?' sel':''}" data-i="${i}">
      <div class="q-ref">${s}:${a}</div>
      <div class="q-ar q-size${r.size}${fs==='indopak'?' ip':''}" lang="ar" dir="rtl">${inner}${num}</div>
      ${r.trs.map(id=>{
        const m=QFILES[id],tx=QTXT[id]?QTXT[id][i]:null;
        if(tx==null)return `<div class="q-tr mu">${esc(r.errs[id]?t('rd_tr_failed'):t('rd_tr_loading'))}</div>`;
        return `<div class="q-tr${hidden?' hid':''}" lang="${m.lang}" dir="${m.dir}">${hidden?'<span class="q-mask">'+esc(tx)+'</span>':esc(tx)}</div>`;
      }).join('')}
    </div>`;
  }
  const p=r.page;
  h+=`<div class="q-nav">
      <button class="g" ${p<=1?'disabled':''} onclick="rdNav(-1)">‹ ${esc(t('rd_prev'))}</button>
      <span class="pill">${p} / 604</span>
      <button ${p>=604?'disabled':''} onclick="rdNav(1)">${esc(t('rd_next'))} ›</button></div>`;
  return h;
}

/* ------------------------------ Marks on the page ------------------------- */
function rdMarkAll(){
  const r=rdState(),st=$('rdStage');
  if(!st)return;
  if(r.coach&&typeof coSyncShown==='function')coSyncShown();
  const bms=new Set(bmLoad().map(x=>x.i));
  const hidden=r.test?new Set(rdVisibleAyahIdx().filter(i=>!r.shown.has(i))):null;
  const ws=r.wsel,rg=r.test?null:rdSelRange();
  st.querySelectorAll('.w').forEach(el=>{
    const i=+el.dataset.i,mk=el.classList.contains('mk');
    el.classList.toggle('bm',bms.has(i)&&mk);
    if(mk)el.classList.toggle('sim',Boolean(r.simMark&&typeof simCount==='function'&&simCount(i)>0));
    el.classList.toggle('wsel',Boolean(ws&&ws.i===i&&!mk&&String(ws.w)===el.dataset.w));
    const hid=Boolean(hidden&&hidden.has(i)&&!mk);
    el.classList.toggle('hid',hid);
    el.classList.toggle('hint',hid&&r.hint.has(i)&&el.dataset.w==='1');
  });
  st.querySelectorAll('.q-row').forEach(el=>{
    const i=+el.dataset.i;
    el.classList.toggle('sel',Boolean(rg&&i>=rg[0]&&i<=rg[1]));
    el.classList.toggle('play',typeof AU!=='undefined'&&AU.hl===i);
  });
  rdDrawHl();
}
function rdFocusSel(){
  const r=rdState();
  if(r.view!=='list'||r.sel==null)return;
  const el=document.querySelector(`.q-row[data-i="${r.sel}"]`);
  if(el&&el.scrollIntoView)el.scrollIntoView({block:'center'});
}

/* One soft block per ayah that follows the ayah's own lines (selected ayah, and the ayah being recited) */
function rdHlSet(){
  const r=rdState(),m=new Map();
  const rg=r.test?null:rdSelRange();
  if(rg){const ids=[];for(let k=rg[0];k<=rg[1]&&ids.length<400;k++)ids.push(k);m.set('sel',ids)}
  const pl=(typeof AU!=='undefined')?AU.hl:null;
  if(pl!=null)m.set('play',[pl]);
  if(r.coach&&typeof coCur==='function'){const ci=coCur(r.coach);if(ci!=null)m.set('coach',[ci])}
  return m;
}
function rdDrawHl(){
  const st=$('rdStage');if(!st)return;
  st.querySelectorAll('.hl-blk').forEach(e=>e.remove());
  const set=rdHlSet();
  if(!set.size)return;
  st.querySelectorAll('.mp').forEach(mp=>{
    set.forEach((ids,cls)=>{
      const ws=mp.querySelectorAll(ids.map(i=>`.w[data-i="${i}"]`).join(','));
      if(!ws.length)return;
      const base=mp.getBoundingClientRect(),bl=mp.clientLeft||0,bt=mp.clientTop||0;
      const lines=new Map();
      ws.forEach(w=>{
        const ln=w.closest('.mp-ln');
        let lh=0;
        if(!ln){const fl=w.closest('.mp-flow');lh=fl?parseFloat(getComputedStyle(fl).lineHeight)||0:0}
        for(const rc of w.getClientRects()){
          if(!rc.width)continue;
          const cy=(rc.top+rc.bottom)/2,key=ln||Math.round(cy/6);
          let top=rc.top,bot=rc.bottom;
          if(ln){const lr=ln.getBoundingClientRect();top=lr.top;bot=lr.bottom}
          else if(lh){top=cy-lh/2;bot=cy+lh/2}
          const o=lines.get(key);
          if(o){o.l=Math.min(o.l,rc.left);o.r=Math.max(o.r,rc.right);o.t=Math.min(o.t,top);o.b=Math.max(o.b,bot)}
          else lines.set(key,{l:rc.left,r:rc.right,t:top,b:bot});
        }
      });
      [...lines.values()].sort((a,b)=>a.t-b.t).forEach((o,k,arr)=>{
        const d=document.createElement('div');
        d.className='hl-blk '+cls+(k===0?' first':'')+(k===arr.length-1?' last':'');
        d.style.left=(o.l-base.left-bl-3)+'px';d.style.width=(o.r-o.l+6)+'px';
        d.style.top=(o.t-base.top-bt)+'px';d.style.height=(o.b-o.t)+'px';
        mp.appendChild(d);
      });
    });
  });
}
/* Screen position of an ayah's first line (for the floating menu) */
function rdAyahAnchor(i){
  const st=$('rdStage');if(!st)return null;
  const b=st.querySelector(`.mp .hl-blk.sel`)||st.querySelector(`.q-row[data-i="${i}"]`);
  if(!b)return null;
  const rc=b.getBoundingClientRect();
  return {x:rc.left+rc.width/2,top:rc.top,bottom:rc.bottom};
}

/* ------------------------------ Gestures ---------------------------------- */
function rdHook(){
  const st=$('rdStage');
  if(st){
    st.onpointerdown=rdPtrDown;st.onpointermove=rdPtrMove;st.onpointerup=rdPtrUp;st.onpointercancel=()=>{clearTimeout(RD_LPT);if(RD_PT&&RD_PT.drag)rdSnapBack();RD_PT=null};
  }
  if(!RD_HOOKED){
    RD_HOOKED=true;
    let to=null;
    window.addEventListener('resize',()=>{clearTimeout(to);to=setTimeout(()=>{if(TAB==='quran'&&$('rdStage'))rdPaint()},220)});
    document.addEventListener('keydown',e=>{
      if(TAB!=='quran'||$('modalRoot').innerHTML)return;
      const el=e.target;if(el&&/INPUT|TEXTAREA|SELECT/.test(el.tagName))return;
      const r=rdState();
      if(e.key==='ArrowLeft')rdNav(r.turn==='mushaf'?1:-1);
      else if(e.key==='ArrowRight')rdNav(r.turn==='mushaf'?-1:1);
      else if(e.key==='Escape'&&r.sel!=null)rdSelect(null);
      else if(e.key===' '&&typeof auToggle==='function'){e.preventDefault();auToggle()}
    });
  }
}
function rdNextPageUnit(dir){
  const u=RD_UNIT+dir*rdStep();
  if(RD_SPREAD)return (u<1||u>603)?null:u;
  return (u<1||u>604)?null:u;
}
function rdPtrDown(e){
  if(RD_BUSY||(e.pointerType==='mouse'&&e.button!==0))return;
  RD_PT={x:e.clientX,y:e.clientY,t:Date.now(),id:e.pointerId,drag:false,dx:0,tgt:e.target,lp:false,moved:false};
  clearTimeout(RD_LPT);
  const w=e.target&&e.target.closest?e.target.closest('.w, .q-row'):null;
  if(w&&w.dataset.i!=null){
    const i=+w.dataset.i,x=e.clientX,y=e.clientY,pt=RD_PT;
    const wn=(w.classList.contains('w')&&!w.classList.contains('mk')&&w.dataset.w)?+w.dataset.w:0;
    RD_LPT=setTimeout(()=>{                       // press and hold ≈ 0.5 s: the ayah menu
      if(RD_PT!==pt||pt.drag||pt.moved)return;
      pt.lp=true;
      try{if(navigator.vibrate)navigator.vibrate(12)}catch(_){}
      rdOpenAyahMenu(i,x,y,wn);
    },500);
  }
}
function rdPtrMove(e){
  if(!RD_PT||e.pointerId!==RD_PT.id)return;
  const r=rdState(),dx=e.clientX-RD_PT.x,dy=e.clientY-RD_PT.y;
  if(!RD_PT.moved&&(Math.abs(dx)>10||Math.abs(dy)>10)){RD_PT.moved=true;clearTimeout(RD_LPT)}
  if(RD_PT.lp)return;
  if(!RD_PT.drag&&r.view==='page'&&Math.abs(dx)>10&&Math.abs(dx)>Math.abs(dy)*1.3){
    RD_PT.drag=true;
    try{$('rdStage').setPointerCapture(e.pointerId)}catch(_){}
    const tr=$('rdTrack');if(tr)tr.style.transition='none';
  }
  if(RD_PT.drag){
    RD_PT.dx=dx;
    const towardNext=(r.turn==='mushaf')?dx>0:dx<0;
    const has=rdNextPageUnit(towardNext?1:-1)!=null;
    const tr=$('rdTrack');
    if(tr)tr.style.transform=`translateX(${has?dx:dx*0.2}px)`;
  }
}
function rdSnapBack(){
  const tr=$('rdTrack');if(!tr)return;
  tr.style.transition='transform .2s ease-out';tr.style.transform='none';
}
function rdPtrUp(e){
  if(!RD_PT||e.pointerId!==RD_PT.id)return;
  clearTimeout(RD_LPT);
  const p=RD_PT;RD_PT=null;
  if(p.lp)return;                                  // the long press already opened the menu
  const r=rdState(),dt=Date.now()-p.t;
  if(p.drag){
    const W=$('rdStage').clientWidth,dx=p.dx,v=Math.abs(dx)/Math.max(dt,1);
    const go=Math.abs(dx)>Math.max(60,W*0.22)||(v>0.5&&Math.abs(dx)>30);
    const towardNext=(r.turn==='mushaf')?dx>0:dx<0;
    const dir=towardNext?1:-1;
    if(go&&rdNextPageUnit(dir)!=null)rdSlide(dir);else rdSnapBack();
    return;
  }
  if(Math.abs(e.clientX-p.x)<10&&Math.abs(e.clientY-p.y)<10&&dt<700){RD_TAPT=Date.now();rdTap(p.tgt)}
}
/* A plain tap shows/hides the bars. Tapping a word of the selected ayah marks just that word. Tapping elsewhere closes the menu. */
/* The click that follows a tap can land on the outer box: ignore it */
function rdRootClick(e){if(e.target!==e.currentTarget||Date.now()-RD_TAPT<600)return;rdTap(null)}
function rdTap(target){
  const r=rdState();
  if(target&&target.closest&&target.closest('button,a,input,select,textarea,.rd-bub'))return;
  const w=target&&target.closest?target.closest('.w, .q-row'):null;
  if(r.test&&r.coach){if(w&&w.dataset.i!=null&&+w.dataset.i===coCur(r.coach))coReveal();return}
  if(r.test&&w&&w.dataset.i!=null){rdTestToggle(+w.dataset.i);return}
  if(r.sel!=null){
    const wd=w&&w.classList.contains('w')&&!w.classList.contains('mk')?w:null;
    const ti=w&&w.dataset.i!=null?+w.dataset.i:null;
    if(ti!=null&&(ti!==r.sel||r.selTo!=null)){      // tap another ayah: the selection stretches to it
      r.selTo=ti===r.sel?null:ti;r.wsel=null;
      rdMarkAll();rdBubble();return;
    }
    if(wd&&+wd.dataset.i===r.sel&&wd.dataset.w){
      const k=+wd.dataset.w;
      r.wsel=(r.wsel&&r.wsel.i===r.sel&&r.wsel.w===k)?null:{i:r.sel,w:k};
      rdMarkAll();rdBubble();
      if(r.wsel&&r.wordAudio===true&&typeof wbwPlay==='function')wbwPlay(r.sel,k,wd);
      return;
    }
    rdClearSel();return;
  }
  if(r.tapWord&&w&&w.classList.contains('w')&&!w.classList.contains('mk')&&w.dataset.w&&typeof wbwPlay==='function'){wbwPlay(+w.dataset.i,+w.dataset.w,w);return}
  rdToggleUi();
}

/* Turn pages */
function rdSetPage(p){
  const r=rdState();
  r.page=Math.min(604,Math.max(1,p));r.sel=null;r.wsel=null;r.focus=null;r.shown=new Set();r.hint=new Set();
  rdSave();
}
function rdNav(dir){
  const r=rdState();
  if(RD_BUSY)return;
  if(r.view==='list'){
    const np=r.page+dir;if(np<1||np>604)return;
    rdSetPage(np);rdPaint();return;
  }
  if(!RD_PANELS||rdNextPageUnit(dir)==null)return;
  rdSlide(dir);
}
function rdSlide(dir){
  const r=rdState(),tr=$('rdTrack'),W=$('rdStage').clientWidth;
  if(!tr||RD_BUSY)return;
  RD_BUSY=true;
  const ns=rdNextSign();
  const shift=-(dir>0?ns:-ns)*W;
  const reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  tr.style.transition=reduce?'none':'transform .27s cubic-bezier(.2,.8,.2,1)';
  tr.style.transform=`translateX(${shift}px)`;
  setTimeout(()=>rdCommit(dir),reduce?0:280);
}
function rdCommit(dir){
  const r=rdState(),step=rdStep();
  if(!RD_PANELS){RD_BUSY=false;return}
  const u=RD_UNIT+dir*step;
  RD_UNIT=u;
  rdSetPage(u);
  if(dir>0){RD_PANELS=[RD_PANELS[1],RD_PANELS[2],RD_PANELS[0]];rdPlace();rdPaintPanel(RD_PANELS[2],u+step)}
  else{RD_PANELS=[RD_PANELS[2],RD_PANELS[0],RD_PANELS[1]];rdPlace();rdPaintPanel(RD_PANELS[0],u-step)}
  rdUpdateTop();rdMarkAll();rdUpdateAbar();
  RD_BUSY=false;
}

/* ------------------------------ Ayah menu (floating bubble) ---------------- */
/* Selected ayahs: one ayah, or a range (long-press one ayah, then tap another) */
function rdSelRange(){
  const r=rdState();if(r.sel==null)return null;
  const b=r.selTo==null?r.sel:r.selTo;
  return [Math.min(r.sel,b),Math.max(r.sel,b)];
}
function rdRangeRef(lo,hi){
  const [s1,a1]=ayahRef(lo),[s2,a2]=ayahRef(hi);
  if(lo===hi)return `${surahName(s1-1)} · ${s1}:${a1}`;
  if(s1===s2)return `${surahName(s1-1)} · ${s1}:${a1}–${a2}`;
  return `${surahName(s1-1)} ${s1}:${a1} – ${surahName(s2-1)} ${s2}:${a2}`;
}
function rdClearSel(){const r=rdState();r.sel=null;r.selTo=null;r.wsel=null;rdBubbleHide();rdMarkAll();rdUpdateAbar()}
function rdSelect(i){
  const r=rdState();
  r.sel=i;r.selTo=null;r.wsel=null;
  rdMarkAll();rdUpdateAbar();
}
function rdOpenAyahMenu(i,x,y,wn){
  const r=rdState();
  if(r.test)return;
  r.sel=i;r.selTo=null;r.wsel=wn?{i,w:wn}:null;
  if(wn&&r.wordAudio===true&&typeof wbwPlay==='function')wbwPlay(i,wn,document.querySelector(`.rd-sp .w[data-i="${i}"][data-w="${wn}"]`));
  rdMarkAll();
  rdBubble(x,y);
}
function rdBubbleHide(){const b=$('rdBub');if(b){b.hidden=true;b.innerHTML=''}}
function rdBubble(x,y){
  const r=rdState(),b=$('rdBub'),root=$('rd');
  if(!b||!root||r.sel==null)return;
  const [lo,hi]=rdSelRange(),bm=bmHas(lo);
  const act=(fn,glyph,label,on)=>`<button type="button" role="menuitem" class="${on?'on':''}" onclick="${fn}">${glyph}<span>${esc(label)}</span></button>`;
  const n=hi-lo+1;
  const sjl=(n===1&&typeof sajLabel==='function')?sajLabel(lo):'';
  b.innerHTML=`<div class="rd-bub-ref"><span>${esc(rdRangeRef(lo,hi))}${sjl?` <i class="rd-bub-sj">${esc(sjl)}</i>`:''}${n>1?` <i class="rd-bub-n">${esc(tn('rd_ayahs',n))}</i>`:''}</span><button type="button" class="rd-bub-x" aria-label="${esc(t('btn_close'))}" onclick="rdClearSel()">✕</button></div>
    ${n===1?(r.wsel?wbwBubbleLine():`<div class="rd-bub-hint">${esc(t('rv_range_hint'))}</div>`):''}
    <div class="rd-bub-row">
      ${act('rdAyahBm()',bm?RD_ICO.bmOn:RD_ICO.bm,bm?t('rv_ab_bookmarked'):t('rv_ab_bookmark'),bm)}
      ${act('rdBubbleHide();rdAyahNote()',RD_ICO.note,t('rv_ab_note'))}
      ${act('rdAyahShare()',RD_ICO.share,t('rv_ab_share'))}
      ${act('rdBubbleHide();'+(n>1?`openRangeSheet(${lo},${hi})`:`openReaderSheet(${lo})`),RD_ICO.globe,t('rv_ab_tr'))}
      ${act(`rdBubbleHide();rdPlayRange(${lo},${hi})`,RD_ICO.play,t('au_play'))}
      ${act(`rdBubbleHide();coStartRange(${lo},${hi})`,RD_ICO.coach,t('co_test_btn'))}
      ${n===1&&typeof simCount==='function'&&simCount(lo)?act(`rdBubbleHide();openSimilarSheet(${lo})`,RD_ICO.sim,t('sim_btn',{n:simCount(lo)})):''}
    </div>`;
  b.hidden=false;
  const W=root.clientWidth,H=root.clientHeight,bw=b.offsetWidth,bh=b.offsetHeight;
  const an=rdAyahAnchor(r.sel);
  let cx=(typeof x==='number')?x:(an?an.x:W/2);
  let left=Math.min(W-bw-8,Math.max(8,cx-bw/2));
  const topLimit=(parseFloat(getComputedStyle(root).getPropertyValue('--sat'))||0)+64;
  let ty=(an?an.top:(y||H/2))-bh-12;
  if(ty<topLimit)ty=Math.min(H-bh-90,(an?an.bottom:(y||H/2))+14);
  b.style.left=left+'px';b.style.top=ty+'px';
}
function rdUpdateAbar(){
  if(typeof bkSync==='function')bkSync();
  const r=rdState(),bar=$('rdAbar');
  if(!bar)return;
  const el=$('rd');
  if(r.test&&r.coach&&typeof coPanelHtml==='function'){
    rdBubbleHide();bar.hidden=false;bar.classList.add('tst');bar.innerHTML=coPanelHtml();
    if(el)el.classList.add('has-bar');return;
  }
  if(r.test){
    rdBubbleHide();
    const vis=rdVisibleAyahIdx(),hid=vis.filter(i=>!r.shown.has(i)).length;
    bar.hidden=false;bar.classList.add('tst');
    bar.innerHTML=`<div class="rd-test"><div class="rd-test-lbl">${esc(t('rd_test_on'))} · ${esc(t('rd_shown',{a:vis.length-hid,b:vis.length}))}</div>
      <div class="q-testbtns">
        <button type="button" class="rd-tplay" id="rdTPlay" aria-label="${esc(t('au_play'))}" onclick="auToggle()"></button>
        <button class="g sm" onclick="rdHint()">${gi('bulb')} ${esc(t('rd_hint'))}</button>
        <button class="sm" onclick="rdRevealNext()">${esc(t('rd_reveal_next'))}</button>
        <button class="g sm" onclick="${hid?'rdRevealAll()':'rdHideAll()'}">${esc(hid?t('rd_reveal_all'):t('rd_hide_all'))}</button>
        <button class="g sm" aria-label="${esc(t('btn_close'))}" onclick="rdToggleTest()">✕</button>
      </div></div>`;
    rdTestPlayUpd();
    if(el)el.classList.add('has-bar');
    return;
  }
  bar.hidden=true;bar.innerHTML='';bar.classList.remove('tst');
  if(el)el.classList.remove('has-bar');
  if(r.sel==null)rdBubbleHide();
}
/* Play the selected range (Repeat and speed from the player still apply) */
function rdPlayRange(lo,hi){
  if(lo===hi){auPlayAyah(lo);return}
  AU.pf=lo;AU.pt=hi;
  auPlayAyah(lo,{from:lo,to:hi,only:true,runSet:AU.setN});
}
/* Translations of a range: each ayah with its number, one after another */
function openRangeSheet(lo,hi){
  const r=rdState(),fs=flowScript(r);
  const need=[fs,...r.trs].filter(id=>!QTXT[id]);
  let body;
  if(need.length){
    body=`<div class="rd-sheet-load" aria-busy="true"><div class="q-spin" aria-hidden="true"></div><div class="mu">${esc(t('rd_tr_loading'))}</div></div>`;
    Promise.all(need.map(id=>loadQText(id).catch(()=>{}))).then(()=>{if($('rdRangeBody'))openRangeSheet(lo,hi)});
  }else{
    let h='';
    for(let i=lo;i<=hi&&i<lo+120;i++){
      const [s,a]=ayahRef(i);let ar=QTXT[fs][i];
      if(a===1)ar=splitBasmala(s,ar,fs).rest;
      h+=`<div class="rd-rg-item"><div class="rd-rg-ref">${s}:${a}</div><div class="rd-sheet-ar${fs==='indopak'?' ip':''}" lang="ar" dir="rtl">${esc(ar)}${fs==='indopak'?'':' '+ayahNumHtml(a)}</div>`+
        r.trs.filter(id=>QTXT[id]).map(id=>{const m=QFILES[id];return `<div class="rd-sheet-tr"><div class="q-tr" lang="${m.lang}" dir="${m.dir}">${esc(QTXT[id][i])}</div><div class="q-trn">${esc(m.name)}</div></div>`}).join('')+`</div>`;
    }
    body=h+(r.trs.length?`<div class="mu" style="font-size:.76rem;margin-top:8px">${esc(t('rv_tr_disclaimer'))}</div>`:`<div class="mu" style="margin:12px 0">${esc(t('rv_tr_none'))}</div>`)+
      `<div style="margin-top:10px"><button class="g sm" onclick="openReaderTrPicker()">${RD_ICO.globe} ${esc(t('tp_title'))}</button></div>`;
  }
  rdSheet(`${rdSheetHead(rdRangeRef(lo,hi))}<div id="rdRangeBody" style="margin-top:12px">${body}</div>`,t('rv_ab_tr'));
}
/* Play/pause icon on the compact test panel follows the audio state */
function rdTestPlayUpd(){
  const b=$('rdTPlay');if(!b)return;
  const on=AU.state==='playing'||AU.state==='loading';
  b.innerHTML=on?RD_ICO.pause:RD_ICO.play;
  b.setAttribute('aria-label',t(on?'au_pause':'au_play'));
}
function rdAyahBm(){
  const r=rdState();if(r.sel==null)return;
  const [lo,hi]=rdSelRange();
  const on=bmToggle(lo,hi>lo?hi:undefined);
  toast(t(on?'rv_bm_added':'rv_bm_removed'));
  rdMarkAll();rdUpdateAbar();
  const b=$('rdBub');if(b&&!b.hidden)rdBubble();
}
function rdAyahNote(){
  const r=rdState();if(r.sel==null)return;
  const [lo,hi]=rdSelRange();
  NOTE_DRAFT=Object.assign(blankDraft(),{title:t('rv_note_title',{ref:rdRangeRef(lo,hi).replace(' · ',' ')}),html:''});
  sv('hifdh_note_draft',NOTE_DRAFT);
  EDIT_NOTE_ID=null;SHOW_COMPOSER=true;VIEW_NOTE_ID=null;
  ensureData();const st=loadState();st.libSubTab='notes';saveState(st);if(D)D.state=st;
  setTab('library');
}
function rdShareText(i){
  const r=rdState(),[s,a]=ayahRef(i),fs=flowScript(r);
  const arr=QTXT[fs]||QTXT.ar;
  let ar=arr?arr[i]:'';
  if(arr&&a===1)ar=splitBasmala(s,ar,fs).rest;
  const parts=[ar+(fs==='indopak'?'':' ﴿'+arNum(a)+'﴾')];
  r.trs.forEach(id=>{if(QTXT[id])parts.push(QTXT[id][i])});
  parts.push(`— ${surahName(s-1)} ${s}:${a}`);
  return parts.filter(Boolean).join('\n\n');
}
async function rdAyahShare(){
  const r=rdState();if(r.sel==null)return;
  const [lo,hi]=rdSelRange();rdBubbleHide();
  try{await Promise.all([loadQText(flowScript(r)),...r.trs.map(id=>loadQText(id))])}catch(e){}
  let text;
  if(lo===hi)text=rdShareText(lo);
  else{
    const fs=flowScript(r),arr=QTXT[fs]||QTXT.ar,ar=[],trs=r.trs.map(()=>[]);
    for(let i=lo;i<=hi;i++){
      const [s,a]=ayahRef(i);let x=arr?arr[i]:'';
      if(arr&&a===1)x=splitBasmala(s,x,fs).rest;
      ar.push(x+(fs==='indopak'?'':' ﴿'+arNum(a)+'﴾'));
      r.trs.forEach((id,k)=>{if(QTXT[id])trs[k].push(`(${a}) ${QTXT[id][i]}`)});
    }
    text=[ar.join(' '),...trs.map(x=>x.join(' ')),'— '+rdRangeRef(lo,hi).replace(' · ',' ')].filter(Boolean).join('\n\n');
  }
  try{
    if(navigator.share){await navigator.share({text});return}
  }catch(e){if(e&&e.name==='AbortError')return}
  try{await navigator.clipboard.writeText(text);toast(t('rv_copied'))}catch(e){toast(t('rv_share_fail'))}
}

/* ------------------------------ Self-test --------------------------------- */
function rdToggleTest(){
  const r=rdState();
  if(r.test&&r.coach&&typeof coPause==='function')coPause();
  r.test=!r.test;r.shown=new Set();r.hint=new Set();r.sel=null;
  if(r.test){r.ui=false;rdApplyUi()}                // the top bar would cover the first line
  const el=$('rd');if(el)el.classList.toggle('test',r.test);
  if(r.view==='list')rdPaint();else{rdUpdateAbar();rdRefit()}
}
function rdTestToggle(i){
  const r=rdState();
  if(r.shown.has(i))r.shown.delete(i);else r.shown.add(i);
  if(r.view==='list'){const y=$('rdList')?$('rdList').scrollTop:0;rdBuildStage();const l=$('rdList');if(l)l.scrollTop=y}
  else rdMarkAll();
  rdUpdateAbar();
}
const rdHiddenIdx=()=>rdVisibleAyahIdx().filter(i=>!rdState().shown.has(i));
function rdRevealNext(){const r=rdState(),h=rdHiddenIdx();if(h.length)rdTestToggle(h[0])}
function rdHint(){
  const r=rdState(),h=rdHiddenIdx();
  const target=h.find(i=>!r.hint.has(i));
  if(target==null)return;
  r.hint.add(target);
  if(r.view==='list'){const y=$('rdList').scrollTop;rdBuildStage();$('rdList').scrollTop=y}else rdMarkAll();
  rdUpdateAbar();
}
function rdRevealAll(){const r=rdState();rdVisibleAyahIdx().forEach(i=>r.shown.add(i));if(r.view==='list')rdBuildStage();else rdMarkAll();rdUpdateAbar()}
function rdHideAll(){const r=rdState();r.shown=new Set();r.hint=new Set();if(r.view==='list')rdBuildStage();else rdMarkAll();rdUpdateAbar()}

/* ------------------------------ Sheets ------------------------------------ */
function rdSheet(inner,label){
  $('modalRoot').innerHTML=`<div class="modal-bg" onclick="closeModal()">
    <div class="modal-card sheet" role="dialog" aria-modal="true" aria-label="${esc(label)}" onclick="event.stopPropagation()">${inner}</div></div>`;
}
const rdSheetHead=(title,extra)=>`<div class="row" style="gap:8px"><h2 style="margin:0;min-width:0">${esc(title)}</h2><span style="display:flex;gap:6px;align-items:center">${extra||''}<button class="g sm" onclick="closeModal()">${esc(t('btn_close'))}</button></span></div>`;

/* ---- Menu (⋮) ---- */
function openReaderMenu(){
  const r=rdState();
  const row=(fn,ico,label,sub)=>`<button type="button" class="list-row" onclick="${fn}"><span class="rv-ico" aria-hidden="true">${ico}</span><span class="list-body"><span class="list-title">${esc(label)}</span>${sub?`<span class="list-sub">${esc(sub)}</span>`:''}</span><span class="chev" aria-hidden="true">›</span></button>`;
  const tile=(fn,ico,label,on)=>`<button type="button" role="switch" aria-checked="${on}" class="rv-tile${on?' on':''}" onclick="${fn}">${ico}<b>${esc(label)}</b><small>${esc(t(on?'rv_on':'rv_off'))}</small></button>`;
  rdSheet(`${rdSheetHead(t('rv_menu'))}
    <div class="rv-tiles">${tile('rdToggleNight()',gi('moon'),t('rv_night'),rdIsNight())}${tile('closeModal();rdToggleTest()',gi('eyeoff'),t('rd_test'),r.test)}</div>
    <div class="list-card" style="margin-top:12px">
      ${row('closeModal();openReaderSearch()',gi('search'),t('rv_search'),t('rv_menu_search_sub'))}
      ${row('closeModal();auOpenReciters()',gi('headphones'),t('au_reciter'),auReciterName())}
      ${row('closeModal();openAudioManager()',RD_ICO.down,t('ad_title'),t('ad_menu_sub'))}
      ${row('openReaderSettings()',gi('gear'),t('rv_set_title'),t('rv_menu_set_sub'))}
      ${row('openReaderSources()',RD_ICO.info,t('rv_sources'),t('rv_sources_sub'))}
    </div>`,t('rv_menu'));
}
/* The reading screen has its own light: day, night, or the same as the app. applyTheme() (app.js) reads it while the Mushaf is open */
const rdIsNight=()=>document.documentElement.getAttribute('data-theme')==='dark';
function rdLight(m){const r=rdState();r.mode=m;rdSave();applyTheme(loadState())}
function rdShowLight(){const el=$('rd'),n=rdIsNight();if(!el||el.classList.contains('night')===n)return;el.classList.toggle('night',n);document.body.classList.toggle('rd-night',n);rdRefit()}
function rdToggleNight(){rdLight(rdIsNight()?'day':'night');openReaderMenu()}

/* ---- Text sources (ⓘ) ---- */
function openReaderSources(){
  rdSheet(`${rdSheetHead(t('rv_sources'))}
    <ul class="pv-list" style="margin-top:12px">
      <li>${esc(t('rv_src_dk'))}</li>
      <li>${esc(t('rv_src_tanzil'))} <a href="https://tanzil.net" target="_blank" rel="noopener noreferrer">tanzil.net ↗</a></li>
      <li>${esc(t('rv_src_qul'))} <a href="https://qul.tarteel.ai" target="_blank" rel="noopener noreferrer">qul.tarteel.ai ↗</a></li>
      <li>${esc(t('sim_src'))}</li>
      <li>${esc(t('tf_credit_about'))} <a href="https://quranenc.com" target="_blank" rel="noopener noreferrer">QuranEnc.com ↗</a></li>
      <li>${esc(t('wbw_src'))}</li>
    </ul>
    <div class="mu" style="margin-top:10px">${esc(t('rv_src_note'))}</div>`,t('rv_sources'));
}

/* ---- Translation sheet for one ayah ---- */
let RD_SHEET_I=null, RD_SHEET_TAB='tr';
function openReaderSheet(i){
  if(i==null||isNaN(i))i=rdState().sel;
  if(i==null||isNaN(i))return;
  RD_SHEET_I=+i;RD_SHEET_TAB='tr';
  rdSheetRender();
}
function rdSheetStep(d){
  const n=RD_SHEET_I+d;
  if(n<0||n>=AYAH_TOTAL)return;
  RD_SHEET_I=n;
  const r=rdState(),[s,a]=ayahRef(n),p=pageOfAyah(s,a);
  r.sel=n;
  if(rdPagesOfUnit(RD_UNIT).includes(p)){rdMarkAll();rdUpdateAbar()}
  else{r.page=p;rdSave();rdPaint()}
  rdSheetRender();
}
function rdSheetRender(){
  const r=rdState(),i=RD_SHEET_I,[s,a]=ayahRef(i),fs=flowScript(r);
  const need=[fs,...r.trs].filter(id=>!QTXT[id]);
  let body;
  if(need.length){
    body=`<div class="rd-sheet-load" aria-busy="true"><div class="q-spin" aria-hidden="true"></div><div class="mu">${esc(t('rd_tr_loading'))}</div></div>`;
    Promise.all(need.map(id=>loadQText(id).catch(e=>{r.errs[id]=e.kind||'net'}))).then(()=>{if(RD_SHEET_I===i&&$('rdSheetBody'))rdSheetRender()});
  }else{
    let ar=QTXT[fs][i];
    if(a===1)ar=splitBasmala(s,ar,fs).rest;
    const arHtml=`<div class="rd-sheet-ar${fs==='indopak'?' ip':''}" lang="ar" dir="rtl">${esc(ar)}${fs==='indopak'?'':' '+ayahNumHtml(a)}</div>`;
    const trSel=ld('hifdh_sheet_tr','first');
    const shownTrs=r.trs.length<=1||trSel==='all'?r.trs:[r.trs.includes(trSel)?trSel:r.trs[0]];
    const trPick=r.trs.length>1?`<select class="sh-pick" aria-label="${esc(t('tp_title'))}" onchange="sv('hifdh_sheet_tr',this.value);rdSheetRender()">${r.trs.map(id=>`<option value="${id}"${shownTrs.length===1&&shownTrs[0]===id?' selected':''}>${esc(QFILES[id].name)}</option>`).join('')}<option value="all"${trSel==='all'?' selected':''}>${esc(t('sh_all_tr',{n:r.trs.length}))}</option></select>`:'';
    const trs=r.trs.length?trPick+shownTrs.map(id=>{
      const m=QFILES[id];
      if(!QTXT[id])return `<div class="rd-sheet-tr"><div class="q-trn">${esc(m.name)}</div><div class="ai-status err">${esc(t('rd_tr_failed'))} <button class="linkbtn" onclick="rdRetry();rdSheetRender()">${esc(t('rd_retry'))}</button></div></div>`;
      return `<div class="rd-sheet-tr"><div class="q-tr" lang="${m.lang}" dir="${m.dir}">${esc(QTXT[id][i])}</div><div class="q-trn">${esc(m.name)}</div></div>`;
    }).join('')+`<div class="mu" style="font-size:.76rem;margin-top:8px">${esc(t('rv_tr_disclaimer'))}</div>`
    :`<div class="mu" style="margin:12px 0">${esc(t('rv_tr_none'))}</div>`;
    const pick=`<div style="margin-top:10px"><button class="g sm" onclick="openReaderTrPicker(true)">${RD_ICO.globe} ${esc(t('tp_title'))}</button></div>`;
    body=RD_SHEET_TAB==='tr'?arHtml+trs+pick:(RD_SHEET_TAB==='tafsir'?arHtml.replace('class="rd-sheet-ar','class="rd-sheet-ar sm')+tfTabHtml(i):(RD_SHEET_TAB==='roots'?rootsTabHtml(i):wbwTabHtml(i)));
  }
  const bm=bmHas(i);
  rdSheet(`<div class="row" style="gap:8px">
      <button class="g sm" aria-label="${esc(t('rv_prev_ayah'))}" ${i<=0?'disabled':''} onclick="rdSheetStep(-1)">‹</button>
      <h2 style="margin:0;flex:1;text-align:center;font-size:1rem">${esc(surahName(s-1))} · ${s}:${a}</h2>
      <button class="g sm" aria-label="${esc(t('rv_next_ayah'))}" ${i>=AYAH_TOTAL-1?'disabled':''} onclick="rdSheetStep(1)">›</button>
    </div>
    <div class="seg3 rd-tabs3 rd-tabs4" role="tablist" style="margin-top:10px">${[['tr','rs_tab_tr'],['tafsir','rs_tab_tafsir'],['wbw','rs_tab_words'],['roots','rs_tab_roots']].map(([k,l])=>`<span role="tab" aria-selected="${RD_SHEET_TAB===k}" class="${RD_SHEET_TAB===k?'on':''}" onclick="rdSheetTab('${k}')">${esc(t(l))}</span>`).join('')}</div>
    <div id="rdSheetBody" data-i="${i}" style="margin-top:12px">${body}</div>
    <div class="row" style="gap:8px;margin-top:14px;justify-content:flex-end">
      <button class="g sm" onclick="rdSheetBm()">${bm?gi('mark')+' '+esc(t('rv_ab_bookmarked')):gi('mark')+' '+esc(t('rv_ab_bookmark'))}</button>
      <button class="g sm" onclick="rdSheetShare()">${gi('share')} ${esc(t('rv_ab_share'))}</button>
      <button class="sm" onclick="closeModal()">${esc(t('btn_close'))}</button>
    </div>`,t('rv_ab_tr'));
}
function rdSheetTab(k){RD_SHEET_TAB=k;rdSheetRender()}
function rdSheetBm(){const on=bmToggle(RD_SHEET_I);toast(t(on?'rv_bm_added':'rv_bm_removed'));rdMarkAll();rdUpdateAbar();rdSheetRender()}
function rdSheetShare(){const r=rdState();r.sel=RD_SHEET_I;rdAyahShare()}

/* ---- Translations picker (globe): one or several, plus "More translations" ---- */
let RD_TRP_BACK=false;
function openReaderTrPicker(back){
  RD_TRP_BACK=!!back;
  const r=rdState();
  const row=id=>{const on=r.trs.includes(id);return `<button type="button" role="checkbox" aria-checked="${on}" class="rv-opt${on?' on':''}" onclick="rdTrPick('${id}')"><span class="list-body"><span class="list-title">${esc(QFILES[id].name)}</span></span><span class="rv-chk" aria-hidden="true">${on?'✓':''}</span></button>`};
  rdSheet(`${rdSheetHead(t('tp_title'))}
    <div class="mu" style="margin:8px 0 10px;font-size:.84rem">${esc(t('tp_sub'))}</div>
    <div class="list-card">${TR_LIST.map(row).join('')}</div>
    <div class="list-card" style="margin-top:10px"><div class="list-row static" style="opacity:.75"><span class="list-body"><span class="list-title">${esc(t('tp_more'))}</span><span class="list-sub">${esc(t('tp_more_sub'))}</span></span></div></div>
    <div class="row" style="justify-content:flex-end;margin-top:12px"><button class="sm" onclick="${RD_TRP_BACK&&RD_SHEET_I!=null?'rdSheetRender()':'closeModal()'}">${esc(t('rv_done'))}</button></div>`,t('tp_title'));
}
function rdTrPick(id){
  const r=rdState();
  r.trs=r.trs.includes(id)?r.trs.filter(x=>x!==id):r.trs.concat([id]);
  rdSave();
  if(r.view==='list')rdPaint();
  r.trs.forEach(x=>{if(!QTXT[x])loadQText(x).catch(()=>{})});
  openReaderTrPicker(RD_TRP_BACK);
}

/* ---- Search ---- */
let RD_SQ='',RD_ST=null;
function openReaderSearch(){
  rdSheet(`${rdSheetHead(t('rv_search'))}
    <input type="search" id="rdSearchQ" style="margin-top:12px" placeholder="${esc(t('rv_search_ph'))}" value="${esc(RD_SQ)}" oninput="rdSearchInput(this.value)" autocomplete="off" autocapitalize="off" spellcheck="false">
    <div id="rdSearchOut" class="rd-search-out"></div>`,t('rv_search'));
  const el=$('rdSearchQ');if(el)el.focus();
  Promise.all([loadQText('clean'),loadQText('ar')]).then(()=>rdSearchRun()).catch(e=>{
    const o=$('rdSearchOut');if(o)o.innerHTML=`<div class="ai-status err">${esc(t('rd_load_failed'))} <button class="linkbtn" onclick="openReaderSearch()">${esc(t('rd_retry'))}</button></div>`;
  });
  rdSearchRun();
}
function rdSearchInput(v){RD_SQ=v;clearTimeout(RD_ST);RD_ST=setTimeout(rdSearchRun,220)}
function rdSearchRun(){
  const out=$('rdSearchOut');if(!out)return;
  const q=RD_SQ.trim();
  if(!q){out.innerHTML=`<div class="mu" style="margin-top:12px;font-size:.84rem;line-height:1.6">${esc(t('rv_search_hint'))}</div>`;return}
  if(!QTXT.clean||!QTXT.ar){out.innerHTML=`<div class="mu" style="margin-top:12px">${esc(t('rd_loading'))}</div>`;return}
  const res=searchQuran(q);
  let h='';
  if(res.jump){
    const {s,a}=res.jump;
    h+=`<div class="list-card" style="margin-top:12px">${rdHitRow(ayahIdx(s,a))}</div>`;
  }
  if(res.surahs.length){
    h+=`<div class="list-card" style="margin-top:12px">${res.surahs.slice(0,6).map(s=>`<button type="button" class="list-row" onclick="rdGo(${pageOfAyah(s,1)})"><span class="q-sno">${s}</span><span class="list-body"><span class="list-title">${esc(surahName(s-1))}</span><span class="list-sub">${esc(tn('rd_ayahs',QuranData.Sura[s][1]))} · ${esc(t('rd_page_n',{p:pageOfAyah(s,1)}))}</span></span><span class="q-sar" lang="ar" dir="rtl">${esc(QuranData.Sura[s][4])}</span></button>`).join('')}</div>`;
  }
  if(res.hits.length){
    const shown=res.hits.slice(0,60);
    h+=`<div class="mu" style="margin:12px 0 6px;font-size:.8rem">${esc(tn('rv_search_count',res.total))}${res.total>shown.length?' · '+esc(t('rv_search_more',{n:shown.length})):''}</div>
      <div class="list-card">${shown.map(rdHitRow).join('')}</div>`;
  }
  if(!h)h=`<div class="mu" style="margin-top:12px">${esc(t('rv_search_none'))}</div>`;
  out.innerHTML=h;
}
function rdHitRow(i){
  const [s,a]=ayahRef(i);
  let ar=QTXT.ar[i];
  if(a===1)ar=splitBasmala(s,ar,'ar').rest;
  return `<button type="button" class="list-row rd-hit" onclick="rdGoAyah(${i})">
    <span class="list-body"><span class="list-sub" style="font-weight:600">${esc(surahName(s-1))} ${s}:${a} · ${esc(t('rd_page_n',{p:pageOfAyah(s,a)}))}</span>
    <span class="rd-hit-ar" lang="ar" dir="rtl">${esc(ar)}</span></span></button>`;
}

/* ---- Bookmarks live in the Go-to page ---- */
function openReaderBookmarks(){openReaderGoto('bm')}
function rdBmDelete(i){bmToggle(i);rdMarkAll();if(typeof gtRender==='function')gtRender()}

/* ---- Reading settings (grouped) ---- */
function openReaderSettings(){
  const r=rdState();
  const opt=(on,label,sub,fn,role)=>`<button type="button" role="${role||'radio'}" aria-checked="${on}" class="rv-opt${on?' on':''}" onclick="${fn}"><span class="list-body"><span class="list-title">${esc(label)}</span>${sub?`<span class="list-sub">${giText(esc(sub))}</span>`:''}</span>${role==='switch'?`<span class="sw${on?' on':''}" aria-hidden="true"><i></i></span>`:`<span class="rv-chk" aria-hidden="true">${on?'✓':''}</span>`}</button>`;
  const scripts=[['dk','rds_dk'],['ar','rds_ar'],['min','rds_min'],['simple','rds_simple'],['indopak','rds_indopak']];
  rdSheet(`${rdSheetHead(t('rv_set_title'))}
    <div class="sec-lbl" style="margin-top:12px">${esc(t('rv_set_script'))}</div>
    <div class="list-card" role="radiogroup">${scripts.map(([id,k])=>opt(r.script===id,t(k),t(k+'_sub'),`rdSetScript('${id}')`)).join('')}</div>
    <div class="sec-lbl">${esc(t('rv_set_view'))}</div>
    <div class="list-card" role="radiogroup">
      ${opt(r.view==='page',t('rv_view_page'),t('rv_view_page_sub'),"rdSetView('page')")}
      ${opt(r.view==='list',t('rv_view_list'),t('rv_view_list_sub'),"rdSetView('list')")}
    </div>
    <div class="sec-lbl">${esc(t('rv_set_tr'))}</div>
    <div class="list-card">${TR_LIST.map(id=>opt(r.trs.includes(id),QFILES[id].name,'',`rdToggleTr('${id}')`,'checkbox')).join('')}</div>
    <div class="sec-lbl">${esc(t('rv_set_turn'))}</div>
    <div class="list-card" role="radiogroup">
      ${opt(r.turn==='mushaf',t('rv_turn_mushaf'),'',"rdSetTurn('mushaf')")}
      ${opt(r.turn==='book',t('rv_turn_book'),'',"rdSetTurn('book')")}
    </div>
    <div class="sec-lbl">${esc(t('rv_set_fit'))}</div>
    <div class="list-card" role="radiogroup">
      ${opt(r.fit!=='fill',t('rv_fit_cmf'),t('rv_fit_cmf_sub'),"rdSetFit('cmf')")}
      ${opt(r.fit==='fill',t('rv_fit_fill'),t('rv_fit_fill_sub'),"rdSetFit('fill')")}
    </div>
    <div class="sec-lbl">${esc(t('rv_set_size'))}</div>
    <div class="card row" style="margin:0 0 10px"><div class="mu" style="font-size:.84rem;min-width:0">${esc(t('rv_size_note2'))} <b class="sz-dots">${'●'.repeat(r.size)}${'○'.repeat(5-r.size)}</b></div>
      <span class="q-size-btns"><button class="g sm" aria-label="${esc(t('rd_smaller'))}" onclick="rdSize(-1)">A−</button><button class="g sm" aria-label="${esc(t('rd_bigger'))}" onclick="rdSize(1)">A+</button></span></div>
    <div class="sec-lbl">${esc(t('rv_set_light'))}</div>
    <div class="list-card" role="radiogroup">${[['auto','rv_light_app'],['day','rv_light_day'],['night','rv_light_night']].map(([m,k])=>opt(r.mode===m,t(k),'',`rdSetLight('${m}')`)).join('')}</div>
    <div class="list-card" style="margin-top:12px">${'wakeLock' in navigator?opt(wkOn(),t('rds_awake'),t('rds_awake_sub'),'wkToggle()','switch'):''}${opt(r.simMark,t('sim_mark_set'),t('sim_mark_sub'),"rdToggleSimMark()",'switch')}${opt(r.wordAudio===true,t('wa_set'),t('wa_set_sub'),"rdToggleOpt('wordAudio')",'switch')}${opt(r.tapWord,t('wa_tap_set'),t('wa_tap_sub'),"rdToggleOpt('tapWord')",'switch')}</div>
    <div class="row" style="justify-content:flex-end;margin-top:6px"><button class="sm" onclick="closeModal()">${esc(t('rv_done'))}</button></div>`,t('rv_set_title'));
}
function rdAfterSetting(){rdSave();rdPaint();openReaderSettingsKeep()}
function openReaderSettingsKeep(){const m=document.querySelector('#modalRoot .modal-card');const y=m?m.scrollTop:0;openReaderSettings();const m2=document.querySelector('#modalRoot .modal-card');if(m2)m2.scrollTop=y}
function rdSetScript(id){const r=rdState();r.fbFrom=null;r.script=id;r.sel=null;rdAfterSetting()}
function rdSetView(v){const r=rdState();r.view=v;r.sel=null;rdAfterSetting()}
function rdToggleTr(id){const r=rdState();r.trs=r.trs.includes(id)?r.trs.filter(x=>x!==id):r.trs.concat([id]);rdAfterSetting()}
function rdSetTurn(v){const r=rdState();r.turn=v;rdSave();if(TAB==='quran')rQuran();openReaderSettingsKeep()}
function rdToggleOpt(k){const r=rdState();r[k]=!(r[k]===true);rdSave();openReaderSettingsKeep()}
function rdToggleSimMark(){const r=rdState();r.simMark=!r.simMark;rdSave();rdMarkAll();openReaderSettingsKeep()}
function rdSetFit(v){
  const r=rdState();r.fit=v==='fill'?'fill':'cmf';rdSave();
  const el=$('rd');if(el)el.classList.toggle('cmf',r.fit!=='fill');
  rdRefit();openReaderSettingsKeep();
}
function rdApplySize(){const r=rdState();document.documentElement.style.setProperty('--rd-ts',[0.85,0.93,1,1.12,1.25][r.size-1]||1)}
function rdSize(d){
  const r=rdState();r.size=Math.min(5,Math.max(1,r.size+d));rdSave();rdApplySize();
  if(r.view==='list')rdBuildStage();
  openReaderSettingsKeep();toast(t('rv_size_now',{n:r.size}),1200);
}
function rdSetLight(m){rdLight(m);openReaderSettingsKeep()}

/* ------------------------------ Audio follows along ------------------------ */
/* Called by the audio engine when the ayah being recited (or the player state) changes */
function rdOnAudio(){
  if(typeof auRenderBar==='function')auRenderBar();
  const r=rdState();
  if(!$('rdStage')||TAB!=='quran')return;
  const i=AU.hl;
  if(i==null){rdMarkAll();return}
  const [s,a]=ayahRef(i),p=pageOfAyah(s,a);
  if(RD_BUSY){setTimeout(rdOnAudio,300);return}
  if(r.view==='list'){
    const row=document.querySelector(`.q-row[data-i="${i}"]`);
    if(!row){r.page=p;r.sel=null;rdSave();rdPaint();return}
    rdMarkAll();
    if(row.scrollIntoView)row.scrollIntoView({block:'center',behavior:'smooth'});
    return;
  }
  if(!rdPagesOfUnit(RD_UNIT).includes(p)){
    const u=rdUnitOf(p);
    if(RD_PANELS&&Math.abs(u-RD_UNIT)===rdStep())rdSlide(u>RD_UNIT?1:-1);
    else{r.page=p;r.sel=null;rdSave();rdPaint()}
    return;
  }
  rdMarkAll();
}
