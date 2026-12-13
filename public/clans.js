'use strict';
const clans=(()=>{
 const places=['北山矿道','卧龙渡','望海仓'];
 const owner=['无人','星罗','天斗','本宗'];
 const pupils=['祁秋','唐禾','凌雪','晏归','周羽','明澈'];
 const {data,pane,notice,map,clock}=frontier;
 const elders=()=>data().students.filter(n=>n===6).length;
 function hall(){
  const r=data(),x=ascent.init(),n=r.students.filter(Boolean).length;
  if(!x.guild)return pane('云中阙 · 未拜师','拜师后可参与领地战。自创宗门或升为长老后，可招徒传功，委任自己的长老。',[
   ['拜师或开宗',realm.sect],['前往军议堂',war],['返回山河图',map]
  ],6);
  const opts=[['师门事务',realm.sect],['招徒与传功',roster,x.rank<3,'长老和宗主可管理弟子'],['领地与驻军',war],['回到山河图',map]];
  pane(['','焚江门','玄岳宗','长生谷','乌桐宗'][x.guild]+' · '+(x.guild===4?'宗主':['外门','内门','亲传','长老'][x.rank]),'弟子 '+n+'　长老 '+elders()+'　领地 '+r.city.filter(n=>n===3).length+'\n贡献 '+x.honor+'　灵髓 '+r.essence+'　银铢 '+state.coins,opts,6)
 }
 function roster(){
  const r=data();
  if(!state.path.guild||state.path.rank!==3)return hall();
  const opts=pupils.map((n,i)=>{
   const v=r.students[i];
   return [(v===6?'长老 ':v?'传功 ':'招收 ')+n,()=>{
    if(!v)state.coins-=6;else if(v===5)state.path.honor-=8;else r.essence--;
    r.students[i]++;clock();roster()
   },v===6||(!v?state.coins<6:v===5?state.path.honor<8:!r.essence),v===6?'全队伤害 +1':v===5?'任命长老 · 8 贡献':v?v+' 级 · 1 灵髓':'入门礼 · 6 银铢']
  });
  pane('传功堂 · '+r.essence+' 灵髓','银铢 '+state.coins+'　贡献 '+state.path.honor+'\n任命长老可加强战阵。离开宗门会交还弟子与驻地。',opts.concat([['猎取灵髓',()=>frontier.hills()],['返回',hall]]),5)
 }
 function resign(){
  const r=data();r.students.fill(0);years.init().mentor=0;r.keep.fill(0);r.city=r.city.map(a=>a===3?0:a)
 }
 function war(){
  const r=data(),x=state.path;
  const opts=places.map((p,i)=>[p+'　'+owner[r.city[i]],()=>siege(i),false,'驻军 '+r.keep[i]+' 层']);
  opts.push(['选边或议和',oath],['返回师门',hall],['山河图',map]);
  const caption=['两军对峙','星罗得势 · 货价上涨','天斗得势 · 书院补助','两地休战 · 商队复苏'][r.reign];
  pane('军议堂 · '+caption,'星罗 '+r.war[0]+'　天斗 '+r.war[1]+'　立场 '+(owner[r.stance]||'中立').replace('无人','中立')+'\n每五日争一城。军力到 32 且领先 8 可迫使对方让步。'+(x.guild?'每座城每期收入 4 银铢。':'入宗后可割据自守。'),opts,4)
 }
 function siege(i){
  const r=data(),v=r.city[i],g=state.path.guild;
  const opts=[];
  if(v!==3||r.stance)opts.push(['进军 · 为'+(r.stance?owner[r.stance]:'本宗')+'而战',()=>skirmish.begin('siege',i),(!g&&!r.stance)||v===r.stance&&v>0,'胜利改变归属，失败使敌军坐大']);
  if(v===3)opts.push(['增派驻军 · 6 银铢',()=>{state.coins-=6;r.keep[i]++;siege(i)},state.coins<6||r.keep[i]>=5,'每层抵御一次易主']);
  opts.push(['护送平民 · 对战山贼',()=>skirmish.begin('refuge',i),false,'降低两国军力，积累民望'],['返回',war]);
  pane(places[i]+' · '+owner[v],['矿道里的工人不肯撤。抢在天黑前夺回风井，才能打通活路。','桥面已被封锁，两国守军都说自己在等第一张通行文书。','潮水快淹到最后一排粮车，城外的流民还没领到今天的粥。'][i],opts,4)
 }
 function oath(){
  const r=data();
  const opts=[0,1,2].map(k=>[k?'效力'+owner[k]:'宗门自守',()=>{
   if(r.stance&&r.stance!==k){r.war[r.stance-1]=Math.min(60,r.war[r.stance-1]+3);frontier.log('旧主追查叛离者，征兵 +3。')}
   r.stance=k;war()
  },r.stance===k]);
  opts.push(['召集和谈 · 民望 3',()=>{r.war=[10,10];r.reign=3;r.stance=0;r.fame-=3;state.renown+=6;notice('两国重新开放商道。休战期间商铺每期多得 6 银铢，直到再度开战。',war,4)},r.fame<3||r.reign===3],['返回',war]);
  pane('盟书','转投他国会让旧主征兵。援救三次平民就能促成停战。\n当前民望 '+r.fame,opts,4)
 }
 function result(b,won){
  const r=data(),i=b.k;
  if(!won){const j=r.city[i]===2?1:0;r.war[j]=Math.min(60,r.war[j]+2);return notice('败退，守方获得支援。',war,4)}
  if(b.type==='refuge'){
   r.fame+=vocations.done(7,1)?2:1;r.war=r.war.map(v=>Math.max(0,v-2));return notice('救出一批平民。两军各自后撤，民望 +'+(vocations.done(7,1)?2:1)+'。',war,4)
  }
  r.city[i]=r.stance||3;r.keep[i]=r.stance?0:vocations.done(3,2)?2:1;r.reign=0;
  if(r.stance)r.war[r.stance-1]=Math.min(60,r.war[r.stance-1]+7);
  if(state.path.guild)state.path.honor+=6;
  return notice(places[i]+'改挂'+owner[r.city[i]]+'旗帜。'+(r.stance?'军力 +7。':'已留下首批驻军。'),war,4)
 }
 return {pupils,places,elders,hall,war,resign,result}
})();
