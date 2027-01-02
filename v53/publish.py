"""Only the current game can be launched. Never copy the historical release tree."""
import shutil,sys
from pathlib import Path
source,dest=map(Path,sys.argv[1:3])
assert not dest.exists()
assert 'V53</title>' in (source/'index.html').read_text()
assert not list(source.glob('folk32-*.webp')) and not list(source.glob('hero32-*.webp'))
shutil.copytree(source,dest/'play')
(dest/'.nojekyll').touch()
url='/didactic-octo-waffle/play/'
jump=f'''<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>大陆神途</title>
<meta name="viewport" content="width=device-width,initial-scale=1">
<script>location.replace("{url}"+location.hash)</script>
<meta http-equiv="refresh" content="0;url={url}">
<body style="background:#142921;color:#ffe8b9;text-align:center;padding:30vh 5vw"><a style="color:inherit" href="{url}">进入新版大陆神途</a></body></html>'''
# Retire obsolete offline workers just within the game's own old scopes.
# Don't clear player saves, user music, other sites or other apps' caches.
retire="""self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 const scope=self.registration.scope,game=new URL('/didactic-octo-waffle/play/',scope).href;
 await self.clients.claim();
 const pages=await self.clients.matchAll({type:'window'});
 await self.registration.unregister();
 for(const page of pages){
   const u=new URL(page.url);
   if(page.url.startsWith(scope)&&!page.url.startsWith(game)&&
     /^\\/didactic-octo-waffle\\/(?:v[0-9.]+\\/)?(?:index\\.html|v[0-9.]+\\.html)?$/.test(u.pathname))
     await page.navigate(game+u.hash).catch(()=>{})
 }
})()));
"""
for item in ['','v31','v44','v45','v46','v47','v47.1','v48','v48.1','v48.2','v48.3','v49','v50','v51','v52','v53']:
 folder=dest/item
 folder.mkdir(exist_ok=True)
 (folder/'index.html').write_text(jump)
 if item!='v53':(folder/'sw.js').write_text(retire)
for filename in ['404.html','v31.html']:(dest/filename).write_text(jump)
for f in dest.rglob('*'):
 if f.is_file() and 'play' not in f.relative_to(dest).parts:
  assert f.suffix in ('.html','.js') and f.read_text() in (jump,retire) or f.name=='.nojekyll'
print('Current game only. All other HTML pages point to',url)
