// Fixed work posts. A worker's array index is the permanent key in the save.
const Village53=(()=>{
 const people=[
  ['顾炽','焚江门接引',786,425,4,'铁匠铺东','火候差一口，救人的钩就会断。'],
  ['闻照','玄岳宗接引',1148,802,8,'河堤石阶','守桥的人，先得记住桥上有谁。'],
  ['白芷秋','长生谷接引',2680,558,9,'东郊药圃','谷里教人识草，也教人留根。'],
  ['钟衡','修车匠',1040,423,2,'客栈西','车轮一响，我就知道哪根辐松了。','搭手装车轮','一圈辐条都吃上力了。工钱 2 铢。',0,2],
  ['阮滟','渡工',548,705,3,'柳岸西','我认得这条河里每一块暗礁。','替我捎两尾河鲫吧。','舱底那篓还活蹦乱跳的。河鲫 ×2。',2,'i1',2],
  ['丁禾','药农',2360,534,17,'东门小径','认月见草得看叶背，别只看花。','教我辨叶吧。','你挑出两株月见草。',0,'i2',2],
  ['柳笙','茶娘',3100,694,9,'田南茶棚','新茶烫嘴，晾到第三阵风再喝。','来一盏新茶 · 1 铢','唇齿回甘。精气恢复 28。',1,[0,0,0,28]],
  ['丘婆','守仓人',3455,310,0,'北田仓边','谷粒咬着脆，才好收进仓里。','我来翻晒谷子。','簸箕见底了。分得粳米 ×2。',0,'i0',2],
  ['孟砚','水利匠',3934,527,5,'东田渠边','水渠斜一寸，下田就得少收半斗。','一起清一段淤泥吧。','引水入渠，领到工钱 3 铢。',0,3],
  ['祁嫂','田头厨娘',4310,701,3,'田埂南头','野葱下锅，这羹才算活过来。','买碗鱼羹 · 2 铢','热羹用荷叶包好了。鱼羹 ×1。',2,'i6'],
  ['范叔','收皮商',4694,339,6,'东圩北','皮子不能暴晒，挂屋檐下才软。','卖一张兽皮 · 6 铢','银货两讫，收下 6 铢。',-3,6],
  ['秦麦','山道挑夫',845,-415,13,'山道南段','头几步慢点，扁担就不晃了。','我替你扛一程。','两袋山货搬上了坡。工钱 4 铢。',0,4],
  ['商陆','采药师',546,-1054,7,'山桃坡西','脚崴了别逞强，药布还热着。','拿月见草换次包扎。','药香散开，伤势减轻 35。',-2,[35,0,0,0]],
  ['何朔','山林猎户',1400,-756,4,'桃林东岔','这身皮是旧年的，做护腕正好。','收一张兽皮 · 3 铢','卷好兽皮，收进包裹。兽皮 ×1。',3,'i3'],
  ['童安','守泉人',546,-1646,17,'泉下石阶','这一瓢接的是石隙里的活水。','能借瓢水吗？','山泉清冽。饱腹和休息各恢复 20。',0,[0,20,20,0]],
  ['岳青','拓碑人',1174,-2380,5,'古道上段','纸要湿透，墨只沾一点点。','我也想拓一张。','揭纸见字，收好碑拓 ×1。',0,'i7'],
  ['焦铁','烧炭匠',720,-2800,12,'北坡炭窑','趁炉还红着，给你打一把铲？','拿铁砂打一件铁器。','淬火收锋，铁器 ×1。',-4,'i5'],
  ['季石','淘砂人',1111,-3273,13,'北坡矿口','砂沉得快，筛子得贴着水面走。','借我筛两把。','筛底攒下铁砂 ×2。',0,'i4',2]
 ];
 const stories=[
  ['焚江门','赤羽镖靠巧劲，铸器先学担责。','钟衡要拿新钩救翻车的人。替我试钩。','把钩给我，先挂空车。','轻车没事，满载时钩背渗出一道黑线。','黑线藏得深，险些漏看了。','救人的车正等着，钩能送吗？','换下裂钩，我跟你一起重铸。','先送去，轻点用就好。','救人不能靠侥幸。再想想那道黑线。','你守着炉火直到天亮。新钩拖出了整辆车。'],
  ['玄岳宗','玄岳重守势，裂甲梭专破重甲。','阮滟的渡船遇了险，帮她点点人。','船上的人都齐了吗？','十二副碗，只有十一人。岸边还有个背篓。','背篓是撑船学徒的，他不在船上。','河水又涨了。先撤吗？','你护船，我系绳去找学徒。','船上人都在，先撤。','那只空碗是谁的？再数一遍。','你拉住岸下的学徒。闻照替你稳住了绳。'],
  ['长生谷','长生谷用草木救人，也以针制敌。','丁禾在分救急的药苗。去帮他清点。','我帮你把苗分开吧。','三垄苗里只有一株结籽。半筐老叶还能入药。','那株种苗还在。老叶晒干也能用。','谷里催着要药。你准备怎么采？','先送老叶，留下结籽的那株。','连根拔走，凑满一筐。','药用尽了，来年还靠什么救人？','你们连夜烘干了老叶。病家回赠了一袋种子。']
 ];
 const adults={4:22,6:21,8:24,15:23};
 const dates={
  4:['夜渡时我也怕黑，唱起歌就好多了。','哪天你来掌灯，我唱给你听。','你提着灯，她轻轻哼起了船歌。'],
  6:['我攒了三年的茶钱，想开间小茶馆。','窗子要朝东，给你留个看日出的位子。','你们在雾里喝完一壶新茶。'],
  8:['我画过一张水路图，最远通到海边。','有朝一日真想沿着图走一遭。','你们靠着水车，把旧地图又画远了一寸。'],
  15:['我留了块空石，想刻下自己的字。','刻什么呢？想了很久，还是平安二字。','你们在平安二字旁刻下了今天的日子。']
 };
 const fresh=()=>({step:[0,0,0],bond:people.map(()=>0),shift:people.map(()=>-1),partner:-1,date:-1});
 const int=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;
 const valid=d=>{
   const arr=(z,n,min,max)=>Array.isArray(z)&&z.length===n&&z.every(v=>int(v,min,max));
   return !!d&&arr(d.step,3,0,4)&&arr(d.bond,people.length,0,6)&&arr(d.shift,people.length,-1,1499)&&int(d.date,-1,1499)&&
    (d.partner===-1||int(d.partner,0,17)&&!!dates[d.partner]&&d.bond[d.partner]>=3)&&d.step.every((s,i)=>d.bond[i]>=s);
 };
 function step(d,i,from){
  if(d.step[i]!==from||from>=4)return false;
  d.step[i]++;d.bond[i]=Math.min(6,d.bond[i]+1);return true
 }
 function enroll(d,i,x,g){
  if(x.guild||d.step[i]!==4||d.bond[i]<4)return false;
  x.guild=g.member=i+1;x.honor=x.rank=0;g.job=-1;g.marks=[];d.step[i]=0;return true
 }
 const eligible=(d,i,age)=>adults[i]>=18&&!!dates[i]&&age>=18&&d.partner===-1&&d.bond[i]>=3;
 function pair(d,i,age){
  if(!eligible(d,i,age))return false;
  d.partner=i;return true
 }
 function service(d,i,tick,ops){
  const [, , , , , , , ,msg,price,reward,n=1]=people[i];
  if(!msg||d.shift[i]===tick)return '这阵子忙完了，晚些再来吧。';
  if(price>0&&ops.coins<price)return '钱不够，改日再来。';
  if(price<0&&!ops.count(-price))return '还缺一份'+({2:'月见草',3:'兽皮',4:'铁砂'})[-price]+'。';
  if(typeof reward==='string'&&ops.count(+reward[1])+n>99)return '包裹装不下了。';
  d.shift[i]=tick;d.bond[i]=Math.min(6,d.bond[i]+1);
  if(price>0)ops.cash(-price);
  if(price<0)ops.add('i'+(-price),-1);
  if(typeof reward==='number')ops.cash(reward);
  else if(typeof reward==='string')ops.add(reward,n);
  else ops.recover(...reward);
  return msg
 }
 function paint(c,a,cell){
   c.save();
   const n=a.post53;
   c.translate(-22,Math.sin(cell*Math.PI/4)*1.5);
   c.strokeStyle='#503929';c.lineWidth=2;
   if(n<3){
    c.fillStyle=['#b53429','#224d71','#2b7656'][n];c.beginPath();c.moveTo(0,-64);c.lineTo(10,-58);c.lineTo(0,-18);c.lineTo(-6,-24);c.closePath();c.fill();c.stroke();
    c.fillStyle='#ffdf92';c.save();c.translate(3,-51);c.rotate(Math.PI/4);c.fillRect(-4,-4,8,8);c.restore();
   }else{
    c.fillStyle=['#7a442d','#cc8c37','#578774','#784f77','#4d6f99'][n%5];
    c.beginPath();c.ellipse(3,-36,9,8,0,0,Math.PI*2);c.fill();c.stroke();c.fillStyle='#f5d38e';c.fillRect(-4,-39,14,2);c.fillRect(2,-39,3,5);
   }
   c.restore()
 }
 return {people,stories,adults,dates,paint,fresh,valid,step,enroll,service,eligible,pair}
})();
// End Village53
