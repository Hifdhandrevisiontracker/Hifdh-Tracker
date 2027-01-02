/* ==========================================================================
   My Companion — the printed look of the Mushaf page: blue border, juz and surah tabs, page number, surah bands,
   ayah markers and the two opening pages. Everything is drawn here as SVG (our own drawing, no picture files), once for
   each screen size, and shared by all pages.
   ========================================================================== */

/* Names as printed in the tabs and the surah bands */
const FR_SURA=('|الفَاتِحَةِ|البَقَرَةِ|آلِ عِمْرَانَ|النِّسَاءِ|المَائِدَةِ|الأَنْعَامِ|الأَعْرَافِ|الأَنْفَالِ|التَّوْبَةِ|يُونُسَ|هُودٍ|يُوسُفَ|الرَّعْدِ|إِبْرَاهِيمَ|الحِجْرِ|النَّحْلِ|الإِسْرَاءِ|الكَهْفِ|مَرْيَمَ|طه|الأَنْبِيَاءِ|الحَجِّ|المُؤْمِنُونَ|النُّورِ|الفُرْقَانِ|الشُّعَرَاءِ|النَّمْلِ|القَصَصِ|العَنْكَبُوتِ|الرُّومِ|لُقْمَانَ|السَّجْدَةِ|الأَحْزَابِ|سَبَأٍ|فَاطِرٍ|يس|الصَّافَّاتِ|ص|الزُّمَرِ|غَافِرٍ|فُصِّلَتْ|الشُّورَى|الزُّخْرُفِ|الدُّخَانِ|الجَاثِيَةِ|الأَحْقَافِ|مُحَمَّدٍ|الفَتْحِ|الحُجُرَاتِ|ق|الذَّارِيَاتِ|الطُّورِ|النَّجْمِ|القَمَرِ|الرَّحْمَنِ|الوَاقِعَةِ|الحَدِيدِ|المُجَادِلَةِ|الحَشْرِ|المُمْتَحَنَةِ|الصَّفِّ|الجُمُعَةِ|المُنَافِقُونَ|التَّغَابُنِ|الطَّلَاقِ|التَّحْرِيمِ|المُلْكِ|القَلَمِ|الحَاقَّةِ|المَعَارِجِ|نُوحٍ|الجِنِّ|المُزَّمِّلِ|المُدَّثِّرِ|القِيَامَةِ|الإِنْسَانِ|المُرْسَلَاتِ|النَّبَأِ|النَّازِعَاتِ|عَبَسَ|التَّكْوِيرِ|الانْفِطَارِ|المُطَفِّفِينَ|الانْشِقَاقِ|البُرُوجِ|الطَّارِقِ|الأَعْلَى|الغَاشِيَةِ|الفَجْرِ|البَلَدِ|الشَّمْسِ|اللَّيْلِ|الضُّحَى|الشَّرْحِ|التِّينِ|العَلَقِ|القَدْرِ|البَيِّنَةِ|الزَّلْزَلَةِ|العَادِيَاتِ|القَارِعَةِ|التَّكَاثُرِ|العَصْرِ|الهُمَزَةِ|الفِيلِ|قُرَيْشٍ|المَاعُونِ|الكَوْثَرِ|الكَافِرُونَ|النَّصْرِ|المَسَدِ|الإِخْلَاصِ|الفَلَقِ|النَّاسِ').split('|');
const FR_ORD=(()=>{
  const u=['','الحَادِي','الثَّانِي','الثَّالِثُ','الرَّابِعُ','الخَامِسُ','السَّادِسُ','السَّابِعُ','الثَّامِنُ','التَّاسِعُ'];
  const teen=x=>x.replace(/ُ$/,'َ')+' عَشَرَ';
  return ['','الأَوَّلُ',...u.slice(2),'العَاشِرُ',...u.slice(1).map(teen),'العِشْرُونَ',...u.slice(1).map(x=>x+' وَالعِشْرُونَ'),'الثَّلَاثُونَ'];
})();
const frSura=s=>'سُورَةُ '+FR_SURA[s];
const frNum=n=>`<b class="fr-n">${arNum(n)}</b>`;
const frJuz=j=>'الجُزْءُ '+FR_ORD[j];

/* ------------------------------ Colours ----------------------------------- */
const FR_PAL={
  day:{b:'#06a5e0',b2:'#1a7fd0',p:'#e6f6fd',l:'#a9e0f7',k:'#1d1b1c',w:'#fdf8f4',f:'#e9dcd6',pk:'#f6b9dc',pk2:'#ec62b4',o:'#ffffff'},
  night:{b:'#0f5573',b2:'#123f63',p:'#0d1b22',l:'#1b4257',k:'#050b0e',w:'#a9c3cc',f:'#8ea9b3',pk:'#a8718f',pk2:'#b14c84',o:'#22404c'}
};
const frNight=()=>document.documentElement.dataset.theme==='dark';      // while reading, this is the light of the reading screen (applyTheme)

