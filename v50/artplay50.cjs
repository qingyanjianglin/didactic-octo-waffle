// Deliberately hold only animation images in a clean test context. After the
// initial walk, let those same requests finish and check the rendered frame IDs.
const assert=require('node:assert/strict'),fs=require('node:fs')
const {chromium}=require('playwright-core')
async function validate(browser,base,create=require('./creator50.cjs')){
 const page=await browser.newPage({viewport:{width:1440,height:810},locale:'zh-CN',serviceWorkers:'block'})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 let release,free=new Promise(resolve=>{release=resolve})
 await page.route(/\/ink39-\d+\.webp(\?.*)?$/,async route=>{await free;await route.continue().catch(()=>{})})
 await page.addInitScript(()=>{
   const proto=CanvasRenderingContext2D.prototype,draw=proto.drawImage
   const seen=window.artlog50={old:0,coldHero:0,coldNpc:0,warmHero:0,warmNpc:0,walk:0,invalid:0,first:[]}
   proto.drawImage=function(img,...args){
     const result=draw.call(this,img,...args)
     if(!this.canvas.classList.contains('field32'))return result
     const file=img.currentSrc||img.src||''
     if(/\/(?:folk32|hero32)-\d+\.webp/.test(file))seen.old++
     if(args.some(x=>!Number.isFinite(x)))seen.invalid++
     const idle=img.naturalWidth===1440&&img.naturalHeight===108&&args[2]===80
     const moving=/\/ink39-(\d+)\.webp(?:\?.*)?$/.exec(file)
     if(idle||moving){
       const id=idle?args[0]/80:Number(moving[1])
       const hero=id===14||id===15
       seen[(idle?'cold':'warm')+(hero?'Hero':'Npc')]++
       if(!idle&&hero&&[128,256,384].includes(args[1]))seen.walk++
       if(seen.first.length<28)seen.first.push([id,idle?'local':'motion'])
     }
     return result
   }
 })
 const report=()=>page.evaluate(()=>window.artlog50)
 const stride=async key=>{await page.keyboard.down(key);try{await page.waitForTimeout(530)}finally{await page.keyboard.up(key)}}
 try{
   await page.goto(base,{waitUntil:'domcontentloaded',timeout:45000})
   await page.locator('.titleCard .choices button').filter({hasText:'开始旅程'}).first().waitFor({state:'visible',timeout:35000})
   await create(page,0)
   await page.waitForFunction(()=>artlog50.coldHero>4&&artlog50.coldNpc>4,null,{timeout:10000})
   await stride('d')
   const before=await report()
   assert(before.first.length&&before.first.every(([,mode])=>mode==='local'))
   assert.equal(before.old+before.invalid+before.warmHero+before.warmNpc,0)
   fs.mkdirSync('proof',{recursive:true})
   await page.screenshot({path:'proof/cold50.jpg',quality:87})
   release()
   await page.waitForFunction(()=>artlog50.warmHero>4&&artlog50.warmNpc>4,null,{timeout:25000})
   await stride('a')
   await page.screenshot({path:'proof/warm50.jpg',quality:87})
   const after=await report()
   assert(after.walk>0)
   assert.equal(after.old+after.invalid,0)
   assert.equal(await page.locator('.world32 canvas.field32').evaluate(c=>getComputedStyle(c).filter),'none')
   assert.deepEqual(errors,[])
   console.log('Ink checks with delayed sheets, cold / decoded walk:',JSON.stringify(after))
 }catch(e){console.error('Art checks',errors,await report().catch(()=>null));throw e}
 finally{release();await page.close()}
}
module.exports=validate
if(require.main===module)(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--no-sandbox','--disable-dev-shm-usage']})
 try{await validate(browser,process.argv[2]||'http://127.0.0.1:8450/v50/')}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
