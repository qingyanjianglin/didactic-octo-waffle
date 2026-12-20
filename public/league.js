'use strict';

// The championship shares the player's calendar, resources and automatic save.
// Only the match lineup is temporary. Travel companions are chosen separately.
const championship = (() => {
  const stages = ['云麓预选赛','个人晋级赛','星灯城半决赛','总决赛'];
  const dates = [9, 15, 21, 27];
  const roles = { captain:'校队队长', scout:'随队参谋', witness:'星灯殿巡查员', visitor:'自由观赛' };
  const roster = [
    ['于驰','石鼓','强攻','正面破阵 +3'],
    ['凌霁','雪篱','防御','截击时少受 4 点伤害'],
    ['季葵','寻风雀','敏攻','切入后排 +4'],
    ['孟兰舟','折光镜','控制','截击反击 +4'],
    ['景和','雨盏','治疗','回气多恢复 6 点'],
    ['周照','朱砂笔','辅助','开场魂力 +1'],
    ['卫砚','千层岩','防御','全队体力 +14'],
    ['苏梨','穿云梭','敏攻','遇到蓄力时切入 +8'],
    ['陆汀','引潮灯','辅助','破阵后额外恢复 1 魂力']
  ];
  const liveRoles=['break','guard','ranged','ranged','heal','heal','guard','break','ranged'];
  const liveBenefit=['攻击提高 4%','减伤 5%','射程提高 5%','魂技冷却缩短 5%','起始体力 +9','起始魂力 +12','起始体力 +14','攻击提高 4%','起始魂力 +8'];
  const teamTip=['头阵压制','守护队友','风筝拉扯','远程牵制','急救','回春','铁壁','强攻','掩护'];
  const isLive=l=>l.role==='captain'&&typeof bridge22!=='undefined'&&bridge22.live();
  const places = {
    village: ['长风村', 16, 78,'星灯分殿的马车停在村口。窗里的孩子都在算，觉醒仪式还要等几个人。'],
    school: ['白榆学院', 19, 43,'工读生在食堂门口贴了一张寻人启事，找十年前替人垫过一笔报名费的学长。'],
    woods: ['白檀林', 29, 16,'界碑上系着三截白线，那是迷路的猎魂队留下的记号。'],
    academy: ['白鹭学院', 47, 74,'风车下的训练场空了一半。学员们跟着两支打算报名参赛的队伍去了城里。'],
    capital: ['云麓城', 52, 37,'百院擂台正在核验各学院的名册。看台上已经有人开始排练助威曲。'],
    hall: ['星灯城', 81, 22,'总决赛的金色看台下，星灯殿的巡查使正拦着要去议事殿递状子的领队。'],
    lake: ['荧川古林', 81, 75,'湖雾压到树梢。护林员摘下挂在树枝上的半枚队徽，小心包进手帕。']
  };
  const teams = {
    stone: ['石垒学院','重盾推进',[0,1,0,2]],
    fire: ['赤轮学院','连环爆发',[2,1,2,0]],
    wind: ['逐风学院','快速换位',[1,2,1,0]],
    water: ['凝川学院','冰场控制',[0,2,1,1]],
    marsh: ['白鹭学院','交叉掩护',[1,0,2,1,2]],
    crown: ['星灯殿学院','压迫合击',[2,0,1,2,1]],
    reserve: ['望潮学院','迟发反击',[0,2,0,1]]
  };
  const optionsByPlace = {
    village: {
      title:'觉醒台漏掉的第八人',
      text:'星灯殿执事段平数了七个孩子，刚要合上箱盖，一个小姑娘从磨坊后面跑出来。她叫阿荇，明明领了木牌，名单上却没有她。段平说，名单一改，全村都得重新核验。',
      options:[
        ['陪阿荇等到最后，核对木牌','token','段平在灯下认出两枚同号木牌。阿荇补做了觉醒，他把打错的那枚交给你。',1],
        ['替全村申请复核','hearing','村里人排到了月上树梢。段平答应在星灯城出面作证，查验费由分殿承担。',1],
        ['留 3 银铢路费，让她自己去学院','fare','阿荇拿了路费和一封介绍信。她的回信会送到白榆学院。',0]
      ]
    },
    school:{
      title:'工读生的借书证',
      text:'抄录员俞微把两本花名册一页页叠起来。同一个名字，在一本上领工读金，在另一本上却成了贵族学院的替补。「你敢和我一起查吗？」',
      options:[
        ['查两份名册的拓印','ink','两张纸上的盖印顺序相反。俞微拓了一份给你，自己留了一份。',1],
        ['替工读生把欠款追讨回来','refund','账房退了八枚银铢。工读生们请你把这笔钱留作下次远行的路费。',0],
        ['去操场陪替补队练习','drill','你学会了听队友脚步辨认换位。每场团队赛开局多 8 点体力。',0]
      ]
    },
    woods:{
      title:'林外的通行证',
      text:'一支训练队在林子里过了两夜。领队拿出一张模糊的通行证，说有人保证他们能在这里找到适合自己的魂环。林内只剩一串拖行的绳结。',
      options:[
        ['沿绳结找人，先把队员带出林子','medic','失踪的队医伤了脚，其他人都平安回来了。她教给你一套舒缓呼吸的手势，即时赛多 5 点体力，回合赛回气多恢复 4 点。',0],
        ['去管理处核验通行证','permit','票根上的编号已经作废三年。经手人和替补名册上留的是同一个笔迹。',1],
        ['给训练队画一张安全路线图','trail','护林员回赠一包随身药草，还在荧川古林的路口替你留了标记。',0]
      ]
    },
    academy:{
      title:'一场不记分的训练赛',
      text:'借用场地的望潮学院只剩六名队员。队长林穗的妹妹被人冒名登记，今天不能登场。林穗扔来一件旧队服。「站我们这边，还是去对面试试？」',
      options:[
        ['帮林穗争取补录资格','appeal','学院收下了申诉，望潮队只差第二份证据。预选赛前凑齐两份并在星灯殿递交，可改变对阵。',1],
        ['到对面练习如何打破掩护','read','你在场边记下了掩护节奏。即时赛减伤 3%，回合赛提前看见下一手。',0],
        ['只做裁判，让两队各出六个人','ref','赛后两队一起请你吃了顿饭。凭裁判的介绍信，巡查使愿意单独接待你。',0]
      ]
    },
    capital:{
      title:'云麓百院擂台的空席',
      text:'开场前，票贩把七张连号贵宾票塞进你手里。票背面印着一个学院的队名，可那所学院的参赛资格昨天才被取消。领队正在外面排队买票。',
      options:[
        ['保留一张，交给巡查使查验','ticket','纸边留着分殿的压纹。票是报名截止以前就印好的。',1],
        ['把七张票全还给领队','stands','看台上多了一面为你而挥的旧旗。每次比赛的初始士气提高，体力 +6。',0],
        ['跟票贩换一张阵形笔记','scout','你记下了预选赛、晋级赛的出手次序。前两场即时战减伤 3%，回合战预见下一手。',0]
      ]
    },
    hall:{
      title:'白石阶上的封口费',
      text:'星灯殿司灯洛衡把装着十枚银铢的信封放在窗台。巡查使岑遥却把一个空档案袋递给你。「现在拿信封，或者跟我去见长老。你有自己作决定的权利。」',
      options:[
        ['跟岑遥走，拿到巡查通行牌','badge','岑遥给了你一份被扣下的替补名册。持牌可以请守殿长老调阅原件。',1],
        ['收下钱，答应只给司灯看证据','purse','你拿了十枚银铢。要想公开作证，还得先把钱退回去。',0],
        ['把双方都请到星灯殿门外对质','crowd','围观者记下了洛衡的答复，公告墙前多了许多来交诉状的人。',1]
      ]
    },
    lake:{
      title:'从树冠下传出的哨声',
      text:'夜色里，一名受伤的替补把队徽塞给你。「他们说领到参赛证就能还清学费。可我从没见过领队。」远处响起找人的长哨。',
      options:[
        ['先带她回家，再请她写证词','testimony','她在证词上写下自己的真名。过几天，她会在星灯城等你。',1],
        ['把队徽挂回树上，沿原路寻找失踪的领队','coach','领队藏在湖边的破帐篷里。他把收走参赛证的人的特征画了下来。',1],
        ['留在林间，观察魂兽的协作','breath','一群小兽轮番替同伴挡风。你学会在攻防切换时调整呼吸，即时赛起始魂力 +6，回合赛截击多恢复 1 魂力。',0]
      ]
    }
  };
  const teamIntros = {
    stone:'沉重的脚步逐渐压向场边，留给你们换位的空间只剩三步。',
    fire:'对面几人同时后退半步。场地中央的砂砾泛出一点红光。',
    wind:'对手换位快得像一阵横风。看台上开始有人跟着数拍子。',
    water:'薄冰刚铺到场中央，队员的脚步声忽然全消失了。',
    marsh:'两个身影在中路交错，后排已经换到了侧翼。看台上响起一片惊呼。',
    crown:'议事殿前，金色的旗帜一齐落下。对面七人同时向前一步。',
    reserve:'林穗把那枚重新盖印的队徽别回胸前，朝你郑重地行了个礼。'
  };
  const current = () => state.league;
  const localDay = () => state.day-(current().open??current().start)+1;
  const locationName = id => places[id][0];
  const levelName = l => stages[l.round] || '赛后去向';
  const evidence = l => Object.entries(l.visits).reduce((sum,[place,index])=>sum+optionsByPlace[place].options[index][3],state.flags.debutFiled?1:0);
  const ownTeam = l => l.role==='captain'||l.role==='scout';
  const chooseAt = (place,label) => optionsByPlace[place].options[current().visits[place]]?.[1]===label;
  const qualified = l => ownTeam(l)&&!l.out;
  const dayOfMatch = l => dates[l.round];
  function newSeason(season,history){
    return {
      season,history,school:state.homeSchool??-1,start:state.day,open:state.day+years.gate(2),location:'village',visits:{},role:null,round:0,
      lineup:[0,1,2,3,4,5],duelist:0,out:false,verdict:null,review:null,
      appeal:false,paidBack:false,match:null,results:[],champion:null,ending:null,
      news:['第1日　云麓城开始收取报名册，第9日预选赛开场。']
    };
  }
  function log(text){
    const l=current();
    l.news.push('第'+localDay()+'日　'+text);
    if(l.news.length>160)l.news.splice(1,1);
    addLog('大赛 · '+text);
  }
  function storeLeague(){
    state.inLeague=true;
    writeCheckpoint();
  }
  function leave(){
    state.inLeague=false;
    viewingMap=false;
    explore();
  }
  function attach(){
    if(!state.league)state.league=newSeason(1,[]);
    if(!current().open)current().open=state.day+years.gate(2);
  }
  function nextSeason(){
    const l=current(),start=l.open+60;
    const h=l.history.concat('第'+l.season+'届 · '+l.champion+' · '+(l.ending?finishes[l.ending][0]:'赛季落幕')).slice(-10);
    state.league=newSeason(l.season+1,h);current().open=Math.max(state.day,start);
    years.init().exempt=false;
    years.record('第'+current().season+'届大赛开始报名。')
  }
  function summary(){
    const l=current();
    if(!l)return '';
    if(state.day<l.open)return '初级学院 · '+(l.open-state.day)+' 日后开放考核';
    if(l.round===4)return (ownTeam(l)&&!l.out?'本校夺冠 · ':'冠军 ')+l.champion+' · 下届还需 '+Math.max(0,l.open+60-state.day)+' 日';
    const left=dayOfMatch(l)-localDay();
    return (ownTeam(l)&&l.round?(l.out?'已止步':l.round+' 战全胜')+' · ':'')+levelName(l)+(left?'还有 '+left+' 天':'今日开赛')+' · '+(!l.role?!years.eligible()?'尚未入选':'自动参赛':qualified(l)?'自动参赛':'自动观赛');
  }
  function simulate(l){
    if(!l.role){l.role=years.eligible()?(state.weapon?'captain':'scout'):'visitor';l.school=state.homeSchool??-1}
    if(!qualified(l))return settle('watch',true);
    startMatch(pairing(l),true);
    const m=l.match;
    // The automated team makes imperfect, repeatable decisions. Training and
    // scouting cut mistakes, and a seed locks one opponent's form across reloads.
    const prep=Math.min(7,Math.max(0,ascent.size()-1)+Math.floor(years.init().grade/2)+
      Math.min(2,Math.floor((state.front?.victories||0)/2))+Number(chooseAt('school','drill'))+
      Number(chooseAt('academy','read')||l.round<2&&chooseAt('capital','scout'))+Number(state.flags.coach22==='mentor'));
    let seed=(Math.imul(state.path.cleared.seed||1,98983)^Math.imul(l.season,13381)^Math.imul(l.round+1,311))>>>0;
    const roll=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
    const form=roll()*35-16;
    const risk=Math.max(6,Math.min(87,[58,55,63,65][l.round]+form-prep*6));
    m.foe=m.maxFoe=Math.round(m.maxFoe*(1.32+roll()*.12));
    while(m.hero&&m.foe&&m.turn<60){
      const move=tell(m);
      const mistake=roll()*100<risk;
      const tactic=!m.energy?3:m.energy>=2&&m.burst&&(move===2||m.turn>=2)?4:
        mistake?(move+1)%3:move;
      play(tactic,true)
    }
    settle(m.foe?'lost':'won',true)
  }
  function enter(){
    attach();if(state.day<current().open)return years.school();
    state.inLeague=true;
    viewingMap=false;
    if(current().match)return showMatch();
    synchronize();
    map();
  }
  function windowPane(title,body,buttons,theme='leagueCard',extra=''){
    mode='league';
    document.body.dataset.field=current().location;
    prompt(title,body,buttons,extra,theme);
  }
  function storyResult(title,body,after=map){
    storeLeague();
    encounter.league(title,body,[['继续',after],['查看赛程',calendar]],current().location);
  }
  function synchronize(){
    const l=current();
    if(!l||l.match||state.day<l.open)return;
    if(l.round===4&&state.day>=l.open+60&&!state.inLeague)return nextSeason();
    if(l.ending)return;
    for(const [day,line] of [[4,'白榆的工读生赶到云麓城，发现替补名册里出现了两个名字。'],[8,'抽签在即，巡查使最后一次征集冒名参赛的证据。'],[17,'晋级赛结束，几支队伍乘车西行。星灯城的酒店都住满了。'],[24,'决赛奖品送到了议事殿前，长老要求封存所有异议文书。']]){
      if(localDay()>=day&&!l.news.some(t=>t.endsWith(line)))l.news.push('第'+day+'日　'+line);
    }
    while(l.round<4&&(localDay()>dayOfMatch(l)||(!state.inLeague&&localDay()===dayOfMatch(l))))simulate(l);
  }
  function map(){
    const l=current();
    if(l.match)return showMatch();
    synchronize();
    storeLeague();
    const place=places[l.location];
    const enterLabel=l.round===4?(l.ending?'查看结局':'决定赛后去向'):!l.role?'选择参赛身份':'前往'+levelName(l);
    const right=[
      [enterLabel,progress],
      [(known(l.visits,l.location)?'回访':'探索')+' · '+place[0],()=>visit(l.location)],
      ['赛程与战报',calendar],
      ['战队与阵容',squad],
      ['星灯殿 · '+(l.verdict?'查看裁定':'递交证据 '+evidence(l)+'/2'),court],
      ['存档与备份',leagueSaves],
      ['回乌桐地区',leave]
    ];
    const caption=summary()+(l.results.length?'　'+l.results.at(-1):'　可提前接手');
    const extra='<div class="leagueAtlas" aria-label="大陆地图"></div>';
    windowPane('百院会武 · 山海杯',caption,right,'leagueMap',extra);
    const atlas=$('.leagueAtlas');
    for(const [key,[name,x,y]] of Object.entries(places)){
      const button=document.createElement('button');
      button.className='mapCity'+(key===l.location?' selected':'');
      button.style.left=x+'%';
      button.style.top=y+'%';
      button.textContent=name+(known(l.visits,key)?' ✓':'');
      button.onclick=()=>visit(key);
      atlas.append(button);
    }
  }
  function visit(place){
    const l=current();
    const text=places[place][3];
    const event=optionsByPlace[place];
    if(place!==l.location){
      const arrival=localDay()+1;
      const risk=l.round<4&&arrival>dayOfMatch(l)?'\n出发后本轮将自动结算。':'';
      return windowPane(locationName(place),text+'\n第'+arrival+'日抵达。'+risk,[
        ['动身 · 1 天',()=>{
          l.location=place;
          advance(1);
          storeLeague();
          visit(place);
        }],['留在原地',map]
      ]);
    }
    const actions=[];
    if(place==='hall')actions.push(['去星灯殿议事厅',court]);
    if(place==='capital'&&state.birth?.faction==='hall'&&state.flags.debut&&!state.flags.debutFiled){
      const witness=state.flags.debut==='shelter';
      actions.push([witness?'见到分殿的孩子，听取证词':'查阅分殿补签的原单',()=>{
        state.flags.debutFiled=true;
        log(witness?'分殿孩子的证词 · 证据 +1':'分殿原始记录 · 证据 +1');
        storeLeague();
        storyResult('觉醒名册 · 证据 +1',witness?'他认出了你，愿意亲自说出名册上是谁改了编号。':'你递交补签前的原单，两个报名号被调换过。',()=>visit(place));
      }]);
    }
    if(place==='capital'||place==='academy')actions.push(['大赛报名处',enroll]);
    if(place==='village'&&!state.weapon)actions.unshift(['在分殿觉醒武魂',()=>awaken(()=>visit(place),map)]);
    if(place==='woods'&&state.weapon&&!state.ring)actions.unshift(['挑选第一魂环',forestTrial]);
    if(place==='lake'&&state.ring&&!secondSkill()&&(state.rank>=4||ascent.level()>=20))actions.unshift(['挑战第二魂环',lakeTrial]);
    actions.push(['返回大陆地图',map]);
    if(known(l.visits,place)){
      const outcome=event.options[l.visits[place]];
      let news=outcome[2];
      if(place==='school'&&chooseAt('village','fare'))news+='\n阿荇的信压在登记册下。她已被录取，正在食堂帮工。';
      if(place==='academy'&&l.appeal)news+='\n望潮的第七人已经复赛，她把新队徽留在了训练场。';
      if(place==='capital'&&l.round)news+='\n公告墙上贴着最近的战报。'+l.results.at(-1);
      if(place==='hall'&&l.verdict)news+='\n'+rulingText[l.verdict];
      return windowPane(locationName(place)+' · 回访',news,actions);
    }
    if(place==='hall'&&(l.verdict||l.ending))return court();
    const choices=event.options.map(([label,key,result,proof],index)=>[label,()=>{
      if(known(l.visits,place))return map();
      l.visits[place]=index;
      if(key==='purse')state.coins+=10;
      if(key==='refund')state.coins+=8;
      if(key==='trail')state.herb=true;
      if(key==='fare')state.coins-=3;
      if(l.season===1)state.rank++;
      log(locationName(place)+' · '+label);
      const extra=(proof?'　证据 +1':'')+(l.season===1?'　修炼点 +1':'');
      const body=key==='appeal'&&(l.round>0||l.verdict)?'本轮抽签已经锁定，林穗决定留下证词，争取下一届报名。':result;
      storyResult(event.title,body+'\n'+extra.trim(),()=>visit(place));
    },key==='fare'&&state.coins<3]);
    encounter.league(locationName(place)+' · '+event.title,event.text,choices.concat(actions),place);
  }
  function forestTrial(){
    if(characterOrigins.pending())return ascent.waitGate(map);
    windowPane('白檀林 · 第一魂环','在学院领队的照看下，你可以尝试两种不同的魂技。',[
      ['苔角鹿 · 回春印',()=>fight('deer',{kind:'leagueHunt'})],
      ['灰爪狸 · 影步',()=>fight('cat',{kind:'leagueHunt'})],['回地图',map]
    ]);
  }
  function lakeTrial(){
    initGorge();
    const choices=['rhino','falcon'].map(id=>[gorgeFoes[id].name+' · '+ascent.second(id).name,()=>fight(id,{kind:'leagueHunt'})]);
    windowPane('荧川古林 · 第二魂环','湖岸边留下两道痕迹。吸收魂环后，乌桐地区也能使用新魂技。',choices.concat([['返回',map]]));
  }
  function leagueSaves(){
    windowPane('大赛存档','第'+current().season+'届 · '+levelName(current())+'\n'+(storageAvailable?'当前进度已自动保存。':'当前环境无法写入本机存档，请复制文本备份。')+'\n'+cacheMessage,[
      ['分支留档',branchMenu],['导出 / 导入',()=>archiveMenu(leagueSaves)],['回到大赛',map],['主菜单',title]
    ]);
  }

  const rulingText={
    public:'岑遥把证词钉上公示墙。洛衡停职，长老要求各学院重新核对替补身份。',
    private:'长老程砚退还报名费，封存了涉事人名册。领队保住了教职，风声却传遍了看台。',
    sealed:'洛衡拿走了唯一的原件。登记维持原判，岑遥被调去了边城。'
  };
  function court(){
    const l=current();
    if(l.location!=='hall')return visit('hall');
    if(l.ending&&!l.verdict)return windowPane('本届已闭幕','申诉期已结束，新的案件由下一届受理。',[['返回地图',map]]);
    if(l.verdict)return windowPane('星灯殿 · 裁定书',rulingText[l.verdict]+'\n'+(l.appeal?'望潮获准参加预选。':'已抽出的签位保留。'),[['返回大陆地图',map]]);
    const cash=chooseAt('hall','purse')&&!l.paidBack;
    const ready=evidence(l)>=2;
    const desk=chooseAt('hall','badge')||chooseAt('academy','ref')||l.role==='witness';
    const options=[];
    const decide=verdict=>{
      if(l.verdict)return map();
      l.verdict=verdict;
      l.appeal=verdict!=='sealed'&&chooseAt('academy','appeal')&&l.round===0;
      if(verdict==='public'){state.clue+=2;state.rep.school+=2}
      if(verdict==='private'){state.coins+=12;state.rep.port++}
      if(verdict==='sealed'){state.coins+=18}
      const consequence=l.appeal?'林穗领回了第七张参赛证，望潮学院列入预选名单。':
        l.round===0?'抽签照常进行。':'已经结束的场次保留结果。';
      log(rulingText[verdict]+consequence);
      storyResult('星灯殿 · 裁定书',rulingText[verdict]+'\n'+consequence);
    };
    if(cash)options.push(['退回 10 银铢，解除承诺',()=>{
      state.coins-=10;
      l.paidBack=true;
      storeLeague();
      court();
    },state.coins<10]);
    if(!l.review)options.push(['请程砚调原件 · 需通行牌或介绍信',()=>{
      l.review=true;
      log('程砚从卷宗中抽出原始名单。裁定时可由原件替代一份证词。');
      storeLeague();court();
    },!desk]);
    const valid=ready||(l.review&&evidence(l)>=1);
    options.push(['交岑遥公开查办 · 书院声望 +2',()=>decide('public'),cash||!valid],
      ['请长老私下和解 · 12 银铢',()=>decide('private'),!valid],
      ['把材料交给洛衡 · 18 银铢',()=>decide('sealed')],
      ['暂缓裁定',map]);
    windowPane('星灯殿 · 三封回执','司灯洛衡要保全学院的声誉，巡查使岑遥坚持公开姓名，长老程砚想先退钱。你只能选一次。\n有效证据 '+(evidence(l)+(l.review?1:0))+' / 2　'+(cash?'收过封口费，公开前须退还。':'在长风村、白榆学院等地可以查案。')+'\n想帮望潮补录，请先去白鹭学院申诉，在首场前递交。',options);
  }
  function enroll(){
    const l=current();
    if(l.round>0||l.match)return calendar();
    const select=role=>{
      l.role=role;l.school=state.homeSchool??-1;
      log('报名身份 · '+(ownTeam(l)?team(l)+' · ':'')+roles[role]);
      storeLeague();
      if(role==='captain'||role==='scout')squad();
      else map();
    };
    windowPane('大赛报名处',ascent.schools()+'正在招人。队长能指挥七人出战，参谋可以从场边调度。你也可以查案或看台观赛。\n第9日开赛前可改报名身份。旅行同伴由你单独决定。',[
      ['带队参赛 · 自选六名队员',()=>select('captain'),!years.eligible()],
      ['担任参谋 · 由代理队长上场',()=>select('scout'),!years.eligible()],...(!years.eligible()?[[years.reason()+' · 去学院',()=>{state.inLeague=false;years.school()}]]:[]),
      ['加入星灯殿巡查队',()=>select('witness')],
      ['只观赛，继续独行',()=>select('visitor')],['返回地图',map]
    ]);
  }
  function squad(){
    const l=current();
    if(!ownTeam(l))return windowPane('场外席位',l.role?roles[l.role]:'你还没报名。',[
      [l.round===0?'前往报名':'查看赛况',l.round===0?enroll:calendar],['返回地图',map]]);
    const names=l.lineup.map(i=>roster[i][0]);
    const options=[];
    if(qualified(l)&&l.round<4){
      if(isLive(l))options.push(['调整并肩出战的两人',partners]);
      options.push(['替换一名首发',swap],['选择晋级赛先锋',vanguard]);
    }
    if(l.round===0)options.push(['更改报名身份',enroll]);
    options.push(['查看赛程',calendar],['回到地图',map]);
    if(isLive(l)){
      const text='前两位与你同场，其他人从场边支援。晋级赛单独操控先锋。\n先锋 · '+roster[l.duelist][0]+'\n'+l.lineup.map((i,n)=>(n<2?'上场':'支援')+' · '+roster[i][0]+'  '+teamTip[i]+'  '+liveBenefit[i]).join('\n');
      return windowPane(team(l)+' · 七人阵容',text,options);
    }
    windowPane(team(l)+' · 七人阵容',(perks[l.school]?perks[l.school]+'\n':'')+(state.path?.allies.some(a=>a===1||a===2)?'每名知己使我方体力 +3，每名宿敌使对手体力 +3。\n':'')+(l.role==='captain'?'你':'代理队长林鸿')+'　'+names.join('、')+'\n先锋 · '+roster[l.duelist][0]+'\n'+l.lineup.map(i=>{
      const [name,spirit,,effect]=roster[i];
      return name+' · '+spirit+'　'+effect;
    }).join('\n'),options);
  }
  function partners(first=null){
    const l=current();
    if(!qualified(l)||l.match||l.round>=4)return map();
    const choices=l.lineup.filter(i=>i!==first).map(i=>[roster[i][0]+' · '+teamTip[i],()=>{
      if(first===null)return partners(i);
      l.lineup=[first,i,...l.lineup.filter(k=>k!==first&&k!==i)];
      storeLeague();squad()
    }]);
    windowPane(first===null?'选择第一位搭档':'选择第二位搭档',
      first===null?'前两位与你同场，其余四人提供场外支援。':'第一位 · '+roster[first][0]+'（'+teamTip[first]+'）',
      [...choices,['取消，保留原阵容',squad]]);
  }
  function swap(){
    const l=current();
    const options=l.lineup.map((id,index)=>[roster[id][0]+' · '+roster[id][2],()=>{
      const subs=[];
      roster.forEach(([name,,type,effect],incoming)=>{
        if(!l.lineup.includes(incoming))subs.push([name+' · '+type+' · '+(isLive(l)?liveBenefit[incoming]:effect),()=>{
          l.lineup[index]=incoming;
          if(l.duelist===id)l.duelist=incoming;
          storeLeague();squad();
        }]);
      });
      windowPane('谁来顶替'+roster[id][0]+'？',isLive(l)?liveBenefit[id]:roster[id][3],subs.concat([['取消',squad]]));
    }]);
    windowPane('选择换下的队员','赛前可自由更换，比赛进行中名单锁定。',options.concat([['返回',squad]]));
  }
  function vanguard(){
    const l=current();
    const list=l.lineup.map(i=>[roster[i][0]+' · '+(isLive(l)?teamTip[i]+' · '+liveBenefit[i]:roster[i][3]),()=>{
      l.duelist=i;storeLeague();squad();
    }]);
    windowPane('个人晋级赛 · 先锋','先锋的特长在个人赛生效，其余六人留在场边。',list.concat([['返回',squad]]));
  }
  function pairing(l){
    if(l.round===0)return l.appeal?'reserve':l.verdict==='sealed'?'fire':'stone';
    // Legacy saves can contain a rematch already in progress.
    if(l.round===1&&l.match?.id==='fire'&&(l.closeWin||l.upset))return 'fire';
    if(l.round===1)return (l.closeWin||l.upset)&&(l.appeal||l.verdict!=='sealed')?'fire':l.appeal?'water':'wind';
    if(l.round===2)return l.verdict==='public'?'crown':'marsh';
    return l.finalRival;
  }
  function calendar(){
    const l=current();
    const report=dates.map((day,i)=>'第'+day+'日　'+stages[i]+' · '+(l.results[i]||(i===l.round?opp(pairing(l),l):'等待抽签')));
    const actions=[[l.round===4?'赛后去向':l.role?'前往本轮':'选身份',progress]];
    if(l.round===0&&l.role)actions.push(['更改报名身份',enroll]);
    if(l.round<4)actions.push(['休整一天',()=>{
      if(localDay()===dayOfMatch(l))return windowPane('今天开赛','休整将按当前阵容自动结算本轮。',[
        ['确认休整',()=>{advance(1);storeLeague();calendar()}],['回赛程',calendar]]);
      advance(1);storeLeague();calendar();
    }]);
    actions.push(['大陆消息',news],['返回地图',map]);
    windowPane('第'+l.season+'届 · 第'+localDay()+'日',(roles[l.role]||'报名开放')+'\n'+report.join('\n')+'\n自动赛按阵容推演。实战课、猎环、赛前调查和战阵胜场可减少失误。也可提前到场亲自指挥，或选择只观赛。',actions);
  }
  function news(){
    const l=current();
    const top=l.results.length?'第'+l.season+'届　'+(l.round===4?'冠军 · '+l.champion:levelName(l)+'在即')+'\n'+l.results.map((r,i)=>stages[i]+'　'+r).reverse().join('\n')+'\n\n':'';
    windowPane('赛场来信',top+l.news.filter(line=>!l.results.some(r=>line.endsWith(r))).reverse().join('\n\n')+(l.history.length?'\n\n往届\n'+l.history.join('\n'):''),[['赛程',calendar],['回地图',map]]);
  }
  function progress(){
    const l=current();
    if(l.match)return showMatch();
    if(l.round===4)return epilogue();
    if(!l.role)return enroll();
    const id=pairing(l);
    const venue=l.round<2?'capital':'hall';
    const jump=dayOfMatch(l)-localDay();
    const label=qualified(l)?isLive(l)?(l.round===1?'操控先锋 '+roster[l.duelist][0]:'上场 · 即时赛'):'上场指挥':'入场观赛';
    const choices=[[(jump?'推进 '+jump+' 天，':'今天')+label,()=>{
      if(qualified(l)&&l.role==='captain'&&!state.weapon)return awaken(progress,map);
      advance(jump);l.location=venue;
      if(qualified(l))return startMatch(id);
      spectate();
    }]];
    if(qualified(l))choices.push(['赛前调整阵容',squad],['交给队伍自动出战',()=>{
      advance(jump);l.location=venue;simulate(l);storeLeague();
      const next=l.round===4?'赛后去向':qualified(l)?'下一场':'看台观赛';
      windowPane('赛场来信',l.results.at(-1),[[next,progress],['返回大陆地图',map],['查看赛程',calendar]]);
    }]);
    if(!l.round)choices.push(['重选身份',enroll]);
    choices.push(['返回大陆地图',map]);
    const ready=isLive(l)&&qualified(l)?(l.round===1?'晋级赛 · 单独操控 '+roster[l.duelist][0]:'并肩出战 · '+l.lineup.slice(0,2).map(i=>roster[i][0]).join('、')+'　其余四人提供支援')+'\n':'';
    windowPane(stages[l.round]+' · '+locationName(venue),ready+'对阵 · '+(qualified(l)?team(l):watcher(l))+' 与 '+opp(id,l)+'\n'+intro(id,l)+'\n'+(jump?'会直接前往比赛日。期间的限时事件照常推进。':'今天开赛，别错过入场时间。'),choices);
  }
  function watcher(l){
    if(l.round===3)return l.otherFinalist;
    const watched=['紫藤学院','惊雷学院','云麓皇家学院'][l.round];
    return watched===team(l)&&l.out?'双帆学院':watched;
  }
  function spectate(){
    const l=current();
    const left=watcher(l),right=opp(pairing(l),l);
    const choices=[['留在看台等待结果',()=>reportRound('watch')]];
    if(l.role==='witness'&&evidence(l)>0)choices.push(['申请复核争议判罚',()=>reportRound('review')]);
    if(state.clue>=1)choices.push(['用一条线索提示'+(l.round===3&&left==='白鹭学院'?right:left),()=>{state.clue--;reportRound('tip')}]);
    choices.push(['暂离看台',map]);
    windowPane(levelName(l)+' · 看台',left+' 对阵 '+right+'。双方各剩最后一位队员，裁判却因为场边的越线争议迟迟没有落旗。',choices);
  }


  const team=l=>campus.schools[l.school]?.[0]||'照川学院';
  const substitute=(id,l)=>ownTeam(l)&&teams[id][0]===team(l);
  const opp=(id,l)=>substitute(id,l)?'照川学院':teams[id][0];
  const intro=(id,l)=>substitute(id,l)?'照川擅长绕后接蓄力，第二拍用切入。':teamIntros[id];
  const perks=['克制回血 3','首击 +7','截击减伤 4','破阵伤害 +4','切入伤害 +4','克制伤害 +3','体力 +10','合击伤害 +8'];
  const plays=['合盾推进','绕后突袭','蓄力合击'];
  const counters=['破阵','截击','切入'];
  function startMatch(id,auto=false){
    const l=current();
    const active=l.round===1?[l.duelist]:l.lineup;
    const extra=(active.includes(6)?14:0)+(chooseAt('school','drill')?8:0)+(chooseAt('capital','stands')?6:0);
    const study=state.study?.[l.school]||0;
    const hero=70+Math.min(7,state.path?.rings.length||0)+(l.school===6?10:0)+(state.path?.allies.filter(a=>a===1).length||0)*3+(study>10&&study%10===1?6:0)+extra+Math.min(12,state.traits.health*2)+(state.ring?6:0);
    const opposition=state.path?.allies.filter(a=>a===2).length||0;
    const foe=[79,82,104,125][l.round]+opposition*3;
    l.match={id,hero,maxHero:hero,foe,maxFoe:foe,turn:0,energy:(active.includes(5)?4:3)+(study>10&&study%10===2?1:0),
      lead:l.round===1?roster[l.duelist][0]+'担任先锋。个人赛只启用先锋的特长。':intro(id,l),burst:true};
    if(!auto){storeLeague();if(isLive(l))return liveMatch(l,l.match);showMatch()}
  }
  function tell(m,offset=0){
    const sequence=substitute(m.id,current())?[1,2,0,2,1]:teams[m.id][2];
    return sequence[(m.turn+offset)%sequence.length];
  }
  function captainSoul(l){
    return l.role==='captain'&&l.round!==1&&state.weapon?myths.current():null;
  }
  const tactics=['对蓄力额外造成 7 伤害','合击额外造成 5 伤害','合击恢复 8 生命','合击回复 1 魂力','合击后下次来袭减伤 9'];
  // The captain takes two active teammates. All six slots confer a passive perk.
  // A paused war-room game from an older save resumes its turn, never re-awards a round.
  function liveMatch(l,m){
    if(l!==current()||m!==l.match||!qualified(l))return;
    const solo=l.round===1,ids=solo?[l.duelist]:l.lineup;
    const member=i=>ids.includes(i)?1:0;
    const base=build22.config(state,{solo:true});
    const rival=opp(m.id,l);
    const study=state.study?.[l.school]||0;
    const allies=solo?[]:ids.slice(0,2).map(i=>({name:roster[i][0],role:liveRoles[i],model:4+(i%4),power:1+Math.min(4,years.init().grade)*.02}));
    const config={
     title:levelName(l)+' · '+team(l),bossName:rival,kind:['normal','elite','elite','boss'][l.round],
     count:[2,1,3,3][l.round],foeModel:9,beast:-1,field:'cupCity',allies,
     enemyNames:[rival,'副将','后卫'],enemyHp:Math.round([1160,1510,1810,2690][l.round]*m.maxFoe/[79,82,104,125][l.round]),
     hp:base.hp+member(4)*9+member(6)*14+(l.school===6?10:0)+(study>10&&study%10===1?6:0)
       +8*Number(chooseAt('school','drill'))+6*Number(chooseAt('capital','stands'))+5*Number(chooseAt('woods','medic')),
     energy:Math.min(100,base.energy+member(5)*12+member(8)*8+(study>10&&study%10===2?10:0)+6*Number(chooseAt('lake','breath'))),
     power:base.power*(1+member(0)*.04+member(7)*.04+([1,3,4,5,7].includes(l.school)?.035:0)),
     defense:base.defense+member(1)*.05+([0,2].includes(l.school)?.04:0)+.03*Number(chooseAt('academy','read')||l.round<2&&chooseAt('capital','scout')),
     reach:base.reach+member(2)*.05,cooldown:base.cooldown-member(3)*.05,
     seed:(state.path.cleared.seed||0)+l.season*101+13*l.round
    };
    if(solo)Object.assign(config,{portrait:'ink-'+(12+l.duelist%4)+'.webp',name:roster[l.duelist][0],model:4+l.duelist%4,spirit:roster[l.duelist][1],style:liveRoles[l.duelist],second:'',proc:null});
    let resolved=false;
    bridge22.run(config,result=>{
     if(resolved||current()!==l||l.match!==m)return;
     resolved=true;
     if(result.outcome==='exit')return resumeMatch(l,m);
     if(result.outcome==='won'){
      m.hero=Math.max(1,Math.round((result.heroHp??1)/Math.max(1,result.maxHp||1)*m.maxHero));
      reportRound('won')
     }else reportRound('lost')
    });
  }
  function resumeMatch(l,m){
    storeLeague();
    windowPane(levelName(l)+' · 赛前准备',team(l)+' 对 '+opp(m.id,l)+'。名单已锁定，重新上场会从本场开头开始。',[
      ['回到赛场',()=>liveMatch(l,m)],['导出备份',()=>archiveMenu(()=>resumeMatch(l,m))],
      ['回主菜单',title],['申请认负',()=>windowPane('确认认负？','本届仍能观赛和调查。',[['确认认负',()=>reportRound('lost')],['返回',()=>resumeMatch(l,m)]])]
    ])
  }
  function showMatch(){
    const l=current(),m=l.match;
    storeLeague();
    if(!m.turn&&isLive(l))return resumeMatch(l,m);
    const first=tell(m);
    const foresight=chooseAt('academy','read')||(l.round<2&&chooseAt('capital','scout'));
    const soul=captainSoul(l);
    const badge=soul?'<div class="soulMeter"><img alt="" src="'+soul.pic+'"><div><b>'+soul.name+'</b><span>'+(m.burst?tactics[soul.family]:m.soulGuard?'下一次减伤 9':'已合击')+'</span></div></div>':'';
    const stage='<div class="teamStage" aria-label="双方队伍"><div>'+['lan','yin','hero'].map(n=>'<img alt="" src="actor-'+n+'.webp">').join('')+'</div><span>'+['盾','袭','蓄'][first]+'</span><div>'+['lu','qiu','champion'].map(n=>'<img alt="" src="actor-'+n+'.webp">').join('')+'</div></div>';
    const stats=stage+badge+'<div class="stats">'+stat('我方',m.hero,m.maxHero,'')+stat('对手',m.foe,m.maxFoe,'enemy')+'</div>';
    const actions=counters.map((name,index)=>[name+'克'+['合盾','绕后','蓄力'][index]+' · 1'+(soul&&branches.trigger([1,2,0][index],true)?(index===1?'　格反':'　追击')+branches.trigger([1,2,0][index],true):''),()=>play(index),m.energy<1]);
    actions.push(['回气 · 恢复 2 魂力',()=>play(3)]);
    if(m.burst)actions.push([l.round===1?'先锋绝技 · 2':'七人合击 · 2',()=>play(4),m.energy<2]);
    actions.push(['暂停 / 存档',pause]);
    const info=team(l)+' · 第'+(m.turn+1)+'回合　魂力 '+m.energy+'/5\n对方 · '+plays[first]+(foresight?'　下回合 · '+plays[tell(m,1)]:'');
    windowPane(levelName(l)+' · '+opp(m.id,l),info+'\n'+m.lead,actions,'leagueCard leagueDuel',stats);
  }
  function pause(){
    windowPane('比赛已暂停','读档会回到本回合。认负后可以在看台继续本届大赛。',[
      ['继续比赛',showMatch],['导出备份',()=>archiveMenu(pause)],['回主菜单',title],
      ['申请认负',()=>windowPane('确认认负？',team(current())+'将退出本届争冠。',[['确认认负',()=>reportRound('lost')],['返回比赛',showMatch]])]
    ]);
  }
  function play(action,auto=false){
    const l=current(),m=l.match;
    const cost=[1,1,1,0,2][action];
    if(!m||cost===undefined||m.energy<cost||(action===4&&!m.burst))return;
    const enemy=tell(m);
    const party=l.round===1?[l.duelist]:l.lineup;
    const hasMember=id=>party.includes(id);
    const bonus=action===0&&hasMember(0)?3:action===1&&hasMember(3)?4:action===2&&hasMember(2)?4:0;
    const pressure=12+2*l.round+(enemy===2?5:0);
    let hit=0,damage=pressure,heal=0,explain='';
    m.energy-=cost;
    if(action<3){
      const correct=enemy===action;
      damage=correct?4+l.round:pressure;
      hit=(correct?19:7)+bonus;
      if(action===0&&hasMember(8))m.energy++;
      if(action===1&&hasMember(1))damage=Math.max(0,damage-4);
      if(action===1&&chooseAt('lake','breath'))m.energy++;
      if(action===2&&enemy===2&&hasMember(7))hit+=8;
      if(l.role==='captain'&&state.weapon==='blade')hit+=2;
      if(l.role==='captain'&&state.weapon==='vine')damage=Math.max(0,damage-2);
      explain=counters[action]+(correct?'克制成功。':'被对手抢了先手。');
    }else if(action===3){
      m.energy+=2;
      heal=4+(hasMember(4)?6:0)+(chooseAt('woods','medic')?4:0);
      damage=enemy===2?pressure:9;
      explain='回气，调整节奏。';
    }else{
      m.burst=false;
      hit=state.gorge?.ring?36:31;
      damage=0;
      explain=l.round===1?'先锋绝技挡下进攻。':'全队合击挡下进攻。';
    }
    const soul=captainSoul(l);
    if(m.soulGuard){damage=Math.max(0,damage-9);m.soulGuard=false}
    if(soul&&action===4){
      switch(soul.family){
        case 0:if(enemy===2)hit+=7;break;
        case 1:hit+=5;break;
        case 2:heal+=8;break;
        case 3:m.energy++;break;
        case 4:m.soulGuard=true;break;
      }
      explain=soul.name+' · 七人合击。';
    }
    if(hit)hit+=Math.min(3,state.traits.power);
    if(l.school===0&&enemy===action)heal+=3;
    if(l.school===1&&m.turn===0)hit+=7;
    if(l.school===2&&action===1)damage=Math.max(0,damage-4);
    if(l.school===3&&action===0||l.school===4&&action===2)hit+=4;
    if(l.school===5&&enemy===action)hit+=3;
    if(l.school===7&&action===4)hit+=8;
    // Apply after every team shield so excess defensive points are never lost.
    if(soul&&action<3&&action===enemy){
      const path=[1,2,0][action],v=branches.trigger(path,true);
      if(v){
        const blocked=action===1?Math.min(v,damage):0;
        damage-=blocked;hit+=v-blocked;
        explain+=branches.paths[path][0]+(blocked?'减伤'+blocked:'')+(v>blocked?(action===1?'反击':'追击')+(v-blocked):'')+'。';
        if(!auto)gameSound.effect('resonate'+soul.family)
      }
    }
    if(!auto&&soul&&action===4)myths.flash({...soul,ult:'七人合击'},Math.min(m.foe,hit));
    m.energy=Math.min(5,m.energy);
    m.foe=Math.max(0,m.foe-hit);
    const before=m.hero;
    if(m.foe)m.hero=Math.max(0,Math.min(m.maxHero,m.hero+heal-damage));
    m.turn++;
    const difference=m.hero-before;
    m.lead=explain+' 对手 −'+hit+'　我方 '+(difference>0?'+':'')+difference;
    if(auto)return;
    if(!m.foe){gameSound.effect('win');return reportRound('won')}
    if(!m.hero){gameSound.effect('hurt');return reportRound('lost')}
    showMatch();
    const parried=action<3&&enemy===action;
    gameSound.effect(action===4?'skill':parried?'guard':hit?'hit':'hurt');
    opening.battleFlash({inflicted:hit,taken:Math.max(0,-difference),guarded:parried||action===4,element:action===4?'ring':null});
  }
  function settle(how,auto=false){
    const l=current(),m=l.match;
    const round=l.round;
    const foe=opp(pairing(l),l);
    let winner,loser,explain;
    if(qualified(l)){
      const success=how==='won';
      winner=success?team(l):foe;
      loser=success?foe:team(l);
      explain=how==='missed'?team(l)+'缺席判负':success?(m.hero<25?'险胜':'胜出'):team(l)+'止步';
      if(!success)l.out=true;
      if(success){
        state.renown++;
        state.coins+=8+round*3;
      }
    }else{
      const other=watcher(l);
      const change=how==='review'||how==='tip';
      const favored=round===3&&other==='白鹭学院';
      const leftWins=change?!favored:favored;
      winner=leftWins?other:foe;
      loser=leftWins?foe:other;
      explain=how==='review'?'复核改判':how==='tip'?'阵形情报改变了战局':'正常完赛';
    }
    if(round===0){
      l.closeWin=how==='won'&&m.hero<25;
      l.upset=how==='tip'||how==='review';
    }
    // Both sides of the final are fixed once the semifinals are over.
    if(round===2){
      l.finalRival=pairing(l)==='crown'?'marsh':'crown';
      l.otherFinalist=winner;
    }
    const result=(auto?'自动 · ':'')+winner+' 胜 '+loser+' · '+explain;
    l.results.push(result);
    l.match=null;
    l.round++;
    l.news.push('第'+dates[round]+'日　'+stages[round]+' · '+result);
    addLog('大赛 · '+stages[round]+' · '+result);
    if(auto&&l.round!==4)years.record(stages[round]+' · '+winner+' 胜 '+loser);
    if(l.round===4){l.champion=winner;years.record('第'+l.season+'届冠军 · '+winner);if(ownTeam(l)&&!l.out)years.init().renown++}
    return result;
  }
  function reportRound(how){
    const l=current();
    const name=levelName(l);
    const line=settle(how);
    const reward=how==='won'?'\n名望 +1　银铢 +'+(8+(l.round-1)*3):'';
    const next=l.round===4?'本届冠军 · '+l.champion:qualified(l)?'下一轮对阵'+opp(pairing(l),l):'可以继续观赛或回各地调查。';
    storeLeague();
    windowPane(name+' · 赛果',line+reward+'\n'+next,[
      [l.round===4?'赛后去向':'下一场',progress],['返回地图',map],['查看战报',calendar]
    ]);
  }
  const finishes={
    coach:['母校新旗','你把奖杯留给学院，把八份心得摊在长凳上。第一次来的见习生在第九张纸上画了一件替补队服。'],
    patrol:['白阶巡察','你随岑遥走访边城，亲自核验每一份名单。阿荇拿着新木牌走进了分殿。'],
    reform:['人各有名','你在总决赛的空台上念完了所有被顶替的姓名。下一届，每个领队都要让队员亲手确认名册。'],
    envoy:['金印来信','你带着司灯签发的委托远走云麓。村里寄来的信越来越厚，人人都想知道那批证件的下落。'],
    coast:['潮水以外','你收起观赛的票根，沿着雾里的商道回到潮生港。船家问起决赛，你从那场预选赛开始讲。']
  };
  function epilogue(){
    const l=current();
    const summary='冠军 · '+l.champion+'\n'+(l.verdict?rulingText[l.verdict]:'名册争议尚未裁定。');
    if(l.ending){
      const [end,body]=finishes[l.ending];
      return windowPane('大赛结局 · '+end,summary+'\n'+body,[
        ['回大陆地图',map],['回乌桐地区',leave],['查看赛季记录',news],
        ['开始下一届',()=>windowPane('新的赛季','将推进 '+Math.max(0,l.open+60-state.day)+' 个冒险日。限时事件照常结束，保留修为与战报。',[
          ['确认开赛',()=>{
            advance(Math.max(0,l.open+60-state.day));nextSeason();map();
          }],['取消',epilogue]
        ])]
      ]);
    }
    const options=[];
    const finish=key=>{
      if(l.ending)return epilogue();
      l.ending=key;
      if(key==='coach')state.rep.school+=2;
      if(key==='patrol')state.rep.wild+=2;
      if(key==='reform')state.clue+=2;
      if(key==='envoy')state.coins+=20;
      if(key==='coast')state.rep.port+=2;
      log('赛后去向 · '+finishes[key][0]);storeLeague();epilogue();
    };
    if(ownTeam(l)&&!l.out&&l.champion===team(l))options.push(['带冠军奖杯回学院分享经验',()=>finish('coach')]);
    if(l.verdict==='public'||l.appeal)options.push(['让替补们当众说出姓名',()=>finish('reform')]);
    if(l.role==='witness'&&l.verdict!=='sealed')options.push(['随岑遥巡察各地分殿',()=>finish('patrol')]);
    if(l.verdict==='private'||l.verdict==='sealed')options.push(['接下星灯殿的委托',()=>finish('envoy')]);
    if(!l.verdict)options.push(['先去星灯殿结案',court]);
    options.push(['回港，继续自己的生活',()=>finish('coast')],['再想想',map]);
    windowPane('散场之后',summary+'\n颁奖台拆了，来接人的车队就在门外。你打算去哪？',options);
  }
  function valid(l,day){
    const int=(n,max)=>Number.isSafeInteger(n)&&n>=0&&n<=max;
    const strings=(list,max)=>Array.isArray(list)&&list.length<=max&&list.every(x=>typeof x==='string');
    if(!l||typeof l!=='object'||l.school!==undefined&&l.school!==-1&&!int(l.school,7)||!known(places,l.location)||!int(l.season,1000000)||!l.season||!int(l.start,day)||!l.start)return false;
    if(l.open!==undefined&&(!int(l.open,day+72)||!l.open))return false;
    if(!int(l.round,4)||!strings(l.results,4)||l.results.length!==l.round||!strings(l.news,2048)||!strings(l.history,10))return false;
    if(!l.visits||Array.isArray(l.visits)||typeof l.visits!=='object')return false;
    if(!Object.entries(l.visits).every(([place,index])=>known(places,place)&&int(index,2)))return false;
    if(!Array.isArray(l.lineup)||l.lineup.length!==6||new Set(l.lineup).size!==6||!l.lineup.every(i=>int(i,8))||!l.lineup.includes(l.duelist))return false;
    if(l.role!==null&&!known(roles,l.role)||l.verdict!==null&&!known(rulingText,l.verdict))return false;
    if(l.ending!==null&&(!known(finishes,l.ending)||l.round!==4))return false;
    if(l.round>=3&&(!['crown','marsh'].includes(l.finalRival)||typeof l.otherFinalist!=='string'))return false;
    if(l.round===4&&typeof l.champion!=='string')return false;
    const m=l.match;
    if(!m)return true;
    return (m.soulGuard===undefined||typeof m.soulGuard==='boolean')&&qualified(l)&&l.round<4&&known(teams,m.id)&&pairing(l)===m.id&&int(m.turn,1000000)&&int(m.energy,5)&&
      int(m.maxHero,200)&&int(m.maxFoe,200)&&int(m.hero,m.maxHero)&&m.hero>0&&int(m.foe,m.maxFoe)&&m.foe>0&&typeof m.lead==='string';
  }
  return {attach,summary,enter,map,leave,synchronize,valid,levelName};
})();
