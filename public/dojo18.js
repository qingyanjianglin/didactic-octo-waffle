'use strict';
// Shared by the field controls, the three sparring boards and their save checks.
const dojo18=(()=>{
 const schools=[
  ['木人回廊','绕到背后命中一次，再击败木人。','背击','trial',5],
  ['听雨台','在红格招架一次，再击败陪练。','招架','warden',6],
  ['落星阵','打出三种不同的伤害招式，再击败擂主。','换招','champion',7]
 ];
 const chars=['甲','乙','丙'];
 const feats=[
  [['惊雷渡','绕后蓄雷，下一击 +13'],['碎霄','重招时威力 34，轻招时 14'],['引电','挡下重招时多回 2 魂力']],
  [['藏锋','绕后储劲，下一击 +17'],['裂隙','击退一格，成功后定身一轮'],['回刃','反击固定 22，重招再加 6']],
  [['逐猎','目标半血时多打 21'],['噬魂','吸取 13 体力'],['伏牙','反击后追击蓄力 +14']],
  [['飞花','绕后回 10 体力'],['春阵','打断后下两轮各减伤 9'],['甘霖','挡下攻击，回 18 体力']],
  [['星移','可从五格外绕后'],['锁界','打断并封住下一轮攻击'],['镜转','反击后重置另两路冷却']]
 ];
 const alt=(k,flags=state.forms18)=>flags?.[k]===1;
 const variant=(k,flags)=>alt(k,flags)?feats[myths.current().family][k]:null;
 const skill=k=>variant(k)?.[0]||branches.paths[k][3];
 const span=k=>k===0?(alt(0)&&myths.current().family===4?5:3):[0,2,12][k];
 function modify(b,k,n,base){
  if(!alt(k))return n;
  const f=myths.current().family,g=b.grid;
  // Variants trade immediate damage for positioning, sustain or stored force.
  if(k===0){
   n-=6;
   if(f<2)g.charge18=f?17:13;
   if(f===2&&b.hp*2<=b.max)n+=21;
   if(f===3)b.hero=Math.min(b.heroMax,b.hero+10)
  }else if(k===1){
   n-=6;
   if(f===0&&base>=18)n+=20;
   if(f===1){
    const x=g.e%7,y=Math.floor(g.e/7),dx=Math.sign(x-g.p%7),dy=Math.sign(y-Math.floor(g.p/7));
    const to=dx?g.e+dx:g.e+dy*7;
    if(to>=0&&to<35&&(!dx||Math.abs(to%7-x)===1)&&!tactics16.rock(g.map,to)){g.e=to;g.frozen=2}
   }
   if(f===2)b.hero=Math.min(b.heroMax,b.hero+13);
   if(f===3)b.armorTurns=Math.max(b.armorTurns||0,3);
   if(f===4)g.frozen=2
  }else{
   n=Math.max(1,n-6);
   if(f===0&&base>=18)b.sp=Math.min(3,b.sp+2);
   if(f===1)n=22+(base>=18?6:0);
   if(f===2)g.charge18=14;
   if(f===3)b.hero=Math.min(b.heroMax,b.hero+18);
   if(f===4)g.ready[0]=g.ready[1]=0
  }
  return n
 }
 const flags=v=>Array.isArray(v)&&v.length===3&&v.every(i=>i===0||i===1);
 const valid=p=>(p.forms18===undefined||flags(p.forms18))&&
  (p.builds18===undefined||Array.isArray(p.builds18)&&p.builds18.length<=3&&p.builds18.every(s=>s===null||s&&flags(s.f)&&branches.valid(s.r)&&s.r.reduce((a,b)=>a+b,0)<=branches.budget(p)))&&
  (p.records18===undefined||Array.isArray(p.records18)&&p.records18.length===3&&p.records18.every(i=>Number.isInteger(i)&&i>=0&&i<=10))&&
  (p.battle?.kind!=='drill'||Number.isInteger(p.battle.track)&&schools[p.battle.track]?.[3]===p.battle.id&&!!p.battle.grid&&p.ring&&Array.isArray(p.battle.arts)&&p.battle.arts.length<=12&&p.battle.arts.every(n=>typeof n==='string'&&n.length<=16)&&typeof p.battle.goal==='boolean');
 function lobby(){
  if(!state.ring)return training();
  const records=state.records18||[0,0,0];
  const opts=schools.map(([name,desc],k)=>[name+(records[k]?' · 最快 '+records[k]+' 回合':'　◇'),()=>startDrill(k),false,desc]);
  opts.push(['调整魂技树',()=>branches.open(lobby)],['返回修炼',training],['回到地图',explore]);
  frontier.pane('试招场 · '+records.filter(Boolean).length+' / 3','每场十回合，不耗药草，不计天数。完成目标才能打掉最后一点体力。',opts,'land-5.webp')
 }
 function startDrill(k){
  if(!state.ring||battle||!schools[k])return;
  fight(schools[k][3],{kind:'drill',track:k,arts:[],goal:false})
 }
 function setup(b){
  b.max=b.hp=[54,76,100][b.track]+Math.min(65,(ascent.size()-1)*9);
  b.grid.deadline=10;b.grid.map=[2,0,1][b.track];b.usedRing=true;b.lead=schools[b.track][1]
 }
 function check(b,action,hit,behind,danger){
  if(b.kind!=='drill'||b.goal)return;
  if(hit&&!b.arts.includes(action))b.arts.push(action);
  b.goal=!![hit&&behind,action==='guard'&&danger,b.arts.length>=3][b.track]
 }
 function done(b,won){
  battle=null;
  if(won){
   const r=state.records18??=[0,0,0];
   if(!r[b.track])addLog('完成'+schools[b.track][0]+'，取得「'+schools[b.track][2]+'」印。');
   r[b.track]=Math.min(r[b.track]||10,b.turn)
  }
  writeCheckpoint();gameSound.effect(won?'win':'guard');
  const summary=won?'用时 '+b.turn+' 回合 · 剩余体力 '+b.hero+'。':!b.goal?'未完成目标。'+schools[b.track][1]:b.hero<=0?'体力耗尽。先看红格，再出招。':'回合耗尽。换招避开同招减伤。';
  dialog(schools[b.track][0]+(won?' · 得印':' · 再试一次'),summary,[
   ['再来一场',()=>startDrill(b.track)],['换搭配重试',()=>branches.open(()=>startDrill(b.track))],['选择试炼',lobby],['回到地图',explore]])
 }
 function configure(root,v,f,selection,draw){
  const title=root.querySelector('.treeTitle'),foot=root.querySelector('footer span');
  const i=Math.floor(selection/3),j=selection%3;
  const btn=(name,fn)=>{const b=document.createElement('button');b.textContent=name;b.onclick=fn;return b};
  const presets=btn('配装',()=>{
   const pane=document.createElement('div');pane.className='presets18';
   const saved=state.builds18||[];
   for(let k=0;k<3;k++){
    const row=document.createElement('div'),text=document.createElement('span'),s=saved[k];
    text.textContent=chars[k]+'　'+(s?s.r.map((n,j)=>n?(n>=2?variant(j,s.f)?.[0]||branches.paths[j][3]:branches.paths[j][1])+' '+n:'').filter(Boolean).join(' · ')||'未加点':'空位');
    const write=btn(s?'替换':'存入',()=>{
     if(s&&write.textContent!=='确认替换'){write.textContent='确认替换';return}
     (state.builds18??=[null,null,null])[k]={r:v.slice(),f:f.slice()};writeCheckpoint();draw()
    });
    const read=btn('套用',()=>{v.splice(0,3,...s.r);f.splice(0,3,...s.f);draw()});read.disabled=!s;
    row.append(text,write,read);pane.append(row)
   }
   pane.append(btn('返回技能树',()=>pane.remove()));root.append(pane)
  });
  title.append(presets);
  foot.textContent='';
  const flip=btn(j===1?(f[i]?'换回 '+branches.paths[i][3]:'变招 · '+feats[myths.current().family][i][0]):'查看本系变招',()=>{
   if(j===1)f[i]=1-f[i];draw(i*3+1)
  });foot.append(flip);
  for(let k=0;k<3;k++)if(f[k])root.querySelector('[data-node="'+(k*3+1)+'"]').lastElementChild.textContent=feats[myths.current().family][k][0];
  if(j===1){
   const varSkill=variant(i,f),text=root.querySelector('aside p');
   const core=varSkill?varSkill[1]+' · '+(i===1?2:1)+' 魂力，'+['绕后','打断','红格反击'][i]+(i===0?' · 威力 13':i===1&&myths.current().family!==0?' · 威力 14':''):branches.paths[i][4];
   root.querySelector('aside h3').textContent=(varSkill?.[0]||branches.paths[i][3])+' · '+(varSkill?'变招':'主动');
   text.textContent=core+'。冷却两轮。'+(varSkill?'':' '+['重招追击','近身追击','残血追击','命中回血','接魂环回魂'][myths.current().family])+'　战阵 '+['换位','连招','招架'][i]+' +'+[8,10,8][i]+'　带队 '+['切入','破阵','截击'][i]+' +'+[4,5,4][i]
  }
 }
 return {skill,span,variant,modify,valid,lobby,startDrill,schools,check,setup,done,configure}
})();
