// Keep the actual source of every ring, separately from the story's branch ids.
const Hunt52=(()=>{
 const elements=['木','暗','土','风','水','火','土','光'];
 const seats=['一','二','三','四','五','六','七','八','九'];
 const limits=[423,764,1760,5000,12000,20000,35000,55000,100000];
 const paths=[4,1,2,3,5,0,2,1];
 const source=(uid,type,name,age)=>({uid,type,name,age,element:elements[type]});
 const count=p=>!p.ring?0:!p.gorge?.ring?1:2+(p.path?.rings?.length||0);
 const fresh=()=>({rings:[],loose:[],serial:0,bones:Bones52.fresh(),guild:Guild52.fresh(),death:null});
 function ensure(p){
  const s=p.hunt52??=fresh();
  while(s.rings.length<count(p)){
   const i=s.rings.length;
   const [name,age,k]=i===0?(p.ring==='cat'?['灰爪狸',168,1]:['苔角鹿',125,0]):
    i===1?(p.gorge.ring==='falcon'?['风纹隼',580,3]:['岩背犀',650,2]):ascent.beast({tier:i-2,rare:p.path.rings[i-2]});
   s.rings.push(source('legacy-'+i,k,name,age))
  }
  return s
 }
 function valid(p){
  const s=p.hunt52;if(s===undefined)return true;
  const ok=a=>a&&typeof a.uid==='string'&&/^[A-Za-z0-9_-]{1,100}$/.test(a.uid)&&Number.isInteger(a.type)&&a.type>=0&&a.type<8&&a.element===elements[a.type]&&typeof a.name==='string'&&a.name.length>0&&a.name.length<=28&&Number.isInteger(a.age)&&a.age>0&&a.age<=150000;
  if(!s||!Number.isSafeInteger(s.serial)||s.serial<0||!Array.isArray(s.rings)||s.rings.length>count(p)||!Array.isArray(s.loose)||!Bones52.valid(s.bones)||!Guild52.valid(s.guild))return false;
  const src=[...s.rings,...s.loose];
  return src.every(ok)&&new Set(src.map(a=>a.uid)).size===src.length&&(!s.death||ok(s.death))
 }
 function tolerance(p,n=count(p)){
  const body=p.birth?.stats?.[1]??5;
  // Count only the constitution gained after character creation, not twice the birth value.
  const trained=Math.max(0,(p.traits?.health||0)-Math.max(0,body-3));
  const growth=Math.min(6,trained)*.024;
  const score=body+Math.min(3,trained*.5);
  const ref=limits[n]||0;
  return {ref,body,score,limit:Math.round(ref*(1+(body-5)*(n<2?.086:.058)+growth))}
 }
 function risk(p,age,lv){
  const n=count(p),t=tolerance(p,n),needed=(n+1)*10;
  const result=(chance,death,reason='')=>({...t,n,needed,chance,death,reason,ready:n<9&&lv>=needed});
  if(n>=9)return result(0,0,'九环已满');
  if(age>=10000&&n<3)return result(0,100,'前三环承受不住万年修为');
  if(n<2&&age>=1000&&t.score<(n===0?10:9))return result(0,100,'这副体魄还承受不住千年修为');
  if(n===3&&age>=10000&&t.score<9)return result(0,100,'第四环越万年需要更强的体魄');
  const ratio=age/t.limit;
  if(ratio<=.72)return result(100,0);
  if(ratio<=1)return result(Math.round(100-24*((ratio-.72)/.28)**1.5),0);
  const last=n===0&&t.score>=10?Math.max(1120,t.limit*1.88):
    n===1&&t.score>=9?Math.max(1600,t.limit*1.58):
    n===3&&t.score>=9?Math.max(11000,t.limit*1.77):t.limit*1.46;
  if(age>=last)return result(0,100,'远超个人极限');
  const over=(age-t.limit)/(last-t.limit);
  const chance=Math.max(1,Math.floor(76*(1-over)**1.65));
  return result(chance,Math.min(100-chance,Math.ceil(97*over**1.6)))
 }
 function collect(p,what){
  const s=ensure(p),a=source('hunt-'+(p.water32?.forest50?.seed||p.years?.seed||0)+'-'+(++s.serial),what.type,what.name,what.age);
  s.loose.push(a);
  const news=[Bones52.drop(s.bones,a),Guild52.kill(s.guild,a)].filter(Boolean).join('　');
  return {a,news}
 }
 function settle(p,id,level,random=Math.random){
  const s=ensure(p),pos=s.loose.findIndex(a=>a.uid===id);
  if(s.death||pos<0)return 'blocked';
  const a=s.loose[pos],r=risk(p,a.age,level);
  if(!r.ready)return 'blocked';
  s.loose.splice(pos,1);
  const dice=Math.floor(random()*100);
  if(dice<r.chance){
   // Old storyline checks use a family of skills for each slot. The ring
   // record and combat loadout both take their source from the actual catch.
   if(!r.n){
    p.ring=[1,3,5,7].includes(a.type)?'cat':'deer';
    if(p.childhood){p.childhood.stage=4;if(p.childhood.lesson<0)p.childhood.lesson=1}
    p.rep.wild=Math.min(1e7,p.rep.wild+1);
   }else if(r.n===1){
    p.gorge??={ford:false,tower:false,target:null,ring:null,delivered:false,condition:null};
    p.gorge.ring=[1,3,4,7].includes(a.type)?'falcon':'rhino';p.gorge.target=null
   }else{
    p.path.rings.push(+(a.age>limits[r.n]));p.path.active=p.path.rings.length-1;p.path.miss=0
   }
   p.path.steps=0;
   s.rings.push(a);
   return 'bound'
  }
  if(dice<r.chance+r.death){s.death=a;return 'dead'}
  if(p.water32){const m=p.water32.mem;m.wound48=Math.min(300,(m.wound48||0)+24);m.qi48=0}
  return 'hurt'
 }
 function end(p){
  const a=p.hunt52.death;
  mode='dialog';battle=pendingReward=null;
  return dialog('爆体身亡',a.name+'的 '+a.age+' 年魂环冲破了经脉。这段旅程到此结束。\n可以重新创角，也可以从以前手动保留的分支继续。',[
   ['回到首页',title],['开始新旅程',opening24.create]
  ])
 }
 function apply(p,c){
  if(!p.hunt52||c.introDuel||c.lab27||c.dummy48)return;
  const s=ensure(p);
  Bones52.apply(s.bones,s.rings,c);Guild52.apply(s.guild,c);
 }
 return {fresh,ensure,valid,tolerance,risk,settle,collect,apply,count,paths,seats,source,end,limits}
})();
