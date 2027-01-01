/* ==========================================================================
   My Companion — Today & Stats screens (Step 6)
   ========================================================================== */

/* ------------------------------ Shared bits ------------------------------ */
/* Today's progress, drawn along the outline of the star; it fills when everything is done. */
function heroRing(done,total){
  const pct=total>0?Math.min(1,done/total):0,d=khatamPath(32,29);
  return `<div class="ring-wrap${pct>=1?' full':''}" role="img" aria-label="${esc(t('td_ring',{d:done,n:total}))}">
    <svg class="ring-svg" viewBox="0 0 64 64"><path class="ring-bg" d="${d}"/><path class="ring-fg" pathLength="100" stroke-dasharray="100" stroke-dashoffset="${(100-pct*100).toFixed(1)}"${pct?'':' style="opacity:0"'} d="${d}"/></svg>
    <span class="ring-txt">${done}/${total}</span>
  </div>`;
}
/* Top of the two home screens: the name, the date, and a greeting */
function homeHeader(s,line){
  let d='';
  try{
    const now=new Date(),loc=LANG==='en'?'en-GB':curLocale();
    d=LANG==='uz'?weekdayName(now.getDay(),'long'):now.toLocaleDateString(loc,{weekday:'long'});
    if(LANG!=='uz')d+=' · '+new Intl.DateTimeFormat(loc+'-u-ca-islamic-umalqura',{day:'numeric',month:'long'}).format(now);
  }catch(e){}
  const name=String(s.name||'').trim();
  setHdr(`<div class="top-bar"><div class="mark-row" dir="ltr">${brandMark()}<h1>My Companion</h1></div>
    <button class="th-pill" role="switch" aria-checked="${themeIsDark()}" aria-label="${esc(t('th_toggle'))}" onclick="quickTheme()"><span class="${themeIsDark()?'':'on'}" aria-hidden="true">${gi('sun')}</span><span class="${themeIsDark()?'on':''}" aria-hidden="true">${gi('moon')}</span></button></div>
    <div class="greet"><p class="eyebrow">${esc(d)}</p><h2>${esc(name?t('hi_name',{name}):t('hi'))}</h2>${line?`<p class="mu">${esc(line)}</p>`:''}</div>`);
}
const fig=(fn,val,lbl)=>`<button type="button" onclick="${fn}"><b>${val}</b><span>${esc(lbl)}</span></button>`;
/* This week: one dot a day. Full = all done, pale = started, dashed = rest day. */
function weekCard(st){
  const today=T(),dow=new Date(today+'T12:00:00').getDay(),order=weekOrder(),pos=order.indexOf(dow);
  const by={};st.strip.forEach(x=>{by[x.d]=x.s});
  const word={0:'st_lg_missed',1:'st_lg_started',2:'st_lg_done',3:'rest_title'};
  let n=0;
  const li=order.map((w,i)=>{
    const d=addDays(today,i-pos),s=i<=pos?(by[d]||0):0;if(s===1||s===2)n++;
    const say=i>pos||(i===pos&&!s)?'':': '+t(word[s]);
    return `<li class="s${s}${i===pos?' now':''}"><i aria-hidden="true"></i><span aria-hidden="true">${esc(weekdayName(w,LANG==='ar'?'short':'narrow'))}</span><span class="sr-only">${esc(weekdayName(w,'long')+(i===pos?' ('+t('wk_today')+')':'')+say)}</span></li>`;
  }).join('');
  return `<section class="card" aria-label="${esc(t('wk_t'))}"><div class="week-h"><b>${esc(t('wk_t'))}</b><span class="mu">${esc(t('wk_n',{n}))}</span></div><ul class="week">${li}</ul></section>`;
}
/* The whole hifdh, one gold bar */
function progressCard(s,st){
  const m=memCount(s);
  return `<button type="button" class="card" onclick="setTab('journey')"><span class="week-h"><b>${esc(t('pg_t'))}</b><span class="mu">${esc(t('pg_n',{n:m}))}</span></span>
    <span class="pbar" style="display:block"><i style="width:${(m/TOTAL*100).toFixed(1)}%"></i></span>${st.eta&&m<TOTAL?`<span class="mu" style="display:block;margin-top:10px;font-size:.8rem">${esc(t('st_eta',{date:fmt(st.eta)}))}</span>`:''}</button>`;
}
const mushafPill=p=>`<button type="button" class="pl c0 pl-btn" onclick="event.stopPropagation();openReader(${Math.min(604,Math.max(1,Number(p)||1))})">${gi('book')} ${esc(t('td_mushaf'))}</button>`;
const softPill=txt=>`<span class="pl soft">${esc(txt)}</span>`;

