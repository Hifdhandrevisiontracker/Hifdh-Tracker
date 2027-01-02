/* ==========================================================================
   My Companion — the landscape (see DESIGN.md, "The Journey")
   One small drawing engine for every scene in the app: sky, hills, a path,
   the gate and the stops on the way. Everything is drawn from real progress.
   scLand()  → the picture (SVG), always decorative for screen readers
   scStop()  → one stop on the path (HTML, so text scales and can be tapped)
   scHead()  → the thin strip of hills behind a screen's title
   ========================================================================== */
const SC={
  // before the first task: the last dark before dawn
  dawn:{sky:['#14223f','#33446f','#8d7593','#e9a98c','#f8d3a0'],mist:'#d9a79a',h:['#8f86a4','#6a7299','#4c6189','#344d75','#203a5f','#152b4b'],path:['#f6dcb2','#a9a0a6'],tx:'#fdf6e6',mu:'#d9dfec',gate:['#22365c','#16274a','#ffe7b8'],tree:'#10223f',glow:'#ffdca6',stars:1},
  // some done: sunrise
  rise:{sky:['#7ba5c4','#adc4cc','#ead8b6','#fbd394','#fde3b0'],mist:'#f3d9a8',h:['#c3b99a','#9db393','#6f9f87','#468773','#266f5d','#15584a'],path:['#fff0cf','#dcc592'],tx:'#0d2b29',mu:'#1d3d3e',gate:['#f4e4c2','#c9a672','#fffbea'],tree:'#0e4539',glow:'#fff2c6',sun:1},
  // all done: full daylight
  day:{sky:['#9accdf','#bcdde2','#deece1','#fbf3d9','#fff6dc'],mist:'#eef2d8',h:['#c9dcbf','#a5cbab','#78b296','#4b977d','#2c7d66','#186452'],path:['#fff6df','#ead7a8'],tx:'#0f3d30',mu:'#29503f',gate:['#f3dfb4','#c39a55','#fffbea'],tree:'#125042',glow:'#fffbe6'},
  // the night theme keeps the night, whatever the progress
  night:{sky:['#0b1a1b','#10282a','#1c3d3b','#3f5a4e','#8b8460'],mist:'#56705c',h:['#3d5d51','#2f5247','#26473d','#1e3c33','#19332b','#152b24'],path:['#e9cf97','#8d8260'],tx:'#f6f1e7',mu:'#c2cfc7',gate:['#1a342d','#10231e','#ffe2a3'],tree:'#0c1d18',glow:'#e8c984',stars:1}
};
const scMood=f=>themeIsDark()?'night':(f>=1?'day':(f>0?'rise':'dawn'));
const scDayMood=()=>themeIsDark()?'night':'day';
let SC_UID=0,SC_AT=()=>'#4c8a72';
const scHex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const scMix=(a,b,t)=>{const x=scHex(a),y=scHex(b);return '#'+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const scRamp=(list,t)=>{const p=Math.max(0,Math.min(1,t))*(list.length-1),i=Math.min(list.length-2,Math.floor(p));return scMix(list[i],list[i+1],p-i)};
const scLum=h=>{const [r,g,b]=scHex(h).map(v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)});return .2126*r+.7152*g+.0722*b};
/* Light or dark ink: whichever stays readable on every colour the label covers */
const scInk=bgs=>{const l=bgs.map(scLum),w=Math.min(...l.map(v=>1.05/(v+.05))),d=Math.min(...l.map(v=>(v+.05)/.056));return w*1.3>d?'#ffffff':'#04160f'};
const scRnd=n=>{const x=Math.sin(n*127.1+11.7)*43758.5453;return x-Math.floor(x)};
/* A smooth line through points, `k` samples for each part */
function scCurve(P,k=14){
  const o=[];
  for(let i=0;i<P.length-1;i++){
    const a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(P.length-1,i+2)];
    for(let n=0;n<k;n++){const t=n/k,q=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t);o.push([q(0),q(1)])}
  }
  o.push(P[P.length-1]);return o;
}
const scLine=p=>p.map(v=>v[0].toFixed(1)+' '+v[1].toFixed(1)).join('L');
const scTree=(x,y,s,c)=>`<path transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(2)})" d="M0-46C7-30 8-12 5-2Q0 2-5-2C-8-12-7-30 0-46ZM-1-3H1V5H-1Z" fill="${c}"/>`;