/* ------------------------------ Drawing helpers --------------------------- */
const frN=x=>Math.round(x*100)/100;
/* white vine with a dark outline */
const frVine=(d,c,a=.95,b=1.75)=>`<path d="${d}" fill="none" stroke="${c.k}" stroke-width="${b}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${c.w}" stroke-width="${a}" stroke-linecap="round"/>`;
const frSym=(id,body)=>`<g id="${id}">${body}</g>`;
const frUse=(id,tr)=>`<use href="#${id}" transform="${tr}"/>`;
/* A lotus about 10 units high, centred on 0,0 and pointing up */
const frLotus=(c,a,b,sw=.45)=>`<g stroke="${c.k}" stroke-width="${sw}" stroke-linejoin="round"><path d="M0 3.6C-4.6 4-6.4 .6-5.2-2.6C-3.8-1.6-1.6 .6 0 3.6C1.6 .6 3.8-1.6 5.2-2.6C6.4 .6 4.6 4 0 3.6Z" fill="${a}"/><path d="M0 3.6C-3.4 1.4-3.4-2.4-2.4-4.4C-1 -3.2-.4-1 0 3.6C.4-1 1-3.2 2.4-4.4C3.4-2.4 3.4 1.4 0 3.6Z" fill="${a}"/><path d="M0 3.4C-1.9 .8-1.5-2.6 0-5C1.5-2.6 1.9 .8 0 3.4Z" fill="${b}"/><path d="M-2.2 4.4Q0 2.6 2.2 4.4Q0 6 -2.2 4.4Z" fill="${a}"/></g>`;
/* A flower with n petals */
const frRose=(c,n,r,a,b,sw=.4)=>{
  let h='';for(let k=0;k<n;k++)h+=`<path d="M0 0C${frN(-r*.42)} ${frN(-r*.4)} ${frN(-r*.36)} ${frN(-r*.9)} 0 ${-r}C${frN(r*.36)} ${frN(-r*.9)} ${frN(r*.42)} ${frN(-r*.4)} 0 0Z" transform="rotate(${frN(k*360/n)})"/>`;
  return `<g fill="${a}" stroke="${c.k}" stroke-width="${sw}">${h}<circle r="${frN(r*.26)}" fill="${b}"/></g>`;
};
const frSvg=(w,h,body)=>`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${frN(w)}" height="${frN(h)}" viewBox="0 0 ${frN(w)} ${frN(h)}">${body}</svg>`)}")`;

/* One length of border vine: 36 wide, 10 high, from one flower to the next */
function frTile(c){
  const up='M3.4 5C4 1.6 9.4 .6 10.8 3C11.8 5 8.8 5.6 8.3 3.7',dn='M3.4 5C4 8.4 9.4 9.4 10.8 7C11.8 5 8.8 4.4 8.3 6.3';
  const x1='M10.8 3C12.4 .9 15.6 .7 17.6 3C20 5.6 20.2 9 17 8.9C14 8.7 14 5.5 16.4 5.4',x2='M10.8 7C12.4 9.1 15.6 9.3 17.6 7C20 4.4 20.2 1 17 1.1C14 1.3 14 4.5 16.4 4.6';
  const half=frVine(up,c)+frVine(dn,c)+frVine(x1,c)+frVine(x2,c);
  return frSym('v',half+`<g transform="translate(36 0) scale(-1 1)">${frVine(up,c)+frVine(dn,c)}</g>`+frVine('M18.6 4C20.6 1 23.6 .9 25.2 3M18.6 6C20.6 9 23.6 9.1 25.2 7',c)
    +`<circle cx="18.4" cy="5" r="1" fill="${c.f}" stroke="${c.k}" stroke-width=".4"/>`)
    +frSym('a',`<g transform="translate(0 5) scale(.82)">${frLotus(c,c.f,c.w,.6)}</g>`);
}
/* A run of border from x,y: length L, thickness T, turned by r degrees */
function frRun(x,y,r,L,T){
  const k=T/10,n=Math.max(2,Math.round(L/(36*k))),s=L/(36*n);
  let h='';
  for(let i=0;i<n;i++)h+=frUse('v',`translate(${36*i} 0)`);
  for(let i=1;i<n;i++)h+=frUse('a',i%2?`translate(${36*i} 0)`:`translate(${36*i} 10) rotate(180)`);
  return `<g transform="translate(${frN(x)} ${frN(y)}) rotate(${r}) scale(${s.toFixed(4)} ${k.toFixed(4)})">${h}</g>`;
}

