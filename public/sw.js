'use strict';
const version='wutong-world-18.0';
const files=['spirit-bell.webp','spirit-blade.webp','spirit-kite.webp','spirit-s0.webp','spirit-s1.webp','spirit-s10.webp','spirit-s11.webp','spirit-s12.webp','spirit-s13.webp','spirit-s14.webp','spirit-s15.webp','spirit-s16.webp','spirit-s17.webp','spirit-s18.webp','spirit-s19.webp','spirit-s2.webp','spirit-s20.webp','spirit-s21.webp','spirit-s22.webp','spirit-s23.webp','spirit-s24.webp','spirit-s25.webp','spirit-s26.webp','spirit-s27.webp','spirit-s28.webp','spirit-s29.webp','spirit-s3.webp','spirit-s30.webp','spirit-s31.webp','spirit-s4.webp','spirit-s5.webp','spirit-s6.webp','spirit-s7.webp','spirit-s8.webp','spirit-s9.webp','spirit-shield.webp','spirit-spear.webp','spirit-vine.webp','home18.css','home18.js','dojo18.js','land-4.webp','land-5.webp','land-6.webp','land-7.webp','skills17.js','ink17.js','ink17.css','myth-100.webp','myth-101.webp','myth-102.webp','myth-103.webp','myth-104.webp','myth-105.webp','myth-106.webp','myth-107.webp','myth-108.webp','myth-109.webp','myth-110.webp','myth-111.webp','myth-112.webp','myth-113.webp','myth-114.webp','myth-115.webp','myth-116.webp','myth-117.webp','myth-118.webp','myth-119.webp','ink-0.webp','ink-1.webp','ink-10.webp','ink-11.webp','ink-12.webp','ink-13.webp','ink-14.webp','ink-15.webp','ink-2.webp','ink-3.webp','ink-4.webp','ink-5.webp','ink-6.webp','ink-7.webp','ink-8.webp','ink-9.webp','land-0.webp','land-1.webp','land-2.webp','land-3.webp','relics16.js','tactics16.js','birth16.js','journey16.css','portrait-0.webp','portrait-1.webp','portrait-2.webp','portrait-3.webp','portrait-4.webp','portrait-5.webp','portrait-6.webp','portrait-7.webp','stride-12.webp','stride-13.webp','stride-14.webp','stride-15.webp','stride-16.webp','stride-17.webp','stride-18.webp','stride-19.webp','myth-40.webp','myth-41.webp','myth-42.webp','myth-43.webp','myth-44.webp','myth-45.webp','myth-46.webp','myth-47.webp','myth-48.webp','myth-49.webp','myth-50.webp','myth-51.webp','myth-52.webp','myth-53.webp','myth-54.webp','myth-55.webp','myth-56.webp','myth-57.webp','myth-58.webp','myth-59.webp','myth-60.webp','myth-61.webp','myth-62.webp','myth-63.webp','myth-64.webp','myth-65.webp','myth-66.webp','myth-67.webp','myth-68.webp','myth-69.webp','myth-70.webp','myth-71.webp','myth-72.webp','myth-73.webp','myth-74.webp','myth-75.webp','myth-76.webp','myth-77.webp','myth-78.webp','myth-79.webp','myth-80.webp','myth-81.webp','myth-82.webp','myth-83.webp','myth-84.webp','myth-85.webp','myth-86.webp','myth-87.webp','myth-88.webp','myth-89.webp','myth-90.webp','myth-91.webp','myth-92.webp','myth-93.webp','myth-94.webp','myth-95.webp','myth-96.webp','myth-97.webp','myth-98.webp','myth-99.webp','encounter.css','gait.js','encounter.js','stride-0.webp','stride-1.webp','stride-2.webp','stride-3.webp','stride-4.webp','stride-5.webp','stride-6.webp','stride-7.webp','stride-8.webp','stride-9.webp','stride-10.webp','stride-11.webp','years.js','vocations.js','talents.js','roam.js','journey.css','valley14.webp','frontier.js','clans.js','skirmish.js','frontier.css','figure-0.webp','figure-1.webp','figure-2.webp','figure-3.webp','figure-4.webp','figure-5.webp','figure-6.webp','figure-7.webp','interior-0.webp','interior-1.webp','interior-2.webp','interior-3.webp','interior-4.webp','interior-5.webp','interior-6.webp','interior-7.webp','interior-8.webp','actor-champion.webp','actor-hero.webp','actor-lan.webp','actor-lu.webp','actor-mentor.webp','actor-qiu.webp','actor-trial.webp','actor-yin.webp','ascent.js','beast-0.webp','beast-1.webp','beast-2.webp','beast-3.webp','beast-4.webp','beast-5.webp','field-crossing.webp','field-cupCity.webp','field-forest.webp','field-gorge.webp','field-hall.webp','field-sky.webp','field-star.webp','field-village.webp','realm.css','realm.js',
 'myths.js', 'myths.css', 'myth-00.webp', 'myth-01.webp', 'myth-02.webp', 'myth-03.webp', 'myth-04.webp', 'myth-05.webp', 'myth-06.webp', 'myth-07.webp', 'myth-08.webp', 'myth-09.webp', 'myth-10.webp', 'myth-11.webp', 'myth-12.webp', 'myth-13.webp', 'myth-14.webp', 'myth-15.webp', 'myth-16.webp', 'myth-17.webp', 'myth-18.webp', 'myth-19.webp', 'myth-20.webp', 'myth-21.webp', 'myth-22.webp', 'myth-23.webp', 'myth-24.webp', 'myth-25.webp', 'myth-26.webp', 'myth-27.webp', 'myth-28.webp', 'myth-29.webp', 'myth-30.webp', 'myth-31.webp', 'myth-32.webp', 'myth-33.webp', 'myth-34.webp', 'myth-35.webp', 'myth-36.webp', 'myth-37.webp', 'myth-38.webp', 'myth-39.webp','expansion.js', 'campus0.webp', 'campus1.webp', 'campus2.webp', 'campus3.webp', 'campus4.webp', 'campus5.webp', 'campus6.webp', 'campus7.webp',
 './','index.html','landscape.css','game.js','world.js','league.js','continent.webp','gorge.js','saves.js','story.js','eras.js','manifest.webmanifest',
 'vista-hall.webp','vista-star.webp','vista-sky.webp','vista-village.webp',
 'cast-hall.webp','cast-star.webp','cast-sky.webp','cast-village.webp','origin.js','opening.js','opening.css','sound.js','wander.mp3','duel.mp3','icon-180.png','icon-192.png','icon-512.png','academy.webp','arena.webp','falcon.webp','gorge.webp','mist.webp','notting.webp','rhino.webp','valley.webp'];
self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(version);
    // Keep installation atomic from the player's point of view. The previous
    // worker remains active if any batch cannot be populated.
    for(let i=0;i<files.length;i+=14){
      const batch=files.slice(i,i+14).map(path=>new Request(path,{cache:'reload'}));
      await cache.addAll(batch)
    }
    await self.skipWaiting()
  })());
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    for(const name of await caches.keys())if(name.startsWith('wutong-world-')&&name!==version)await caches.delete(name);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch',event=>{
  const url=new URL(event.request.url);
  if(event.request.method!=='GET'||url.origin!==self.location.origin)return;
  event.respondWith((async()=>{
    const cache=await caches.open(version);
    const saved=await cache.match(event.request,{ignoreSearch:true});
    if(saved)return saved;
    if(event.request.mode==='navigate')return (await cache.match('./'))||fetch(event.request);
    return fetch(event.request);
  })());
});
