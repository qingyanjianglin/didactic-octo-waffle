// Live camera transform only. No writes to game state or saves.
const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),fs=require('node:fs')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--no-sandbox','--disable-dev-shm-usage']})
 const p=await b.newPage({viewport:{width:1440,height:810},serviceWorkers:'block'})
 const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log('Farm runtime',e.stack)})
 const snap=async label=>{fs.mkdirSync('proof',{recursive:true});await p.screenshot({path:'proof/farm-'+label+'.jpg',quality:82})}
 const wait=ms=>p.waitForTimeout(ms)
 const play=key=>p.locator('[data-act="'+key+'"]').click()
 const ready=()=>p.locator('.world32 .bottom48').waitFor({state:'visible'})
 const status=()=>p.evaluate(()=>{
   const d=JSON.parse(localStorage.getItem('wutong-world-bell25-v51')),s=d.slots[d.active].auto,q=s.water32
   return {x:q.x,y:q.y,rice:q.mem.l36i0||0,cut:q.mem.grain51||0,water:q.mem.sluice51||0}
 })
 try{
  await p.addInitScript(()=>{
   const native=CanvasRenderingContext2D.prototype.drawImage
   CanvasRenderingContext2D.prototype.drawImage=function(img,...params){
    if(img.width===1820&&img.height===1220&&this.canvas.classList.contains('field32')){
     const m=this.getTransform()
     window.eastCamera51={x:(this.canvas.width*.5-m.e)/m.a,y:(this.canvas.height*.5-m.f)/m.d,a:m.a,d:m.d,e:m.e,f:m.f}
    }
    return native.call(this,img,...params)
   }
  })
  await p.goto(process.argv[2],{waitUntil:'domcontentloaded'})
  await p.locator('.titleCard .choices button').filter({hasText:'开始旅程'}).first().click()
  await play('book');await p.locator('.atlas49 input').fill('蓝银草');await play('soul/plain29-16');await play('confirm')
  await play('tab/2');await play('path/2');await play('tab/7');await play('filter/7');await play('gift/60');await play('start')
  await ready();await wait(520)
  const first=await status()
  await p.keyboard.down('d')
  try{await p.waitForFunction(()=>window.eastCamera51?.x>=3200,null,{timeout:40000})}finally{await p.keyboard.up('d')}
  await wait(490);await snap('approach')
  const tap=async (x,y)=>{
   const [u,v]=await p.evaluate(([x,y])=>{
    const c=document.querySelector('canvas.field32'),box=c.getBoundingClientRect(),m=window.eastCamera51
    return [box.left+(x*m.a+m.e)*box.width/c.width,box.top+(y*m.d+m.f)*box.height/c.height]
   },[x,y])
   assert(u>0&&v>0&&u<1440&&v<810)
   await p.mouse.click(u,v)
  }
  await tap(3280,302)
  await p.locator('.hand32').filter({hasText:'看田'}).waitFor({state:'visible',timeout:10000})
  const after=await status()
  assert(after.cut&4);assert.equal(after.rice,first.rice+2)
  await p.keyboard.press('e');await wait(140)
  assert.equal((await status()).rice,after.rice)
  await snap('cut')
  await p.keyboard.down('d')
  try{await p.locator('.hand32').filter({hasText:'引水'}).waitFor({state:'visible',timeout:12000})}finally{await p.keyboard.up('d')}
  await p.keyboard.press('e');await wait(360)
  const flooded=await status();assert(flooded.water>0)
  await snap('irrigate')
  await p.reload({waitUntil:'domcontentloaded'})
  await p.locator('.titleCard .choices button').filter({hasText:'继续上次进度'}).first().click()
  await ready();await wait(380)
  const re=await status()
  assert.equal(re.cut,flooded.cut);assert.equal(re.rice,after.rice);assert.equal(re.water,flooded.water)
  assert.deepEqual(errors,[]);console.log('Farm live OK. Village, one-click harvest, no repeat reward, E to irrigate, persistence.',re)
 }catch(e){await snap('failure').catch(()=>{});console.error('Farm failure',await status().catch(()=>null));throw e}
 finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
