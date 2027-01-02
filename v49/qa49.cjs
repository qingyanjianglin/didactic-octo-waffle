// Black-box desktop journey. Start on the title with an empty browser context every time.
// No route interception, console commands, input injection in the game, or test build.
const assert=require('node:assert/strict'),fs=require('node:fs'),{chromium}=require('playwright-core'),create=require('./creator-test.cjs')
const audible=new Set()
const base=process.argv[2]||'http://127.0.0.1:8449/v49/', errors=[]
fs.mkdirSync('proof',{recursive:true})
async function play(browser,v) {
 const page=await browser.newPage({viewport:{width:1440,height:810},locale:'zh-CN'})
 const log=(...args)=>console.log('P'+v,...args)
 const wait=ms=>page.waitForTimeout(ms),key=k=>page.keyboard.press(k),sel=x=>page.locator(x).first()
 const see=async(s,t=5400)=>sel(s).waitFor({state:'visible',timeout:t})
 const text=async s=>await sel(s).isVisible()?await sel(s).innerText():''
 const snap=async n=>{await wait(165);if(v===0||!n.startsWith('draft-'))await page.screenshot({path:'proof/'+v+'-'+n+'.jpg',type:'jpeg',quality:81,timeout:6500})}
 const menu='.answers32:visible',step='.answers32:visible button',audio=new Set()
 // Observe audio only in the test of the release candidate. No hooks on the live site.
 if(!process.argv[2]){
  await page.addInitScript(require('./hear49.cjs'))
  page.on('console',m=>{if(m.text().startsWith('ANIMAL PLAY ')){
    log(m.text());audible.add(m.text().split(' ')[2])
  }})
 }
 page.setDefaultTimeout(6500)
 page.on('pageerror',e=>{console.log('RUNTIME',e.message);errors.push(e.message)})
 page.on('response',r=>{let f=new URL(r.url()).pathname.split('/').pop();if(r.status()>=400&&f!=='favicon.ico')log('HTTP',r.status(),f);if(r.ok()&&/\.mp3$/.test(f))audio.add(f)})
 // The browser's own automatic save is a read-only odometer after keys are released.
 // Never modify it. Every trip, including every return trip, uses normal screen controls.
 const trip=()=>page.evaluate(()=>{
  const db=JSON.parse(localStorage.getItem('wutong-world-bell25-v49')),a=db.slots[db.active].auto,w=a.water32,m=w.mem
  return {x:Math.round(w.x),y:Math.round(w.y),room:m.room34||0,skill:a.build22?.xp,food:m.food48,rumor:m.source49,bag:m.reed49,lift:m.lift49,fish:m.l36i1||0,powder:m.powder48||0,time:m.clock35}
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
 async function doctor(){
  await x(1840);await y(538);await talk(/桑大夫/)
 }
 async function basket(){
  await doctor();await reply('河边丢了东西');await reply('标出横木');await wait(210)
  await key('g');await see('.atlas46');await snap('route');await close()
  await y(505);await x(2416);await y(872,10);await x(2210);await talk(/药篓|横木/)
  await snap('log')
  if(v===2){
   await reply('绕岸到下游捡')
   await x(2880);await snap('reeds');await talk(/芦苇滩/);await reply('弯腰捡起')
  }else await reply(v?'搬开横木':'蓝银草')
  await snap('pull');await advance();await reply('送回桑大夫那里')
  assert.equal((await trip()).lift,v+1)
  await x(2510)
  if(v!==2)await fishing()
  await x(2416);await y(502);await doctor()
  const p=await trip()
  await reply('归还药篓');await advance();await snap('return')
  log('returned basket',await text('.say32'));await close()
  let q=await trip();assert.equal(q.bag,3);assert.equal(q.powder,p.powder+1)
  log('BASKET COMPLETE',v+1,q.x,q.y,q.powder)
 }
 async function fishing(){
  const p=await trip()
  const peg=await text('.hand32')
  log('BANK action',peg,p.x,p.y,p.time)
  assert.match(peg,v===2?/柳岸钓位/:/风汊钓位/)
  await key('e');const phase=kind=>see('canvas.river49[data-phase="'+kind+'"]',16000)
  await see('canvas.river49');await key('Space');await phase('wait')
  await sel('canvas.river49').click();assert.equal((await trip()).fish,p.fish)
  await sel('canvas.river49').click();await phase('wait');await snap('float')
  await phase('bite');await key('Space');await phase('land');await snap('fish')
  await close();assert.equal((await trip()).fish,p.fish+1);log('FISH early miss, then catch',p.x,p.y)
 }
 async function pet(name,option,n) {
  const target=sel('.npc32[aria-label$="'+name+'"]')
  if((await text('.hand32')).includes(name))await key('e')
  else await target.click()
  await see(menu);await reply(option);await advance();await snap(n);await wait(n==='hen'?3780:900)
  log('PET',name,await text('.say32'));await close()
 }
 async function west(){
  await y(498);await x(1436);await pet('阿黄','轻轻唤它','dog')
  await x(1155)
  await pet('芦花鸡','轻抚羽毛','hen')
  await x(670);await pet('黄牛','摸摸牛头','ox')
  await x(569);await y(458);await pet('橘猫','挠挠下巴','cat')
  await y(493);await x(1111);await door('w',7);await y(369)
  await talk(/万掌柜/);await snap('counter')
  await reply('窗边');await advance();log('conversation',await text('.say32'));await close()
  await talk(/万掌柜/);log('memory',await text(menu));assert((await text(menu)).includes('等的人'))
  await reply('往来');await page.getByRole('button',{name:/出言挑衅/}).first().click()
  await advance();await page.getByRole('button',{name:/继续挑衅/}).first().click()
  await wait(200);await snap('quarrel');await close();assert.equal((await trip()).rumor,7)
  await door('s',0);await y(721);await door('d',9);await y(353);await spar()
  await x(600,32);await door('s',0)
  await y(494);await doctor();await reply('掌柜的事');await advance();await snap('heard')
  log('HEARD',await text('.say32'))
  if(v===1){
   await reply('你替我说话了');await advance();await snap('defense')
   log('DEFENSE',await text('.say32'));assert.match(await text('.say32'),/一篓药/)
  }else assert.doesNotMatch(await text('.say32'),/替我找药篓/)
  await close()
 }
 async function spar(){
  await key('f');await see('.bar49');await key('l');await snap('spar')
  log('DUEL started',await text('.readout49'))
  for(let j=0;j<62&&await sel('.bar49').isVisible();j++){
   let title=await text('.readout49 strong')
   if(title.includes('接招')){await wait(290);await key('i');await wait(260)}
   else{await key(j===7?'k':j%19===0?'l':'j');await wait(243)}
  }
  await see(menu);await advance();await snap('coach')
  log('DUEL feedback',await text('.say32'));assert.equal((await trip()).room,9)
  await reply('接着聊');await advance();await see(menu);await close()
 }
 async function meditate(){
  const p=await trip();await keys('m',735);await see('.bar49')
  await page.locator('.readout49').filter({hasText:'入定 1 / 9'}).waitFor({timeout:10500})
  await snap('meditate');await close();await sel('.bar49').waitFor({state:'detached'});await wait(260)
  const q=await trip();log('MEDITATE',JSON.stringify([p,q]))
  assert(q.skill>(p.skill||0)&&q.food<p.food&&q.time>p.time)
 }
 try{
  await page.goto(base,{waitUntil:'domcontentloaded',timeout:45000})
  await see('.titleCard .choices',25000)
  await create(page,v===2?0:v,snap)
  log('START',JSON.stringify(await trip()));await snap('square')
  if(v!==2){
   for(const [k,panel] of [['b','.life36'],['g','.atlas46'],['c','.profile46'],['t','.loom29'],['n','.arts49'],['r','.moves49']]){
    await key(k);await see(panel);if(v===0)await snap('panel-'+k);await close();await see('.world32 .bottom48');log('ESC',k)
   }
   await sel('.right48 [aria-label="武魂"]').click();await snap('soul');await close()
   await sel('.quest48').click();await see('.life36');await close()
   await x(2010);await y(445);await talk(/村长/);await reply('武馆怎么走');await advance();await snap('chief')
   await reply('标记木人桩');await y(510);await meditate()
  }
  if(v===2){
   await y(491);await x(589);await y(874,9);await wait(2800);await snap('ducks')
   await fishing();await y(487);await x(1840)
  }
  if(!v)await west()
  await basket()
  if(v===1)await west()
  const old=await trip();await page.reload({waitUntil:'domcontentloaded'})
  await page.locator('.titleCard .choices button').filter({hasText:'继续上次进度'}).first().click({timeout:25000})
  await see('.world32 .bottom48',16000);await wait(550)
  const q=await trip();assert.equal(q.lift,v+1);assert.equal(q.bag,3);assert.equal(q.powder,old.powder)
  assert(Math.abs(q.x-old.x)<6&&Math.abs(q.y-old.y)<6)
  if(v!==2)assert.equal(q.rumor,7)
  log('WALK AND RELOAD PASS',JSON.stringify(q))
 }catch(e){
  log('FAIL',String(e.stack).slice(0,650))
  log('SCREEN',await trip().catch(()=>null),(await page.locator('body').innerText().catch(()=>'' )).slice(0,430))
  await snap('failed').catch(()=>{});errors.push(String(e))
 }finally{log('AUDIO',[...audio].join(','));await page.close()}
}
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--no-sandbox','--disable-dev-shm-usage']})
 try{await Promise.all([play(browser,0),play(browser,1)]);await play(browser,2)}finally{await browser.close()}
 if(!process.argv[2]){
  console.log('Audible files',Array.from(audible).sort().join(','))
  for(const animal of ['hen','cat','dog','cow','duck','flap'])
    if(!Array.from(audible).some(s=>s.includes('-'+animal)))errors.push('no audio from '+animal)
 }
 assert.equal(errors.length,0,errors.slice(0,3).join('\n'));console.log('V49 PASS')
})().catch(e=>{console.error(e);process.exitCode=1})
