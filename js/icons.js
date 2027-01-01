/* ==========================================================================
   My Companion — one icon set + the Khatam star (see DESIGN.md)
   gi('book')   → an inline icon that follows the text size and colour
   giText(html) → swaps emoji left in long help texts for the same icons
   khatamStar() → the signature: 30 rays, one per juz
   ========================================================================== */
const GI={
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3 7 7M17 17l1.7 1.7M18.7 5.3 17 7M7 17l-1.7 1.7"/>',
  moon:'<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/>',
  flame:'<path d="M12 3c.6 3.6 5.5 5.7 5.5 11a5.5 5.5 0 0 1-11 0c0-2 .9-3.4 2-4.5.2 1.4.8 2.3 1.7 2.8C10 9 10.4 5.5 12 3z"/>',
  leaf:'<path d="M5 19C4 10 9 4.5 20 4c.5 11-5 16-13 14"/><path d="M5 20c2-5 5-8 9-10"/>',
  search:'<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
  headphones:'<path d="M4 15v-2.5a8 8 0 0 1 16 0V15"/><rect x="3.5" y="14" width="4" height="6" rx="1.8"/><rect x="16.5" y="14" width="4" height="6" rx="1.8"/>',
  gear:'<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  bell:'<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15z"/><path d="M10 20.5a2.2 2.2 0 0 0 4 0"/>',
  mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/>',
  phone:'<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
  cloud:'<path d="M7 19a4.5 4.5 0 0 1-.5-9 6 6 0 0 1 11.5 1.5A3.8 3.8 0 0 1 17.5 19z"/>',
  file:'<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>',
  send:'<path d="M21 3 10 14M21 3l-7 18-4-7-7-4z"/>',
  bulb:'<path d="M9 17.5c0-2-3-3.5-3-7.5a6 6 0 0 1 12 0c0 4-3 5.5-3 7.5z"/><path d="M10 21h4"/>',
  pause:'<path d="M9 5v14M15 5v14"/>',
  stop:'<rect x="6.5" y="6.5" width="11" height="11" rx="2"/>',
  sound:'<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>',
  eye:'<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
  eyeoff:'<path d="M4 4l16 16M9.5 6A9 9 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a17 17 0 0 1-3 3.7M6 7.8A16 16 0 0 0 2.5 12S6 18.5 12 18.5a9 9 0 0 0 4-.9"/>',
  share:'<path d="M12 15V4M8 7.5 12 3.5l4 4M5 13v7h14v-7"/>',
  trash:'<path d="M4 6.5h16M9 6.5V4h6v2.5M6.5 6.5 7.5 20h9l1-13.5M10 10.5v5.5M14 10.5v5.5"/>',
  link:'<path d="M10 14a4 4 0 0 0 6 .4l3-3a4 4 0 0 0-5.7-5.7L12 7M14 10a4 4 0 0 0-6-.4l-3 3a4 4 0 0 0 5.7 5.7L12 17"/>',
  image:'<rect x="3" y="4.5" width="18" height="15" rx="2"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="m4 17 5-4.5 3.5 3 3-2.5 5 4"/>',
  film:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m10 9 5 3-5 3z"/>',
  clip:'<rect x="5" y="4.5" width="14" height="16.5" rx="2"/><path d="M9 3h6v3H9zM9 11h6M9 15h4"/>',
  compass:'<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
  lock:'<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
  arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>',
  check:'<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  hand:'<path d="M9 12V5.5a1.5 1.5 0 0 1 3 0V11l5.5 1.2A2 2 0 0 1 19 14.5L18 21h-7l-5-6a1.5 1.5 0 0 1 2.3-1.9z"/>'
};
const gi=n=>`<svg class="gi${n==='arrow'?' flip':''}" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${GI[n]||(typeof ICO!=='undefined'&&ICO[n])||''}</svg>`;

const GI_EMOJI={'📖':'book','🌙':'moon','☀':'sun','🔥':'flame','📚':'lib','💡':'bulb','🕌':'star','✨':'spark','🏠':'home','👆':'hand','🔊':'sound','🎧':'headphones','🧠':'quiz','🌐':'globe','🤝':'users','⚙':'gear','✏':'edit'};
const giText=html=>String(html).replace(/(📖|🌙|☀|🔥|📚|💡|🕌|✨|🏠|👆|🔊|🎧|🧠|🌐|🤝|⚙|✏)\uFE0F?/g,(m,e)=>gi(GI_EMOJI[e]));

/* Eight-pointed star outline: two squares, one turned 45° */
function khatamPath(c,R){
  const r=R*Math.SQRT1_2/Math.cos(Math.PI/8),out=[];
  for(let k=0;k<16;k++){const a=-Math.PI/2+k*Math.PI/8,q=k%2?r:R;out.push((c+q*Math.cos(a)).toFixed(2)+' '+(c+q*Math.sin(a)).toFixed(2))}
  return 'M'+out.join('L')+'Z';
}
/* The mark: the star around an open book */
const brandMark=()=>`<svg viewBox="-48 -48 96 96" aria-hidden="true"><g fill="none" stroke="var(--ac)" stroke-width="5" stroke-linejoin="round"><rect x="-32" y="-32" width="64" height="64"/><rect x="-32" y="-32" width="64" height="64" transform="rotate(45)"/></g><path d="M-19-7Q-9.5-12 0-7 9.5-12 19-7V15Q9.5 10 0 15-9.5 10-19 15Z" fill="var(--gold)"/><path d="M0-7V15" stroke="var(--bg)" stroke-width="2"/></svg>`;
/* The Khatam star. Each ray is one juz: accent = strong, amber = weak, pale = still to come. */
function khatamStar(s,{big='',small='',label='',lit=false}={}){
  const pt=(a,r)=>`${(120+r*Math.cos(a)).toFixed(1)} ${(120+r*Math.sin(a)).toFixed(1)}`;
  const A=84,B=112;let rays='';
  for(let j=1;j<=30;j++){
    const c=pstCount(s,JUZ_START[j],juzEnd(j)),a=-Math.PI/2+(j-1)*Math.PI/15;
    const g=A+(B-A)*c.g/c.n,w=A+(B-A)*(c.g+c.w)/c.n;
    rays+=`<path class="kr" d="M${pt(a,A)}L${pt(a,B)}"/>`;
    if(c.w)rays+=`<path class="kr w" style="--k:${j}" pathLength="1" d="M${pt(a,A)}L${pt(a,w)}"/>`;
    if(c.g)rays+=`<path class="kr g" style="--k:${j}" pathLength="1" d="M${pt(a,A)}L${pt(a,g)}"/>`;
  }
  return `<div class="khatam${lit?' lit':''}" role="img" aria-label="${esc(label)}">
    <svg viewBox="0 0 240 240" aria-hidden="true">${rays}<path class="ks" d="${khatamPath(120,70)}"/></svg>
    <div class="khatam-in">${big?`<b>${big}</b>`:''}${small?`<span>${esc(small)}</span>`:''}</div>
  </div>`;
}
