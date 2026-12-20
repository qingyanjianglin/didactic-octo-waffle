'use strict';
// Injected lists describe one immutable release. No account, backup or other origin is cached.
const release="001f671bb1cb16",files=["academy.webp", "action22.js", "actor-champion.webp", "actor-hero.webp", "actor-lan.webp", "actor-lu.webp", "actor-mentor.webp", "actor-qiu.webp", "actor-trial.webp", "actor-yin.webp", "appearance22.css", "appearance22.js", "arena.webp", "arena22.css", "arena22.js", "ascent.js", "beast-0.webp", "beast-1.webp", "beast-2.webp", "beast-3.webp", "beast-4.webp", "beast-5.webp", "birth16.js", "bridge22.js", "build22.css", "build22.js", "cache22.js", "campus0.webp", "campus1.webp", "campus2.webp", "campus3.webp", "campus4.webp", "campus5.webp", "campus6.webp", "campus7.webp", "cast-hall.webp", "cast-sky.webp", "cast-star.webp", "cast-village.webp", "chronicle23-data.js", "chronicle23.css", "chronicle23.js", "clans.js", "continent.webp", "cover22.webp", "divine23.webp", "dlportrait-0.webp", "dlportrait-1.webp", "dlportrait-2.webp", "dlportrait-3.webp", "dlportrait-4.webp", "dlportrait-5.webp", "dlportrait-6.webp", "dlportrait-7.webp", "dojo18.js", "encounter.css", "encounter.js", "eras.js", "expansion.js", "explore22.css", "explore22.js", "falcon.webp", "field-crossing.webp", "field-cupCity.webp", "field-forest.webp", "field-gorge.webp", "field-hall.webp", "field-sky.webp", "field-star.webp", "field-village.webp", "figure-0.webp", "figure-1.webp", "figure-2.webp", "figure-3.webp", "figure-4.webp", "figure-5.webp", "figure-6.webp", "figure-7.webp", "fox22.webp", "frontier.css", "frontier.js", "gait.js", "game.js", "gorge.js", "gorge.webp", "home18.css", "home18.js", "icon-180.png", "icon-192.png", "icon-512.png", "index.html", "ink-0.webp", "ink-1.webp", "ink-10.webp", "ink-11.webp", "ink-12.webp", "ink-13.webp", "ink-14.webp", "ink-15.webp", "ink-2.webp", "ink-3.webp", "ink-4.webp", "ink-5.webp", "ink-6.webp", "ink-7.webp", "ink-8.webp", "ink-9.webp", "ink17.css", "ink17.js", "interior-0.webp", "interior-1.webp", "interior-2.webp", "interior-3.webp", "interior-4.webp", "interior-5.webp", "interior-6.webp", "interior-7.webp", "interior-8.webp", "journey.css", "journey16.css", "land-0.webp", "land-1.webp", "land-2.webp", "land-3.webp", "land-4.webp", "land-5.webp", "land-6.webp", "land-7.webp", "landscape.css", "league.js", "manifest.webmanifest", "mist.webp", "moon-field22.webp", "moon22.js", "myth-00.webp", "myth-01.webp", "myth-02.webp", "myth-03.webp", "myth-04.webp", "myth-05.webp", "myth-06.webp", "myth-07.webp", "myth-08.webp", "myth-09.webp", "myth-10.webp", "myth-100.webp", "myth-101.webp", "myth-102.webp", "myth-103.webp", "myth-104.webp", "myth-105.webp", "myth-106.webp", "myth-107.webp", "myth-108.webp", "myth-109.webp", "myth-11.webp", "myth-110.webp", "myth-111.webp", "myth-112.webp", "myth-113.webp", "myth-114.webp", "myth-115.webp", "myth-116.webp", "myth-117.webp", "myth-118.webp", "myth-119.webp", "myth-12.webp", "myth-13.webp", "myth-14.webp", "myth-15.webp", "myth-16.webp", "myth-17.webp", "myth-18.webp", "myth-19.webp", "myth-20.webp", "myth-21.webp", "myth-22.webp", "myth-23.webp", "myth-24.webp", "myth-25.webp", "myth-26.webp", "myth-27.webp", "myth-28.webp", "myth-29.webp", "myth-30.webp", "myth-31.webp", "myth-32.webp", "myth-33.webp", "myth-34.webp", "myth-35.webp", "myth-36.webp", "myth-37.webp", "myth-38.webp", "myth-39.webp", "myth-40.webp", "myth-41.webp", "myth-42.webp", "myth-43.webp", "myth-44.webp", "myth-45.webp", "myth-46.webp", "myth-47.webp", "myth-48.webp", "myth-49.webp", "myth-50.webp", "myth-51.webp", "myth-52.webp", "myth-53.webp", "myth-54.webp", "myth-55.webp", "myth-56.webp", "myth-57.webp", "myth-58.webp", "myth-59.webp", "myth-60.webp", "myth-61.webp", "myth-62.webp", "myth-63.webp", "myth-64.webp", "myth-65.webp", "myth-66.webp", "myth-67.webp", "myth-68.webp", "myth-69.webp", "myth-70.webp", "myth-71.webp", "myth-72.webp", "myth-73.webp", "myth-74.webp", "myth-75.webp", "myth-76.webp", "myth-77.webp", "myth-78.webp", "myth-79.webp", "myth-80.webp", "myth-81.webp", "myth-82.webp", "myth-83.webp", "myth-84.webp", "myth-85.webp", "myth-86.webp", "myth-87.webp", "myth-88.webp", "myth-89.webp", "myth-90.webp", "myth-91.webp", "myth-92.webp", "myth-93.webp", "myth-94.webp", "myth-95.webp", "myth-96.webp", "myth-97.webp", "myth-98.webp", "myth-99.webp", "myths.css", "myths.js", "narrative22.css", "narrative22.js", "notting.webp", "opening.css", "opening.js", "origin.js", "pack22.css", "pack22.js", "pocket.css", "polish22.css", "portrait-0.webp", "portrait-1.webp", "portrait-2.webp", "portrait-3.webp", "portrait-4.webp", "portrait-5.webp", "portrait-6.webp", "portrait-7.webp", "realm.css", "realm.js", "relics16.js", "rhino.webp", "roam.js", "saves.js", "score-clash-defiant.mp3", "score-eastern-thought.mp3", "score-eastminster.mp3", "score-five-armies.mp3", "score-temple-of-the-manes.mp3", "score-the-descent.mp3", "skills17.js", "skirmish.js", "sound.js", "spirit-bell.webp", "spirit-blade.webp", "spirit-kite.webp", "spirit-s0.webp", "spirit-s1.webp", "spirit-s10.webp", "spirit-s11.webp", "spirit-s12.webp", "spirit-s13.webp", "spirit-s14.webp", "spirit-s15.webp", "spirit-s16.webp", "spirit-s17.webp", "spirit-s18.webp", "spirit-s19.webp", "spirit-s2.webp", "spirit-s20.webp", "spirit-s21.webp", "spirit-s22.webp", "spirit-s23.webp", "spirit-s24.webp", "spirit-s25.webp", "spirit-s26.webp", "spirit-s27.webp", "spirit-s28.webp", "spirit-s29.webp", "spirit-s3.webp", "spirit-s30.webp", "spirit-s31.webp", "spirit-s4.webp", "spirit-s5.webp", "spirit-s6.webp", "spirit-s7.webp", "spirit-s8.webp", "spirit-s9.webp", "spirit-shield.webp", "spirit-spear.webp", "spirit-vine.webp", "story.js", "stride-0.webp", "stride-1.webp", "stride-10.webp", "stride-11.webp", "stride-12.webp", "stride-13.webp", "stride-14.webp", "stride-15.webp", "stride-16.webp", "stride-17.webp", "stride-18.webp", "stride-19.webp", "stride-2.webp", "stride-3.webp", "stride-4.webp", "stride-5.webp", "stride-6.webp", "stride-7.webp", "stride-8.webp", "stride-9.webp", "tactics16.js", "talents.js", "valley.webp", "valley14.webp", "vista-hall.webp", "vista-sky.webp", "vista-star.webp", "vista-village.webp", "vocations.js", "world.js", "years.js"];
const prefix='wutong-22:'+self.registration.scope+':',name=prefix+release;
const base=self.registration.scope;
const assets=files.map(path=>new URL(path,base).href),known=new Set(assets);
const core=assets.filter(path=>!/\.(webp|png|mp3)$/.test(path)||/\/(cover22|valley14|icon-192|vista-village)\./.test(path));
const rootPage=new URL('index.html',base).href;
async function add(cache,urls,progress){
 let count=0;
 for(let i=0;i<urls.length;i+=6){
  const batch=urls.slice(i,i+6);
  await Promise.all(batch.map(async url=>{
   if(!await cache.match(url)){
    const response=await fetch(new Request(url,{cache:'reload',credentials:'same-origin'}));
    if(response.status!==200||response.redirected)throw Error('missing '+url);
    if(url!==rootPage&&/text\/html/i.test(response.headers.get('Content-Type')||''))throw Error('Unexpected HTML');
    await cache.put(url,response)
   }
   count++
  }));
  if(progress)progress(count)
 }
}
self.addEventListener('install',ev=>ev.waitUntil((async()=>{
 try{
  await add(await caches.open(name),core);
  await self.skipWaiting()
 }catch(e){await caches.delete(name);throw e}
})()));
self.addEventListener('activate',ev=>ev.waitUntil((async()=>{
 await self.clients.claim();
 const keys=await caches.keys();
 for(const key of keys)if(key!==name&&key.startsWith(prefix))await caches.delete(key);
 // Remove the unscoped V18 cache only when its own root is this game.
 if(keys.includes('wutong-world-18.0')){
  const legacy=await caches.open('wutong-world-18.0');
  if(await legacy.match(rootPage))await caches.delete('wutong-world-18.0');
 }
})()));
self.addEventListener('message',ev=>{
 const port=ev.ports[0],cmd=ev.data?.cmd;
 if(!port||!['status','all'].includes(cmd))return;
 ev.waitUntil((async()=>{
  const reply=(have,flags={})=>port.postMessage({version:23,total:assets.length,have,...flags});
  try{
   const cache=await caches.open(name);
   if(cmd==='all')await add(cache,assets,n=>reply(n));
   const saved=(await cache.keys()).filter(req=>known.has(req.url));
   reply(saved.length,{done:true})
  }catch(e){reply(0,{error:true})}
 })())
});
async function partial(saved,range){
 const data=await saved.blob(),n=data.size;
 const m=/^bytes=(\d*)-(\d*)$/i.exec(range);
 const invalid=()=>new Response(null,{status:416,headers:{'Content-Range':'bytes */'+n}});
 if(!m||!m[1]&&!m[2])return invalid();
 const a=m[1]?+m[1]:Math.max(0,n-Number(m[2])),b=m[1]&&m[2]?Math.min(n-1,+m[2]):n-1;
 if(a>b||a>=n||a<0)return invalid();
 return new Response(data.slice(a,b+1),{status:206,headers:{
  'Content-Type':saved.headers.get('Content-Type')||'audio/mpeg','Content-Length':String(b-a+1),
  'Content-Range':'bytes '+a+'-'+b+'/'+n,'Accept-Ranges':'bytes'
 }})
}
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET')return;
 const url=new URL(req.url);url.search='';url.hash='';
 const key=url.href===base?rootPage:url.href;
 if(!known.has(key))return;
 event.respondWith((async()=>{
  const cache=await caches.open(name),saved=await cache.match(key);
  const range=req.headers.get('Range');
  if(saved)return range?partial(saved,range):saved;
  const r=await fetch(req);
  if(!range&&r.status===200&&!r.redirected&&!key.endsWith('.mp3')&&!/text\/html/i.test(r.headers.get('Content-Type')||'')){
   try{await cache.put(key,r.clone())}catch{}
  }
  return r
 })());
});