/* ------------------------------ Border of a normal page ------------------- */
/* g = geometry from frGeo(). The picture covers the box and the tabs that stand out above and below it */
function frBorder(g,c){
  const {w:W,h:H,t,tp,bp}=g,y=tp,sw=frN(Math.max(.7,t*.06)),gp=t*.14;
  const R=(i,fill,st,s=sw)=>`<rect x="${frN(i)}" y="${frN(y+i)}" width="${frN(W-2*i)}" height="${frN(H-2*i)}" fill="${fill}"${st?` stroke="${st}" stroke-width="${s}"`:''}/>`;
  const tab=(x,w)=>{                                     // arch of a tab; n = how far inside its edge
    const a=n=>{
      const l=x+n,r=x+w-n,top=n,bot=y+t-gp*1.1-Math.max(0,n-gp)*.4,m=y+t*.5,q=t*.28;
      return `M${frN(l+q)} ${frN(bot)}L${frN(l)} ${frN(m)}L${frN(l+q)} ${frN(m-q*.9)}C${frN(l+q)} ${frN(top+(m-top)*.3)} ${frN(l+q*2)} ${frN(top)} ${frN(l+q*4.4)} ${frN(top)}H${frN(r-q*4.4)}C${frN(r-q*2)} ${frN(top)} ${frN(r-q)} ${frN(top+(m-top)*.3)} ${frN(r-q)} ${frN(m-q*.9)}L${frN(r)} ${frN(m)}L${frN(r-q)} ${frN(bot)}Z`;
    };
    return `<path d="${a(sw/2)}" fill="${c.o}" stroke="${c.k}" stroke-width="${sw}"/><path d="${a(gp)}" fill="${c.b}" stroke="${c.k}" stroke-width="${sw*.7}"/><path d="${a(gp*2)}" fill="${c.p}" stroke="${c.k}" stroke-width="${sw*.7}"/>`;
  };
  const i0=gp+sw,T=t-2*gp-sw,cn=(x,yy)=>`<rect x="${frN(x-T/2)}" y="${frN(yy-T/2)}" width="${frN(T)}" height="${frN(T)}" fill="${c.b}"/><g transform="translate(${frN(x)} ${frN(yy)}) rotate(45) scale(${frN(T/11)})">${frRose(c,4,6,c.f,c.w,.6)}</g>`;
  let h=`<defs>${frTile(c)}</defs>`;
  h+=R(sw/2,c.o,c.k)+R(gp,c.b,c.k,sw*.7);
  h+=frRun(i0+T,y+i0,0,W-2*(i0+T),T)+frRun(i0+T,y+H-i0-T,0,W-2*(i0+T),T);
  h+=frRun(i0+T,y+i0+T,90,H-2*(i0+T),T)+frRun(W-i0,y+i0+T,90,H-2*(i0+T),T);
  h+=cn(i0+T/2,y+i0+T/2)+cn(W-i0-T/2,y+i0+T/2)+cn(i0+T/2,y+H-i0-T/2)+cn(W-i0-T/2,y+H-i0-T/2);
  h+=R(t-gp,c.o,c.k,sw*.7)+R(t,c.p,c.k,sw*.8);
  h+=tab(g.tx,g.tw)+tab(W-g.tx-g.tw,g.tw);
  const pn=(x,w)=>`<g transform="translate(0 ${frN(y+H+bp)}) scale(1 -1) translate(0 0)">${(()=>{const yy=bp,a=n=>{const l=x+n,r=x+w-n,q=t*.28,bot=yy+t-gp*1.1-Math.max(0,n-gp)*.4,m=yy+t*.45,top=n;return `M${frN(l+q)} ${frN(bot)}L${frN(l)} ${frN(m)}L${frN(l+q)} ${frN(m-q*.8)}Q${frN(l+q)} ${frN(top)} ${frN(l+q*2.6)} ${frN(top)}H${frN(r-q*2.6)}Q${frN(r-q)} ${frN(top)} ${frN(r-q)} ${frN(m-q*.8)}L${frN(r)} ${frN(m)}L${frN(r-q)} ${frN(bot)}Z`};
    return `<path d="${a(sw/2)}" fill="${c.o}" stroke="${c.k}" stroke-width="${sw}"/><path d="${a(gp)}" fill="${c.b}"/><path d="${a(gp*1.9)}" fill="${c.p}" stroke="${c.k}" stroke-width="${sw*.7}"/>`})()}</g>`;
  h+=pn((W-g.pw)/2,g.pw);
  return frSvg(W,H+tp+bp,h);
}

/* ------------------------------ Surah band -------------------------------- */
function frBand(w,h,c){
  const k=h/40,W=w/k,sw=.9;                              // drawn 40 units high
  const side=`<g>${
    frVine('M8 20C12 6 26 2 30 9C32 15 24 17 23 11M8 20C12 34 26 38 30 31C32 25 24 23 23 29',c,1.5,3)}${
    frVine('M62 9C66 2 78 4 80 11C81 17 73 18 73 12M62 31C66 38 78 36 80 29C81 23 73 22 73 28',c,1.5,3)}${
    frVine('M4 6C10 2 14 8 10 11M4 34C10 38 14 32 10 29M84 20H92M80 11C86 8 88 4 94 5M80 29C86 32 88 36 94 35',c,1.5,3)}
    <path d="M14 20C24 18 30 4 44 4C58 4 64 18 76 20C64 22 58 36 44 36C30 36 24 22 14 20Z" fill="${c.w}" stroke="${c.k}" stroke-width="${sw}"/>
    <path d="M25 20C32 18 36 9 44 9C52 9 56 18 64 20C56 22 52 31 44 31C36 31 32 22 25 20Z" fill="${c.b}" stroke="${c.k}" stroke-width="${sw*.8}"/>
    <g transform="translate(43 20) rotate(-90) scale(1.75)">${frLotus(c,c.w,c.f,.4)}</g>
    <g fill="${c.w}" stroke="${c.k}" stroke-width=".6"><circle cx="14" cy="20" r="2.2"/><circle cx="76" cy="20" r="2.2"/><circle cx="92" cy="20" r="1.5"/><circle cx="94" cy="5" r="1.4"/><circle cx="94" cy="35" r="1.4"/></g>
    <g transform="translate(20 11) scale(.5)">${frRose(c,5,6,c.w,c.f,.9)}</g><g transform="translate(20 29) scale(.5)">${frRose(c,5,6,c.w,c.f,.9)}</g><g transform="translate(69 11) scale(.5)">${frRose(c,5,6,c.w,c.f,.9)}</g><g transform="translate(69 29) scale(.5)">${frRose(c,5,6,c.w,c.f,.9)}</g></g>`;
  const ct=(i,f)=>{const l=92+i,r=W-92-i,t=3.6+i*.55,b=40-t;return `<path d="M${l+13} ${t}H${r-13}C${r-12} ${t+5} ${r-8} ${t+6} ${r-6} ${t+7}C${r-6} 14 ${r-3} 17 ${r} 20C${r-3} 23 ${r-6} 26 ${r-6} ${b-7}C${r-8} ${b-6} ${r-12} ${b-5} ${r-13} ${b}H${l+13}C${l+12} ${b-5} ${l+8} ${b-6} ${l+6} ${b-7}C${l+6} 26 ${l+3} 23 ${l} 20C${l+3} 17 ${l+6} 14 ${l+6} ${t+7}C${l+8} ${t+6} ${l+12} ${t+5} ${l+13} ${t}Z" fill="${f}" stroke="${c.k}" stroke-width="${sw*.8}"/>`};
  return frSvg(w,h,`<g transform="scale(${k.toFixed(4)})"><rect x=".5" y=".5" width="${frN(W-1)}" height="39" fill="${c.o}" stroke="${c.k}"/><rect x="2.4" y="2.4" width="${frN(W-4.8)}" height="35.2" fill="${c.b}" stroke="${c.k}" stroke-width=".8"/>${side}<g transform="translate(${frN(W)} 0) scale(-1 1)">${side}</g>${ct(0,c.w)}${ct(1.6,c.p)}</g>`);
}

