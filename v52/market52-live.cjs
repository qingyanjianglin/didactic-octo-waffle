// CI only. Build a new character in one empty Chrome profile, then fund a
// disposable clone in another. Neither profile is shared with the live game.
'use strict'
const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),fs=require('node:fs')
const base=process.argv[2],key='wutong-world-bell25-v52'
assert.equal(base,'http://127.0.0.1:8450/v52/')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--no-sandbox','--disable-dev-shm-usage']})
 const issues=[],options={viewport:{width:1440,height:810},locale:'zh-CN',serviceWorkers:'block'}
 let p
 const newProfile=async()=>{
  const tab=await b.newPage(options)
  tab.setDefaultTimeout(15000)
  tab.on('pageerror',e=>{issues.push(e.message);console.error('Market runtime',e.stack)})
  return tab
 }
 const snap=async label=>{fs.mkdirSync('proof',{recursive:true});await p.screenshot({path:'proof/market52-'+label+'.jpg',quality:84})}
 const title=t=>p.locator('.titleCard .choices button').filter({hasText:t}).first().click()
 const play=k=>p.locator('[data-act="'+k+'"]').click()
 const ready=()=>p.locator('.world32 .bottom48').waitFor({state:'visible'})
 const panel=()=>p.locator('.life36.hunt52')
 const click=re=>panel().locator('.lifeGrid36 button').filter({hasText:re}).first().click()
 const back=()=>panel().locator('.lifeHead36 button').click()
 const ring=()=>p.locator('button[aria-label="魂环"]').first().click()
 const read=()=>p.evaluate(k=>{
  const db=JSON.parse(localStorage.getItem(k)),a=db.slots[db.active].auto,g=a.hunt52?.guild
  return {coins:a.coins,sect:a.path?.guild,job:g?.job,weapon:g?.weapon,paid:g?.books?.[0]?.prices?.[0]}
 },key)
 try{
  p=await newProfile()
  await p.goto(base,{waitUntil:'domcontentloaded'})
  await title('开始旅程');await play('book')
  await p.locator('.atlas49 input').fill('蓝银草')
  for(const k of ['soul/plain29-16','confirm','tab/2','path/2','tab/7','filter/7','gift/60','start'])await play(k)
  await ready()
  await p.waitForFunction(k=>{const db=JSON.parse(localStorage.getItem(k));return !!db?.slots[db.active]?.auto?.water32},key)
  const clone=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key)
  const a=clone.slots[clone.active].auto
  assert.equal(a.water32.mem.day36||0,0)
  a.coins=300
  await p.close()
  p=await newProfile()
  await p.addInitScript(([url,k,data])=>{
   if(window===top&&location.href===url&&localStorage.getItem(k)===null)localStorage.setItem(k,data)
  },[base,key,JSON.stringify(clone)])
  await p.goto(base,{waitUntil:'domcontentloaded'})
  await title('继续上次进度');await ready()
  assert.equal((await read()).coins,300)
  await ring();await click(/^宗门/);await click(/^拜入焚江门/)
  await click(/^接下.*炭窑/)
  assert.equal((await read()).job,0)
  await snap('sect');await back()
  await click(/^拍卖会/);await click(/^月渡拍卖行/);await click(/^流霞双刀/)
  await click(/^出价 9 铢/)
  assert.equal((await read()).coins,300)
  await snap('bid')
  for(const n of [11,13,15])await click(new RegExp('^出价 '+n+' 铢'))
  await panel().locator('.lifeNote36').filter({hasText:'落槌'}).waitFor({state:'visible'})
  await snap('won')
  const expected={coins:285,sect:1,job:0,weapon:4,paid:-1}
  assert.deepEqual(await read(),expected)
  await click(/^查看兵器囊/)
  await click(/^兵器 · 流霞双刀/)
  assert.equal((await read()).weapon,0)
  await click(/^佩上流霞双刀/)
  assert.deepEqual(await read(),expected)
  await p.reload({waitUntil:'domcontentloaded'})
  await title('继续上次进度');await ready()
  assert.deepEqual(await read(),expected)
  await ring();await click(/^宗门/)
  assert.match(await panel().innerText(),/守住炭窑.*0\/1/)
  await back();await click(/^交易与兵器/);await click(/^兵器囊/)
  assert.match(await panel().innerText(),/兵器 · 流霞双刀/)
  await snap('resumed');assert.deepEqual(issues,[])
  console.log('Market52 Chrome PASS. Joined, accepted, bid against rivals, won, equipped and reloaded.',await read())
 }catch(e){
  await snap('failure').catch(()=>{})
  console.error('Market52 failure',await read().catch(()=>null),(await p.locator('body').innerText().catch(()=>'' )).slice(-550))
  throw e
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
