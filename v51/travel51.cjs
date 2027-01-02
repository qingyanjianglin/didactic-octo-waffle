// Click / keyboard journey through the published game. Read autosaves and canvas
// source regions to verify movement, loading and persistence without editing the game.
const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright-core')
const base=process.argv[2]||'http://127.0.0.1:8450/v51/', live=base.startsWith('https:')
const mkdir=()=>fs.mkdirSync('proof',{recursive:true}); mkdir()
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
 const auto=()=>p.evaluate(()=>{const d=JSON.parse(localStorage.getItem('wutong-world-bell25-v51')),a=d.slots[d.active].auto,q=a.water32;return {x:q.x,y:q.y,map:q.map,seed:q.forest50?.seed,name:a.birth.knack,stats:a.birth.stats}})
 const ready=()=>p.locator('.world32 .bottom48').waitFor({state:'visible'})
 const at=(map,x)=>p.waitForFunction(([i,n])=>{const d=JSON.parse(localStorage.getItem('wutong-world-bell25-v51')),q=d.slots[d.active].auto.water32;return q.map===i&&q.x>=n},[map,x],{timeout:125000})
 const hold=async (k,until)=>{await p.keyboard.down(k);try{await until()}finally{await p.keyboard.up(k)}}
 if(!live)await p.addInitScript(()=>{
  const draw=CanvasRenderingContext2D.prototype.drawImage
  const trace=window.models50={total:0,walk:0,bad:0}
  CanvasRenderingContext2D.prototype.drawImage=function(img,...args){
   if(this.canvas.classList.contains('field32')&&img.width===544&&img.height===448&&args.length===8&&args[2]===68){
    trace.total++
    if(args[0]>=68&&args[0]<=272)trace.walk++
    if(!args.every(Number.isFinite)||args[0]<0||args[1]<0||args[0]>476||args[1]>392)trace.bad++
   }
   return draw.call(this,img,...args)
  }
 })
 try{
  if(live){
   const old=new URL('../v50/',base).href
   await p.goto(old,{waitUntil:'commit',timeout:55000})
   await p.waitForURL(base,{waitUntil:'domcontentloaded',timeout:55000})
   assert.match(await p.title(),/V51$/)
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
  await hold('d',()=>p.locator('.pin46').filter({hasText:'金叶林'}).waitFor({state:'visible',timeout:65000}))
  await cap('map');await click(p.locator('.pin46').filter({hasText:'金叶林'}))
  await p.locator('.way50').waitFor({state:'visible',timeout:30000})
  await at(1,500)
  const first=await auto();console.log(label,'Entered trailhead',first)
  await click(p.locator('.way50'));await cap('forest-map')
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
  const marks=live?[2340]:[5470,10140,15500,22300]
  for(const x of marks){
    await hold('d',()=>at(1,x));await wait(420)
    const s=await auto();console.log(label,'Walked to',s.x,s.y,await p.locator('.place32').innerText())
    assert(Math.abs(s.y-2096)<153)
    await cap('km'+x)
  }
  const previous=await auto()
  if(!live){
   const trace=await p.evaluate(()=>window.models50)
   console.log('Exploration rendering',trace);assert.equal(trace.bad,0);assert(trace.total>50&&trace.walk>10)
  }
  await p.reload({waitUntil:'domcontentloaded'});await start();await ready()
  await p.locator('.way50').waitFor({state:'visible'})
  const reopened=await auto();assert.equal(reopened.seed,first.seed);assert(Math.abs(reopened.x-previous.x)<6)
  await p.keyboard.press('g');await click(p.locator('.pin46').filter({hasText:'乌桐村'}))
  await at(0,10);await ready()
  await hold('d',()=>p.locator('.pin46').filter({hasText:'金叶林'}).waitFor({state:'visible',timeout:65000}))
  await click(p.locator('.pin46').filter({hasText:'金叶林'}));await at(1,500);await ready()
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