/* ---------------------------------- Today -------------------------------- */
function todayTasks(s,day){
  const ord=validOrder(day.ord||s.order);
  const out=[];
  if(day.n){
    const nOrd=validOrder(day.n.ord||ord);
    const nPages=Array.isArray(day.n.pages)&&day.n.pages.length?day.n.pages:rangeArr(day.n.a,Math.ceil(day.n.b));
    const subs=day.n.subs||{};
    const sp=(k,cls,label,act)=>`<span class="pl ${cls} ${subs[k]?'on':''}" role="checkbox" aria-checked="${subs[k]?'true':'false'}" onclick="event.stopPropagation();${act}">${subs[k]?'✓ ':''}${esc(label)}</span>`;
    let pills='';
    if(s.method==='tikrar'){
      if(s.frontier>0)pills+=sp('yest','c0',t('td_pill_yest'),"call('tickSub','yest')");
      pills+=sp('listen','c1',t('td_pill_listen'),"call('tickSub','listen')");
      pills+=sp('tafsir','c2',t('td_pill_tafsir'),"call('tickSub','tafsir')");
      const rep=day.n.repTarget||40;
      pills+=sp('repeat','c3',t('td_pill_repeat',{n:rep}),subs.repeat?"call('tickSub','repeat')":`jumpToTasbih(${rep})`);
      pills+=sp('record','c4',t('td_pill_record'),subs.record?"call('tickSub','record')":"setTab('recite')");
    }
    // no Mushaf button here: the hero's big button opens this same page
    const amount=s.newPerDay===0.5?t('amt_half'):tn('amt_pages',Number(s.newPerDay)||nPages.length);
    out.push({key:'n',task:day.n,title:t('td_memorize'),
      sub:`${amount} · ${locLabelPages(nPages)} (${rngUnits(day.n.uA,day.n.uB,day.n.useHalf,nOrd)})`,pills});
  }
  if(day.sb){
    const sbOrd=validOrder(day.sb.ord||ord);
    const sbRng=day.sb.uA&&day.sb.uB?rngUnits(day.sb.uA,day.sb.uB,day.sb.useHalf,sbOrd):fmtPageList(day.sb.pages||rangeArr(day.sb.a,day.sb.b));
    const sbCount=day.sb.uA&&day.sb.uB?(day.sb.uB-day.sb.uA+1)/2:(day.sb.pages?day.sb.pages.length:Math.abs(day.sb.b-day.sb.a)+1);
    const isConn=s.method==='tikrar';
    const pills=(isConn?softPill(t('td_pill_rabt'))+softPill(t('td_pill_memory')):(s.method==='simple'?softPill(t('td_pill_6day')):''))+mushafPill(day.sb.a);
    out.push({key:'sb',task:day.sb,title:isConn?t('td_connect'):t('td_recent'),
      sub:`${sbRng} · ${sbCount===0.5?t('amt_half'):tn('amt_pages',sbCount)}`,pills});
  }
  (day.r||[]).forEach((r,i)=>{
    const rOrd=validOrder(r.ord||ord);
    const rPages=Array.isArray(r.pages)&&r.pages.length?r.pages:rangeArr(r.a,r.b);
    if(r.isCustom){
      out.push({key:'r'+i,task:r,title:t('task_revision'),sub:`${fmtPageList(rPages)} · ${tn('amt_pages',rPages.length)}`,
        pills:softPill(r.kind==='weekly'?t('cp_rev_weekly'):t('cp_rev_rotate'))+mushafPill(rPages[0])});
    }else if(r.isTikrar){
      out.push({key:'r'+i,task:r,title:t('td_old_tour',{n:r.tourNum}),
        sub:`${rngUnits(r.uA,r.uB,r.useHalf,rOrd)} · ${t('td_day_of6',{d:r.tourDay})}`,
        pills:softPill(t('td_pill_circuit'))+mushafPill(r.a)});
    }else{
      const isOtt=s.method==='ottoman';
      out.push({key:'r'+i,task:r,
        title:isOtt?t('td_ottoman',{c:r.c+1}):t('td_juz_rev',{j:r.j}),
        sub:isOtt?`${t('juz_n',{n:r.j})} · ${chunkName(r.n)} (${pageRunsText(rPages)})`:`${fmtPageList(rPages)} · ${chunkName(r.n)}`,
        pills:softPill(t('td_pill_cycle',{a:r.c+1,b:(s.chunks||[0]).length}))+softPill(t('td_pill_period',{p:r.p}))+mushafPill(rPages[0])});
    }
  });
  (day.x||[]).forEach((x,i)=>{
    out.push({key:'x'+i,task:x,title:x.label,sub:x.own?t('td_today_only'):t('task_extra'),pills:''});
  });
  return out;
}

