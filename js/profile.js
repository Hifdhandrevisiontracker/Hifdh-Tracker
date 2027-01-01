/* ==========================================================================
   My Companion — Community, Profile & settings screens (Step 8)
   ========================================================================== */
const APP_VERSION='3.1';

function subHeader(title,tag,back='settings'){
  setHdr(`<div class="sub-hdr">
    <button class="back-btn" aria-label="${esc(t('btn_back'))}" onclick="setTab('${back}')">←</button>
    <div><h1 class="brand" style="font-size:1.45rem">${esc(title)}</h1>${tag?`<div class="tagline">${esc(tag)}</div>`:''}</div>
  </div>`);
}
function listRow(onclick,ico,title,sub,subCls,tone){
  return `<button type="button" class="list-row" onclick="${onclick}">
    ${ico?`<div class="list-ico ${tone||''}">${ic(ico)}</div>`:''}
    <div class="list-body"><div class="list-title">${esc(title)}</div>${sub?`<div class="list-sub ${subCls||''}">${esc(sub)}</div>`:''}</div>
    <span class="chev" aria-hidden="true">›</span>
  </button>`;
}

/* -------------------------------- Community ------------------------------- */
function rCommunity(s){
  subHeader(t('cm_title'),t('cm_tag'),'tools');
  let body='';
  if(COMM_SUBTAB==='circle')body=(typeof circleCardHtml==='function')?circleCardHtml():`<div class="card mu">${esc(t('lib_loading'))}</div>`;
  else if(COMM_SUBTAB==='board')body=(typeof leaderboardCardHtml==='function')?leaderboardCardHtml(s):`<div class="card mu">${esc(t('lib_loading'))}</div>`;
  else body=(typeof communityLessonsHtml==='function')?communityLessonsHtml(s):`<div class="card mu">${esc(t('lib_loading'))}</div>`;
  const tab=(k,label)=>`<span role="tab" aria-selected="${COMM_SUBTAB===k}" class="${COMM_SUBTAB===k?'on':''}" onclick="setCommSubTab('${k}')">${esc(label)}</span>`;
  $('app').innerHTML=`<div class="seg3" role="tablist">${tab('circle',t('cm_tab_circle'))}${tab('board',t('cm_tab_board'))}${tab('lessons',t('cm_tab_lessons'))}</div>${body}`;
}

