/* ==========================================================================
   My Companion — the ascent (see DESIGN.md, "The Ascension")
   "Read and ascend": one mountain, thirty steps, one juz each. The first juz
   memorised is at the foot, in the valley; the summit is the khatmah.
   ascentCard() → the whole mountain on Stats · rAscent() → the climb itself
   peakPic()    → the same small mountain, also shown when a juz is completed
   ========================================================================== */
const ascTitle=()=>t('st_path',{d:0,p:0}).split(' · ')[0];
const ascCount=(d,p)=>t('st_path',{d,p:p||0}).split(' · ').slice(1).join(' · ');
const ascOf=d=>ascCount(d).replace(/\s*[(（].*$/,'');                 // "10 of 30 Juz"
/* The juz in the order they are climbed: the first one is at the foot */
function ascOrder(s){const o=Array.from({length:30},(_,i)=>i+1);return validOrder(s.order)==='fwd'?o:o.reverse()}
/* Everything the pictures need: pages in each step, the step you are on, and how far the gold goes */
function ascState(s){
  const ord=ascOrder(s),c=ord.map(j=>pstCount(s,JUZ_START[j],juzEnd(j))),f=c.map(x=>(x.g+x.w)/x.n);
  let at=ord.indexOf(juzOf(nextSeqPage(s)));if(f[at]>=1)at=f.findIndex(x=>x<1);      // -1 = all thirty are done
  let run=0;while(run<30&&f[run]>=1)run++;
  const pct=i=>f[i]>=1?100:Math.min(99,Math.round(f[i]*100));
  return {ord,c,f,at,run,pct,done:f.filter(x=>x>=1).length,reach:run>=30?30:(run-1+(at===run?f[run]:0))};
}

/* Rock at the top, then blue hills, then the green valley */
const AS={
  day:{rock:['#f7ead9','#dccdcb','#b3b1c8','#8aa0b9','#62939d','#42877b','#276f5d','#175646','#0e4337'],snow:'#fffaf0',shade:'#55568a',far:['#e8d3bd','#d3c4c3'],sky:['#ead8b6','#fbd394','#fde6bd','#f3e3d3'],cloud:'#fff8ea',
    step:'#5b4a2a',path:['#fff3da','#e2c995'],gold:'#e0a738',gate:['#fff3d6','#c79a4c','#ded3c0','#b9ac98'],tree:'#0c3d32',home:['#f6e7c8','#d9b77c'],night:0},
  night:{rock:['#8a9a9c','#6a7f86','#4f6871','#3b555c','#2d494a','#243f39','#1d352e','#182c26','#14241f'],snow:'#d9e2dc',shade:'#071416',far:['#3c5456','#31494b'],sky:['#1c3d3b','#34554d','#6c7558','#3f5852'],cloud:'#7f9a95',
    step:'#1c1a10',path:['#ead6a6','#9c8d66'],gold:'#dba336',gate:['#ecd9a8','#b58a3e','#7d8a83','#5d6a64'],tree:'#0a1814',home:['#2c463d','#223830'],night:1}
};
const ascPal=()=>AS[themeIsDark()?'night':'day'];
const ascPoly=p=>'M'+scLine(p)+'Z';
const ascCloud=(x,y,s,c,o)=>`<g transform="translate(${x} ${y}) scale(${s})" fill="${c}" opacity="${o}"><ellipse rx="62" ry="11"/><ellipse cx="-22" cy="-9" rx="26" ry="13"/><ellipse cx="12" cy="-14" rx="31" ry="17"/><ellipse cx="44" cy="-5" rx="20" ry="10"/></g>`;
const ascGate=(x,y,k,m,lit)=>`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${k})"><path fill-rule="evenodd" d="M-25 0V-58H25V0ZM-15 0H15V-26C15-38 6-43 0-49C-6-43-15-38-15-26Z" fill="${lit?m.gate[0]:m.gate[2]}"/><path d="M-28-58H28V-63H-28ZM-25 0H-20V-58H-25ZM20 0H25V-58H20Z" fill="${lit?m.gate[1]:m.gate[3]}"/>${lit?`<path d="M0-62L2.6-69 0-76-2.6-69Z" fill="${m.gate[1]}"/>`:''}</g>`;
/* A mountain top: silhouette, light and dark faces, snow */
function ascPeak(cx,ys,yb,slope,m,c,seed,snow){
  const L=[],R=[],n=7;
  for(let i=1;i<=n;i++){const t=i/n,y=ys+(yb-ys)*t,w=(yb-ys)*t*slope;L.push([cx-w*(1+(scRnd(seed+i)-.5)*.34),y-(i%2)*6]);R.push([cx+w*(1+(scRnd(seed+i+20)-.5)*.34),y-((i+1)%2)*6])}
  const mid=[];for(let i=1;i<=n;i++){const t=i/n;mid.push([cx+(i%2?1:-1)*(yb-ys)*slope*.17*(.4+t)+(yb-ys)*slope*.08*t,ys+(yb-ys)*(t-.03)])}
  let o=`<path d="${ascPoly([[cx,ys],...R,...L.slice().reverse()])}" fill="${c}"/><path d="${ascPoly([[cx,ys],...R,...mid.slice().reverse()])}" fill="${m.shade}" opacity="${m.night?.34:.17}"/>`;
  if(snow){const h=snow,a=h*slope;
    o+=`<path d="${ascPoly([[cx,ys],[cx+a*.9,ys+h*.92],[cx+a*.56,ys+h*.74],[cx+a*.3,ys+h*1.12],[cx+a*.05,ys+h*.8],[cx-a*.26,ys+h*1.2],[cx-a*.5,ys+h*.78],[cx-a*.94,ys+h]])}" fill="${m.snow}"/><path d="${ascPoly([[cx,ys],[cx+a*.9,ys+h*.92],[cx+a*.56,ys+h*.74],[cx+a*.3,ys+h*1.12],[cx+a*.12,ys+h*.5]])}" fill="${m.shade}" opacity="${m.night?.3:.13}"/>`}
  return o;
}
/* The path as stone steps. C = points, w(i) = width, upto = how far it is gold (index in C) */
function ascStairs(C,w,upto,m,id,every=1){
  const N=C.map((p,i)=>{const a=C[Math.max(0,i-1)],b=C[Math.min(C.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1;return [-dy/d,dx/d]});
  const rib=(a,b,k,dy)=>{const l=[],r=[];for(let i=a;i<=b;i++){const z=w(C[i][1])*k/2;l.push([C[i][0]+N[i][0]*z,C[i][1]+N[i][1]*z*.7+dy]);r.push([C[i][0]-N[i][0]*z,C[i][1]-N[i][1]*z*.7+dy])}return ascPoly(l.concat(r.reverse()))};
  let tread='',acc=0;
  for(let i=1;i<C.length;i++){acc+=Math.hypot(C[i][0]-C[i-1][0],C[i][1]-C[i-1][1]);const W=w(C[i][1]);if(acc>=(3.6+W*.2)*every){acc=0;const z=W/2;tread+=`M${(C[i][0]+N[i][0]*z).toFixed(1)} ${(C[i][1]+N[i][1]*z*.7).toFixed(1)}L${(C[i][0]-N[i][0]*z).toFixed(1)} ${(C[i][1]-N[i][1]*z*.7).toFixed(1)}`}}
  const e=C.length-1,g=Math.max(0,Math.min(e,Math.round(upto)));
  return `<path d="${rib(0,e,1.18,3)}" fill="${m.shade}" opacity=".34"/><path d="${rib(0,e,1,0)}" fill="url(#${id})"/>${g<e?`<path d="${rib(g,e,.64,0)}" fill="${m.gold}"/>`:''}<path d="${tread}" stroke="${m.step}" stroke-opacity=".3" stroke-width="1.1" fill="none"/>`;
}

/* ------------------------------ The climb itself -------------------------- */
function ascLand(s,A){
  const m=ascPal(),u='as'+(++SC_UID),ys=168,st=[],gates=[];
  // from the summit down: small steps far away, larger ones near you, and room for a gate every ten
  let y=ys+104;
  for(let i=29;i>=0;i--){
    const t=(29-i)/29,amp=34+48*Math.min(1,t*3.2);
    st[i]={x:200+(i%2?-amp:amp),y,r:14.5+7.5*t};
    if(i===20||i===10){gates.push({y:y+80,n:i});y+=188}else y+=76+18*t;
  }
  const H=Math.round(y+54),T=v=>Math.max(0,Math.min(1,(v-ys)/(H-ys))),col=v=>scRamp(m.rock,T(v));
  // the path, top to foot; idx[i] = where step i is on it
  const pts=[[200,ys+4],[208,ys+34]],idx=[];
  for(let i=29;i>=0;i--){idx[i]=pts.length;pts.push([st[i].x,st[i].y+st[i].r*.25]);const g=gates.find(z=>z.n===i);if(g)pts.push([200,g.y-18],[200,g.y+22])}
  pts.push([212,H-34],[196,H+24]);
  const k=12,C=scCurve(pts,k),w=v=>4+T(v)*30;
  const a=Math.floor(A.reach),fr=A.reach-a,from=i=>i<0?pts.length-2:idx[Math.min(29,i)],upto=A.reach>=30?0:(from(a)+(a+1<=29?(from(a+1)-from(a))*fr:0))*k;
  // ridges: bare rock first, then rounded hills with trees
  const edge=ys+520;let land='',defs='';
  const wide=v=>Math.min(260,(v-ys)*.42);
  land+=ascPeak(64,ys+196,ys+620,.34,m,m.far[0],3,0)+ascPeak(346,ys+250,ys+640,.36,m,m.far[1],9,0);
  defs+=`<linearGradient id="${u}k" gradientUnits="userSpaceOnUse" x2="0" y1="${ys}" y2="${edge+140}">${[0,.25,.5,.75,1].map(q=>`<stop offset="${q}" stop-color="${col(ys+(edge+140-ys)*q)}"/>`).join('')}</linearGradient>`;
  land+=ascPeak(200,ys,edge+140,.42,m,`url(#${u}k)`,5,86);
  const rows=Math.ceil((H-ys-430)/142);
  for(let i=0;i<rows;i++){
    const Y=ys+430+i*142,tt=T(Y),c=col(Y+30),c2=col(Y+190),rocky=tt<.46;let p=[];
    defs+=`<linearGradient id="${u}r${i}" gradientUnits="userSpaceOnUse" x2="0" y1="${Y-20}" y2="${Y+230}"><stop stop-color="${c}"/><stop offset="1" stop-color="${scMix(c2,m.cloud,m.night?.05:.1)}"/></linearGradient>`;
    if(rocky){
      let x=-30,up=i%2===0;const q=[];while(x<440){const mid=Math.abs(x-200)/200;q.push([x,Y+(up?-1:1)*(12+30*mid)*(.6+scRnd(i*13+x)*.7),up]);x+=34+scRnd(i*7+x+3)*30;up=!up}
      p=q;land+=`<path d="M${scLine(q)}V${Y+300}H-30Z" fill="url(#${u}r${i})"/>`;
      q.forEach((v,n)=>{const z=q[n+1];if(!v[2]||!z||v[1]>z[1])return;const d=z[1]-v[1];land+=`<path d="${ascPoly([v,z,[z[0]-4,z[1]+d*.9],[v[0]+8,v[1]+d*1.5],[v[0]+(z[0]-v[0])*.28,v[1]+d*.75]])}" fill="${m.shade}" opacity="${m.night?.24:.13}"/>`});
    }else{
      const f=i%2?1:-1;p=scCurve([[-30,Y-f*20],[90,Y+f*18],[205,Y-f*8],[310,Y-f*26],[430,Y+f*14]],8);
      land+=`<path d="M${scLine(p)}V${i===rows-1?H+420:Y+300}H-30Z" fill="url(#${u}r${i})"/>`;
      const at=x=>p.reduce((b,v)=>Math.abs(v[0]-x)<Math.abs(b[0]-x)?v:b)[1],tc=scMix(m.tree,c,.34*(1-tt)),left=i%2===0,z=.42+.85*(tt-.4);
      [[0,1],[17,.72],[-13,.6]].slice(0,tt>.62?3:2).forEach(([d,k2])=>{const x=(left?26:372)+(left?d:-d)*z;land+=scTree(x,at(x)+6+Math.abs(d)*.3,z*k2,tc)});
    }
  }
  // the village you set out from
  const home=(x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k})"><path d="M-17 0V-17H17V0Z" fill="${m.home[0]}"/><path d="M-20-17L0-29 20-17Z" fill="${m.home[1]}"/><path d="M-4 0V-10H4V0Z" fill="${m.gold}"/><path d="M8-12H13V-7H8Z" fill="${m.gold}"/></g>`;
  const v0=H-118;land+=home(46,v0,.8)+home(84,v0+16,.95)+home(28,v0+30,1.05)+scTree(112,v0+20,.72,m.tree)+scTree(8,v0+4,.8,m.tree);
  // clouds: around the peak, and where each gate stands
  const cl=m.cloud,o=m.night?.13:.66;
  land+=ascCloud(52,ys+330,.9,cl,o)+ascCloud(356,ys+392,1.05,cl,o*.9)+ascCloud(20,ys+470,1.2,cl,o*.8);
  gates.forEach((g,i)=>{land+=ascCloud(i?372:30,g.y-26,1.15,cl,o*(i?.38:.62))+ascCloud(i?26:380,g.y+22,1.3,cl,o*(i?.32:.55))});
  const stairs=ascStairs(C,w,upto,m,u+'p');
  const gs=gates.map(g=>ascGate(200,g.y+12,g.n===20?.92:1.12,m,A.run>=g.n)).join('');
  // the colour under any point, so that the words stay readable
  SC_AT=(x,Y)=>Y<edge&&Math.abs(x-200)>wide(Y)?scMix(m.sky[3],m.far[0],.3):col(Y+50);
  const night=m.night?Array.from({length:34},(_,i)=>`<circle cx="${(scRnd(i+3)*400).toFixed(0)}" cy="${(scRnd(i+41)*245-20).toFixed(0)}" r="${(.7+scRnd(i+70)*.8).toFixed(1)}" fill="#fff" opacity=".65"/>`).join(''):'';
  const svg=`<svg class="sc-svg" viewBox="0 0 400 ${H}" aria-hidden="true" focusable="false"><defs>${defs}<linearGradient id="${u}s" gradientUnits="userSpaceOnUse" x2="0" y2="${ys+560}">${m.sky.map((c,i)=>`<stop offset="${[0,.2,.5,1][i]}" stop-color="${c}"/>`).join('')}</linearGradient><linearGradient id="${u}p" gradientUnits="userSpaceOnUse" x2="0" y1="${ys}" y2="${H}"><stop stop-color="${m.path[0]}"/><stop offset="1" stop-color="${m.path[1]}"/></linearGradient><radialGradient id="${u}g"><stop stop-color="#fff3c9" stop-opacity="${m.night?.42:.95}"/><stop offset=".4" stop-color="#ffe3a3" stop-opacity="${m.night?.16:.45}"/><stop offset="1" stop-color="#ffe3a3" stop-opacity="0"/></radialGradient></defs><rect y="-1" width="400" height="${ys+700}" fill="url(#${u}s)"/>${night}<circle cx="200" cy="${ys-72}" r="170" fill="url(#${u}g)"/>${scStar(s,200,ys-78,66)}${land}${stairs}${ascGate(200,ys+6,.5,m,A.reach>=30)}${gs}</svg>`;
  return {svg,H,st,gates};
}

function rAscent(s,st){
  setHdr('');
  const mem=memCount(s),pct=Math.round(mem/TOTAL*100),A=ascState(s),mood=themeIsDark()?'night':'rise',L=ascLand(s,A);
  const stops=A.ord.map((j,i)=>({j,i})).reverse().map(({j,i})=>{
    const now=i===A.at,pc=A.pct(i),w=A.c[i].w,done=A.f[i]>=1;
    return scStop(L.st[i],L.H,{mood,state:done?'done':(now?'now':''),mark:String(j),title:t('juz_n',{n:j})+(now||(pc>0&&pc<100)?' · '+pc+'%':''),sub:juzSurahRange(j),extra:w&&innerWidth/(Number(s.uiScale)||1)>=330?`<em class="asc-weak">${esc(t('st_weak'))} ${w}</em>`:'',ring:now?pc:-1,
      fn:`ascOpen(${j})`,aria:`${t('juz_n',{n:j})} · ${t('st_step',{n:i+1})} · ${now?t('st_current',{p:pc}):pc+'%'}${w?' · '+t('st_weak')+' '+w:''}`})}).join('')
    +L.gates.map(g=>`<span class="asc-gate${A.run>=g.n?' on':''}" style="top:${((g.y+27)/L.H*100).toFixed(2)}%">${A.run>=g.n?gi('check'):''}${esc(ascOf(g.n))}</span>`).join('');
  const quote=LANG==='ar'?'«اقرأ وارتقِ ورتّل كما كنت ترتّل في الدنيا، فإنّ منزلتك عند آخر آية تقرؤها»':esc(t('st_summit_quote'));
  const qi=quote.lastIndexOf(' — '),q=qi>0?`${quote.slice(0,qi)}<small>${quote.slice(qi+3)}</small>`:quote;
  // the card that stays with you: where you are, and the page to go on from
  let card='';
  if(A.at>=0){
    const j=A.ord[A.at],c=A.c[A.at],left=c.n-c.g-c.w,page=nextSeqPage(s);
    card=`<div class="asc-here"><button type="button" class="asc-me" onclick="ascShow(true)"><b>${esc(t('juz_n',{n:j}))}</b><span>${esc(t('st_step',{n:A.at+1}))} · <bdi dir="ltr">${c.g+c.w} / ${c.n}</bdi></span><i class="asc-bar" aria-hidden="true"><i style="width:${Math.round((c.g+c.w)/c.n*100)}%"></i></i></button>
      <button type="button" class="asc-go" onclick="openReader(${juzOf(page)===j||left<=0?page:JUZ_START[j]})">${esc(t('td_mushaf'))} ${gi('arrow')}</button></div>`;
  }
  $('app').innerHTML=scene(mood,`<div class="sub-hdr"><button class="back-btn" aria-label="${esc(t('btn_back'))}" onclick="setTab('journey')">←</button><div><h1 class="brand">${esc(ascTitle())}</h1><div class="tagline">${esc(ascCount(A.done,pct))}</div></div></div>
      <p class="asc-q">${q}</p>`,L.svg+`<div class="sc-stops">${stops}</div>`,'sc-main sc-asc')
    +`<section class="hero now"><div class="hero-title">${esc(t('st_memorized',{n:mem}))}</div><div class="hero-sub">${st.eta&&mem<TOTAL?esc(t('st_eta',{date:fmt(st.eta)})):esc(t(mem>=TOTAL?'st_say_all':'st_all'))}</div></section>`+card;
}
/* Opening the climb carries you up from the valley to the step you are on */
function ascShow(quick){
  const e=document.querySelector('.sc-asc .sc-dot.now');if(!e)return;            // all done: stay at the summit
  const r=e.getBoundingClientRect(),to=Math.max(0,scrollY+r.top+r.height/2-innerHeight*.42),max=document.documentElement.scrollHeight-innerHeight;
  if(matchMedia('(prefers-reduced-motion:reduce)').matches){scrollTo(0,to);return}
  const a=quick?scrollY:Math.min(max,to+1500),ms=quick?600:1500,t0=performance.now();let stop=false;
  const end=()=>{stop=true;['touchstart','wheel','keydown'].forEach(n=>removeEventListener(n,end))};
  ['touchstart','wheel','keydown'].forEach(n=>addEventListener(n,end,{passive:true}));
  scrollTo(0,a);
  const go=now=>{if(stop||TAB!=='ascent')return end();const p=Math.min(1,(now-t0)/ms),q=p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2;scrollTo(0,a+(to-a)*q);p<1?requestAnimationFrame(go):end()};
  requestAnimationFrame(go);
}
function ascOpen(j){SELECTED_JUZ=j;setTab('journey');setTimeout(()=>{const el=$('juzInspector');if(el)el.scrollIntoView({block:'start',behavior:'smooth'})},60)}

/* --------------------------- The whole mountain, small --------------------- */
function peakPic(s,{H=330,end='',at=null}={}){
  const m=ascPal(),A=ascState(s),u='pk'+(++SC_UID),ys=96,yb=H-30,cur=at!==null?at:A.at;
  const P=[[200,ys+6]];for(let i=0;i<7;i++){const q=(i+1)/7.6,y=ys+(yb-ys)*Math.pow(q,1.05),a=10+q*72;P.push([200+(i%2?-a:a),y])}P.push([186,H-6]);
  const C=scCurve(P,16),len=[0];for(let i=1;i<C.length;i++)len.push(len[i-1]+Math.hypot(C[i][0]-C[i-1][0],C[i][1]-C[i-1][1]));
  const tot=len[len.length-1],ix=d=>{const i=len.findIndex(v=>v>=d);return i<0?C.length-1:i},pos=i=>ix(tot*(1-(i+3.2)/33.2));   // step i, counted from the foot
  const w=y=>1.8+(y-ys)/(H-ys)*9,reach=A.reach>=30?0:(A.reach<0&&!A.f[0]?C.length-1:pos(A.reach));
  const hill=(y,f,c)=>`<path d="M${scLine(scCurve([[-30,y-f*14],[90,y+f*12],[205,y-f*6],[310,y-f*16],[430,y+f*10]],8))}V${H+1}H-30Z" fill="${c}"/>`;
  let dots='';for(let i=0;i<30;i++){const c=C[pos(i)],d=A.f[i]>=1;dots+=`<circle cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" r="${(1.7+w(c[1])*.24).toFixed(1)}" fill="${d?m.gold:m.snow}" stroke="${m.step}" stroke-opacity=".4" stroke-width=".7"/>`}
  const me=cur>=0?C[pos(Math.min(29,cur))]:null,stars=m.night?Array.from({length:16},(_,i)=>`<circle cx="${(scRnd(i+3)*400).toFixed(0)}" cy="${(scRnd(i+41)*130).toFixed(0)}" r="1" fill="#fff" opacity=".6"/>`).join(''):'';
  return {H,me,A,cur,svg:`<svg class="sc-svg" viewBox="0 0 400 ${H}" aria-hidden="true" focusable="false"><defs><linearGradient id="${u}s" x2="0" y2="1">${m.sky.map((c,i)=>`<stop offset="${[0,.3,.6,1][i]}" stop-color="${c}"/>`).join('')}</linearGradient><linearGradient id="${u}k" gradientUnits="userSpaceOnUse" x2="0" y1="${ys}" y2="${H}">${[0,1,2,3,4,5].map(i=>`<stop offset="${i/5}" stop-color="${m.rock[i]}"/>`).join('')}</linearGradient><linearGradient id="${u}p" x2="0" y2="1"><stop stop-color="${m.path[0]}"/><stop offset="1" stop-color="${m.path[1]}"/></linearGradient><radialGradient id="${u}g"><stop stop-color="#fff3c9" stop-opacity="${m.night?.4:.95}"/><stop offset="1" stop-color="#ffe3a3" stop-opacity="0"/></radialGradient></defs><rect y="-1" width="400" height="${H+1}" fill="url(#${u}s)"/>${stars}<circle cx="200" cy="${ys-42}" r="120" fill="url(#${u}g)"/>${scStar(s,200,ys-42,36)}${ascPeak(76,ys+78,H,.62,m,m.far[0],3,0)}${ascPeak(336,ys+96,H,.66,m,m.far[1],9,0)}${ascPeak(200,ys,H,.66,m,`url(#${u}k)`,5,44)}${ascCloud(60,ys+96,.7,m.cloud,m.night?.14:.7)}${ascCloud(352,ys+72,.62,m.cloud,m.night?.12:.62)}${hill(H-74,1,m.rock[5])}${hill(H-46,-1,m.rock[6])}${scTree(34,H-40,.6,m.tree)}${scTree(48,H-36,.46,m.tree)}${scTree(366,H-44,.64,m.tree)}${ascStairs(C,w,reach,m,u+'p',1.15)}${ascGate(200,ys+8,.34,m,A.reach>=30)}${dots}${end?`<path d="M-2 ${H-12}C90 ${H-30} 180 ${H-4} 260 ${H-10}S370 ${H-26} 402 ${H-14}V${H+2}H-2Z" style="fill:${end}"/>`:''}</svg>`};
}
/* The marker on the small mountain: you are here */
const peakMe=(P,label)=>P.me?`<span class="pk-me" style="inset-inline-start:${(P.me[0]/4).toFixed(2)}%;top:${(P.me[1]/P.H*100).toFixed(2)}%"><i>${P.A.ord[Math.min(29,P.cur)]}</i>${label?`<b class="${P.me[0]>200?'l':''}">${esc(label)}</b>`:''}</span>`:'';
function ascentCard(s,juzDone,pct){
  const mood=themeIsDark()?'night':'rise',P=peakPic(s),A=P.A;
  return `<button type="button" class="card asc-card">${scene(mood,`<span class="asc-t">${esc(ascTitle())}</span><span class="asc-s">${esc(ascCount(juzDone,pct))}</span>`,P.svg+`<span class="sc-stops">${peakMe(P,A.at>=0?`${t('juz_n',{n:A.ord[A.at]})} · ${A.pct(A.at)}%`:'')}</span>`).replace(/<(\/?)(section|div)/g,'<$1span')}</button>`.replace('class="card asc-card"',`class="card asc-card" onclick="setTab('ascent')"`);
}
/* A juz is complete: you stand one step higher */
function ascentWin(j){
  const s=loadState(),i=ascOrder(s).indexOf(j),P=peakPic(s,{H:330,end:'var(--card)',at:i});
  return scene(themeIsDark()?'night':'rise',`<span class="asc-step">${esc(t('st_step',{n:i+1}))}</span>`,P.svg+`<span class="sc-stops">${peakMe(P,'')}</span>`,'asc-win');
}