/* Today in Tilawah mode: a calm reading home */
function rTilawahHome(s){
  const r=rdState(),p=r.page||1,names=rdSurahsOn(p).map(x=>surahName(x-1)).join(' · ');
  homeHeader(s);
  const pct=Math.round(p/604*100);
  const bms=bmLoad().slice(0,3);
  const tile=(fn,ico,title,sub)=>`<button type="button" class="tl-tile" onclick="${fn}"><span class="tl-ico" aria-hidden="true">${ico}</span><b>${esc(title)}</b><span>${esc(sub)}</span></button>`;
  $('app').innerHTML=`<section class="hero"><div class="hero-top">
      <div style="min-width:0">
        <p class="eyebrow">${esc(t('tw_continue'))}</p>
        <div class="hero-title">${esc(names)}</div>
        <div class="hero-sub">${esc(t('juz_n',{n:juzOf(p)}))} · ${esc(t('rd_page_n',{p}))}</div>
      </div>
      ${heroRing(p,604).replace(/aria-label="[^"]*"/,`aria-label="${esc(t('tw_ring',{p:pct}))}"`).replace(/>\s*\d+\/604\s*</,'>'+pct+'%<')}
    </div>
    <button class="bigbtn" onclick="openReader(${p})">${esc(t('tw_read_now'))} ${gi('arrow')}</button></section>
    <div class="tl-grid">
      ${tile("openReader("+p+");setTimeout(()=>openReaderGoto('surah'),60)",gi('compass'),t('tw_goto'),t('tw_goto_sub'))}
      ${tile("openReader("+p+");setTimeout(()=>auOpenPanel(),60)",gi('headphones'),t('tw_listen'),t('tw_listen_sub'))}
      ${tile("openReader("+p+");setTimeout(()=>openReaderGoto('bm'),60)",gi('mark'),t('gt_tab_bm'),tn('tw_bm_n',bmLoad().length))}
      ${tile("setTab('tasbih')",gi('tasbih'),t('tw_tasbih'),t('tw_tasbih_sub'))}
    </div>
    ${bms.length?`<div class="sec-lbl">${esc(t('tw_recent_bm'))}</div><div class="list-card">${bms.map(x=>{const ref=Number.isInteger(x.to)?rdRangeRef(x.i,x.to).replace(' · ',' '):(()=>{const [a,b]=ayahRef(x.i);return surahName(a-1)+' '+a+':'+b})();const [a,b]=ayahRef(x.i);return `<button type="button" class="list-row" onclick="openReader(${pageOfAyah(a,b)},${x.i})"><span class="list-body"><span class="list-title">${esc(ref)}</span><span class="list-sub">${esc(t('rd_page_n',{p:pageOfAyah(a,b)}))}</span></span><span class="chev">›</span></button>`}).join('')}</div>`:''}
    <div class="card tl-switch"><div class="mu">${esc(t('tw_want_hifdh'))}</div><button class="g sm" onclick="openModeSheet()">${esc(t('tw_mode'))}</button></div>`;
}
function rToday(s,st,day){
  const all=todayTasks(s,day);
  const tasks=all.filter(x=>!x.task.skip);
  const skipped=all.filter(x=>x.task.skip);
  const doneCount=tasks.filter(x=>x.task.done).length, totalCount=tasks.length;
  const isFull=totalCount>0&&doneCount===totalCount;

  const activePage=day.n?(day.n.pages?day.n.pages[0]:day.n.a):((day.r[0]&&(day.r[0].pages?day.r[0].pages[0]:day.r[0].a))||nextSeqPage(s));
  const kicker=day.n
    ?t('td_kicker_new',{range:rngUnits(day.n.uA,day.n.uB,day.n.useHalf,day.n.ord||s.order)})
    :(s.mode==='revision'?t('td_kicker_rev',{j:completedJuzCount(s)}):t('td_kicker_prog',{p:memCount(s),j:completedJuzCount(s)}));
  // A running streak gets one kind line under the greeting
  homeHeader(s,!day.rest&&!st.doneToday&&st.streak>0&&totalCount>0?t('td_keep_streak',{n:st.streak,m:st.streak+1}):'');

  let h=`<section class="hero"><div class="hero-top">
      <div style="min-width:0">
        <p class="eyebrow">${esc(kicker)}</p>
        <div class="hero-title">${esc(t('surah_one',{name:surahOf(activePage)}))}</div>
        <div class="hero-sub">${esc(t('juz_n',{n:juzOf(activePage)}))} · ${esc(t('hizb_n',{n:hzLast(activePage)}))}</div>
      </div>
      ${day.rest?`<div class="ring-wrap rest-ring">${gi('leaf')}</div>`:heroRing(doneCount,totalCount)}
    </div>
    <button class="bigbtn" onclick="openReader(${Math.min(604,Math.max(1,Number(activePage)||1))})">${esc(t('td_mushaf'))} ${gi('arrow')}</button>
    <div class="figs">${fig("setTab('journey')",`<bdi dir="ltr">${completedJuzCount(s)} / 30</bdi>`,t('st_juz'))}${fig("setTab('journey')",pstCount(s,1,TOTAL).w,t('fg_weak'))}${fig("setTab('journey')",gi('flame')+st.streak,t('st_streak'))}</div>
  </section>`;

  h+=`<div class="row sec-row"><div class="sec-lbl" style="margin:0">${esc(t('td_plan'))}</div>
    <button class="g sm" onclick="openTodayEditor()">${gi('edit')} ${esc(t('td_edit'))}</button></div>`;
  h+=tipCard('today',[t('tip_today'),t('tip_terms')]);

  if(day.rest){
    h+=`<div class="card rest-card"><div class="rest-ico">${gi('leaf')}</div><b>${esc(t('rest_title'))}</b>
      <div class="mu">${esc(day.manualRest?t('td_rest_body_manual'):t('rest_body'))}</div>
      ${day.manualRest?`<button class="g sm" style="margin-top:12px" onclick="call('setRestToday',false)">${esc(t('td_rest_undo'))}</button>`:''}
    </div>`;
  }else if(!tasks.length){
    h+=`<div class="card empty-card"><div class="rest-ico">${gi('clip')}</div><div class="mu" style="margin-bottom:12px">${esc(t('td_empty'))}</div>
      <button class="sm" onclick="setTab('plan')">${esc(t('td_open_plan'))}</button></div>`;
  }else{
    const ico=k=>k==='n'?['book','tone-main']:k==='sb'?['loop','']:k[0]==='x'?['clip','']:['loop','tone-gold'];
    h+=`<div class="list-card tasks">`+tasks.map(x=>{
      const done=x.task.done,[ic1,tone]=ico(x.key);
      return `<div class="tcard ${done?'done':''}" role="checkbox" aria-checked="${done?'true':'false'}" tabindex="0"
        onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();tickTask('${x.key}')}" onclick="tickTask('${x.key}')">
        <span class="tk-ico ${tone}" aria-hidden="true">${gi(ic1)}</span>
        <div style="flex:1;min-width:0">
          <div class="ttl">${esc(x.title)}</div>
          <div class="tsub mu">${esc(x.sub)}</div>
          ${x.pills?`<div class="pills">${x.pills}</div>`:''}
        </div>
        <div class="chk" aria-hidden="true">${done?gi('check'):''}</div>
      </div>`;
    }).join('')+'</div>';
  }

  if(skipped.length){
    h+=`<div class="sec-lbl">${esc(t('td_skipped'))}</div><div class="list-card tasks">`+skipped.map(x=>`<div class="tcard skipped">
      <div style="flex:1;min-width:0"><div class="ttl">${esc(x.title)}</div><div class="tsub mu">${esc(x.sub)}</div></div>
      <button class="g sm" onclick="event.stopPropagation();call('skipTask','${x.key}')">${esc(t('td_unskip'))}</button>
    </div>`).join('')+'</div>';
  }

  if(!day.rest&&(day.u||[]).length){
    h+=`<div class="row" style="margin:4px 4px 12px">
      <span class="all-done">${isFull?esc(t('td_all_done')):''}</span>
      <button class="g sm" onclick="tickTask('${day.u[day.u.length-1]}')">↩ ${esc(t('td_undo'))}</button>
    </div>`;
  }
  h+=weekCard(st)+progressCard(s,st);
  $('app').innerHTML=h;
}

