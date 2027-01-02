/* My Companion — offline helper.
   Tries the internet first (so updates arrive quickly), but if the connection
   is slow or missing it shows the saved copy after 3 seconds. */
const C='companion-v43-1';
const QC='companion-quran-v1';   // kept across app updates (text is fingerprint-checked)
const AC='companion-audio-v1';
const TC='companion-tafsir-v1';  // tafsir surahs saved from QuranEnc.com: kept across app updates   // downloaded recitations: never deleted by an app update
const ASSETS=[
  './','./index.html','./styles.css',
  './data/quran-data.js','./data/quran-pages-1421.js','./js/util.js','./js/i18n.js','./lang/en.js','./lang/ar.js','./lang/uz.js','./lang/ms.js','./js/quran.js','./js/plan.js','./js/icons.js','./js/scene.js','./js/store.js','./js/ascent.js','./js/today.js','./js/tools.js','./js/onboard.js','./js/reader.js','./js/frame.js','./js/reader-ui.js','./js/reader-goto.js','./js/coach.js','./js/similar.js','./js/tafsir.js','./js/extras.js','./js/help.js','./data/meta2.json','./data/similar.json','./js/audio.js','./js/audio-dl.js','./js/reader-tools.js','./data/audio/reciters.json','./js/quiz.js','./js/profile.js','./js/app.js',
  './sync.js','./delete-account.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png','./favicon-32.png','./logo.svg'
];
// The two interface fonts: saved with the Qur'an fonts, so a first visit is enough to have them offline
const UI_FONTS=['./fonts/fraunces-latin-opsz-normal.woff2','./fonts/inter-latin-wght-normal.woff2'];
const NET_TIMEOUT_MS=3000;

self.addEventListener('install',e=>{
  e.waitUntil(
    caches.open(C)
      .then(cache=>Promise.allSettled(ASSETS.map(a=>cache.add(new Request(a,{cache:'reload'})))))
      .then(()=>caches.open(QC)).then(async q=>{for(const f of UI_FONTS)if(!await q.match(f))await q.add(f).catch(()=>{})}).catch(()=>{})
      .then(()=>self.skipWaiting())
  );
});

self.addEventListener('activate',e=>{
  e.waitUntil(
    caches.keys()
      .then(keys=>Promise.all(keys.filter(k=>k!==C&&k!==QC&&k!==AC&&k!==TC).map(k=>caches.delete(k))))
      .then(()=>self.clients.claim())
  );
});

/* Recitations: if the file was downloaded, play it from the phone (answering "Range" requests, which audio players use to
   skip around inside a file); otherwise just pass the request on to the audio server. */
const AUDIO_HOSTS=['audio.qurancdn.com','audio-cdn.tarteel.ai','download.quranicaudio.com'];
async function audioResponse(req){
  let hit=null;
  try{const cache=await caches.open(AC);hit=await cache.match(req.url)}catch(_){}
  if(!hit)return fetch(req);
  const range=req.headers.get('range');
  if(!range)return hit;
  const blob=await hit.blob(),size=blob.size;
  const m=/bytes=(\d*)-(\d*)/.exec(range);
  if(!m)return hit;
  let start,end;
  if(m[1]===''&&m[2]!==''){start=Math.max(0,size-Number(m[2]));end=size-1}
  else{start=Number(m[1]||0);end=m[2]===''?size-1:Math.min(Number(m[2]),size-1)}
  if(start>=size||start>end)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}});
  return new Response(blob.slice(start,end+1),{status:206,headers:{
    'Content-Type':hit.headers.get('Content-Type')||'audio/mpeg','Content-Length':String(end-start+1),
    'Content-Range':'bytes '+start+'-'+end+'/'+size,'Accept-Ranges':'bytes'}});
}

self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const url=new URL(e.request.url);
  if(AUDIO_HOSTS.includes(url.hostname)){e.respondWith(audioResponse(e.request));return}
  if(url.origin!==self.location.origin)return;

  // Qur'an text, translations and fonts never change: use the saved copy first,
  // so the large files download only once and then work offline.
  if(/\/(data\/quran|data\/audio|fonts)\//.test(url.pathname)){
    e.respondWith(caches.open(QC).then(async cache=>{
      const hit=await cache.match(e.request);
      if(hit)return hit;
      const res=await fetch(e.request);
      if(res&&res.status===200)cache.put(e.request,res.clone()).catch(()=>{});
      return res;
    }));
    return;
  }

  e.respondWith((async()=>{
    const cache=await caches.open(C);
    const network=fetch(e.request).then(res=>{
      if(res&&res.status===200&&res.type==='basic')cache.put(e.request,res.clone()).catch(()=>{});
      return res;
    });
    const fromCache=()=>cache.match(e.request,{ignoreSearch:e.request.mode==='navigate'})
      .then(hit=>hit||(e.request.mode==='navigate'?cache.match('./index.html'):undefined));
    try{
      const timeout=new Promise((_,rej)=>setTimeout(()=>rej(new Error('slow')),NET_TIMEOUT_MS));
      return await Promise.race([network,timeout]);
    }catch(err){
      const hit=await fromCache();
      if(hit){network.catch(()=>{});return hit}
      try{return await network}catch(_){return Response.error()}
    }
  })());
});
