// These checks run against the assembled files with no DOM or native canvas.
const fs=require('node:fs'),assert=require('node:assert/strict')
const file=n=>fs.readFileSync(process.argv[2]+'/'+n+'.js','utf8')
const world=file('blood28'),combat=file('play27'),rings=file('ring29')
const start=world.indexOf('const Bestiary53='),end=world.indexOf('const Wild51=',start)
assert(start>=0&&end>start)
const {B,H,G,R}=Function('myths',world.slice(start,end)+'\n'+rings.slice(rings.indexOf('const ring29='))+'\nreturn {B:Bestiary53,H:Hunt52,G:Bones52,R:ring29}')({byId:{lightning:{name:'蓝电霸王龙'}}})
const A=Function(combat.slice(combat.indexOf('const action22 ='),combat.indexOf("if(typeof module!=='undefined'&&module.exports)module.exports=action22;"))+';return action22')()
const player=()=>({birth:{spirit:'lightning',stats:[6,8]},path:{rings:[],steps:0},traits:{health:5},rep:{wild:0},ring:null})
const get=(p,b)=>H.collect(p,{...b,species:b.id,age:102}).a
assert(B.list.length>=56)
for(const key of ['name','skill','note'])assert.equal(new Set(B.list.map(a=>a[key])).size,B.list.length)
assert(B.list.some(a=>a.spirit)&&B.list.some(a=>a.weak)&&B.list.filter(a=>a.plant).length>=8)
const ops=new Set(),variations=new Set()
for(const beast of B.list){
 const p=player(),a=get(p,beast)
 assert(H.valid(p));assert.equal(a.species,beast.id);assert.equal(a.element,beast.element)
 const fit=B.affinity(beast,'蓝电霸王龙')
 if(beast.dragon)assert.equal(fit.rank,'同脉')
 if(beast.plant)assert.equal(fit.rank,'异源')
 assert.equal(H.settle(p,a.uid,10,()=>.12),'bound')
 assert(H.valid(JSON.parse(JSON.stringify(p))))
 assert(a.bonus53>=fit.min&&a.bonus53<=fit.max)
 p.ring29={slot:0,pages:Array.from({length:3},()=>Array(9).fill((beast.school+2)%6))}
 const ring=R.config(p)
 assert.equal(ring.names[0],beast.skill);assert.equal(ring.set[0],beast.school)
 const c={hp:120,energy:55,power:1,proc:(s,b,v)=>v+1}
 B.bind(p,c)
 const s=A.create(c),b=s.boss
 s.hero.hp=50;s.hero.skill=3
 const kind=beast.trigger==='重击命中'?'heavy':beast.trigger==='魂技命中'?'skill':'basic'
 const hit=c.proc(s,b,40,kind)
 assert.equal(s.stats.species53,1,beast.name)
 c.proc(s,b,40,kind);assert.equal(s.stats.species53,1)
 const result={生:s.hero.hp>50,盾:s.hero.shield>0,灵:s.hero.energy>55,破:b.armor>0,刺:hit>41,雷:hit>41,冰:b.slow>0,缚:b.root27>0,火:b.burn>0,风:s.hero.skill<3}
 assert(result[beast.op],beast.skill);ops.add(beast.op)
 const state=structuredClone(p)
 state.hunt52.rings[0].species=(beast.id+1)%B.list.length
 assert(!H.valid(state))
 for(const age of [17,150,2500,12000]){
  let depth=0,trace=[]
  const ctx=new Proxy({},{
    get(t,k){return (...v)=>{assert(v.filter(i=>typeof i==='number').every(Number.isFinite));if(k==='save')depth++;if(k==='restore')depth--;trace.push(k,...v)}},
    set(t,k,v){trace.push(k,v);return true}
  })
  ctx.globalAlpha=1
  B.draw(ctx,{x:100,y:150,walk:true,cycle:.42,dir:-1,species:beast.id,age},2,1,false)
  assert.equal(depth,0);assert(trace.length>80);variations.add(JSON.stringify(trace.slice(1)))
 }
}
assert.equal(variations.size,B.list.length*4)
const p=player(),roll=new Set()
for(const n of [0,.45,.99]){
 const a=get(p,B.list[56]);B.roll(a,p,()=>n);roll.add(a.bonus53)
 assert.equal(B.entry(a).skill,'青藤缠足')
}
assert(roll.size>=2)
const d=G.fresh()
for(const id of [40,42]){
 const a=get(p,B.list[id]);assert(G.drop(d,a,true))
}
assert(G.valid(d));assert.notEqual(d.bag[0].species,d.bag[1].species)
console.log('Bestiary53:',B.list.length,'distinct species and inherited arts,',ops.size,'combat effect families,',variations.size,'growth models, aptitude, equipment and save roundtrip OK.')
