'use strict';
// Pure, fixed-rate encounter engine. The renderer owns clocks, audio, DOM and rewards.
// Positions are feet on the same 1000 x 460 plane used for telegraphs and collision.
const action22 = (() => {
  const step=1/60, clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
  const num=(n,f,min,max)=>Number.isFinite(n)?clamp(n,min,max):f;
  const int=(n,f,min,max)=>Math.round(num(n,f,min,max));
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const angle=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x);
  const offset=(p,t,d)=>({x:p.x+Math.cos(t)*d,y:p.y+Math.sin(t)*d});
  const styles={
    break:{name:'破阵',art:'惊雷破',reach:238,delay:4.05,cost:38,range:160,speed:209,rate:.34,damage:16,
      guide:'敌人蓄力时突进打断。贴身连击，眩晕期间伤害提高。'},
    shadow:{name:'绕后',art:'掠影',reach:290,delay:3.65,cost:39,range:152,speed:243,rate:.26,damage:11,
      guide:'普攻叠三印，等对手蓄力或收招时穿身引爆。先绕背更强。'},
    guard:{name:'铁卫',art:'镜澜',reach:285,delay:5,cost:40,range:170,speed:188,rate:.39,damage:18,
      guide:'迎击前张开镜盾，反弹一次攻击。贴身格挡后松手重击。'},
    ranged:{name:'御弦',art:'逐星矢',reach:480,delay:4.2,cost:44,range:420,speed:209,rate:.39,damage:16,
      guide:'保持距离射击。对准敌群射出五支可穿透的灵矢。'},
    heal:{name:'灵愈',art:'归春',reach:390,delay:6.3,cost:52,range:335,speed:199,rate:.37,damage:15,
      guide:'回复全体队员，向周围的敌人反击。留意队友血量。'},
    bind:{name:'控场',art:'缚星阵',reach:335,delay:5.35,cost:46,range:278,speed:209,rate:.36,damage:15,
      guide:'定住目标附近的敌人，打断蓄力。束缚时追击更强。'}
  };
  const moves={rush:{name:'踏月冲锋',hold:1.29},wave:{name:'霜潮散射',hold:1.19},quake:{name:'裂地重踏',hold:1.32},fall:{name:'落星追踪',hold:1.25}};
  const kinds={tutorial:[265,.58],normal:[675,.88],elite:[1230,1],boss:[2350,1.1]};
  const levels={easy:[.78,.65,.24],normal:[1,1,0],hard:[1.22,1.15,-.11]};
  const has=(obj,k)=>Object.prototype.hasOwnProperty.call(obj,k);
  const passives=['leech','burn','frost','thorns','crit','regen'];
  function random(s){
    s.seed=(Math.imul(1664525,s.seed)+1013904223)>>>0;
    return s.seed/4294967296;
  }
  const behind=(s,b=s.boss)=>Math.cos(angle(b,s.hero)-b.angle)<-.42;
  function nearest(p,list,fallback){
    let best=fallback,near=Infinity;
    for(const u of list)if(u.hp>0){
      const d=distance(u,p);if(d<near){near=d;best=u}
    }
    return best;
  }
  const target=s=>nearest(s.hero,s.enemies,s.boss);
  function configure(s) {
    const kit=styles[s.style];
    s.range=kit.range*s.reach;
    s.delay=kit.delay*s.cooldown;
    s.cost=kit.cost;
  }
  const variants={
    shield:'正面有盾 · 重击或弹反破盾',
    hunter:'二连冲锋 · 横移躲开',
    surge:'双重潮汐 · 留意第二波',
    mirror:'落星结束 · 灵狐移至残影',
    pupil:'移动一段或用魂技解封',
    rubble:'落石成列 · 横移出圈'
  };
  function lesson(s){
    if(s.variant!=='pupil'||s.passed)return;
    s.passed=true;s.variantCue='已解封 · 击败木人';
    emit(s,'ring',s.boss,.56,{radius:91});event(s,'guard');
    hint(s,'木印已破 · 继续进攻',1.3);
  }
  function crack(s,b){
    if(s.variant!=='shield'||b.id!==0||!b.hp)return;
    if(b.plated){
      emit(s,'spark',b,.32,{critical:true});event(s,'guard');
      hint(s,'盾已破 · 近身追击',1.15);
    }
    b.plated=false;b.armor=Math.max(b.armor,3.6);
  }
  function clearEcho(s){
    s.boss.mirrored=false;s.echo=null;
  }
  function create(c={}){
    if(typeof c==='string')c={style:c};
    const style=has(styles,c.style)?c.style:'break';
    const second=has(styles,c.second)&&c.second!==style?c.second:'';
    const kind=has(kinds,c.kind)?c.kind:'normal';
    const difficulty=has(levels,c.difficulty)?c.difficulty:'normal';
    const [base,scale]=kinds[kind], [tank,strength,grace]=levels[difficulty];
    const max=int(c.hp,100,20,50000), count=int(c.count,1,1,3), talents={};
    for(const k of ['strike','focus','survive'])talents[k]=int(c.talents?.[k],0,0,5);
    const variant=has(variants,c.variant)?c.variant:'';
    const disciplined=c.discipline===true&&kind!=='tutorial'&&difficulty!=='easy';
    const veteran=difficulty!=='easy'&&(kind==='boss'||kind==='elite'||disciplined);
    const hero={x:303,y:244,hp:max,max,name:c.name||'行者',model:int(c.model,16,0,19),angle:0,fire:0,skill:0,dodge:0,dash:0,immune:0,combo:0,
      charge:0,guard:false,domain:0,shield:0,energy:num(c.energy,70,0,100),swap:0,swing:0,hurt:0,action:'idle',chain:0,windup:null,exhausted:false,block:0,mirror:0,stored:0};
    const allies=(Array.isArray(c.allies)?c.allies:[]).slice(0,2).map((val,i)=>{
      const a=typeof val==='string'?{name:val}:val||{};
      const role=['heal','guard','ranged','break'].includes(a.role)?a.role:'break';
      const hp=Math.round(max*(role==='guard'?1.15:.8));
      return {id:i+1,x:205,y:i?307:185,hp,max:hp,name:a.name||'同伴',model:int(a.model,4+i,0,19),role,angle:0,swing:0,hurt:0,immune:0,fire:.8+i*.4,skill:2.8+i,power:num(a.power,1,.1,6)};
    });
    const hp=Math.round(num(c.enemyHp,base,1,500000)*tank);
    const enemies=Array.from({length:count},(_,i)=>{
      const max=Math.max(1,Math.round(i?hp*(kind==='boss'?.38:.56):hp));
      const wait=kind==='tutorial'?2:1.38;
      return {id:i,x:i?746:646,y:[226,321,153][i],hp:max,max,name:c.enemyNames?.[i]||(i?['','游哨','弓卫'][i]:c.bossName||'霜灯灵狐'),
        angle:Math.PI,state:'stalk',left:wait+i*.74,duration:wait+i*.74,attack:'',index:0,marks:0,falls:[],phase:1,hit:0,slow:0,burn:0,tickBurn:0,
        plated:!i&&variant==='shield',mirrored:false,reprisal:false,threshold:0,resist:0,chain:false,focus:0,knockX:0,knockY:0,armor:0,range:i===2?245:109,deck:[]};
    });
    const s={kind,difficulty,style,second,variant,veteran,disciplined,variantCue:variants[variant]||'',passed:false,walked:0,echo:null,passive:passives.includes(c.passive)?c.passive:'',secondPassive:passives.includes(c.secondPassive)?c.secondPassive:'',
      talents,power:num(c.power,1,.15,12),defense:num(c.defense,0,0,.6),cooldown:num(c.cooldown,1,.7,1.3),reach:num(c.reach,1,.8,1.3),
      strength:scale*strength,grace:grace+(kind==='tutorial'?.36:0),seed:int(c.seed,111,0,4294967295),age:0,elapsed:0,limit:num(c.limit,180,1,900),
      proc:typeof c.proc==='function'?c.proc:null,procAt:0,procEveryHit:c.procEveryHit===true,phase:1,end:'',hero,practice:kind==='tutorial'||difficulty==='easy',camp:{x:hero.x,y:hero.y,time:0},boss:enemies[0],enemies,allies,team:[hero,...allies],command:int(c.command,0,0,2),
      shots:[],fx:[],event:[],falls:enemies[0].falls,text:'',textTime:0,shake:0,freeze:0,buffer:{},timer:0,regen:0,
      obstacles:c.obstacles?[{x:466,y:158,r:31},{x:575,y:346,r:33}]:[],
      stats:{breaks:0,backs:0,dodges:0,hits:0,missed:0,hitsTaken:0,last:'',perfect:0,parries:0,damage:0,healing:0,defeated:0,playerHits:0,domains:0,links:0,skills:0,heavies:0}};
    configure(s);return s;
  }
  function bound(p,npc=false) {
    p.y=clamp(p.y,npc?135:113,npc?376:411);
    const inset=Math.max(0,p.y-265)*1.08;
    p.x=clamp(p.x,(npc?93:75)+inset,(npc?898:923)-inset*1.2);
  }
  function unstick(s,p,rad,npc=false){
    bound(p,npc);
    for(const rock of s.obstacles)if(distance(p,rock)<rad+rock.r){
      Object.assign(p,offset(rock,angle(rock,p),rock.r+rad));bound(p,npc);
    }
  }
  // Obstacle clipping uses the same radius as the moving unit. Stops linear rushes at cover.
  function clip(s,p,q,radius){
    let len=distance(p,q),ret=q;if(!len)return ret;
    const dx=(q.x-p.x)/len,dy=(q.y-p.y)/len;
    for(const o of s.obstacles){
      const x=o.x-p.x,y=o.y-p.y,along=x*dx+y*dy,away=x*dy-y*dx,r=o.r+radius;
      if(along<=0||Math.abs(away)>=r)continue;
      const impact=Math.max(0,along-Math.sqrt(r*r-away*away)-.25);
      if(impact<len){len=impact;ret={x:p.x+dx*len,y:p.y+dy*len}}
    }
    return ret;
  }
  function walk(s,p,q,d,r,npc=false){
    if(d<=0)return;
    let a=angle(p,q);
    for(const o of s.obstacles){
      if(distance(p,o)>o.r+r+40)continue;
      const diff=angle(p,o)-a;
      if(Math.cos(diff)>0&&Math.abs(Math.sin(diff))*distance(p,o)<r+o.r+2)
        a=angle(p,o)+(Math.sin(diff)>0?-1:1)*Math.PI*.45;
    }
    Object.assign(p,offset(p,a,Math.min(d,distance(p,q))));unstick(s,p,r,npc);
  }
  const emit=(s,type,p,life,extra={})=>s.fx.push({type,x:p.x,y:p.y,life,left:life,...extra});
  function event(s,key){if(s.event.length<32)s.event.push(key)}
  function hint(s,msg,d=.88){s.text=msg;s.textTime=d}
  function setState(b,state,time){
    b.state=state;b.left=b.duration=time;
    if(state!=='warn')b.falls.length=0;
  }
  function pauseHit(s,weight){
    s.shake=Math.max(s.shake,weight);
    s.freeze=Math.max(s.freeze,weight>.8?.066:weight>.4?.033:0);
  }
  function heal(s,u,n){
    if(!u.hp||u.hp===u.max)return;
    n=Math.min(u.max-u.hp,Math.round(n));
    if(n<=0)return;
    u.hp+=n;s.stats.healing+=n;
    emit(s,'number',u,.62,{label:'+'+n,heal:true});event(s,'heal');
  }
  function gain(s,n){s.hero.energy=clamp(s.hero.energy+n,0,100)}
  function hit(s,b,raw,type,critical=false,from=s.hero){
    if(!b.hp||s.end||raw<=0)return;
    const basic=type==='light'||type==='heavy',player=basic||type==='skill';
    if(player){
      s.stats.playerHits++;
      if(s.passive==='crit'&&s.stats.playerHits%5===0){raw*=1.5;critical=true}
      if(s.passive==='burn'){if(!b.burn)b.tickBurn=1;b.burn=3.01}
      if(s.passive==='leech'&&s.stats.playerHits%3===0)heal(s,s.hero,2);
      if(s.passive==='frost')b.slow=Math.max(b.slow,1.5);
      if(basic)gain(s,type==='heavy'?10:3);
      raw*=s.power*(1+.06*(basic?s.talents.strike:s.talents.focus));
      if(b.armor>0)raw*=1.18;
      if(s.hero.domain>0&&distance(s.hero,b)<=220)raw*=1.3;
      if(s.proc&&s.age>=s.procAt){
        s.procAt=s.age+(s.procEveryHit?0:60);
        const h=s.hero,oldHP=h.hp,oldEnergy=h.energy,oldHeal=s.stats.healing;
        const value=s.proc(s,b,raw,type==='light'?'basic':type);
        raw=num(value,raw,1,raw*5);
        h.hp=int(h.hp,oldHP,1,h.max);h.energy=num(h.energy,oldEnergy,0,100);
        if(h.hp>oldHP&&oldHeal===s.stats.healing){s.stats.healing+=h.hp-oldHP;emit(s,'number',h,.52,{label:'+'+(h.hp-oldHP),heal:true})}
      }
      if(type==='heavy'){b.armor=Math.max(2.25,b.armor);s.stats.heavies++}
    }
    if(b.plated&&type==='heavy')crack(s,b);
    if(b.plated&&b.armor<=0&&type!=='burn'&&Math.cos(angle(b,from)-b.angle)>-.18)raw*=.56;
    if(s.disciplined&&s.kind==='normal'&&b.reprisal&&b.state==='warn')raw*=.34;
    const locked=b===s.boss&&s.variant==='pupil'&&!s.passed;
    const amount=Math.min(b.hp-(locked?1:0),Math.max(1,Math.round(raw)));
    if(locked&&b.hp<=amount+1){
      s.variantCue='拖摇杆走几步或点闪避';
      if(s.textTime<=0)hint(s,'木印未解 · 点闪避再攻击');
      if(!amount)return;
    }
    b.hp-=amount;b.hit=.15;s.stats.hits++;s.stats.damage+=amount;
    emit(s,'number',b,.52,{label:String(amount),critical});
    if(type!=='burn')emit(s,'spark',b,.21,{critical});
    if(type==='light'||type==='heavy'){
      event(s,type==='heavy'?'heavy':'claw');
      pauseHit(s,type==='heavy'?.95:critical?.48:.14);
      if((type==='heavy'||critical)&&b.state!=='warn'&&b.state!=='charge'){
        const d=type==='heavy'?27:7,a=angle(from,b);
        b.knockX=d*Math.cos(a);b.knockY=d*Math.sin(a);
      }
    }
    if(!b.hp){
      if(b===s.boss){clearEcho(s);s.variantCue=''}
      b.falls.length=0;s.stats.defeated++;emit(s,'ring',b,.46,{radius:76});
      if(s.enemies.every(e=>!e.hp))s.end='won';
    }
  }
  function armored(s,b){
    return !b.id&&(b.reprisal&&b.state==='warn'||b.resist>0);
  }
  function stun(s,b,d){
    if(s.veteran&&!b.id)b.resist=Math.max(b.resist,d+2.15);
    if(b.reprisal)s.variantCue=variants[s.variant]||'';
    b.reprisal=false;
    if(b.state==='warn'||b.state==='charge')s.stats.breaks++;
    if(b===s.boss){clearEcho(s);crack(s,b)}
    b.chain=false;setState(b,'stun',d);b.knockX=b.knockY=0;
    emit(s,'ring',b,.36,{radius:105});
  }
  function hurt(s,h,b,amount,source){
    if(s.end||!h.hp)return;
    const hero=h===s.hero;
    if(h.immune>0){
      if(hero&&h.dash>0&&!h.avoided){
        h.avoided=true;s.stats.perfect++;h.dodge=Math.min(h.dodge,.74);gain(s,15);
        hint(s,'踏风 · 闪避冷却缩短');event(s,'guard');
      }
      return;
    }
    let damage=amount*s.strength*(b.id?.66:1);
    if(s.hero.domain>0&&distance(s.hero,h)<=220)damage*=.7;
    if(hero){
      const squad=s.allies.some(a=>a.hp&&a.role==='guard'&&distance(h,a)<156);
      damage*=(1-s.defense)*(1-s.talents.survive*.04)*(squad?.8:1);
      const perfect=h.guard&&h.charge<=.225&&!h.block;
      if(perfect||h.mirror>0){
        const reflection=h.mirror>0;
        h.mirror=0;h.immune=.45;h.block=.95;
        lesson(s);s.stats.parries++;gain(s,16);
        const retaliate=b.hp?b:target(s);
        stun(s,retaliate,reflection?1.32:.62);
        hit(s,retaliate,reflection?107:51,'skill',true);
        emit(s,'strike',h,.28,{toX:retaliate.x,toY:retaliate.y});
        event(s,'guard');pauseHit(s,.87);
        hint(s,reflection?'镜盾反伤':'招架反击 · 回魂');return;
      }
      if(h.guard&&h.energy>=8){
        lesson(s);damage*=s.style==='guard'?.18:.36;gain(s,-8);h.block=.45;event(s,'guard');
        hint(s,'格挡 · 松手挥出重击');
      }
      if(h.shield>0)damage*=.53;
    }else if(h.role==='guard')damage*=.64;
    const n=Math.min(h.hp,Math.max(1,Math.round(damage)));
    h.hp-=n;h.immune=hero?.56:.84;h.hurt=.18;
    emit(s,'hurt',h,.5,{label:'−'+n});
    if(hero){
      s.stats.hitsTaken++;s.stats.last=source;h.action='hurt';
      event(s,'hurt');pauseHit(s,.63);
      if(!h.hp){s.end='lost';return}
      if(s.passive==='thorns')hit(s,b,n*.5,'reflect');
    }
  }
  function spawn(s,p,ang,v,dmg,owner,type,critical=false,pierce=false,span=540){
    const friendly=owner<0;
    s.shots.push({...offset(p,ang,9),vx:Math.cos(ang)*v,vy:Math.sin(ang)*v,damage:dmg,owner,type,critical,
      radius:friendly?9:8,ttl:span/v,friendly,pierce,hit:0});
  }
  function projectile(s,p){
    p.ttl-=step;
    if(p.ttl<0||s.end)return false;
    p.x+=p.vx*step;p.y+=p.vy*step;
    if(s.obstacles.some(o=>distance(o,p)<o.r+p.radius)){
      emit(s,'spark',p,.12);return false;
    }
    if(p.friendly){
      for(const b of s.enemies){
        if(!b.hp||(p.hit&(1<<b.id))||distance(p,b)>p.radius+24)continue;
        hit(s,b,p.damage,p.type,p.critical);p.hit|=1<<b.id;
        if(!p.pierce)return false;
      }
    }else{
      for(const u of s.team)if(u.hp&&distance(u,p)<19){
        hurt(s,u,s.enemies[p.owner],p.damage,'wave');return false;
      }
    }
    return p.x>-20&&p.x<1020&&p.y>-20&&p.y<480;
  }
  function attack(s,b,heavy){
    const h=s.hero,kit=styles[s.style];
    if(distance(h,b)>s.range+(heavy?48:0)){
      if(s.textTime<=0)hint(s,'超出射程 · 再靠近些',.48);
      return;
    }
    h.combo=heavy?0:(h.chain?h.combo+1:1);if(h.combo>3)h.combo=1;
    h.chain=.94;h.fire=heavy?.52:kit.rate;
    h.angle=angle(h,b);h.swing=heavy?.36:.24;h.action=heavy?'heavy':'swing';
    h.windup={at:s.age+(heavy?7:4),style:s.style,heavy,ang:h.angle,range:s.range+(heavy?48:0),critical:heavy||h.combo===3};
  }
  function resolve(s,a){
    const h=s.hero,kit=styles[a.style],type=a.heavy?'heavy':'light';
    const n=kit.damage*(a.heavy?3.2:a.critical?1.65:1);
    if(['ranged','heal','bind'].includes(a.style)){
      spawn(s,h,a.ang,665,n,-1,type,a.critical,a.heavy,a.range+30);return;
    }
    let any=false;
    for(const b of s.enemies){
      const d=distance(h,b);
      if(!b.hp||d>a.range+7||Math.cos(angle(h,b)-a.ang)<(a.heavy?-.35:.34)||clip(s,h,b,3)!==b)continue;
      let amount=n;
      if(a.style==='shadow'){b.marks=Math.min(3,b.marks+1);if(behind(s,b))amount*=1.48}
      if(a.style==='break'){
        if(b.state==='stun')amount*=1.55;
        if(d<117)amount+=3;
      }
      if(a.style==='guard'&&a.heavy)amount*=1.38;
      hit(s,b,any?amount*.7:amount,type,a.critical);any=true;
      emit(s,'arc',h,.14,{toX:b.x,toY:b.y,critical:a.critical});
    }
    if(!any)s.stats.missed++;
  }
  function ready(s){
    const b=target(s),h=s.hero,kit=styles[s.style];
    if(s.end||h.skill>0||h.dash>0||h.energy<kit.cost)return false;
    if(armored(s,b)&&(s.style==='break'||s.style==='bind'))return false;
    if(s.style==='heal')return s.team.some(u=>u.hp&&u.hp<u.max*.84);
    if(distance(h,b)>kit.reach)return false;
    switch(s.style){
      case 'break':return b.state==='warn'||b.state==='charge';
      case 'shadow':return b.marks===3&&['warn','recover','stun'].includes(b.state);
      case 'guard':return b.state==='warn'||b.state==='charge'||s.shots.some(p=>!p.friendly&&distance(h,p)<125);
      case 'bind':return b.state==='warn'||s.enemies.filter(e=>e.hp&&distance(b,e)<170).length>=2;
      default:return true;
    }
  }
  function power(s,b){
    const h=s.hero,kit=styles[s.style];
    if(h.skill>0||h.dash>0)return;
    if(h.energy<kit.cost){hint(s,'魂力不足 · 普攻回魂');return}
    if(s.style!=='heal'&&distance(h,b)>kit.reach){hint(s,'目标太远 · 再靠近些');return}
    if(s.style==='shadow'&&!b.marks){hint(s,'先用普攻挂印');return}
    if(['break','shadow','ranged'].includes(s.style)&&clip(s,h,b,4)!==b){hint(s,'前方有掩体');return}
    const from={x:h.x,y:h.y},a=angle(b,h),charged=['warn','charge'].includes(b.state)&&!armored(s,b);
    h.angle=angle(h,b);h.swing=.32;h.action='skill';h.windup=null;h.chain=0;h.fire=.18;
    lesson(s);
    const awaken=h.energy>=100;
    h.skill=s.delay;gain(s,awaken?-100:-kit.cost);s.stats.skills++;
    if(awaken){h.domain=4;s.stats.domains++}
    switch(s.style){
      case 'break':
        if(s.practice||charged){
          Object.assign(h,offset(b,a,66));unstick(s,h,16);
        }
        if(charged){
          stun(s,b,1.45);hit(s,b,118,'skill',true);hint(s,'打断成功 · 近身追击',1.2);
        }else{
          hit(s,b,s.practice?44:22,'skill');
          hint(s,armored(s,b)?'霸体 · 闪出红圈或招架':'蓄力时打断更强');
        }
        if(s.practice||charged)h.immune=Math.max(h.immune,.29);
        break;
      case 'shadow':{
        const flanked=behind(s,b);
        Object.assign(h,offset(b,flanked?a:a+Math.PI,83));unstick(s,h,16);
        const bonus=behind(s,b)&&['warn','recover','stun'].includes(b.state);
        const n=b.marks;b.marks=0;
        hit(s,b,12+n*(bonus?31:13)+(bonus&&n===3?33:0)+(bonus&&flanked?25:0),'skill',bonus);
        if(bonus){s.stats.backs++;hint(s,flanked?'背后起手 · 追加伤害':'背击 · '+n+' 印引爆')}
        else hint(s,'等对手蓄力再绕后');
        h.immune=Math.max(h.immune,.32);
        break;
      }
      case 'guard':
        h.shield=2.75;h.mirror=1.73;
        hit(s,b,51,'skill');hint(s,'镜盾 · 迎击反弹');break;
      case 'ranged':
        for(let i=-2;i<=2;i++)spawn(s,h,h.angle+i*.095,740,i?26:60,-1,'skill',!i,true,525);
        hint(s,'灵矢贯穿');break;
      case 'heal':
        for(const u of s.team)heal(s,u,u.max*.18*(1+s.talents.focus*.06));
        for(const e of s.enemies)if(e.hp&&distance(e,h)<=kit.reach)hit(s,e,86,'skill');
        emit(s,'ring',h,.56,{radius:155});hint(s,'归春 · 群体治疗');break;
      case 'bind':
        for(const e of s.enemies)if(e.hp&&distance(e,b)<170){
          if(!armored(s,e))stun(s,e,e.id?2.3:1.57);
          e.slow=3.6;e.armor=Math.max(2.2,e.armor);hit(s,e,84,'skill',true)
        }
        emit(s,'ring',b,.57,{radius:170});hint(s,b.state==='stun'?'定身 · 护甲已破':'霸体 · 仅破甲');break;
    }
    h.angle=angle(h,b);
    const to=distance(from,h)>10?h:b;
    emit(s,'strike',from,.32,{toX:to.x,toY:to.y});emit(s,'ring',b,.4,{radius:113});
    if(awaken){
      emit(s,'ring',h,.68,{radius:220});
      let linked=false;
      for(const u of s.allies){
        if(!u.hp||s.end)continue;
        const foe=target(s);
        u.swing=.3;u.angle=angle(u,foe);
        emit(s,'strike',u,.55,{toX:foe.x,toY:foe.y});
        hit(s,foe,(u.role==='heal'?30:44)*u.power,'ally',true,u);
        if(u.role==='heal')heal(s,h,h.max*.055);
        if(u.role==='guard')h.shield=Math.max(h.shield,1.3);
        if(u.role==='break')foe.armor=Math.max(foe.armor,2.2);
        linked=true;
      }
      if(linked)s.stats.links++;
      hint(s,linked?'领域展开 · 队友合击':'武魂附体 · 领域展开',1.55);
    }
    event(s,'power');pauseHit(s,awaken?.99:.77);
  }
  // Each enemy draws without replacement from a shuffled set. Both the shape and
  // the locked point are captured once at the start of the windup.
  const quakeRadius=phase=>137+phase*9;
  function rays(s,b=s.boss){
    const n=b.id?2:1+b.phase;
    const gap=!b.id&&s.variant==='surge'&&b.chain?.16:0;
    return Array.from({length:n*2+1},(_,i)=>b.angle+(i-n)*.32+gap);
  }
  function pick(s,b,aim){
    const opening=!b.id&&{hunter:'rush',surge:'wave',mirror:'fall',rubble:'fall',shield:'quake'}[s.variant];
    if(opening&&b.index%2===0){
      b.index++;return opening
    }
    if(s.kind==='tutorial')return ['rush','quake','fall'][b.index++%3];
    if(!b.deck.length){
      b.deck=b.id===2?['wave','fall','wave']:b.id===1?['rush','quake','rush']:['rush','wave','quake','fall'];
      if(s.kind==='boss'&&b.phase>=2)b.deck.push('fall','rush');
      if(opening)b.deck=b.deck.filter(key=>key!==opening);
      for(let i=b.deck.length-1;i>0;i--){
        const j=Math.floor(random(s)*(i+1));
        [b.deck[i],b.deck[j]]=[b.deck[j],b.deck[i]];
      }
    }
    let n=b.deck.findIndex(k=>k!==b.attack&&(k!=='quake'||distance(b,aim)<216));
    if(n<0)n=0;
    const key=b.deck.splice(n,1)[0];b.index++;
    return key==='quake'&&distance(b,aim)>216?'fall':key;
  }
  // One counter per health breakpoint. Its locked footprints stay visible and
  // cannot be canceled by another control skill. A sidestep, timely guard, or dash
  // always works. The six outer circles leave the centre covered, not a false gap.
  function counter(s,b){
    if(!s.veteran||b.id)return false;
    const values=s.kind==='boss'?[.77,.47,.19]:s.kind==='elite'?[.56]:[.70,.30];
    if(b.threshold>=values.length||b.hp/b.max>values[b.threshold])return false;
    b.threshold++;b.chain=false;b.tracked=false;b.reprisal=true;
    b.attack='fall';b.angle=angle(b,s.hero);b.mirrored=false;s.echo=null;
    b.knockX=b.knockY=0;
    setState(b,'warn',(s.kind==='normal'?1.5:1.28)+s.grace);
    const p=s.hero;b.falls.length=0;
    b.falls.push({x:p.x,y:p.y});
    for(let i=0;i<(s.kind==='normal'?3:6);i++)b.falls.push(offset(p,i*(s.kind==='normal'?Math.PI*2/3:Math.PI/3),96));
    s.variantCue='反击阵 · 闪避或招架';
    hint(s,'反击阵 · 闪出红圈或招架',1.32);event(s,'warn');
    return true;
  }
  function prepare(s,b,aim,chain=false){
    b.chain=chain;
    b.tracked=!chain&&!b.id&&s.kind!=='tutorial'&&s.camp.time>=4;
    if(chain){
      b.attack=s.variant==='surge'?'wave':'rush';
      aim=s.hero;
      hint(s,b.attack==='wave'?'回潮 · 穿过夹缝':'折返冲锋 · 向侧面移动',.9);
    }else if(b.tracked){
      aim=s.hero;b.attack='fall';b.index++;
      hint(s,'追魂落星 · 离开脚下的红圈',1.5);
    }else b.attack=pick(s,b,aim);
    b.angle=angle(b,aim);
    const time=(chain?(s.variant==='surge'?1.34:1.02):moves[b.attack].hold)-(b.phase-1)*(chain?.055:.115)+s.grace+(b.id?.16:0);
    if(!b.id&&s.variant==='rubble'&&b.attack==='fall')s.variantCue='落石成列 · 向两侧走';
    setState(b,'warn',time);
    if(b.attack==='rush'){
      const q=offset(b,b.angle,distance(b,aim)+89);
      bound(q,true);b.target=clip(s,b,q,23);
    }else if(b.attack==='fall'){
      b.falls.length=0;b.falls.push({x:aim.x,y:aim.y});
      if(!b.id&&!b.tracked&&s.variant==='rubble'){
        // A vertical fault through the locked point always leaves a horizontal exit.
        for(const sign of [-1,1])for(const gap of [100,200,300]){
          const y=aim.y+sign*gap;
          if(y>75&&y<450)b.falls.push({x:aim.x,y});
        }
        return event(s,'warn');
      }
      if(!b.id&&!b.tracked&&s.variant==='mirror'){
        const echo=offset(aim,b.angle,124);
        unstick(s,echo,23,true);
        // A player close to the edge still sees a distinct future landing point.
        if(distance(echo,aim)<81||distance(echo,b)<100){
          echo.x=aim.x+(aim.x>500?-155:155);echo.y=aim.y+(aim.y>235?-62:62);
          unstick(s,echo,23,true);
        }
        s.echo={...echo,angle:angle(echo,aim)};b.mirrored=true;b.falls.push({...echo});
        return event(s,'warn');
      }
      const count=b.tracked||b.id||s.kind==='tutorial'?0:b.phase;
      for(let k=0;k<count;k++){
        const p=offset(aim,b.angle+Math.PI/2+k*2.15,115);
        bound(p);b.falls.push(p);
      }
    }
    event(s,'warn');
  }
  function burst(s,b){
    const phase=b.phase;
    if(b.attack==='rush'){
      b.start={x:b.x,y:b.y};b.collided=0;
      setState(b,'charge',Math.max(.19,distance(b,b.target)/(675+phase*43)));
    }else{
      if(b.attack==='quake'){
        const r=quakeRadius(phase)+7;
        emit(s,'blast',b,.37,{radius:r});
        for(const u of s.team)if(distance(b,u)<r)hurt(s,u,b,25,'quake');
      }else if(b.attack==='fall'){
        for(const rock of b.falls)emit(s,'blast',rock,.35,{radius:74});
        const countering=b.reprisal,area=b.falls.slice();
        for(const u of s.team)if(area.some(r=>distance(r,u)<74)){
          const damage=countering?(u===s.hero?40:20):b.tracked&&u===s.hero?Math.max(43,Math.ceil(u.max*.46)):20;
          hurt(s,u,b,damage,'fall');
        }
        if(countering){b.reprisal=false;s.variantCue=variants[s.variant]||''}
      }else{
        const returning=!b.id&&s.variant==='surge'&&b.chain;
        for(const a of rays(s,b))spawn(s,b,a,182+phase*22,returning?12:17,b.id,'wave',false,false,1024);
      }
      if(b.mirrored&&s.echo){
        emit(s,'after',b,.35,{echo:true});Object.assign(b,s.echo);clearEcho(s);
        emit(s,'ring',b,.36,{radius:88});
      }
      if(!b.id&&s.variant==='surge'&&b.attack==='wave'&&!b.chain&&b.hp&&!s.end){
        event(s,'burst');prepare(s,b,s.hero,true);return;
      }
      if(b.state!=='stun')setState(b,'recover',.9);
    }
    event(s,'burst');
  }
  const timer=(u,key)=>u[key]=Math.max(0,u[key]-step);
  function enemy(s,b){
    if(!b.hp||s.end)return;
    timer(b,'hit');timer(b,'slow');timer(b,'armor');
    timer(b,'resist');
    if(!b.id&&!b.reprisal&&s.variant==='shield'){
      b.plated=b.armor<=0;
      s.variantCue=b.plated?variants.shield:'破盾 · '+b.armor.toFixed(1)+' 秒';
    }
    if(b.burn>0){
      timer(b,'burn');
      if((b.tickBurn-=step)<=1e-9){b.tickBurn+=1;hit(s,b,4,'burn');if(!b.hp||s.end)return}
    }
    if(b.state==='stalk'||b.state==='recover'||b.state==='stun'){
      if(Math.abs(b.knockX)+Math.abs(b.knockY)>.05){
        b.x+=b.knockX*.26;b.y+=b.knockY*.26;b.knockX*=.74;b.knockY*=.74;unstick(s,b,23,true);
      }
    }
    timer(b,'left');
    if(b.state==='stalk'){
      const phase=(b.id||!['boss','elite'].includes(s.kind))?1:b.hp>b.max*.66?1:b.hp>b.max*.33?2:3;
      if(b.phase!==phase){
        b.phase=phase;s.phase=phase;
        hint(s,phase===2?'二阶段 · 连招提速':'三阶段 · 留意范围攻击',1.15);
        emit(s,'ring',b,.57,{radius:129});
      }
      if(counter(s,b))return;
      const protector=s.allies.find(u=>u.hp&&u.role==='guard'&&distance(u,b)<174);
      const aim=protector&&b.index%2===1?protector:b.id?nearest(b,s.team,s.hero):s.hero;
      b.angle=angle(b,aim);
      const d=distance(b,aim);
      let v=(113+phase*18)*(b.slow>0?.7:1)*step;
      if(d>b.range)walk(s,b,aim,Math.min(v,d-b.range),23,true);
      else if(b.id===2&&d<173)walk(s,b,offset(b,b.angle+Math.PI,60),v*.78,23,true);
      if(!b.left)prepare(s,b,aim);
    }else if(b.state==='warn'){
      if(!b.left)burst(s,b);
    }else if(b.state==='charge'){
      const t=1-b.left/b.duration;
      b.x=b.start.x+(b.target.x-b.start.x)*t;
      b.y=b.start.y+(b.target.y-b.start.y)*t;
      for(let i=0;i<s.team.length;i++)if(!(b.collided&(1<<i))&&distance(b,s.team[i])<57){
        b.collided|=1<<i;hurt(s,s.team[i],b,23,'rush');
        if(b.state!=='charge'||!b.hp||s.end)break;
      }
      if(!b.left){
        if(!b.id&&s.variant==='hunter'&&!b.chain&&b.hp&&!s.end)prepare(s,b,s.hero,true);
        else setState(b,'recover',.94);
      }
    }else if(!b.left)setState(b,'stalk',(s.veteran&&!b.id?1.05:1.29)-.135*b.phase+(b.id?.65:0)+s.grace*.5);
  }
  function teammate(s,u,i){
    if(!u.hp||s.end)return;
    for(const key of ['swing','fire','hurt','immune','skill'])timer(u,key);
    const h=s.hero,b=s.command===2?nearest(u,s.enemies,s.boss):target(s);
    if(!b.hp)return;
    const support=u.role==='heal',ranged=support||u.role==='ranged';
    const follow=s.command===1,reach=ranged?320:134;
    const destination=follow?offset(h,i?2.2:-2.2,65):offset(b,angle(b,h)+(i?-.49:.49),ranged?204:83);
    if(distance(destination,u)>6)walk(s,u,destination,step*(follow?228:162),14);
    u.angle=angle(u,b);
    if(!u.skill&&support){
      const weak=s.team.filter(x=>x.hp>0&&x.hp<x.max*.87).sort((a,b)=>a.hp/a.max-b.hp/b.max)[0];
      if(weak){heal(s,weak,weak.max*.115*u.power);u.skill=6;emit(s,'ring',weak,.4,{radius:72})}
    }
    if(!u.skill&&u.role==='guard'&&distance(u,h)<165){
      h.shield=Math.max(h.shield,1.65);u.skill=6.4;emit(s,'ring',u,.4,{radius:115});
    }
    if(u.fire<=0&&distance(u,b)<reach&&clip(s,u,b,2)===b){
      u.fire=ranged?1.05:.88;u.swing=.24;
      const dmg=(support?6:u.role==='guard'?8:12)*u.power;
      if(ranged)spawn(s,u,u.angle,485,dmg,-u.id-1,'ally',false,false,395);
      else{
        hit(s,b,dmg,'ally',false,u);emit(s,'arc',u,.12,{toX:b.x,toY:b.y});
        if(u.role==='break'&&!u.skill&&b.hp&&b.state==='warn'){b.armor=2.8;u.skill=5}
      }
    }
  }
  function tick(s,input={}){
    if(s.end)return;
    if(s.freeze>1e-6){
      s.freeze=Math.max(0,s.freeze-step);
      for(const key of ['dodge','skill','swap','command','fire'])if(input[key])s.buffer[key]=true;
      return;
    }
    if(Object.keys(s.buffer).length){input={...input,...s.buffer};s.buffer={}}
    const h=s.hero;
    s.age++;s.elapsed=s.age*step;
    s.textTime-=step;s.shake=Math.max(0,s.shake-step*4.6);
    s.fx=s.fx.filter(f=>(f.left-=step)>0);
    for(const key of ['fire','skill','dodge','immune','dash','swap','swing','hurt','block','shield','mirror','chain','domain'])timer(h,key);
    if(s.passive==='regen'&&(s.regen+=step)>=5){s.regen-=5;heal(s,h,4)}
    const x=input.x||0,y=input.y||0,len=Math.hypot(x,y);
    const b=target(s);
    if(input.command&&s.allies.length){
      s.command=(s.command+1)%3;hint(s,['队伍 · 集火','队伍 · 跟随','队伍 · 自主'][s.command]);
    }
    if(input.swap&&s.second&&h.swap<=0&&!h.dash){
      [s.style,s.second]=[s.second,s.style];
      [s.passive,s.secondPassive]=[s.secondPassive,s.passive];
      configure(s);h.swap=6;h.windup=null;h.chain=0;
      h.skill=Math.min(s.delay,Math.max(h.skill,.4));
      hint(s,'换式 · '+styles[s.style].name);emit(s,'ring',h,.5,{radius:96});
    }
    if(h.windup&&s.age>=h.windup.at){resolve(s,h.windup);h.windup=null;if(s.end)return}
    if(input.dodge&&!h.dodge){
      h.angle=len>.08?Math.atan2(y,x):angle(h,b)+Math.PI/2;
      h.dash=.19;h.immune=Math.max(h.immune,s.veteran?.235:.29);h.dodge=1.85;h.avoided=false;
      h.windup=null;h.swing=0;h.guard=false;h.charge=0;
      lesson(s);s.stats.dodges++;event(s,'dodge');
    }
    const charging=h.guard;
    if(!input.guard)h.exhausted=false;
    h.guard=!!input.guard&&!h.dash&&!h.exhausted;
    if(h.guard){
      gain(s,-step*7);
      if(!h.energy){h.exhausted=true;h.guard=false;hint(s,'魂力不足 · 松开格挡')}
      else h.charge=Math.min(1,h.charge+step);
    }else gain(s,step*(4+s.talents.focus*.5));
    const oldX=h.x,oldY=h.y;
    if(h.dash>0){
      if(s.age%2===0)emit(s,'after',h,.2);
      Object.assign(h,offset(h,h.angle,step*712));h.action='dash';
    }else{
      const velocity=styles[s.style].speed*(h.guard?.53:h.swing>0?.84:1)*step/Math.max(1,len);
      h.x+=x*velocity;h.y+=y*velocity;
      if(!h.swing)h.angle=len>.1&&!h.guard?Math.atan2(y,x):angle(h,b);
      if(h.hurt>0)h.action='hurt';
      else if(h.guard)h.action='guard';
      else if(!h.swing)h.action='idle';
    }
    unstick(s,h,15);
    if(s.variant==='pupil'&&!s.passed&&len>.05){
      s.walked+=Math.hypot(h.x-oldX,h.y-oldY);
      if(s.walked>=82)lesson(s);
    }
    if(!h.guard){
      if(charging&&h.charge>=.55&&!h.dash&&!h.exhausted){
        attack(s,b,true);
      }else if(input.skill)power(s,b);
      h.charge=0;
    }
    if(s.end)return;
    if(!h.dash)for(const e of s.enemies)if(e.hp&&e.state!=='charge'&&distance(h,e)<53){
      Object.assign(h,offset(e,angle(e,h),53));unstick(s,h,15);
    }
    if(input.fire&&!h.fire&&!h.dash&&!h.guard)attack(s,target(s),false);
    if(distance(h,s.camp)>54){s.camp.x=h.x;s.camp.y=h.y;s.camp.time=0}
    else s.camp.time+=step;
    s.allies.forEach((u,i)=>teammate(s,u,i));
    for(const e of s.enemies)enemy(s,e);
    // Moving enemies yield to units with active telegraphs so markers never drift.
    for(const e of s.enemies)if(e.hp&&e.state==='stalk'){
      for(const other of s.enemies)if(e!==other&&other.hp&&distance(e,other)<63){
        Object.assign(e,offset(other,angle(other,e),63));unstick(s,e,23,true);
      }
    }
    s.shots=s.shots.filter(p=>projectile(s,p));
    if(!s.end&&s.elapsed>=s.limit)s.end='time';
  }
  return {create,tick,step,styles,moves,rays,quakeRadius,ready,target,distance,behind,offset};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=action22;
