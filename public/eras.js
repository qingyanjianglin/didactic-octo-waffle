'use strict';
// Side stories keep their own cursors. Travel and rest advance the local calendar.
const threads = {
  lantern:'beacon', cub:'kit', ferry:'passenger', ring:'rigged', herbs:'clinic', seal:'wax',
  reunion:'twoBells', festival:'races', ruin:'arch', tower:'star'
};
const threadTitles={lantern:'山上的灯',cub:'白尾来信',ferry:'没有船票的人',ring:'空座上的钱',herbs:'一碗苦药',seal:'倒印',reunion:'两半银铃',festival:'水上花市',ruin:'桥下旧室',tower:'未落的星'};
function side(id, place, title, body, options){scene(id,0,place,title,body,options)}
side('beacon','gorge','山上的灯','失明的守灯人用手去摸熄了的灯罩。「把它挪下山，港里看得见。挂回峰顶，林子里的人就能找到回来的路。」',[
  choice('去书院借一面聚光镜','mirror',{clue:1}),
  choice('把灯挂在低处给船照路',null,{lantern:'low',port:2,coins:8})
]);
side('mirror','notting','镜背的旧诗','制镜的老人不收钱，只要你把镜背的小字念给他听。那是他女儿十年前离港时写下的归期。',[
  choice('带镜上山，替他守灯','light',{friend:'qiu'}),
  choice('托港口的夜班船寻找她',null,{lantern:'low',port:2,friend:'yin'})
]);
side('light','gorge','第一道光','隼群守着最高的那根灯杆。山谷里的人已经敲起了求援铃。',[
  choice('引开隼群，点亮山顶',null,{lantern:'high',wild:2,clue:1},'kite'),
  choice('以铃声引路，留两盏低灯',null,{lantern:'low',coins:12,port:1})
]);
side('kit','forest','白尾来信','一只白尾小兽咬着你的裤脚往前拖。它的脚上缠着布条，正好盖住一个红色的「卖」字。',[
  choice('解开布条，跟它去找巢穴','den',{friend:'lu'}),
  choice('带去港口问问失主','keeper',{clue:1})
]);
side('den','forest','空心树洞','鹿七正趴在树洞前吹叶笛。笼中的幼兽听见它们母亲的声音，一只接一只醒了。',[
  choice('护送它们回去',null,{fox:'home',wild:2,bond:'lu'},'owl'),
  choice('留在林场，一起照料',null,{fox:'camp',wild:1,herb:true})
]);
side('keeper','crossing','卖字下面','摊主摊开褪色的布条，「禁止售卖」只剩下最后那个字。她找这只小兽找了三天。',[
  choice('交给驯兽师照顾',null,{fox:'trainer',coins:18,friend:'yin'}),
  choice('约她一起去林里放生',null,{fox:'home',wild:2,friend:'lu'})
]);
side('passenger','crossing','没有船票的人','一名抱着空木匣的老人连续错过了三班船。她说，匣子里原本放着送给孙女的生辰礼。',[
  choice('替她垫付 5 银铢','gift',{coins:-5,friend:'yin'}),
  choice('替渡口打一场水试，换票','gift',{port:1},'rower'),
  choice('请她把想说的话写成信',null,{post:true,clue:1})
]);
side('gift','village','空木匣','孙女接过木匣，竟然笑了。她把一只睡着的幼鸟放进匣子。「我就说，外婆会记得留气孔。」',[
  choice('陪她们等到幼鸟学会飞',null,{port:1,wild:1,days:2,bond:'yin'}),
  choice('留一张书院的入门帖',null,{school:2,friend:'qiu'})
]);
side('rigged','cupCity','空座上的钱','三排座位都没人坐，却有人替它们买了票。卖票少年低声说，选手按看客人数领钱。',[
  choice('坐进去，等出钱的人出现','patron',{clue:1}),
  choice('接下空场擂，给观众真打一场',null,{renown:2,coins:16},'flank')
]);
side('patron','notting','总要有人买票','书院老师每月都用自己的月钱买票。被照顾的选手是他最不听话的学生，腿伤刚好。',[
  choice('约他合练，给他一场公平的比赛',null,{school:2,renown:1},'warden'),
  choice('替他找份记分的工作',null,{friend:'qiu',coins:10})
]);
side('clinic','village','一碗苦药','村医正在用最后一份药熬汤。两个驿站同时来取药，一份给发热的孩子，一份给跑了整夜的送信人。',[
  choice('留下随身药草，两碗都熬',null,{consume:true,herbs:'both',wild:2,friend:'lan'},null,()=>state.herb),
  choice('请村医先熬一碗，我去找第二份','bark',{friend:'lan'}),
  choice('付 8 银铢请商行送药',null,{coins:-8,herbs:'both',port:1})
]);
side('bark','forest','割开树皮以前','老药农护在树前。树下那一层不起眼的青苔和树皮有一样的药性，只是采起来慢。',[
  choice('慢慢采青苔，带回给村医',null,{days:1,herbs:'both',wild:2,bond:'lan',herb:true}),
  choice('用一半药钱买晒干的存货',null,{coins:-4,herbs:'both',herb:true})
]);
side('wax','notting','倒印','秋白掌心里躺着两枚印，正反恰好互补。「有人在替死人抄书。愿意跟我去查一查吗？」',[
  choice('接过一枚，到旧驿核对','nightBook',{friend:'qiu'}),
  choice('把印交还给书院，换查档资格',null,{school:1,clue:1})
]);
side('nightBook','crossing','月下抄书人','老船工们轮流给过世的家人写信，写完就盖印，搁在水面顺流放走。秋白低下头，写了很长的一封。',[
  choice('替她把信放走',null,{bond:'qiu',clue:1,port:1}),
  choice('留下一本空白信册',null,{school:1,friend:'yin',coins:6})
]);
side('twoBells','village','两半银铃','阿岚把两半银铃凑在一起，中间刚好夹得下一条纸签。「我们试试，各写一个最想去的地方。」',[
  choice('写下林海，约她去看金叶','leaf',{friend:'lan'}),
  choice('写下赤砂，约她打一场','bellDuel',{friend:'lan'}),
  choice('收好银铃，约定各自远行',null,{lone:true,clue:1})
]);
side('leaf','forest','树顶的风','阿岚花了半天才爬到树顶。她指着远处白茫茫的崖壁，说她想做第一位往返山村的女信使。',[
  choice('帮她画下第一条邮路',null,{bond:'lan',wild:2}),
  choice('把自己的路费借给她',null,{coins:-6,bond:'lan',port:2})
]);
side('bellDuel','cupCity','铃响即停','阿岚没有把银铃系在手腕上。它挂在你们之间的线上。「谁先把铃碰响，谁给对方买糖。」',[
  choice('赴约，一对一切磋',null,{bond:'lan',renown:2},'bellTest'),
  choice('主动碰响银铃，请她吃糖',null,{bond:'lan',coins:-2})
]);
side('races','crossing','水上花市',()=>state.day<=6?'第六天收市前，赛船行还差一个掌舵人。港口都在赌那条最小的船能不能赢。':'花市已经散了，搁浅的小船上还挂着一串没送出去的花。',[
  choice('赶上花市，报名竞渡',null,{festival:'gold',coins:24,renown:1},'rower',()=>state.day<=6),
  choice('把花送到山里','flowers',{festival:'late'},null,()=>state.day>6),
  choice('买下一束，送给摆渡人',null,{coins:-3,friend:'yin',bond:'yin'})
]);
side('flowers','gorge','迟到的花','山口挂着旧船旗。离开赛场几十年的船工捧着花，给你讲起第一场竞渡的暗流。',[
  choice('记下暗流走向',null,{clue:2,port:1}),
  choice('和他再赛一场',null,{renown:2,coins:12},'rower')
]);
side('arch','gorge','桥下旧室',()=>state.flags.inherit==='bridge'?'桥墩上有一对钥匙孔，正对着前代留下的旧印。':'旧桥下露出一扇半扇高的石门，门里有奇怪的回声。',[
  choice('用前代的石桥图打开暗门','relic',{clue:1},null,()=>has('inherit','bridge')),
  choice('迎战守门石偶','relic',{renown:1},'sentinel'),
  choice('留下标记，交给书院研究',null,{school:2,coins:8})
]);
side('relic','gorge','三只木箱','室内并排放着三只木箱，水正在往里灌。你只能带走一只。',[
  choice('带走航图',null,{clue:2,port:1}),
  choice('带走药材',null,{wild:1,herb:true,coins:10}),
  choice('带走学徒名簿',null,{school:2,clue:1})
]);
side('star','cupCity','未落的星','当年轰动一时的选手如今坐在台阶上收拾旧手套。「我打了一百场，最后一场没人愿意接。你呢？」',[
  choice('独自登台，完成告别赛','trophy',{renown:2},'champion'),
  choice('请他去村里教孩子们',null,{school:1,wild:1,coins:5})
]);
side('trophy','village','奖杯装着什么','老人把奖杯倒过来，滚出满满一桌糖果。窗外的孩子都笑了。',[
  choice('给每个新生分一颗',null,{renown:2,school:2}),
  choice('把糖换成路费，送他回家',null,{coins:14,port:1})
]);