/* Ticking with a little feedback */
function tickTask(key){
  const wasDone=(()=>{try{const d=D.day,k=String(key);const tk=k==='n'?d.n:(k==='sb'?d.sb:(k[0]==='x'?d.x[+k.slice(1)]:d.r[+k.slice(1)]));return tk&&tk.done}catch(e){return false}})();
  if(call('tick',key)){
    if(navigator.vibrate)navigator.vibrate(wasDone?8:18);
    if(!wasDone&&D&&D.stats&&D.stats.doneToday&&!D.celebrate)showCelebration(t('win_t'),t('win_b'),String(D.stats.streak),t('st_streak'));
  }
}

/* --------------------------- Change today only --------------------------- */
function openTodayEditor(){
  ensureData();
  const s=D.state, day=D.day;
  const all=todayTasks(s,day);
  const own=(day.x||[]).map((x,i)=>({x,i})).filter(o=>o.x.own);
  $('modalRoot').innerHTML=`<div class="modal-bg" onclick="closeModal()">
    <div class="modal-card sheet" role="dialog" aria-modal="true" aria-label="${esc(t('td_edit_title'))}" onclick="event.stopPropagation()">
      <div class="row"><h2 style="margin:0">${esc(t('td_edit_title'))}</h2><button class="g sm" onclick="closeModal()">${esc(t('btn_done'))}</button></div>
      <div class="mu" style="margin:6px 0 14px;text-align:start">${esc(t('td_edit_sub'))}</div>

      <label class="f">${esc(t('td_add'))}</label>
      <div class="row" style="gap:8px">
        <input type="text" id="todayTaskInp" maxlength="60" placeholder="${esc(t('td_add_ph'))}" onkeydown="if(event.key==='Enter')addTodayTaskUI()">
        <button class="sm" onclick="addTodayTaskUI()">+</button>
      </div>
      ${own.length?`<div style="margin-top:8px">${own.map(o=>`<div class="sr"><span>${esc(o.x.label)}</span><button class="g sm" aria-label="${esc(t('btn_delete'))}" onclick="todayEdit('removeTodayTask',${o.i})">✕</button></div>`).join('')}</div>`:''}

      ${!day.rest&&all.filter(x=>!(x.task.own)).length?`<label class="f">${esc(t('td_skip_title'))}</label>
      <div>${all.filter(x=>!x.task.own).map(x=>`<div class="sr"><div style="min-width:0;text-align:start"><b>${esc(x.title)}</b><div class="mu">${esc(x.sub)}</div></div>
        <button class="g sm" ${x.task.done&&!x.task.skip?'disabled':''} onclick="todayEdit('skipTask','${x.key}')">${esc(x.task.skip?t('td_unskip'):t('td_skip'))}</button></div>`).join('')}</div>`:''}

      <div class="two" style="margin-top:16px">
        <button class="g" onclick="todayEdit('setRestToday',${day.rest?'false':'true'})">${gi('leaf')} ${esc(day.rest?t('td_rest_undo'):t('td_rest_today'))}</button>
        <button class="g" onclick="confirmResetToday()">↺ ${esc(t('td_reset'))}</button>
      </div>
    </div>
  </div>`;
}
function confirmResetToday(){if(confirm(t('td_reset_confirm')))todayEdit('resetToday')}
function clearJuz(j){if(confirm(t('st_clear_confirm',{j})))setStrength(JUZ_START[j],juzEnd(j),'0',true)}
function todayEdit(fn,...a){if(call(fn,...a))openTodayEditor()}
function addTodayTaskUI(){
  const inp=$('todayTaskInp');if(!inp)return;
  if(call('addTodayTask',inp.value)){openTodayEditor();toast(t('td_added'));const i2=$('todayTaskInp');if(i2)i2.focus()}
}

