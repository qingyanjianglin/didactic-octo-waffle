'use strict';
const branches=(()=>{
 const paths=[
  ['逐影','踏风','至少走两格，命中追击 5','掠影','耗 1 魂力 · 射程 3 格。移到对手背后并造成 19 伤害','追月','绕后再加 12 伤害','#72dbcd'],
  ['破阵','裂甲','普攻后接本命技，额外打 9','摧山','耗 2 魂力 · 近身 2 格。打 20，打断当轮攻击','崩岳','重击时用摧山，追加 18 点','#f6b86e'],
  ['守心','回流','在危险格中防御，回 7 体力','镜澜','耗 1 魂力 · 反弹来袭伤害，最多 32，免伤','潮生','反弹成功再回 12 体力','#94b8ff']
 ];
 const budget=(p=state)=>!p.ring?0:!p.gorge?.ring?2:Math.min(5,3+Math.floor((p.path?.rings?.length||0)/2));
 const cross=[
  ['换位追击','切入克制','追击',[4,8,13]],
  ['普攻接本命','破阵克制','追加',[5,10,16]],
  ['首次招架','截击克制','护盾',[4,8,12]]
 ];
 function trigger(index,cup=false){
   const n=state.ring?ranks()[index]:0;
   if(!n)return 0;
   const amount=cross[index][3][n-1];
   return cup?Math.ceil(amount/2):amount
 }
 function note(i,cup=false){
   const v=trigger(i,cup);
   return v?cross[i][+cup]+(i===2&&cup?'减伤':cross[i][2])+v:''
 }
 const ranks=()=>state.stance||[0,0,0];
 const valid=v=>Array.isArray(v)&&v.length===3&&v.every(n=>Number.isInteger(n)&&n>=0&&n<=3)&&v.reduce((a,b)=>a+b)<=5;
 const dist=(a,b)=>Math.abs(a%7-b%7)+Math.abs(Math.floor(a/7)-Math.floor(b/7));
 function landing(b){
  const {e,p,map}=b.grid,dx=Math.sign(e%7-p%7),dy=Math.sign(Math.floor(e/7)-Math.floor(p/7));
  return [dx?e+dx:-1,dy?e+dy*7:-1].find(n=>n>=0&&n<35&&dist(n,e)===1&&!tactics16.rock(map,n))
 }
 function usable(b,k){
  const g=b.grid;
  return !g.escort&&(k!==2||tactics16.forecast(b).includes(g.p))&&ranks()[k]>=2&&b.sp>=(k===1?2:1)&&!(g.ready?.[k]>b.turn)&&dist(g.e,g.p)<=dojo18.span(k)&&(k!==0||landing(b)!=null)
 }
 const resonance=['迎重招多打 7','贴身多打 6','半血以下多打 9','命中回 5 体力','接魂环技回 1 魂力'];
 function cast(b,k,base){
  if(!usable(b,k))return;
  const g=b.grid;
  (g.ready??=[0,0,0])[k]=b.turn+3;b.sp-=k===1?2:1;
  const last=ranks()[k]===3;
  let attack=0,incoming=0;
  if(k===0){g.p=landing(b);attack=19;incoming=base}
  if(k===1)attack=20+(last&&base>=18?18:0);
  if(k===2&&tactics16.forecast(b).includes(g.p)){attack=Math.min(32,base);if(last)b.hero=Math.min(b.heroMax,b.hero+12)}
  if(dojo18.variant(k))return {attack:dojo18.modify(b,k,attack,base),incoming,text:dojo18.skill(k)+'。'};
  const family=myths.current().family;
  const proc=attack>0&&[base>=18,dist(g.e,g.p)===1,b.hero*2<=b.heroMax,true,g.last==='ring'][family];
  if(proc){
    attack+=[7,6,9,0,0][family];
    if(family===3)b.hero=Math.min(b.heroMax,b.hero+5);
    if(family===4)b.sp=Math.min(3,b.sp+1);
  }
  return {attack,incoming,text:paths[k][3]+(proc?' · '+resonance[family]:'')+'。'}
 }
 function bonus(b,a,hit,flank,landed){
  const v=ranks(),g=b.grid;
  if(hit&&v[0]&&dist(g.p,g.origin)>=2)hit+=5;
  if(hit&&v[0]===3&&flank)hit+=12;
  if(v[1]&&a==='weapon'&&g.last==='attack')hit+=9;
  if(v[2]&&a==='guard'&&landed)b.hero=Math.min(b.heroMax,b.hero+7);
  return hit
 }
 function open(back=training){
  if(!state.ring)return training();
  if(typeof document.getElementById!=='function')return back();
  const f=[...(state.forms18||[0,0,0])];
  let v=ranks().slice(),selection=v.findIndex(x=>x>0)*3;if(selection<0)selection=0;
  function draw(){
   const free=budget()-v.reduce((a,b)=>a+b),i=Math.floor(selection/3),j=selection%3,s=paths[i];
   const has=v[i]>j,can=v[i]===j&&free>0;
   mode='dialog';syncMode();overlay.hidden=false;
   const root=document.createElement('section');root.className='trees17';
   root.innerHTML='<div class="treeTitle">魂技树　<b>余 '+free+' / '+budget()+' 点</b><button id="undo17">重新配点</button></div><div class="vine17">'+paths.map((a,k)=>'<div style="--c:'+a[7]+'"><b>'+a[0]+'</b>'+[0,1,2].map(n=>'<button data-node="'+(k*3+n)+'" class="'+(v[k]>n?'lit ':'')+(k*3+n===selection?'now':'')+'"><i>'+['◇','✦','❖'][n]+'</i>'+a[n*2+1]+'</button>').join('')+'</div>').join('')+'</div><aside><img src="'+myths.current().pic+'" alt=""><h3>'+s[1+2*j]+' · '+(j===1?'主动':'被动')+'</h3><p>'+s[2+2*j]+(j===1?'。冷却两轮 · '+resonance[myths.current().family]:'')+'<br>战阵 · '+cross[i][0]+' +'+cross[i][3][j]+'<br>带队 · '+cross[i][1]+(i===2?'减伤，余量反击':'伤害')+' +'+Math.ceil(cross[i][3][j]/2)+'</p><button id="learn17" '+(!can?'disabled':'')+'>'+(has?'已点亮':v[i]<j?'先学'+s[j*2-1]:!free?(budget()===5?'已满 · 可重新配点':'下一偶数环增加点数'):'点亮 · 1 点')+'</button></aside><footer><span>三人战阵与带队赛有联动 · 免费重配</span><button id="go17">保存搭配　›</button></footer>';
   overlay.replaceChildren(root);
   dojo18.configure(root,v,f,selection,(n=selection)=>{selection=n;draw()});
   for(const b of root.querySelectorAll('[data-node]'))b.onclick=()=>{selection=+b.dataset.node;draw()};
   root.querySelector('#undo17').onclick=()=>{v=[0,0,0];draw()};
   root.querySelector('#learn17').onclick=()=>{if(!can)return;v[i]++;gameSound.effect('find');if(j<2)selection++;draw()};
   root.querySelector('#go17').onclick=()=>{state.stance=v;state.forms18=f;writeCheckpoint();back()}
  }
  draw()
 }
 return {trigger,note,open,valid,cast,usable,paths,ranks,bonus,budget}
})();
