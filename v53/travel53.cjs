// Click / keyboard journey through the published game. Read autosaves and canvas
// source regions to verify movement, loading and persistence without editing the game.
const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright-core')
const base=process.argv[2]||'http://127.0.0.1:8450/v53/', live=base.startsWith('https:')
const mkdir=()=>fs.mkdirSync('proof',{recursive:true}); mkdir()
// Only a local disposable profile is seeded beside the western territories.
async function contest(b,db){
 assert(!live)
 const p=await b.newPage({viewport:{width:1440,height:810},locale:'zh-CN',serviceWorkers:'block'})
 const errors=[],key='wutong-world-bell25-v53'
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)})
 p.setDefaultTimeout(18000)
 const q=db.slots[db.active].auto.water32,d=q.forest50
 Object.assign(d,{seed:3,down:[],scars:{},clocks:Array(315).fill(0)})
 q.x=1456;q.y=10853
 const snap=n=>p.screenshot({path:'proof/dispute-'+n+'.jpg',quality:87})
 try{
  await p.addInitScript(([k,v])=>localStorage.setItem(k,v),[key,JSON.stringify(db)])
  await p.goto(base,{waitUntil:'domcontentloaded'})
  await p.locator('.titleCard .choices button').filter({hasText:'继续上次进度'}).first().click()
  await p.locator('.depth50.close50').filter({hasText:'雷喙鸦'}).waitFor()
  await p.keyboard.press('e')
  await p.locator('.survey50').filter({hasText:'领兽'}).waitFor()
  await snap('lure')
  await p.locator('.answers32 button').filter({hasText:'引离领地'}).click()
  await p.keyboard.down('w')
  try{
   await p.waitForFunction(k=>{
    const db=JSON.parse(localStorage.getItem(k)),q=db.slots[db.active].auto.water32;
    return q.y<9050&&q.forest50.scars[6]?.[2]<9060
   },key,{timeout:60000})
  }finally{await p.keyboard.up('w')}
  await p.waitForTimeout(3600);await snap('contest')
  await p.waitForFunction(k=>{
   const db=JSON.parse(localStorage.getItem(k)),d=db.slots[db.active].auto.water32.forest50
   return [6,7].some(i=>d.down.includes(i)&&d.scars[13-i]?.[3]===1&&d.scars[13-i]?.[0]<1)
  },key,{timeout:60000})
  await snap('wounded')
  assert.deepEqual(errors,[])
  console.log('Territory invasion, live pursuit, two bosses and wounded survivor PASS')
 }catch(e){await snap('failure').catch(()=>{});console.error((await p.locator('body').innerText()).slice(-400));throw e}
 finally{await p.close()}
}
async function journey(b,compact){
 const label=compact?'mobile':'desktop'
 const p=await b.newPage({viewport:compact?{width:844,height:390}:{width:1440,height:810},hasTouch:compact,locale:'zh-CN',serviceWorkers:'block'})
 p.setDefaultTimeout(live?28000:14000)
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.log('RUNTIME',e.stack)})
 const cap=async name=>p.screenshot({path:'proof/'+label+'-'+name+'.jpg',quality:84})
 const wait=ms=>p.waitForTimeout(ms)
 const btn=key=>p.locator('[data-act="'+key+'"]')
 const click=async e=>compact?e.tap():e.click()
 const play=async k=>click(btn(k))
 const start=()=>click(p.locator('.titleCard .choices button').filter({hasText:'继续上次进度'}).first())
 const auto=()=>p.evaluate(()=>{const d=JSON.parse(localStorage.getItem('wutong-world-bell25-v53')),a=d.slots[d.active].auto,q=a.water32;return {x:q.x,y:q.y,map:q.map,seed:q.forest50?.seed,name:a.birth.knack,stats:a.birth.stats}})
 const ready=()=>p.locator('.world32 .bottom48').waitFor({state:'visible'})
 const at=(map,x)=>p.waitForFunction(([i,n])=>{const d=JSON.parse(localStorage.getItem('wutong-world-bell25-v53')),q=d.slots[d.active].auto.water32;return q.map===i&&q.x>=n},[map,x],{timeout:125000})
 const hold=async (k,until)=>{await p.keyboard.down(k);try{await until()}finally{await p.keyboard.up(k)}}
 try{
  if(live){
   const old=new URL('../v52/',base).href
   await p.goto(old,{waitUntil:'commit',timeout:55000})
   await p.waitForURL(base,{waitUntil:'domcontentloaded',timeout:55000})
   assert.match(await p.title(),/V53$/)
   console.log('Old bookmark opened the current game at',p.url())
  }else await p.goto(base,{waitUntil:'domcontentloaded',timeout:55000})
  await click(p.locator('.titleCard .choices button').filter({hasText:'开始旅程'}).first())
  await play('book');await p.locator('.atlas49 input').fill('蓝银草');await play('soul/plain29-16');await play('confirm')
  await play('tab/2')
  const fits=await p.locator('.presets49').evaluate(el=>{
   const box=el.parentNode.getBoundingClientRect()
   return el.getBoundingClientRect().bottom<=box.bottom+1
  })
  assert(fits,'Show all eight stats and presets without scrolling')
  await play('path/2');await cap('stats')
  await play('tab/7');await play('filter/7');await play('gift/60');await cap('trait')
  await play('start');await ready();await wait(320);await cap('village')
  assert.equal((await auto()).name,60);assert.equal((await auto()).stats.length,8)
  await click(p.locator('.travel48'))
  // Walk the road, no internal function calls or coordinates injected.
  await hold('d',()=>p.locator('.pin46').filter({hasText:'星斗大森林'}).waitFor({state:'visible',timeout:65000}))
  await cap('map');await click(p.locator('.pin46').filter({hasText:'星斗大森林'}))
  await p.locator('.way50').waitFor({state:'visible',timeout:30000})
  await at(1,500)
  const first=await auto();console.log(label,'Entered trailhead',first)
  await click(p.locator('.way50'));await cap('forest-map')
  assert.equal(await p.locator('.sigil53').count(),15)
  await click(p.locator('.woodMap50 .book53'))
  await p.locator('.codex53').waitFor()
  await cap('guide')
  await click(p.locator('.index53 button').filter({hasText:'植物'}))
  await click(p.locator('.codex53 [data-species="56"]'))
  const entry=p.locator('.plate53')
  assert.match(await entry.innerText(),/青藤缠足/);assert.equal(await entry.locator('figure canvas').count(),4)
  await cap('plant')
  for(let n=0;n<2;n++)await click(p.locator('.codex53 .lifeHead36 button'))
  await p.locator('.woodMap50').waitFor()
  await click(p.locator('.woodMap50 button').filter({hasText:'返回'}))
  // The deer may start as far as 472 units from camp.
  await hold('d',()=>p.waitForFunction(()=>document.querySelector('[data-beast="0"]:not([hidden])')?.getBoundingClientRect().left<innerWidth*.73))
  await wait(160)
  // Tap the visible body during its patrol. Locator.tap waits for two
  // identical frames, which never occur for a moving target.
  const deer=await p.waitForFunction(()=>{
   const b=document.querySelector('[data-beast="0"]:not([hidden])')
   if(!b)return false
   const r=b.getBoundingClientRect()
   for(const v of [.55,.7,.4])for(const u of [.5,.3,.7]){
    const x=r.left+r.width*u,y=r.top+r.height*v
    if(document.elementFromPoint(x,y)?.closest('[data-beast]')===b)return {x,y}
   }
   return false
  })
  const point=await deer.jsonValue()
  if(compact)await p.touchscreen.tap(point.x,point.y)
  else await p.mouse.click(point.x,point.y)
  await p.locator('.survey50').waitFor({state:'visible'})
  const story=await p.locator('.survey50').innerText();console.log(label,'Pre-fight',story)
  assert.match(story,/125年/);assert.match(story,/百年/);assert.doesNotMatch(story,/级/)
  await cap('deer')
  const opt=t=>click(p.locator('.answers32 button').filter({hasText:t}).first())
  await opt('退开');await ready()
  if(compact){
   await p.reload({waitUntil:'domcontentloaded'});await start();await ready()
   assert.equal((await auto()).seed,first.seed)
   assert.deepEqual(errors,[]);console.log(label,'Landscape actions and save OK');return
  }
  await p.keyboard.press('e')
  await opt('辨认足迹');await opt('再看一眼');await opt('退开')
  const previous=await auto()
  assert(Math.abs(previous.y-9600)<140)
  if(!live)await contest(b,await p.evaluate(()=>JSON.parse(localStorage.getItem('wutong-world-bell25-v53'))))
  await p.reload({waitUntil:'domcontentloaded'});await start();await ready()
  await p.locator('.way50').waitFor({state:'visible'})
  const reopened=await auto();assert.equal(reopened.seed,first.seed);assert(Math.abs(reopened.x-previous.x)<6)
  await hold('a',()=>p.locator('.pin46').filter({hasText:'乌桐村'}).waitFor({state:'visible',timeout:60000}))
  console.log('Walking across west rim opened world map.')
  await click(p.locator('.pin46').filter({hasText:'乌桐村'}))
  await at(0,10);await ready()
  await hold('d',()=>p.locator('.pin46').filter({hasText:'星斗大森林'}).waitFor({state:'visible',timeout:65000}))
  await click(p.locator('.pin46').filter({hasText:'星斗大森林'}));await at(1,500);await ready()
  assert.notEqual((await auto()).seed,first.seed);assert.deepEqual(errors,[])
  console.log(label,'PASS. Re-entered woods with different wildlife after returning to village.')
 }catch(e){
  await cap('failed').catch(()=>{})
  console.error(label,'FAIL',await auto().catch(()=>''),(await p.locator('body').innerText()).slice(-550));throw e
 }finally{await p.close()}
}
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--no-sandbox','--disable-dev-shm-usage']})
 try{if(!live)await journey(b,true);await journey(b,false)}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