/* ------------------------------ Ayah marker ------------------------------- */
function frMark(ln,fill,cap){
  const half=`<path d="M20 2C21 6 26 7 29 10C33 13 35 15 36 18C31 12 26 10.500 20 10.500C14 10.500 9 12 4 18C5 15 7 13 11 10C14 7 19 6 20 2Z" fill="${cap}" stroke="${ln}" stroke-width="1.300" stroke-linejoin="round"/><path d="M12 11.500C15 8.500 25 8.500 28 11.500M20 4.500V8" fill="none" stroke="${ln}" stroke-width="1"/>`;
  return frSvg(40,50,`<ellipse cx="20" cy="25" rx="18.300" ry="16.800" fill="${fill}" stroke="${ln}" stroke-width="1.700"/>${half}<g transform="translate(0 50) scale(1 -1)">${half}</g>`);
}

/* ------------------------------ Opening pages (1 and 2) ------------------- */
/* g.o = {d: depth of the flower border, x,y,w,h: the panel inside it, b: height of the two bands, r: radius, cx, cy} */
function frOpening(g,c){
  const W=g.w,H=g.h+g.tp+g.bp,o=g.o,sp=o.sp,d=o.d,L=.6;
  const inW=W-2*sp,inH=H-2*sp,X=sp,Y=sp;
  const nx=2*Math.max(2,Math.round((inW-2*d)/(d*2.1)))+1,ny=2*Math.max(3,Math.round((inH-2*d)/(d*2.1)))+1;   // lobes on each side (odd: a big one in the middle)
  const cw=d*.95,mx=(inW-2*cw)/nx,my=(inH-2*cw)/ny,hi=d*.24,lo=d*.17;
  /* outline: lobes along a side, as points (along, outwards) */
  const side=(n,m,map)=>{let s='';for(let i=0;i<n;i++){const e=i%2?lo:hi,x=cw+i*m,P=(a,b)=>map(x+a*m,b*e).map(frN).join(' ');
    s+=`C${P(.06,.5)} ${P(.18,.42)} ${P(.28,.5)}C${P(.42,.58)} ${P(.47,.75)} ${P(.5,1)}C${P(.53,.75)} ${P(.58,.58)} ${P(.72,.5)}C${P(.82,.42)} ${P(.94,.5)} ${P(1,0)}`}return s};
  const pad=hi;
  const top=(a,u)=>[X+a,Y+pad-u],rig=(a,u)=>[X+inW-pad+u,Y+a],bot=(a,u)=>[X+inW-a,Y+inH-pad+u],lef=(a,u)=>[X+pad-u,Y+inH-a];
  const cor=(x,y,x2,y2)=>`Q${frN(x)} ${frN(y)} ${frN(x)} ${frN(y)}L${frN(x2)} ${frN(y2)}`;
  const P=(f,a)=>f(a,0).map(frN).join(' ');
  const path='M'+P(top,cw)+side(nx,mx,top)+`C${P(top,inW-cw*.6)} ${frN(X+inW-pad*.9)} ${frN(Y+pad*.9)} ${frN(X+inW)} ${frN(Y)}C${frN(X+inW-pad*.9)} ${frN(Y+pad*.9)} ${P(rig,cw*.6)} ${P(rig,cw)}`
    +side(ny,my,rig)+`C${P(rig,inH-cw*.6)} ${frN(X+inW-pad*.9)} ${frN(Y+inH-pad*.9)} ${frN(X+inW)} ${frN(Y+inH)}C${frN(X+inW-pad*.9)} ${frN(Y+inH-pad*.9)} ${P(bot,cw*.6)} ${P(bot,cw)}`
    +side(nx,mx,bot)+`C${P(bot,inW-cw*.6)} ${frN(X+pad*.9)} ${frN(Y+inH-pad*.9)} ${frN(X)} ${frN(Y+inH)}C${frN(X+pad*.9)} ${frN(Y+inH-pad*.9)} ${P(lef,cw*.6)} ${P(lef,cw)}`
    +side(ny,my,lef)+`C${P(lef,inH-cw*.6)} ${frN(X+pad*.9)} ${frN(Y+pad*.9)} ${frN(X)} ${frN(Y)}C${frN(X+pad*.9)} ${frN(Y+pad*.9)} ${P(top,cw*.6)} ${P(top,cw)}Z`;
  /* flowers and vines of the border: one unit = one lobe, 20 wide and 20 deep, outer edge at the top */
  const big=`${frVine('M0 20C-9 19-10.500 10-6 6C-3 3.400-1.400 2 0 0M0 20C9 19 10.500 10 6 6C3 3.400 1.400 2 0 0',c,.8,1.8)}<path d="M0 1.500C3 5 7.600 6.400 7 11C6.400 15 2.400 16.800 0 17.600C-2.400 16.800-6.400 15-7 11C-7.600 6.400-3 5 0 1.500Z" fill="${c.l}" stroke="${c.k}" stroke-width=".5"/>
    <path d="M-8.800 9C-11 11-11 15-7.500 17C-8.600 14-7.600 12-8.800 9ZM8.800 9C11 11 11 15 7.500 17C8.600 14 7.600 12 8.800 9Z" fill="${c.k}" stroke="${c.w}" stroke-width=".4"/><g transform="translate(0 11) scale(1.08)">${frLotus(c,c.pk2,c.b2,.35)}</g>`;
  const small=`${frVine('M-10 15C-6 20 6 20 10 15M-10 8C-7 12-4 12 0 7C4 12 7 12 10 8',c,.8,1.8)}<path d="M0 2C2 4.500 5 6 4.400 9.500C3.800 12.500 1.600 13.800 0 14.500C-1.600 13.800-3.800 12.500-4.400 9.500C-5 6-2 4.500 0 2Z" fill="${c.l}" stroke="${c.k}" stroke-width=".5"/><g transform="translate(0 8.600)">${frRose(c,8,3.700,c.pk,c.b2,.35)}</g><circle cy="17.400" r="1.300" fill="${c.pk}" stroke="${c.k}" stroke-width=".4"/>`;
  const dep=d-pad;
  const flo=(n,m,f,r)=>{let s='';for(let i=0;i<n;i++){const [x,y]=f(cw+(i+.5)*m,lo*.3);s+=frUse(i%2?'s':'b',`translate(${frN(x)} ${frN(y)}) rotate(${r}) scale(${frN(m/20)} ${frN(dep/20)})`)}return s};
  const spk=(n,m,f)=>{let s='';for(let i=0;i<n;i++){const e=i%2?lo:hi,a=f(cw+(i+.5)*m,e),b=f(cw+(i+.5)*m,hi+sp*.95),v=f(cw+i*m,hi*.25),v2=f(cw+i*m,hi+sp*.9),vm=f(cw+i*m,hi+sp*.35);
    if(i%2)s+=`<path d="M${a.map(frN).join(' ')}L${b.map(frN).join(' ')}"/>`;
    s+=`<circle cx="${frN(a[0])}" cy="${frN(a[1])}" r="${frN(sp*.17)}" fill="${i%2?c.pk:c.b}"/>`;
    if(i)s+=`<path d="M${v.map(frN).join(' ')}L${v2.map(frN).join(' ')}"/><circle cx="${frN(vm[0])}" cy="${frN(vm[1])}" r="${frN(sp*.1)}" fill="${c.k}"/>`}return s};
  const ccor=[[0,0,-45],[inW,0,45],[inW,inH,135],[0,inH,-135]].map(([x,y,r])=>frUse('c',`translate(${frN(X+x)} ${frN(Y+y)}) rotate(${r}) scale(${frN(d/20)})`)).join('');
  const corner=`<path d="M0 5C3.500 8 9 9.500 8.500 15C8 20 3 22 0 23C-3 22-8 20-8.500 15C-9 9.500-3.500 8 0 5Z" fill="${c.l}" stroke="${c.k}" stroke-width=".5"/><g transform="translate(0 15) scale(1.300)">${frLotus(c,c.pk2,c.b2,.35)}</g>`;
  /* rope border between flowers and panel */
  const x0=X+d,y0=Y+d,w0=inW-2*d,h0=inH-2*d,gt=o.g;
  const box=(i,f,s,sw=L)=>`<rect x="${frN(x0+i)}" y="${frN(y0+i)}" width="${frN(w0-2*i)}" height="${frN(h0-2*i)}" fill="${f}" stroke="${s}" stroke-width="${sw}"/>`;
  const rope=`<pattern id="r" width="10" height="5" patternUnits="userSpaceOnUse" patternTransform="scale(${frN(gt*.1)})"><rect width="10" height="5" fill="${c.l}"/></pattern>`;
  const chain=(x,y,r,len,T)=>{const k=T/10,n=Math.round(len/(14*k)),s=len/(14*n);let q='';for(let i=0;i<n;i++)q+=frUse('h',`translate(${14*i} 0)`);return `<g transform="translate(${frN(x)} ${frN(y)}) rotate(${r}) scale(${s.toFixed(4)} ${k.toFixed(4)})">${q}</g>`};
  const hd=`<path d="M0 2.500H5L9 7.500H14M0 7.500H5L9 2.500H14" fill="none" stroke="${c.k}" stroke-width="3.200"/><path d="M0 2.500H5L9 7.500H14M0 7.500H5L9 2.500H14" fill="none" stroke="${c.l}" stroke-width="2"/><path d="M14 3L16 5L14 7L12 5ZM0 3L2 5L0 7L-2 5Z" fill="${c.pk}" stroke="${c.k}" stroke-width=".5"/>`;
  const ci=gt*.34,cT=gt*.5;
  /* bands with the surah name (top) and its mirror (bottom) */
  const band=(y,txt)=>{const k=o.b/40,BW=o.w/k,m=BW/2;
    const s=`${frVine('M6 20C10 8 24 4 30 10C33 15 26 18 24 13M6 20C10 32 24 36 30 30C33 25 26 22 24 27',c,1.1,2.4)}<path d="M8 20C18 18 24 8 36 8C46 8 50 15 58 15V25C50 25 46 32 36 32C24 32 18 22 8 20Z" fill="${c.l}" stroke="${c.k}" stroke-width=".8"/><path d="M19 20L31 13.500L43 20L31 26.500Z" fill="${c.b}" stroke="${c.k}" stroke-width=".7"/><g transform="translate(31 20)">${frRose(c,6,4.600,c.pk,c.w,.5)}</g><g transform="translate(14 7) scale(.9)">${frRose(c,5,4,c.pk,c.w,.5)}</g><g transform="translate(14 33) scale(.9)">${frRose(c,5,4,c.pk,c.w,.5)}</g><circle cx="52" cy="20" r="2.200" fill="${c.pk}" stroke="${c.k}" stroke-width=".6"/>`;
    const e=BW*.2;
    const mid=`<path d="M${frN(m-e)} 20C${frN(m-e+4)} 18 ${frN(m-e+4)} 13 ${frN(m-e+12)} 12C${frN(m-e+15)} 6 ${frN(m-e+24)} 5 ${frN(m-e+30)} 5H${frN(m+e-30)}C${frN(m+e-24)} 5 ${frN(m+e-15)} 6 ${frN(m+e-12)} 12C${frN(m+e-4)} 13 ${frN(m+e-4)} 18 ${frN(m+e)} 20C${frN(m+e-4)} 22 ${frN(m+e-4)} 27 ${frN(m+e-12)} 28C${frN(m+e-15)} 34 ${frN(m+e-24)} 35 ${frN(m+e-30)} 35H${frN(m-e+30)}C${frN(m-e+24)} 35 ${frN(m-e+15)} 34 ${frN(m-e+12)} 28C${frN(m-e+4)} 27 ${frN(m-e+4)} 22 ${frN(m-e)} 20Z" fill="${c.l}" stroke="${c.k}" stroke-width=".8"/>`;
    const orn=txt?'':`<path d="M${frN(m-26)} 20C${frN(m-16)} 12 ${frN(m-8)} 12 ${frN(m)} 17C${frN(m+8)} 12 ${frN(m+16)} 12 ${frN(m+26)} 20C${frN(m+16)} 28 ${frN(m+8)} 28 ${frN(m)} 23C${frN(m-8)} 28 ${frN(m-16)} 28 ${frN(m-26)} 20Z" fill="${c.b}" stroke="${c.k}" stroke-width=".7"/><g transform="translate(${frN(m)} 20)">${frRose(c,8,5,c.pk,c.w,.5)}</g>`;
    return `<g transform="translate(${frN(o.x)} ${frN(y)}) scale(${k.toFixed(4)})"><rect width="${frN(BW)}" height="40" fill="${c.b}" stroke="${c.pk}" stroke-width="2.400"/><rect x="1.600" y="1.600" width="${frN(BW-3.2)}" height="36.800" fill="none" stroke="${c.k}" stroke-width=".8"/><rect x="2.600" y="2.600" width="${frN(BW-5.2)}" height="34.800" fill="none" stroke="${c.l}" stroke-width="1" stroke-dasharray="3 1.200"/>${s}<g transform="translate(${frN(BW)} 0) scale(-1 1)">${s}</g>${mid}${orn}</g>`};
  /* centre: scrolls in the corners, the round text field */
  const py=o.y+o.b,ph=o.h-2*o.b,cx=o.cx,cy=o.cy,r=o.r;
  /* one quarter is filled with scrolls: circles packed from large to small, each one a curled vine with a flower; then mirrored */
  const qw=o.w/2,qhh=ph/2,cs=[],st=o.w/60,mxr=o.w*.088;
  const room=(x,y)=>{let m=Math.min(x,y,Math.hypot(x-qw,y-(cy-py))-r-5,mxr);for(const k of cs)m=Math.min(m,Math.hypot(x-k[0],y-k[1])-k[2]);return Math.min(m,Math.abs(qw-x)<st*.6?m:qw-x)};
  for(let n=0;n<26;n++){let b=null;for(let x=st;x<=qw+.1;x+=st)for(let y=st;y<=qhh;y+=st){const m=room(x,y);if(m>o.w*.017&&(!b||m>b[2]+.2))b=[x,y,m]}if(!b)break;cs.push(b)}
  const curl=(x,y,m,n)=>{
    if(m<o.w*.034)return `<g transform="translate(${frN(x)} ${frN(y)}) scale(${frN(m/5)})">${n%2?frRose(c,5,4.6,c.l,c.pk,.7):frRose(c,4,4.6,c.w,c.b2,.7)}</g>`;
    const dr=n%2?1:-1,a0=Math.atan2(qhh*.5-y,qw-x);let p='';
    for(let k=0;k<=22;k++){const q=k/22,a=a0+dr*q*7.6,z=m*(.94-.42*q);p+=(k?'L':'M')+frN(x+z*Math.cos(a))+' '+frN(y+z*Math.sin(a))}
    let lf='';for(let k=0;k<5;k++){const a=a0+dr*(k*1.25+.5),z=m*.93;lf+=`<path d="M0 0C${frN(m*.1)} ${frN(-m*.2)} ${frN(m*.36)} ${frN(-m*.2)} ${frN(m*.5)} 0C${frN(m*.3)} ${frN(m*.03)} ${frN(m*.12)} ${frN(m*.1)} 0 0Z" transform="translate(${frN(x+z*Math.cos(a))} ${frN(y+z*Math.sin(a))}) rotate(${frN(a*57.3+dr*118)}) scale(1 ${dr})" fill="${k%2?c.w:c.k}" stroke="${k%2?c.k:c.w}" stroke-width=".5"/>`}
    return `<path d="${p}" fill="none" stroke="${c.k}" stroke-width="2.3" stroke-linejoin="round"/><path d="${p}" fill="none" stroke="${c.w}" stroke-width="1.2" stroke-linejoin="round"/>${lf}<g transform="translate(${frN(x)} ${frN(y)}) scale(${frN(m/11)})">${n%3===0?frLotus(c,c.pk2,c.w,.5):frRose(c,6,5,c.pk,c.w,.5)}</g>`;
  };
  const qd=cs.map((k,n)=>curl(k[0],k[1],k[2],n)).join('');
  const qs=[[o.x,py,1,1],[o.x+o.w,py,-1,1],[o.x,py+ph,1,-1],[o.x+o.w,py+ph,-1,-1]].map(([x,y,a,b])=>frUse('q',`translate(${frN(x)} ${frN(y)}) scale(${a} ${b})`)).join('');
  let lat='';for(let i=0;i<12;i++)lat+=`<ellipse cx="0" cy="${frN(-r*.48)}" rx="${frN(r*.24)}" ry="${frN(r*.46)}" transform="rotate(${i*30})"/>`;
  return frSvg(W,H,`<defs>${frSym('b',big)}${frSym('s',small)}${frSym('c',corner)}${frSym('h',hd)}${frSym('q',qd)}<clipPath id="k"><path d="${path}"/></clipPath></defs>
    <g stroke="${c.k}" stroke-width="${L}" fill="none">${spk(nx,mx,top)}${spk(ny,my,rig)}${spk(nx,mx,bot)}${spk(ny,my,lef)}</g>
    <path d="${path}" fill="${c.b}" stroke="${c.k}" stroke-width="3.2"/><g clip-path="url(#k)">${flo(nx,mx,top,0)}${flo(ny,my,rig,90)}${flo(nx,mx,bot,180)}${flo(ny,my,lef,-90)}${ccor}</g><path d="${path}" fill="none" stroke="${c.pk}" stroke-width="2"/><path d="${path}" fill="none" stroke="${c.w}" stroke-width=".6"/>
    ${box(-1.5,c.l,c.k)}${box(.6,c.pk,c.k,.4)}${box(gt*.18,c.b,c.k,.4)}
    ${chain(x0+ci,y0+gt*.25,0,w0-2*ci,cT)}${chain(x0+ci,y0+h0-gt*.25-cT,0,w0-2*ci,cT)}${chain(x0+gt*.25+cT,y0+ci,90,h0-2*ci,cT)}${chain(x0+w0-gt*.25,y0+ci,90,h0-2*ci,cT)}
    ${box(gt*.86,c.pk,c.k,.5)}
    <rect x="${frN(o.x)}" y="${frN(py)}" width="${frN(o.w)}" height="${frN(ph)}" fill="${c.b2}" stroke="${c.k}" stroke-width="${L}"/>${qs}${band(o.y,1)}${band(o.y+o.h-o.b,0)}
    <circle cx="${frN(cx)}" cy="${frN(cy)}" r="${frN(r+3.4)}" fill="${c.p}" stroke="${c.k}" stroke-width=".8"/><circle cx="${frN(cx)}" cy="${frN(cy)}" r="${frN(r+1.6)}" fill="${c.p}" stroke="${c.k}" stroke-width="2"/><circle cx="${frN(cx)}" cy="${frN(cy)}" r="${frN(r+1.6)}" fill="none" stroke="${c.w}" stroke-width="1.100" stroke-dasharray="2 1.400"/>
    <g transform="translate(${frN(cx)} ${frN(cy)})" fill="none" stroke="${c.o}" stroke-width="1" opacity=".55">${lat}</g>`);
}

