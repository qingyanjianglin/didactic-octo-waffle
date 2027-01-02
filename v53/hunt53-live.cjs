// Disposable Chrome profile, restricted to the local CI build. The game creates
// the character and generates all drops. Only the starting trip is shortened.
'use strict'
const assert=require('node:assert/strict')
const fs=require('node:fs')
const {chromium}=require('playwright-core')
const base=process.argv[2]||'http://127.0.0.1:8450/v53/'
assert(['http://127.0.0.1:8450/v53/','http://localhost:8450/v53/'].includes(base))
const key='wutong-world-bell25-v53'

// Make a second, independent combat instance using the actual reloaded save.
// Starting hurt lets the first normal hit test healing even after a flawless hunt.
function recoveryTrial(save){
 const config=build22.config(save,{solo:true})
 Hunt52.apply(save,config)
 const fight=action22.create({...config,...Wild51.challenge(125,11,1),species53:0})
 const h=fight.hero,b=fight.boss
 h.x=470;h.y=245;h.hp=h.max-25
 Object.assign(b,{x:535,y:245,state:'stun',left:600,duration:600})
 const start=h.hp
 for(let i=0;i<150&&!fight.stats.species53;i++)action22.tick(fight,{fire:i%7===0})
 const first=fight.stats.species53,healed=h.hp-start
 for(let i=0;i<90&&!fight.end;i++)action22.tick(fight,{fire:i%7===0})
 return {skill:config.ring29.names[0],first,healed,after: fight.stats.species53,hits:fight.stats.playerHits}
}
async function verify(){
 fs.mkdirSync('proof',{recursive:true})
 const b=await chromium.launch({...(fs.existsSync('/usr/lib/chromium/chromium')?{executablePath:'/usr/bin/chromium'}:{channel:'chrome'}),args:['--no-sandbox','--disable-dev-shm-usage']})
 const issues=[]
 let page
 async function fresh(width,height){
  const tab=await b.newPage({viewport:{width,height},hasTouch:true,locale:'zh-CN',serviceWorkers:'block'})
  tab.setDefaultTimeout(15000)
  tab.on('pageerror',e=>{issues.push(e.message);console.error(e.stack)})
  return tab
 }
 const snap=name=>page.screenshot({path:'proof/hunt53-'+name+'.jpg',quality:86})
 const read=()=>page.evaluate(k=>{const db=JSON.parse(localStorage.getItem(k));return db.slots[db.active].auto},key)
 const title=text=>page.locator('.titleCard .choices button').filter({hasText:text}).first().click()
 const action=k=>page.locator('[data-act="'+k+'"]').click()
 const pick=label=>page.locator('.hunt52 button:visible,.answers32 button:visible').filter({hasText:label}).first().click()
 const resume=async()=>{
  await title('继续上次进度')
  await page.locator('.world32 .bottom48').waitFor({state:'visible'})
 }
 try{
  page=await fresh(1440,810)
  await page.goto(base,{waitUntil:'domcontentloaded'})
  await title('开始旅程');await action('book')
  await page.locator('.atlas49 input').fill('蓝银草')
  for(const a of ['soul/plain29-16','confirm','tab/2','path/2','tab/7','filter/7','gift/60','start'])await action(a)
  await page.waitForFunction(k=>{const d=JSON.parse(localStorage.getItem(k));return !!d?.slots[d.active]?.auto?.water32},key)
  const data=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key)
  const hero=data.slots[data.active].auto,q=hero.water32
  assert(!hero.ring);hero.path.steps=10;hero.coins=340
  Object.assign(q,{map:1,x:929,y:2096,inTown:true,forest50:{seed:344,down:[],traces:0,land51:1,clocks:Array(217).fill(0)}})
  Object.assign(q.mem,{room34:0,rest48:100,qi48:100,food48:100,wound48:0})
  await page.close()
  page=await fresh(844,390)
  await page.addInitScript(([url,k,d])=>{
   if(window===top&&location.href===url&&localStorage.getItem(k)===null)localStorage.setItem(k,d)
  },[base,key,JSON.stringify(data)])
  await page.goto(base,{waitUntil:'domcontentloaded'})
  await resume()
  await page.locator('.close50').filter({hasText:'125年'}).first().waitFor()
  await page.keyboard.press('e')
  await page.locator('.survey50').filter({hasText:'125年'}).first().waitFor()
  const trip=(await read()).water32.forest50
  assert.equal(trip.circle53,1);assert.equal(trip.clocks.length,315)
  await snap('survey')
  for(const label of ['雇人猎魂','雇请顾行舟','请顾行舟同行','请顾行舟出手'])await pick(label)
  await page.locator('.huntArena53 .a22-boss strong').filter({hasText:'125年'}).waitFor()
  // Check the real field transform, not the width of the full-screen HUD.
  await page.waitForFunction(()=>{
   const c=document.querySelector('.huntArena53 canvas.a22-field')
   if(!c||c.width<400||!c.height)return false
   const {a,d,e,f}=c.getContext('2d').getTransform()
   const w=a*440,h=d*440
   return Math.abs(w-h)<.1 && w>c.height*.6 && e+a*280>0 && e+a*720<c.width && f+d*32>0 && f+d*472<c.height
  })
  await snap('square')
  const next=page.locator('.a22-actions button').filter({hasText:'继续'}).first()
  const until=Date.now()+60000
  while(Date.now()<until&&!await next.isVisible()){
   await page.keyboard.press('j');await page.keyboard.press('l');await page.waitForTimeout(90)
  }
  assert.match(await page.locator('.a22-panel').innerText(),/胜利/)
  await next.click()
  const prize=page.locator('.hunt52.prize52')
  await prize.waitFor()
  assert.match(await prize.innerText(),/苔角回春/)
  assert.match(await prize.innerText(),/成功 100%/)
  const bag=(await read()).hunt52,drop=bag.loose[0]
  assert.equal(drop.age,125);assert.equal(drop.species,0);assert.equal(drop.name,'苔角鹿')
  assert(!bag.guild.hire)
  for(const bone of bag.bones.bag)assert.equal(bone.uid,drop.uid)
  await snap('drop')
  await pick('吸收第一魂环')
  await pick('查看魂技')
  const panel=page.locator('.loom29 .details29')
  await panel.waitFor()
  assert.match(await panel.innerText(),/苔角回春/)
  assert.match(await panel.innerText(),/普攻命中，回复 6 点生命/)
  assert.equal(await panel.locator('.modes29').count(),0)
  await snap('skill')
  const stored=await read(),ring=stored.hunt52.rings[0]
  assert.equal(ring.uid,drop.uid);assert.equal(ring.species,0)
  assert.equal(stored.hunt52.loose.length,0);assert(ring.bonus53>0)
  await page.reload({waitUntil:'domcontentloaded'});await resume()
  await page.locator('button[aria-label="魂环"]').first().click()
  const detail=page.locator('.hunt52 .signet52').filter({hasText:'苔角鹿'}).first()
  await detail.waitFor()
  assert.match(await detail.innerText(),/苔角回春/)
  const reopened=await read()
  assert.deepEqual(reopened.hunt52.rings[0],ring)
  await snap('resumed')
  const test=await page.evaluate(recoveryTrial,reopened)
  assert.equal(test.skill,'苔角回春')
  assert.equal(test.first,1);assert(test.healed>=6);assert.equal(test.after,1);assert(test.hits>=2)
  assert.deepEqual(issues,[])
  console.log('Hunt53 Chrome PASS, forest migration, square arena, hire, ring, skill, reload and recovery',test)
 }catch(e){
  await snap('failure').catch(()=>{})
  console.error('Hunt53 failure',await page?.locator('body').innerText({timeout:2000}).then(v=>v.slice(-620)).catch(()=>''));throw e
 }finally{await b.close()}
}
verify().catch(e=>{console.error(e);process.exitCode=1})