/* --------------------------- Memory map (Stats) -------------------------- */
function setStrength(a,b,ch,all){const s=loadState();const p=s.pst.split('');for(let x=a;x<=b;x++)if(all||p[x-1]!=='0')p[x-1]=ch;s.pst=p.join('');saveState(s);D=null;render()}
function clearSurah(i){if(!confirm(t('st_remove_confirm',{name:SURAH_AT_PAGE[i][1]})))return;setStrength(SURAH_AT_PAGE[i][0],SURAH_END[i],'0',true)}
function toggleSurah(i){const s=loadState();const c=pstCount(s,SURAH_AT_PAGE[i][0],SURAH_END[i]);if(c.g+c.w===0){setStrength(SURAH_AT_PAGE[i][0],SURAH_END[i],'w',true);return}setStrength(SURAH_AT_PAGE[i][0],SURAH_END[i],c.w>0?'s':'w')}
function selectJuz(j){
  SELECTED_JUZ=(SELECTED_JUZ===j)?null:j;
  render();
  if(SELECTED_JUZ)setTimeout(()=>{const el=$('juzInspector');if(el)el.scrollIntoView({behavior:'smooth',block:'nearest'})},40);
}
const CHC={strong:'s',weak:'w',part:'p',none:''};
const chipLabel=st=>({strong:t('st_chip_strong'),weak:t('st_chip_weak'),part:t('st_chip_part'),none:t('st_chip_add')}[st]);

