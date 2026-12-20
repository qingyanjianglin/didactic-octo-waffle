'use strict';
// Each scene has a physical location. Multiple story threads can be active at once.
const scenes = {};
function scene(id, chapter, place, title, body, options) {
  scenes[id] = { id, chapter, place, title, body, options };
}
const choice = (label, next, effect = {}, foe = null, when = null) =>
  ({label, next, effect, foe, when});
const regionNames = {
  village:'乌桐村', forest:'金叶林', gorge:'鸣风峡', notting:'照川书院',
  cupCity:'赤砂擂台', crossing:'潮生港'
};
const eras = {early:'渡口往事 · 修桥与渡船', same:'主线 · 乌桐村觉醒', late:'港口旧案 · 调查沉船'};
const routes = {shrek:'照川书院', charter:'潮生联队', wild:'巡山人', free:'无门无派'};
const friends = {
  lan:{name:'阿岚',skill:'银铃护身',summary:'替你挡住整回合攻击，反击 7 点。',home:'village'},
  yin:{name:'殷渡',skill:'翻潮',summary:'造成 16 点伤害，回复 1 点魂力。',home:'crossing'},
  qiu:{name:'秋白',skill:'照影',summary:'造成 10 点伤害，回复 14 点生命。',home:'notting'},
  lu:{name:'鹿七',skill:'踏雪',summary:'造成 12 点伤害，下一次命中追加 10 点。',home:'forest'}
};
const regions = {
  village:['村口的木牌上刻着今年参加觉醒的名字。','有人把铜铃挂回了村口，风一过就响。'],
  forest:['金叶下面有新鲜的蹄印，一直通向水边。','林子里立起几块小路牌，刻着避开兽巢的走法。'],
  gorge:['雪峰下的绳桥轻轻晃动，峡底传来三声短铃。','药商驿站又亮了灯，隔岸的船也敢在雾中通行了。'],
  notting:['青瓦墙下晾着旧书，墨迹洇成一条黑色的河。','大门旁多出一张长桌，赶路的人也能来借地图。'],
  cupCity:['台下有个小贩，连怎么输得体面都敢开价。','看台上唱起了你那一场的曲子，结尾已经传了三个版本。'],
  crossing:['港口的钟总比岸上的慢半刻。船工说那是给迟到的人留的。','一排小船沿着灯火排开，最后一班渡船一直等到夜里。']
};
const places = {
  village:['纪师的院子','觉醒台','村口公告','阿岚家'],
  forest:['金叶古树','回声浅滩','倒木坡','兽径'],
  gorge:['药商驿站','断绳渡口','听风哨','叠岩场','白翎峰'],
  notting:['书院正门','藏书楼','洗砚池','外院练场'],
  cupCity:['记分台','候场长廊','中央擂台','旧看台'],
  crossing:['旧驿厅','造船棚','潮汐码头','灯塔']
};
const sameTitles = ['','一封推荐信','借来的名字','空白的队牌','鸣风峡','赤砂之约','四封回信','各走一程','第二次相逢','涨潮之夜','河流的名字'];
const earlyTitles = ['','立桩','雾中第一班船','工钱袋','谁的路','留印'];
const lateTitles = ['','返乡','沉船名册','旧案重开','最后一班船','明年的潮水'];
const titles = {same:sameTitles,early:earlyTitles,late:lateTitles};
const numerals = '零一二三四五六七八九十';
const readText = value => typeof value === 'function' ? value() : value;
function has(key, value = true){return state.flags[key] === value}
function invited(id){return state.friends.includes(id)}
function teamName(){return state.partner ? friends[state.partner].name : '独行'}
function routeName(){return routes[state.flags.route] || '未入门'}
function currentChapter(player){
  return scenes[player.node]?.chapter || (player.era === 'same' ? 10 : 5);
}
function chapterLabel(player = state){
  const chapter=currentChapter(player);
  const sea=player.flags.sea&&['','','月牙船','风帆与暗礁','沉船湾','开船的价钱','谁掌舵'][chapter];
  return '第'+numerals[chapter]+'章 · '+(sea||titles[player.era][chapter])+(player.node?'':' · 已落幕');
}
function homeComing(){
  if(state.flags.origin==='altruist')return '你把推荐信让给阿岚。她从书院寄回一封急信，纸背拓着一枚和你家门环一模一样的印。';
  if(state.flags.origin==='forest')return '巡山的第三天，你在一道干涸的河床捡到一块木牌。上面刻着你的名字和一笔你从没领过的工钱。';
  return '书院给你发工钱的时候，账房突然停了笔。「你上个月已经领过了。在潮生港。」可那天你还在乌桐村。';
}
scene('dawn',1,'village','觉醒日 · 留给谁的信',()=>
  '纪师拿出全村最后一封工读推荐信。阿岚盯着信封，「你想去书院吗？我想去，想了三年。」\n'+
  (state.ring?'你带着第一魂环回来。纪师摆好木人，要你用一次魂环技。':'先选一种武魂。入林后由你决定猎取哪一种魂环。也可以先逛世界，回来再考。'),[]);