/* --------------------------------- Profile -------------------------------- */
function rSettings(s){
  const u=(typeof CLOUD_STATE!=='undefined'&&CLOUD_STATE.user)?CLOUD_STATE.user:null;
  const adminHere=(typeof isAdminUser==='function'&&isAdminUser());
  const modeLabel={both:t('pf_mode_both'),hifdh:t('pf_mode_hifdh'),revision:t('pf_mode_revision')}[s.mode]||t('pf_mode_both');
  const methodLabel={tikrar:t('m_tikrar'),ottoman:t('m_ottoman'),simple:t('m_simple'),custom:t('m_custom')}[s.method]||t('m_simple');
  const scalePct=Math.round((Number(s.uiScale)||1)*100);
  const aiStatus=s.aiKey?(aiKeyOk(s.aiKey)?t('ai_status_set'):t('ai_status_bad')):t('ai_status_off');
  const langMeta=LANGS.find(l=>l.code===LANG)||LANGS[0];
  const langNow=langMeta.native+(LANG==='uz'&&s.uzOld?' · '+t('set_uz_old_short'):'');
  const lookNow=[t(s.theme==='dark'?'set_theme_dark':(s.theme==='light'?(s.paper==='white'?'set_theme_white':'set_theme_ivory'):'set_theme_auto')),t('sz_'+uiSizeKey(s.uiScale))].join(' · ');
  const syncLabel=u?(CLOUD_STATE.status==='synced'?t('pr_synced',{time:CLOUD_STATE.lastSync}):(CLOUD_STATE.status==='syncing'?t('pr_syncing'):(CLOUD_STATE.status==='error'?t('pr_sync_error'):t('pr_connected')))):t('pr_offline');

  setHdr(`<div class="top-bar"><div class="mark-row"><h1>${esc(t('nav_profile'))}</h1></div></div>`);

  $('app').innerHTML=`
    <section class="me">
      <div class="avatar avatar-lg">${safeImageData(s.avatar)?`<img src="${safeImageData(s.avatar)}" alt="">`:esc(initials(s.name||(u?u.email:'M')))}</div>
      <div style="flex:1;min-width:0">
        <div class="pr-name">${esc(s.name||(u&&u.name)||t('pr_student'))}</div>
        <div class="mu pr-sub">${esc((u&&u.email)||s.email||(s.name?'':t('pr_add_details')))}</div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px"><span class="pill">${esc(syncLabel)}</span>${adminHere?`<span class="pill tone-gold">${esc(t('pr_admin'))}</span>`:''}</div>
      </div>
      <button class="g me-edit" aria-label="${esc(t('pr_edit'))}" onclick="setTab('profile_edit')">${ic('edit').replace('<svg','<svg class="gi"')}</button>
    </section>

    ${!u&&typeof accountCardHtml==='function'?accountCardHtml():''}

    <div class="sec">${esc(t('pr_sec_plan'))}</div>
    <div class="list-card">
      ${listRow("openModeSheet()",'book',t('tw_mode'),isTilawah(s)?t('tw_tilawah'):t('tw_hifdh'))}
      ${isTilawah(s)?'':listRow("setTab('plan')",'lib',t('pr_my_plan'),`${modeLabel} · ${methodLabel} · ${t('pr_days_wk',{n:s.studyDaysPerWeek||6})}`,'','tone-gold')}
    </div>

    <div class="sec">${esc(t('pr_sec_settings'))}</div>
    <div class="list-card">
      ${listRow("setTab('language')",'globe',t('set_language'),langNow)}
      ${listRow("setTab('appearance')",'palette',t('pr_sec_look'),lookNow)}
      ${listRow("openReaderSettings()",'book',t('tw_reading_set'),t('rv_menu_set_sub'))}
      ${listRow("openAudioManager()",'download',t('ad_title'),t('ad_sub'))}
    </div>

    <div class="sec">${esc(t('hp_sec'))}</div>
    <div class="list-card">
      ${listRow("setTab('guide')",'book',H().guide_title,H().guide_tag)}
      ${listRow("setTab('methods')",'lib',H().methods_title,H().methods_tag)}
      ${listRow("setTab('credits')",'star',H().credits_title,H().credits_tag)}
    </div>

    <div class="sec">${esc(t('pr_sec_data'))}</div>
    <div class="list-card">
      ${u?listRow("runCloudSync('manual')",'loop',t('pr_sync_now'),
        CLOUD_STATE.status==='synced'?t('pr_last_synced',{time:CLOUD_STATE.lastSync})
        :(CLOUD_STATE.status==='error'&&CLOUD_STATE.error?t('pr_sync_error')+': '+CLOUD_STATE.error:t('pr_sync_sub')),
        CLOUD_STATE.status==='error'?'sync-err':''):''}
      ${listRow("setTab('backup')",'download',t('pr_backup'),t('pr_backup_sub',{date:s.lastBackup?fmt(s.lastBackup):t('pr_never')}))}
      ${listRow("setTab('ai')",'spark',t('pr_ai'),aiStatus)}
      ${listRow("setTab('privacy')",'shield',t('pr_privacy'),t('pr_privacy_sub'))}
      ${listRow("setTab('about')",'star',t('ab_title'),t('ab_sub'))}
    </div>

    ${u?`<button class="signout-card" onclick="signOutCloud()">${esc(t('pr_sign_out'))}</button>`:''}
    <p class="mu ver" dir="ltr">My Companion ${APP_VERSION}</p>`;
}

function rPlanPage(){
  subHeader(t('pp_title'),t('pp_tag'));
  $('app').innerHTML=planForm('settings')+`
    <button type="button" class="list-row card" style="margin-top:14px;width:100%" onclick="setTab('methods')"><span class="rv-ico" aria-hidden="true">${gi('lib')}</span><span class="list-body"><span class="list-title">${esc(H().methods_title)}</span><span class="list-sub">${esc(H().methods_tag)}</span></span><span class="chev">›</span></button>`;
}

