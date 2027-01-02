'use strict'
const fs=require('node:fs'),assert=require('node:assert/strict')
const dir=process.argv[2]
const source=fs.readFileSync(dir+'/blood28.js','utf8'),campaign=fs.readFileSync(dir+'/play27.js','utf8')
function range(a,b){const i=source.indexOf(a),j=source.indexOf(b,i+1);assert(i>=0&&j>i,a);return source.slice(i,j)}
const V=Function('const cl=(n,a,b)=>Math.max(a,Math.min(b,n));'+range('const village35=','const roads46=')+'return village35')()
const load=name=>Function(range('const '+name+'=','// End '+name)+'return '+name)()
const village=load('Village53'),guild=load('Guild52')
assert(village.people.length>=18)
assert.equal(new Set(village.people.map(row=>row[0])).size,village.people.length)
assert.equal(new Set(village.people.map(row=>row[6])).size,village.people.length)
assert(!campaign.includes('x.guild=i;x.rank=0'))
assert(!source.includes('x.guild=d.member=i'))
assert(campaign.includes('!Village53.valid(p.vill53)'))
for(const [name,job,x,y] of village.people){
 const point=[x,y]
 assert(V.free(0,point),name)
 for(const [a,b] of [[[1964,538],point],[point,[1964,538]]]){
  const path=V.route(0,a,b)
  assert(V.dist(path.at(-1),b)<1,name+' path misses')
  for(let n=1;n<path.length;n++)assert(V.clear(0,path[n-1],path[n]),name+' path blocked')
 }
}
const field=Function('Village53','Guild52','ctx',`
const {state,ascent,day36,part,years,ctx52,done,voice,log33,setMark48,hint49,result51,cash,count36,add36,recover48}=ctx,village=true;
`+range('function data53(){','function life(dt){')+'return {chat53,mark53,track53,detail53}')
const copy=s=>JSON.parse(JSON.stringify(s))
function fixture(save,age=18){
 const state=copy(save||{path:{guild:0,honor:0,rank:0},coins:100,stock:Array(8).fill(4),hunt52:{guild:guild.fresh()}})
 let ui=[],marker=null,phase=0,results=[],opened=''
 const ctx={state,ascent:{init:()=>state.path},day36:0,part:()=>phase,years:{age:()=>age},
   done(){ui=[]},voice(t,opts){ui=opts;assert(t&&opts.length);assert(village.valid(copy(state.vill53)))},log33(){},hint49(){},result51(t){results.push(t);ui=[]},setMark48(o){marker=o},
   cash:n=>state.coins+=n,add36:(s,n)=>state.stock[+s[1]]+=n,count36:i=>state.stock[i],recover48:(...a)=>results.push(a),
   ctx52:()=>({s:state.hunt52,path:state.path,day:()=>0,money:()=>state.coins,save:()=>assert(guild.valid(state.hunt52.guild)),page(title){opened=title;ui=[];return {add:(...o)=>ui.push(o)}},home(){},close(){}})}
 const api=field(village,guild,ctx)
 const talk=i=>api.chat53({post53:i}),find=r=>ui.find(([t])=>r.test(t))
 const pick=r=>{const o=find(r);assert(o,r+' '+ui.map(o=>o[0]));ui=[];o[1]()}
 return {talk,find,pick,state,api,phase:n=>phase=n,results,marker:()=>marker?.label,opened:()=>opened}
}
for(let i=0;i<3;i++){
 const story=village.stories[i],name=village.people[i][0],post=village.people[i+3][0]
 let f=fixture()
 f.talk(i+3);assert(!f.find(new RegExp(story[3])))
 assert(!village.enroll(f.state.vill53,i,f.state.path,f.state.hunt52.guild))
 f.talk(i);f.pick(/^您看我/);f.pick(/^交给我/)
 assert.equal(f.marker(),post);assert.equal(f.api.track53(i),i+3)
 f.talk(i);assert(!f.find(/^我愿拜入/))
 f=fixture(f.state);f.talk(i+3);f.pick(new RegExp(story[3]));f.pick(/^让我再看看/);f.pick(/^我回去告诉/)
 assert.equal(f.marker(),name);assert.equal(f.api.track53(i),i)
 f=fixture(f.state);f.talk(i);f.pick(/^我去看过/);f.pick(new RegExp(story[8]))
 assert.equal(f.state.vill53.step[i],2);f.pick(/^让我再想想/);f.pick(new RegExp(story[7]))
 f=fixture(f.state);f.talk(i);f.pick(/^后来呢/);f.pick(/^容我再想想/)
 assert.equal(f.state.path.guild,0);assert.equal(f.state.vill53.step[i],4)
 f=fixture(f.state);f.talk(i);f.pick(/^我愿拜入/);assert(f.opened().includes(story[0]))
 assert.equal(f.state.path.guild,i+1);assert.equal(f.state.hunt52.guild.member,i+1);assert(f.find(/^接下/))
 f=fixture(f.state);f.talk((i+1)%3);assert(!f.find(/^您看我/))
 delete f.state.vill53;f=fixture(f.state);f.talk(i);f.pick(/^近来/);assert(f.find(/^接下/))
}
for(let i=3;i<village.people.length;i++){
 let f=fixture()
 const act=new RegExp(village.people[i][7])
 for(let t=0;t<3;t++){
  f.phase(t);f.talk(i);f.pick(act);assert.equal(f.state.vill53.bond[i],t+1);f.talk(i);assert(!f.find(act))
 }
 assert(f.results.length>=3)
 if(village.dates[i]){
  const child=fixture(f.state,17);child.talk(i);assert(!child.find(/^我心里/))
  f.pick(/^我心里/);f.pick(/^我还想/);assert.equal(f.state.vill53.partner,-1)
  f.talk(i);f.pick(/^我心里/);f.pick(/^我愿意/);f=fixture(f.state);assert.equal(f.state.vill53.partner,i)
  for(let j of Object.keys(village.dates))assert(!village.eligible(f.state.vill53,+j,18))
  f.talk(i);f.pick(/^忙完/);f.talk(i);assert(!f.find(/^忙完/));f.pick(/^我想说说/);f.pick(/^往后/);assert.equal(f.state.vill53.partner,-1)
 }
}
for(const bad of [{step:[4,4,0]},{partner:4},{partner:11},{bond:[3]},{shift:[]},{date:1500}])assert(!village.valid({...village.fresh(),...bad}))
console.log('Village53 PASS · 18 reachable posts, 15 distinct services, 3 introductions, return visits, refusal, invitation, legacy members, 4 partner stories, save round trips.')
