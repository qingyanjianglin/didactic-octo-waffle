// Run with node v51/interact51-test.cjs <built site>. Use the actual path
// and gameplay functions, replacing just DOM, audio and storage with recorders.
const fs=require('node:fs'),assert=require('node:assert/strict')
const s=fs.readFileSync(process.argv[2]+'/blood28.js','utf8')
function part(start,end){
 const i=s.indexOf(start),j=s.indexOf(end,i+start.length)
 assert(i>=0&&j>i,start+' … '+end)
 return s.slice(i,j)
}
const V=Function('const cl=(n,a,b)=>Math.max(a,Math.min(b,n));'+part('const village35=','const roads46=')+';return village35')()
const pathTo=Function('V','room','a',`
 let hero={x:V.spawn35[room][0],y:V.spawn35[room][1]},target=null
 const village=true,enabled48=()=>true,dis=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),reset=()=>{target=null}
 const talk=()=>{target={x:hero.x,y:hero.y,a}},setMark48=()=>{throw Error('needed a second click '+room+' '+a.local)}
 ${part('function withinReach471(a)', 'function nearby41(a)')}
 ${part('function approach(a)', 'function leaveFilm(')}
 approach(a)
 return target
`)
let routed=0
for(const r of [2,4,5,6,7,8,9]){
 for(const j of [1,2,3]){
  const [x,y]=V.floorPlan41[r][j],a={x,y,local:'flat40'+j,prop:true}
  let p=V.spawn35[r],t=pathTo(V,r,a)
  assert(t)
  for(let k=0;t&&k<50;k++){
   const goal=[t.x,t.y]
   assert(V.clear(r,p,goal),'clipping in room '+r+' '+a.local)
   if(!t.next){
    assert.equal(t.a,a)
    assert(V.dist(goal,[x,y])<=114)
    routed++
   }
   p=goal;t=t.next
  }
 }
}
assert.equal(routed,21)
const setup=Function('present=false','watch=false','affinity=0',`
 const m={},state={coins:12},village=true,room=4,names36=['粳米','河鲫','月见草','兽皮','铁砂','铁器','鱼羹','碑拓']
 const noop=()=>{},root={classList:{add:noop}},bubble={querySelector:()=>({})},hero={},note49={setAttribute:noop}
 const save=noop,reset=noop,gameSound={effect:noop},residents=[{r:present?room:0,i:0}],quiet41=false,owner41=()=>0
 let message='',menu=[],receipt=''
 const line=(_,t)=>message=t,choices=ops=>menu=ops,done=()=>{menu=[]},wipe=done,hint49=t=>message=t
 const note36=(t,next)=>{assertDone(next);message=t},assertDone=n=>{if(n!==done)throw Error('redundant modal')}
 const sees41=()=>watch,score37=()=>affinity,change37=(_,n)=>affinity+=n,name37=()=>'梅婆婆',put36=(k,n)=>m[k]=n
 const count36=i=>m['i'+i]||0,add36=(k,n)=>(m[k]=(m[k]||0)+n),price36=()=>2,buy36=()=>3
 const el=(tag,c,b,txt)=>b.push(txt),money36=n=>state.coins+=n,part=()=>0,business36=noop
 const cash=money36,log33=noop
 const page36=(title,sub)=>{
  receipt=sub;menu=[]
  return {add:(title,cb)=>{const b=[title,cb];menu.push(b);return b},wall:{querySelector:()=>({setAttribute:noop}),scrollTop:0}}
 }
 ${part('function goods41(r,j)','function range41(')}
 ${part('function return41(','function debt41(')}
 ${part('function result51(text)','// The pot belongs')}
 ${part('function market36(', 'function buyThing36(')}
 ${part('function order51(', 'function sleep46(')}
 return {home40,m,state,market36,order51,menu:()=>menu,report:()=>[message,affinity,receipt],pick:re=>{
  const b=menu.find(row=>re.test(row[0]))
  if(!b)throw Error('missing option '+re+' in '+JSON.stringify(menu))
  menu=[];b[1]()
 }}
`)
let t=setup()
t.home40(1)
assert.equal(t.m.peek414,2)
assert.match(t.report()[0],/兽皮/)
assert(!t.menu().some(row=>/翻看|会被|好感|扣|−|\+/.test(row[0])))
assert(!t.m.i3)
t.pick(/合上柜门/);assert(!t.m.i3);assert.equal(t.m.peek414,0)
t.home40(1);t.pick(/悄悄拿走/);assert.equal(t.m.i3,1);assert.equal(t.menu().length,0)
t.home40(1);t.pick(/放回/);assert.equal(t.m.i3,0);assert.equal(t.m.boxX4,0)
t=setup(true,true,0);t.home40(2);t.pick(/悄悄拿走/);assert(!t.m.i1);assert.equal(t.m.alarm40,1);assert.equal(t.report()[1],-18)
t=setup(true,true,42);t.home40(2);t.pick(/能给我/);assert.equal(t.m.i1,1);t.home40(2);assert.equal(t.menu().length,0)
t=setup();t.m.i3=99;t.home40(1);t.pick(/悄悄拿走/);assert.equal(t.m.i3,99);assert(!t.m.boxX4)
t=setup();t.market36();assert.equal(t.menu().length,10);assert.match(t.menu()[2][3],/买入 · 3 铢/)
t.pick(/^粳米$/);assert.equal(t.m.i0,1);assert.equal(t.state.coins,9);assert.match(t.report()[2],/买入粳米/)
t.pick(/卖些东西/);t.pick(/^粳米$/);assert.equal(t.m.i0,0);assert.equal(t.state.coins,11);assert.match(t.report()[2],/卖出粳米/)
t.order51(true);assert.equal(t.state.coins,11);t.order51(false);assert.equal(t.state.coins,9)
console.log('Interaction OK: 21 furniture routes, inspect, leave, permission, noticed/unnoticed taking, returns, full bag, shop, inn.')