function rProfileEdit(s){
  subHeader(t('pr_edit'),t('pr_edit_tag'));
  const acct=(typeof CLOUD_STATE!=='undefined'&&CLOUD_STATE.user&&typeof accountCardHtml==='function')?accountCardHtml():'';
  $('app').innerHTML=acct+`<div class="card">
    <div class="row" style="justify-content:flex-start;gap:14px;margin-bottom:14px">
      <div class="avatar avatar-lg">${safeImageData(s.avatar)?`<img src="${safeImageData(s.avatar)}" alt="">`:esc(initials(s.name))}</div>
      <div>
        <button class="sm" onclick="$('avInp').click()">${esc(t('pr_upload_photo'))}</button>
        ${s.avatar?`<button class="g sm" style="margin-inline-start:6px" onclick="removeAvatar()">${esc(t('pr_remove'))}</button>`:''}
        <input type="file" id="avInp" accept="image/*" style="display:none" onchange="uploadAvatar(this)">
      </div>
    </div>
    <label class="f" for="stName">${esc(t('pr_name'))}</label>
    <input type="text" id="stName" maxlength="40" autocomplete="name" placeholder="${esc(t('ob_name_ph'))}" value="${esc(s.name)}">
    <label class="f" for="stEmail">${esc(t('pr_email'))}</label>
    <input type="email" id="stEmail" autocomplete="email" placeholder="name@example.com" value="${esc(s.email)}">
    <div class="mu" style="margin-top:6px">${esc(t('pr_email_hint'))}</div>
    <button class="bigbtn" onclick="saveProfileBasic()">${esc(t('pr_save'))}</button>
  </div>`;
}

function rAiPage(s){
  const curKey=(s.aiKey||'').trim();
  const badPrefix=curKey&&!aiKeyOk(curKey);
  subHeader(t('pr_ai'),t('ai_tag'));
  $('app').innerHTML=`<div class="card">
    <h2>${esc(t('ai_key_title'))}</h2>
    <div class="mu" style="margin:6px 0 10px">${esc(t('ai_key_desc'))}</div>
    <label class="f" for="aiKeyInp">${esc(t('ai_key_lbl'))} · <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer">${esc(t('ai_get_key'))} ↗</a></label>
    <input type="text" id="aiKeyInp" dir="ltr" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="AQ.… / AIzaSy…" value="${esc(curKey)}">
    ${badPrefix?`<div class="ai-status err">${esc(t('ai_bad_prefix',{p:curKey.slice(0,4)}))}</div>`:''}
    ${AI_TEST_MSG?`<div class="ai-status ${AI_TEST_MSG.ok?'ok':'err'}">${esc(AI_TEST_MSG.txt)}</div>`:''}
    <div class="two" style="margin-top:12px">
      <button onclick="saveAndTestAiKey(true)">${esc(t('ai_test_save'))}</button>
      <button class="g" onclick="saveAndTestAiKey(false)">${esc(t('ai_save_only'))}</button>
    </div>
    <div class="mu" style="margin-top:12px">${esc(t('ai_offline_note'))}</div>
  </div>`;
}

function rBackupPage(s){
  subHeader(t('pr_backup'),t('bk_tag'));
  $('app').innerHTML=`<div class="card">
    <h2>${esc(t('bk_title'))}</h2>
    <div class="mu" style="margin:6px 0 10px">${esc(t('bk_desc',{date:s.lastBackup?fmt(s.lastBackup):t('pr_never')}))}</div>
    <div class="two">
      <button onclick="exportData()">${esc(t('bk_export'))}</button>
      <button class="g" onclick="$('imp').click()">${esc(t('bk_import'))}</button>
    </div>
    <input type="file" id="imp" accept=".json,application/json" style="display:none" onchange="importData(this)">
    <div class="mu" style="margin-top:10px">${esc(t('bk_media_note'))}</div>
  </div>
  <div class="card">
    <h2>${esc(t('bk_quick'))}</h2>
    <label class="f" for="ad">${esc(t('bk_add_pages'))}</label>
    <div class="row" style="gap:8px">
      <input type="number" inputmode="decimal" step="0.5" min="0.5" id="ad" value="1" style="width:110px">
      <button class="sm" style="flex:1" onclick="if(call('addPages',$('ad').value))toast(t('bk_pages_added'))">${esc(t('bk_add_btn'))}</button>
    </div>
    <div class="two" style="margin-top:12px">
      <button class="g sm" onclick="enableReminder()">${gi('bell')} ${esc(t('bk_test_notif'))}</button>
      <button class="g sm" onclick="sendEmailSummary()">${gi('mail')} ${esc(t('bk_email'))}</button>
    </div>
  </div>
  <div class="card danger-card">
    <h2 style="color:var(--danger)">${esc(t('bk_danger'))}</h2>
    <div class="mu" style="margin:6px 0 10px">${esc(t('bk_reset_desc'))}</div>
    <button class="d" style="width:100%" onclick="if(confirm(t('bk_reset_confirm'))){resetAll()}">${esc(t('bk_reset'))}</button>
  </div>`;
}

