const fs=require('node:fs'),assert=require('node:assert/strict')
const js=fs.readFileSync(process.argv[2]+'/blood28.js','utf8')
const extract=(a,b)=>{const i=js.indexOf(a),j=js.indexOf(b,i);assert(i>=0&&j>i,a);return js.slice(i,j)}
const test=Function(`
 const cl=(v,a,b)=>Math.max(a,Math.min(b,v))
 ${extract('const village35=', 'const roads46=')}
 const V=village35,hero={x:3240,y:538},m={},room=0,passing=false,viewing=false,rest49=false,duel49=false,clock=17
 let day36=0,target=null
 const noop=()=>{},gameSound={effect:noop},log33=noop,hint49=noop,reset=()=>{target=null},recover48=noop
 ${extract('const get36=k=>', 'const favors36=')}
 ${extract('function fieldStatus51(', 'const eastArt51=')}
 ${extract('function farmNear51()', 'function footTap35(')}
 function click(i){
  const p=i===10?[3890,797]:V.plots51[i].slice(0,2).map((n,j)=>(n+V.plots51[i][j+2])/2)
  if(!farmTap51(p))throw Error('tap failed')
  while(target){
    if(!V.clear(0,[hero.x,hero.y],[target.x,target.y]))throw Error('route clipped')
    hero.x=target.x;hero.y=target.y;
    const a=target.a;target=target.next
    if(a)farmWork51(a.field51)
  }
 }
 return {V,m,hero,click,near:farmNear51,status:t=>fieldStatus51(m,day36,t),next:()=>day36++}
`)()
const {V,m,hero,click,near,status,next}=test
assert.equal(V.dimensions(0)[0],4850)
for(const y of [455,492,538])assert(V.clear(0,[1964,y],[4750,y]),'east gate at '+y)
for(let i=2;i<10;i++){
 const [l,t,r,b]=V.plots51[i]
 assert(!V.free(0,[l+5,t+5]))
 for(const pt of [[l-16,t],[r+16,b],[r,t-16],[l,b+16]]){
  assert(V.free(0,pt),pt.join(','))
  assert.deepEqual(V.route(0,[1964,538],pt).at(-1),pt)
 }
}
click(2);assert.equal(m.l36i0,2);assert.equal(near().name,'看田');click(2);assert.equal(m.l36i0,2)
click(3);assert(m.sluice51);assert.equal(status(39)(3),5)
for(const i of [3,4,7,8])assert.equal(status(41)(i),0)
click(5);assert.equal(m.l36i2,1)
click(9);assert.equal(m.l36i0,4);assert.equal(m.grainB51,2)
next();assert.equal(status(137)(2),0)
click(10);assert(m.sluice51);assert.equal(m.grain51,0)
click(0);click(1);assert.equal(m.straw46,1);assert.equal(m.l36i0,6)
console.log('East bank OK. 10 fields, 2 bridges, 3 east crossings, harvest, fodder, medicinal herbs, irrigation and rollover.')
