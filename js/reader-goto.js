/* ==========================================================================
   My Companion — "Go to" page (Step 14)
   A full page with three tabs: Surahs · Juz · Bookmarks.
   • Surahs are grouped under their Juz header
   • Each Juz lists its 8 quarter-starts (opening words, surah + ayah, page, progress pie)
   Also holds a tiny "full page" helper that the Audio downloads page uses too.
   ========================================================================== */

/* ---- full-page overlay helper ---- */
function fpRoot(){
  let e=document.getElementById('fpRoot');
  if(!e){e=document.createElement('div');e.id='fpRoot';document.body.appendChild(e)}
  return e;
}
function fpShow(html,cls){
  const e=fpRoot();
  e.className='fp '+(cls||'');
  e.innerHTML=html;
  document.body.classList.add('fp-on');
}
function fpClose(){
  const e=document.getElementById('fpRoot');
  if(e){e.innerHTML='';e.className=''}
  document.body.classList.remove('fp-on');
  GT_OPEN=false;AD_OPEN=false;
}
const fpHead=(title,right)=>`<div class="fp-head"><button type="button" class="rd-ib" aria-label="${esc(t('btn_close'))}" onclick="fpBack()">${RD_ICO.close}</button><h1>${esc(title)}</h1><span class="fp-right">${right||''}</span></div>`;
function fpBack(){
  if(typeof AD_OPEN!=='undefined'&&AD_OPEN&&typeof adBack==='function'){adBack();return}
  fpClose();
}