/* ------------------------------ Geometry ---------------------------------- */
/* Where the border stands on a page of pw × ph. a/b = the height of the top and bottom bars: the border stands between them, so it is
   whole whether the bars are shown or not. Short screens: only its edges go under the
   bars, never a line of text (a phone on its side is the exception: there it takes the whole height). */
function frGeo(pw,ph,a,b,sa,sb,tight){
  const m=2;
  let w=pw-2*m,y0=a+3,av=ph-a-b-6;
  if(av<w*1.5){const all=ph-sa-sb-6,edge=Math.min(w*.04,30)*1.72;const h=Math.min(all,w*1.5,ph<500?all:av+2*edge);y0=Math.max(sa+3,Math.min(a+3+(av-h)/2,ph-sb-3-h));av=h}
  if(av<w*1.38)w=av/1.38;                                // low, wide screens: a narrower page, in the shape of the book
  av=Math.min(av,w*1.78);
  if(ph-a-b-6>av)y0=a+3+(ph-a-b-6-av)/2;
  const t=Math.max(7,Math.min(w*.04,30)),tp=t*.72,bp=t*.34;
  const tx=w*.055,tw=w*.3,pad=t*(tight?.16:.34);
  const sp=w*.017,d=w*.088,g=w*.03,o={sp,d,g,x:sp+d+g,y:sp+d+g};
  o.w=w-2*o.x;o.h=av-2*o.y;o.b=Math.min(o.w*.2,Math.max(o.h*.1,(o.h-o.w)*.36));o.r=Math.min(o.w,o.h-2*o.b)/2-4.5;o.cx=w/2;o.cy=av/2;
  return {w,h:av-tp-bp,x:(pw-w)/2,y:y0,t,tp,bp,tx,tw,pw:Math.max(t*3.6,w*.13),pad,o};
}
let FR_KEY='',FR_IMG={};
/* The pictures live in CSS variables on #rd: every page shares them, so turning pages draws nothing new */
function frPaint(g,rh){
  const el=$('rd');if(!el)return;
  const n=frNight(),bw=g.w-2*g.t-2*g.pad*.6,key=[n,g.w,g.h,g.t,rh].map(x=>typeof x==='number'?frN(x):x).join();
  if(key!==FR_KEY){
    const c=FR_PAL[n?'night':'day'];
    FR_KEY=key;
    FR_IMG={'--fr-img':frBorder(g,c),'--fr-open':frOpening(g,c),'--fr-band':frBand(bw,rh*.94,c),'--fr-in':c.p,'--fr-ln':c.k,'--fr-ol':c.l,
      '--fr-mk':frMark(n?'#7fa9b9':c.k,n?'#12303d':'#c9ecfa',n?'#1d5a75':'#7fd0f1'),'--fr-mk-bm':frMark(n?'#7fa9b9':c.k,n?'#0f5573':'#0b7fb4',c.b),'--fr-mk-sim':frMark(n?'#b5924d':'#7d5a14',n?'#3a2f18':'#f7e2ac',n?'#8a6c2f':'#e0b04a')};
  }
  for(const k in FR_IMG)if(el.style.getPropertyValue(k)!==FR_IMG[k])el.style.setProperty(k,FR_IMG[k]);
}

