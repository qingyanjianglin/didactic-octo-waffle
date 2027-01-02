const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),fs=require('node:fs')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--no-sandbox','--disable-dev-shm-usage']})
 const p=await b.newPage({viewport:{width:1440,height:810},serviceWorkers:'block'})
 const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log('Interaction runtime',e.stack)})
 const snap=async label=>{fs.mkdirSync('proof',{recursive:true});await p.screenshot({path:'proof/interact-'+label+'.jpg',quality:82})}
 const wait=ms=>p.waitForTimeout(ms)
 const play=key=>p.locator('[data-act="'+key+'"]').click()
 p.setDefaultTimeout(15000)
 const status=()=>p.evaluate(()=>{
  const d=JSON.parse(localStorage.getItem('wutong-world-bell25-v51')),q=d.slots[d.active].auto.water32,m=q.mem
  return {x:q.x,y:q.y,room:m.room34||0,peek:m.peek416||0,taken:m.boxX6||0,herbs:m.l36i2||0,alarm:m.alarm40||0}
 })
 try{
  await p.goto(process.argv[2],{waitUntil:'domcontentloaded'})
  await p.locator('.titleCard .choices button').filter({hasText:'开始旅程'}).first().click()
  await play('book');await p.locator('.atlas49 input').fill('蓝银草');await play('soul/plain29-16');await play('confirm')
  await play('tab/2');await play('path/2');await play('tab/7');await play('filter/7');await play('gift/60');await play('start')
  await p.locator('.world32 .bottom48').waitFor({state:'visible'});await wait(550)
  let gain=.285
  for(let i=0;i<15;i++){
   const from=await status(),delta=1528-from.x
   assert.equal(from.room,0)
   if(Math.abs(delta)<29)break
   const key=delta<0?'a':'d',hold=Math.min(1500,Math.max(68,Math.round((Math.abs(delta)-5)/gain)))
   await p.keyboard.down(key);try{await wait(hold)}finally{await p.keyboard.up(key)}
   await wait(260)
   const moved=Math.abs((await status()).x-from.x)
   if(moved>12)gain=Math.max(.075,Math.min(.325,moved/hold))
  }
  assert(Math.abs((await status()).x-1528)<50)
  const closet=p.locator('.item35[aria-label*="衣柜"]').first()
  await p.keyboard.down('w')
  try{await closet.waitFor({state:'attached'})}finally{await p.keyboard.up('w')}
  await p.locator('.world32:not(.passing36) .bottom48').waitFor({state:'visible'})
  await wait(620)
  const before=await status()
  assert.equal(before.room,6)
  await snap('door')
  await closet.click()
  await p.locator('.answers32 button').filter({hasText:'合上柜门'}).waitFor({state:'visible'})
  await wait(340)
  assert((await status()).peek&2)
  assert.doesNotMatch(await p.locator('.answers32').innerText(),/翻看|好感|会被/)
  await snap('opened')
  await p.locator('.answers32 button').filter({hasText:'悄悄拿走'}).click()
  await p.locator('.hint49').waitFor({state:'visible'})
  await wait(100)
  const after=await status()
  assert(!await p.locator('.answers32').isVisible())
  assert((after.taken&2&&after.herbs===before.herbs+1)||(after.alarm===before.alarm+1&&after.herbs===before.herbs))
  await snap('result')
  assert.deepEqual(errors,[])
  console.log('One click opens cupboard, one choice resolves ownership',before,after)
 }catch(e){
  await snap('failure').catch(()=>{})
  console.log('Interaction failure',await status().catch(()=>null))
  throw e
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