/* The picture. y0 = the horizon, H = its height (the width is always 400).
   pts = the path from the gate down to the viewer; from = the part already walked starts at this point. */
function scLand({mood,y0=100,H=420,pts=null,from=-1,gap=86,wide=44,end='var(--bg)',top='gate',star='',seed=3,trees=true,rows=0}){
  const m=SC[mood],u='sc'+(++SC_UID),base=y0+20;
  const n=rows||Math.max(4,Math.round((H-y0)/gap)+2),L=[];
  for(let i=0;i<n;i++){
    const t=i/(n-1),y=i===0?y0-14:base+(H-26-base)*Math.pow((i-1)/Math.max(1,n-2),1.12);
    const a=10+22*Math.min(1,t*1.4),f=i%2?1:-1;
    const r=k=>(scRnd(seed*31+i*7+k)-.5)*a*.7;
    const p=[[-30,y-f*a*.5+r(1)],[85,y+f*a*.7+r(2)],[205,i===1?base:y-f*a*.25+r(3)*.5],[315,y-f*a*.8+r(4)],[430,y+f*a*.4+r(5)]];
    L.push({y,t,c:i===n-1?end:scRamp(m.h,n>2?i/(n-2):0),p:scCurve(p,8)});
  }
  let defs='',hills='';
  L.forEach((l,i)=>{
    if(i<n-1)defs+=`<linearGradient id="${u}h${i}" gradientUnits="userSpaceOnUse" x2="0" y1="${(l.y-20).toFixed(0)}" y2="${(l.y+gap*1.5).toFixed(0)}"><stop stop-color="${l.c}"/><stop offset="1" stop-color="${scMix(l.c,m.mist,.42*Math.pow(1-l.t,1.6))}"/></linearGradient>`;
    hills+=`<path d="M${scLine(l.p)}V${i<n-1?H-1:H+1}H-30Z" ${i<n-1?`fill="url(#${u}h${i})"`:`style="fill:${end}"`}/>`;
    if(i===1&&top==='gate')hills+=`<g transform="translate(200 ${base+2})"><path d="M17-1V-52H23V-1Z" fill="${m.gate[1]}"/><path fill-rule="evenodd" d="M-19 0V-54H19V0ZM-10.5 0H10.5V-25C10.5-35 4-39 0-44C-4-39-10.5-35-10.5-25Z" fill="${m.gate[0]}"/><path d="M-10.5 0H10.5V-25C10.5-35 4-39 0-44C-4-39-10.5-35-10.5-25Z" fill="${m.gate[2]}"/><path d="M-21-54H25V-57H-21Z" fill="${m.gate[1]}"/></g>`;
    // a few cypresses, near the edges so they never stand in the text
    if(trees&&i>0&&i<n-1){
      const s=.26+1.0*Math.pow(l.t,1.25),c=scMix(m.tree,l.c,.72*(1-l.t)),left=(i+seed)%2===0,x=left?22+scRnd(i+seed)*18:368+scRnd(i+seed)*14;
      const at=x0=>{const q=l.p.reduce((b,v)=>Math.abs(v[0]-x0)<Math.abs(b[0]-x0)?v:b);return q[1]+5*s};
      hills+=scTree(x,at(x),s,c)+scTree(x+(left?17:-17)*s-2,at(x+17)+3*s,s*.74,c);
    }
  });
  // the colour under any point of the land, so that labels get readable ink
  SC_AT=(x,y)=>{let c=m.h[0];L.forEach((l,i)=>{const q=l.p.reduce((b,v)=>Math.abs(v[0]-x)<Math.abs(b[0]-x)?v:b);if(i<n-1&&y>=q[1])c=scMix(l.c,scMix(l.c,m.mist,.42*Math.pow(1-l.t,1.6)),Math.max(0,Math.min(1,(y-l.y+20)/(gap*1.5+20))))});return c};
  let path='';
  if(pts){
    const k=14,C=scCurve(pts,k),w=y=>3+Math.pow(Math.max(0,y-base)/(H-base),1.1)*wide;
    const rib=(a,b,sc,dy)=>{const l=[],r=[];for(let i=a;i<b;i++){const p=C[Math.max(0,i-1)],q=C[Math.min(C.length-1,i+1)],dx=q[0]-p[0],dd=q[1]-p[1],d=Math.hypot(dx,dd)||1,z=w(C[i][1])*sc/2,X=-dd/d*z,Y=dx/d*z*.62;l.push([C[i][0]+X,C[i][1]+Y+dy]);r.push([C[i][0]-X,C[i][1]-Y+dy])}return 'M'+scLine(l.concat(r.reverse()))+'Z'};
    defs+=`<linearGradient id="${u}p" gradientUnits="userSpaceOnUse" x2="0" y1="${base}" y2="${H}"><stop stop-color="${m.path[0]}"/><stop offset="1" stop-color="${m.path[1]}"/></linearGradient>`;
    path=`<path d="${rib(0,C.length,1.12,2.5)}" fill="${m.tree}" opacity=".22"/><path d="${rib(0,C.length,1,0)}" fill="url(#${u}p)"/>`;
    if(from>=0)path+=`<path class="sc-walk" d="${rib(Math.min(C.length-2,Math.round(from*k)),C.length,.42,0)}" fill="#dba336"/>`;
  }
  let sky='';
  if(m.stars)for(let i=0;i<22;i++){const x=scRnd(i+1)*396,y=-170+scRnd(i+50)*(y0+145);if(y<-8&&x<318)continue;sky+=`<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(.7+scRnd(i+90)*.8).toFixed(1)}" fill="#fff" opacity=".7"/>`}
  sky+=`<circle cx="200" cy="${y0-24}" r="${Math.min(150,H-y0+20)}" fill="url(#${u}g)"${H<100?' opacity=".45"':''}/>`;
  if(m.sun&&top==='gate')sky+=`<circle class="sc-sun" cx="200" cy="${y0-46}" r="34" fill="#fffae6"/>`;
  return `<svg class="sc-svg" viewBox="0 0 400 ${H}" aria-hidden="true" focusable="false"><defs><linearGradient id="${u}s" gradientUnits="userSpaceOnUse" x2="0" y2="${y0+20}"><stop stop-color="${m.sky[2]}"/><stop offset=".6" stop-color="${m.sky[3]}"/><stop offset="1" stop-color="${m.sky[4]}"/></linearGradient><radialGradient id="${u}g"><stop stop-color="${m.glow}" stop-opacity=".9"/><stop offset=".35" stop-color="${m.glow}" stop-opacity=".42"/><stop offset="1" stop-color="${m.glow}" stop-opacity="0"/></radialGradient>${defs}</defs><rect y="-1" width="400" height="${y0+60}" fill="url(#${u}s)"/>${sky}${star}${hills}${path}</svg>`;
}
/* The Khatam star as the sun: 30 rays, one per juz, gold as each is memorised */
function scStar(s,x,y,R){
  let o=`<circle cx="${x}" cy="${y}" r="${R*.43}" fill="#fffdf2"/>`;
  for(let j=1;j<=30;j++){
    const c=pstCount(s,JUZ_START[j],juzEnd(j)),full=(c.g+c.w)>=c.n,a=-Math.PI/2+(j-.5)*Math.PI/15,p=(r,d)=>`${(x+r*Math.cos(a+d)).toFixed(1)} ${(y+r*Math.sin(a+d)).toFixed(1)}`;
    o+=`<path d="M${p(R*.52,0)}L${p(R*.76,-.085)}L${p(R,0)}L${p(R*.76,.085)}Z" fill="${full?'#d99e2b':'#fffdf2'}" fill-opacity="${full?1:.55}" stroke="#d9b469" stroke-width=".7"/>`;
  }
  return o;
}
/* Where the stops stand: the first one nearest to you, then left and right up to the gate */
function scRoute(n,{y0=100,first=94,shrink=.88,min=70,tail=112}={}){
  const g=[];for(let i=0;i<n-1;i++)g.push(Math.max(min,first*Math.pow(shrink,i)));
  let y=y0+72+g.reduce((a,b)=>a+b,0);const H=Math.round((n?y:y0+70)+tail),st=[];
  for(let i=0;i<n;i++){const t=(y-y0)/(H-y0),amp=n>1&&n<9&&i===n-1?34:56+26*t;st.push({x:200+(i%2?-amp:amp),y,r:14+8*Math.min(1,t*1.15)});y-=g[i]||0}
  const lastLeft=n%2===0;
  const pts=[[200,y0+22],...(n?[[lastLeft?212:188,y0+38]]:[[232,y0+44]]),...st.slice().reverse().map(p=>[p.x,p.y+p.r*.3]),...(n?[[258,H-60],[196,H-10],[150,H+30]]:[[150,H-46],[90,H+20]])];
  return {H,st,pts,at:i=>pts.length-4-i};   // at(i) = the point of stop i, for "from"
}
/* One stop. state: 'done' | 'now' | '' */
function scStop(p,H,{mood,state='',mark='',title='',sub='',fn='',aria='',tag='button',right=null,out=false,extra='',ring=-1}){
  const toRight=(right===null?p.x<200:right)!==out,d=toRight?1:-1,bgs=[40,90,130].flatMap(x=>[-14,8].map(y=>SC_AT(p.x+d*x,p.y+y))),ink=scInk(bgs),bg=bgs.reduce((a,b)=>(scLum(a)<scLum(b))===(ink==='#ffffff')?a:b);
  const x=p.x/4,w=p.r/4;
  const lab=`<span class="sc-lab${out?' out':''}" style="--hb:${bg};${toRight?`inset-inline-start:calc(${(x+w).toFixed(2)}% + 12px)`:`inset-inline-end:calc(${(100-x+w).toFixed(2)}% + 12px);text-align:end`};top:${(p.y/H*100).toFixed(2)}%;color:${ink}"><b>${esc(title)}</b>${sub?`<span>${esc(sub)}</span>`:''}${extra}</span>`;
  const dot=`<${tag} ${tag==='button'?`type="button" onclick="${fn}" aria-label="${esc(aria||title)}"`:'aria-hidden="true"'} class="sc-dot ${state}${ring>=0?' ring':''}" style="${ring>=0?`--rp:${ring};`:''}inset-inline-start:${x.toFixed(2)}%;top:${(p.y/H*100).toFixed(2)}%;width:${(p.r/2).toFixed(2)}%"><i>${state==='done'&&!mark?gi('check'):mark}</i></${tag}>`;
  return lab+dot;
}
const scVars=mood=>{const m=SC[mood];return `--sc0:${m.sky[0]};--sc1:${m.sky[1]};--sc2:${m.sky[2]};--sc-tx:${m.tx};--sc-mu:${m.mu}`};
/* A whole scene: words in the sky, then the land */
const scene=(mood,topHtml,landHtml,cls='')=>`<section class="sc ${cls} sc-${mood}" style="${scVars(mood)}"><div class="sc-top">${topHtml}</div><div class="sc-land">${landHtml}</div></section>`;
/* The strip of hills behind a screen's title */
const scHead=html=>{const mood=themeIsDark()?'night':'day';return `<div class="sc sc-head sc-${mood}" style="${scVars(mood)}"><div class="sc-top">${html}</div><div class="sc-land">${scLand({mood,y0:26,H:86,rows:4,gap:30,top:'',trees:false,seed:5})}</div></div>`};

