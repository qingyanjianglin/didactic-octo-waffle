'use strict';
// Reactions return bonus hit, shield, healing and energy in the same order in both combat systems.
const talents=(()=>{
 const art=[
  ['万雷归墟','引雷','第三次出手，落雷追击 16',c=>c.n%3===0&&[16]],
  ['四海潮生','回潮','招架后出招，回复 10 并加 6 伤害',c=>c.prev==='guard'&&c.hit&&[6,0,10]],
  ['三首同心','蛇蜕','本命技后普攻，回魂 1 并加 8 伤害',c=>c.prev==='art'&&c.a==='basic'&&[8,0,0,1]],
  ['沉霜永夜','封冬','每逢偶数次行动，获得 9 护体',c=>!(c.n%2)&&[0,9]],
  ['金鳞天门','逆水','半血以下首次出手，治疗 20',c=>c.low&&!c.used&&[0,0,20]],
  ['群星倾落','引星','满血出招，额外造成 10 伤害',c=>c.full&&c.hit&&[10]],
  ['烛火连城','燃魂','连续施放本命技，追击 12',c=>c.prev==='art'&&c.a==='art'&&[12]],
  ['冥海无界','吞灵','对半血以下目标出招，吸取 6 生命',c=>c.fin&&c.hit&&[6,0,6]],
  ['山岳倒悬','震岳','普攻接本命，额外 12 伤害',c=>c.prev==='basic'&&c.a==='art'&&[12]],
  ['百鸟归巢','回锋','战斗首次本命技，额外 16 伤害',c=>!c.used&&c.a==='art'&&[16]],
  ['玄冥不动','叠甲','招架额外获得 8 护体，回复 4',c=>c.a==='guard'&&[0,8,4]],
  ['望月无生','残月','对半血以下敌人用本命技，额外 16 伤害',c=>c.fin&&c.a==='art'&&[16]],
  ['腾龙九转','连势','连续普攻，每次额外 7 伤害',c=>c.prev==='basic'&&c.a==='basic'&&[7]],
  ['夜鸦渡河','借风','普攻后招架，回魂 1 并回复 7',c=>c.prev==='basic'&&c.a==='guard'&&[0,0,7,1]],
  ['万象成章','墨印','每次使用魂环技能，附加 5 伤害和 5 护体',c=>c.a==='ring'&&[5,5]],
  ['海天一线','断潮','首次攻击，追击 13 并回复 3 生命',c=>!c.used&&c.hit&&[13,0,3]],
  ['焚野千里','怒吼','半血以下用本命技，获得 8 护体与 8 伤害',c=>c.low&&c.a==='art'&&[8,8]],
  ['群狼奔雷','围猎','偶数次行动普攻，追击 12',c=>c.n%2===0&&c.a==='basic'&&[12]],
  ['九尾幻境','狐影','首次招架，回复 16 生命与 1 魂力',c=>!c.used&&c.a==='guard'&&[0,0,16,1]],
  ['千山无迹','猎步','上次与这次招式不同，攻击加 5',c=>c.n>1&&c.a!==c.prev&&c.hit&&[5]],
  ['玉树长生','生息','每次本命技恢复 7 生命',c=>c.a==='art'&&[0,0,7]],
  ['北冥万重','龟息','低于半血招架，回复 12',c=>c.low&&c.a==='guard'&&[0,0,12]],
  ['白浪擎天','鲸跃','施放魂环后，下一击追击 13',c=>c.prev==='ring'&&c.hit&&[13]],
  ['虎啸孤峰','破胆','敌人未到半血时普攻附加 6 伤害',c=>!c.fin&&c.a==='basic'&&[6]],
  ['丹霞涅槃','重燃','半血以下首次使用本命技，治疗 24',c=>!c.used&&c.low&&c.a==='art'&&[0,0,24]],
  ['天鹏绝影','掠天','首次普攻额外 9 伤害，回魂 1',c=>!c.used&&c.a==='basic'&&[9,0,0,1]],
  ['九日同辉','日炙','奇数次行动用本命技，追击 9',c=>c.n%2===1&&c.a==='art'&&[9]],
  ['云海扶摇','扶摇','第三次行动起，每次攻击获得 6 护体',c=>c.n>=3&&c.hit&&[0,6]],
  ['一梦千年','迷蝶','首次魂环技额外 10 伤害，获得 10 护体',c=>!c.used&&c.a==='ring'&&[10,10]],
  ['万木归根','扎根','招架后使用本命技，回复 13 并回魂 1',c=>c.prev==='guard'&&c.a==='art'&&[0,0,13,1]],
  ['深红荆棘','缠血','半血以下普攻，额外 5 伤害并回复 7',c=>c.low&&c.a==='basic'&&[5,0,7]],
  ['莲华净土','净雪','魂环技额外治疗 8',c=>c.a==='ring'&&[0,0,8]],
  ['双界倒影','照影','交替施放本命与魂环，追击 10',c=>['artring','ringart'].includes(c.a+c.prev)&&[10]],
  ['流光逆转','回溯','第四次行动回复 18 与 2 魂力',c=>c.n===4&&[0,0,18,2]],
  ['长灯引渡','灯火','首次濒危普攻，治疗 18 并追击 6',c=>!c.used&&c.low&&c.a==='basic'&&[6,0,18]],
  ['七弦共鸣','和音','偶数次出招治疗 5，攻击加 4',c=>!(c.n%2)&&c.hit&&[4,0,5]],
  ['烟雨乾坤','听雨','首次出手获得 14 护体',c=>c.n===1&&[0,14]],
  ['黄泉钟鸣','余音','敌方残血时用魂环技，追击 18',c=>c.fin&&c.a==='ring'&&[18]],
  ['八荒擂鼓','战歌','第二次行动出招，追击 12 并回魂 1',c=>c.n===2&&c.hit&&[12,0,0,1]],
  ['七重浮屠','镇灵','第一、四、七次行动，获得 8 护体和 1 魂力',c=>[1,4,7].includes(c.n)&&[0,8,0,1]]
 ];
 const path=()=>years.init().evolve;
 const rank=()=>['未觉醒血脉','血脉初醒','真身','领域'][path().filter(Boolean).length];
 const stages=[['破势 · 触发时追击 4','护心 · 触发时护体 5'],['锋芒 · 本命技 +4','回元 · 魂环技回复 8'],['天威 · 每三次行动追击 14','生界 · 每三次行动恢复 12']];
 const keys=()=>[...(state.ring?[+(state.ring==='cat')]:[]),...(state.gorge?.ring?[+(state.gorge.ring==='falcon')]:[]),...state.path.rings];
 function hub(){
  const m=myths.current();if(!m)return awaken(hub);
  const y=years.init(),r=frontier.data(),s=art[m.reaction],v=path(),n=v.filter(Boolean).length,b=keys(),cost=[1,3,5][n],need=[1,4,7][n],opts=[];
  if(n<3)stages[n].forEach((t,j)=>opts.push([t,()=>{v[n]=j+1;r.essence-=cost;years.record(m.name+' · '+t);hub()},b.length<need||r.essence<cost,need+' 环 · 消耗 '+cost+' 灵髓']));
  opts.push(['九环命谱',album],['追踪魂兽',()=>frontier.hills()],['重修分支 · 3 灵髓',()=>{r.essence-=3;v.fill(0);hub()},!n||r.essence<3],['回到修炼',ascent.hub],['回到山河图',frontier.map]);
  frontier.pane(m.name+' · '+rank(),'「'+s[1]+'」'+s[2]+'。\n'+(n?v.map((k,j)=>k?stages[j][k-1]:'').filter(Boolean).join(' / '):'选定血脉后，单人战与战阵同时生效。')+'\n'+b.length+' 环 · 灵髓 '+r.essence+' · '+(n===3?'领域已开':'领域「'+s[0]+'」'),opts,m.pic,'','crest')
 }
 function album(){
  const m=myths.current(),b=keys(),s=art[m.reaction];
  const seals=b.map((v,i)=>[1,2,3,4,5,6,7,8,9][i]+'环 '+(v?'攻':'守'));
  frontier.pane('领域 · '+s[0],(seals.join('　')||'尚无魂环')+'\n影狸、风隼与越阶环走攻系，其余走守系。觉醒后每枚攻环提高触发伤害 1，守环提高触发护体 1。九环圆满时两者翻倍。',[
   ['查看实际魂技',ascent.record],['返回',hub]
  ],m.pic,'','crest')
 }
 function react(b,m,a,hp,max,foe,total){
  const v=path();if(!v[0]||!m||!a)return [0,0,0,0,''];
  const s=art[m.reaction],c={a,prev:b.artLast||'',n:(b.artCount||0)+1,low:hp*2<=max,full:hp===max,hit:a!=='guard',fin:foe*2<=total,used:b.artUsed};
  b.artLast=a;b.artCount=c.n;
  const result=s[3](c);
  let [hit=0,shield=0,heal=0,mp=0]=result||[],tag='';
  if(result){
   b.artUsed=true;tag=s[1];const seq=keys(),mult=seq.length===9?2:1;
   hit+=(v[0]===1?4:0)+seq.filter(Boolean).length*mult;
   shield+=(v[0]===2?5:0)+seq.filter(n=>!n).length*mult
  }
  if(v[1]===1&&a==='art')hit+=4;
  if(v[1]===2&&a==='ring')heal+=8;
  if(v[2]&&c.n%3===0){tag=s[0];if(v[2]===1)hit+=14;else heal+=12}
  return [hit,shield,heal,mp,tag]
 }
 function solo(b,action,attack,incoming,text,preview=false){
  const a=({attack:'basic',weapon:'art',ultimate:'art',guard:'guard',ring:'ring',second:'ring',high:'ring',echo:'ring',twin:'art',fusion:'art'})[action];
  const [h,s,r,m,t]=react(b,myths.current(),a,b.hero,b.heroMax,b.hp,b.max);
  if(t&&!preview)gameSound.effect('resonate'+(myths.current().family));
  if(r)b.hero=Math.min(b.heroMax,b.hero+r);if(m)b.sp=Math.min(3,b.sp+m);
  return [attack+h,Math.max(0,incoming-s),text+(t?'「'+t+'」'+(h?'追击 '+h:'')+(s?'护体 '+s:'')+(r?'回血 '+r:''):'')]
 }
 return {hub,rank,react,solo,art}
})();
