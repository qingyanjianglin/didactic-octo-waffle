const assert=require('node:assert/strict'),fs=require('node:fs'),{chromium}=require('playwright-core'),create=require('./creator-test.cjs')
const base='http://127.0.0.1:8449/v49/',errors=[]
fs.mkdirSync('proof',{recursive:true})
async function qa(browser,v){
 const page=await browser.newPage({viewport:{width:1440,height:810},locale:'zh-CN',serviceWorkers:'block'})
 page.setDefaultTimeout(5200)
 const snap=async n=>{await page.waitForTimeout(185);await page.screenshot({path:'proof/'+n+'.jpg',type:'jpeg',quality:85,timeout:4500})}
 const evalPage=(fn,args)=>page.evaluate(fn,args)
 const wait=ms=>page.waitForTimeout(ms)
 const key=k=>page.keyboard.press(k)
 const want=(fn,ms=6500)=>page.waitForFunction(fn,null,{timeout:ms})
 page.on('pageerror',e=>{if(errors.length<4)console.error('RUNTIME',e.stack);errors.push(e.message)})
 page.on('response',r=>{if(r.status()>=400)console.log('HTTP',r.status(),r.url())})
 // Only this test browser receives the instrumentation. Production files remain untouched.
 await page.route('**/blood28.js*',async route=>{
  const response=await route.fetch(),s=await response.text()
  const marker='frame(performance.now());if(Array.isArray(story37))'
  assert(s.includes(marker))
  await route.fulfill({response,body:s.replace(marker,`window.probe={hero,room,m,get list(){return cast},get near(){return near?.local||near?.name},get now(){return clock},get rest(){return rest49},get xp(){return state.build22?.xp||0},get duel(){return duel49},get walk(){return V},get fish(){return count36(1)},get status(){return {x:hero.x,y:hero.y,room,viewing,talking,near:this.near,duel:!!duel49,qi:m.qi48,clock}},place(r,x,y){if(room===r){hero.x=x;hero.y=y;return} q.mem.room34=r;q.x=x;q.y=y;enter()}};`+marker)})
 })
 const nearby=async (r,x,y)=>{await evalPage(([a,b,c])=>probe.place(a,b,c),[r,x,y]);await wait(400)}
 async function advance(){
   const more=page.locator('.answers32:visible button').filter({hasText:/^继续\s*›/})
   for(let j=0;j<10&&await more.count();j++){await more.first().click();await wait(80)}
 }
 async function answer(label){await advance();await page.locator('.answers32:visible button').filter({hasText:label}).first().click()}
 const info=()=>evalPage(()=>probe.status)
 try{
  await page.goto(base)
  console.log('TITLE',await page.title())
  if(v===0)await snap('title')
  await create(page,v===2?0:v,v===2?async()=>{}:snap)
  await wait(450)
  console.log('OPEN',v,await info())
  if(!v){
   await snap('plaza')
   await page.setViewportSize({width:852,height:393})
   await snap('touch-landscape')
   await page.setViewportSize({width:1440,height:810});await wait(230)
   await page.locator('.world32 .right48 [aria-label="武魂"]').click()
   await snap('soul')
   await key('Escape')
   assert(!(await info()).viewing)
   await page.locator('.world32 .right48 [aria-label="背包"]').click()
   assert((await info()).viewing)
   await key('Escape')
   await page.locator('.world32 .quest48').first().click()
   assert((await info()).viewing)
   await key('Escape')
   console.log('MENU OK')
   const x=(await info()).x
   await page.keyboard.down('a')
   try{await want(()=>probe.hero.x<1896)}finally{await page.keyboard.up('a')}
   await wait(200);assert((await info()).x<x);console.log('WALK',await info())
   await key('e');await want(()=>probe.status.talking)
   await snap('doctor')
   await key('ArrowDown');await key('Enter');await wait(180)
   console.log('TALK',await info(),await page.locator('.say32').textContent())
   if((await info()).talking)await key('Escape')
   const xp=await evalPage(()=>probe.xp)
   await page.keyboard.down('m');try{await want(()=>!!probe.rest)}finally{await page.keyboard.up('m')}
   await want(()=>probe.rest?.count>0,12000);await snap('meditate')
   assert((await evalPage(()=>probe.xp))>xp);await key('Escape')
   await want(()=>!probe.rest)
   console.log('MEDITATION OK',await info())
   const path=await evalPage(()=>[[1964,538,2880,880],[826,820,2200,872],[1964,538,2940,492]].map(([x,y,u,v])=>probe.walk.route(0,[x,y],[u,v])))
   console.log('ROUTES',JSON.stringify(path));assert(path.every(q=>q?.length>1))
   await page.locator('.world32 .place32').first().click();await snap('map')
   await key('Escape')
  }
  if(v===2){
   async function toward(k,test){
    await page.keyboard.down(k)
    try{await want(test,10000)}finally{await page.keyboard.up(k)}
    await wait(260)
   }
   await toward('d',()=>probe.hero.x>2402)
   await toward('s',()=>probe.hero.y>856)
   await toward('a',()=>probe.hero.x<2235)
   console.log('BANK WALK',await info())
   await key('e');await answer('绕岸到下游捡')
   await toward('d',()=>probe.hero.x>2855)
   await snap('reeds');await key('e')
   await answer('弯腰捡起')
   assert.equal(await evalPage(()=>probe.m.lift49),3)
   await key('Escape')
   await key('g');await page.locator('.atlas46').waitFor();await key('Escape')
   await key('c');await page.locator('.profile46').waitFor();await key('Escape')
   await key('b');await want(()=>probe.status.viewing);await key('Escape')
   await page.reload()
   await page.locator('.titleCard .choices button').filter({hasText:'继续上次进度'}).first().click()
   await want(()=>window.probe?.m.lift49===3)
   assert.equal(await evalPage(()=>probe.m.reed49),2)
   console.log('RIVER WALK & SAVE OK',await info())
   return
  }
  await nearby(0,2210,871);await key('e')
  await advance();await snap('basket-'+v)
  await answer(v?'搬开横木':'蓝银草')
  assert.equal(await evalPage(()=>probe.m.lift49),v?2:1)
  await wait(205);await snap('lift-'+v);await wait(550)
  await key('Escape')
  await nearby(0,1830,543);await key('e')
  await answer('归还药篓')
  assert.equal(await evalPage(()=>probe.m.reed49),3)
  await key('Escape')
  console.log('BASKET OK',v)
  if(!v){
   await nearby(0,2510,874)
   await snap('rice')
   await key('e')
   await page.waitForSelector('canvas.river49')
   const fish=await evalPage(()=>probe.fish)
   const phase=kind=>page.locator('canvas.river49[data-phase="'+kind+'"]').waitFor({timeout:13000})
   await key('Space');await phase('wait')
   await page.locator('canvas.river49').click()
   assert.equal(await evalPage(()=>probe.fish),fish)
   await page.locator('canvas.river49').click()
   await phase('wait');await snap('waiting')
   await phase('bite');await key('Space');await phase('land')
   await snap('land')
   assert((await evalPage(()=>probe.fish))>fish)
   await key('Escape');console.log('FISH OK',await info())
  }
  await nearby(9,620,353)
  console.log('HALL',await info())
  await key('f');await want(()=>!!probe.duel)
  await key('l')
  await wait(100);await snap('spar-'+v)
  const res=await evalPage(()=>({casts:probe.duel.casts,hits:probe.duel.hits,skill:probe.duel.soul.skill,damage:probe.duel.damage,qi:probe.m.qi48}))
  assert.equal(res.casts,1);console.log('DUEL',v,res)
  await want(()=>probe.duel?.aim>0&&probe.duel.aim<.29,9500);await key('i');await wait(380)
  await key('j');await wait(460);await key('k');await wait(410)
  for(let j=0;j<17&&await evalPage(()=>!!probe.duel);j++){
    let action=await evalPage(()=>probe.duel?.aim>0&&probe.duel.aim<.29?'i':probe.duel&&!probe.duel.skill?'l':'j')
    await key(action);await wait(325)
  }
  if(await evalPage(()=>!!probe.duel))await key('Escape')
  await want(()=>probe.status.talking);await snap('after-'+v)
  assert.equal((await info()).room,9)
  console.log('SAME ROOM',await info(),await page.locator('.say32').textContent())
  await answer('接着聊');assert((await info()).talking);await key('Escape')
  if(!v){
   await nearby(7,586,510)
   let n=await evalPage(()=>{const a=probe.list.find(a=>a.resident&&a.i===6);return a&&[a.x,a.y]})
   if(n){await nearby(7,n[0],n[1]+36);await key('e');await wait(240);await advance();await snap('inn')
    console.log('INN',await info(),await page.locator('.answers32').innerText())
    await answer('往来')
    await page.getByRole('button',{name:/出言挑衅/}).first().click()
    await advance();await page.getByRole('button',{name:/继续挑衅/}).first().click()
    await wait(230);await snap('rumor')
    console.log('REPUTATION',await evalPage(()=>({source:probe.m.source49,reach:probe.m.reach49})))
    assert(await evalPage(()=>probe.m.source49===7));await key('Escape')
    await nearby(0,1837,549);await key('e');await wait(180);await snap('heard')
    console.log('HEARD',await page.locator('.answers32').textContent())
    await answer('掌柜的事');await advance();await snap('village-gossip')
    await key('Escape')
   }
  }
  assert(await evalPage(()=>!!localStorage.getItem('wutong-world-bell25-v49')))
  console.log('FINISH',v,await info())
 }catch(e){
  console.log('FAIL',v,String(e.stack).slice(0,1450))
  console.log('VISIBLE',await evalPage(()=>[document.body.dataset.mode,window.probe?.status,document.body.innerText.slice(0,520)]).catch(()=>null))
  await snap('failure-'+v).catch(()=>{});errors.push(String(e))
 }finally{await page.close()}
}
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--no-sandbox','--disable-dev-shm-usage']})
 try{await Promise.all([qa(browser,0),qa(browser,1)]);await qa(browser,2)}finally{await browser.close()}
 assert.equal(errors.length,0,errors.slice(0,4).join('\n'));console.log('V49 PASS')
})().catch(e=>{console.error(e);process.exitCode=1})
