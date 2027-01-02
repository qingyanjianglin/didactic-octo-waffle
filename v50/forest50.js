// All positions are in world units, including those used by the camera, save and foot paths.
const Canopy50=(()=>{
 const W=15360,H=3264,M=1632,N=23*9+2+8;
 const zones=['金叶林缘','枫溪坡','青苔谷','古木腹地','星潭深处'];
 const types=[
  ['苔角鹿',0,'rubble','角落地时会震碎山石。'],
  ['灰爪狸',1,'hunter','伏低后会连续扑击。'],
  ['铁甲犀',2,'shield','先以重击破掉硬甲。'],
  ['青翎隼',3,'hunter','收翅后会俯冲。'],
  ['碧鳞蛟',4,'surge','留意脚下涌起的水纹。'],
  ['赤鬃狮',5,'rush','侧身避开正面的冲锋。'],
  ['山关石猿',6,'rubble','离开落石的范围。'],
  ['霜灯灵狐',-2,'mirror','收招时留意狐影。']
 ];
 const shade=['#f4efdc','#ffda64','#e0b0ff','#aac8ff','#ff8b73'];
 const tiers=['十年','百年','千年','万年','十万年'];
 const cut=[10,100,1000,10000,100000,149999],level=[1,9,23,46,80,99];
 // Each row is a habitat's age distribution. Crossing animals keep their age and strength.
 const weights=[[78,18,3,1,0],[48,39,10,3,0],[18,40,32,9,1],[7,19,43,28,3],[3,7,24,53,13]];
 const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
 const zone=x=>clamp(Math.floor((x-720)*5/(W-720)),0,4);
 function rand(seed){
  let n=seed>>>0;
  return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}
 }
 function fresh(previous){
  let seed=Math.floor(Math.random()*4294967294)+1;
  if(seed===previous)seed=seed%4294967294+1;
  return {seed,clocks:Array(N).fill(0),down:[],traces:0}
 }
 function valid(d){
  return d===undefined||!!d&&typeof d==='object'&&!Array.isArray(d)&&Number.isInteger(d.seed)&&d.seed>0&&d.seed<=4294967295&&
    Array.isArray(d.clocks)&&d.clocks.length===N&&d.clocks.every(x=>Number.isFinite(x)&&x>=0&&x<=1e8)&&
    Array.isArray(d.down)&&d.down.length<=N&&d.down.every(x=>Number.isInteger(x)&&x>=0&&x<N)&&new Set(d.down).size===d.down.length&&
    Number.isInteger(d.traces)&&d.traces>=0&&d.traces<256
 }
 function lane(x,row=0){
   return row===0?M+Math.sin(x/458)*49+Math.sin(x/177)*19:
    M+row*(873+101*Math.sin(x/634+row)+123*Math.cos(x/344+row))
 }
 function cross(y,k){return 517+2010*k+Math.sin(y/287+k)*109}
 function distance(x,y){
   const k=clamp(Math.round((x-517)/2010),0,7);
   return Math.min(Math.abs(y-lane(x))*.72,Math.abs(y-lane(x,-1)),Math.abs(y-lane(x,1)),Math.abs(x-cross(y,k)))
 }
 function quality(r,z){
   let roll=r()*100,t=0;
   while(t<4&&roll>=weights[z][t])roll-=weights[z][t++];
   const age=Math.round(cut[t]+(cut[t+1]-cut[t]-1)*Math.pow(r(),1.6));
   return [t,age]
 }
 function stats(t,age){
   const lv=level[t]+Math.floor((age-cut[t])/(cut[t+1]-cut[t])*(level[t+1]-level[t]+(t===4?1:0)));
   return {tier:t,age,lv,hp:Math.round(268+lv*27+lv*lv*.23),force:.70+lv*.021}
 }
 const camp=[[355,M-278],[555,M-322],[458,M-492],[203,M-398],[318,M+330],[552,M+483],[195,M+487],[578,M+278]];
 function animal(j,type,birth,x,y,rx,ry,ph,speed,migrant){
   const [name,model,style,note]=types[type];
   return {j,type,name,model,style,note,...stats(...birth),h:100+birth[0]*6,id:-1-type,i:8+j,wild50:true,
     ox:x,oy:y,rx,ry,ph,speed,migrant,x,y,dir:1}
 }
 function populate(d) {
   const r=rand(d.seed),all=[];
   // Leave two first-ring candidates within reach of the trailhead even in a bad season.
   all.push(animal(0,0,[1,125],947,M-18,72,48,r()*6,0.47,false),
            animal(1,1,[1,168],1525,M+64,99,61,r()*6,0.63,false));
   for(let i=0;i<23;i++)for(let k=0;k<9;k++){
     let x=1040+614*i+168*(r()-.5),y=k===4?lane(x)+(r()-.5)*159:274+339*k+(r()-.5)*197;
     if(k===4&&i<2)y=M-(i?287:370);
     const z=zone(x),birth=quality(r,z);
     const type=Math.floor(r()*8);
     all.push(animal(all.length,type,birth,x,y,97+271*r(),63+136*r(),r()*6.28,.14+r()*.19,false))
   }
   for(let j=0;j<8;j++){
     const x=W/2+330;
     all.push(animal(all.length,Math.floor(r()*8),quality(r,j%2?0:4),x,338+j*362,
             W/2-750,153,r()*6.28,.016+r()*.006,true))
   }
   for(const a of all){a.down=d.down.includes(a.j);a.stamp=d.clocks[a.j]}
   return all
 }
 function position(a,t){
   const w=a.ph+t*a.speed;
   return [clamp(a.ox+a.rx*Math.sin(w),a.j<2?804:783,W-112),clamp(a.oy+a.ry*Math.cos(a.migrant?w*4.1:w*1.37),168,H-112)]
 }
 const bounds=(x,y)=>[clamp(x,78,W-78),clamp(y,162,H-96)];
 function create(d){
   const pack=populate(d),patches=new Map(),allTrees=[],cell=180;
   const random=rand(5033271);
   for(let i=0;i<W/cell;i++)for(let j=0;j<H/cell;j++){
     const x=(i+.14+.72*random())*cell,y=(j+.14+.72*random())*cell;
     if(x<730&&Math.abs(y-M)<670||distance(x,y)<103||Math.abs(y-M)<156||random()<.08)continue;
     const stone=random()<.15,mag=.63+random()*.58;
     const obj={x,y,stone,mag,key:Math.floor(random()*5),r:mag*(stone?36:24)};
     patches.set(i*50+j,obj);allTrees.push(obj)
   }
   function local(x,y){
     let [u,v]=bounds(x,y);
     const i=Math.floor(u/cell),j=Math.floor(v/cell);
     for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++){
       const tree=patches.get(a*50+b);if(!tree)continue;
       const dx=u-tree.x,dy=(v-tree.y)*1.6,n=dx*dx+dy*dy;
       if(n<tree.r**2){
         const s=tree.r/Math.sqrt(n||1);
         u=tree.x+(n?dx*s:tree.r);v=tree.y+dy*s/1.6
       }
     }
     return bounds(u,v)
   }
   for(const a of pack)[a.x,a.y]=local(...position(a,a.stamp));
   function move(a,dt,hero,hovered){
     a.walk=false;
     if(a.down||a===hovered||Math.hypot(hero.x-a.x,hero.y-a.y)<127)return;
     a.stamp=d.clocks[a.j]=Math.min(1e8,a.stamp+dt);
     const [px,py]=position(a,a.stamp),dx=px-a.x,dy=py-a.y;
     const k=Math.min(1,(a.migrant?164:119)*dt/Math.max(.001,Math.hypot(dx,dy)));
     let [nx,ny]=local(a.x+dx*k,a.y+dy*k);
     // A tight ellipse can redirect motion at a boulder. Substep at the contact.
     if(Math.hypot(nx-a.x,ny-a.y)>174*dt)[nx,ny]=local(a.x+dx*k*.6,a.y+dy*k*.6);
     const step=Math.hypot(nx-a.x,ny-a.y);
     if(Math.abs(nx-a.x)>.05)a.dir=nx<a.x?-1:1;
     a.x=nx;a.y=ny;a.walk=step>.035;a.cycle=(a.cycle||0)+step/93;
   }
   return {pack,local,move,allTrees,defeat(a){if(!a.down){a.down=true;d.down.push(a.j)}}}
 }
 return {W,H,M,N,zones,zone,shade,types,tiers,camp,fresh,valid,create,rand,distance,lane,cross,position,stats,weights,quality,populate}
})();
