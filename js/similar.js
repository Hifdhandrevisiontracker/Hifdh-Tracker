/* ==========================================================================
   My Companion — Similar verses (mutashabihat) (Step 19)
   Data: Quranic Universal Library (Tarteel) — "matching ayah" + "Mutashabihat ul Quran"
   converted to data/similar.json:
     s:  { ayahIndex: [[otherIndex, score, coverage%, [fromWord,toWord, …]], …] }   (best first)
     p:  [[sourceIndex, from, to, count, surahs, [[ayahIndex, from, to], …]], …]       (repeated phrases)
     pv: { ayahIndex: [phraseIndex, …] }
   Word numbers follow the Digital Khatt Mushaf words (ayah-number signs not counted).
   The Qur'an text itself is never changed — only shown with some words highlighted.
   ========================================================================== */

let QSIM=null, QSIM_LOAD=null, DKW=null;
function simLoad(){
  if(QSIM)return Promise.resolve(QSIM);
  if(QSIM_LOAD)return QSIM_LOAD;
  QSIM_LOAD=fetch('data/similar.json').then(r=>{if(!r.ok)throw new Error(r.status);return r.json()}).then(d=>{
    if(!d||d.v!==1||!d.s||!Array.isArray(d.p))throw new Error('shape');
    QSIM=d;return d;
  });
  QSIM_LOAD.catch(()=>{QSIM_LOAD=null});
  return QSIM_LOAD;
}
const simOf=i=>(QSIM&&QSIM.s[i])||[];
const simCount=i=>simOf(i).length;
const simPhrasesOf=i=>((QSIM&&QSIM.pv[i])||[]).map(k=>Object.assign({k},{row:QSIM.p[k]}));

/* Words of every ayah as printed in the Digital Khatt Mushaf (needs the Mushaf file) */
function dkWordsAll(){
  if(DKW)return DKW;
  if(!MUSHAF)return null;
  const out=Array.from({length:AYAH_TOTAL},()=>[]);
  let i=0;
  for(let p=0;p<MUSHAF.length;p++){
    const [s0,a0]=QuranData.Page[p+1];i=ayahIdx(s0,a0);
    for(const L of MUSHAF[p]){
      if(L[0]==='@')continue;
      for(const w of L.replace(/^~/,'').split(' ')){
        if(!w)continue;
        if(w.charCodeAt(0)===0x06DD){i++;continue}
        if(i<AYAH_TOTAL)out[i].push(w);
      }
    }
  }
  DKW=out;return out;
}
/* One ayah as HTML, with the given word ranges [from,to,from,to…] highlighted */
function simAyahHtml(i,ranges){
  const W=dkWordsAll();
  const [s,a]=ayahRef(i);
  const on=k=>{for(let r=0;r<(ranges||[]).length;r+=2)if(k>=ranges[r]&&k<=ranges[r+1])return true;return false};
  let body;
  if(W&&W[i].length){                       // neighbouring highlighted words share one soft block
    body='';let open=false;
    W[i].forEach((w,k)=>{const h=on(k+1);
      if(h&&!open){body+=(k?' ':'')+'<mark>';open=true}else if(!h&&open){body+='</mark> ';open=false}else if(k)body+=' ';
      body+=esc(w)});
    if(open)body+='</mark>';
  }
  else{let x=QTXT.ar?QTXT.ar[i]:'';if(x&&a===1)x=splitBasmala(s,x,'ar').rest;body=esc(x)}
  return `<div class="sim-ar${W?' dk':''}" lang="ar" dir="rtl">${body} ${ayahNumHtml(a)}</div>`;
}
/* Ranges of ayah i that match ayah j (from j's list, if QUL has the pair both ways) */
function simBackRanges(i,j){const e=simOf(j).find(x=>x[0]===i);return e?e[3]:null}