/* ---- Go to ---- */
let GT_OPEN=false, GT_TAB='surah', GT_Q='';
function openReaderGoto(tab){
  if(tab)GT_TAB=tab;
  GT_OPEN=true;
  gtRender();
  if(GT_TAB==='juz'&&!QTXT.ar)loadQText('ar').then(()=>{if(GT_OPEN&&GT_TAB==='juz')gtRender(true)}).catch(()=>{});
}
const gtMeta=s=>{const m=QuranData.Sura[s];return (m[7]==='Meccan'?t('rd_meccan'):t('rd_medinan'))+' · '+tn('rd_ayahs',m[1])};
/* juz that an ayah is in */
function gtJuzOfAyah(s,a){
  let j=1;
  for(let k=30;k>=1;k--){const [js,ja]=QuranData.Juz[k];if(s>js||(s===js&&a>=ja)){j=k;break}}
  return j;
}
function gtProgress(a,b){
  try{
    ensureData();
    const st=D&&D.state;if(!st||!st.pst)return 0;
    const c=pstCount(st,a,Math.max(a,b));
    return Math.round((c.g+c.w)/c.n*100);
  }catch(e){return 0}
}
function gtQuarterText(s,a){
  const q=QTXT.ar;if(!q)return '';
  let txt=q[ayahIdx(s,a)]||'';
  if(a===1)txt=splitBasmala(s,txt,'ar').rest;
  const w=txt.split(' ');
  return w.slice(0,4).join(' ')+(w.length>4?' …':'');
}
function gtSurahRows(filter){
  const f=String(filter||'').trim().toLowerCase();
  let h='',lastJ=0,any=false;
  for(let s=1;s<=114;s++){
    const j=gtJuzOfAyah(s,1);
    const key=(s+' '+SURAH_NAMES[s-1]+' '+surahName(s-1)+' '+QuranData.Sura[s][4]).toLowerCase();
    if(f&&!key.includes(f))continue;
    any=true;
    if(!f&&j!==lastJ){h+=`<div class="gt-juzh">${esc(t('juz_n',{n:j}))}</div>`;lastJ=j}
    const p=pageOfAyah(s,1);
    h+=`<button type="button" class="list-row gt-srow" onclick="rdGo(${p})">
      <span class="q-sno">${s}</span>
      <span class="list-body"><span class="list-title">${esc(surahName(s-1))}</span><span class="list-sub">${esc(gtMeta(s))}</span></span>
      <span class="gt-end"><span class="q-sar" lang="ar" dir="rtl">${esc(QuranData.Sura[s][4])}</span><span class="gt-pg">${esc(t('rd_page_n',{p}))}</span></span>
    </button>`;
  }
  if(!any)h=`<div class="mu" style="margin:16px 4px">${esc(t('rv_search_none'))}</div>`;
  return h;
}
function gtJuzCards(){
  const out=[];
  for(let j=1;j<=30;j++){
    const p1=JUZ_START[j],p2=juzEnd(j);
    // surahs that are in this juz
    const names=[];
    for(let s=1;s<=114;s++){
      const first=gtJuzOfAyah(s,1),last=gtJuzOfAyah(s,QuranData.Sura[s][1]);
      if(first<=j&&last>=j)names.push(surahName(s-1));
    }
    let rows='';
    for(let k=1;k<=8;k++){
      const q=(j-1)*8+k;
      const [s,a]=QuranData.HizbQaurter[q];
      const pg=pageOfAyah(s,a);
      const nx=q<240?QuranData.HizbQaurter[q+1]:null;
      const pe=nx?pageOfAyah(nx[0],nx[1])-1:604;
      const pct=gtProgress(pg,Math.max(pg,pe));
      const lbl=k%4===1?t('hizb_n',{n:Math.ceil(q/4)}):['','¼','½','¾'][(k-1)%4];
      rows+=`<button type="button" class="gt-q" onclick="rdGo(${pg},${ayahIdx(s,a)})">
        <span class="gt-pie" style="--p:${pct}" role="img" aria-label="${pct}%"></span>
        <span class="gt-qb"><span class="gt-qar" lang="ar" dir="rtl">${esc(gtQuarterText(s,a))}</span>
          <span class="gt-qm">${esc(surahName(s-1))} · ${s}:${a}</span></span>
        <span class="gt-qr"><span class="gt-qlbl">${esc(lbl)}</span><span class="gt-pg">${esc(t('rd_page_n',{p:pg}))}</span></span>
      </button>`;
    }
    out.push(`<div class="gt-juz"><div class="gt-juz-h"><b>${esc(t('juz_n',{n:j}))}</b><span>${esc(t('rd_page_n',{p:p1}))}–${p2}</span></div>
      <div class="gt-juz-s">${esc(names.join(' · '))}</div>${rows}</div>`);
  }
  return out.join('');
}
function gtBookmarkRows(){
  const list=bmLoad();
  if(!list.length)return `<div class="mu" style="margin:18px 4px;line-height:1.6">${esc(t('rv_bm_empty'))}</div>`;
  return `<div class="list-card">${list.map(x=>{
    const [s,a]=ayahRef(x.i);
    return `<div class="list-row static" style="gap:8px"><button type="button" class="linkbtn" style="flex:1;text-align:start;color:var(--tx);padding:0;min-height:48px" onclick="rdGoAyah(${x.i})"><b>${esc(surahName(s-1))} ${s}:${a}</b><div class="mu" style="font-size:.78rem;font-weight:500">${esc(t('rd_page_n',{p:pageOfAyah(s,a)}))}</div></button>
      <button class="g sm" aria-label="${esc(t('btn_delete'))}" onclick="rdBmDelete(${x.i})">${RD_ICO.close}</button></div>`}).join('')}</div>`;
}
function gtRender(keepScroll){
  if(!GT_OPEN)return;
  const r=rdState();
  const old=document.getElementById('gtBody');const y=(keepScroll&&old)?old.scrollTop:0;
  const seg=(k,l)=>`<span role="tab" aria-selected="${GT_TAB===k}" class="${GT_TAB===k?'on':''}" onclick="gtTab('${k}')">${esc(l)}</span>`;
  let body='';
  if(GT_TAB==='surah'){
    const jump=/^\s*(\d{1,3})\s*[:.\-]\s*(\d{1,3})\s*$/.exec(GT_Q);
    let jh='';
    if(jump){
      const s=+jump[1],a=+jump[2];
      if(s>=1&&s<=114&&a>=1&&a<=QuranData.Sura[s][1])jh=`<div class="list-card" style="margin-bottom:8px"><button type="button" class="list-row" onclick="rdGo(${pageOfAyah(s,a)},${ayahIdx(s,a)})"><span class="list-body"><span class="list-title">${esc(t('gt_go_ref',{ref:surahName(s-1)+' '+s+':'+a}))}</span><span class="list-sub">${esc(t('rd_page_n',{p:pageOfAyah(s,a)}))}</span></span><span class="chev">›</span></button></div>`;
    }
    body=`<input type="search" id="gtQ" class="gt-search" placeholder="${esc(t('gt_search'))}" value="${esc(GT_Q)}" oninput="gtSearch(this.value)" autocomplete="off" autocapitalize="off" spellcheck="false">${jh}<div id="gtList">${gtSurahRows(jump?'':GT_Q)}</div>`;
  }else if(GT_TAB==='juz'){
    body=`<div id="gtList">${gtJuzCards()}</div>`;
  }else{
    body=gtBookmarkRows();
  }
  fpShow(`${fpHead(t('rd_goto'))}
    <div class="gt-top">
      <button type="button" class="gt-last" onclick="rdGo(${r.page})"><span aria-hidden="true">↩</span> ${esc(t('gt_last',{p:r.page}))}</button>
      <div class="seg3" role="tablist">${seg('surah',t('gt_tab_surahs'))}${seg('juz',t('gt_tab_juz'))}${seg('bm',t('gt_tab_bm'))}</div>
    </div>
    <div class="fp-body" id="gtBody">${body}</div>`,'gt');
  const nb=document.getElementById('gtBody');if(nb&&y)nb.scrollTop=y;
}
function gtTab(k){
  GT_TAB=k;gtRender();
  if(k==='juz'&&!QTXT.ar)loadQText('ar').then(()=>{if(GT_OPEN&&GT_TAB==='juz')gtRender(true)}).catch(()=>{});
}
let GT_ST=null;
function gtSearch(v){
  GT_Q=v;clearTimeout(GT_ST);
  GT_ST=setTimeout(()=>{
    // keep the typing box; only the list below changes
    const jump=/^\s*(\d{1,3})\s*[:.\-]\s*(\d{1,3})\s*$/.test(v);
    if(jump){const i=document.getElementById('gtQ');const pos=i?i.selectionStart:0;gtRender();const n=document.getElementById('gtQ');if(n){n.focus();try{n.setSelectionRange(pos,pos)}catch(_){}}return}
    const l=document.getElementById('gtList');if(l)l.innerHTML=gtSurahRows(v);
  },120);
}
function rdGoAyah(i){const [s,a]=ayahRef(i);closeModal();fpClose();openReader(pageOfAyah(s,a),i)}
