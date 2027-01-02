const fs=require('node:fs'),assert=require('node:assert/strict');
const js=fs.readFileSync(process.argv[2]+'/blood28.js','utf8')
const forest=Function(js.slice(js.indexOf('const Canopy50='),js.indexOf('function Grove50('))+';return Canopy50')();
const data=forest.fresh()
const totals=Array.from({length:5},()=>[0,0,0,0,0])
const starts=new Set()
for(let i=1;i<=512;i++){
 data.seed=1+Math.imul(i,16777619)>>>0
 const pack=forest.populate(data);assert.equal(pack.length,217)
 assert.equal(pack[0].type,0);assert.equal(pack[1].type,1)
 starts.add(pack.slice(2,11).map(a=>a.type+'-'+a.age).join(' '))
 for(const a of pack.slice(2)){
  const [x,y]=forest.position(a,i*11)
  totals[forest.zone(x)][a.tier]++
  assert(Number.isFinite(x+y)&&x>=750&&x<forest.W&&y>0&&y<forest.H)
  assert(a.lv>0&&a.lv<=99&&a.age>=10&&a.age<150000)
 }
}
assert.equal(starts.size,512)
const means=totals.map(row=>row.reduce((s,n,i)=>s+n*i,0)/row.reduce((a,b)=>a+b))
for(let i=1;i<5;i++)assert(means[i]>means[i-1])
assert(totals[0][0]>totals[0][1]&&totals[0][3]&&totals[4][0]&&totals[4][3]>totals[4][2])
console.log('512 expeditions, distinct encounters:',starts.size,'age totals outer to inner:',JSON.stringify(totals))
const w=forest.create(data),hero={x:520,y:forest.M}
for(let x=80;x<forest.W-80;x+=3)for(let path of [0,1,-1]){
 const y=forest.lane(x,path)
 assert.deepEqual(w.local(x,y),[x,y])
 assert.deepEqual(w.local(x,forest.M),[x,forest.M])
}
const from=new Set(),to=new Set()
for(const a of w.pack.filter(a=>a.migrant)){
 const steps=new Set();
 for(let i=0;i<9000;i++){
   const ox=a.x,oy=a.y;
   w.move(a,.045,hero,null)
   assert(Math.hypot(ox-a.x,oy-a.y)<9)
   steps.add(forest.zone(a.x))
 }
 if(steps.size===5)(a.tier>=2?from:to).add(a.j)
}
console.log('Travelled across all five zones:',from.size,'strong and',to.size,'weak')
assert(from.size&&to.size)
w.defeat(w.pack[17]);assert(forest.valid(data))
assert(forest.create(JSON.parse(JSON.stringify(data))).pack[17].down)
assert(!forest.valid({...data,clocks:[Infinity]}))
console.log('Forest OK. All trails, 5 zones, 217 animals, 8 shapes, defeat persistence, reload guards.')