/* ------------------------- Small pictures for Tools ------------------------ */
function scTool(k){
  const dk=themeIsDark(),u='tl'+(++SC_UID);
  const P={
    quiz:dk?['#16324a','#3b5a6a','#1e4654','#14303b']:['#a9c9dc','#f3e6c8','#6f9fa6','#2f6d74'],
    coach:dk?['#14213a','#47456a','#2a345a','#1a2442']:['#33446f','#e5a78e','#566394','#2d3f6b'],
    community:dk?['#3a2c1c','#6e5430','#4a3c26','#2e2618']:['#f2b982','#fce3b6','#c98b57','#8f5a34'],
    tasbih:dk?['#123229','#2c5a48','#1b4436','#12302a']:['#bfe0d0','#f4f0d6','#6fae93','#2c7d66'],
    recite:dk?['#35203a','#694560','#492d4e','#2d1d33']:['#c9a5bd','#fbe3cf','#9a6a8c','#6a4265'],
    library:dk?['#1a2f2a','#38523f','#213b33','#162a24']:['#dfe6cf','#f8f0d8','#a9b98f','#5f7a58']
  }[k];
  const hill=(y,c,f)=>`<path d="M0 ${y}C45 ${y-16*f} 80 ${y+12*f} 120 ${y-4*f}S165 ${y-14*f} 180 ${y-2*f}V112H0Z" fill="${c}"/>`;
  const gold='#e2ab3f',pale='#fff6df';
  const gate=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-14 0V-40H14V0Z" fill="${pale}"/><path d="M-8 0V-18C-8-26-3-29 0-33C3-29 8-26 8-18V0Z" fill="${gold}"/><path d="M-16-40H16V-43H-16Z" fill="${gold}"/></g>`;
  const art={
    // a path that splits: which way is right?
    quiz:hill(66,P[2],1)+gate(52,62,.72)+gate(132,62,.72)+hill(92,P[3],-.7)+`<path d="M82 112C84 96 76 84 53 64L56 63C80 78 90 84 91 90C94 84 104 78 129 63L132 64C108 84 100 96 102 112Z" fill="${pale}"/>`,
    // a lantern that shows the weak spots
    coach:hill(82,P[2],1)+hill(98,P[3],-.8)+`<circle cx="90" cy="50" r="42" fill="#ffdf9e" opacity=".22"/><circle cx="90" cy="50" r="27" fill="#ffdf9e" opacity=".3"/><path d="M90 0V20" stroke="${pale}" stroke-width="1.6"/><path d="M82 27Q90 15 98 27Z" fill="${gold}"/><path d="M79 28H101L97 68H83Z" fill="#ffedc2"/><path d="M79 28H101L97 68H83ZM90 28V68M81 48H99" fill="none" stroke="${gold}" stroke-width="2"/><path d="M81 68H99V73H81Z" fill="${gold}"/>`,
    // homes with their lamps lit
    community:hill(74,P[2],1)+[[48,80,.95],[90,72,1.25],[133,80,.95]].map(([x,y,s])=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-16 0V-20Q-16-34 0-38Q16-34 16-20V0Z" fill="${pale}"/><path d="M-5 0V-11C-5-16-2-18 0-20C2-18 5-16 5-11V0Z" fill="${gold}"/><path d="M0-38V-43" stroke="${gold}" stroke-width="1.8" stroke-linecap="round"/></g>`).join('')+hill(94,P[3],-.6),
    // a string of beads
    tasbih:hill(84,P[2],1)+hill(99,P[3],-.7)+(()=>{let o='';for(let i=0;i<19;i++){const a=-Math.PI*.5+(i+.5)*2*Math.PI/19;o+=`<circle cx="${(90+33*Math.cos(a)).toFixed(1)}" cy="${(42-27*Math.sin(a)).toFixed(1)}" r="4.5" fill="${i<7?gold:pale}" stroke="${P[3]}" stroke-opacity=".28" stroke-width=".8"/>`}return o+`<path d="M90 70V80" stroke="${gold}" stroke-width="2.4"/><path d="M85 80H95L98 97H82Z" fill="${gold}"/>`})(),
    // a voice, drawn as a skyline
    recite:hill(86,P[2],1)+[14,26,40,24,54,70,46,62,34,48,26,16].map((h,i)=>`<rect x="${27+i*10.8}" y="${(50-h*.5).toFixed(1)}" width="5.4" height="${h}" rx="2.7" fill="${i<6?gold:pale}"/>`).join('')+hill(100,P[3],-.6),
    library:hill(70,P[2],1)+[[30,48,13,0],[45,55,17,1],[64,44,11,0],[77,58,19,2],[98,50,14,1],[114,54,12,0]].map(([x,h,w,c])=>`<g transform="translate(${x} ${92-h})"><rect width="${w}" height="${h}" rx="1.6" fill="${['#0f5c49','#c9962e','#1f4a63'][c]}"/><path d="M0 7H${w}M0 10H${w}M0 ${h-8}H${w}" stroke="#fff1cf" stroke-opacity=".8" stroke-width="1"/></g>`).join('')+`<g transform="translate(131 92) rotate(-17)"><rect y="-51" width="13" height="51" rx="1.6" fill="#7a3140"/><path d="M0-43H13M0-40H13M0-9H13" stroke="#fff1cf" stroke-opacity=".8"/></g><path d="M0 92H180V112H0Z" fill="${P[3]}"/>`
  }[k];
  return `<svg viewBox="0 0 180 112" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="${u}" x2="0" y2="1"><stop stop-color="${P[0]}"/><stop offset=".75" stop-color="${P[1]}"/></linearGradient></defs><rect width="180" height="112" fill="url(#${u})"/>${art}</svg>`;
}