async function openSimilarSheet(i){
  rdSheet(`${rdSheetHead(t('sim_title'))}<div class="rd-sheet-load" aria-busy="true"><div class="q-spin" aria-hidden="true"></div><div class="mu">${esc(t('rd_loading'))}</div></div>`,t('sim_title'));
  try{await Promise.all([simLoad(),loadMushaf().catch(()=>{}),loadQText('ar').catch(()=>{})])}catch(e){
    rdSheet(`${rdSheetHead(t('sim_title'))}<div class="ai-status err" style="margin-top:12px">${esc(t('sim_err'))}</div>`,t('sim_title'));return;
  }
  const list=simOf(i),phr=simPhrasesOf(i),[s,a]=ayahRef(i);
  const allMine=[];list.forEach(e=>{const b=simBackRanges(i,e[0]);if(b)allMine.push(...b)});
  let h=`<div class="sim-head"><div class="sim-ref">${esc(surahName(s-1))} ${s}:${a}</div>${simAyahHtml(i,allMine)}</div>`;
  if(!list.length&&!phr.length)h+=`<div class="mu" style="margin:14px 2px">${esc(t('sim_none'))}</div>`;
  if(list.length){
    h+=`<div class="sec-lbl">${esc(tn('sim_n',list.length))}</div><div class="sim-list">`+list.map(([j,score,cov,rg])=>{
      const [sj,aj]=ayahRef(j),pg=pageOfAyah(sj,aj),nw=rg.reduce((acc,_,k)=>k%2?acc+(rg[k]-rg[k-1]+1):acc,0);
      return `<button type="button" class="sim-item" onclick="closeModal();rdGo(${pg},${j})">
        <div class="sim-meta"><b>${esc(surahName(sj-1))} ${sj}:${aj}</b><span>${esc(t('rd_page_n',{p:pg}))} · ${esc(tn('sim_words',nw))}</span><span class="sim-bar" style="--v:${score}" aria-label="${score}%"></span></div>
        ${simAyahHtml(j,rg)}</button>`}).join('')+`</div>
      <button class="bigbtn" onclick="closeModal();coStart([${[i,...list.map(x=>x[0])].join(',')}],'${esc(t('sim_test_title',{ref:s+':'+a}))}',{shuffle:true})">${gi('quiz')} ${esc(t('sim_test'))}</button>`;
  }
  if(phr.length){
    h+=`<div class="sec-lbl">${esc(t('sim_phrases'))}</div><div class="list-card">`+phr.slice(0,8).map(({k,row})=>{
      const [src,f,to,count,surahs]=row,W=dkWordsAll();
      const txt=W&&W[src]?W[src].slice(f-1,to).join(' '):'';
      return `<button type="button" class="list-row" onclick="simPhraseSheet(${k},${i})"><span class="list-body"><span class="list-title sim-ph${W?' dk':''}" lang="ar" dir="rtl">${esc(txt)}</span><span class="list-sub">${esc(t('sim_ph_count',{n:count,s:surahs}))}</span></span><span class="chev">›</span></button>`}).join('')+`</div>`;
  }
  h+=`<div class="mu" style="font-size:.74rem;margin-top:12px">${esc(t('sim_src'))}</div>`;
  rdSheet(`${rdSheetHead(t('sim_title'))}<div style="margin-top:10px">${h}</div>`,t('sim_title'));
}
/* Every place a repeated phrase appears */
function simPhraseSheet(k,back){
  const [src,f,to,count,surahs,places]=QSIM.p[k],W=dkWordsAll();
  const txt=W&&W[src]?W[src].slice(f-1,to).join(' '):'';
  rdSheet(`${rdSheetHead(t('sim_phrase'),back!=null?`<button class="g sm" onclick="openSimilarSheet(${back})">‹</button>`:'')}
    <div class="sim-ph big${W?' dk':''}" lang="ar" dir="rtl">${esc(txt)}</div>
    <div class="mu" style="margin:4px 2px 10px">${esc(t('sim_ph_count',{n:count,s:surahs}))}</div>
    <div class="sim-list">${places.slice(0,80).map(([j,a1,b1])=>{const [sj,aj]=ayahRef(j),pg=pageOfAyah(sj,aj);
      return `<button type="button" class="sim-item" onclick="closeModal();rdGo(${pg},${j})"><div class="sim-meta"><b>${esc(surahName(sj-1))} ${sj}:${aj}</b><span>${esc(t('rd_page_n',{p:pg}))}</span></div>${simAyahHtml(j,[a1,b1])}</button>`}).join('')}</div>`,t('sim_phrase'));
}

/* ---------------- Quiz: "Which ayah comes next?" among look-alike ayahs ---------------- */
/* Candidates: ayahs with at least one similar ayah whose text is different (identical repeats are skipped) */
function simQuizCandidates(pool){
  if(!QSIM||!QTXT.ar)return [];
  const out=[];
  for(const [s,a] of pool){
    const i=ayahIdx(s,a),txt=QTXT.ar[i];
    const others=[];const seen=new Set([txt]);
    for(const [j,score] of simOf(i)){
      if(score<50)continue;
      const tj=QTXT.ar[j];if(seen.has(tj))continue;
      seen.add(tj);others.push(j);if(others.length>=3)break;
    }
    if(others.length)out.push({type:'similar',s,a,as:s,aa:a,ai:i,others});
  }
  return out;
}
