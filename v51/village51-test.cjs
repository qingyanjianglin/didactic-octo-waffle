// Deterministic tests against the game's exact movement, route, entrance and tap code.
'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const js=fs.readFileSync((process.argv[2]||'/tmp/road-test')+'/blood28.js','utf8');
const chunk=(a,b)=>{let i=js.indexOf(a),j=js.indexOf(b,i);assert(i>=0&&j>i,a);return js.slice(i,j)};
const start=Date.now();
const {V,walk,tap,arrival,side}=new Function(`
 const farmTap51=()=>false;
 const cl=(n,a,b)=>Math.max(a,Math.min(b,n));
 ${chunk('const village35=','const roads46=')}
 const V=village35,room=0,village=true;
 const passing=false,tail36=0,viewing=false,talking=false,paths36=[0,1,10,11,13,14],outdoors36=true;
 let hero={},to=null,target=null;
 const visit=(d,i,j,side)=>to=[d,!!side],reset=()=>target=null,guide46=v=>to=[v];
 ${chunk('const parent36=', 'function block36(')}
 ${chunk('function isDoor36(', 'function start36(')}
 const gates=[[92,492],[2940,492]],baseCast=[...V.doors[0],...sideDoors47].map(([name,dest,x,y])=>({name,dest,x,y,local:name.endsWith('侧门')?'alley47':'door'})).concat(V.items[0].map(([name,x,y,local])=>({name,x,y,local,prop:['dock','bank46','rapid49','crate49','reeds49'].includes(local)})));
 const approach=a=>to=[a.name];
 ${chunk('function footTap35(', 'function neighbors(')}
 return {V,walk:([x,y],vx,vy)=>{hero={x,y};to=null;walkThrough45(vx,vy);return to},tap:([x,y],p)=>{hero={x,y};target=to=null;footTap35(p);return [target,to]},arrival:arrival36,side:sideDoors47};
`)();
console.log('Time to compute daily routes', Date.now()-start,'ms');
const clear=(a,b)=>V.free(0,a)&&V.free(0,b)&&V.clear(0,a,b);
assert(!V.doors[0].some(d=>d[1]===1))
for(const id of [2,3,11]){
 assert(V.doors[0].some(d=>d[1]===id&&d[3]<-3000))
 assert.equal(V.doors[id][0][1],0)
 assert.deepEqual(V.itinerary(0,id),[0,id])
}
for(const x of [882,905,927])for(const dy of [2,8,13]){
 for(let y=492;y>-3420;y-=dy){
   assert.deepEqual(V.slide(0,x,y,x,y-dy),[x,y-dy]);
   assert.equal(walk([x,y],0,-1),null);
   assert.equal(walk([x,y],0,1),null)
 }
}
for(let i=0;i<14;i++)for(let clock=0;clock<300;clock++){
 const a=V.position(i,clock,{day36:1});
 assert.notEqual(a.r,1)
 if(a.pasture51)assert(a.r===0&&a.y<-3000&&V.free(0,[a.x,a.y]))
}
console.log('North route is continuous in both directions. Pasture NPCs have real world positions.')
const paths=[
 ['后山大路',[905,492],[905,-3490]],['牧场东西路',[359,-3310],[1448,-3310]],
 ['三桥溪西桥',[451,-1760],[451,-1250]],['三桥溪东桥',[1539,-1760],[1539,-1250]],
 ['三桥溪南岸',[235,-1260],[1890,-1260]],['三桥溪北岸',[235,-1752],[1890,-1752]],
 ['东西主街',[106,480],[2930,480]],['主街南侧',[106,523],[2930,523]],
 ['后山口',[905,492],[905,294]],['后山左缘',[880,492],[880,294]],['后山右缘',[927,492],[927,294]],
 ['船屋巷',[535,490],[535,874]],['船屋巷西侧',[497,490],[497,874]],['船屋侧门',[560,721],[488,721]],
 ['斜巷左',[845,540],[535,718]],['斜巷右',[845,540],[1152,718]],
 ['南街中线',[835,497],[835,945]],['武馆巷',[1152,490],[1152,877]],['武馆巷东侧',[1199,490],[1199,877]],
 ['武馆侧门',[1099,721],[1204,721]],['武馆屋角',[1262,492],[1262,571]],
 ['武馆门前',[1342,846],[1698,846]],['武馆前石阶',[1483,879],[1483,853]],
 ['船屋栈桥',[267,851],[267,949]],['河岸全程',[146,874],[2960,874]],
 ['集市入口',[1762,492],[1762,578]],['村长家',[2170,492],[2170,354]],
 ['东南石道',[2303,490],[2303,710]],['广场过道',[1836,610],[2416,610]],
 ['花圃石路',[2195,640],[2195,881]],['花圃西缘',[2165,640],[2165,876]],['花圃东缘',[2225,640],[2225,876]],
 ['稻田西路',[2416,490],[2416,871]],['田西左缘',[2377,490],[2377,871]],['田西右缘',[2464,490],[2464,871]],
 ['稻田东路',[2890,490],[2890,871]],['东岸柳树旁',[2956,490],[2956,871]],
 ['鱼铺',[309,490],[309,354]],['铁铺',[695,490],[695,354]],['客栈',[1111,490],[1111,354]],['染坊',[1528,490],[1528,354]],
];
const move=(a,b,step=13.86,onStep=null)=>{
 let p=a, d=V.dist(a,b);
 const u=(b[0]-a[0])/d,v=(b[1]-a[1])/d;
 for(let f=step;f<d+.001;f+=step){
   const q=V.slide(0,...p,p[0]+step*u,p[1]+step*v);
   assert(clear(p,q),'cut a corner '+JSON.stringify([p,q]));
   assert(V.dist(q,[a[0]+u*f,a[1]+v*f])<.01,'blocked '+JSON.stringify([a,b,p,q]));
   if(onStep)onStep(q,u,v);
   p=q;
 }
};
const fails=paths.filter(([,a,b])=>!clear(a,b)).map(([label])=>label);
console.log('Roads failing bidirectional runs:',fails);
if(process.argv[3]==='--baseline')process.exit(0);
assert.deepEqual(fails,[]);
for(const [,a,b] of paths)for(const step of [5.133,13.86,15.21]){move(a,b,step);move(b,a,step)}
console.log(paths.length,'road segments walked both ways at 3 simulation steps');
for(const [a,b] of [[[1331,681],[1458,874]],[[2184,665],[2244,810]],[[1650,530],[1960,580]],[[2425,682],[2920,706]],[[924,323],[946,334]],[[273,902],[327,889]]]){
 assert(!V.clear(0,a,b));
}
for(const [a,b] of [[[135,500],[2900,500]],[[198,874],[2900,874]],[[535,490],[535,870]],[[1152,490],[1152,870]],[[1130,846],[1680,846]],[[2416,495],[2416,876]],[[2890,495],[2890,876]]]){
 for(const [q,r] of [[a,b],[b,a]])move(q,r,4,(p,u,v)=>assert.equal(walk(p,u,v),null,'unwanted entry '+p));
}
let enter=0;
for(const [i,doors] of [V.doors[0],side].entries()){
 for(const [name,id,x,y] of doors){
  const [from,goal]=arrival(0,id,!!i);
  assert(V.free(0,[x,y]),name+' anchor is blocked');
  assert(clear(from,goal),name+' arrival outside');
  const [dest,target]=arrival(id,0);
  assert(V.free(id,dest)&&V.free(id,target)&&V.clear(id,dest,target),name+' arrival inside');
  const length=V.dist(goal,from);
  assert(length>35,name+' arrival '+JSON.stringify([from,goal]));
  let entered=false;
  move(goal,from,5,(p,u,v)=>{if(entered)return;const d=walk(p,u,v);if(d){assert.deepEqual(d,[id,!!i],name);entered=true}});
  assert(entered,name+' never enters');enter++;
 }
}
console.log(enter,'entrances and reverse thresholds; no parallel false entrances');
const all=[[729,-422],[1262,-901],[515,-1194],[915,-3531],[915,-3444],...V.doors[0].map(z=>z.slice(2)),...side.map(z=>z.slice(2)),...V.items[0].map(z=>z.slice(1,3)),[1964,538],[921,519],[92,492],[2940,492],[2010,420],[1836,540],[1888,434],[2150,630],[750,825],[204,477],[1591,485],[1060,757]];
let cases=0;
for(const a of all)for(const b of [all[0],all[3],[1964,538],[905,-1490]]){
 assert(V.free(0,a),'blocked point '+a);
 if(a===b)continue;
 const path=V.route(0,a,b);
 assert.deepEqual(path.at(-1),b,'unreachable '+a+' '+b);
 for(let k=1;k<path.length;k++)assert(clear(path[k-1],path[k]));
 cases++;
}
console.log(all.length,'map anchors and',cases,'routed pairs');
let trips=0;
for(const timetable of V.timetables)for(const day of timetable)for(const [,leg,,r] of day.seq)if(!r){
 for(let i=1;i<leg.p.length;i++)assert(clear(leg.p[i-1],leg.p[i]));
 trips++;
}
console.log(trips,'village NPC legs');
for(const [a,b] of [[[1691,491],[1762,492]],[[591,715],[535,720]],[[1125,662],[1155,729]],[[2274,600],[2290,696]],[[2112,690],[2198,786]],[[2421,552],[2564,587]],[[2481,715],[2504,836]],[[1288,535],[1226,590]],[[2150,725],[2196,803]]]){
 assert(V.free(0,a),'bad tap origin '+a);
 let [t,op]=tap(a,b);
 assert(!op&&t,'failed tap '+a+' '+b+' op '+op);
 let p=a,dist=0;
 while(t){
  let q=[t.x,t.y];assert(clear(p,q),'tap crossed '+p+' '+q);dist+=V.dist(p,q);p=q;t=t.next;
 }
 assert(dist<=166.001);assert(V.dist(p,b)<.01||Math.abs(dist-166)<.01);
}
console.log('9 taps on streets, above the market and around corners');
let seed=13;const rand=n=>(seed=seed*16807%2147483647)*n/2147483647;
for(let n=0;n<9000;n++){
 const p=V.near(0,[rand(V.dimensions(0)[0]),rand(4700)-3540]),dx=rand(47)-23.5,dy=rand(47)-23.5,q=V.slide(0,...p,p[0]+dx,p[1]+dy);
 assert(clear(p,q),'collision failure '+p+' '+q);
 assert(V.dist(p,q)<=Math.hypot(dx,dy)+.01);
}
console.log('9,000 deterministic movement samples. Total time',Date.now()-start,'ms');