function strengthCard(s){
  let tiles='';
  for(let j=1;j<=30;j++){
    const c=pstCount(s,JUZ_START[j],juzEnd(j));
    let cls=c.w>0?'st-weak':(c.g>=c.n?'st-strong':(c.g>0?'st-part':''));
    if(SELECTED_JUZ===j)cls+=' sel';
    tiles+=`<button type="button" class="jtile ${cls}" onclick="selectJuz(${j})" aria-label="${esc(t('juz_n',{n:j}))}" aria-pressed="${SELECTED_JUZ===j}">${j}</button>`;
  }
  let inspector='';
  if(SELECTED_JUZ){
    const j=SELECTED_JUZ, a=JUZ_START[j], b=juzEnd(j), c=pstCount(s,a,b);
    const idxs=SURAH_AT_PAGE.map((x,i)=>i).filter(i=>SURAH_AT_PAGE[i][0]<=b&&SURAH_END[i]>=a);
    const body=idxs.map(i=>{
      const st=surahState(s,i), p1=SURAH_AT_PAGE[i][0], p2=SURAH_END[i];
      const spans=(p1<a||p2>b)?`<span class="mu">${esc(fmtPageList(rangeArr(p1,p2)))}</span>`:'';
      return `<div class="sr"><div style="min-width:0"><b>${esc(SURAH_AT_PAGE[i][1])}</b> ${spans}</div>
        <span style="display:flex;gap:6px;flex-shrink:0"><button class="chip ${CHC[st]}" onclick="toggleSurah(${i})">${esc(chipLabel(st))}</button>${st!=='none'?`<button class="chip x" aria-label="${esc(t('btn_delete'))}" onclick="clearSurah(${i})">✕</button>`:''}</span></div>`;
    }).join('');
    inspector=`<div class="card" id="juzInspector">
      <div class="row">
        <div><h2 style="margin:0">${esc(t('juz_n',{n:j}))} · ${esc(fmtPageList(rangeArr(a,b)))}</h2>
          <div class="mu">${esc(t('st_insp_counts',{g:c.g,w:c.w,r:c.n-c.g-c.w}))}</div></div>
        <button class="g sm" aria-label="${esc(t('btn_close'))}" onclick="selectJuz(${j})">✕</button>
      </div>
      <div class="sbar" style="margin:10px 0 12px">${stkInner(c.g,c.w,c.n)}</div>
      <div class="row" style="gap:6px;flex-wrap:wrap;justify-content:flex-start;margin-bottom:10px">
        <button class="sm" onclick="setStrength(${a},${b},'s',true)">${esc(t('st_whole_strong'))}</button>
        <button class="g sm" onclick="setStrength(${a},${b},'w',true)">${esc(t('st_whole_weak'))}</button>
        ${c.g+c.w>0?`<button class="g sm" onclick="clearJuz(${j})">${esc(t('st_clear_juz'))}</button>`:''}
      </div>
      ${body}
    </div>`;
  }
  return `<div class="card">
    <div class="row"><h2 style="margin:0">${esc(t('st_map'))}</h2></div>
    <div class="juz30-grid">${tiles}</div>
    <div class="legend" style="margin-top:12px"><span><i class="lg-strong"></i>${esc(t('st_lg_strong'))}</span><span><i class="lg-weak"></i>${esc(t('st_lg_weak'))}</span><span><i class="lg-part"></i>${esc(t('st_lg_part'))}</span></div>
    <div class="mu" style="margin-top:8px">${esc(t('st_map_hint'))}</div>
  </div>${inspector}`;
}

