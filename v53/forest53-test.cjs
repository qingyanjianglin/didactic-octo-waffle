'use strict'
const assert=require('node:assert/strict')
const g=require('node:fs').readFileSync(process.argv[2]+'/blood28.js','utf8')
const {C,E,G,H,B}=Function(g.slice(g.indexOf('const Bestiary53='),g.indexOf('function Grove50('))+';return {C:Canopy50,E:Ecology53,G:Bones52,H:Hunt52,B:Bestiary53}')()
const seed=n=>({...C.fresh(),seed:n})
for(const [land51,mid,w] of [[1,2096,23552],[0,1632,15360]])for(const x of [547,947,3200,w-1]){
 const d={land51,down:[0,1,6],traces:5,clocks:Array(217).fill(0),seed:11},h={x,y:mid}
 assert(C.valid(d));C.migrate(d,h)
 assert(C.valid(d));assert.equal(h.y,C.M)
 assert.deepEqual(d.seen53,[0,2]);assert.deepEqual(d.down,[0,1])
 assert(h.x>=547&&h.x<=C.M)
}
const totals=Array.from({length:5},()=>[0,0,0,0,0])
let spiritual=0,weak=0,duels=0,density=[0,0,0,0,0,0,0]
for(let i=1;i<=30;i++){
 const d=seed(i),f=C.create(d)
 assert.equal(f.pack.length,315)
 assert.deepEqual([1,2,3,4].map(n=>f.bosses.filter(a=>a.boss===n).length),[8,4,2,1])
 assert.equal(f.bosses.at(-1).species,47)
 assert.equal(f.bosses.at(-1).age,145000)
 assert(new Set(f.pack.map(a=>a.species)).size>=61)
 for(const a of f.pack){
  const z=C.zone(a.ox,a.oy)
  assert(C.radius(a.ox,a.oy)<=C.R)
  if(z===4&&a.tier<3){assert(a.spirit);spiritual++}
  if(!z&&a.weak&&a.age>=1000)weak++
  if(!a.boss)totals[z][a.tier]++
 }
 const rnd=C.rand(87612+i)
 for(let k=0;k<1000;k++){
  const t=rnd()*Math.PI*2,r=(C.R-120)*Math.sqrt(rnd())
  const x=C.M+r*Math.cos(t),y=C.M+r*Math.sin(t)
  const n=f.pack.filter(a=>Math.abs(x-a.x)<560&&Math.abs(y-a.y)<315).length
  density[Math.min(6,n)]++
  const [ex,ey]=f.local(C.M+2*C.R*Math.cos(t),C.M+2*C.R*Math.sin(t))
  assert(Math.abs(C.radius(ex,ey)-C.R)<.1)
 }
 const a=f.pack[6],b=f.pack[7],h={x:a.ox,y:a.oy-150}
 assert(!f.bait(f.pack[0]));assert(f.bait(a));assert.equal(f.nearbyBoss(a),b)
 let seen=false
 for(let k=0;k<1000;k++){
  h.y=Math.max(b.oy+385,h.y-9.5)
  f.tick(.035,h,null,15,1,0)
  if(a.duel)seen=true
 }
 assert(seen);assert(a.down!==b.down)
 const w=a.down?b:a
 assert(w.defiant&&w.vigor<1&&C.valid(d));duels++
 const fresh=E.trial({...w,vigor:1},12,1),hurt=E.trial(w,12,1)
 assert(hurt.enemyHp<fresh.enemyHp&&hurt.wildForce50<fresh.wildForce50)
 const resume=C.create(JSON.parse(JSON.stringify(d))).pack[w.j]
 assert(resume.defiant&&resume.vigor===w.vigor)
 const p={water32:{forest50:d},path:{steps:10,rings:[]}}
 const drop=H.collect(p,resume).a
 assert(drop.defiant&&drop.species===w.species&&drop.age===w.age)
}
console.log('Forest 53: counts by habitat and age, 30k camera samples, exceptions, territorial contests',totals,density,{spiritual,weak,duels})
assert(weak>0&&spiritual>0)
assert(density[1]+density[2]>=(30000-density[0])*.97)
assert(density[5]+density[6]<20)
for(let i=0;i<4;i++)assert.equal(Math.max(...totals[i]),totals[i][i])
for(const [mood,age,rank,intent] of [['猎食',10,45,'避人'],['猎食',100000,15,'猎食'],['温和',100000,15,'温和'],['温和',30,90,'避人'],['避人',100000,10,'温和'],['反击',1000,10,'反击']]){
 const f=C.create(seed(911)),a=f.pack[40]
 Object.assign(a,{mood,age,plant:false,weak:false,x:6200,y:9600})
 f.tick(.03,{x:6240,y:9600},null,rank,0,0)
 assert.equal(a.intent,intent)
}
for(const [i,age] of [13,120,1210,12000,121000].entries()){
 const counts=[0,0]
 for(let j=0;j<100000;j++){
  const a={uid:'hunt-'+j+'-1',type:0,age,name:B.list[0].name}
  if(G.drop(G.fresh(),a))counts[0]++
  if(G.drop(G.fresh(),{...a,defiant:true}))counts[1]++
 }
 assert(Math.abs(counts[0]/100000-[.001,.002,.004,.007,.01][i])<.001)
 assert(Math.abs((counts[1]-counts[0])/100000-.025)<.002)
 console.log('First-kill bone totals /100000 (regular, defiant)',age,counts)
}