/* ------------------------------ The words in the border ------------------- */
const FR_RUB=['','رُبْعُ','نِصْفُ','ثَلَاثَةُ أَرْبَاعِ'];
/* A quarter of a hizb that begins on page p: [ayah index, text] */
function frRub(p){
  const Q=QuranData.HizbQaurter;
  for(const [s,a] of ayahsOnPage(p))for(let q=1;q<=240;q++)if(Q[q][0]===s&&Q[q][1]===a){
    const k=(q-1)%4,hz=Math.ceil(q/4);
    return [ayahIdx(s,a),k?FR_RUB[k]+' الحِزْبِ '+frNum(hz):(hz%2?'الجُزْءُ '+frNum((hz+1)/2)+'  ':'')+'الحِزْبُ '+frNum(hz)];
  }
  return null;
}
function frHtml(p,open){
  if(open)return `<div class="fr fr-o" aria-hidden="true"></div>`;
  const s=ayahsOnPage(p)[0][0],r=frRub(p);
  return `<div class="fr" aria-hidden="true" lang="ar" dir="rtl"><span class="fr-t fr-j"><i>${frJuz(juzOf(p))}</i></span><span class="fr-t fr-s"><i>${frSura(s)}</i></span><span class="fr-p">${frNum(p)}</span>${r?`<span class="fr-h ${p%2?'r':'l'}">${r[1]}</span><span class="fr-d ${p%2?'r':'l'}" data-i="${r[0]}"></span>`:''}</div>`;
}
/* Shrink a name that is too long for its tab; put the hizb mark beside its line */
function frFit(mp){
  const f=mp.querySelector('.fr');if(!f)return;
  f.querySelectorAll('.fr-t').forEach(e=>{const i=e.firstChild;i.style.transform='';const a=e.clientWidth*.94,b=i.offsetWidth;if(b>a)i.style.transform=`scale(${(a/b).toFixed(3)})`});
  const d=f.querySelector('.fr-d');
  if(d){const w=mp.querySelector(`.w[data-i="${d.dataset.i}"]`),ln=w&&w.closest('.mp-ln');
    if(ln){const a=ln.getBoundingClientRect(),b=f.getBoundingClientRect();d.style.top=((a.top+a.bottom)/2-b.top)+'px'}else d.remove()}
}
