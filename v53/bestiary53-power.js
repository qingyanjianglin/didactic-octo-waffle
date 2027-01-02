 const attrs={hp:'生命',energy:'初始魂力',power:'攻击',defense:'减伤',cooldown:'冷却缩短',reach:'攻击距离'};
 const bloodline=[/龙|蛟|螭|虬/,/花|草|藤|木|叶|竹|树|莲|菌|榕|松|根|葵|柳|兰|桃|菊|蔓/];
 const elem={雷:/雷|电|霆/,火:/焰|炎|火|阳|烬/,冰:/雪|冰|霜|寒/,风:/风|翎|翼|羽|隼|鹤/,水:/水|海|浪|雨|泉|潮/,木:/生|春|芽|青藤|苍木/,金:/金|铁|刀|剑|锤|枪|钢|弩|针|剪|斧|戟/,土:/山|石|岩|土|盾|甲/,暗:/毒|夜|影|暗|幽|黑/,毒:/毒|蝎|蛇|蛛|瘴/,光:/光|圣|明|星|月|灵|晶|灯/};
 const groupOf=name=>bloodline[0].test(name)?'龙族':bloodline[1].test(name)?'植物':/羽|凤|鸟|雁|鹰|雀|隼|鸾|鹤/.test(name)?'飞禽':
  /蛛|蝉|蝎|蝶|蜂|虫/.test(name)?'虫类':/甲|龟|犀|牛|猪|鳄/.test(name)?'甲兽':/豹|猫|虎|猿|狮|兔|猴|犬|熊|狐|鹿|狼|羊/.test(name)?'走兽':'器物';
 function affinity(b,name){
  const group=groupOf(name),key=b.key;
  const same=b.dragon?group==='龙族':b.plant?group==='植物':name.includes(b.blood);
  const factor=['hp','energy'].includes(key)?3:1;
  if(same)return {rank:'同脉',min:4*factor,max:4*factor,key};
  const match=!(b.plant&&group==='龙族')&&(elem[b.element].test(name)||group===b.family);
  if(match)return {rank:'契合',min:3*factor,max:3*factor,key};
  return {rank:'异源',min:factor,max:2*factor,key}
 }
 function spiritName(p){
  if(typeof myths==='undefined')return p.birth?.spiritName||'';
  return myths.byId[p.birth?.spirit||p.awakened||p.weapon]?.name||''
 }
 function preview(b,name){
  const {rank,key,min,max}=affinity(b,name);
  return rank+' · '+attrs[key]+' +'+min+(max>min?'~'+max:'')+(['hp','energy'].includes(key)?'':'%')+(min===max?'':'（随机）')
 }
 const entry=a=>list[a?.species]||list.find(b=>b.name===a?.name&&b.type===a.type);
 function identify(a,w){
  const b=entry(w);
  if(b){a.species=b.id;a.type=b.type;a.element=b.element;a.name=b.name}
  if(w.defiant)a.defiant=true
 }
 function roll(a,p,random){
  const b=entry(a);if(!b)return;
  const r=affinity(b,spiritName(p));
  a.species=b.id;
  a.bonus53=r.min+(r.max===r.min?0:Math.floor(random()*(r.max-r.min+1)));
  a.fit53=r.rank
 }
 function valid(a){
  const b=list[a.species];
  if(!b||!Number.isInteger(a.species)||a.name!==b.name||a.type!==b.type||a.element!==b.element)return false;
  if(a.bonus53==null)return a.fit53==null;
  const f=['hp','energy'].includes(b.key)?3:1;
  return Number.isInteger(a.bonus53)&&(a.fit53==='同脉'?a.bonus53===4*f:a.fit53==='契合'?a.bonus53===3*f:a.fit53==='异源'&&a.bonus53>=f&&a.bonus53<=2*f)
 }
 function summary(a){
  const b=entry(a);if(!b)return '';
  const bonus=a.bonus53?a.fit53+' · '+attrs[b.key]+' +'+a.bonus53+(['hp','energy'].includes(b.key)?'':'%'):'';
  return b.skill+' · '+b.effect+(bonus?'\n'+bonus:'')
 }
 function bind(p,c){
  const rings=p.hunt52.rings,known=[];
  for(const [index,a] of rings.entries()){
   const b=entry(a);if(!b)continue;
   known.push([index,b]);
   const k=b.key,n=a.bonus53||0;
   if(k==='hp'||k==='energy')c[k]=Math.min(k==='energy'?100:50000,(c[k]??(k==='hp'?100:70))+n);
   else if(k==='cooldown')c.cooldown=Math.max(.7,(c.cooldown??1)-n*.01);
   else c[k]=Math.min(k==='power'?12:k==='defense'?.6:1.3,(c[k]??(k==='defense'?0:1))+n*.01)
  }
  if(!known.length)return;
  const before=c.proc,each=c.procEveryHit,primary=c.soul26;
  c.procEveryHit=true;
  c.proc=function(s,foe,raw,kind){
    const cd=s.ringArt53??={};
    if(before&&(each||s.age>=(cd.prev||0))){
     raw=before.call(s,s,foe,raw,kind)??raw;cd.prev=s.age+60
    }
    if(primary!==undefined&&s.soul26!==primary)return raw;
    let bonus=0,show='';
    for(const [i,b] of known){
     const match=b.trigger==='重击命中'?'heavy':b.trigger==='普攻命中'?'basic':'skill';
     if(kind!==match||(cd[i]||0)>s.elapsed)continue;
     const h=s.hero,m=b.amount;
     if(b.op==='生'&&h.hp>=h.max||b.op==='灵'&&h.energy>=100||b.op==='风'&&h.skill<=0)continue;
     switch(b.op){
      case '生':h.hp=Math.min(h.max,h.hp+m);break;
      case '灵':h.energy=Math.min(100,h.energy+m);break;
      case '风':h.skill=Math.max(0,h.skill-m);break;
      case '盾':h.shield=Math.max(h.shield||0,m);break;
      case '破':foe.armor=Math.max(foe.armor||0,m);break;
      case '冰':foe.slow=Math.max(foe.slow||0,m);break;
      case '缚':foe.root27=Math.max(foe.root27||0,m);break;
      case '火':if(!foe.burn)foe.tickBurn=1;foe.burn=Math.max(foe.burn||0,m+.01);break;
      case '雷':case '刺':bonus+=m;break
     }
     cd[i]=s.elapsed+b.cd;
     s.stats.species53=(s.stats.species53||0)+1;
     if(!show)show=b.skill;
     if(s.fx&&s.fx.length<80)s.fx.push({type:'silk29',x:foe.x,y:foe.y,life:.26,left:.26,ax:h.x,ay:h.y,rad:26,k:b.school,color:b.colors[1]})
    }
    if(show&&!s.textTime){s.text=show;s.textTime=.84}
    return raw+bonus
  }
 }
