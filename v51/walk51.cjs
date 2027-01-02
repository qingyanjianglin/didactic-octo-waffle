const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),fs=require('node:fs')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--no-sandbox','--disable-dev-shm-usage']})
 const p=await b.newPage({viewport:{width:1440,height:810},serviceWorkers:'block',locale:'zh-CN'})
 const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log('Walking runtime',e.stack)})
 const snap=async label=>{fs.mkdirSync('proof',{recursive:true});await p.screenshot({path:'proof/hill-'+label+'.jpg',quality:87})}
 const wait=ms=>p.waitForTimeout(ms)
 const play=key=>p.locator('[data-act="'+key+'"]').click()
 const ready=()=>p.locator('.world32 .bottom48').waitFor({state:'visible'})
 const status=()=>p.evaluate(()=>{
   const d=JSON.parse(localStorage.getItem('wutong-world-bell25-v51')),q=d.slots[d.active].auto.water32
   return {x:q.x,y:q.y,room:q.mem.room34||0,mark:document.querySelector('.place32')?.textContent}
 })
 const hold=async (k,f)=>{await p.keyboard.down(k);try{await f()}finally{await p.keyboard.up(k)}}
 try{
  await p.addInitScript(()=>{
   const image=CanvasRenderingContext2D.prototype.drawImage,fill=CanvasRenderingContext2D.prototype.fillText
   const trace=window.walk51={camera:[],loading:0}
   CanvasRenderingContext2D.prototype.drawImage=function(img,...args){
    if(this.canvas.classList.contains('field32')&&args.length===4&&args[2]===3030&&args[3]===1220){
     const m=this.getTransform()
     trace.camera.push({x:(this.canvas.width*.5-m.e)/m.a,y:(this.canvas.height*.5-m.f)/m.d,t:performance.now()})
    }
    return image.call(this,img,...args)
   }
   CanvasRenderingContext2D.prototype.fillText=function(txt,...args){
    if(String(txt).includes('正在载入'))trace.loading++
    return fill.call(this,txt,...args)
   }
  })
  await p.goto(process.argv[2],{waitUntil:'domcontentloaded'})
  await p.locator('.titleCard .choices button').filter({hasText:'开始旅程'}).first().click()
  await play('book');await p.locator('.atlas49 input').fill('蓝银草');await play('soul/plain29-16');await play('confirm')
  await play('tab/2');await play('path/2');await play('tab/7');await play('filter/7');await play('gift/60');await play('start')
  await ready();await wait(530)
  const canvas=await p.locator('canvas.field32').elementHandle()
  const travel=async (key,amount)=>{
   const start=await p.evaluate(()=>walk51.camera.length)
   if(key)await hold(key,()=>wait(amount));else{await p.mouse.click(920,579);await wait(580)}
   const frames=await p.evaluate(i=>walk51.camera.slice(i),start)
   assert(frames.length>=2)
   await wait(340)
   let deltas=frames.slice(1).map((a,j)=>a.t-frames[j].t).sort((a,b)=>a-b)
   console.log('Movement',key||'tap',frames.length,frames.at(-1).x-frames[0].x,'px',deltas[Math.floor(deltas.length*.5)],'ms median')
  }
  await travel('d',670);await travel('',0)
  await hold('a',()=>p.waitForFunction(()=>walk51.camera.at(-1)?.x<937,null,{timeout:45000}))
  await wait(350)
  for(let step=0;step<10;step++){
   const pos=await status(),dx=905-pos.x
   if(Math.abs(dx)<17)break
   await hold(dx<0?'a':'d',()=>wait(Math.max(50,Math.abs(dx)*3.3)))
   await wait(260)
  }
  const start=await status();console.log('At north street',start);assert(Math.abs(start.x-905)<27)
  await snap('square')
  await hold('w',async()=>{
    for(const [district,tag] of [['三桥溪','bridge'],['后山牧场','pasture']]){
      await p.locator('.place32').filter({hasText:district}).waitFor({state:'visible',timeout:56000})
      await snap(tag)
    }
  })
  await wait(390);const top=await status()
  assert(top.y< -3070&&top.room===0)
  assert(await p.evaluate(c=>c.isConnected&&c===document.querySelector('canvas.field32'),canvas))
  assert.equal(await p.evaluate(()=>walk51.loading),0)
  await p.reload({waitUntil:'domcontentloaded'})
  await p.locator('.titleCard .choices button').filter({hasText:'继续上次进度'}).first().click()
  await ready();await wait(430)
  assert(Math.abs((await status()).y-top.y)<2)
  await hold('s',()=>p.waitForFunction(()=>walk51.camera.at(-1)?.y>327,null,{timeout:73000}))
  await wait(430);const end=await status();assert(end.room===0&&end.y>325)
  assert.equal(await p.evaluate(()=>walk51.loading),0)
  assert.deepEqual(errors,[]);console.log('Walked from the street to the hill and back, same overworld, no load, resumed in pasture.',top,end)
 }catch(e){await snap('failure').catch(()=>{});console.error('Hill failure',await status().catch(()=>null));throw e}
 finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
