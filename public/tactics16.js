'use strict';
// Only committed moves and intent are stored. The path preview and effects can be rebuilt on resume.
const tactics16=(()=>{
 const cells=Array.from({length:35},(_,i)=>i),x=i=>i%7,y=i=>Math.floor(i/7);
 const distance=(a,b)=>Math.abs(x(a)-x(b))+Math.abs(y(a)-y(b));
 const near=a=>cells.filter(n=>distance(a,n)===1);
 const spot=n=>Number.isInteger(n)&&n>=0&&n<35;
 const valid=g=>g&&(g.otherArt===undefined||typeof g.otherArt==='boolean')&&[g.p,g.e,g.origin,g.target].every(spot)&&g.p!==g.e&&typeof g.escort==='boolean'&&typeof g.moved==='boolean'&&[0,1,2,3].includes(g.active)&&[0,1,2].includes(g.map)&&Number.isInteger(g.frozen)&&g.frozen>=0&&g.frozen<=2&&(!g.ready||Array.isArray(g.ready)&&g.ready.length===3&&g.ready.every(n=>Number.isSafeInteger(n)&&n>=0))&&(g.deadline===undefined||Number.isInteger(g.deadline)&&g.deadline>=1);
 const walls=[[3,10,24,31],[2,16,18,24],[2,11,22,32]],seals=[[8,26],[22,12],[8,26]];
 const step=()=>2+Math.floor(((state.birth?.stats?.[2]||6)-3)/3);
 const blocked=(g,n)=>walls[g.map].includes(n)||g.escort&&n===21;
 function begin(b){
  const escort=!!(state.birth&&b.kind==='field'&&['deer','cat'].includes(b.id)&&!state.ring&&(state.childhood||years.age()<12));
  const map=escort?+(b.id==='cat'):(b.id==='trial'?2:b.id.length%3);
  b.grid={p:14,e:19,origin:14,moved:false,target:14,active:0,map,escort,frozen:0};
  if(escort){b.hero=b.heroMax=25+(state.birth?.stats?.[1]||4)*2+(state.birth?.house===2?2:0);b.lead='走到金色格，点「点亮阵眼」。点亮两处就能获救。'}
  else {
   b.grid.deadline=b.id==='trial'?6:Math.max(8,Math.ceil(b.max/14)+2);
   b.lead=b.id==='trial'?'魂环技和另一种攻击各用一次，解除两道封印。':'先点蓝格移动，再出招。绕到敌人背后伤害更高。'
  }
 }
 function search(g,from,limit,other){
  const routes=new Map([[from,[]]]);
  for(const [p,path] of routes){
   if(path.length>=limit)continue;
   for(const v of near(p)){
    if(blocked(g,v)||v===other||routes.has(v))continue;
    routes.set(v,path.concat(v))
   }
  }
  return routes
 }
 function range(b){return search(b.grid,b.grid.p,b.grid.moved?0:step(),b.grid.e)}
 function move(b,to){
  const g=b.grid;if(g.moved||g.p===to||!range(b).has(to))return false;
  g.origin=g.p;g.p=to;g.moved=true;return true
 }
 function undo(b){const g=b.grid;if(g.moved){g.moved=false;g.p=g.origin}}
 function forecast(b){
  const g=b.grid;if(g.frozen)return [];
  const special=intent(b)[1]>=18,pattern=b.turn%3;
  if(g.escort){
   if(pattern===1)return cells.filter(n=>y(n)===y(g.target));
   if(pattern===2)return cells.filter(n=>distance(n,g.target)<=1);
   return cells.filter(n=>x(n)===x(g.target)||x(n)===x(g.e))
  }
  if(special||b.turn%3===2)return cells.filter(n=>x(n)===x(g.target)||y(n)===y(g.target));
  if(pattern===0)return cells.filter(n=>distance(n,g.target)<=1);
  return cells.filter(n=>distance(n,g.e)<=1||distance(n,g.target)===0&&distance(g.e,g.target)<=2);
 }
 function pursue(b){
  const g=b.grid;
  if(g.frozen)g.frozen--;
  else if(b.id!=='trial'||b.turn%2===0){
   const reach=search(g,g.e,2,g.p);
   const best=[...reach.keys()].filter(n=>!g.escort||!seals[g.map].includes(n)).sort((a,c)=>distance(a,g.p)-distance(c,g.p)||distance(a,g.e)-distance(c,g.e))[0];
   if(best!==undefined)g.e=best
  }
  g.origin=g.target=g.p;g.moved=false
 }
 function limit(action){
  const group=myths.current().family;
  if(action==='attack')return 1;
  if(action==='weapon')return [3,2,2,4,4][group];
  if(action==='ring')return 3;
  return 12
 }
 const allowed=(b,action)=>!b.grid.escort&&distance(b.grid.p,b.grid.e)<=limit(action);
 function resolve(b,hit,loss,text,action){
  const g=b.grid;
  const landed=forecast(b).includes(g.p);
  if(!landed){loss=0;text+='避开来袭。'}
  const flank=(x(g.p)-x(g.e))*(x(g.target)-x(g.e))+(y(g.p)-y(g.e))*(y(g.target)-y(g.e))<0;
  dojo18.check(b,action,hit,flank,landed);
  hit=branches.bonus(b,action,hit,flank,landed);
  if(b.max>=90&&hit&&landed&&action!=='ultimate'&&action!=='guard'&&!action.startsWith('path')){
   hit=Math.ceil(hit*.55);text+='迎击减伤。'
  }
  if(g.last===action&&action!=='guard'){
   hit=Math.floor(hit*.32);text+='同招被识破。';
  }
  if(g.last==='ring'&&action==='ring')loss+=10;
  if(g.last==='guard'&&action==='guard'){loss+=8;text+='守势被破。'}
  if(landed&&loss>0&&action!=='guard')loss+=Math.ceil(intent(b)[1]*.5);
  if(!landed&&hit&&g.moved&&intent(b)[1]>=18){hit+=6;text+='闪击。'}
  g.last=action;
  if(hit&&flank){hit+=Math.ceil(hit*.36);text+='背击。'}
  if(hit&&action==='weapon'&&myths.current().family===1&&distance(g.e,g.p)<=1){
   const n=g.e+(g.e-g.p);if(spot(n)&&!blocked(g,n)&&distance(n,g.e)===1){g.e=n;g.frozen=1;text+='震退。'}
  }
  if(action==='guard'&&landed)b.nextHit=(b.nextHit||0)+5;
  pursue(b);return [hit,loss,text]
 }
 function assist(b,k){
  const g=b.grid;if(b!==battle||!g.escort||mode!=='battle')return;
  let desc='',loss=forecast(b).includes(g.p)?intent(b)[1]:0;
  if(k==='beacon'){
   const ix=seals[g.map].indexOf(g.p);if(ix<0||g.active&(1<<ix))return;
   g.active|=1<<ix;desc='阵眼亮了。';gameSound.effect('find');
   if(g.active===3){
    gameSound.effect('win');battle=null;pendingReward=b;writeCheckpoint();victory(b);return
   }
  }else if(k==='cover'){
   if(b.sp<1)return;b.sp--;loss=0;g.frozen=2;desc='老师挡住了这一击，下一回合安全。'
  }else if(k==='guard'){loss=Math.floor(loss*.4);b.sp=Math.min(3,b.sp+1);desc='稳住身形，恢复魂力。'}
  else if(k==='herb'&&state.herb){state.herb=false;b.hero=Math.min(b.heroMax,b.hero+18);desc='敷药恢复体力。'}
  else return;
  b.hero-=loss;
  if(b.hero<=0||b.turn>=7){
   battle=null;writeCheckpoint();
   return encounter.show('退到林外',[[characterOrigins.faction().art,b.turn>=7?'已经过了七轮，阵法散了。下次先点亮离你最近的阵眼。':'我把你带出来了。等它冲过来再走，别站在红格里。']],[['重新布阵',()=>fight(b.id)],['回到林间',explore]])
  }
  b.lead=desc+(loss?'　体力 −'+loss:'');gameSound.effect(loss?'hurt':'guard');pursue(b);b.turn++;showFight({taken:loss,kind:k})
 }
 function show(b,choices,foe,moveName,damage,fx){
  const g=b.grid,r=range(b),danger=forecast(b),team=g.escort,points=seals[g.map];
  if(typeof document.getElementById!=='function'){
   prompt(foe,b.lead,choices);return
  }
  syncMode();overlay.hidden=false;gameSound.scene('battle');
  const root=document.createElement('section');root.className='tactics16';
  const enemy=b.kind==='apex'?'beast-'+ascent.beast(b)[2]:({deer:'beast-0',cat:'beast-1',rhino:'beast-2',falcon:'beast-3',trial:'actor-trial'})[b.id]||('actor-'+(b.person||'champion'));
  const art=team?'land-6':b.id==='trial'?'land-5':b.kind==='campus'||b.id==='champion'?'land-7':state.zone==='village'?ink17.land(characterOrigins.faction()?.art):({forest:'land-1',gorge:'field-gorge',notting:'land-3',crossing:'field-crossing',cupCity:'land-7'})[state.zone]||'field-'+(characterOrigins.faction()?.art||'village');
  root.style.backgroundImage='linear-gradient(0deg,#041113e8,transparent 45%,#051317bc),url('+art+'.webp)';
  const n=points.indexOf(g.p),canLight=n>=0&&!(g.active&(1<<n)),caught=danger.includes(g.p);
  const target=team?'点亮阵眼 '+(g.active===3?2:g.active?1:0)+'/2':foe+' '+b.hp+'/'+b.max;
  const cast=b.kind==='drill'?(b.goal?'目标完成 · 击败对手':dojo18.schools[b.track][2]+(b.track===2?' '+b.arts.length+'/3':' · 未完成')):b.id==='trial'?(!b.usedRing?g.otherArt?'还需魂环技':'魂环技＋其他攻击':g.otherArt?'封印已解':'换一种攻击破印'):team?(canLight?'现在可以点亮阵眼':'踏上金色阵眼'):'相距 '+distance(g.p,g.e)+' 格';
  root.innerHTML='<div class="round16"><b>第 '+b.turn+(team?' / 7':g.deadline?' / '+g.deadline:'')+' 回合</b><span>'+target+'</span><button class="retreat16">撤离</button></div><div class="board16"></div><aside class="acts16"><div class="hp16"><b>体力 '+b.hero+'/'+b.heroMax+'</b>　魂力 '+b.sp+'/3'+(b.cartMax?' 药车 '+b.cart:'')+'<i style="width:'+Math.round(b.hero/b.heroMax*100)+'%"></i></div><div class="hint16"></div><div class="moves16"></div></aside><div class="tell16"><b></b><span></span></div>';
  overlay.replaceChildren(root);
  const field=root.querySelector('.board16'),list=root.querySelector('.moves16'),hint=root.querySelector('.hint16');
  const tips=root.querySelector('.tell16');
  tips.querySelector('b').textContent=(g.frozen?'已控场':moveName+' · '+(team?damage:damage+Math.ceil(damage*.5))+' 威力')+(caught?'　身处红格！':'　已避开');
  tips.querySelector('span').textContent=b.lead;
  hint.textContent=cast+(b.max>=90&&caught?' · 红格内伤害降低':g.last?' · 连用同招受罚':'');
  const add=(s,fn,off=false,first=false,sub='')=>{
   const el=document.createElement('button');el.textContent=s;el.disabled=off;
   if(first&&!off)el.className='selected';
   if(sub){const small=document.createElement('small');small.textContent=sub;el.append(small)}
   el.onclick=()=>{if(el.isConnected&&!el.disabled&&battle===b)fn()};list.append(el)
  };
  root.querySelector('.retreat16').onclick=choices.at(-1)[1];
  // Walk the reachable path in board coordinates, even in rotated portrait containers.
  function travel(path){
   showFight();
   const view=overlay.querySelector('.tactics16'),board=view.querySelector('.board16');
   const canvas=board.querySelector('.me16 canvas'),origin=board.children[g.p];
   if(!canvas||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
   view.classList.add('moving16');
   const route=[g.origin,...path].map(j=>{
    const t=board.children[j];return [t.offsetLeft-origin.offsetLeft,t.offsetTop-origin.offsetTop]
   });
   const w=gait.walker(0,0),start=performance.now(),ctx=canvas.getContext('2d'),id=birth16.model();
   function update(time){
    if(!view.isConnected||battle!==b)return;
    const f=Math.max(0,(time-start)/165),j=Math.floor(f);
    if(j>=path.length){
     view.classList.remove('moving16');canvas.style.transform='';
     ctx.clearRect(0,0,156,160);
     gait.stamp(ctx,gait.walker(78,136,x(g.p)>x(g.e)?6:2),id,127,time,true);return
    }
    const a=route[j],d=route[j+1],t=f-j;
    gait.move(w,a[0]+(d[0]-a[0])*t,a[1]+(d[1]-a[1])*t,origin.offsetWidth*.88);
    canvas.style.transform='translate('+w.x+'px,'+w.y+'px)';
    ctx.clearRect(0,0,156,160);
    gait.stamp(ctx,{...w,x:78,y:136},id,127,time,true);
    requestAnimationFrame(update)
   }
   update(start)
  }
  if(team){
   const key=document.createElement('div');key.className='legend16';
   key.innerHTML='<span>可移动</span><span>危险区</span><span>阵眼</span>';
   list.after(key)
  }
  for(const i of cells){
   const tile=document.createElement('button'),reach=i!==g.p&&r.has(i),stone=blocked(g,i);
   const beacon=team?points.indexOf(i):-1,active=beacon>=0&&g.active&(1<<beacon);
   tile.className=['square16',reach?'go16':'',danger.includes(i)?'warn16':'',stone?'stone16':'',beacon>=0?(active?'done16':'beacon16'):'',i===g.p?'me16':''].join(' ');
   tile.setAttribute('aria-label',(i===g.p?'你':i===g.e?'对手':stone?'障碍':reach?'移动':'地格')+' '+(x(i)+1)+'列'+(y(i)+1)+'行'+(beacon>=0?' 阵眼':'')+(danger.includes(i)?' 危险':''));
   if(beacon>=0&&danger.includes(i))tile.classList.add('alert16');
   if(stone)tile.textContent='◆';
   if(beacon>=0)tile.textContent=active?'✓':'阵';
   if(i===g.p||i===21&&team){
    tile.textContent='';
    const canvas=document.createElement('canvas');canvas.width=156;canvas.height=160;canvas.className='unit16';tile.append(canvas);
    const self=i===g.p,id=self?birth16.model():gait.teacher(),img=gait.sheet(id);
    const unit=gait.walker(78,136,x(i)>x(g.e)?6:2);
    const paint=()=>{const ctx=canvas.getContext('2d');ctx.clearRect(0,0,156,160);gait.stamp(ctx,unit,id,self?127:115,performance.now(),self)};
    if(img.complete)paint();else img.addEventListener('load',paint,{once:true});
    if(!self){const tag=document.createElement('small');tag.textContent='护阵';tile.append(tag)}
   }
   if(i===g.e){
    const img=document.createElement('img');img.className='unit16';img.alt=foe;img.src=enemy+'.webp';tile.append(img)
   }
   if(reach)tile.onclick=()=>{
    if(!tile.isConnected||!move(b,i))return;
    gameSound.effect('step');travel(r.get(i))
   };
   else if(i===g.p&&team&&canLight)tile.onclick=()=>{if(tile.isConnected)assist(b,'beacon')};
   else tile.onclick=()=>{hint.textContent=stone?'有障碍，绕过去':i===g.e?(team?'老师负责制服魂兽':'使用右边的招式'):g.moved?'已移动，先出招或撤步':'太远了，先走亮格'};
   field.append(tile)
  }
  add(g.moved?'撤回移动':'可走 '+step()+' 格',()=>{undo(b);showFight()},!g.moved,false,g.moved?'重选落脚点':'点蓝格移动');
  if(team){
   add('点亮阵眼',()=>assist(b,'beacon'),!canLight,true,'站上金格');
   add('请老师掩护',()=>assist(b,'cover'),!b.sp,false,'耗 1 · 免伤控场');
   add('凝神防御',()=>assist(b,'guard'),false,false,'减伤 · 回魂 1');
   if(state.herb)add('使用药草',()=>assist(b,'herb'),false,false,'回复 18');
  }else{
   const ids=['attack','weapon','guard',...(!b.unleashed?['ultimate']:[]),...(state.ring?['ring']:[]),...(secondSkill()?['second']:[])];
   if(!solo(b))ids.push('partner');
   if(state.flags.admission&&styles[state.flags.route])ids.push('formation');
   if(state.path.rings.length)ids.push('high');
   if(state.front.twin.length)ids.push('echo');
   if(state.path.second&&!b.twinned)ids.push('twin');
   if(!solo(b)&&affinity(state.partner)>=3&&!b.fused)ids.push('fusion');
   if(state.herb&&b.kind!=='drill')ids.push('herb');
   choices.slice(0,-1).forEach(([label,fn,off],i)=>{
    const a=ids[i],max=limit(a);
    const detail=a==='attack'?'近身 1 格':a==='weapon'?'射程 '+max+' 格':a==='ring'?'魂环技 · 3 格':a==='guard'?'减伤 · 回魂 1':a==='ultimate'?(myths.ready(b)?'全场':myths.current().condition):'';
    const usable=!off&&allowed(b,a);
    add(label,fn,!usable,a==='ring'&&b.id==='trial'&&!b.usedRing||a==='ultimate',usable?(g.last===a?'重复 ':'')+preview18(b,a):detail)
   })
  }
  if(!team)branches.ranks().forEach((rank,k)=>{
   if(rank<2)return;
   const wait=(g.ready?.[k]||0)-b.turn;
   const ok=branches.usable(b,k);
   add(dojo18.skill(k)+' · '+(k===1?2:1),()=>turn('path'+k),!ok,false,wait>0?'冷却 '+wait+' 轮':ok?preview18(b,'path'+k):['绕后 · '+dojo18.span(k)+' 格','打断 · 2 格',caught?'反弹来袭':'须在红格'][k])
  });
  if(!team&&list.children.length>6){
   const tabs=document.createElement('button');tabs.className='next17';
   const pageSize=6,all=[...list.children],pages=Math.ceil(all.length/pageSize);
   const select=i=>{
    g.page=i;
    all.forEach((node,j)=>node.hidden=Math.floor(j/pageSize)!==i);
    tabs.textContent=(i===0?'更多魂技':'切换招式')+'　'+(i+1)+'/'+pages;
    tabs.onclick=()=>select((i+1)%pages);list.scrollTop=0
   };
   root.querySelector('.round16').insertBefore(tabs,root.querySelector('.retreat16'));
   select(g.moved&&Number.isInteger(g.page)&&g.page>=0&&g.page<pages?g.page:0);
  }
  if(fx){
   ink17.burst(field,b,fx);
   for(const [ix,num] of [[g.p,fx.taken],[g.e,fx.inflicted]])if(num){
    const txt=document.createElement('em');txt.textContent='−'+num;field.children[ix].append(txt)
   }
  }
 }
 return {rock:(m,i)=>walls[m].includes(i),begin,show,assist,move,range,undo,forecast,valid,allowed,resolve}
})();
