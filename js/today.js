/* ==========================================================================
   My Companion — Today & Stats screens (Step 6)
   ========================================================================== */

/* ------------------------------ Shared bits ------------------------------ */
/* Top of the two home screens: the name, the date, and a greeting. They stand in the sky of the scene. */
function homeHeader(s,line){
  let d='';
  try{
    const now=new Date(),loc=LANG==='en'?'en-GB':curLocale();
    d=LANG==='uz'?weekdayName(now.getDay(),'long'):now.toLocaleDateString(loc,{weekday:'long'});
    if(LANG!=='uz')d+=' · '+new Intl.DateTimeFormat(loc+'-u-ca-islamic-umalqura',{day:'numeric',month:'long'}).format(now);
  }catch(e){}
  const name=String(s.name||'').trim();
  setHdr('');
  return `<div class="top-bar"><div class="mark-row" dir="ltr">${brandMark()}<h1>My Companion</h1></div>
    <button class="th-pill" role="switch" aria-checked="${themeIsDark()}" aria-label="${esc(t('th_toggle'))}" onclick="quickTheme()"><span class="${themeIsDark()?'':'on'}" aria-hidden="true">${gi('sun')}</span><span class="${themeIsDark()?'on':''}" aria-hidden="true">${gi('moon')}</span></button></div>
    <div class="greet"><p class="eyebrow">${esc(d)}</p><h2>${esc(name?t('hi_name',{name}):t('hi'))}</h2>${line?`<p class="mu">${esc(line)}</p>`:''}</div>`;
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
/* The Mushaf page a task starts on (a task you typed yourself has none) */
const taskPage=x=>{const k=x.task;return x.key[0]==='x'?0:Number(Array.isArray(k.pages)&&k.pages.length?k.pages[0]:k.a)||0};
let TD_PICK=null;                                  // a stop the user tapped: its card is shown under the path
function pickStop(k){TD_PICK=k;$('app').classList.remove('enter');render()}
/* Today's tasks as stops on the path. At most four are drawn: the one you are at and its neighbours. */
function journeyScene(s,tasks,cur,top){
  const n=tasks.length,done=tasks.filter(x=>x.task.done).length,f=n?done/n:0;
  const mood=n?scMood(f):(themeIsDark()?'night':'rise');
  const MAX=4,ci=Math.max(0,tasks.findIndex(x=>!x.task.done)),start=f>=1?Math.max(0,n-MAX):Math.max(0,Math.min(n-MAX,ci-1)),show=tasks.slice(start,start+MAX);
  const R=scRoute(show.length);
  let run=0;while(run<show.length&&show[run].task.done)run++;
  const full=n>0&&f>=1,y0=full?132:100,lift=y0-100;
  if(lift){R.H+=lift;R.st.forEach(p=>p.y+=lift);R.pts.forEach(p=>p[1]+=lift)}
  const land=scLand({mood,y0,H:R.H,pts:R.pts,from:run?R.at(run-1):-1,star:full?scStar(s,200,y0-74,40):'',seed:show.length%2?4:3});
  const stops=show.map((x,i)=>{const d=x.task.done,now=cur&&x.key===cur.key&&!d;
    return scStop(R.st[i],R.H,{mood,state:d?'done':(now?'now':''),mark:d?'':String(start+i+1),title:x.title,sub:d?t('btn_done'):(i>0&&i===show.length-1&&innerWidth/(Number(s.uiScale)||1)<330?'':(x.short||'')),out:i>0&&i===show.length-1,fn:`pickStop('${x.key}')`,aria:x.title+(d?': '+t('btn_done'):'')})}).join('');
  return scene(mood,top,land+`<div class="sc-stops">${stops}</div>`,'sc-main');
}
function todayTasks(s,day){
  const ord=validOrder(day.ord||s.order);
  const out=[];
  const pg=a=>{const l=(a||[]).filter(Boolean);return l.length?fmtPageList(l):''};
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
      sub:`${amount} · ${locLabelPages(nPages)} (${rngUnits(day.n.uA,day.n.uB,day.n.useHalf,nOrd)})`,short:pg(nPages),pills});
  }
  if(day.sb){
    const sbOrd=validOrder(day.sb.ord||ord);
    const sbRng=day.sb.uA&&day.sb.uB?rngUnits(day.sb.uA,day.sb.uB,day.sb.useHalf,sbOrd):fmtPageList(day.sb.pages||rangeArr(day.sb.a,day.sb.b));
    const sbCount=day.sb.uA&&day.sb.uB?(day.sb.uB-day.sb.uA+1)/2:(day.sb.pages?day.sb.pages.length:Math.abs(day.sb.b-day.sb.a)+1);
    const isConn=s.method==='tikrar';
    const pills=(isConn?softPill(t('td_pill_rabt'))+softPill(t('td_pill_memory')):(s.method==='simple'?softPill(t('td_pill_6day')):''))+mushafPill(day.sb.a);
    out.push({key:'sb',task:day.sb,title:isConn?t('td_connect'):t('td_recent'),
      sub:`${sbRng} · ${sbCount===0.5?t('amt_half'):tn('amt_pages',sbCount)}`,short:pg(day.sb.pages||rangeArr(day.sb.a,day.sb.b)),pills});
  }
  (day.r||[]).forEach((r,i)=>{
    const rOrd=validOrder(r.ord||ord);
    const rPages=Array.isArray(r.pages)&&r.pages.length?r.pages:rangeArr(r.a,r.b);
    if(r.isCustom){
      out.push({key:'r'+i,task:r,short:pg(rPages),title:t('task_revision'),sub:`${fmtPageList(rPages)} · ${tn('amt_pages',rPages.length)}`,
        pills:softPill(r.kind==='weekly'?t('cp_rev_weekly'):t('cp_rev_rotate'))+mushafPill(rPages[0])});
    }else if(r.isTikrar){
      out.push({key:'r'+i,task:r,short:pg(rPages),title:t('td_old_tour',{n:r.tourNum}),
        sub:`${rngUnits(r.uA,r.uB,r.useHalf,rOrd)} · ${t('td_day_of6',{d:r.tourDay})}`,
        pills:softPill(t('td_pill_circuit'))+mushafPill(r.a)});
    }else{
      const isOtt=s.method==='ottoman';
      out.push({key:'r'+i,task:r,short:pg(rPages),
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
  const top=homeHeader(s),pct=Math.round(p/604*100);
  // one traveller on one path: the place shows how far through the Mushaf you are
  const mood=themeIsDark()?'night':'rise',H=372,pts=[[200,122],[214,140],[262,168],[128,206],[242,254],[150,312],[80,392]],C=scCurve(pts),at=1+(1-p/604)*3,q=C[Math.round(at*14)];
  const sc=scene(mood,top,scLand({mood,H,pts,from:at})+`<div class="sc-stops">${scStop({x:q[0],y:q[1]-6,r:17},H,{mood,state:'now',mark:gi('book'),title:pct+'%',sub:t('juz_n',{n:juzOf(p)}),right:true,fn:`openReader(${p})`,aria:t('tw_ring',{p:pct})})}</div>`,'sc-main');
  const bms=bmLoad().slice(0,3);
  const tile=(fn,ico,title,sub)=>`<button type="button" class="tl-tile" onclick="${fn}"><span class="tl-ico" aria-hidden="true">${ico}</span><b>${esc(title)}</b><span>${esc(sub)}</span></button>`;
  $('app').innerHTML=sc+`<section class="hero now"><div class="hero-top">
      <div style="min-width:0">
        <p class="eyebrow">${esc(t('tw_continue'))}</p>
        <div class="hero-title">${esc(names)}</div>
        <div class="hero-sub">${esc(t('juz_n',{n:juzOf(p)}))} · ${esc(t('rd_page_n',{p}))}</div>
      </div>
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
  // The card under the path: the stop you tapped, else the next task
  const open=x=>!x.task.done,cur=day.rest||isFull?null:(tasks.find(x=>x.key===TD_PICK&&open(x))||tasks.find(open)||null);
  // A running streak gets one kind line under the greeting
  const top=homeHeader(s,!day.rest&&!st.doneToday&&st.streak>0&&totalCount>0?t('td_keep_streak',{n:st.streak,m:st.streak+1}):'');
  const figs=`<div class="figs">${fig("setTab('ascent')",`<bdi dir="ltr">${completedJuzCount(s)} / 30</bdi>`,t('st_juz'))}${fig("setTab('journey')",pstCount(s,1,TOTAL).w,t('fg_weak'))}${fig("setTab('journey')",gi('flame')+st.streak,t('st_streak'))}</div>`;
  const openBtn=p=>`<button class="bigbtn" onclick="openReader(${Math.min(604,Math.max(1,Number(p)||1))})">${esc(t('td_mushaf'))} ${gi('arrow')}</button>`;
  let h=journeyScene(s,day.rest?[]:tasks,cur,top);
  if(cur){
    const p=taskPage(cur),tick=`tickTask('${cur.key}')`;
    h+=`<section class="hero now"><div class="hero-title">${esc(cur.title)}</div><div class="hero-sub">${esc(cur.sub||t('td_ring',{d:doneCount,n:totalCount}))}</div>
      <div class="now-act">${p?openBtn(p)+`<button type="button" class="now-tick" aria-label="${esc(cur.title+': '+t('btn_done'))}" onclick="${tick}">${gi('check')}</button>`:`<button class="bigbtn" onclick="${tick}">${gi('check')} ${esc(t('btn_done'))}</button>`}</div>${figs}</section>`;
  }else if(isFull){
    const nj=juzOf(nextSeqPage(s)),c=pstCount(s,JUZ_START[nj],juzEnd(nj)),left=c.n-c.g-c.w,all=memCount(s)>=TOTAL;
    h+=`<section class="hero now"><div class="hero-title">${esc(t('win_t'))}</div><div class="hero-sub">${esc(all?t('st_say_all'):t('st_say_next',{j:nj,p:Math.max(1,left)}))}</div>
      ${all?'':`<div class="juz-bar" aria-hidden="true">${Array.from({length:c.n},(_,i)=>`<i class="${i<c.g+c.w?'on':''}"></i>`).join('')}</div>`}<button class="g bigbtn" onclick="setTab('ascent')">${esc(ascTitle())} ${gi('arrow')}</button>${figs}</section>`;
  }else h+=`<section class="hero now"><div class="hero-title">${esc(day.rest?t('rest_title'):t('surah_one',{name:surahOf(activePage)}))}</div><div class="hero-sub">${esc(day.rest?(day.manualRest?t('td_rest_body_manual'):t('rest_body')):t('juz_n',{n:juzOf(activePage)}))}</div>
      <div class="now-act">${openBtn(activePage)}</div>${day.manualRest?`<button class="g" style="width:100%;margin-top:10px" onclick="call('setRestToday',false)">${esc(t('td_rest_undo'))}</button>`:''}${figs}</section>`;

  h+=`<div class="row sec-row"><div class="sec-lbl" style="margin:0">${day.rest?'':esc(t('td_plan'))}</div>
    <button class="g sm" onclick="openTodayEditor()">${gi('edit')} ${esc(t('td_edit'))}</button></div>`;
  h+=tipCard('today',[t('tip_today'),t('tip_terms')]);

  if(day.rest){                                      // the card under the path already says it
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
  TD_PICK=null;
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
/* ------------------------------- The ascent ------------------------------
   "Read and ascend": thirty steps, one juz each, from the valley to the summit. */
const ascTitle=()=>t('st_path',{d:0,p:0}).split(' · ')[0];
/* The juz in the order they are climbed: the first one is at the foot */
function ascOrder(s){const o=Array.from({length:30},(_,i)=>i+1);return validOrder(s.order)==='fwd'?o:o.reverse()}
const juzFill=(s,j)=>{const c=pstCount(s,JUZ_START[j],juzEnd(j));return (c.g+c.w)/c.n};
const juzPct=(s,j)=>{const f=juzFill(s,j);return f>=1?100:Math.min(99,Math.round(f*100))};
/* A short look at the climb on Stats: the step behind you, the one you are on, and the next */
function ascentCard(s,juzDone,pct){
  const ord=ascOrder(s),f=ord.map(j=>juzFill(s,j)),mood=themeIsDark()?'night':'rise';
  let at=ord.indexOf(juzOf(nextSeqPage(s)));if(f[at]>=1){const k=f.findIndex(x=>x<1);at=k<0?29:k}
  const a=Math.max(0,Math.min(27,at-1)),show=[a,a+1,a+2],R=scRoute(3,{first:74,min:64,tail:74});
  let run=0;while(run<3&&f[show[run]]>=1)run++;
  const land=scLand({mood,H:R.H,pts:R.pts,from:run?R.at(run-1):-1,end:SC[mood].h[5],seed:6,wide:32});
  const stops=show.map((i,n)=>scStop(R.st[n],R.H,{mood,tag:'span',state:f[i]>=1?'done':(i===at?'now':''),mark:String(ord[i]),title:t('juz_n',{n:ord[i]}),sub:i===at&&f[i]<1?t('st_current',{p:juzPct(s,ord[i])}):t('st_step',{n:i+1})})).join('');
  return `<button type="button" class="card asc-card" onclick="setTab('ascent')">${scene(mood,`<span class="asc-t">${esc(ascTitle())}</span><span class="asc-s">${esc(t('st_path',{d:juzDone,p:pct}).split(' · ').slice(1).join(' · '))}</span>`,land+`<span class="sc-stops">${stops}</span>`).replace(/<(\/?)(section|div)/g,'<$1span')}</button>`;
}
function rAscent(s,st){
  setHdr('');
  const mem=memCount(s),pct=Math.round(mem/TOTAL*100),ord=ascOrder(s),f=ord.map(j=>juzFill(s,j)),doneN=f.filter(x=>x>=1).length;
  let at=ord.indexOf(juzOf(nextSeqPage(s)));if(f[at]>=1)at=f.findIndex(x=>x<1);      // -1 = all thirty are done
  const mood=themeIsDark()?'night':'rise',y0=130,R=scRoute(30,{y0,first:100,shrink:.992,min:80,tail:120});
  R.pts.splice(0,2,[205,y0-8],[196,y0+14],[208,y0+38]);      // the path comes out of the light
  let run=0;while(run<30&&f[run]>=1)run++;
  const land=scLand({mood,y0,H:R.H,pts:R.pts,from:run?R.at(run-1):-1,top:'',star:scStar(s,200,y0-58,62),gap:118,wide:38,seed:4});
  const stops=ord.map((j,i)=>({j,i})).reverse().map(({j,i})=>{const now=i===at,pc=juzPct(s,j);
    return scStop(R.st[i],R.H,{mood,state:f[i]>=1?'done':(now?'now':''),mark:String(j),title:t('juz_n',{n:j})+(now||(pc>0&&pc<100)?' · '+pc+'%':''),sub:juzSurahRange(j),fn:`ascOpen(${j})`,aria:`${t('juz_n',{n:j})} · ${t('st_step',{n:i+1})} · ${now?t('st_current',{p:pc}):pc+'%'}`})}).join('');
  const quote=LANG==='ar'?'«اقرأ وارتقِ ورتّل كما كنت ترتّل في الدنيا، فإنّ منزلتك عند آخر آية تقرؤها»':esc(t('st_summit_quote'));
  $('app').innerHTML=scene(mood,`<div class="sub-hdr"><button class="back-btn" aria-label="${esc(t('btn_back'))}" onclick="setTab('journey')">←</button><div><h1 class="brand">${esc(ascTitle())}</h1><div class="tagline">${esc(t('st_path',{d:doneN,p:pct}).split(' · ').slice(1).join(' · '))}</div></div></div>
      <p class="asc-q">${quote}</p>`,land+`<div class="sc-stops">${stops}</div>`,'sc-main sc-asc')
    +`<section class="hero now"><div class="hero-title">${esc(t('st_memorized',{n:mem}))}</div><div class="hero-sub">${st.eta&&mem<TOTAL?esc(t('st_eta',{date:fmt(st.eta)})):esc(t('st_all'))}</div></section>`;
}
/* Opening the climb brings you to the step you are on */
function ascShow(){const e=document.querySelector('.sc-asc .sc-dot.now')||document.querySelector('.sc-asc');if(e)e.scrollIntoView({block:e.classList.contains('now')?'center':'start'})}
function ascOpen(j){SELECTED_JUZ=j;setTab('journey');setTimeout(()=>{const el=$('juzInspector');if(el)el.scrollIntoView({block:'start',behavior:'smooth'})},60)}

function rStats(s,st){
  setHdr('');
  const mem=memCount(s), pct=Math.round(mem/TOTAL*100), juzDone=completedJuzCount(s);
  // What the number means, in one plain sentence
  const all=pstCount(s,1,TOTAL),nj=juzOf(nextSeqPage(s)),nc=pstCount(s,JUZ_START[nj],juzEnd(nj));
  const say=!mem?t('st_say_none'):mem>=TOTAL&&!all.w?t('st_say_all'):all.w?t('st_say_weak',{n:all.w}):t('st_say_next',{j:nj,p:Math.max(1,nc.n-nc.g-nc.w)});
  const mood=scDayMood();
  const tiles=scene(mood,`<h1 class="brand">${esc(t('st_title'))}</h1><div class="tagline">${esc(t('st_tag'))}</div>
    ${khatamStar(s,{big:String(mem),small:t('st_hero_lbl'),label:t('st_memorized',{n:mem})+' · '+t('st_juz')+': '+juzDone+'/30'})}
    <p class="st-say">${esc(say)}</p>`,scLand({mood,y0:34,H:150,rows:5,top:'',seed:8}),'sc-main sc-stats')
  +`<section class="hero now st-hero">
    <dl class="st-facts"><div><dt>${esc(t('st_juz'))}</dt><dd><bdi dir="ltr">${juzDone}/30</bdi></dd></div><div><dt>${esc(t('st_streak'))}</dt><dd>${esc(tn('td_streak',st.streak))}</dd></div><div><dt>${esc(t('st_best'))}</dt><dd>${esc(tn('td_streak',st.best||0))}</dd></div></dl>
    <div class="legend"><span><i class="lg-strong"></i>${esc(t('st_strong'))} ${all.g}</span><span><i class="lg-weak"></i>${esc(t('st_weak'))} ${all.w}</span><span><i class="lg-none"></i>${esc(t('st_notyet'))} ${TOTAL-mem}</span></div>
  </section>`;

  const lg=(c,k)=>`<span><i class="s s${c}"></i>${esc(t(k))}</span>`;
  $('app').innerHTML=tiles+ascentCard(s,juzDone,pct)+tipCard('stats',[t('tip_stats')])+strengthCard(s)+`
    <div class="card">
      <div class="row"><h2 style="margin:0">${esc(t('st_28'))}</h2><span class="pill">${esc(t('st_active_n',{n:st.active30||0}))}</span></div>
      <div class="strip">${st.strip.map(x=>`<div class="s s${x.s}" title="${esc(fmt(x.d))}"></div>`).join('')}</div>
      <div class="legend strip-legend">${lg(2,'st_lg_done')}${lg(1,'st_lg_started')}${lg(3,'rest_title')}${lg(0,'st_lg_missed')}</div>
    </div>`;
}
