// CI only. Build a new character in one empty Chrome profile, then fund a
// disposable clone in another. Neither profile is shared with the live game.
'use strict'
const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),fs=require('node:fs')
const base=process.argv[2],key='wutong-world-bell25-v53'
assert.equal(base,'http://127.0.0.1:8450/v53/')
;(async()=>{
 const b=await chromium.launch({...(fs.existsSync('/usr/lib/chromium/chromium')?{executablePath:'/usr/bin/chromium'}:{channel:'chrome'}),args:['--no-sandbox','--disable-dev-shm-usage']})
 const issues=[],options={hasTouch:true,viewport:{width:1440,height:810},locale:'zh-CN',serviceWorkers:'block'}
 let p
 const newProfile=async()=>{
  const tab=await b.newPage(options)
  tab.setDefaultTimeout(15000)
  tab.on('pageerror',e=>{issues.push(e.message);console.error('Village runtime',e.stack)})
  return tab
 }
 const snap=async label=>{fs.mkdirSync('proof',{recursive:true});await p.screenshot({path:'proof/village53-'+label+'.jpg',quality:84})}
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
  for(const k of ['soul/plain29-16','confirm','age/18','age/6','tab/2','path/2','tab/7','filter/7','gift/60','start'])await play(k)
  await ready()
  await p.waitForFunction(k=>{const db=JSON.parse(localStorage.getItem(k));return !!db?.slots[db.active]?.auto?.water32},key)
  const clone=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key)
  const a=clone.slots[clone.active].auto
  assert.equal(a.water32.mem.day36||0,0)
  a.coins=300;Object.assign(a.water32,{x:786,y:480})
  await p.close()
  p=await newProfile()
  await p.addInitScript(([url,k,data])=>{
   if(window===top&&location.href===url&&localStorage.getItem(k)===null)localStorage.setItem(k,data)
  },[base,key,JSON.stringify(clone)])
  await p.goto(base,{waitUntil:'domcontentloaded'})
  await title('继续上次进度');await ready()
  assert.equal((await read()).coins,300)
  const post=name=>p.locator('.npc32[aria-label="交谈 · '+name+'"]')
  const ans=re=>p.locator('.answers32 button').filter({hasText:re}).first().click()
  const stage=()=>p.evaluate(k=>{const d=JSON.parse(localStorage.getItem(k));return d.slots[d.active].auto.vill53?.step[0]},key)
  await ring();await click(/^宗门/);assert.equal(await panel().getByText(/^拜入/).count(),0)
  await click(/^寻访焚江门/)
  await post('顾炽').waitFor({state:'visible'})
  await p.keyboard.press('KeyE')
  await ans(/^您看我/);await ans(/^交给我/);assert.equal(await stage(),1)
  await post('钟衡').tap()
  await ans(/^把钩/);await ans(/^让我再看看/);await ans(/^我回去告诉/);assert.equal(await stage(),2)
  await p.reload({waitUntil:'domcontentloaded'});await title('继续上次进度');await ready()
  assert.equal(await stage(),2)
  await post('顾炽').tap()
  await ans(/^我去看过/);await ans(/^先送去/);assert.equal(await stage(),2)
  await ans(/^让我再想想/);await ans(/^换下裂钩/);await ans(/^后来呢/)
  assert.equal(await stage(),4);await snap('invite')
  await ans(/^我愿拜入焚江门/);assert.equal(await stage(),0)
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
  // The original starting ages stopped at eleven. Verify the route to adulthood
  // from an existing character, and that a reload preserves the sect.
  await p.reload({waitUntil:'domcontentloaded'});await title('继续上次进度');await ready()
  await p.locator('.locator35').click()
  const choose=t=>p.locator('button:visible').filter({hasText:t}).first().click()
  await choose('三派接引 · 百工名册')
  await snap('roster')
  await choose('随百工游学')
  await choose('游学至十八岁')
  await p.waitForFunction(k=>{
   const db=JSON.parse(localStorage.getItem(k)),s=db.slots[db.active].auto
   return 6+Math.floor((s.day-1+s.years.offset)/12)===18
  },key)
  await p.reload({waitUntil:'domcontentloaded'});await title('继续上次进度');await ready()
  assert.equal((await read()).sect,1)
  await p.locator('.locator35').click();await choose('三派接引 · 百工名册')
  await p.locator('.lifeHead36').filter({hasText:'18 岁'}).waitFor()
  await snap('adult');assert.deepEqual(issues,[])
  const adult=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key)
  Object.assign(adult.slots[adult.active].auto.water32,{x:567,y:694})
  await p.close();p=await newProfile()
  await p.addInitScript(([url,k,data])=>{
    if(window===top&&location.href===url&&localStorage.getItem(k)===null)localStorage.setItem(k,data)
  },[base,key,JSON.stringify(adult)])
  await p.goto(base,{waitUntil:'domcontentloaded'})
  await title('继续上次进度');await ready()
  const bonds=()=>p.evaluate(k=>{const d=JSON.parse(localStorage.getItem(k));return d.slots[d.active].auto.vill53},key)
  for(let shifts=1;shifts<=3;shifts++){
   await post('阮滟').click();await ans(/^替我捎/)
   assert.equal((await bonds()).bond[4],shifts)
   if(shifts<3){
    await p.locator('.locator35').click();await p.locator('.time35').first().click()
    await p.locator('.board32.village .cap32 button').click()
   }
  }
  await post('阮滟').click();await ans(/^我心里/);await snap('partner')
  await ans(/^我愿意/);await ans(/^我先走/)
  await p.reload({waitUntil:'domcontentloaded'});await title('继续上次进度');await ready()
  assert.equal((await bonds()).partner,4)
  assert.deepEqual(issues,[])
  console.log('Adulthood, three shifts spent together and mutual relationship confirmed after reload.')
  console.log('Village53 Chrome PASS. Joined, accepted, bid against rivals, won, equipped and reloaded.',await read())
 }catch(e){
  await snap('failure').catch(()=>{})
  console.error('Village53 failure',await read().catch(()=>null),(await p.locator('body').innerText().catch(()=>'' )).slice(-550))
  throw e
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
