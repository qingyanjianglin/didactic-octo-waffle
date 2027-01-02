// Boundary cases, replay-safe drops, independent pressure and absorption tests.
const fs=require('node:fs'),assert=require('node:assert/strict')
const text=fs.readFileSync(process.argv[2]+'/blood28.js','utf8')
const {H,W,G,B}=Function(text.slice(text.indexOf('const Bestiary53='),text.indexOf('const Canopy50='))+';return {H:Hunt52,W:Wild51,B:Bones52,G:Guild52}')()
function blank(stat=5){
 return {rep:{wild:0},path:{steps:6,rings:[]},years:{seed:47},childhood:{stage:2,lesson:1},ring:null,gorge:null,birth:{stats:[7,stat,5,5,8,6,7,7]},water32:{mem:{}}}
}
const ref=blank(),strong=blank(10)
assert.equal(H.tolerance(ref).limit,423)
assert(H.tolerance(strong).limit>=600)
assert.equal(H.risk(ref,1010,10).chance,0);assert(H.risk(strong,1010,10).chance>0)
assert(H.risk(strong,500,10).chance>H.risk(strong,600,10).chance)
for(let age of [10000,21856,24012,149999])for(let stat of [3,5,9,10]){
 const p=blank(stat);p.traits={health:25}
 let s=H.ensure(p);s.guild.hire=4
 const hire=G.use(s.guild)
 assert.equal(hire.level,94)
 const {a}=H.collect(p,{name:'赤鬃狮',age,type:5})
 assert.equal(H.risk(p,age,10).chance,0)
 assert.equal(H.settle(p,a.uid,9,()=>0),'blocked')
 assert.equal(s.loose.length,1);assert(s.bones.bag.every(b=>b.uid===a.uid))
 assert.equal(H.settle(p,a.uid,10,()=>0),'dead')
 assert.equal(s.death.uid,a.uid);assert(!p.ring&&H.valid(JSON.parse(JSON.stringify(p))))
 assert.equal(H.settle(p,a.uid,10,()=>0),'blocked')
}
for(const p of [ref,strong]){
 for(const [i,age] of [125,650,1555,4378,12000,16000,30500,41000,96000].entries()){
  const {a}=H.collect(p,{name:'铁甲犀',type:2,age})
  const lv=(i+1)*10,r=H.risk(p,age,lv)
  assert.equal(r.n,i)
  if(i===1)assert.equal(H.risk(p,1060,20).chance>0,p===strong)
  if(i===2)assert(r.chance>70)
  if(i===3)assert.equal(H.risk(p,10200,40).chance>0,p===strong)
  if(i===4&&p===ref)assert.equal(r.limit,12000)
  assert.equal(H.settle(p,a.uid,lv,()=>0),'bound')
  assert.equal(H.settle(p,a.uid,lv,()=>0),'blocked')
  assert.equal(H.count(p),i+1);assert.equal(p.hunt52.rings[i].age,age)
  assert(H.valid(JSON.parse(JSON.stringify(p))))
 }
 assert.equal(H.risk(p,100000,100).ready,false)
}
const p=blank(),drop=H.collect(p,{name:'青翎隼',type:3,age:422})
assert.equal(H.settle(p,drop.a.uid,10,()=>.99),'hurt')
assert.equal(p.water32.mem.qi48,0);assert.equal(p.hunt52.loose.length,0)
const u=H.collect(p,{name:'青翎隼',type:3,age:422});assert.notEqual(u.a.uid,drop.a.uid)
assert(H.valid(p));p.hunt52.loose.push(u.a);assert(!H.valid(p))
console.log('All nine ring slots, first 423y, strong 600y, exceptions at 1/2/4, normal 3/5, injury, stored death, no duplicate rewards OK.')