/* ---------------------------------- Stats -------------------------------- */
function rStats(s,st){
  setHdr(`<h1 class="brand">${esc(t('st_title'))}</h1><div class="tagline">${esc(t('st_tag'))}</div>`);
  const mem=memCount(s), pct=Math.round(mem/TOTAL*100), juzDone=completedJuzCount(s);
  // What the number means, in one plain sentence
  const all=pstCount(s,1,TOTAL),nj=juzOf(nextSeqPage(s)),nc=pstCount(s,JUZ_START[nj],juzEnd(nj));
  const say=!mem?t('st_say_none'):mem>=TOTAL&&!all.w?t('st_say_all'):all.w?t('st_say_weak',{n:all.w}):t('st_say_next',{j:nj,p:Math.max(1,nc.n-nc.g-nc.w)});
  const tiles=`<section class="hero st-hero">
    ${khatamStar(s,{big:String(mem),small:t('st_hero_lbl'),label:t('st_memorized',{n:mem})+' · '+t('st_juz')+': '+juzDone+'/30'})}
    <p class="st-say">${esc(say)}</p>
    <div class="legend"><span><i class="lg-strong"></i>${esc(t('st_strong'))} ${all.g}</span><span><i class="lg-weak"></i>${esc(t('st_weak'))} ${all.w}</span><span><i class="lg-none"></i>${esc(t('st_notyet'))} ${TOTAL-mem}</span></div>
    <dl class="st-facts"><div><dt>${esc(t('st_juz'))}</dt><dd>${juzDone}/30</dd></div><div><dt>${esc(t('st_streak'))}</dt><dd>${esc(tn('td_streak',st.streak))}</dd></div><div><dt>${esc(t('st_best'))}</dt><dd>${esc(tn('td_streak',st.best||0))}</dd></div></dl>
  </section>`;

  // Ascension path
  const activeJuz=juzOf(nextSeqPage(s));
  const pathJuz=[];
  if(validOrder(s.order)==='fwd'){for(let j=30;j>=1;j--)pathJuz.push(j)}else{for(let j=1;j<=30;j++)pathJuz.push(j)}
  let pathHtml=`<div class="summit-crown"><div class="summit-badge">${gi('star')}</div>
    <div style="font-weight:600;font-size:.98rem">${esc(t('st_summit'))}</div>
    <div class="mu">${LANG==='ar'?'«اقرأ وارتقِ ورتّل كما كنت ترتّل في الدنيا، فإنّ منزلتك عند آخر آية تقرؤها»':esc(t('st_summit_quote'))}</div></div><div class="path-container">`;
  pathJuz.forEach((j,idx)=>{
    const fill=Math.round(st.juz[j-1]*100), isClimbed=fill===100;
    const isCurrent=(j===activeJuz&&!isClimbed)||(idx===0&&s.frontier>=TOTAL);
    pathHtml+=`<div class="path-node ${isCurrent?'current':(isClimbed?'climbed':'')}">
      <div class="node-bubble">${isClimbed?'✓':j}</div>
      <div class="node-info"><div class="row"><b>${esc(t('juz_n',{n:j}))} · ${esc(t('st_step',{n:30-idx}))}</b>
        ${isCurrent?`<span class="pill">${esc(t('st_current',{p:fill}))}</span>`:`<span class="mu">${fill}%</span>`}</div>
        <div class="mu">${esc(juzSurahRange(j))}</div></div>
    </div>`;
  });
  pathHtml+='</div>';

  const lg=(c,k)=>`<span><i class="s s${c}"></i>${esc(t(k))}</span>`;
  $('app').innerHTML=tipCard('stats',[t('tip_stats')])+tiles+strengthCard(s)+`
    <div class="card">
      <div class="row"><h2 style="margin:0">${esc(t('st_28'))}</h2><span class="pill">${esc(t('st_active_n',{n:st.active30||0}))}</span></div>
      <div class="strip">${st.strip.map(x=>`<div class="s s${x.s}" title="${esc(fmt(x.d))}"></div>`).join('')}</div>
      <div class="legend strip-legend">${lg(2,'st_lg_done')}${lg(1,'st_lg_started')}${lg(3,'rest_title')}${lg(0,'st_lg_missed')}</div>
    </div>
    <details class="card">
      <summary>${esc(t('st_path',{d:juzDone,p:pct}))}</summary>
      <div class="row mu" style="margin-top:10px">
        <span>${esc(t('st_memorized',{n:mem}))}</span>
        <span>${st.eta?esc(t('st_eta',{date:fmt(st.eta)})):esc(t('st_all'))}</span>
      </div>
      <div class="winding-map">${pathHtml}</div>
    </details>`;
}