function rPrivacyPage(){
  const u=(typeof CLOUD_STATE!=='undefined'&&CLOUD_STATE.user)?CLOUD_STATE.user:null;
  subHeader(t('pr_privacy'),t('pv_tag'));
  $('app').innerHTML=`<div class="card">
    <h2>${esc(t('pv_where'))}</h2>
    <ul class="pv-list">
      <li><b>${gi('phone')} ${esc(t('pv_phone'))}</b> — ${esc(t('pv_phone_desc'))}</li>
      <li><b>${gi('cloud')} ${esc(t('pv_cloud'))}</b> — ${esc(t('pv_cloud_desc'))}</li>
      <li><b>${gi('users')} ${esc(t('pv_shared'))}</b> — ${esc(t('pv_shared_desc'))}</li>
    </ul>
    <a class="btn-link" href="./delete-account.html" target="_blank" rel="noopener noreferrer">${gi('file')} ${esc(t('pv_full_policy'))} ↗</a>
  </div>
  ${u?`<div class="card">
    <h2>${esc(t('pv_delete_title'))}</h2>
    <div class="mu" style="margin:6px 0 10px">${esc(t('pv_signed_as',{who:u.email||u.name||''}))} · UID <code>${esc(u.uid.slice(0,10))}…</code></div>
    <div class="mu" style="margin-bottom:10px">${esc(t('pv_delete_desc'))}</div>
    <div class="two">
      <button class="g sm" onclick="copyTextSafe(CLOUD_STATE.user.uid,t('pv_uid_copied'))">${esc(t('pv_copy_uid'))}</button>
      <button class="d sm" onclick="deleteCloudAccount()">${esc(t('pv_delete_btn'))}</button>
    </div>
  </div>`:''}
  <div class="tg-banner">
    <div style="font-size:1rem;font-weight:600">${gi('bell')} ${esc(t('pv_support'))}</div>
    <div style="font-size:.84rem;opacity:.92;margin-top:4px">${esc(t('pv_support_desc'))}</div>
    <div><a href="https://t.me/MyCompanionApp" target="_blank" rel="noopener noreferrer">${gi('send')} ${esc(t('pv_channel'))}</a></div>
  </div>`;
}

function rAboutPage(){
  subHeader(t('ab_title'),t('ab_sub'));
  $('app').innerHTML=`<div class="card" style="text-align:center">
    <img class="ob-logo-img" src="icon-192.png" alt="" width="96" height="96">
    <h2 style="font-family:var(--serif);font-size:1.4rem">My Companion</h2>
    <div class="mu">${esc(t('ab_version',{v:APP_VERSION}))}</div>
    <div class="mu" style="margin-top:8px">${esc(t('ob_welcome_sub'))}</div>
  </div>
  <div class="card">
    <h2>${esc(t('ab_credits'))}</h2>
    <ul class="pv-list">
      <li><b>${esc(t('ab_quran_data'))}</b> — ${esc(t('ab_tanzil'))} <a href="https://tanzil.net" target="_blank" rel="noopener noreferrer">tanzil.net ↗</a></li>
      <li><b>${esc(t('ab_mushaf'))}</b> — ${esc(t('ab_mushaf_src'))} <a href="https://qul.tarteel.ai" target="_blank" rel="noopener noreferrer">qul.tarteel.ai ↗</a></li>
      <li><b>${esc(t('rs_tab_tafsir'))}</b> — ${esc(t('tf_credit_about'))} <a href="https://quranenc.com" target="_blank" rel="noopener noreferrer">QuranEnc.com ↗</a></li>
      <li><b>${esc(t('rs_tab_wbw'))}</b> — ${esc(t('wbw_src'))} ${esc(t('wa_src'))}</li>
      <li><b>${esc(t('rt_title'))}</b> — ${esc(t('rt_src'))}</li>
      <li><b>${esc(t('sim_title'))}</b> — ${esc(t('sim_src'))} <a href="https://qul.tarteel.ai" target="_blank" rel="noopener noreferrer">qul.tarteel.ai ↗</a></li>
      <li><b>${esc(t('ab_tikrar'))}</b> — <a href="https://www.tikrar.net" target="_blank" rel="noopener noreferrer">tikrar.net ↗</a></li>
    </ul>
    <div class="mu" style="margin-top:8px">${esc(t('ab_free'))}</div>
    <button class="g sm" style="margin-top:10px" onclick="setTab('credits')">${gi('users')} ${esc(H().credits_title)} ›</button>
  </div>
  <div class="tg-banner">
    <div style="font-size:1rem;font-weight:600">${gi('bell')} ${esc(t('pv_support'))}</div>
    <div style="font-size:.84rem;opacity:.92;margin-top:4px">${esc(t('pv_support_desc'))}</div>
    <div><a href="https://t.me/MyCompanionApp" target="_blank" rel="noopener noreferrer">${gi('send')} ${esc(t('pv_channel'))}</a></div>
  </div>`;
}

