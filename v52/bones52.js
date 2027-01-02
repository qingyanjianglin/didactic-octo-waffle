// Bones retain the identity of the actual kill. Two animals with matching
// species, age and location may share a set bonus but never a source bonus.
const Bones52=(()=>{
 const slots=['头部','躯干','左臂','右臂','左腿','右腿','外附'];
 const pieces=['头骨','躯干骨','左臂骨','右臂骨','左腿骨','右腿骨'];
 const outgrowth=['茸角','影爪','岩甲','翎翼','蛟尾','鬃冠','石脊','灯尾'];
 const element=['木','暗','土','风','水','火','土','光'];
 const rates=[.05,.10,.18,.35,1];
 const tier=y=>y>=100000?4:y>=10000?3:y>=1000?2:y>=100?1:0;
 const zeros=()=>({hp:0,energy:0,power:0,defense:0,cooldown:0,reach:0});
 const fresh=()=>({worn:Array(7).fill(null),bag:[],lock:Array(7).fill(0),trace:[]});
 const uidOK=k=>typeof k==='string'&&k.length>0&&k.length<=160;
 const sourceOK=a=>!!a&&uidOK(a.uid)&&Number.isSafeInteger(a.type)&&a.type>=0&&a.type<8&&
  typeof a.name==='string'&&a.name.length>0&&a.name.length<=40&&Number.isSafeInteger(a.age)&&a.age>=1&&a.age<=10000000;
 function valid(d){
  if(!d||!Array.isArray(d.worn)||d.worn.length!==7||!Array.isArray(d.bag)||!Array.isArray(d.trace)||
    !Array.isArray(d.lock)||d.lock.length!==7||!d.lock.every(n=>Number.isSafeInteger(n)&&n>=0&&n<=1010)||
    !d.trace.every(uidOK))return false;
  const ids=new Set(d.trace);
  if(ids.size!==d.trace.length)return false;
  const check=b=>sourceOK(b)&&b.element===element[b.type]&&Number.isInteger(b.slot)&&b.slot>=0&&b.slot<7&&ids.delete(b.uid);
  return d.worn.every((b,i)=>b===null?!d.lock[i]:check(b)&&b.slot===i)&&d.bag.every(check)
 }
 const name=b=>b.name+'·'+(b.slot===6?'外附'+outgrowth[b.type]:pieces[b.slot]);
 const info=b=>b.age+' 年 · '+b.element+'属性 · '+slots[b.slot];
 const price=b=>[6,15,38,88,180][tier(b.age)]+(b.slot===6?10:0);
 // Roll once per kill. A reload or a second callback cannot reroll a miss.
 function roll(k){
  let r=2166136261;
  for(let i=0;i<k.length;i++)r=Math.imul(r^k.charCodeAt(i),16777619);
  r=Math.imul(r^(r>>>16),0x7feb352d);r=Math.imul(r^(r>>>15),0x846ca68b);
  return ((r^(r>>>16))>>>0)/4294967296
 }
 function drop(d,a,force=false){
  if(!sourceOK(a)||d.trace.includes(a.uid))return '';
  if(!force&&d.trace.length&&roll('bone/'+a.uid)>=rates[tier(a.age)])return '';
  const x=roll('part/'+a.uid),slot=x<.1?6:Math.min(5,Math.floor((x-.1)*6/.9));
  const b={uid:a.uid,type:a.type,age:a.age,name:a.name,element:element[a.type],slot};
  d.trace.push(a.uid);d.bag.push(b);
  return '获得魂骨「'+name(b)+'」 · '+b.age+' 年'
 }
 // Values in hundredths are added to existing multipliers at arena entry.
 function stats(b){
  const q=tier(b.age),v=zeros();
  const main=[{energy:5+q},{hp:12+3*q},{defense:3+q},{power:4+q},{cooldown:-3-q},{reach:4+q},{hp:7+2*q,energy:4+q}];
  Object.assign(v,main[b.slot]);
  const k=['hp','power','defense','reach','cooldown','power','hp','energy'][b.type];
  v[k]+=[5+q,2,2,3,-2,3,6+q,4][b.type];
  return v
 }
 function describe(v){
  return Object.entries({hp:'生命上限',energy:'初始魂力',power:'攻击',defense:'减伤',cooldown:'魂技冷却',reach:'攻击距离'})
   .filter(([k])=>v[k]).map(([k,t])=>t+(v[k]>0?' +':' ')+v[k]+(['hp','energy'].includes(k)?'':'%')).join('　')||'尚未吸收魂骨'
 }
 const skillName=['春回','匿影','裂岩','乘风','寒潮','焚心','磐石','引光'];
 // A skill's displayed trigger and its actual cooldown use the same record.
 function skill(b){
  // The shortest armour break must still outlast the built-in heavy strike.
  const q=tier(b.age),i=b.type,n=[4+2*q,18+4*q,4+.5*q,.4+.1*q,1.5+.5*q,20+5*q,1+.25*q,5+q][i];
  const when=['生命不高于六成时命中，回复 '+n+' 生命','普攻伤害 +'+n+'%','重击命中，破甲 '+n+' 秒',
   '普攻命中，魂技剩余冷却缩短 '+Number(n.toFixed(1))+' 秒','魂技命中，敌人减速 '+n+' 秒','重击伤害 +'+n+'%',
   '生命不高于一半时命中，获得 '+n+' 秒护盾','魂技命中，回复 '+n+' 魂力'][i];
  const cd=[7,4,6,4,6,5,9,6][i];
  return {i,n,cd,name:skillName[i],text:skillName[i]+' · '+when+'，冷却 '+cd+' 秒'}
 }
 const same=(b,rings)=>rings.findIndex(r=>r?.uid===b.uid);
 function totals(d,rings=[]){
  const out=zeros(),types=new Map(),attrs=new Map(),links=[],skills=[],pairs=[];
  const inc=(m,k)=>m.set(k,(m.get(k)||0)+1);
  for(const b of d.worn){
   if(!b)continue;
   for(const [k,n] of Object.entries(stats(b)))out[k]+=n;
   inc(types,b.type);inc(attrs,b.element);
   const i=same(b,rings);
   if(i>=0)links.push(i+1);
   skills.push(skill(b))
  }
  for(const [type,num] of types)if(num>=2)pairs.push(d.worn.find(b=>b?.type===type).name);
  const aligned=[...attrs].filter(([,n])=>n>=2).map(([k])=>k);
  const gale=attrs.has('风')&&attrs.has('火'),spring=attrs.has('水')&&attrs.has('木');
  return {...out,links,skills,pairs,aligned,gale,spring}
 }
 function mods(d,rings){
  const v=totals(d,rings);
  for(const key of ['power','defense','cooldown','reach'])v[key]/=100;
  return v
 }
 function sets(v){
  const arr=[];
  if(v.links.length)arr.push('同根同源 · 第 '+v.links.join('、')+' 环 · 每 6 秒一次，魂技命中追加 '+(12*v.links.length)+'% 伤害');
  if(v.pairs.length)arr.push('同族 · '+v.pairs.join('、')+' · 重击伤害 +'+(10*v.pairs.length)+'%');
  if(v.aligned.length)arr.push('同属性 · '+v.aligned.join('、')+' · 每 5 秒一次，魂技命中回复 '+(4*v.aligned.length)+' 魂力');
  if(v.gale)arr.push('风助火势 · 普攻伤害 +8%');
  if(v.spring)arr.push('水木相生 · 每 8 秒一次，魂技命中回复 6 生命');
  return arr
 }
 function apply(d,rings,c){
  if(!d?.worn?.some(Boolean)||c.introDuel||c.lab27)return c;
  const v=mods(d,rings);
  for(const [k,base,cap] of [['hp',100,50000],['energy',70,100],['power',1,12],['defense',0,.6],['reach',1,1.3],['cooldown',1,1.3]]){
   c[k]=Math.max(k==='cooldown'?.7:0,Math.min(cap,(c[k]??base)+v[k]))
  }
  const prior=c.proc,all=c.procEveryHit;
  c.procEveryHit=true;
  c.proc=function(s,b,raw,kind){
   const t=s.elapsed,h=s.hero,fx=s.bone52??={};
   const ready=(k,cd)=>{if((fx[k]||0)>t)return false;fx[k]=t+cd;return true};
   if(prior&&(all||ready('prior',1)))raw=prior.call(s,s,b,raw,kind)??raw;
   let extra=0,labels=[];
   const gain=n=>{h.energy=Math.min(100,h.energy+n)};
   const heal=n=>{h.hp=Math.min(h.max,h.hp+n)};
   const isSkill=kind==='skill',ordinary=kind==='basic',heavy=kind==='heavy',startHP=h.hp;
   if(heavy)extra+=10*v.pairs.length;
   if(ordinary&&v.gale)extra+=8;
   if(isSkill){
    if(v.links.length&&ready('source',6)){extra+=12*v.links.length;labels.push('同根同源')}
    if(v.aligned.length&&ready('aligned',5)){gain(4*v.aligned.length);labels.push('同属性')}
    if(v.spring&&ready('spring',8)){heal(6);labels.push('水木相生')}
   }
   v.skills.forEach(({i,n,cd,name},slot)=>{
    if(![startHP<=h.max*.6,ordinary,heavy,ordinary,isSkill,heavy,startHP<=h.max*.5,isSkill][i]||!ready('s'+slot,cd))return;
    switch(i){
     case 0:heal(n);break;
     case 1:case 5:extra+=n;break;
     case 2:b.armor=Math.max(b.armor||0,n);break;
     case 3:h.skill=Math.max(0,h.skill-n);break;
     case 4:b.slow=Math.max(b.slow||0,n);break;
     case 6:h.shield=Math.max(h.shield||0,n);break;
     case 7:gain(n);break
    }
    labels.push(name)
   });
   if(labels.length&&!(s.textTime>0)){s.text=[...new Set(labels)].join(' · ');s.textTime=.9}
   // Return to the ordinary damage pipeline, including wild resistance.
   return raw*(1+extra/100)
  };
  return c
 }
 const cost=b=>24+10*tier(b.age);
 function status(ctx,b){
  const d=ctx.s.bones,slot=b.slot,prev=d.worn[slot];
  if(!d.bag.includes(b))return '这块魂骨已经不在背囊里。';
  if(!prev)return '';
  const need=d.lock[slot]||10;
  if(need>100)return '此处魂骨已终身固定，无法再更换。';
  if(ctx.level()<need)return '此处需修至 '+need+' 级才能换骨。';
  if(ctx.money()<cost(b))return '换骨需 '+cost(b)+' 铢。';
  return ''
 }
 function equip(ctx,b){
  const error=status(ctx,b);
  if(error)return error;
  const d=ctx.s.bones,i=b.slot,prev=d.worn[i];
  if(prev){ctx.cash(-cost(b));d.lock[i]=ctx.level()+10}
  d.worn[i]=b;d.bag.splice(d.bag.indexOf(b),1);ctx.save();
  return '已吸收「'+name(b)+'」。'
 }
 function sell(ctx,b){
  const d=ctx.s.bones,i=d.bag.indexOf(b);
  if(i<0)return '这块魂骨无法出售。';
  if(ctx.money()+price(b)>10000000)return '钱袋已经满了。';
  d.bag.splice(i,1);ctx.cash(price(b));ctx.save();
  return '已售出「'+name(b)+'」，收下 '+price(b)+' 铢。'
 }
 const find=(d,uid)=>d.bag.find(b=>b.uid===uid)||d.worn.find(b=>b?.uid===uid);
 function open(ctx,uid){
  const d=ctx.s.bones,rings=ctx.s.rings||[],details=b=>info(b)+'\n'+describe(stats(b))+'\n'+skill(b).text,
   linkage=b=>same(b,rings)<0?'':' · 第 '+(same(b,rings)+1)+' 环同源';
  const preview=b=>sets(totals({...d,worn:d.worn.map((x,i)=>i===b.slot?b:x)},rings));
  function overview(note=''){
   const v=totals(d,rings);
   const page=ctx.page('魂骨 · '+v.skills.length+' / 7',(note?note+'\n':'')+describe(v),ctx.home);
   page.add('待吸收 · '+d.bag.length+' 块',()=>bag(),d.bag.length?'查看属性、吸收或出售':'初猎必得一块，修为越高越易掉落','gold36');
   page.add('搭配 · '+sets(v).length+' 项',synergy,sets(v).map(x=>x.split(' · ')[0]).join('、')||'同源、同族与属性搭配');
   d.worn.forEach((b,i)=>page.add(slots[i]+'　'+(b?name(b):'空'),()=>b?inspect(b):bag(i),b?b.age+' 年 · '+skillName[b.type]+linkage(b):'可吸收 '+d.bag.filter(x=>x.slot===i).length+' 块',b?'gold36':''))
  }
  function synergy(){
   const v=totals(d,rings),active=sets(v),page=ctx.page('魂骨搭配',active.join('\n')||'尚未形成搭配。',()=>overview());
   page.add('同根同源',()=>bag(),'魂环与骨出自同一只魂兽，每 6 秒魂技命中追加 12% 伤害。');
   page.add('同族',()=>bag(),'同种魂兽的骨占两处，每组重击伤害 +10%。');
   page.add('同属性',()=>bag(),'同属性占两处，每组魂技命中回复 4 魂力，冷却 5 秒。');
   page.add('风助火势',()=>bag(),'风与火各一块，普攻伤害 +8%。');
   page.add('水木相生',()=>bag(),'水与木各一块，魂技命中回复 6 生命，冷却 8 秒。')
  }
  function bag(slot=-1,offset=0){
   const items=d.bag.filter(b=>slot<0||b.slot===slot).reverse();
   const page=ctx.page((slot<0?'魂骨背囊':slots[slot])+' · '+items.length+' 块',
    items.length?'同一部位只能吸收一块。点选魂骨可与现有装备比较。':'还没有合适的魂骨。十年至十万年掉落率依次为 5%、10%、18%、35%、100%。',()=>overview());
   for(const b of items.slice(offset,offset+10))page.add(name(b),()=>inspect(b,()=>bag(slot,offset)),info(b)+linkage(b),linkage(b)?'gold36':'');
   if(offset>0)page.add('上一页',()=>bag(slot,offset-10));
   if(offset+10<items.length)page.add('下一页',()=>bag(slot,offset+10));
   if(slot>=0)page.add('看全部魂骨',()=>bag())
  }
  function inspect(b,back=()=>overview()){
   const current=d.worn[b.slot],equipped=b===current,error=status(ctx,b),links=preview(b);
   const rule='首次吸收免费。10 级起可换骨，之后该部位每提升 10 级可再换一次。';
   const page=ctx.page(name(b),details(b)+linkage(b)+'\n'+(equipped?'已吸收，不能单独取下。':current?'现有「'+name(current)+'」 · '+current.age+' 年':'此处尚未吸收魂骨。'),back);
   if(equipped){
    page.add('查看同部位魂骨',()=>bag(b.slot),d.lock[b.slot]>100?'此处魂骨已终身固定。':'换骨需 '+(d.lock[b.slot]||10)+' 级，原骨会碎裂。');
    page.add('查看搭配',synergy,sets(totals(d,rings)).join('　')||'尚未形成搭配');return
   }
   const primary=page.add(current?'换骨 · '+cost(b)+' 铢':'吸收魂骨',()=>{
    if(error)return;
    if(!current)return overview(equip(ctx,b));
    const lock=ctx.level()>90?'新骨将终身固定，不能再换。':'下次需达到 '+(ctx.level()+10)+' 级。';
    const p=ctx.page('确认换骨','原有「'+name(current)+'」会永久碎裂，扣除 '+cost(b)+' 铢。'+lock,()=>inspect(b,back));
    p.add('换上'+name(b),()=>overview(equip(ctx,b)),describe(stats(b)),'gold36');
    p.add('保留原骨',()=>inspect(b,back),describe(stats(current)))
   },error||rule,'gold36');
   if(primary&&error)primary.disabled=true;
   if(current)page.add('比较 · '+name(current),()=>inspect(current,()=>inspect(b,back)),describe(stats(current))+' · '+skillName[current.type]);
   page.add('吸收后的搭配',()=>{ctx.page('吸收后的搭配',links.join('\n')||'没有可触发的搭配。',()=>inspect(b,back))},links.map(s=>s.split(' · ')[0]).join('、')||'无');
   page.add('出售 · '+price(b)+' 铢',()=>{
    const p=ctx.page('出售魂骨','售出的「'+name(b)+'」无法赎回。',()=>inspect(b,back));
    p.add('卖给收购商',()=>overview(sell(ctx,b)),'收下 '+price(b)+' 铢');
    p.add('自己留着',()=>inspect(b,back))
   },'只能出售未吸收的魂骨。')
  }
  const selected=uid&&find(d,uid);
  if(selected)return inspect(selected,ctx.home);
  overview()
 }
 return {fresh,valid,drop,find,open,mods,apply,slots,stats,skill,name,sets,price,sell,equip}
})();
