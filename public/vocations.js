'use strict';
// Each route has two decisions separated by a playable requirement.
// Changes of vocation preserve previous pledges and completed stories.
const vocations=(()=>{
 const {pane,notice,data,map}=frontier;
 const {init,record}=years;
 const paths=[
  ['边军','从军','两军统领',4,'换防前一晚，渡口同时点起两堆烽火。副官说只能守一处。',
   ['护送难民过桥','留下辎重救人，难民中有一位熟悉密道的船工。','船工带你找到一条能避开关卡的小河，北岸百姓正等着你。'],
   ['保住军仓','你点亮仓灯。士兵得以饱餐，弃在河边的孩子却记住了军旗。','三年后，那孩子带着一船人来到仓外，要求你把粮食还给渡口。'],
   ['开仓设义渡','河口从此没有宵禁。两岸每期分你六枚银铢。'],['建巡河营','你把令旗交到熟悉水路的人手里。城战全队体力 +16。']],
  ['分殿','接过名册','巡察长',6,'老执事在天赋一栏替一个没钱入学的孩子添了两笔。复核人是你。',
   ['留下原件','你把两份名册都封进匣中，执事停职。','重审那日，名册上另外七个名字也被查出遭人涂改。'],
   ['替孩子担保','你以自己名义递交担保，孩子获得一年试读。','那孩子考进了外院，却拿着被改过的成绩来请你作证。'],
   ['设公开复试','每个孩子都有第二次机会。校队考核分 +2。'],['成立巡察队','假名额被一一追回，急报战斗额外获得两枚灵髓。']],
  ['书院','代课','学院院长',5,'最后一排坐着个没带书的孩子。他在桌上画阵图，线条全是反的。',
   ['让他上讲台','他从敌方的视角重画了整座擂台。','你最早的学生寄来一幅逆阵图。收件人写着“当年肯听我说话的人”。'],
   ['带他访八院','他看见各院的训练场后，执意留下来照看杂役班。','杂役班连胜七场，正规班质疑他们从未登记学籍。'],
   ['开平民夜校','从此研读课程双倍灵髓。'],['创演阵学科','训练场多了倒着画的阵图，战阵全员速度 +2。']],
  ['宗门','投身师门','一宗之主',6,'主殿被暴雨冲毁。师父说，最后一块完整的石碑得有人扛下山。',
   ['带走门规','故人愿意与你同路，只因你留下了刻着“同门相济”的那一面。','旧师门开价买碑，门下弟子担心失去宗门的根。'],
   ['带走弟子名册','失散的门人陆续找到渡口，几家人愿意一起修新山门。','重建之后，老人要求新门人按家世排座。'],
   ['立同门公约','宗门贡献立即增加 20，日后传功每期补两点贡献。'],['立护山大阵','宗门驻军上限不变，夺城时多一层防御。']],
  ['游侠','走四方','独行客',7,'有位白发老妇每天在桥下等一盏青灯。她说送灯的人三年没来过。',
   ['寻找送灯人','你在山道上捡到一张褪色的路引。','山谷尽头只剩半截蜡烛。你明白他没能走出那场雪。'],
   ['替她点一盏灯','老妇收下灯，将一张刻着山路的竹片交给了你。','多年后，一队迷路的人循着你点过的灯回到渡口。'],
   ['做山路引者','路旁的遗物会额外带来灵髓。'],['独身远行','单人进入战阵时，攻击 +8。']],
  ['商行','开张','商会会首',2,'第一船货到岸时，掌柜抽走了最底下的一本账。里面写满病故船工的名字。',
   ['把欠薪补给家属','船工们没有说谢谢。第二天港口却来了整整二十双帮你搬货的手。','当年领到欠薪的孩子，带着一支新船队回来找你合伙。'],
   ['让掌柜当众交账','钱被追回，同行开始绕开你的码头。','城中盐价涨到旧价的三倍。掌柜说，这是让他们服软的机会。'],
   ['开平价商栈','拍卖行永久降价 5 银铢。'],['合股造大船','自有商铺每期分红翻倍。']],
  ['隐修','离城入山','隐世宗师',3,'洞壁刻了一式失传的魂技，最后一句被人用手掌磨掉了。',
   ['闭眼听山风','山风穿过石缝，每九息就会停一息。','那一息的静默终于出现。你在掌心看见另一道魂环的影子。'],
   ['追寻刻字人','你找到一封写给后来者的信。写信人说，最后一句由你自己决定。','石壁上已有无数不同的掌印。你的答案会留给谁？'],
   ['留诀山中','古殿守门人教会你吐纳，闭关额外增长两级魂力。'],['融诀入魂','战阵起手魂力额外 +2。']],
  ['传承','带徒下山','一代宗师',1,'年纪最小的徒弟收拾好包袱，说想看看山下的人究竟过着什么日子。',
   ['陪他下山','他把第一枚酬金用来买了一罐糖。','弟子带回来一纸聘书。他能留在山里，也能成为对岸第一位教习。'],
   ['让他独自去','一年里你收到十七封信，最后一封只写了两个字，平安。','他从远方捎来一枚手刻的门印，问你山门还缺不缺人。'],
   ['传掌门印','弟子接过令牌。护送平民时，民望额外 +1。'],['准他自立门户','两家守望相助，商队每期送来一枚灵髓。']]
 ];
 const title=()=>{const y=init(),i=y.vocation-1;return i<0?'未定志向':y.endings[i]?paths[i][2]:paths[i][0]+'历练'};
 const done=(i,choice)=>init().endings[i]===choice;
 function requirements(i,final){
  const r=data(),x=state.path,y=init();
  const rank=[r.fame>=2||r.city.some(v=>v===3),r.circle>=2,(state.study||[]).filter(v=>v>3).length>=2,x.guild===4&&r.students.filter(Boolean).length>=2,
   r.beastXP>=2&&y.deeds>=4,r.trade.reduce((a,b)=>a+b,0)>=4&&!r.loan&&state.coins>=60,ascent.size()>=5&&r.loot>=1,y.mentor&&r.students[y.mentor-1]===6];
  const start=[r.stance||x.guild,r.circle>=1,state.homeSchool!==undefined,x.guild,y.deeds>=1,r.trade.some(Boolean),ascent.size()>=1,r.students.some(Boolean)];
  const tasks=['民望达 2 或为宗门攻下一城','解决两桩镇中急报','拆完两所学院的回信','自创宗门并招两名弟子','猎魂山谷胜两次，拾得四件路边遗物','无家债，商铺总等级 4 且有 60 银铢','本命五环，古殿夺玉一次','把亲传弟子培养到长老'];
  const wants=['选择效力一国或加入宗门','完成一桩镇中急报','考入高级学院','拜师或开宗','在山河间找到一件发光遗物','购入一处产业','获得第一魂环','招收一名弟子'];
  const targets=[clans.war,frontier.bulletin,years.school,clans.hall,roam.open,frontier.shops,ascent.hub,clans.hall];
  const required=final?[16,15,18,16,12,14,18,18][i]:[10,9,12,9,6,6,8,12][i];
  return {ok:years.age()>=required&&!!(final?rank:start)[i],text:required+'岁 · '+(final?tasks:wants)[i],go:targets[i]}
 }
 function hub(page=0){
  if(!state.weapon)return awaken(()=>hub(page));
  const y=init(),k=y.vocation-1;
  const routes=paths.map((p,i)=>[(y.vocation===i+1?'◆ ':'')+p[0]+' · '+p[2],()=>route(i),false,y.endings[i]?'已完成 · '+p[6+y.endings[i]][0]:y.tracks[i]?'旧事待续':p[1]]);
  const list=routes.slice(page*4,page*4+4);
  if(k>=0&&Math.floor(k/4)!==page)list.unshift(['当前 · '+title(),()=>route(k)]);
  pane('人生志向 · '+years.life(),'换志向后保留旧约与已获得的本领。八条路都可以不参加大赛。',list.concat([[page?'前四条路':'另外四条路',()=>hub(1-page)],['学年与年岁',years.school],['回到山河图',map]]),k<0?7:paths[k][3])
 }
 function route(i){
  const p=paths[i],r=data(),y=init(),v=y.tracks[i],end=y.endings[i],req=requirements(i,!!v),ops=[];
  if(y.vocation!==i+1)ops.push(['立志 · '+p[0],()=>{y.vocation=i+1;record('立志走上'+p[0]+'之路。');route(i)}]);
  else if(!end){
   if(i===7&&r.students.some(Boolean))ops.push(['选择亲传弟子',pupils]);
   for(let j=0;j<2;j++){
    const pick=p[(v?7:5)+j];
    ops.push([pick[0],()=>{
     if(v){y.endings[i]=j+1;if(i===3&&!j)state.path.honor+=20;
       if(i===7){y.heir=y.mentor;y.heritage=j+1}state.renown+=8;record('成为'+p[2]+' · '+pick[0])}
     else{y.tracks[i]=j+1;
       if(i===0){if(!j)r.fame++;else r.war[(r.stance||1)-1]=Math.min(60,r.war[(r.stance||1)-1]+4)}
       if(i===1){if(!j)state.rep.school+=2;else state.rep.wild+=2}
       if(i===2){if(!j)y.grade=Math.min(4,y.grade+1);else state.rank++}
       if(i===3){if(!j)state.path.honor+=8;else r.essence+=2}
       if(i===4){if(!j)state.clue++;else r.fame++}
       if(i===5){if(!j)r.fame+=2;else state.coins+=12}
       if(i===6){if(!j)r.essence+=3;else state.rank++}
       if(i===7){if(!j)r.students[y.mentor-1]=Math.min(6,r.students[y.mentor-1]+1);else state.path.honor+=8}
       record(p[0]+' · '+pick[0])
     }
     advance(1);notice(pick[1],()=>route(i),p[3])
    },!req.ok||i===7&&!y.mentor,'经历一日'])
   }
   ops.push(['前往历练',req.go],['修习一年',years.term])
  }
  ops.push(['其他志向',()=>hub(Math.floor(i/4))],['回到山河图',map]);
  pane(p[0]+' · '+(end?p[2]:v?'故人归来':'初逢'),end?p[6+end][1]:(v?p[4+v][2]:p[4])+'\n条件　'+req.text,ops,p[3])
 }
 function pupils(){
  const r=data(),y=init();
  pane('托付衣钵','入门弟子可传功，五级后可任命长老。',clans.pupils.map((n,i)=>[n+' · '+(r.students[i]||'未入门'),()=>{y.mentor=i+1;route(7)},!r.students[i]]).concat([['返回',()=>route(7)]]),6)
 }
 return {hub,route,title,done}
})();