/* ------------------------------ Language page ----------------------------- */
function rLanguagePage(s){
  subHeader(t('set_language'),t('lg_tag'));
  $('app').innerHTML=languageCardHtml(s).replace(/^\s*<div class="sec">[^<]*<\/div>/,'');
}

/* ----------------------------- Appearance page ---------------------------- */
const UI_SIZES=[['s',0.9],['m',1],['l',1.12],['xl',1.25]];
function uiSizeKey(v){
  const x=Number(v)||1;let best=UI_SIZES[1];
  UI_SIZES.forEach(o=>{if(Math.abs(o[1]-x)<Math.abs(best[1]-x))best=o});
  return best[0];
}
function setUiSize(key){
  const o=UI_SIZES.find(x=>x[0]===key);if(!o)return;
  ensureData();const s=loadState();s.uiScale=o[1];s.uiText=key==='xl'?'l':key;
  saveState(s);applyTheme(s);D.state=s;render();
}
/* Each look has a light and a night version: [key, light bg, light accent, night bg, night accent, name] */
const THEMES=[['emerald','#f6f1e7','#0e6e56','#12241e','#5dcaa5','pl_teal'],['gold','#f6f1e7','#7e5312','#12241e','#f8ba6b','pl_sand'],['blue','#f6f1e7','#1e63a1','#12241e','#8bbff6','pl_ocean'],['plum','#f6f1e7','#58519e','#12241e','#b4b3f3','pl_lavender']];
function rAppearancePage(s){
  const cur=uiSizeKey(s.uiScale);
  subHeader(t('pr_sec_look'),t('ap_tag'));
  $('app').innerHTML=`<div class="list-card">
      <div class="list-row static">
        <div class="list-body"><div class="list-title">${esc(t('pr_theme'))}</div><div class="list-sub">${esc(t('set_theme_sub'))}</div></div>
      </div>
      <div class="list-row static" style="display:block;padding-top:0">
        <div class="switch-pill" role="radiogroup" aria-label="${esc(t('pr_theme'))}" style="width:100%;display:flex">
          ${[['ivory',s.theme==='light'&&s.paper!=='white'],['white',s.theme==='light'&&s.paper==='white'],['dark',s.theme==='dark'],['auto',s.theme==='system']].map(([k,on])=>{const v=k==='auto'?'system':k;return `<span role="radio" tabindex="0" style="flex:1;text-align:center" aria-checked="${on}" class="${on?'on':''}" onclick="setThemeMode('${v}')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();setThemeMode('${v}')}">${esc(t('set_theme_'+k))}</span>`}).join('')}
        </div>
      </div>
    </div>
    <div class="list-card">
      <div class="list-row static"><div class="list-body"><div class="list-title">${esc(t('pl_title'))}</div><div class="list-sub">${esc(t('pl_sub'))}</div></div></div>
      <div class="th-tiles" role="radiogroup" aria-label="${esc(t('pl_title'))}">${THEMES.map(([k,l1,a1,d1,a2,lab])=>`<button type="button" role="radio" aria-checked="${s.color===k}" class="th-tile${s.color===k?' on':''}" onclick="setColor('${k}')">
        <span class="th-prev"><i style="background:${s.paper==='white'?'#ffffff':l1}"><b style="background:${a1}"></b></i><i style="background:${d1}"><b style="background:${a2}"></b></i></span>${esc(t(lab))}</button>`).join('')}</div>
    </div>
    <div class="list-card">
      <div class="list-row static" style="display:block">
        <div class="list-title">${esc(t('pr_size'))}</div>
        <div class="size-steps" role="radiogroup" aria-label="${esc(t('pr_size'))}">
          ${UI_SIZES.map(([k,v])=>`<button type="button" role="radio" aria-checked="${cur===k}" class="size-step ${cur===k?'on':''}" onclick="setUiSize('${k}')">
            <b style="font-size:${({s:14,m:18,l:22,xl:26})[k]}px">A</b><span>${esc(t('sz_'+k))}</span></button>`).join('')}
        </div>
        <div class="size-preview">${esc(t('sz_preview'))}</div>
      </div>
    </div>`;
}
