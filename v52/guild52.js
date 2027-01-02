// Guild membership and credit remain in the existing chapter's path.
// Only equipment, new orders, contracts and the two auction books live here.
const Guild52=(()=>{
 const names=['散修','焚江门','玄岳宗','长生谷','乌桐宗'];
 const orders=[
  [],
  [['守住炭窑','清走一头十年魂兽',1,a=>a.age>=10&&a.age<100],['山隼劫粮','猎一只青翎隼或赤鬃狮',1,a=>a.type===3||a.type===5],['巡护矿道','猎两头百年以上魂兽',2,a=>a.age>=100]],
  [['守护石桥','猎一头十年魂兽',1,a=>a.age>=10&&a.age<100],['护送商队','猎两头魂兽',2,()=>true],['踏平兽径','猎一头百年以上的铁甲犀或山关石猿',1,a=>a.age>=100&&(a.type===2||a.type===6)]],
  [['守护药田','猎一头灰爪狸或苔角鹿',1,a=>a.type<2],['寻药清障','猎两头十年魂兽',2,a=>a.age>=10&&a.age<100],['采集灵髓','猎一头千年以上魂兽',1,a=>a.age>=1000]],
  [['村口警戒','猎一头魂兽',1,()=>true],['巡山','猎两头魂兽',2,()=>true],['看守旧祠','猎一头千年以上魂兽',1,a=>a.age>=1000]]
 ];
 const reward=[[6,3],[12,5],[21,8]];
 const hunters=[
  ['柳絮',24,2,600,8],['宋砚',47,4,5000,28],['林望川',76,7,38000,86],['顾行舟',94,9,149999,260]
 ].map(([name,level,rings,maxAge,fee])=>({name,level,rings,maxAge,fee}));
 const contract=d=>d?.hire?{...hunters[d.hire-1]}:null;
 function use(d){const hired=contract(d);d.hire=0;return hired}
 // Price is the shop ask or opening reserve. Merit awards cannot be resold.
 const gear=[
  null,
  ['青藤刀',6,'威力 +5%',{power:.05}],
  ['木柄长枪',9,'普攻距离 +9%',{reach:.09}],
  ['铁脊剑',12,'威力 +4% · 减伤 +3%',{power:.04,defense:.03}],
  ['流霞双刀',9,'威力 +8% · 魂技冷却 −5%',{power:.08,cooldown:-.05}],
  ['听潮戟',14,'威力 +8% · 普攻距离 +12%',{power:.08,reach:.12}],
  ['鸣雷锤',22,'威力 +17% · 魂技冷却 +4%',{power:.17,cooldown:.04}],
  ['铜雀弩',10,'威力 +6% · 普攻距离 +14%',{power:.06,reach:.14}],
  ['沉霜剑',15,'威力 +10% · 减伤 +5%',{power:.10,defense:.05}],
  ['鹤羽刃',23,'普攻距离 +10% · 魂技冷却 −12%',{reach:.10,cooldown:-.12}],
  ['袖箭',5,'每 4 次命中追射，伤害 +12',4,12],
  ['赤羽镖',0,'每 3 次命中飞镖追击，伤害 +21',3,21],
  ['裂甲梭',0,'每 4 次命中伤害 +14，破甲 2 秒',4,14],
  ['凝露针',0,'每 4 次命中伤害 +9，回复 8 魂力',4,9],
  ['回风刃',0,'每 3 次命中伤害 +12，减速 1.5 秒',3,12],
  ['雁翎针匣',16,'每 5 次命中放出针雨，伤害 +46',5,46],
  ['夜雨连弩',21,'每 4 次命中伤害 +28，回复 5 魂力',4,28]
 ];
 const slot=id=>id<10?'weapon':'dart';
 const owns=(d,id)=>!!(d.stock&(1<<id));
 const validInt=(v,cap)=>Number.isSafeInteger(v)&&v>=0&&v<=cap;
 const fresh=()=>({member:0,hire:0,stock:0,weapon:0,dart:0,day:-1,paid:false,job:-1,marks:[],books:[null,null]});
 function valid(d){
  if(!d||typeof d!=='object'||!validInt(d.member,4)||!validInt(d.hire,hunters.length)||!validInt(d.stock,(1<<gear.length)-1)||(d.stock&1))return false;
  if(!['weapon','dart'].every(k=>d[k]===0||validInt(d[k],gear.length-1)&&slot(d[k])===k&&owns(d,d[k])))return false;
  if(!Number.isInteger(d.day)||!validInt(d.day+1,300)||typeof d.paid!=='boolean'||!Number.isInteger(d.job)||!validInt(d.job+1,3)||!Array.isArray(d.marks)||d.marks.length>2||new Set(d.marks).size!==d.marks.length||!d.marks.every(m=>typeof m==='string'&&m.length&&m.length<=256))return false;
  if(d.job<0?d.marks.length:!d.member||d.marks.length>orders[d.member][d.job][2])return false;
  return Array.isArray(d.books)&&d.books.length===2&&d.books.every((a,i)=>a===null||a&&a.day===d.day&&a.day%(i?2:3)===0&&Array.isArray(a.prices)&&a.prices.length===3&&a.prices.every((v,j)=>{
   if(v===0||v===-1||v===-2)return true;
   const {base,step,limits}=offer(d.day,i,j);
   return validInt(v,Math.max(...limits.map(b=>b.cap)))&&v>=base+step&&(v-base)%step===0
  }))
 }
 function kill(d,a){
  if(!d||d.job<0||!d.member||!a||typeof a.uid!=='string'||!a.uid.length||a.uid.length>256||d.marks.includes(a.uid))return '';
  const [name,,count,matches]=orders[d.member][d.job];
  if(d.marks.length>=count||!matches(a))return '';
  d.marks.push(a.uid);
  return names[d.member]+' · '+name+' '+d.marks.length+'/'+count+(d.marks.length===count?'，可以回宗领赏。':'。')
 }
 function apply(d,c){
  if(!d||c.introDuel||c.lab27)return c;
  if(d.weapon){
   for(const [k,v] of Object.entries(gear[d.weapon][3])){
    const x=c[k]??(k==='defense'?0:1);
    c[k]=k==='power'?x*(1+v):x+v
   }
  }
  if(!d.dart)return c;
  const id=d.dart,[label,,,every,bonus]=gear[id],before=c.proc,each=c.procEveryHit;
  c.procEveryHit=true;
  c.proc=(s,b,raw,type)=>{
   let amount=raw;
   if(before&&(each||(s.age??0)>=(s.nextGuildProc52||0))){
    amount=before.call(s,s,b,raw,type)??raw;s.nextGuildProc52=(s.age??0)+60
   }
   if(!s.stats.playerHits||s.stats.playerHits%every)return amount;
   if(id===12)b.armor=Math.max(b.armor||0,2);
   if(id===13||id===16)s.hero.energy=Math.min(100,s.hero.energy+(id===13?8:5));
   if(id===14)b.slow=Math.max(b.slow||0,1.5);
   if(!s.textTime){s.text=label+' · 追击';s.textTime=.7}
   s.fx?.push({type:'arc',x:s.hero.x,y:s.hero.y,toX:b.x,toY:b.y,life:.19,left:.19});
   s.stats.darts52=(s.stats.darts52||0)+1;
   // Return through the normal hit pipeline, including wild resistance.
   return amount+bonus
  };
  return c
 }
 const bazaar=['月渡拍卖行','宗门内拍'];
 const cycle=[3,2];
 const bidders=[['林掌柜','琴师何婉','东岸商队'],['二师兄','执事余青','外院管事']];
 const pools=[[4,5,6,15],[7,8,9,16]];
 function offer(day,i,j){
  const turn=Math.floor(day/cycle[i]),id=pools[i][(turn+j)%4],base=gear[id][1],step=base<14?1:2;
  // Stable budgets prevent rerolling a bidding war by reopening the window.
  const limits=bidders[i].map((name,k)=>({name,cap:base+step*((turn*11+j*7+i*5+k*3+k*j)%8)}));
  return {id,base,step,limits}
 }
 function open(ctx,tab=''){
  const d=ctx.s.guild,x=ctx.path||ascent.init(),{save,page,money,cash}=ctx;
  const today=()=>Math.floor(ctx.day())%300;
  const firstDay=today();
  const resetJob=()=>{d.job=-1;d.marks=[]};
  const changed=d.member!==x.guild||d.day!==firstDay;
  if(d.member!==x.guild){resetJob();d.member=x.guild}
  if(d.day!==firstDay){d.day=firstDay;d.paid=false;d.books=[null,null]}
  if(changed)save()
  const own=k=>gear[d[k]]?.[0]||'空';
  const back=k=>tab===k?ctx.home:home;
  const join=()=>{
   const p=page('拜师','选一处山门。宗门委托可换取独门暗器。',back('sect'));
   for(const i of [1,2,3])p.add('拜入'+names[i],()=>{
    if(x.guild)return sect();
    x.guild=d.member=i;x.honor=x.rank=0;save();sect('门中弟子递来一枚腰牌。')
   },gear[10+i][0]+' · '+gear[10+i][2])
  };
  function leave(){
   const p=page('辞别'+names[d.member],'离开会交还职位、弟子和领地，剩余贡献与委托一并清零。已得的兵器和暗器留在身上。',sect);
   p.add('我意已决。',()=>{
    if(typeof clans!=='undefined')clans.resign();
    if(x.cleared)x.cleared.patrol=0;
    x.guild=x.rank=x.honor=d.member=0;resetJob();save();join()
   });
   p.add('容我再想想。',sect)
  }
  function sect(note=''){
   if(!d.member)return join();
   const gift=10+d.member,g=gear[gift];
   const p=page(names[d.member]+' · 贡献 '+x.honor,note||'一天可交一次差。没办完的差事，过几日再回来也成。',back('sect'));
   if(d.job>=0){
    const j=d.job,[title,req,need]=orders[d.member][j],[pay,credit]=reward[j];
    if(d.marks.length===need){
     p.add('交差 · '+title,()=>{
      if(d.job!==j||d.paid||d.marks.length!==need)return;
      d.paid=true;resetJob();cash(pay);
      x.honor=Math.min(1e7,x.honor+credit);x.jobs=Math.min(1e7,(x.jobs||0)+1);
      save();sect('领到 '+pay+' 铢，记下 '+credit+' 点贡献。')
     },pay+' 铢 · 贡献 +'+credit,'gold36')
    }else{
     p.add(title+' · '+d.marks.length+'/'+need,ctx.close,req+' · '+pay+' 铢 · 贡献 +'+credit,'gold36');
     p.add('把差事让给同门',()=>{resetJob();save();sect()})
    }
   }else if(!d.paid)orders[d.member].forEach(([title,req],j)=>{
    const [pay,credit]=reward[j];
    p.add('接下 · '+title,()=>{
     if(d.job!==-1||d.paid)return;
     d.job=j;save();sect('执事叮嘱你：“'+req+'，路上当心。”')
    },req+' · '+pay+' 铢 · 贡献 +'+credit)
   });
   else p.add('今日已交差',ctx.close,'明日再来');
   if(!owns(d,gift))p.add('换取'+g[0]+' · 3 贡献',()=>{
    if(owns(d,gift))return;
    if(x.honor<3)return sect('还差 '+(3-x.honor)+' 点贡献。');
    x.honor-=3;give(gift);save();sect('收到'+g[0]+'。'+(d.dart===gift?'已佩好。':'可以去兵器囊更换。'))
   },g[2],'gold36');
   p.add('兵器囊',equip,'暗器 · '+own('dart'));
   p.add('宗门内拍',()=>hall(1),schedule(1));
   if(d.member!==4)p.add('辞别师门',leave)
  }
  function hire(note=''){
   const h=contract(d);
   const p=page('雇人猎魂',note||'只随行协助一战。魂环由你亲自承受，猎师不能替你吸收。',back('hire'));
   if(h){
    p.add('请'+h.name+'同行',ctx.onHired||ctx.close,h.level+' 级 · '+h.rings+' 环 · 可猎 '+h.maxAge+' 年以内','gold36');
    p.add('解约 · 退回 '+h.fee+' 铢',()=>{
     if(!d.hire)return;
     use(d);cash(h.fee);save();hire('猎师退还了酬金。')
    },'仅限尚未参战时');
   }else hunters.forEach((a,i)=>{
    p.add('雇请'+a.name+' · '+a.fee+' 铢',()=>{
     if(d.hire)return;
     if(money()<a.fee)return hire('还差 '+(a.fee-money())+' 铢。');
     cash(-a.fee);d.hire=i+1;save();hire(a.name+'收下酬金。“我助你猎一头，吸环可得量力。”')
    },a.level+' 级 · '+a.rings+' 环 · 可猎 '+a.maxAge+' 年以内')
   })
  }
  function give(id){d.stock|=1<<id;if(!d[slot(id)])d[slot(id)]=id}
  function equip(note=''){
   const p=page('兵器囊',note||'兵器与暗器各可佩一件。连续命中会自动触发暗器。',back('equip'));
   for(const [k,title] of [['weapon','兵器'],['dart','暗器']]){
    if(d[k])p.add(title+' · '+own(k),()=>{d[k]=0;save();equip('已取下，仍收在囊中。')},gear[d[k]][2]+' · 取下','gold36');
    gear.forEach((g,id)=>{if(!g||slot(id)!==k||!owns(d,id)||id===d[k])return;
     p.add('佩上'+g[0],()=>{d[k]=id;save();equip()},g[2])
    })
   }
   p.add('去兵器铺',trade);
   p.add('拜访师门',sect)
  }
  function trade(note=''){
   const p=page('月渡兵器铺',note||'新购兵器会佩在空位上。想换手，可以卖回店里。',back('trade'));
   for(const id of [1,2,3,10]){
    if(owns(d,id))continue;
    const [name,cost,info]=gear[id];
    p.add('买入'+name+' · '+cost+' 铢',()=>{
     if(owns(d,id))return;
     if(money()<cost)return trade('还差 '+(cost-money())+' 铢。');
     cash(-cost);give(id);save();trade('买下'+name+'。'+(d[slot(id)]===id?'已佩好。':'收在兵器囊里了。'))
    },info)
   }
   gear.forEach((g,id)=>{
    if(!g||!g[1]||!owns(d,id))return;
    const price=Math.floor(g[1]*.5);
    p.add('卖出'+g[0]+' · '+price+' 铢',()=>{
     if(!owns(d,id))return;
     if(d[slot(id)]===id)d[slot(id)]=0;
     d.stock&=~(1<<id);cash(price);save();trade('收下 '+price+' 铢。')
    },(d[slot(id)]===id?'已佩戴 · ':'')+g[2])
   });
   p.add('查看兵器囊',equip)
  }
  function schedule(i){
   const wait=(cycle[i]-today()%cycle[i])%cycle[i];
   return '每 '+cycle[i]+' 天一场 · '+(wait?'再过 '+wait+' 天开场':'今日开拍')
  }
  function auction(){
   const p=page('拍卖会','第 '+(today()+1)+' 天 · 当日可随时入场，落槌才付银铢。',back('auction'));
   p.add(bazaar[0],()=>hall(0),schedule(0));
   p.add(d.member?names[d.member]+'内拍':'拜师后可参加内拍',()=>d.member?hall(1):sect(),schedule(1));
   p.add('查看兵器囊',equip)
  }
  function hall(i,note=''){
   if(firstDay!==today())return open(ctx,'auction');
   if(i&&!d.member)return sect();
   if(today()%cycle[i]){
    const p=page(bazaar[i],schedule(i)+'。去村里住一晚，或明天再问问。',auction);
    p.add('看看兵器铺',trade);p.add('先走了。',ctx.close);return
   }
   if(!d.books[i]){d.books[i]={day:today(),prices:[0,0,0]};save()}
   const book=d.books[i];
   const p=page(bazaar[i],note||'点选拍品入场。离开后可接着叫价，过了今天就散场。',auction);
   for(let j=0;j<3;j++){
    const {id,base}=offer(today(),i,j),[name,,info]=gear[id],price=book.prices[j];
    const state=price===-1?'已拍得':price===-2?'已让拍':owns(d,id)?'已有':(price?'现价 '+price:'起拍 '+base)+' 铢';
    p.add(name+' · '+state,()=>price<0||owns(d,id)?hall(i,'这件不用再拍了。'):bid(i,j),info)
   }
   p.add('查看兵器囊',equip)
  }
  function bid(i,j){
   const book=d.books[i],{id,base,step,limits}=offer(today(),i,j);
   if(!book||book.day!==today()||i&&!d.member)return auction();
   const current=book.prices[j],[name,,info]=gear[id],next=current?current+step:base;
   if(current<0||owns(d,id))return hall(i);
   const standing=current?limits.find(a=>a.cap>=current)?.name+'已出 '+current+' 铢。':'起价 '+base+' 铢。';
   const p=page(name+' · 竞价',info+'\n'+standing+'每次至少加 '+step+' 铢。',()=>hall(i));
   function raise(price){
    if(book!==d.books[i]||book.day!==today()||current!==book.prices[j]||owns(d,id)||i&&!d.member)return auction();
    if(price>money())return bid(i,j);
    const rival=limits.find(a=>a.cap>=price+step);
    if(rival){book.prices[j]=price+step;save();return bid(i,j)}
    book.prices[j]=-1;cash(-price);give(id);save();hall(i,'落槌！你以 '+price+' 铢拍下了'+name+'。')
   }
   for(const price of [next,next+2*step]){
    if(money()>=price)p.add('出价 '+price+' 铢',()=>raise(price),price===next?'跟价':'抬高两档',price===next?'gold36':'')
   }
   if(money()<next)p.add('还差 '+(next-money())+' 铢',()=>hall(i),'先看看其他拍品');
   p.add('这件我让了。',()=>{
    if(current!==book.prices[j])return;
    book.prices[j]=-2;save();hall(i,'拍卖师落了槌，下一件开拍。')
   },'放弃本场这件拍品')
  }
  function home(){
   const p=page('师门与市集',names[d.member]+' · 第 '+(today()+1)+' 天',ctx.home);
   p.add(d.member?names[d.member]+' · 委托与暗器':'拜师学艺',sect,d.member?'贡献 '+x.honor:'焚江门 · 玄岳宗 · 长生谷');
   p.add('雇人猎魂',hire,d.hire?contract(d).name+' 随行':'按次付酬');
   p.add('拍卖会',auction,'月渡每 3 天 · 宗门每 2 天');
   p.add('兵器铺',trade,'买入或卖出兵器、暗器');
   p.add('兵器囊',equip,own('weapon')+' · '+own('dart'))
  }
  return ({sect,auction,trade,equip,hire,home}[tab]||home)()
 }
 return {fresh,valid,open,kill,apply,contract,use}
})();
// End Guild52
