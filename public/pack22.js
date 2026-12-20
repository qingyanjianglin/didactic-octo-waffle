'use strict';
// Equipment, local produce, medicine and bones are views of the campaign inventory.
// V22 only stores refinement levels. No copied balance or secondary material wallet.
const pack22=(()=>{
 const gear=['绛云袍','归元佩','踏雪靴','映日冠','落霞披风','龙髓玉'];
 const slots=['衣冠','披挂','随身'];
 const set=['绛云','落霞'];
 const ingredients=['野桂','松子','竹纸','云母','海盐','彩绫'];
 const places=['village','forest','notting','gorge','crossing','cupCity'];
 const bone=['头骨','左臂骨','右臂骨','躯干骨','左腿骨','右腿骨','外附星翼'];
 const boneRules=['开场魂力 +7','伤害 +2.5%','伤害 +2.5%','体力 +10','减伤 +1.5%','减伤 +1.8%','体力 +8'];
 const affixes=['体力 +10','伤害 +3.5%','射程 +3.5%','伤害 +2.2%','减伤 +3.5%','体力 +8，队友威力 +5%'];
 const steps=['体力 +4','伤害 +1.5%','射程 +2%','开场魂力 +5','减伤 +1.5%','队友威力 +4%'];
 const sets=['两件 · 体力 +8　全套 · 冷却 −6%','两件 · 伤害 +4%　全套 · 队友威力 +10%'];
 const types=['全部','装备','材料','补给','魂骨'];
 const material=[5,0,4,3,2,1];
 const valid=(d,p)=>d===undefined||!!(d&&d.v===1&&Array.isArray(d.levels)&&d.levels.length===6&&
   d.levels.every((n,i)=>Number.isSafeInteger(n)&&n>=0&&n<=3&&(!n||!p||p.front?.bag?.[i]===1)));
 const level=(p,k)=>p.pack22?.levels?.[k]||0;
 const worn=(p,k)=>p.front?.outfit?.[k%3]===k&&!!p.front.bag?.[k];
 const count=(p,family)=>gear.reduce((n,_,i)=>n+Number(family===Math.floor(i/3)&&worn(p,i)),0);
 function apply(p,c){
   const n=gear.map((_,i)=>worn(p,i)?level(p,i):0),a=count(p,0),b=count(p,1);
   c.hp+=4*n[0]+(a>=2?8:0);
   c.power+=.015*n[1]+(b>=2?.04:0);
   c.reach=Math.min(1.3,c.reach+.02*n[2]);
   c.energy=Math.min(100,c.energy+n[3]*5);
   c.defense=Math.min(.6,c.defense+.015*n[4]);
   if(a===3)c.cooldown=Math.max(.7,c.cooldown-.06);
   for(const ally of c.allies)ally.power+=.04*n[5]+(b===3?.1:0);
   return c
 }
 function cost(p,i){
   const n=level(p,i);
   if(n>=3||!gear[i])return null;
   const k=material[i],silver=4+n*5,cores=n===2?2:n;
   return {k,units:n+1,silver,cores,possible:!!p.front?.bag[i]&&p.coins>=silver&&p.front.essence>=cores&&p.explore22?.bag[k]>=n+1}
 }
 function refine(p,i,expected){
   const bill=cost(p,i);
   if(!bill?.possible||level(p,i)!==expected)return false;
   p.coins-=bill.silver;p.front.essence-=bill.cores;p.explore22.bag[bill.k]-=bill.units;
   (p.pack22??={v:1,levels:[0,0,0,0,0,0]}).levels[i]++;
   return true
 }
 function items(p){
   const fmt=(k,n)=>gear[k]+(n?' +'+n:'');
   return [
    ...gear.map((name,k)=>({id:k,k,type:1,name,display:fmt(k,level(p,k)),count:p.front.bag?.[k],tag:set[Math.floor(k/3)]+'套 · '+slots[k%3],desc:affixes[k],rank:level(p,k)})),
    ...ingredients.map((name,k)=>({id:k+6,k,type:2,name,count:p.explore22?.bag[k]||0,tag:regionNames[places[k]]+'出产',desc:'用于强化'+gear[material.indexOf(k)]+'。'+(k<2?'也能在住处制药。':'可在各地集市买卖。')})),
    {id:12,type:2,name:'灵髓',count:p.front.essence,tag:'稀有材料',desc:'山谷狩猎或研修可得。用于装备强化、进化和突破。'},
    {id:13,type:3,name:'药草',count:+!!p.herb,tag:'药庐 · 驿站',desc:'负伤后敷药可立即恢复。亦可留作回合战治疗。'},
    {id:14,type:3,name:'仙草',count:p.path?.brew||0,tag:'住处 · 书案',desc:'越阶狩猎成功后自动用一份，吸收率提高 20 个百分点。'},
    ...bone.map((name,k)=>({id:15+k,k,type:4,name,count:+!!p.path?.bones?.includes(k),tag:'第 '+(k+3)+' 环 · 追猎',desc:boneRules[k]+'。吸收后长期生效。'}))
   ];
 }
 const hues=['#cd6856','#40b597','#69a5c7','#f2b74b','#de705e','#7fdcca','#f5c45a','#d49954','#efd497','#9bcadd','#b2edfd','#f88d85','#b1a4ee','#7cc589','#dbaff7'];
 // Draw pictograms on a 64-unit grid, independent of element or display scale.
 function icon(c,id){
   const g=c.getContext('2d');c.width=c.height=128;g.scale(2,2);
   const tint=hues[id]||'#a9c6dc';
   const grad=g.createLinearGradient(8,9,54,53);
   grad.addColorStop(0,'#fff5c4');grad.addColorStop(.39,tint);grad.addColorStop(1,'#24394f');
   const line=(d,fill=grad,stroke='#fff1bd',w=1.6)=>{
      const p=new Path2D(d);
      g.lineJoin='round';g.lineCap='round';
      if(fill){g.fillStyle=fill;g.fill(p)}
      if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke(p)}
   };
   const ink='#132d35',gold='#f6ce7c';
   switch(id){
    case 0:line('M23 8 L10 15 4 32 15 37 20 26 15 55 Q32 60 49 55 L44 26 49 37 60 32 54 15 41 8 32 14Z');line('M23 8 L37 33 M41 8 L25 34 23 54 M19 34 L45 34',null,gold,3);break;
    case 1:case 5:case 12:
      line('M15 4Q16 15 32 18 Q48 15 49 4 M32 43V58 M26 58L32 46 38 58',null,gold);
      line(id===1?'M32 12A18 18 0 1 0 32.1 12Z':'M32 9L52 27 43 47 21 47 12 27Z');
      line('M32 18L40 30 32 40 24 30Z',ink,gold);line('M32 21V34',null,'#eefff6');break;
    case 2:line('M13 10L42 7L41 32 Q42 39 55 42L58 50 Q53 56 10 54L13 40Z');line('M13 17L40 13 M14 25L40 21 M11 49Q43 53 56 47',null,gold,3);break;
    case 3:line('M11 46L6 18L20 31L32 7L44 31L58 18L53 46 L32 53Z');line('M10 39L32 45L54 39',null,gold,3);line('M32 22L38 33L32 39L26 33Z',ink,gold);break;
    case 4:line('M25 9L12 14Q18 36 6 48L34 55L56 45Q45 34 51 14L40 9Z');line('M12 14L32 23L51 14 M32 25L20 49 M32 25L41 48',null,gold,2);line('M32 15 L38 22L32 29L26 22Z',gold);break;
    case 6:case 13:case 14:
      line('M21 58Q41 28 35 15 M28 46Q8 40 8 25Q24 24 28 46 M28 46Q36 28 54 34Q45 50 28 46');
      for(let i=0;i<6;i++){g.save();g.translate(35,19);g.rotate(i*Math.PI/3);line('M0 0Q-10 -14 0 -15Q10 -14 0 0',grad,gold,1);g.restore()}break;
    case 7:line('M32 6Q-7 48 32 57 Q71 48 32 6');for(let y=16;y<46;y+=8)line('M21 '+y+'l11 8 11 -8',null,gold);break;
    case 8:line('M16 7H50Q57 7 54 17H48V50L42 56H10Q7 47 16 45Z');line('M16 45H42V56 M42 45Q51 44 47 50 M22 16H40 M22 23H38 M22 30H41',null,ink);break;
    case 11:line('M7 13Q24 0 49 15L55 28Q28 17 12 38L19 54Q34 39 55 49L49 35Q34 29 12 38L7 13Z');break;
    case 9:case 10:line('M6 42L14 21 26 26L37 6L51 21L48 34L57 38L47 54H16Z');line('M26 26L33 49L48 34 M37 6L33 49 M51 21L33 32',null,'#e9fff8');break;
    default:
      g.translate(32,32);g.rotate((id%3-1)*.78);
      line('M-5 -13 C-23 -15 -11 -33 0 -21 C11 -33 23 -15 5 -13 L5 13 C23 15 11 33 0 21 C-11 33 -23 15 -5 13Z');
      line('M0 -9L4 0L0 9L-4 0Z',ink,gold);
   }
 }
 function open(back){
   const p=state;if(!p)return;
   const inventory=frontier.init(p);
   mode='dialog';syncMode();overlay.hidden=false;
   const root=document.createElement('section');root.className='p22';root.setAttribute('aria-label','行囊');
   overlay.replaceChildren(root);
   let type=0,order=0,query='',pick=-1;
   const btn=(key,label,on=false,off=false,cls='')=>'<button data-p22="'+key+'" type="button" class="'+cls+'" '+(on?'aria-pressed="true"':'')+(off?'disabled':'')+'>'+label+'</button>';
   const iconTag=id=>'<canvas width="128" height="128" data-pic="'+id+'" aria-hidden="true"></canvas>';
   const enabled=()=>p===state&&root.isConnected;
   const base=()=>{root.remove();(typeof back==='function'?back:explore)()};
   const returnHere=()=>open(back);
   root.innerHTML='<div class="p22-box"><div class="p22-head">'+btn('exit','‹ 返回')+'<h2>行囊</h2><input type="search" maxlength="20" aria-label="搜索行囊" placeholder="搜索物品或用途">'+btn('order','持有优先')+'</div><div class="p22-tabs">'+types.map((v,i)=>btn('type:'+i,v)).join('')+'</div><div class="p22-body"><div class="p22-list"></div><div class="p22-desc"></div></div><div class="p22-foot"></div></div>';
   const el=k=>root.querySelector('.p22-'+k);
   const clear=()=>{pick=-1;query='';root.querySelector('input').value=''};
   function draw(msg='',keep=false){
     const all=items(p),rows=all.filter(a=>(!type||type===a.type)&&(a.name+a.tag+a.desc).includes(query.trim()));
     rows.sort((a,b)=>[+!!b.count- +!!a.count,b.count-a.count,(b.rank||0)-(a.rank||0),a.name.localeCompare(b.name,'zh-CN')][order]||a.id-b.id);
     const active=rows.find(v=>v.id===pick)||rows[0];
     pick=active?.id??-1;
     const list=el('list'),y=keep?list.scrollTop:0;
     root.querySelector('[data-p22=order]').textContent=['持有优先','数量优先','强化优先','名称排序'][order];
     [...el('tabs').children].forEach((n,i)=>n.setAttribute('aria-pressed',String(i===type)));
     list.innerHTML=rows.map(a=>{
       const mark=a.type===1&&worn(p,a.id)?'穿戴中':a.count?'× '+a.count:'未获得';
       return btn('item:'+a.id,iconTag(a.id)+'<span>'+(a.display||a.name)+'<small>'+mark+'</small></span>',a.id===pick,false,a.count?'':'p22-empty')
     }).join('')||'<p>没找到相符物品</p>'+btn('clear','清空筛选');
     list.scrollTop=y;
     const node=el('desc');
     let content='';
     if(active){
       const a=active,i=a.id;
       content='<div class="p22-name">'+iconTag(i)+'<div><h2>'+(a.display||a.name)+'</h2><small>'+a.tag+'</small></div></div>';
       if(a.type===1){
         const f=Math.floor(i/3),bill=cost(p,i),levelNow=level(p,i);
         content+='<p>'+a.desc+'　每阶'+steps[i]+'</p><p class="p22-set">'+set[f]+' '+count(p,f)+'/3 · '+sets[f]+'</p>';
         if(a.count){
           if(bill)content+='<small>'+ingredients[bill.k]+' '+(p.explore22?.bag[bill.k]||0)+'/'+bill.units+' · '+bill.silver+' 银铢'+(bill.cores?' · '+bill.cores+' 灵髓':'')+'</small>';
           const other=inventory.outfit[i%3];
           content+='<div class="p22-actions">'+btn('wear',worn(p,i)?'卸下':other>=0?'替换'+gear[other]:'穿戴',true)+btn('forge:'+(levelNow),bill?'强化 +'+(levelNow+1):'已满阶',false,!bill?.possible)+'</div>';
         }else content+=btn('auction','去月渡拍卖行');
       }else{
         content+='<p>'+a.desc+'</p>';
         if(i>=6&&i<=11)content+='<div class="p22-actions">'+btn('market','去集市')+btn('related','查看强化')+'</div>';
         if(i===12)content+=btn('auction','去月渡拍卖行');
         if(i===13)content+=btn('medic',!(p.years?.pain>p.day)?'目前无伤':!p.herb?'缺少药草':'敷药疗伤',false,!p.herb||!(p.years?.pain>p.day));
         if(i===14)content+=btn('home','回住处制药');
         if(a.type===4)content+=btn('record','查看魂环');
       }
     }
     node.innerHTML=content;
     el('foot').innerHTML='<div class="p22-kit">'+inventory.outfit.map((n,i)=>btn('slot:'+i,n<0?slots[i]+' · 空位':gear[n]+(level(p,n)?' +'+level(p,n):''))).join('')+'</div><small role="status">'+(msg||p.coins+' 银铢　'+inventory.essence+' 灵髓')+'</small>';
     for(const c of root.querySelectorAll('[data-pic]'))icon(c,+c.dataset.pic);
   }
   const save=msg=>{addLog(msg);writeCheckpoint();gameSound.effect('find');draw(msg,true)};
   root.querySelector('input').oninput=e=>{query=e.target.value;draw()};
   root.onclick=e=>{
     const b=e.target.closest('[data-p22]');
     if(!enabled()||!b?.isConnected||b.disabled)return;
     const [key,number]=b.dataset.p22.split(':'),k=Number(number);
     switch(key){
       case 'exit':return base();
       case 'order':order=(order+1)%4;break;
       case 'type':type=k;clear();break;
       case 'clear':type=0;clear();break;
       case 'item':pick=k;return draw('',true);
       case 'slot':clear();type=1;pick=inventory.outfit[k]===-1?k:inventory.outfit[k];break;
       case 'wear':
         if(!inventory.bag[pick])return;
         const put=!worn(p,pick);
         inventory.outfit[pick%3]=put?pick:-1;return save((put?'穿戴':'卸下')+gear[pick]);
       case 'forge':if(refine(p,pick,k))return save(gear[pick]+' 强化至 +'+(k+1));return;
       case 'auction':return (frontier.market||frontier.town)();
       case 'market':return explore22.market(returnHere);
       case 'home':return explore22.home(returnHere);
       case 'record':return ascent.record();
       case 'medic':
         if(!p.herb||!(p.years?.pain>p.day))return;
         p.herb=false;p.years.pain=0;return save('敷药痊愈');
       case 'related':{
         const target=material.indexOf(pick-6);
         clear();type=1;pick=target;break;
       }
     }
     draw()
   };
   draw()
 }
 return {valid,apply,open,items,cost,refine};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=pack22;
