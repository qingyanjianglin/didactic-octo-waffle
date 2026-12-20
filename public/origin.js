'use strict';

const characterOrigins=(()=>{
  const factions={
    hall:{
      name:'星灯殿',place:'乌桐分殿',contact:'许执事',title:'少了一行觉醒记录',art:'hall',
      hook:'名册上少了一个已经觉醒的孩子。许执事叫你补签。门外，那个孩子隔着窗冲你摇头。',
      paths:[
        {label:'拒签，带孩子从侧门走',result:'shelter',cost:0,foe:'warden',text:'你保住了他的秘密。分殿扣下你的通行牌，但那孩子答应在云麓城替你作证。',rep:{wild:2}},
        {label:'留名复查，让执事出示原单',result:'witness',cost:0,text:'你留下了可查的名字。执事发放分殿补贴，但你的调查也进入了公开记录。',rep:{school:2},coins:8}
      ]
    },
    star:{
      name:'霁北帝国',place:'霁北北哨',contact:'戚队正',title:'点卯少了一员',art:'star',
      hook:'边哨只剩一次替补名额。与你一起来的伤兵被漏记，队正叫你在关门前决定谁有资格归队。',
      paths:[
        {label:'带伤兵闯过封线',result:'escort',cost:0,foe:'sentinel',text:'伤兵赶在关门前归队。他把随身的药草送给你。军中名额记在他名下。',rep:{wild:2},herb:true},
        {label:'两人共担一个名额',result:'pledge',cost:3,text:'你拿三枚银铢给伤兵买药，两人把名字并列写进哨册。霁北教习认可你的担保。',rep:{school:1,port:1}}
      ]
    },
    sky:{
      name:'云麓书院',place:'云麓外院',contact:'沈教习',title:'复试只有一席',art:'sky',
      hook:'今天只剩一个复试席位。你的对手刚从器具房救出一名学徒，手还在抖。教习问你要不要照常开考。',
      paths:[
        {label:'推迟复试，先救受伤学徒',result:'aid',cost:0,text:'你错过优先席位。学徒把剩下的药草塞给你，外院和巡林人都记住了这件事。',rep:{wild:1,school:1},herb:true},
        {label:'走正式挑战，争取直荐名额',result:'duel',cost:0,foe:'champion',text:'你赢得外院的推荐。教习愿意给你报销路费，学徒的请求留到了放榜以后。',rep:{school:2},coins:9}
      ]
    },
    village:{
      name:'乌桐村',place:'乌桐村',contact:'纪师',title:'银铃上的债',art:'village',
      hook:'阿岚的半枚银铃被押在货车上。商人要拿它抵旧债。阿岚把车轮楔住，问你打算怎么做。',
      paths:[
        {label:'陪阿岚查账，当面对质',result:'ledger',cost:0,foe:'collector',text:'账上多记了一天利息。你们拿回了铃铛，阿岚愿意与你同行。',rep:{wild:1},friend:'lan'},
        {label:'先垫三银铢，留下欠条',result:'pay',cost:3,text:'你买回铃铛，也留下了自己的名字。阿岚认这笔人情。',rep:{port:2},friend:'lan'}
      ]
    }
  };
  const roles={
    scout:{name:'学徒',detail:'初始专注 +1，招架回血。',coins:10,traits:{focus:1}},
    ward:{name:'护送学员',detail:'初始体魄 +1，生命上限 +6。',coins:10,traits:{health:1}},
    courier:{name:'驿站信使',detail:'初始力量 +1，银铢 14。',coins:14,traits:{power:1}}
  };
  const talents={
    vigor:{name:'先发制人',detail:'每场战斗第一击 +6。'},
    guard:{name:'稳守',detail:'每场战斗抵消第一次挨打的 6 点伤害。'},
    grit:{name:'好体力',detail:'每场战斗生命上限 +9。'}
  };
  const spirits={
    vine:{name:'青藤',skill:'缠足',base:'vine',note:'缠足 · 8 伤害，打断敌方当回合攻击。',damage:8,stop:true},
    blade:{name:'石刃',skill:'破锋',base:'blade',note:'破锋 · 17 伤害。',damage:17},
    spear:{name:'赤羽枪',skill:'挑风',base:'blade',note:'挑风 · 通常打 12，敌人蓄力时打 23，并卸掉 6 点伤害。',damage:12,heavy:11,reduce:6},
    bell:{name:'定魂铃',skill:'回音罩',base:'vine',note:'回音罩 · 打 9，减伤 12，并回复 6 生命。',damage:9,reduce:12,heal:6},
    kite:{name:'风隼',skill:'乘隙',base:'blade',note:'乘隙 · 打 11，随后一次攻击 +8。',damage:11,next:8},
    shield:{name:'玄甲盾',skill:'震甲',base:'vine',note:'震甲 · 打 6，减伤 18。挡住重击后的下一次攻击 +10。',damage:6,reduce:18,counter:10}
  };
  extendDeck(spirits);
  spirits.s32={damage:18,base:'blade',fx:4};
  spirits.s33={damage:12,base:'blade',fx:3,heavy:9,next:3};
  myths.bind(spirits);
  function valid(p){
    const b=p.birth;
    return !!b&&(!b.stats||birth16.valid(b))&&Object.hasOwn(factions,b.faction)&&Object.hasOwn(roles,b.role)&&Object.hasOwn(talents,b.talent)
      &&Object.hasOwn(spirits,b.spirit)&&spirits[b.spirit].base===p.weapon
      &&(p.flags.debut===undefined||factions[b.faction].paths.some(x=>x.result===p.flags.debut));
  }
  const faction=()=>state?.birth?factions[state.birth.faction]:null;
  const weapon=()=>spirits[state?.birth?.spirit||state?.awakened||state?.weapon];
  function build(draft){
    const p=fresh('same',db),role=roles[draft.role];
    p.birth={...draft};p.weapon=spirits[draft.spirit].base;
    [p.x,p.y]=opening.spawn(factions[draft.faction].art);
    p.coins=role.coins;Object.assign(p.traits,role.traits);ascent.seed(p,draft);frontier.seed(p,draft);if(draft.stats){birth16.seed(p,draft);chronicle23.seed(p,draft)}
    return p;
  }
  function create(){
    if(typeof document.getElementById==='function')return birth16.create();
    const selection={origin:0};
    const stages=[
      ['faction','选一个出身','决定你的第一个任务和要打交道的人。',factions],
      ['role','选一个身份','身份决定开局的属性和随身钱。',roles],
      ['talent','选一项天赋','天赋每场普通战斗都能用。',talents],
      ['spirit']
    ];
    const summaries={hall:'分殿漏登了一名孩子',star:'关门前，伤兵能否归队',sky:'外院复试只剩一席',village:'阿岚的银铃被抵押'};
    function step(i){
      if(i===stages.length){
        const f=factions[selection.faction],r=roles[selection.role],t=talents[selection.talent],w=spirits[selection.spirit];
        const old=db.slots.same.auto?'开始后，原自动存档会移到「撤销位」。':'';
        return render('确认角色',[f.name+' · '+r.name,w.name+' · '+t.name,old].filter(Boolean).join('\n'),[
          ['进入'+f.place,()=>start('same',build(selection),true)],['家世与衣装 · '+(['平民','世家','隐修'][selection.origin||0]),()=>frontier.roots(selection,()=>step(4))],['先天魂力 · '+(selection.gift||10)+' 级 · 更改',()=>ascent.aptitude(selection,()=>step(4))],['难度 · '+(selection.hard?'历险（落败负伤）':'普通'),()=>{selection.hard=!selection.hard;step(4)}],['重新选武魂',()=>step(3)],['返回游戏首页',title]
        ],{key:'confirm',art:f.art,spirit:selection.spirit,caption:f.place});
      }
      const [key,heading,tip,choices]=stages[i];
      if(key==='spirit')return myths.book(selection.spirit,id=>{selection.spirit=id;step(4)},()=>step(2));
      const cards=Object.entries(choices).map(([id,item])=>({id,name:item.name,detail:item.detail||summaries[id]}));
      const nav=[['返回',i?()=>step(i-1):title]];
      render(heading,tip,cards.map(({id,name,detail})=>[name+' · '+detail,()=>{selection[key]=id;step(i+1)}]).concat(nav),{
        key,cards,art:factions[selection.faction]?.art,caption:factions[selection.faction]?.place
      });
    }
    step(0);
  }
  function element(tag,cls,text){
    const el=document.createElement(tag);
    el.className=cls;
    if(text)el.textContent=text;
    return el;
  }
  function render(heading,body,buttons,visual){
    mode='front';
    prompt(heading,body,buttons,'','originCard');
    if(typeof document.getElementById!=='function')return;
    const card=document.querySelector('.originCard');
    if(!card)return;
    card.dataset.creation=visual.key;
    if(visual.key==='faction'||visual.key==='spirit'){
      const buttons=card.querySelectorAll('.choices button');
      visual.cards.forEach(({id,name,detail},i)=>{
        const button=buttons[i];
        button.classList.remove('primary');
        button.classList.add('illustratedPick');
        const art=element('span',visual.key==='faction'?'vistaArt':'spiritArt');
        art.dataset.art=id;art.setAttribute('aria-hidden','true');
        const caption=element('span','pickCaption');
        caption.append(element('strong','pickName',name),element('small','pickDetail',detail));
        button.setAttribute('aria-label',name+' · '+detail);
        button.replaceChildren(art,caption);
      });
      if(visual.nav){
        const bar=element('div','deckNav');
        card.querySelector('.choices').append(bar);
        for(const b of Array.from(buttons).slice(visual.cards.length))bar.append(b);
      }else buttons[buttons.length-1].classList.add('creationBack');
    }else{
      const figure=element('figure','creationVista vistaArt');
      figure.dataset.art=visual.art;
      if(visual.spirit){
        const icon=element('span','confirmSpirit spiritArt');
        figure.style.backgroundImage='url('+myths.byId[visual.spirit].pic+')';
        visual.caption=myths.byId[visual.spirit].name+' · '+visual.caption;
        icon.hidden=true;
        icon.dataset.art=visual.spirit;icon.setAttribute('aria-hidden','true');
        figure.append(icon);
      }
      figure.append(element('figcaption','vistaCaption',visual.caption));
      card.querySelector('.copy h2').before(figure);
    }
  }
  function decorateDialogue(visual){
    if(typeof document.getElementById!=='function')return;
    const card=document.querySelector('.card.storyVisual');
    if(!card)return;
    const figure=element('figure',visual.art?'storyVista vistaArt':'storyVista regionalArt');
    figure.dataset.art=visual.art||visual.region;
    const who=[visual.place,visual.speaker].filter(Boolean).join(' · ');
    if(visual.art&&visual.speaker){
      const portrait=element('span','castPortrait');
      portrait.dataset.art=visual.art;portrait.setAttribute('aria-hidden','true');
      figure.append(portrait);
    }
    if(who)figure.append(element('figcaption','vistaCaption',who));
    card.querySelector('.copy h2').before(figure);
  }
  function pending(){return !!faction()&&state.node==='dawn'&&!state.flags.debut}
  function encounter(){
    if(state.childhood&&pending())return birth16.visit();
    const f=faction();
    if(!pending())return explore();
    dialog(f.title,f.hook,f.paths.map((p,index)=>[p.label,()=>{
      if(p.foe)return fight(p.foe,{kind:'birth',birthIndex:index});
      conclude(index);
    },state.coins<p.cost]).concat([['先离开',explore]]),'',{art:f.art,place:f.place,speaker:f.contact});
  }
  function conclude(index){
    if(!pending())return explore();
    const p=faction().paths[index];
    if(!p||state.coins<p.cost)return explore();
    state.flags.debut=p.result;state.coins+=(p.coins||0)-p.cost;
    for(const [name,value] of Object.entries(p.rep))state.rep[name]+=value;
    if(p.herb)state.herb=true;
    if(p.friend){
      meet(p.friend);
      if(p.result!=='ledger')state.bond[p.friend]=Math.max(2,state.bond[p.friend]);
    }
    pendingReward=null;
    if(state.childhood)return birth16.accepted(index);
    addLog(faction().title+' · '+p.label);
    message=p.text;
    writeCheckpoint();
    dialog('开局结果',p.text,[['继续探索',explore]],'',{art:faction().art,place:faction().place});
  }
  function battleBonus(b){
    campus.boost(b);
    // Real-time snapshots already account for these talents in build22.config.
    if(b.kind!=='drill'&&typeof bridge22!=='undefined'&&bridge22.live())return;
    if(state.birth?.talent==='vigor')b.nextHit=(b.nextHit||0)+6;
    if(state.birth?.talent==='guard')b.firstGuard=(b.firstGuard||0)+6;
  }
  function strike(base){
    const w=weapon();
    const heavy=base>=18;
    return {attack:w.damage+(heavy?(w.heavy||0):0),incoming:w.stop?0:Math.max(0,base-(w.reduce||0)),
      heal:w.heal||0,next:(w.next||0)+(heavy?(w.counter||0):0),text:w.skill+'。'};
  }
  function consequence(){
    if(!state.birth||!state.flags.debut)return '';
    if(state.childhood)return birth16.outcome();
    const paths=faction().paths;
    return paths.find(p=>p.result===state.flags.debut)?.text||'';
  }
  return {lookup:id=>spirits[id],render,create,valid,weapon,faction,pending,encounter,conclude,battleBonus,strike,consequence,build,decorateDialogue};
})();
