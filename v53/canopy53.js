// All distances are world units. A point on the rim leaves the forest in any direction.
const Canopy50=(()=>{
 const M=9600,W=M*2,H=W,R=9440,N=315;
 const zones=['金叶林缘','枫溪坡','青苔谷','古木腹地','星潭核心'];
 const shade=Wild51.swatches,tiers=Wild51.labels,rs=[.81,.59,.38,.18,0];
 const clamp=(v,l,h)=>Math.max(l,Math.min(v,h));
 const radius=(x,y=M)=>Math.hypot(x-M,y-M);
 const depth=(x,y)=>clamp(1-radius(x,y)/R,0,1);
 const zone=(x,y=M)=>Math.max(0,rs.findIndex(r=>radius(x,y)>=R*r));
 const region=(x,y)=>x<775&&Math.abs(y-M)<750?'巡林营地':zones[zone(x,y)];
 function rand(seed){let n=seed>>>0;return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}}
 const fresh=previous=>{
   let seed=Math.floor(Math.random()*4294967294)+1;if(seed===previous)seed=seed%4294967294+1;
   return {seed,land51:1,circle53:1,clocks:Array(N).fill(0),down:[],traces:0,seen53:[],scars:{}}
 };
 function valid(d){
  if(d===undefined)return true;
  const count=d?.circle53?N:217,ix=n=>Number.isInteger(n)&&n>=0&&n<count;
  if(!d||!Number.isInteger(d.seed)||d.seed<=0||d.seed>4294967295||
    !Array.isArray(d.clocks)||d.clocks.length!==count||!d.clocks.every(x=>Number.isFinite(x)&&x>=0&&x<=1e8)||
    !Array.isArray(d.down)||!d.down.every(ix)||new Set(d.down).size!==d.down.length||
    !Number.isInteger(d.traces)||d.traces<0||d.traces>255)return false;
  if(!d.circle53)return true;
  return d.circle53===1&&Array.isArray(d.seen53)&&d.seen53.length<=64&&d.seen53.every(j=>Number.isInteger(j)&&j>=0&&j<64)&&
   d.scars&&typeof d.scars==='object'&&Object.entries(d.scars).every(([id,v])=>ix(+id)&&Array.isArray(v)&&v.length===4&&v.every(Number.isFinite)&&v[0]>=.025&&v[0]<=1&&radius(v[1],v[2])<=R+1&&(v[3]===0||v[3]===1))
 }
 function migrate(d,h){
  if(d.circle53)return;
  const old=d.land51?23552:15360,mid=d.land51?2096:1632;
  const dx=h.x<1600?h.x:1600+(h.x-1600)*(M-1600)/(old-1600);
  h.x=dx;h.y=M+(h.y-mid)*Math.min(1,(M-dx)*.00044);
  d.circle53=1;d.land51=1;d.scars={};d.seen53=[];
  for(let k=0;k<8;k++)if((d.traces>>k)&1)d.seen53.push(k);
  d.down=d.down.filter(i=>i<2);d.clocks=Array(N).fill(0)
 }
 const camp=[[350,M-237],[555,M-322],[458,M-492],[271,M-381],[318,M+330],[552,M+483],[267,M+487],[578,M+278]];
 const lane=x=>M+Math.sin((x-M)/458)*44+Math.sin((x-M)/177)*19;
 const paths=[.885,.69,.485,.28,.112];
 // The field and the map share five ring trails, the diameters and four diagonals.
 function distance(x,y){
   const dx=x-M,dy=y-M,r=Math.sqrt(dx*dx+dy*dy);
   let best=Math.min(Math.abs(y-lane(x))*.77,Math.abs(dx+Math.sin(dy/269)*32),Math.abs(Math.abs(dx)-Math.abs(dy))*.71);
   for(let j=0;j<5;j++)best=Math.min(best,Math.abs(r-R*paths[j]-Math.sin((dx+dy)/383)*28));
   // A short tangent trail connects each outer pair.
   const u=Math.max(Math.abs(dx),Math.abs(dy)),v=Math.min(Math.abs(dx),Math.abs(dy));
   if(v<1690)best=Math.min(best,Math.abs(u-8144));
   return best
 }
 const weights=[[85,14,1,0,0],[21,63,15,1,0],[3,19,66,12,0],[0,2,24,71,3],[0,0,0,61,39]];
 const cuts=[10,100,1000,10000,100000,150000];
 function populate(d){
  const all=[],r=rand(d.seed),catalog=Bestiary53.list;
  const pools=zones.map((_,i)=>catalog.filter(b=>b.zone===i&&b.id!==47)),spirits=catalog.filter(b=>b.spirit&&b.id!==47),weak=catalog.filter(b=>b.weak);
  const pick=xs=>xs[Math.floor(r()*xs.length)];
  function add(b,age,x,y,patrol,boss=0,territory=0){
   const j=all.length,t=Wild51.tier(age),type=b.type;
   const mood=j<2?'反击':boss?'猎食':b.mood;
   const a={j,id:-1-type,i:8+j,wild50:true,type,species:b.id,name:b.name,age,tier:t,element:b.element,plant:b.plant,weak:b.weak,spirit:b.spirit,
    h:100+t*8+(boss?25:0),model:[0,1,2,3,4,5,6,-2][type],style:['rubble','hunter','shield','hunter','surge','rush','rubble','mirror'][type],
    note:b.note,mood,x,y,ox:x,oy:y,rx:b.plant?0:patrol,ry:b.plant?0:patrol*.74,speed:.17+r()*.18,ph:r()*6.28,
    dir:r()<.5?1:-1,boss,territory,stamp:d.clocks[j],vigor:1,down:d.down.includes(j),action:'',safe:0};
   all.push(a);return a
  }
  add(catalog[0],125,947,M-18,55);add(catalog[1],168,1670,M+80,72);
  const lords=catalog.filter(a=>!a.plant&&!a.weak&&a.id!==47&&a.id>1&&a.mood!=='避人');
  const used=new Set();
  // Pairs on the outer ring can be lured to each other on foot.
  for(const [rank,count,rad,land,base] of [[1,8,.875,825,480],[2,4,.586,1150,4100],[3,2,.307,1210,32000],[4,1,0,1370,145000]]){
   for(let i=0;i<count;i++){
    const theta=rank===1?Math.floor(i/2)*Math.PI*.5+(i%2?1:-1)*.168:Math.PI*2*i/count+Math.PI*(rank===2?.25:.49);
    let list=lords.filter(b=>!used.has(b.id)&&Math.abs(b.zone-rank+1)<2);
    if(!list.length)list=lords.filter(b=>!used.has(b.id));
    const b=rank===4?catalog[47]:pick(list.length?list:lords);used.add(b.id);
    add(b,rank===4?base:Math.floor(base*(.9+.57*r())),M+Math.cos(theta)*R*rad,M+Math.sin(theta)*R*rad,rank===4?85:143,rank,land)
   }
  }
  const taken=new Set(all.map(a=>a.species));
  const anchors=[];
  // Staggered patrol sites; avoid the sentries and the paths of both starter animals.
  for(let row=-10;row<=10;row++)for(let col=-10;col<=10;col++){
    const x=M+col*972+(row%2)*458+(r()-.5)*222,y=M+row*856+(r()-.5)*206;
    if(radius(x,y)>R-185||all.some(a=>Math.hypot(a.x-x,a.y-y)<810)||x<1130&&Math.abs(y-M)<1050)continue;
    anchors.push([x,y])
  }
  for(let i=anchors.length-1;i>0;i--){let j=(r()*(i+1))|0;[anchors[i],anchors[j]]=[anchors[j],anchors[i]]}
  while(anchors.length<N-all.length){
    let theta=r()*6.283,rr=(R-215)*Math.sqrt(r()),x=M+rr*Math.cos(theta),y=M+rr*Math.sin(theta);
    if(x>1160&&all.every(a=>Math.hypot(a.x-x,a.y-y)>739)&&anchors.every(([u,v])=>Math.hypot(x-u,y-v)>643))anchors.push([x,y])
  }
  const chosen=anchors.slice(0,N-all.length);
  for(const [x,y] of chosen){
    const k=zone(x,y),pool=pools[k].length?pools[k]:pools[k-1],unseen=pool.filter(a=>!taken.has(a.id));
    let b=pick(unseen.length?unseen:pool),dice=r()*100,t=0;
    while(t<4&&dice>=weights[k][t])dice-=weights[k][t++];
    if(!unseen.length&&k===0&&weak.length&&r()<.018){b=pick(weak);t=r()<.72?2:3}
    if(!unseen.length&&k===4&&spirits.length&&r()<.085){b=pick(spirits);t=2}
    if(k===4&&!b.spirit)t=Math.max(t,3);
    taken.add(b.id);
    const age=cuts[t]+Math.floor((cuts[t+1]-cuts[t])*r()**1.34);
    add(b,age,x,y,83+r()*137)
  }
  // Every catalog species can be discovered even with an unlucky set of sites.
  for(const b of catalog)if(!taken.has(b.id)){
    const i=all.findIndex((u,j)=>j>=17&&zone(u.x,u.y)===b.zone&&all.some((v,k)=>k!==j&&u.species===v.species)&&!(u.tier===2&&b.zone===4&&!b.spirit));
    if(i>=0){
      const old=all[i];const v=add(b,old.age,old.x,old.y,110);all.pop();
      all[i]={...v,j:i,i:i+8,down:d.down.includes(i),stamp:d.clocks[i]}
    }
  }
  return all
 }
 function position(a,t){
  const w=a.ph+t*a.speed;
  const x=a.ox+a.rx*Math.sin(w),y=a.oy+a.ry*Math.cos(w*1.37);
  if(!a.spirit&&a.tier<3&&radius(x,y)<R*.18)return [a.ox,a.oy];
  return [x,y]
 }
 function bounds(x,y,margin=0){
   const l=radius(x,y),r=R-margin;
   if(l<=r)return [x,y];return [M+(x-M)*r/l,M+(y-M)*r/l]
 }
 function create(d){
   const pack=populate(d),patches=new Map(),allTrees=[],cell=180;
   const random=rand(5033271);
   for(let i=0;i<W/cell;i++)for(let j=0;j<H/cell;j++){
     const x=(i+.14+.72*random())*cell,y=(j+.14+.72*random())*cell;
     if(radius(x,y)>R-136||x<795&&Math.abs(y-M)<690||distance(x,y)<103||Math.abs(y-M)<149||Math.abs(x-M)<108||random()<.08)continue;
     const stone=random()<.15,mag=.58+random()*.73;
     const obj={x,y,stone,mag,key:Math.floor(random()*5),r:mag*(stone?36:24)};
     if(Math.hypot((x-M)/566,(y-M+78)/288)<1)continue;
     patches.set(i*160+j,obj);allTrees.push(obj)
   }
   function local(x,y){
     let [u,v]=bounds(x,y);
     const i=Math.floor(u/cell),j=Math.floor(v/cell);
     for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++){
       const tree=patches.get(a*160+b);if(!tree)continue;
       const dx=u-tree.x,dy=(v-tree.y)*1.6,n=dx*dx+dy*dy;
       if(n<tree.r**2){
         const s=tree.r/Math.sqrt(n||1);
         u=tree.x+(n?dx*s:tree.r);v=tree.y+dy*s/1.6
       }
     }
     return bounds(u,v)
   }
   for(const a of pack){
    [a.x,a.y]=local(...position(a,a.stamp));
    const old=d.scars[a.j];
    if(old)[a.vigor,a.x,a.y,a.defiant]=old;
   }
   const defeat=a=>{if(!a.down){a.down=true;d.down.push(a.j);delete d.scars[a.j]}};
   return Ecology53.setup({pack,local,position,d,allTrees,defeat})
 }
 return {W,H,M,R,N,zones,zone,shade,types:[],tiers,camp,fresh,valid,create,rand,distance,lane,position,weights,populate,depth,radius,bounds,paths,migrate,region,rs}
})();
