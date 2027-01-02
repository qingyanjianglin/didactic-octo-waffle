// Black-box desktop journey. Start on the title with an empty browser context every time.
// No route interception, console commands, input injection in the game, or test build.
const assert=require('node:assert/strict'),fs=require('node:fs'),{chromium}=require('playwright-core'),create=require('../v49/creator-test.cjs')

const base='https://qingyanjianglin.github.io/didactic-octo-waffle/v49/', errors=[]
fs.mkdirSync('proof',{recursive:true})
async function play(browser,v) {
 const page=await browser.newPage({viewport:{width:1440,height:810},locale:'zh-CN'})
 const log=(...args)=>console.log('P'+v,...args)
 const wait=ms=>page.waitForTimeout(ms),key=k=>page.keyboard.press(k),sel=x=>page.locator(x).first()
 const see=async(s,t=5400)=>sel(s).waitFor({state:'visible',timeout:t})
 const text=async s=>await sel(s).isVisible()?await sel(s).innerText():''
 const snap=async n=>{await wait(165);if(v===0||!n.startsWith('draft-'))await page.screenshot({path:'proof/'+v+'-'+n+'.jpg',type:'jpeg',quality:81,timeout:6500})}
 const menu='.answers32:visible',step='.answers32:visible button',audio=new Set()
 page.setDefaultTimeout(6500)
 page.on('pageerror',e=>{console.log('RUNTIME',e.message);errors.push(e.message)})
 page.on('response',r=>{let f=new URL(r.url()).pathname.split('/').pop();if(r.status()>=400&&f!=='favicon.ico')log('HTTP',r.status(),f);if(r.ok()&&/\.mp3$/.test(f))audio.add(f)})
 // The browser's own automatic save is a read-only odometer after keys are released.
 // Never modify it. Every trip, including every return trip, uses normal screen controls.
 const trip=()=>page.evaluate(()=>{
  const db=JSON.parse(localStorage.getItem('wutong-world-bell25-v49')),a=db.slots[db.active].auto,w=a.water32,m=w.mem
  return {x:Math.round(w.x),y:Math.round(w.y),room:m.room34||0,coins:a.coins,loan:m.pfish||0,ally:m.first,concern:m.mate49||0,skill:a.build22?.xp,food:m.food48,rumor:m.source49,bag:m.reed49,lift:m.lift49,fish:m.l36i1||0,powder:m.powder48||0,time:m.clock35}
 })
 const keys=async(k,ms)=>{await page.keyboard.down(k);try{await wait(ms)}finally{await page.keyboard.up(k)}}
 async function walk(axis,end,tol=15) {
  let p=await trip(),speed=.298
  for(let i=0;i<13;i++){
   const delta=end-p[axis]
   if(Math.abs(delta)<=tol)return p
   const dir=(axis==='x'?'ad':'ws')[delta>0?1:0],len=Math.min(1500,Math.max(48,Math.round((Math.abs(delta)-4)/speed)))
   await keys(dir,len);await wait(240)
   const now=await trip()
   assert.equal(now.room,p.room,'unexpected door from '+JSON.stringify(p))
   const moved=Math.abs(now[axis]-p[axis])
   if(moved<2&&i>2)throw Error('stuck walking '+dir+' to '+end+' at '+JSON.stringify(now))
   if(moved>18)speed=Math.min(.335,Math.max(.075,moved/len))
   p=now
  }
  throw Error('missed '+axis+' '+end+' '+JSON.stringify(p))
 }
 const x=(n,t)=>walk('x',n,t),y=(n,t)=>walk('y',n,t)
 async function door(dir,r){
  const before=await trip()
  await page.keyboard.down(dir)
  try{await see('.world32.passing36',3100)}finally{await page.keyboard.up(dir)}
  await page.waitForFunction(n=>{const d=JSON.parse(localStorage.getItem('wutong-world-bell25-v49'));return (d.slots[d.active].auto.water32.mem.room34||0)===n&&!!document.querySelector('.world32:not(.passing36) .hand32')},r,{timeout:8200})
  await wait(330);const p=await trip()
  log('door',before.room,dir,'->',p.room,p.x,p.y,await text('.place32'))
 }
 async function advance(){
  await wait(115)
  const more=page.locator(step).filter({hasText:/^继续\s*›/})
  for(let j=0;j<12&&await more.count();j++){await more.first().click();await wait(90)}
 }
 async function reply(q){await advance();await page.locator(step).filter({hasText:q}).first().click();await wait(120)}
 async function close(){await key('Escape');await wait(175)}
 async function talk(label){
  const actual=await text('.hand32');log('near',actual)
  assert.match(actual,label);await key('e');await see(menu);await advance()
 }
 async function borrowedRod(){
   // The child walks up to the same stretch of shore during early morning.
   await y(492);await x(587,10);await y(873,10)
   const kid='.npc32[aria-label$="泥鳅"]'
   await see(kid)
   const spot=await text('.hand32')
   log('BANK',spot,JSON.stringify(await trip()))
   assert.match(spot,/柳岸钓位/);await key('e');await see('canvas.river49')
   await close();await sel(kid).click();await see(menu);await advance()
   await snap('rod');await reply('接过钓竿');await see('canvas.river49')
   const current=await trip()
   assert.equal(current.fish,0);assert.equal(current.loan,0)
   await key('Space')
   await see('canvas.river49[data-phase="wait"]')
   await key('Space');assert.equal((await trip()).loan,0)
   for(let attempt=1;attempt<=2;attempt++){
    await key('Space')
    await see('canvas.river49[data-phase="bite"]',15000)
    await key('Space');await see('canvas.river49[data-phase="land"]')
    await snap('catch'+attempt)
    await see('canvas.river49[data-phase="ready"]')
    const q=await trip()
    log('LOAN catch',JSON.stringify(q))
    assert.equal(q.fish,attempt);assert.equal(q.loan,1);assert.equal(q.coins,current.coins+3)
   }
   await close();await page.reload({waitUntil:'domcontentloaded'})
   await page.locator('.titleCard .choices button').filter({hasText:'继续上次进度'}).first().click({timeout:25000})
   await see('.world32 .bottom48',16000);await wait(520)
   const q=await trip()
   assert.equal(q.loan,1);assert.equal(q.fish,2);assert.equal(q.coins,current.coins+3)
   log('BORROWED ROD AND RELOAD PASS')
 }
 async function trust(){
  // Starting from a fresh title, find the morning practice partner in the lane.
  await y(497);await x(1109,9);await y(674);await snap('lane')
  log('Near the practice lane',await text('.hand32'),JSON.stringify(await trip()))
  await key('f');await see('.bar49')
  assert.match(await text('.readout49'),/陆骁/)
  for(let j=0;j<52&&await sel('.bar49').isVisible();j++){
   if((await text('.readout49 strong')).includes('接招')){
    await wait(290);await key('i');await wait(258)
   }else{await key(j%18===0?'l':'j');await wait(244)}
  }
  await see(menu);await advance();log('RIVAL',await text('.say32'));await close()
  const crew=async()=>{await page.locator('.nav32 button').filter({hasText:'同行'}).click();await see('.board32.crew')}
  await crew()
  await page.locator('.board32.crew button').filter({hasText:'陆骁'}).first().click()
  await snap('recruit')
  assert.match(await text('.board32.crew'),/已同行/)
  await close();assert.equal((await trip()).ally,1);await y(493);await x(1111)
  await door('w',7);await y(369);await talk(/万掌柜/);await reply('往来')
  await page.getByRole('button',{name:/出言挑衅/}).first().click()
  await advance();await page.getByRole('button',{name:/继续挑衅/}).first().click()
  await wait(200);await close();await door('s',0)
  assert.equal((await trip()).concern,1);await see('.nav32 button.ask49');await crew();await snap('worried')
  await page.locator('.board32.crew button').filter({hasText:'想私下问你几句'}).first().click()
  await advance();await snap('worry');log('COMPANION',await text('.say32'))
  await reply('赔个不是');await advance();await snap('trust')
  log('TRUST',await text('.say32'));await close()
  await crew();assert.doesNotMatch(await text('.board32.crew'),/助战减弱/);await close()
  assert.equal((await trip()).concern,0);await keys('m',730);await see('.bar49')
  await page.locator('.readout49').filter({hasText:'入定 6 / 9'}).waitFor({timeout:46000})
  await snap('afternoon');await sel('.bar49').waitFor({state:'detached',timeout:30000})
  await wait(370);const q=await trip();log('EVENING',JSON.stringify(q));await snap('lights')
  assert(q.time>=180&&q.skill>=12&&q.food<=46)
  log('COMPANION AND CLOCK PASS')
 }

 try{
  await page.goto(base,{waitUntil:'domcontentloaded',timeout:45000})
  await see('.titleCard .choices',25000)
  await create(page,v===4?0:1,snap)
  log('START',JSON.stringify(await trip()));await snap('square')
  if(v===4)await borrowedRod();else await trust()
  assert.equal(errors.length,0)
 }catch(e){
  log('FAIL',String(e.stack).slice(0,650))
  log('SCREEN',await trip().catch(()=>null),(await page.locator('body').innerText().catch(()=>'' )).slice(0,550))
  await snap('failed').catch(()=>{});throw e
 }finally{await page.close()}
}
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--no-sandbox','--disable-dev-shm-usage']})
 try{await play(browser,4);await play(browser,3)}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