scene('letter',1,'village','纸上只有一栏','木人不再动了。阿岚摘下手上的银铃，塞给你一半。「如果分开走，你听见另一半响就知道是我了。」',[
  choice('自己入学，拿走推荐信','ledger',{origin:'academy',school:1}),
  choice('把信让给阿岚，留下半枚铃','ledger',{origin:'altruist',friend:'lan',bond:'lan'}),
  choice('退回名额，跟巡林人学认路','ledger',{origin:'forest',wild:1,clue:1}),
  choice('去潮生港，跟船匠做学徒','shipStart',{origin:'port',sea:true,port:1})
]);
scene('ledger',2,()=>({academy:'notting',altruist:'village',forest:'forest'})[state.flags.origin],
 '已经领过的工钱',()=>homeComing()+'\n有人借山村孩子的名字修了一条根本没有的路。在账本里，路的另一端叫白沙镇。你会从哪里查起？',[
  choice('去港口找领钱的人','dock',{lead:'dock'}),
  choice('回林中找那条消失的路','prints',{lead:'trail'}),
  choice('把账册交书院，请人复核','copy',{lead:'ink'}),
  choice('用防水册拓出暗纹，找秋白作证','council',{evidence:'copy',friend:'qiu',clue:2},null,()=>has('schoolGift','paper'))
]);
scene('dock',2,'crossing','船底的木牌','十八岁的船主殷渡叫你俯下身。船底钉了几十块写着人名的木片。「我爹造这船时，官道已经断了。他挪了修路的钱，救下两岸的生意。你可以去告他。」',[
  choice('保留船票，答应替他查清旧账','council',{friend:'yin',evidence:'ticket',port:1}),
  choice('坚持登船搜查，和他较量','council',{rival:'yin',evidence:'book',clue:1},'rower'),
  choice('取回自己的名牌，拒绝入伙','council',{evidence:'wood',coins:8})
]);
scene('prints',2,'forest','藏在树里的路','道路每隔五步就消失一截。树根间坐着个背竹篓的少年，自称鹿七。他指着被水冲开的泥层。「他们把石头铺在河床底，退潮才有路。」',[
  choice('同他走河床，记下退潮时刻','council',{friend:'lu',evidence:'tide',wild:1}),
  choice('自己爬上古树找界碑','council',{evidence:'map',clue:2},'kite'),
  choice('替村里人毁去路标','council',{evidence:'secret',wild:2})
]);
scene('copy',2,'notting','账页的两面','抄书人秋白把两份账页按在窗上。修路和赈灾，用了同一张纸。「照章办，这些船今晚就得停。给我三天，我能把救过的人找齐。」',[
  choice('给她三天，一起找证人','council',{friend:'qiu',evidence:'witness',days:3,school:1}),
  choice('当场封存重叠的两本账','council',{evidence:'book',school:2}),
  choice('带着拓本去挑战守档人','council',{clue:2,evidence:'copy'},'warden')
]);
scene('council',3,'notting','一块没写名字的队牌',()=>{
  const lines={ticket:'船票背面有十二个指印，都是渡工。',tide:'一张退潮时刻表，足以证明旧路还在。',witness:'秋白带来的证人坐满走廊。',book:'两本账摊在堂前，港口当天就停了两班船。',secret:'你没有泄露林道的秘密。山民给你留了一扇侧门。'};
  return (lines[state.flags.evidence]||'你带来的证物让账房住了嘴。')+'\n院长把调查队的队牌推给你。台下有人喊，拿牌的人得负责找回失踪的药车。';
},[
  choice('自己领队，接受当众质疑','public',{captain:'self',school:1}),
  choice('让船工推举代表，走水路','river',{captain:'wang',port:1}),
  choice('谢绝队牌，独自追踪车辙','snow',{captain:'dance',wild:1})
]);
scene('public',3,'cupCity','不是每个人都能等','老队长将药箱放在台边。「孩子的药只够两天。凭什么信你？」他坚持要试你的本事。',[
  choice('赢下挑战，调动学院车队','pass',{convoy:'school',clue:1},'warden'),
  choice('拿证据换通行证','pass',{convoy:'papers',school:1},null,()=>state.clue>0||has('evidence','book')),
  choice('让出领队位置，走自己的路','pass',{convoy:'alone',captain:'dance'})
]);
scene('river',3,'crossing','最轻的一条船','十条运货船，九条满载。最后一条是船工的家。船主问，能不能让他带上女儿和那只老狗。',[
  choice('卸下自己的行李，挤出位置','pass',{convoy:'home',friend:'yin',port:1}),
  choice('另挣船费，赢下水上竞渡','pass',{convoy:'race',coins:10},'rower')
]);
scene('snow',3,'forest','雪线下的铃声','车辙断在古树下，车铃却在山上响。有人在前头引开兽群。你在树上认出了巡山人的求援结。',[
  choice('把兽群引回空谷','pass',{convoy:'valley',wild:2},'kite'),
  choice('顺着绳结摸到哨站','pass',{convoy:'knot',clue:1})
]);
scene('pass',4,'gorge','鸣风峡 · 雪水涨了','第二道魂环近在眼前。断桥边挂着一件湿透的蓑衣，风里的铃声时有时无。救人和校铃都能助你突破，完成两件事会让护送更稳妥。',[]);
scene('cup',5,'cupCity','药箱上的红签',()=> (state.gorge.condition==='whole'?'药品全部送达，村医留给你一包药。':'药箱受损，孩子的药够了，巡山人还要再等一班船。')+'\n药箱里藏着赤砂擂台的红签。最后一批救济款被换成了比赛奖金，连落款都有你的名字。',[
  choice('个人赛，凭自己打进决赛','final',{style:'strike',soloCup:true},'flank'),
  choice('带上当前伙伴，报名双人赛','final',{style:'bind',duo: true},'pair',()=>!!state.partner),
  choice('放弃比赛，去后台查奖金来源','backstage',{style:'investigate',clue:1})
]);
scene('final',5,'cupCity','决胜局的价码','对方把一袋银铢放在你脚边。「你输了，我们就能赎回三条船。」看台嘈杂，裁判刚刚转过身。',[
  choice('赢下冠军，把奖金交村里','offer',{prize:'champion',school:1,coins:14},'wall'),
  choice('让出冠军，换三条船自由','offer',{prize:'boats',port:2}),
  choice('把钱袋和红签交给裁判','offer',{prize:'witness',clue:1,school:1})
]);
scene('backstage',5,'crossing','没有名字的赢家','落败者的奖金竟然都流进了赎船行。伙计递给你一盏灯，账房和关船的仓门都在同一条走廊。潮水快来了。',[
  choice('拓下总账，把赌局公之于众','offer',{prize:'proof',clue:2,school:1}),
  choice('先放船，留下替船工拦住追兵','offer',{prize:'boats',port:2},'collector')
]);
scene('offer',6,'notting','四封回信',()=> '书院的钟声从雨里传来。有人要你查旧档，有人请你当船队领队。村口还有一串刚交还的巡林钥匙。第四封信是空白的，留给你写自己的去向。\n去向决定以后的委托和战术。同行人随时可以换。'+(typeof bridge22!=='undefined'&&bridge22.live()?'\n即时战 · 书院减伤 5%，船队增伤 6%，巡山体力 +10，行客起始魂力 +12。':''),[
  choice('进照川书院，接受守卷试','examSchool',{route:'shrek'}),
  choice('加入潮生联队，争取队长席','examPort',{route:'charter'}),
  choice('回金叶林，接任巡山人','examWild',{route:'wild'}),
  choice('全都谢绝，做自由行客','examFree',{route:'free'})
]);
const exams=[
  ['School','notting','三页书','守卷人吹灭油灯。三页受潮的账簿，只有一页是真的。秋白在窗外敲了敲窗框，提醒你去看水印。','teamGate','查验水印，参加守卷试','书院录取','school'],
  ['Port','crossing','满舱的压舱石','船队让你接手一艘吃水过深的快船。你要在退潮前抢到下一道航标。','openGate','掌舵参加潮头赛','拿到队长袖标','port'],
  ['Wild','forest','夜行客','上一任巡山人丢下半张图。你要在一整夜里护好林中唯一发亮的幼苗。','owl','守到天亮','收下巡山披风','wild'],
  ['Free','village','一人一张路引','纪师喝完最后一口茶。「你总得有个不用靠别人也能吃饭的本事。」他拿出一张悬赏和一只漏雨的药篓。','collector','独自讨回欠款','拿到自由路引','wild']
];
for(const [name,where,title,body,foe,label,reward,faction] of exams){
  scene('exam'+name,6,where,title,body,[
    choice(label,'new'+name,{[faction]:1,admission:reward},foe),
    choice(name==='Free'?'把药篓修好，靠跑腿自立':'凭积累的人望免试入门','new'+name,{admission:reward},null,()=>name==='Free'||state.rep[faction]>=3),
    choice('再想一想，回去重选','offer',{route:null})
  ]);
}
scene('newSchool',7,'notting','被抹去的第十三人','录取第二天，秋白带你走进封了十年的地下书库。碑上十二个修桥人的名字都涂了金，背面还有一个小小的手印。院长说那是污渍。',[
  choice('和秋白偷拓手印，送去村里','inkChild',{friend:'qiu',witness:'child',clue:1}),
  choice('当众要求重开修桥案','inkCourt',{school:1,witness:'hearing'},'curator')
]);
scene('inkChild',7,'village','一个左手印','烧陶婆婆比了比左手，五根手指只剩四根能动。「那会儿我最小，只有我能钻进桥墩把人拉出来。」她不要名，只要孩子能进书院。',[
  choice('用新生名额开一间村学','reunion',{policy:'class',school:2}),
  choice('请她亲手在碑背刻下名字','reunion',{policy:'name',clue:1})
]);
scene('inkCourt',7,'notting','开庭前一刻','院长把辞呈放在桌上。十年前，他借修桥的名义养活了整座临时学堂。公示账本，学堂可能被收回。',[
  choice('保留学堂，请渡工共同查账','reunion',{policy:'audit',port:1}),
  choice('公开全部记录，放弃院内职务','reunion',{policy:'open',clue:2})
]);
scene('newPort',7,'crossing','第一趟船没有货','你接任队长后的头一趟，舱里只有十七双干鞋。殷渡说对岸学堂涨了水。此时，书院的赛船已经把出发旗举过了头顶。',[
  choice('弃赛送鞋，抢过乱流','wet',{friend:'yin',witness:'boat'},'whirlpool'),
  choice('迎战书院队，用奖金包下渡口','wager',{witness:'race',coins:15},'scholars')
]);
scene('wet',7,'village','十七双鞋，十八个孩子','最后一个孩子把脚往长凳下缩了缩。他是书院领队的弟弟，偷偷跟着过来的。',[
  choice('给他自己的鞋，两岸共用校船','reunion',{policy:'schoolBoat',school:1,port:1}),
  choice('带孩子们缝一双，留下渡工教课','reunion',{policy:'craft',port:2})
]);
scene('wager',7,'cupCity','赛后赔付','书院队长当着众人递来一张契约。独营渡口三年，船队就能还清欠款。契约最下方还有一行蝇头小字，夜船翻倍收钱。',[
  choice('撕掉附约，照旧开夜船','reunion',{policy:'fair',port:2}),
  choice('接下独营权，先还清旧债','reunion',{policy:'trade',coins:35})
]);
scene('newWild',7,'forest','没有脚印的狼','巡山第一夜，三户人家的羊都回来了，脖子上多了同样的红绳。鹿七说林里从来没有狼，是有人要把村民吓走。',[
  choice('守在兽道，跟住放羊人','hunter',{friend:'lu',witness:'flock'},'owl'),
  choice('进山寻访迁走的药农','farmer',{witness:'roots',wild:1})
]);
scene('hunter',7,'gorge','空着的营地','放羊人在悬崖上摊开图纸。新路要穿过兽群的产仔地，他想把人吓退，替幼兽争三十天。',[
  choice('划出禁行林，绕道送药','reunion',{policy:'sanctuary',wild:2}),
  choice('公开迁徙时间，按季节放行','reunion',{policy:'seasons',clue:2})
]);
scene('farmer',7,'forest','山上的灯','山腰有一片新田，夜里还亮着火。药农愿意让出一半土地，条件是他们也能决定何时入林。',[
  choice('立共耕契，交村民保管','reunion',{policy:'garden',wild:2}),
  choice('带他们打通一条高地小路','reunion',{policy:'ridge',clue:2},'kite')
]);
scene('newFree',7,'village','卖自己名字的人','路边有人卖旧名牌，一枚抵三天饭钱。最底下那枚写着你的名字。卖牌的老人说，有人正拿这些名牌向两岸收债。',[
  choice('假扮买家，跟到收债行','broker',{witness:'debt',clue:1}),
  choice('把所有名牌带回去还给村民','returnNames',{witness:'names'},'collector')
]);
scene('broker',7,'crossing','账本上的空行','掌柜拿起笔。「我给你添一行。以后过河只要报名字，谁也不敢收你钱。」',[
  choice('拿下通行权，替人跑商','reunion',{policy:'trade',coins:35}),
  choice('收走账本，公开冒名者','reunion',{policy:'open',clue:2})
]);
scene('returnNames',7,'village','无人来领','最后一枚名牌在你手里躺了三天。第四天，有个不会写字的姑娘提着鱼来换。她说那是她母亲的小名。',[
  choice('代她写封信，办一间无名驿','reunion',{policy:'post',port:2}),
  choice('教她认字，收下第一个学生','reunion',{policy:'class',school:2})
]);
const policyText = {
  class:'村学的学生替你读出了水尺上的旧刻度。',name:'碑背的名字让最后一位修桥人愿意出来作证。',
  audit:'渡工和书院第一次坐上同一张长凳。',open:'公开的底账传遍市集，掌柜们都在等你回来。',
  schoolBoat:'校船日夜往返，书院把第一面信号旗交给船工。',craft:'学生拿自己的手艺换来了第一艘小船。',
  fair:'夜渡平价开放，最晚一班船上坐满了赶来的人。',trade:'你手握渡口的生意，连质问你的人也得先买一张票。',
  sanctuary:'绕行的脚印在林边压出了一条新路。',seasons:'兽群准时越过河谷，人们在古树上刻下归期。',
  garden:'共耕田收了第一批药，足够全村熬过寒冬。',ridge:'高地小路救下了三个被困的采药人。',
  post:'寄错十年的家书到了，署名和碑背的笔迹一模一样。'
};
scene('reunion',8,()=>({shrek:'crossing',charter:'cupCity',wild:'notting',free:'forest'})[state.flags.route],
  '第二次相逢',()=>{
    const other={shrek:'潮生联队向书院下了战帖，赌的是开闸的权力。',charter:'书院挑战你，想让所有归港的船服从岸上的钟声。',wild:'城里请你亲自解释，为何兽群比往年早了半个月下山。',free:'两方都出钱雇你，他们都说对方会在涨潮那晚毁了桥。'};
    return policyText[state.flags.policy]+other[state.flags.route]+'\n'+(state.flags.rival&&state.partner!=='yin'?'当年与你交过手的殷渡站到了对面。':'此刻，只有你同时见过两岸的水位。');
  },[
  choice('按规矩比一场，赢下开闸权','flood',{mandate:'duel',renown:2},()=>({shrek:'sailors',charter:'scholars',wild:'curator',free:'collector'})[state.flags.route]),
  choice('凭线索召集双方对账','flood',{mandate:'accord',school:1,port:1},null,()=>state.clue>=2),
  choice('离开会场，先去量真正的水位','source',{mandate:'scout'})
]);
scene('source',8,'gorge','倒流的水','上游的木屑贴着岸边往回走。有人把旧水道堵死了。你在水下摸到一块刻有十二个名字的闸板。',[
  choice('把旧闸板拖上岸，开一条支流','flood',{sluice:true,wild:1},'whirlpool'),
  choice('抄下名字，把证据留在原处','flood',{clue:2})
]);
scene('flood',9,'gorge','涨潮之夜',()=> {
 const reason={duel:'你赢来的令旗一挥，所有船都在等你下令。',accord:'两岸各自抬来了半枚闸印。',scout:'你摸清了山洪的来向。'};
 return reason[state.flags.mandate]+(state.flags.sluice?'支流分走了第一波洪峰。':'水涨过了桥墩。')+'\n上游是药田，下游是港口。开闸能护住山村，关闸能让满载人的船进港。'+(has('lantern','high')?'山顶的信号灯还亮着。':'')+(has('prize','boats')?'那三条获赎的船来接人了，可以同时救两岸。':state.flags.return22==='sluice'?'家乡送来的指路信号亮了，旧水渠就在眼前。':state.flags.schoolGift==='rope'?'你从书包底翻出童年那卷绳子。它能把引水船系在一起。':state.flags.courier22==='swift'?'驿站的快马把分流的路线带来了。':'');
},[
  choice('立刻开闸，先保住药田','coda',{flood:'field',wild:2},'tide'),
  choice('守住闸口，等最后一班船','coda',{flood:'harbor',port:2},'surge'),
  choice('点两岸的灯，同时引流救船','coda',{flood:'both',renown:3},'tempest',()=>state.flags.sluice||state.flags.lantern==='high'||state.flags.mandate==='accord'||state.flags.inherit==='bridge'||state.flags.evidence==='tide'||state.flags.prize==='boats'||state.flags.return22==='sluice'||state.flags.schoolGift==='rope'||state.flags.courier22==='swift'),
  choice('放下闸印，只带附近的人走山路','coda',{flood:'people',wild:1})
]);
const floodNews = {
  field:'村里的田保住了。卸货的旧栈桥被冲走，船工们在沙滩上凑钱买木头。',
  harbor:'最后一班船驶进了避风港。药田泡了水，山民拿出了越冬的粮。',
  both:'分流渠和夜船同时起了作用。学校门口贴着一张平安名单，足足写了三面墙。',
  people:'你带人踏着山路过夜。两岸都有损失，没人替你决定以后留在哪里。'
};
function sideNews22(){
 const ink={letter:'秋白的回信挂在桥下，署名是老船工的父亲。',copy:'你拓下的那页名字，让当年的孩子找到了救人的船主。',post:'阿岚送来的两封信上，都画着一支相同的小桨。',wait:'夜船多等了一刻钟。四把短桨终于靠在了一起。'};
 const coach={mentor:'新生把第一面队旗送给了举旗的小个子。',show:'来上公开课的孩子，挤满了半条街。'};
 return (ink[state.flags.ink22]||'')+(coach[state.flags.coach22]||'')
}
scene('coda',10,'village','河流的名字',()=>floodNews[state.flags.flood]+(state.flags.return22==='home'?'先走的那一队护住了家乡的孩子。':'')+
 (state.flags.mail22==='bell'?'渡口挂着银铃路的信筒，一封信也没湿。':state.flags.mail22==='name'?'一整排信筒贴满不同的路名。':'')+sideNews22()+'\n'+(state.flags.origin==='port'?'失踪船民的那笔抚恤款终于到了。':'冒用你名字的那笔工钱，终于送到了村里。')+'一张空白的路契也送了来。纪师问：「这次，你想把自己的名字写在哪儿？」',[
  choice('留在山里，守护新生的林场',null,{ending:'山有归人',legacy:'forest',wild:1}),
  choice('接手渡口，开通免费的校船',null,{ending:'潮来有信',legacy:'port',port:1}),
  choice('把查到的旧账写成一本书',null,{ending:'无名者列传',legacy:'book',school:1}),
  choice('不落款，带半枚铃继续远游',null,{ending:'四海行客',legacy:'road'}),
  choice('两岸共立新约，废掉独家路契',null,{ending:'两岸同春',legacy:'pact'},null,()=>has('flood','both')&&state.clue>=2)
]);
scene('shipStart',2,'crossing','只有一只桨的船','码头在招短工。你用一天工钱拍下了一艘搁浅的船，只有一只桨，船底却有两排脚印。船匠说，昨晚还有人在里面过夜。',[
  choice('趁退潮进舱，找那串脚印','shipGuest',{clue:1}),
  choice('缝上旧帆，独自试船','shipWind',{port:1},'rower'),
  choice('押给船行，换一笔启动钱','shipDebt',{debt:true,coins:20}),
  choice('对着旧帆拓下航线图','shipReef',{chart:true,clue:2},null,()=>has('schoolGift','paper'))
]);
scene('shipGuest',2,'crossing','住在船底的人','舱底钻出一个浑身是木屑的女孩。她是旧船主的女儿小青。父亲失踪后，船行说他的船从没出港，连抚恤钱都没给。她想买走你手里的航海簿。',[
  choice('让她带走原本，自己画航图','shipReef',{chart:true,clue:1}),
  choice('把航海簿带去找港口的见证人','shipWitness',{ink:true,port:1})
]);
scene('shipWind',2,'forest','树上的旧帆','逆风把你逼进林中支流。一块绣着月牙的船帆挂在树上，树底还刻着一串日期。那天船行明明说所有船都停航了。',[
  choice('临摹刻痕，去找当值的船工','shipWitness',{ink:true,clue:1}),
  choice('用旧帆补船，顺流找船骸','shipReef',{sail:true,wild:2})
]);
scene('shipDebt',2,'crossing','赎期只有三天','船行把月牙船改名写进了账里。你在上一页看到同样的船号，旁边盖着一枚沉船印。窗外有人正撬走船尾的铭牌。',[
  choice('当场赎回，拿铭牌去问旧船工','shipWitness',{debt:false,coins:-15,ink:true,clue:1}),
  choice('跟上搬运铭牌的人','shipReef',{chart:true,clue:1},'collector')
]);
scene('shipWitness',3,'village','一屋子假哑巴','那天值班的船工都住在村里。没人肯开口，直到桌上那只旧船铃从里面响了一声。铃芯被人换成了一卷密密麻麻的乘客名册。',[
  choice('承诺不公开乘客的名字','shipCave',{passengers:'safe',port:2,clue:1}),
  choice('贴出名册，寻找仍活着的人','shipShore',{passengers:'seen',renown:2})
]);
scene('shipReef',3,'gorge','夜里发白的礁石','暗礁上的白痕全是船底的漆。有人把航标往山下挪了十尺。下游传来船工的歌声，又有一班船快到了。',[
  choice('抢在他们之前，立回航标','shipShore',{beacon:true,port:2},'whirlpool'),
  choice('借岸边旧钟示警，留守礁石','shipCave',{clue:2,days:1}),
  choice('靠自绘航图引船穿过礁群','shipCave',{beacon:true,port:2},null,()=>has('chart'))
]);
scene('shipCave',4,'gorge','沉船里的炊烟','你在水下找到了旧船。船舱里竟飘出一股熟饭味。循着气孔爬上去，礁石背面住着十几户逃债的船民。守在外面的魂兽挡住了唯一的出口。',[
  choice('从石滩上岸，取岩背犀魂环','shipSale',{second:'rhino',shelter:true},'rhino'),
  choice('借上升气流，取风纹隼魂环','shipSale',{second:'falcon',shelter:true},'falcon')
]);
scene('shipShore',4,'gorge','被水推回岸上的人','天亮时，失踪的老船主撑着破木盆上了岸。他说自己带人躲债去了，托你把箱里的旧契交给女儿。两只魂兽在抢箱子里的发光石。',[
  choice('拉回木箱，迎击岩背犀','shipSale',{second:'rhino',deeds:true,clue:1},'rhino'),
  choice('挑开石块，引走风纹隼','shipSale',{second:'falcon',deeds:true,clue:1},'falcon')
]);
scene('shipSale',5,'crossing','拍卖一条不存在的船',()=> (has('deeds')?'小青抱着父亲交回的旧契挤进人群。':'你带回了礁岛上的口信。')+'船行正在拍卖月牙船的航线。底价不是钱，是向他们交出失踪船民的下落。'+(has('debt')?'你自己的船也还押在那里。':''),[
  choice('拿证物揭穿假沉船，赎出三艘船','shipHome',{prize:'boats',vessel:true,port:2,debt:false},null,()=>state.clue>=2||has('beacon')),
  choice('抢下开航权，让船民重返码头','shipHome',{prize:'proof',vessel:true,renown:2,debt:false},'collector'),
  choice('放弃月牙船，隐去船民的名字','shipRoad',{prize:'secret',wild:2,debt:false})
]);
scene('shipHome',6,'crossing','船头该挂谁的旗','小青把缝好的月牙旗交给你。码头的工人等着新船主开口。挂上联队的旗号能得一个泊位，挂自己的旗就得自己找活。',[
  choice('自己掌舵，做自由行客','newFree',{route:'free',admission:'月牙船主',policyStart:'solo'}),
  choice('领港口旗，出任联队队长','newPort',{route:'charter',admission:'领港人',port:1}),
  choice('把船暂时系好，看看陆上来信','offer',{sea:false})
]);
scene('shipRoad',6,'forest','没船也能走的路','船民在林子里给你搭了间小屋。门外两道新脚印，一道通向巡山人的小径，一道朝着乌桐村。',[
  choice('接过巡林图，守住山路','newWild',{route:'wild',admission:'守路人',wild:1}),
  choice('空手回乡，谁的旗也不挂','newFree',{route:'free',admission:'自由路引'}),
  choice('拆开书院寄来的信','offer',{sea:false})
]);
scene('earlyStart',1,'crossing','修桥还是开渡船',()=>state.era==='same'?'通往书院的旧渡停了，潮生港的人请你帮忙。现有的工钱只够修一座小桥，或租船恢复摆渡。你想先办哪件事？':'你的第一份差事是把一箱石料送到河对岸。码头挤着等船的孩子。两袋钱，一袋是工人的饭钱，另一袋只够建桥或开渡。',[
  choice('立桥桩，请山里人来帮工','earlyTree',{build:'bridge',wild:1}),
  choice('买旧船，试开第一班快渡','earlySail',{build:'ferry',port:1})
]);
scene('earlyTree',2,'forest','第一根木料','伐木人都相中了那棵千年金桐。你在空心的树干里摸到一窝刚出生的风狸。',[
  choice('绕到北坡，取风倒木','earlyWage',{roots:'alive',wild:2},'kite'),
  choice('改砌石桥，去书院借钱','earlyWage',{roots:'debt',school:1})
]);
scene('earlySail',2,'gorge','雾中第一班船','第一趟夜渡，船头铃不响了。老船长要等天亮，岸上有人举着一包急药，跪在雪里。',[
  choice('用岸灯引路，接他上船','earlyWage',{roots:'lamp',port:2},'whirlpool'),
  choice('让随船医师先上岸，天亮再渡','earlyWage',{roots:'doctor',clue:1})
]);
scene('earlyWage',3,'notting','少了一半的工钱','账房的门缝里掉出一串铜钱。新来的学徒说，他替老师借了三十个山村孩子的名字支取修路款。',[
  choice('留一本真账，把工钱补齐','earlyTrial',{account:'real',clue:2}),
  choice('允许借名，换一季免费渡船','earlyTrial',{account:'borrowed',port:1}),
  choice('写自己的名字，承担欠款','earlyTrial',{account:'own',school:1})
]);
scene('earlyTrial',4,()=>has('build','bridge')?'gorge':'crossing','开路那天',()=> (has('build','bridge')?'桥墩落成。旧渡主带着船工堵在桥头。':'水驿开张。第一艘商船想独占渡口。')+'「谁修的，谁说了算吗？」',[
  choice('接受比试，把路契收回来','earlySeal',{owner:'public'},()=>has('build','bridge')?'warden':'rower'),
  choice('共同经营，留下两把钥匙','earlySeal',{owner:'shared',clue:1})
]);
scene('earlySeal',5,'village','渡口立新规',()=>state.era==='same'?'渡口重新开了。纪师把印推到你面前，请你定下第一条规矩。此时港里送来消息，退潮露出一艘更早沉下的船。':'几年后，孩子们背着书袋走过新路。纪师把朱砂推到你面前。今晚盖下的印，会留在后来人翻开的第一本旧账上。',[
  choice('立学路印，每班给学生留位',null,{grant:'school',ending:'长桥听书',school:1}),
  choice('立急递印，永远给急药让路',null,{grant:'relief',ending:'风雨夜渡',port:1}),
  choice('留下共管钥匙，轮流掌印',null,{grant:'shared',ending:'两把钥匙',clue:2},null,()=>has('owner','shared'))
]);
scene('lateStart',1,'crossing','调查退潮露出的沉船',()=> {
 if(state.era==='same'){
   const approach=state.flags.inherit==='bridge'?'新桥下退了潮，桥墩旁露出半截旧船。':'新开的渡船靠岸时，船工发现浅滩里搁着半截旧船。';
   return approach+'船上有一份旧工钱单，牵涉旧驿的地契。可以下水找原账，也可以先回村问当年的人。';
 }
 const old=state.flags.inherit==='bridge'?'水底露出石桥的旧桥墩，孩子在上面跳格子。':state.flags.inherit==='ferry'?'退潮后，第一艘水驿船露出半截船头。':'旧驿要拆了，你被请回来给屋里的东西作价。';
 const news={forest:'山林已划作保护地，巡山人把你领到一条近道。',port:'免费校船把你送回旧驿。',book:'你从一册旧书里认出了失踪者的姓名。',road:'旅行者寄回的铃铛被当作开门的凭证。',pact:'两岸至今共用一张契约。',};
 return old+(news[state.flags.past]||'')+'\n箱子底部有一张三十年前的工钱单，领款人里有你母亲。';
},[
  choice('下水打捞当年的名册','lateDive',{investigation:'wreck'}),
  choice('带工钱单回村访亲','lateHome',{investigation:'home'}),
  choice('按共管契约打开封存库','lateHearing',{investigation:'archive',clue:2},null,()=>has('grant','shared')||has('past','pact'))
]);
scene('lateDive',2,'gorge','船底藏书',()=>has('inherit','ferry')?'旧船铃竟然还会响，它指向一间密封的舱室。':'河床有一道细细的裂隙，底下压着一只旧账箱。',[
  choice('抓紧退潮时机，潜入裂隙','lateHearing',{clue:2,proof:'box'},'whirlpool'),
  choice('找渡工用旧铃定方位','lateHearing',{proof:'bell',port:2},null,()=>has('inherit','ferry')||has('grant','relief')),
  choice('把账箱位置告诉打捞行','lateHearing',{proof:'sold',coins:25})
]);
scene('lateHome',2,'village','村里留下的信',()=>state.era==='same'?'老船工把一叠没寄出的信放在桌上。落款的人领过沉船上的工钱，一家还住在村里。':'你拆出一叠从没寄出的家书。「如果你长大问起这笔钱，去看看水涨的时候，谁还在渡口等你。」',[
  choice('问遍村民，收齐签名','lateHearing',{proof:'witness',wild:1}),
  choice('从书中找出匿名的修桥人','lateHearing',{proof:'name',clue:3},null,()=>has('past','book')||has('grant','school'))
]);
scene('lateHearing',3,'notting','当众拆封',()=>{
 const truth={real:'两本账相互印证，工钱当年已经补清。',borrowed:'借用姓名的证据写在旧船票背面。',own:'一位学徒独自担下所有欠款。',};
 return (truth[state.flags.account]||'真账少了最后一页，没人能说清这笔款项。')+'书院要在旧驿上盖练场。只有一位老船工投了反对票。';
},[
  choice('替船工保住渡口','lateNight',{proposal:'ferry',port:2}),
  choice('改成学堂，给渡工留课席','lateNight',{proposal:'school',school:2}),
  choice('先查收地人的账','lateNight',{proposal:'public',clue:1},'curator')
]);
scene('lateNight',4,'crossing','最后一班船',()=> (has('proposal','school')?'拆旧驿的木匠已经到了。':'最后一批船工等你发话。')+(state.era==='same'?'潮水突然涨进大厅，证人指认那艘漂走的旧船里藏着真正的地契。':'潮水突然涨进大厅。一只搁浅几十年的木船竟顺流漂来，挂着你母亲的旧帽子。'),[
  choice('追上空船，带回真正的地契','lateEnd',{deed:true},'surge'),
  choice('先让人离开，找两岸重新签字','lateEnd',{renown:1}),
  choice('沿旧林道引流，保全档案','lateEnd',{deed:true,wild:1},null,()=>has('past','forest')||has('inherit','bridge'))
]);
scene('lateEnd',5,'crossing','明年的潮水',()=>has('deed')?'地契写的是两岸所有人的名字。你有权否决任何独占河道的方案。':'晨光里，驿长把新造好的门牌拿给你看。上面还缺一个名字。',[
  choice('留下学堂，让船工当老师',null,{ending:'潮间学堂',school:1}),
  choice('保住急递，恢复彻夜摆渡',null,{ending:'夜航灯火',port:1}),
  choice('退回地契，旧驿由两岸轮管',null,{ending:'无主的河',clue:1},null,()=>has('deed')||state.clue>=3)
]);
