// Run with Node + @napi-rs/canvas. Never writes the build or a player's save.
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path')
const {Image,createCanvas,loadImage}=require('@napi-rs/canvas')
const root=process.argv[2],base=process.argv[3],temp=process.env.ART_PROOF_DIR
const read=(name,dir=root)=>fs.readFileSync(path.join(dir,name))
const dust=read('blood28.js').toString(),game=read('play27.js').toString()
let delayed=true,requests=[],waiting=[],age=8
const ctx={years:{age:()=>age},state:{years:true},document:{createElement:()=>createCanvas(30,30)},Image:function(){
  const obj=new Image(),assign=Object.getOwnPropertyDescriptor(Image.prototype,'src').set
  Object.defineProperty(obj,'src',{set(value){
    if(value.startsWith('data:'))assign.call(obj,Buffer.from(value.split(',')[1],'base64'))
    else {
      requests.push(value)
      // Capturing delayed files lets us force a genuinely cold first call.
      if(delayed){
        let resolve
        const p=new Promise(r=>{resolve=r})
        Object.defineProperty(obj,'decode',{value:()=>p})
        waiting.push(async()=>{assign.call(obj,read(value));await Image.prototype.decode.call(obj);resolve()})
      }else assign.call(obj,read(value))
    }
  }})
  return obj
}}
const prepared=source=>source.replace('return {artReady50:', 'return {idle50,villageExterior45,artReady50:').replace('return {prime40:id=>','return {villageExterior45,prime40:id=>')+';this.pixel=pixel32'
const slice=(code,begin,end)=>{const a=code.indexOf(begin),b=code.indexOf(end,a+1);assert(a>=0&&b>a);return code.slice(a,b)}
const old=base?read('blood28.js',base).toString():''
vm.runInNewContext(prepared(dust),ctx,{filename:'blood28.js',displayErrors:false})
const hero=ctx.pixel
function proof(name,canvas){
 if(temp){fs.mkdirSync(temp,{recursive:true});fs.writeFileSync(path.join(temp,name+'.png'),canvas.toBuffer('image/png'))}
}
function alpha(c,x,y,w,h) {
 let visible=0
 const d=c.getImageData(x,y,w,h).data
 for(let k=3;k<d.length;k+=4)if(d[k]>192)visible++
 return visible
}
async function validate(){
 await hero.idle50.decode()
 assert(hero.artReady50());assert.equal(hero.idle50.naturalWidth,1440)
 const view=createCanvas(6*134,3*130),c=view.getContext('2d')
 const people=Array.from({length:14},(_,i)=>({resident:true,i,id:hero.village35.roster[i][1]})).concat([{id:'hero',age:8},{id:'hero',age:18},{id:2,name:'村长'},{id:8,name:'蒲青'}])
 let count=0
 function exercise(t,act,dir,mode=0){
  c.clearRect(0,0,view.width,view.height)
  people.forEach((p,i)=>{
   const x=i%6*134,y=Math.floor(i/6)*130
   age=p.age||8
   const os={...p,gait:t*.011,mood39:mode,work36:mode===4}
   if(mode===5)os.pass38={v:(t%1000)/1000}
   assert(hero.actor(c,p.id,x+67,y+121,100,dir,act,t,0,os))
   assert(alpha(c,x,y,134,130)>800,'empty actor '+i+' '+act+' '+t)
   count++
  })
 }
 exercise(0,'idle',1);proof('first-frame',view)
 for(let i=0;i<20;i++)exercise(i*126,'walk',i%2?1:-1)
 assert.equal(requests.length,18);assert(requests.every(f=>/^ink39-\d+\.webp$/.test(f)))
 delayed=false
 await Promise.all(waiting.map(fn=>fn()))
 await new Promise(resolve=>setImmediate(resolve))
 exercise(0,'idle',1);proof('loaded',view)
 for(const act of ['walk','idle','dash','attack','hit','guard'])for(let i=0;i<16;i++)exercise(i*87,act,i%2?1:-1)
 for(const mood of [4,5,10,11])for(let i=0;i<8;i++)exercise(i*124,'idle',i%2?1:-1,mood)
 console.log('Actor paint checks:',count,'visible. Requests:',requests.length,'ink sheets only.')
 const animalSrc='const tau=Math.PI*2;'+slice(game,'  function oval(c,x,y,w,h,fill,stroke,width=1)','  const paths=new Map();')+slice(game,'  const wild32=new Set()', '  function actor32(')+';this.beast=creature32'
 vm.runInNewContext(animalSrc,ctx,{filename:'play27.js',displayErrors:false})
 const ff=createCanvas(8*190,4*156),g=ff.getContext('2d')
 let animals=0,minAlpha=Infinity
 for (const cycle of [undefined,-.3,.25,.76,NaN,2.8,Infinity,.5]) {
  let col=0
  for (const kind of [-2,0,1,2,3,4,5,6]) {
   let row=0
   for(const state of ['', 'stun', 'warn', 'charge']) {
    let x=190*col,y=156*row
    for(let t=0;t<6;t++){
      g.clearRect(x,y,190,156)
      ctx.beast(g,{x:x+95,y:y+136,angle:t%2?0:Math.PI,state},{walking:true,cycle},t*.15,.81,kind,false)
      const paint=alpha(g,x,y,190,124)
      minAlpha=Math.min(minAlpha,paint)
      assert(paint>360,'empty beast '+[kind,cycle,state,t,paint])
      animals++
    }
    row++
   }
   col++
  }
 }
 proof('wild',ff)
 console.log('Beast paint checks:',animals,'visible. Minimum opaque pixels above shadow:',minAlpha)
 const bg=await loadImage(read('village35.webp'))
 const art=hero.villageExterior45(bg)
 proof('village',art)
 if(old){
   const prev={...ctx}
   vm.runInNewContext(prepared(old),prev,{filename:'old.js',displayErrors:false})
   const original=prev.pixel.villageExterior45(bg)
   proof('old',original)
   for(const [k,x,y,w,h] of [['roof',125,80,332,105],['plaster',127,188,310,118],['road',490,420,834,104],['shade',1833,410,243,81],['whole',0,0,3030,1220]]){
    function measure(canvas,prior){
      const data=canvas.getContext('2d').getImageData(x,y,w,h).data
      let lum=0,sat=0,hot=0
      for(let k=0;k<data.length;k+=4){
       const [r,g,b]=[data[k],data[k+1],data[k+2]],l=.213*r+.715*g+.072*b
       const v=prior?(.935*.99*l+1.275):l
       lum+=v;sat+=(Math.max(r,g,b)-Math.min(r,g,b))*(prior?.79*.935*.99:1)
       if(v>228)hot++
      }
      return [lum,sat,hot*100].map(n=>+(n/(w*h)).toFixed(2))
    }
    console.log('Daylight',k,'(luma, chroma, % over 228)',measure(original,true),'to',measure(art,false))
   }
 }
}
validate().catch(e=>{console.error(String(e.stack).slice(-1100));process.exitCode=1})
