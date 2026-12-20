'use strict';
// Campaign-facing adapter. The battle engine gets a snapshot, never a mutable save.
const build22 = (() => {
  const keys = ['break','shadow','guard','ranged','heal','bind'];
  const names = ['破阵','绕后','铁卫','御弦','灵愈','控场'];
  const passives = ['crit','leech','thorns','burn','regen','frost'];
  const effects = ['会心','汲血','反震','烬火','生息','迟霜'];
  const details = [
    '每第 5 次命中额外造成 50% 伤害。',
    '每命中 3 次回复 2 点体力。',
    '受击时反弹实际伤害的 50%。',
    '命中后灼烧 3 秒，每秒 4 伤。',
    '每 5 秒回复 4 点体力。',
    '命中后让目标减速 30%，持续 1.5 秒。'
  ];
  const tracks = ['强攻','聚灵','御守'];
  const ranks = [['定势','破风','贯甲','追雷','摧山'],['静意','汲灵','回响','生潮','归元'],['息风','护心','磐岩','明镜','金身']];
  const teamIds = ['lan','yin','qiu','lu'];
  const teamNames = ['阿岚','殷渡','秋白','鹿七'];
  const teamArts = ['银铃护身','翻潮破甲','悬壶济世','踏雪穿云'];
  const teamRoles = [2,0,4,3];
  const commands = ['集火','跟随','自主'];
  const bonus = [
    ['云铃','减伤 +3%'],['赤锋','伤害 +4%'],['流泉','开场魂力 +12'],['青羽','普攻射程 +6%']
  ];
  const faces = ['沈砚','黎照','陆衡','苏弦','云岫','温澜','叶归','楚问'];
  const thresholds = [12,36,80,150];
  const clamp = (v,l,h) => Math.max(l,Math.min(h,v));
  const total = a => a.reduce((x,y)=>x+y,0);
  const integer = (v, n=10000000) => Number.isSafeInteger(v)&&v>=0&&v<=n;
  const list = (a,len,n) => Array.isArray(a)&&a.length===len&&a.every(x=>integer(x,n));
  const safeText = s => String(s).replace(/[&<>"']/g,a=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[a]);
  const selected = p => myths.byId[p.birth?.spirit]||myths.byId[p.awakened]||myths.byId[p.weapon]||myths.all[0];
  const ringCount = p => p.ring ? (p.gorge?.ring ? 2+(p.path?.rings?.length||0):1) : 0;
  const budget = (p,d) => Math.min(10,2+thresholds.filter(x=>d.xp>=x).length+Math.ceil(ringCount(p)/2));
  const validPage = a=>a && integer(a.style,5)&&integer(a.passive,6)&&list(a.r,3,5)&&total(a.r)<=10
    &&(a.combo===undefined||a.combo===null||(list(a.combo,3,3)&&a.combo[2]<3));
  function valid(d){
    // Optional field on V18 and earlier. Strict limits prevent imported saves from stacking effects.
    return d===undefined || !!(d && d.v===1 && integer(d.xp)&&integer(d.wins)&&integer(d.slot,1)
      && list(d.mastery,6,10000000)&&total(d.mastery)===d.wins
      && list(d.practice,4,10000000)&&d.practice.every(v=>v<=d.wins)
      && list(d.charms,4,2) && integer(d.command,2) && typeof d.solo==='boolean'
      && Array.isArray(d.pages)&&d.pages.length===2&&d.pages.every(validPage)
      && list(d.records,4,1000000000));
  }
  // The quick-study technique comes from the weapon's physical form. Advanced disciplines
  // can also be learnt by another weapon. Its innate reaction and ultimate stay bound.
  function school(m){
    if(Number.isInteger(m.school))return m.school;
    const n=m.name;
    if(/(锤|棍|金拳|钺)$/.test(n))return 0;
    if(/天罚惊霆钩|雪魄|万木祖|寒渊|万冬|冰魄杖/.test(n))return 5;
    if(/彗星残火|昼夜灵鸮/.test(n))return 3;
    if(/碧海月母/.test(n))return 4;
    if(/莲|百草|仙鹿|白鹤|麒麟|伞|灯|琴|玉牡丹|金龙鲤|箫|不死/.test(n))return 4;
    if(/龟|玄武|盾|钟|鼎|山熊|岳熊|楼阙|神象|罗盘|塔/.test(n))return 2;
    if(/弓|扇|金乌|鹏|鹤|鸦|笔|轮|银翼|辉|日冕|星髓|云鲸|银毫|炎龙|星火/.test(n))return 3;
    if(/豹|狼|魔镰|虬|虺|灵狐|刀螳|月刃|雪狞|游龙|螳|玄龙|蝎|双月/.test(n))return 1;
    if(/蝶|狐|冰|霜|竹|树|建木|荆棘|镜|沙|盘|局|印|天蚕|梅魂|幽|灯|卷|蛇/.test(n))return 5;
    return 0;
  }
  const innate=m=>{
    if(m.canonical&&m.school===4)return 4;
    if(/冰|雪|霜|寒|镜|瀚海/.test(m.name))return 5;
    if(/炎|焚|烛|火|赤|金乌|焰|阳|日/.test(m.name))return 3;
    if(/灵鹿|白鹤|金龙鲤|莲|麒麟|凰|琴/.test(m.name))return 4;
    if(/冥|吞|血|玄龙|蚀|月刃|煞/.test(m.name))return 1;
    return ({chain:0,brace:2,weave:3,dodge:5,hurt:1,focus:0,ward:2,ambush:0,rhythm:4,hunt:1})[m.way]??0;
  };
  const alternate=m=>school(m)===1?0:school(m)===4?3:school(m)===5?4:school(m)===2?0:1;
  function newData(p){
    const m=selected(p), primary=school(m);
    const r=p.stance||[0,0,0];
    // Carry over learned stances without spending their original points.
    const v=[r[1],r[0],r[2]];
    const best=v.indexOf(Math.max(...v));
    const d={v:1,xp:0,wins:0,slot:0,mastery:Array(6).fill(0),practice:Array(4).fill(0),
      charms:[0,0,0,0],command:2,solo:false,records:[0,0,0,0],pages:[
        {style:primary,passive:0,r:[0,0,0]},
        {style:alternate(m),passive:0,r:[0,0,0]}
      ]};
    if(Math.max(...v)>=2)d.pages[0].style=best;
    let pool=budget(p,d);
    d.pages[0].r=v.map(n=>{const used=Math.min(n,pool);pool-=used;return used});
    return d;
  }
  const read=p=>p.build22&&valid(p.build22)?p.build22:newData(p);
  function allowed(p,d,m=selected(p)){
    const n=ringCount(p),a=new Set([school(m),alternate(m)]);
    if(n>0){a.add(p.ring==='cat'?1:4);a.add(0)}
    if(n>=2){a.add(p.gorge.ring==='rhino'?2:3);a.add(5)}
    if(n>=3||d.wins>=4)keys.forEach((_,i)=>a.add(i));
    (p.stance||[]).forEach((k,i)=>{if(k>=2)a.add([1,0,2][i])});
    return a;
  }
  function sockets(p,m=selected(p)){
    const a=[{id:0,passive:innate(m),source:m.name,caption:'本命'}];
    const seen=new Set([innate(m)]);
    function add(passive,source,caption){
      if(seen.has(passive))return;
      seen.add(passive);a.push({id:passive+1,passive,source,caption});
    }
    if(p.ring)add(p.ring==='cat'?1:4,p.ring==='cat'?'灰爪狸':'苔角鹿','一环');
    if(p.gorge?.ring)add(p.gorge.ring==='falcon'?0:2,p.gorge.ring==='falcon'?'风纹隼':'岩背犀','二环');
    for(let i=0;i<(p.path?.rings?.length||0);i++){
      const [name,age,index]=ascent.beast({tier:i,rare:p.path.rings[i]});
      add([4,1,2,0,5,3][index],name,(i+3)+'环');
    }
    if(p.path?.second)(p.front?.twin||[]).forEach((k,i)=>add([4,1,2,0,5,3][k],'双生魂环','副'+(i+1)+'环'));
    return a;
  }
  function absence(p,i){
    if(!p.friends?.includes(teamIds[i]))return '未结识';
    if(p.path?.allies?.[i]===2)return '宿敌';
    if(p.years?.wounds?.[i]>p.day)return '远行中';
    if(i===0&&p.front?.story?.[0]===4&&!p.front?.crew?.includes(i)&&p.partner!=='lan')return '已离乡';
    return '';
  }
  function group(p,d){
    const crew=(p.front?.crew||[]).filter(i=>!absence(p,i));
    const partner=teamIds.indexOf(p.partner);
    if(!crew.length&&!d.solo&&partner!==-1&&!absence(p,partner))crew.push(partner);
    return crew.slice(0,2);
  }
  const trust=(p,i)=>clamp(p.bond?.[teamIds[i]]||0,0,4);
  const rank=d=>Math.min(5,Math.floor(Math.sqrt(d)));
  function config(p,options={}){
    const d=read(p),m=selected(p),a=d.pages[d.slot],second=myths.byId[p.path?.second];
    const take=allowed(p,d,m).has(a.style)?a.style:school(m);
    const sa=sockets(p,m),socket=sa.find(b=>b.id===a.passive)||sa[0];
    const n=ringCount(p),equipped=k=>!!p.front?.outfit?.includes(k);
    const bones=k=>!!p.path?.bones?.includes(k);
    const evolved=p.years?.evolve||[],stats=p.birth?.stats||[5,5,5,5,5];
    const crew=group(p,d).filter(i=>!options.solo&&options.avoid!==i&&
      (!Array.isArray(options.allies)||options.allies.some(a=>a?.id===teamIds[i])));
    const join=i=>crew.includes(i)&&trust(p,i)>=3;
    const base=p.traits||{};
    const normal=take===school(m);
    const power=.96+Math.min(16,base.power||0)*.012+n*.018
      +(normal?.045:0)+rank(d.mastery[take])*.012
      +(bones(1)?.025:0)+(bones(2)?.025:0)+(equipped(1)?.035:0)
      +(evolved.filter(m=>m===1).length*.025)+(p.path?.mutation===1?.045:0)
      +(join(1)?.04:0)+(equipped(3)?.022:0)+(p.path?.guild===1?.025:0);
    const defense=.005*Math.min(10,base.health||0)+evolved.filter(k=>k===2).length*.02
      +(p.path?.mutation===2?.035:0)+(bones(4)?.015:0)+(bones(5)?.018:0)
      +(equipped(4)?.035:0)+(join(0)?.03:0)+(p.birth?.talent==='guard'?.02:0);
    const hurt=p.years?.pain>p.day;
    const hp=94+Math.min(16,base.health||0)*3+2*n+(bones(3)?10:0)+(bones(6)?8:0)
      +(equipped(0)?10:0)+(equipped(5)?8:0)+(p.birth?.talent==='grit'?5:0)+(p.path?.guild===2?6:0);
    const energy=clamp(50+stats[4]*3+(bones(0)?7:0)+(join(2)?12:0)+(p.birth?.talent==='vigor'?5:0),10,100);
    const reach=(1+(stats[2]-5)*.012+(equipped(2)?.035:0)+(join(3)?.06:0));
    const cooldown=1-(stats[3]-3)*.012-Math.min(10,base.focus||0)*.009-(normal?.025:0);
    const look=p.front?.look??p.birth?.look??0;
    const age=6+Math.floor(((p.day||1)-1+(p.years?.offset||0))/12);
    const model=look+(age<12?12:age<18?16:0);
    const r=total(a.r)>budget(p,d)?[0,0,0]:a.r;
    const allies=crew.map(i=>{
      const training=rank(d.practice[i]);
      const secondRole=[0,2,3,4][i];
      const role=d.charms[i]===1&&training>=1?secondRole:teamRoles[i];
      const affinity=p.path?.allies?.[i]===1?.08:0;
      return {name:teamNames[i],id:teamIds[i],model:i+4,role:keys[role],
        power:+(.88+trust(p,i)*.04+affinity+(p.post18?.[teamIds[i]]===-1?.04:0)+Math.min(89,p.path?.world?.[i]||0)*.001
          +training*.035+(d.charms[i]===2&&training>=2?.08:0)+(equipped(5)?.05:0)).toFixed(3)};
    });
    const c={model,name:p.birth?.call||faces[p.front?.alias??p.birth?.alias??0]||faces[0],
      spirit:m.name,spiritId:m.id,style:keys[take],passive:passives[socket.passive],
      hp:Math.round(hp*(hurt?.8:1)),power:+power.toFixed(3),defense:+defense.toFixed(3),energy,
      reach:+reach.toFixed(3),cooldown:+cooldown.toFixed(3),command:d.command,
      difficulty:(p.years?.difficulty??p.birth?.hard)?'hard':'normal',
      talents:{strike:r[0],focus:r[1],survive:r[2]},allies};
    if(typeof chronicle23!=='undefined'&&chronicle23.enabled(p)){
      if(!options.solo&&!d.solo){const canon=chronicle23.allies(p);c.allies=[...canon,...c.allies].slice(0,2)}
      chronicle23.apply(p,c);
    }
    if(second){
      const k=school(second);
      c.second=keys[k===take?alternate(second):k];c.secondPassive=passives[innate(second)];
      c.secondSpirit=second.name;
    }
    c.procEveryHit=true;c.proc=resonance(m,second,c.second,n,evolved.filter(Boolean).length,a.combo?.slice());return typeof pack22==="undefined"?c:pack22.apply(p,c);
  }
  function reward(p,info={}){
    if(info.outcome&&info.outcome!=='won')return '';
    const d=read(p),c=info.config||config(p),stats=info.stats||{};
    const idx=Math.max(0,keys.indexOf(c.style));
    const before=budget(p,d),old=rank(d.mastery[idx]);
    if(d.wins>=1e7)return '';
    const gained=({tutorial:4,normal:7,elite:11,boss:18})[info.kind||c.kind]||7;
    const add=gained+Math.min(3,(stats.perfect||0)+(stats.parries||0));
    d.xp=Math.min(1e7,d.xp+add);
    d.wins++;d.mastery[idx]++;
    d.records=d.records.map((v,k)=>Math.min(1e9,v+clamp(Math.floor(stats[['defeated','parries','perfect','damage'][k]]||0),0,1e6)));
    const notes=['战技经验 +'+add];
    const extra=budget(p,d)-before;
    if(extra>0)notes.push('悟得 '+extra+' 点战技');
    if(rank(d.mastery[idx])>old)notes.push(names[idx]+'熟练 '+rank(d.mastery[idx])+' 阶');
    if(d.wins===4&&ringCount(p)<3)notes.push('六种战法全开');
    const members=new Set((c.allies||info.allies||[]).map(a=>teamIds.indexOf(a.id)));
    for(const i of members)if(i>=0){
      const k=++d.practice[i];
      if(k===1||k===4)notes.push(teamNames[i]+'解锁'+(k===1?'变招':'强攻护符'));
    }
    p.build22=d;
    return notes.join(' · ');
  }
  // Reuse the actual campaign ultimate formula, translating turn buffs to seconds.
  // No runtime state in the loadout itself, so a retry cannot inherit a previous cooldown.
  const matchups={
    break:['rush','wave'], shadow:['wave','quake'], guard:['quake','fall'],
    ranged:['fall','rush'], heal:['wave','rush'], bind:['rush','quake']
  };
  const shortNames={rush:'冲锋',wave:'散射',fall:'落星',quake:'重踏'};
  const forging=[
    ['重击','魂技','迎招','濒危'],
    ['追斩','疗伤','震甲','引霜'],
    ['引魂','借血','蓄势']
  ];
  const forgeNotes=[
    ['重击命中','魂技命中','命中正在蓄力的对手','半血以下命中'],
    ['追加 22 伤害','回复 9 体力','破甲 4 秒，追加 9 伤害','减速 3 秒，护盾 1.8 秒'],
    ['消耗 14 魂力','消耗 4 体力，致命时停用','增加 1.2 秒魂技冷却']
  ];
  const forgeName=a=>a.map((v,i)=>forging[i][v]).join('·');
  function resonance(main,twin,twinStyle,rings,evolution,combo){
    return (s,b,amount,kind)=>{
      const h=s.hero,t=s.elapsed;
      const m=twin&&s.style===twinStyle?twin:main;
      const r=s.talents;
      const meter=s.resonance22??={next:4,stored:0,previous:h.hp,energy:h.energy};
      const heavy=kind==='heavy',skill=kind==='skill';
      let add=meter.stored;meter.stored=0;
      const recover=n=>{
        const real=clamp(Math.round(n),0,Math.max(0,h.max-h.hp));
        if(!real)return;
        h.hp+=real;s.stats.healing+=real;
        s.fx.push({type:'number',x:h.x,y:h.y,life:.64,left:.64,label:'+'+real,heal:true});
      };
      if(['warn','charge','recover','stun'].includes(b.state)&&b.attack){
        const [strong,weak]=matchups[s.style];
        if(b.attack===strong){amount*=1.16;s.stats.counters=(s.stats.counters||0)+1}
        if(b.attack===weak)amount*=.92;
      }
      if(combo&&t>=(meter.forge||0)){
        const [when,effect,price]=combo;
        const can=[heavy,skill,b.state==='warn',h.hp*2<=h.max][when]&&[h.energy>=14,h.hp>4,true][price];
        if(can){
          if(price===0)h.energy-=14;
          if(price===1)h.hp-=4;
          if(price===2)h.skill+=1.2;
          if(effect===0)add+=22;
          if(effect===1)recover(9);
          if(effect===2){b.armor=Math.max(b.armor,4);add+=9}
          if(effect===3){b.slow=Math.max(b.slow,3);h.shield=Math.max(h.shield,1.8)}
          meter.forge=t+5;
          s.stats.custom=(s.stats.custom||0)+1;
          s.text=forgeName(combo);s.textTime=1;
          s.fx.push({type:'ring',x:h.x,y:h.y,radius:54,life:.34,left:.34});
        }
      }
      // Separate lockouts prevent a quick basic attack consuming a skill's effect.
      const track='tick'+kind;
      if(t<(meter[track]||0))return amount+add;
      meter[track]=t+1;
      if(r.strike>=3&&heavy)b.armor=Math.max(b.armor,3.1);
      if(r.focus>=3&&skill)h.energy=Math.min(100,h.energy+4);
      if(r.survive>=3&&heavy)h.shield=Math.max(h.shield,.9);
      if(r.strike>=5&&b.hp<=b.max*.33)add+=Math.round(amount*.17);
      if(r.focus>=5&&skill)h.skill=Math.max(0,h.skill-.6);
      if(r.survive>=5&&h.hp<h.max*.45&&t>=(meter.lastHeal||0)){
        meter.lastHeal=t+10;recover(8);
      }
      if(t<meter.next)return amount+add;
      const exposed=['warn','stun','charge'].includes(b.state);
      const q=m.cast({base:exposed?21:12,heavy:exposed,hp:h.hp,low:h.hp*2<=h.max,lost:h.max-h.hp,
        max:b.max,foe:b.hp,sp:Math.min(3,Math.ceil(h.energy/34)),alone:!s.allies.some(a=>a.hp>0),
        prevHp:meter.previous,prevSp:Math.min(3,Math.ceil(meter.energy/34))});
      meter.next=t+8-.5*evolution;meter.previous=h.hp;meter.energy=h.energy;
      if(q.next)meter.stored=Math.round(q.next*.75);
      if(q.sp)h.energy=clamp(h.energy+q.sp*7,0,100);
      if(q.ward||q.block)h.shield=Math.max(h.shield,Math.min(2.3,((q.block||0)+(q.ward||0))*.11));
      if(q.sacrifice)h.hp=Math.max(1,h.hp-q.sacrifice);
      if(q.heal)recover(Math.min(12,q.heal*.5));
      if(q.dot){if(!b.burn)b.tickBurn=1;b.burn=Math.max(b.burn,3.01)}
      const title=m.ult;
      s.fx.push({type:'ring',x:b.x,y:b.y,radius:90,life:.42,left:.42});
      s.text=title;s.textTime=1;
      s.stats.resonances=(s.stats.resonances||0)+1;
      return amount+add+Math.round((q.hit||0)*.86+rings);
    }
  }

  const explanations=[
    ['普攻和重击每阶增伤 6%','重击破甲延至 3.1 秒','对体力不满三分之一的敌人追加 17% 伤害'],
    ['魂技每阶增伤 6%，每秒多回 0.5 魂力','魂技命中回 4 魂力','魂技命中缩短冷却 0.6 秒'],
    ['每阶额外减伤 4%','重击命中获 0.9 秒护盾','体力低于 45% 时命中回复 8 点，每 10 秒一次']
  ];
  const tabs=['战法','战技树','魂环','阵容','战绩','自创','图鉴'];
  function skillSummary(m){
    const q=m.cast({base:21,heavy:true,hp:50,low:true,lost:50,max:100,foe:22,sp:3,alone:true,prevHp:65,prevSp:3});
    const labels=['追伤 '+Math.round(.86*(q.hit||0))];
    if(q.heal)labels.push('回体 '+Math.round(Math.min(12,q.heal*.5)));
    if(q.next)labels.push('下击 +'+Math.round(.75*q.next));
    if(q.sp)labels.push('魂力 '+(q.sp>0?'+':'')+q.sp*7);
    if(q.block||q.ward)labels.push('护盾 '+Math.min(2.3,((q.block||0)+(q.ward||0))*.11).toFixed(1)+' 秒');
    if(q.dot)labels.push('灼烧 3 秒');
    if(q.sacrifice)labels.push('体力 −'+q.sacrifice);
    return labels.join(' · ');
  }
  function open(back){
    if(!state)return;
    if(!state.weapon&&!state.birth?.spirit&&!state.awakened&&typeof awaken==='function')return awaken(()=>open(back));
    const p=state,m=selected(p);
    const d=JSON.parse(JSON.stringify(read(p)));
    const preview={...p,build22:d,front:{...p.front,crew:group(p,d)}};
    const crew=preview.front.crew;
    const slots=sockets(preview,m),styles=allowed(preview,d,m),points=budget(p,d);
    for(const a of d.pages){
      if(!styles.has(a.style))a.style=school(m);
      if(!slots.some(slot=>slot.id===a.passive))a.passive=0;
      if(total(a.r)>points)a.r=[0,0,0];
    }
    let query='',previewMyth=m;
    let tab=0,focus=0,member=crew[0]??teamIds.findIndex((_,i)=>!absence(p,i));
    if(member<0)member=0;
    mode='dialog';syncMode();overlay.hidden=false;
    const root=document.createElement('section');
    root.className='b22';root.setAttribute('aria-label','即时战斗配置');
    overlay.replaceChildren(root);
    const btn=(key,html,on=false,disabled=false,cls='')=>'<button type="button" data-b22="'+key+'" class="'+cls+'" '+(on?'aria-pressed="true"':'')+(disabled?' disabled':'')+'>'+html+'</button>';
    const header=(left,right)=>'<div class="b22-title"><strong>'+left+'</strong><small>'+right+'</small></div>';
    function draw(){
      const c=bridge22.bonuses(preview,config(preview)),a=d.pages[d.slot],v=a.r;
      const style=action22.styles[c.style],node=school(m),progress=rank(d.mastery[a.style]);
      const pointsFree=points-total(v);
      const passive=passives.indexOf(c.passive);
      const note=d.pages.map((page,i)=>btn('slot:'+i,['甲','乙'][i]+' · '+names[page.style],d.slot===i)).join('');
      const shown=tab===6?previewMyth:m;
      const visual='<div class="b22-art" style="--art:url('+shown.pic+')"><div><small>'+shown.group+' · '+(tab===6?'图鉴':ringCount(p)+' 环')+'</small><h2>'+shown.name+'</h2></div><div class="b22-footnote"><span>'+(tab===6?names[school(shown)]+'　'+effects[innate(shown)]:style.name+'　'+effects[passive])+'</span><small>'+(tab===6?shown.ult:'熟练 '+progress+' 阶 · '+(d.mastery[a.style]||0)+' 胜')+'</small></div></div>';
      let panel='',status='';
      if(tab===0){
        const [strong,weak]=matchups[c.style];
        const choices=keys.map((k,i)=>btn('style:'+i,'<strong>'+names[i]+'</strong><small>'+(styles.has(i)?action22.styles[k].art:'尚未解锁')+'</small>',a.style===i,!styles.has(i),i===node?'b22-native':'')).join('');
        panel=header(style.art,'耗魂 '+style.cost+'　冷却 '+(style.delay*c.cooldown).toFixed(1)+' 秒')+
          '<p>'+style.guide+'</p><div class="b22-six">'+choices+'</div>'+
          '<p class="b22-line">克制 · '+shortNames[strong]+' +16%　受制 · '+shortNames[weak]+' −8%　｜　本命 '+names[node]+' 增伤减冷却</p>';
        status=styles.size===6?'克制在敌人蓄力、冲锋、眩晕和收招时生效':'累计获胜 4 场或三环解锁全部战法';
      } else if(tab===1){
        const rows=v.map((level,k)=>'<div class="b22-track" data-lit="'+(focus===k)+'">'+btn('track:'+k,tracks[k]+' '+level,focus===k)+
          '<div>'+ranks[k].map((name,i)=>btn('rank:'+k+':'+i,name,i<level,i>=level&&i-level+1>pointsFree)).join('')+'</div></div>').join('');
        panel=header('余 '+pointsFree+' / '+points+' 点','点选目标阶数，重复点可退一阶')+
          '<div class="b22-tree">'+rows+'</div><div class="b22-exp"><div>'+explanations[focus].map((t,i)=>'<p class="'+(v[focus]>=[1,3,5][i]?'is-owned':'')+'">'+[1,3,5][i]+' 阶　'+t+'</p>').join('')+'</div>'+btn('clear','重配')+'</div>';
        status='同类命中增益每秒最多一次 · 免费重配';
      } else if(tab===2){
        const items=slots.map(slot=>btn('socket:'+slot.id,'<strong>'+effects[slot.passive]+'</strong><small>'+slot.caption+' · '+slot.source+'</small>',slot.id===a.passive,false,'b22-gem')).join('');
        const twin=c.second?'<p>副魂 · '+safeText(c.secondSpirit)+'　'+action22.styles[c.second].name+' / '+effects[passives.indexOf(c.secondPassive)]+'</p>':'';
        panel=header('被动 · '+effects[passive],'单选生效')+'<p>'+details[passive]+'</p><div class="b22-rings">'+items+'</div>'+
          '<p class="b22-line">'+m.ult+' · 开战 4 秒后命中触发，间隔 '+(8-.5*(p.years?.evolve||[]).filter(Boolean).length)+' 秒。</p>'+twin;
        status='满魂施技开领域 4 秒 · 近敌增伤 30%，队友减伤 30%';
      } else if(tab===3){
        const availability=absence(p,member),inTeam=crew.includes(member),trained=rank(d.practice[member]);
        const alter=[0,2,3,4][member],bond=trust(p,member);
        const team=teamIds.map((id,i)=>btn('member:'+i,'<img src="ink-'+(12+i)+'.webp" alt=""><span>'+teamNames[i]+'<small>'+(absence(p,i)||(crew.includes(i)?'出战':'待命'))+'</small></span>',i===member,false,'b22-friend')).join('');
        const charms=['本职 · '+names[teamRoles[member]],trained?'变招 · '+names[alter]:'变招 · 1 胜',trained>=2?'强攻 · +8%':'强攻 · 4 胜'].map((label,k)=>btn('charm:'+k,label,d.charms[member]===k,!!availability||trained<k)).join('');
        panel='<div class="b22-teams">'+team+'</div>'+
          '<div class="b22-exp"><div><strong>'+teamArts[member]+' · '+(availability||'磨合 '+d.practice[member]+' 胜')+'</strong><p>信赖 '+bond+'/4　'+(bond>=3?'已激活':'达到 3 解锁')+bonus[member][0]+' · '+bonus[member][1]+'</p></div>'+
          btn('crew',availability||(inTeam?'暂离阵容':crew.length===2?'已满员':'邀请出战'),!availability&&inTeam,!!availability||(!inTeam&&crew.length>=2))+'</div>'+
          '<div class="b22-trio">'+charms+'</div><div class="b22-orders"><small>开场指令</small>'+commands.map((label,i)=>btn('order:'+i,label,d.command===i)).join('')+'</div>';
        status=availability==='未结识'?'可在月渡镇的酒馆结识同伴':'出战 '+crew.length+'/2 · 甲乙共用阵容和指令';
      } else if(tab===5){
        const current=a.combo||[1,0,0];
        const groups=forging.map((list,i)=>'<div class="b22-compose"><small>'+['起手','效果','代价'][i]+'</small>'+list.map((name,j)=>btn('mix:'+i+':'+j,name,current[i]===j)).join('')+'</div>').join('');
        panel=header(forgeName(current),a.combo?'已选用 · 冷却 5 秒':'未装备 · 自由组合')+groups+
          '<div class="b22-exp"><p>'+current.map((n,i)=>forgeNotes[i][n]).join('，')+'。</p>'+btn('formula',a.combo?'卸下':'装备',!!a.combo)+'</div>';
        status='点选任意部件即装备，条件满足时自动发动';
      } else if(tab===6){
        panel='<input type="search" class="b22-search" maxlength="24" aria-label="搜索武魂与招式" placeholder="搜索武魂、招式或战法" value="'+safeText(query)+'">'+
          '<div class="b22-results" aria-label="搜索结果"></div>'+
          '<div class="b22-exp"><div><strong>'+shown.name+' · '+shown.ult+'</strong><p>'+skillSummary(shown)+'</p><p>'+effects[innate(shown)]+' · '+details[innate(shown)]+'</p></div></div>';
        status='绝技示例 · 自身体力 50%，敌人残血蓄力，独战满魂';
      } else {
        const progress=thresholds.find(x=>d.xp<x),values=[
          ['胜场',d.wins],['击退',d.records[0]],['招架',d.records[1]],['精准闪避',d.records[2]]
        ];
        panel=header('战技经验 '+d.xp,points<10&&progress?'再得 '+(progress-d.xp)+' 经验 +1 点':'经验点数已获满')+
          '<div class="b22-counters">'+values.map(([label,n])=>'<div><strong>'+n+'</strong><small>'+label+'</small></div>').join('')+'</div>'+
          '<div class="b22-mastery">'+names.map((name,k)=>'<div><span>'+name+' · '+d.mastery[k]+' 胜</span><i style="--rank:'+rank(d.mastery[k])*20+'%"></i></div>').join('')+'</div>'+
          '<p class="b22-line">每种战法在 1、4、9、16、25 胜时各增伤 1.2%。</p>';
        status='新魂环和战技经验可增加战技点，最多 10 点';
      }
      root.innerHTML='<div class="b22-shell"><div class="b22-top">'+btn('back','‹ 返回')+'<div>'+tabs.map((label,i)=>btn('tab:'+i,label,i===tab)).join('')+'</div></div>'+
        '<div class="b22-body"><div class="b22-left">'+visual+'<div class="b22-stats"><span>体力 <b>'+c.hp+'</b></span><span>魂力 <b>'+c.energy+'</b></span><span>伤害 <b>'+Math.round(c.power*100)+'%</b></span></div><div class="b22-slots">'+note+'</div></div>'+
        '<div class="b22-panel">'+panel+'</div></div><div class="b22-bar"><small>'+status+'</small>'+(tab===6?'':btn('test','试招'))+btn('save','装备并返回',false,false,'b22-go')+'</div></div>';
      if(tab===6){
        const field=root.querySelector('.b22-search');
        const showList=()=>{
          query=field.value;
          const items=myths.all.filter(v=>(v.name+v.ult+v.skill+names[school(v)]+effects[innate(v)]+action22.styles[keys[school(v)]].art).includes(query.trim()));
          root.querySelector('.b22-results').innerHTML=items.map(v=>btn('browse:'+v.index,'<strong>'+v.name+'</strong><small>'+v.ult+'</small>',v===shown)).join('')||'<small>没有找到匹配项</small>';
        };
        field.oninput=showList;showList();
      }
    }
    root.onclick=e=>{
      const node=e.target.closest('[data-b22]');
      if(!node?.isConnected||node.disabled||p!==state)return;
      const [key,s,t]=node.dataset.b22.split(':'),i=Number(s),a=d.pages[d.slot];
      const end=()=>{root.remove();(typeof back==='function'?back:explore)()};
      switch(key){
        case 'back': return end();
        case 'test':{
          if(!valid(d)||bridge22.playing())return;
          const draft=config(preview);
          const oldTab=tab;
          bridge22.run({...draft,kind:'tutorial',variant:'pupil',bossName:'演武木人',title:'试招 · 不计胜负，不消耗资源',
            enemyHp:Math.round(1380*(1+.19*draft.allies.length)),seed:2122,practice:true,field:'notting',
            foeModel:11,limit:65},()=>{
            if(p!==state||!root.isConnected)return;
            tab=oldTab;draw();
            root.querySelector('.b22-bar small').textContent='试招结束，本次改动尚未装备。';
          });
          return
        }
        case 'save':
          if(!valid(d))return;
          p.build22=d;
          if(p.front)p.front.crew=crew.slice();
          writeCheckpoint();return end();
        case 'tab':tab=i;break;
        case 'browse':previewMyth=myths.all[i];break;
        case 'mix':(a.combo??=[1,0,0])[i]=Number(t);break;
        case 'formula':a.combo=a.combo?null:[1,0,0];break;
        case 'slot':d.slot=i;break;
        case 'style':if(styles.has(i))a.style=i;break;
        case 'clear':a.r=[0,0,0];break;
        case 'track':focus=i;break;
        case 'rank':{
          focus=i;
          const z=Number(t)+1;
          const newValue=a.r[i]===z?z-1:z;
          if(total(a.r)-a.r[i]+newValue<=points)a.r[i]=newValue;
          break;
        }
        case 'socket':a.passive=i;break;
        case 'member':member=i;break;
        case 'charm':if(rank(d.practice[member])>=i)d.charms[member]=i;break;
        case 'order':d.command=i;break;
        case 'crew':
          if(absence(p,member))return;
          if(crew.includes(member))crew.splice(crew.indexOf(member),1);
          else if(crew.length<2)crew.push(member);
          d.solo=!crew.length;break;
      }
      const scroll=root.querySelector('.b22-panel').scrollTop;
      const resultScroll=root.querySelector('.b22-results')?.scrollTop;
      draw();
      if(key==='browse')root.querySelector('.b22-results').scrollTop=resultScroll;
      if(key!=='tab')root.querySelector('.b22-panel').scrollTop=scroll;
    };
    draw();
  }
  return {open,config,valid,reward,school,innate,sockets,budget,allowed,newData};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=build22;
