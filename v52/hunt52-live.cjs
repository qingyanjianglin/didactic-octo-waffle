// Local browser QA only. Independent profiles use copies of the run's own
// freshly created player, never the published site or a real player's save.
const assert=require('node:assert/strict')
module.exports=async function verify(browser,base,original){
 assert.equal(new URL(base).hostname,'127.0.0.1')
 for(const lion of [false,true]){
  const p=await browser.newPage({viewport:lion?{width:1440,height:810}:{width:844,height:390},hasTouch:!lion,locale:'zh-CN',serviceWorkers:'block'})
  const issues=[];p.on('pageerror',err=>{issues.push(err.message);console.error(err.stack)})
  const cap=name=>p.screenshot({path:'proof/ring52-'+(lion?'lion':'deer')+'-'+name+'.jpg',quality:83})
  const archive=structuredClone(original),player=archive.slots[archive.active].auto,q=player.water32
  delete player.hunt52;player.path.steps=10;player.coins=340
  q.forest50={seed:lion?345:344,down:[],traces:0,land51:1,clocks:Array(217).fill(0)}
  q.x=lion?15532:907;q.y=lion?2027:2029;q.mem.rest48=q.mem.qi48=q.mem.food48=100;q.mem.wound48=0
  const read=()=>p.evaluate(()=>{const db=JSON.parse(localStorage.getItem('wutong-world-bell25-v52'));return db.slots[db.active].auto})
  const enter=()=>p.locator('.titleCard .choices button').filter({hasText:'继续上次进度'}).first().click()
  const pick=t=>p.locator('.hunt52 button:visible,.answers32 button:visible').filter({hasText:t}).first().click()
  p.setDefaultTimeout(11500)
  try{
   await p.addInitScript(data=>{if(!localStorage.getItem('wutong-world-bell25-v51'))localStorage.setItem('wutong-world-bell25-v51',data)},JSON.stringify(archive))
   await p.goto(base,{waitUntil:'domcontentloaded'});await enter()
   const age=lion?24012:125
   await p.locator('.close50').filter({hasText:age+'年'}).first().waitFor()
   await p.keyboard.press('e')
   await p.locator('.survey50').filter({hasText:age+'年'}).waitFor()
   await cap('before')
   if(lion){
    await pick('雇人猎魂');await pick('雇请顾行舟');await pick('请顾行舟同行');await pick('请顾行舟出手')
   }else await pick('迎战')
   await p.locator('.a22-boss strong').filter({hasText:age+'年'}).waitFor()
   const over=p.locator('.a22-actions button').filter({hasText:'继续'}).first()
   const stop=Date.now()+89000
   while(Date.now()<stop&&!await over.isVisible()){
    await p.keyboard.press('j');await p.keyboard.press('l');await p.waitForTimeout(90)
   }
   await cap('end')
   assert.match(await p.locator('.a22-panel').innerText(),/胜利/)
   await over.click()
   await p.locator('.hunt52.prize52').waitFor();await cap('drop')
   const state=await read(),drop=state.hunt52.loose[0]
   assert.equal(drop.age,age);assert.equal(drop.uid,state.hunt52.bones.bag[0].uid)
   assert(!state.hunt52.guild.hire)
   if(lion){
    assert.match(await p.locator('.hunt52').innerText(),/成功 0%/)
    assert(!state.ring);await pick('强行吸收');await cap('final-warning')
    await pick('停手');assert(!(await read()).hunt52.death)
    await pick('强行吸收');await pick('确认强吸')
    await p.waitForFunction(()=>document.body.innerText.includes('爆体身亡'))
    await cap('death');assert.equal((await read()).hunt52.death.age,age)
    await p.reload({waitUntil:'domcontentloaded'})
    await p.locator('.titleCard button').filter({hasText:'查看陨落记录'}).first().click()
    await p.waitForFunction(()=>document.body.innerText.includes('爆体身亡'))
   }else{
    await pick('吸收第一魂环');await pick('查看同源魂骨');await cap('bone')
    await pick('吸收魂骨');await pick('搭配 ·');await cap('pair')
    const saved=await read()
    assert.equal(saved.hunt52.rings[0].age,125);assert(saved.hunt52.bones.worn.some(a=>a?.uid===drop.uid))
    await p.reload({waitUntil:'domcontentloaded'});await enter()
    await p.locator('.right48 [aria-label="魂环"]').click()
    await p.locator('.hunt52').filter({hasText:'125年'}).waitFor();await cap('resumed')
   }
   assert.deepEqual(issues,[]);console.log('Hunt52 browser PASS',age,lion?'hired hunter, guaranteed death, cancel and terminal resume':'drop, absorb, common source, reload')
  }catch(e){await cap('fail').catch(()=>{});console.log('Hunt52 failure',(await p.locator('body').innerText()).slice(-520));throw e}
  finally{await p.close()}
 }
}