const combatants={
  deer:{name:'苔角鹿',hp:42},cat:{name:'灰爪狸',hp:39},trial:{name:'试炼木人',hp:50},
  warden:{name:'守卷人',hp:56},owl:{name:'藏林夜枭',hp:68},kite:{name:'白翎哨隼',hp:53},
  rower:{name:'逆水竞渡',hp:54},collector:{name:'收债行的护院',hp:66},
  flank:{name:'赤砂快手',hp:76},pair:{name:'追风双星',hp:90},wall:{name:'岩盾队长',hp:96},
  teamGate:{name:'守卷试 · 穿堂风',hp:92},openGate:{name:'潮头赛 · 横浪',hp:96},
  curator:{name:'藏书楼主',hp:110},scholars:{name:'照川书院代表队',hp:114},
  sailors:{name:'潮生联队',hp:114},whirlpool:{name:'深水漩涡',hp:84},
  tide:{name:'山洪 · 碎石滩',hp:129},surge:{name:'山洪 · 倒卷浪',hp:134},
  tempest:{name:'双闸 · 狂潮',hp:149},champion:{name:'百胜擂主',hp:107},
  sentinel:{name:'石门守偶',hp:60},bellTest:{name:'银铃比试',hp:61},
  spar:{name:'切磋',hp:78},swift:{name:'渡口风狸',hp:35},captainTest:{name:'巡路教习',hp:57},
  reed:{name:'回音藤',hp:56},serpent:{name:'青斑蛇',hp:52},duel:{name:'守卷人',hp:63},rematch:{name:'合练',hp:52},
  sparTang:{name:'同行者 · 切磋',hp:54}
};
const encounters = {
  village:['擂台试练','sentinel'],forest:['追踪山隼','kite'],notting:['书院切磋','warden'],
  gorge:['平息漩涡','whirlpool'],crossing:['渡口竞速','rower'],cupCity:['挑战擂主','champion']
};
const styles={
  shrek:['墨守', '挡下攻击，反击 10 点'],charter:['乘浪','造成 21 点伤害'],
  wild:['穿林','造成 12 点伤害，恢复 12 点生命'],free:['归风','造成 14 点伤害，恢复 2 魂力']
};
const outcomes = {
  class:'开办村学',name:'刻下姓名',audit:'渡工共审',open:'公示底账',schoolBoat:'开通校船',
  craft:'渡工授课',fair:'平价夜渡',trade:'独营渡口',sanctuary:'禁行护林',seasons:'按季放行',
  garden:'山民共耕',ridge:'修通高地',post:'开无名驿'
};
