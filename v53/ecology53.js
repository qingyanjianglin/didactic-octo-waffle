// Ecological fights happen in the same space and time as walking. No offscreen
// kill rewards. A survivor takes its actual injuries into the next encounter.
const Ecology53=(()=>{
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const post=(a,b)=>Math.hypot(a.x-b.ox,a.y-b.oy);
 const getForce=a=>Math.log10(a.age+1)*(a.boss?1.32:1)*(a.weak?.68:1)*(a.spirit?1.32:1);
 function trial(a,level,rings){
  const t=Wild51.challenge(a.age,level,rings);
  if(a.weak){
    const mild=Wild51.challenge(Math.max(10,a.age*.42),level,rings);
    Object.assign(t,mild,{wildAge51:a.age})
  }
  const health=a.vigor??1;
  t.enemyHp=Math.max(1,Math.round(t.enemyHp*(1+(a.boss||0)*.2)*health));
  t.wildForce50*=(a.boss?1.12:1)*(.58+.42*health);
  if(health<1){
   t.wildScale51=Math.min(1.55,t.wildScale51*(2-health));
   t.danger=(health<.35?'重伤':'负伤')+' · '+t.danger
  }
  return t
 }
 const heading=(x,y)=>['东','东南','南','西南','西','西北','北','东北'][(Math.round(Math.atan2(y,x)*4/Math.PI)+8)%8];
 function setup(env){
  const {pack,local,position,d,defeat}=env;
  const bosses=pack.filter(a=>a.boss);
  let lure=null,clock=0,nearby=[],encounters=[],last=-1,events=[];
  const write=a=>{if(!a.down)d.scars[a.j]=[a.vigor,a.x,a.y,a.defiant?1:0]};
  const notice=msg=>{events.push(msg);if(events.length>3)events.shift()};
  function nearbyBoss(a){
    return bosses.filter(b=>a!==b&&!b.down&&!b.duel).sort((b,c)=>post(a,b)-post(a,c))[0]
  }
  function stopLure(){if(lure){lure.action='';lure.safe=3;lure=null}}
  function bait(a){
    if(!a.boss||a.down||a.duel)return false;
    stopLure();lure=a;a.action='追踪';a.lureLeft=68;a.wind=1.2;a.charged=false;
    return true
  }
  function run(a,x,y,v,dt){
    const dx=x-a.x,dy=y-a.y,n=Math.hypot(dx,dy);
    if(n<1||a.plant||!dt){a.walk=false;return}
    const k=Math.min(1,v*dt/n);
    let [u,w]=local(a.x+dx*k,a.y+dy*k);
    if(Math.hypot(u-a.x,w-a.y)<k*n*.48){
      // Slide around an obstacle instead of walking through it.
      const side=a.j%2?1:-1;
      [u,w]=local(a.x-dy*k*side,a.y+dx*k*side)
    }
    if(!a.spirit&&!a.boss&&a.tier<3&&Canopy50.zone(u,w)===4)return;
    if(Math.abs(a.x-u)>.1)a.dir=u>a.x?1:-1;
    const l=Math.hypot(u-a.x,w-a.y);
    a.walk=l>.05;a.cycle=(a.cycle||0)+l/91;a.x=u;a.y=w
  }
  function pair(a,b,big){
   if(a.duel||b.duel||a.down||b.down)return false;
   if(lure===a||lure===b)stopLure();
   const duel={a,b,big,wind:.65,hits:0,elapsed:0};
   a.duel=b.duel=duel;encounters.push(duel);
   a.action=b.action=big?'争域':'相斗';
   if(big)notice(a.name+'闯入了'+b.name+'的领地。两头领兽交战了！');
   return true
  }
  function settle(duel,lost){
    const win=lost===duel.a?duel.b:duel.a;
    lost.duel=win.duel=null;lost.action=win.action='';win.safe=8;
    if(duel.big&&duel.hits>=2){
      win.defiant=true;win.safe=13;win.weary=12;
      notice(win.name+'负伤胜出，仍有不甘。现在可以出手。')
    }
    defeat(lost);write(win);duel.over=true
  }
  function cross(a,big,dt){
   const {a:u,b:v}=a;
   a.elapsed+=dt;a.wind-=dt;
   if(u.down||v.down){a.over=true;u.duel=v.duel=null;u.action=v.action='';return}
   const n=dist(u,v);
   if(n>(big?136:94)){
     const f=big?214:128;
     run(u,v.x,v.y,f,dt);run(v,u.x,u.y,f,dt);
     if(a.elapsed>14&&a.hits===0){u.duel=v.duel=null;u.action=v.action='';u.safe=v.safe=5;a.over=true}
     return
   }
   u.walk=v.walk=false;
   u.dir=u.x<v.x?1:-1;v.dir=-u.dir;
   if(a.wind>0)return;
   a.wind=big?.88:.74;
   const striker=(a.hits++%2)?v:u,other=striker===u?v:u;
   striker.strike=.28;other.flinch=.31;
   const pressure=Math.min(2.35,Math.max(.55,getForce(striker)/getForce(other)));
   other.vigor-=pressure*(big?.155:.26);
   if(other.vigor<=.025)settle(a,other);
   else{write(u);write(v)}
  }
  function seek(near){
   for(const a of near){
    if(a.j<2||a.boss||a.plant||a.duel||a.safe>0||a.mood!=='猎食'||a.hunt||a.action)continue;
    let target=null,range=1020;
    for(const b of near){
      if(b===a||b.j<2||b.boss||b.plant||b.duel||b.hunt||b.safe>0||b.species===a.species||b.action||getForce(b)>getForce(a)*1.04)continue;
      const r=dist(a,b);if(r<range){target=b;range=r}
    }
    if(target){
      a.hunt=target;target.from=a;a.huntLeft=9;
      a.action='捕猎';target.action='逃离';return
    }
   }
  }
  function tick(dt,h,hovered,level,rings,grace){
    let attack=null;
    if(dt<=0)return;
    clock+=dt;
    nearby=pack.filter(a=>!a.down&&Math.abs(a.x-h.x)<1750&&Math.abs(a.y-h.y)<1570);
    if(lure){
     const a=lure,n=dist(a,h);
     const resident=bosses.find(b=>b!==a&&!b.down&&!b.duel&&post(a,b)<b.territory&&post(a,a)>a.territory);
     if(resident)pair(a,resident,true);
     else if(a.down||(a.lureLeft-=dt)<=0||n>1290||h.x<730&&Math.abs(h.y-Canopy50.M)<750){
       stopLure();notice('领兽不再追赶，正返回领地。')
     }else{
       a.wind-=dt;
       if(n>101){a.action='追踪';a.wind=.82;run(a,h.x,h.y,Math.min(415,193+n*.38),dt)}
       else{a.action='蓄势';a.goalX=h.x;a.goalY=h.y;a.walk=false;
        if(a.wind<=0&&!grace){stopLure();attack=a}
       }
       write(a)
     }
    }
    if(clock-last>2.65){
     last=clock;
     if(!encounters.length&&!lure)seek(nearby.filter(a=>dist(h,a)>340&&(a.j+Math.floor(clock))%5!==0))
    }
    const power=level+rings*3;
    for(const a of nearby){
     a.strike=Math.max(0,(a.strike||0)-dt);a.flinch=Math.max(0,(a.flinch||0)-dt);
     if(a.duel||lure===a)continue;
     if(a.hunt){
      const b=a.hunt;
      if((a.huntLeft-=dt)<=0||b.down||b.duel||dist(a,h)<149||dist(b,h)<149||post(a,a)>1120){
       a.action=b.action='';b.from=a.hunt=null;a.safe=3
      }else if(dist(a,b)<104){
       b.from=a.hunt=null;pair(a,b,false);continue
      }else{
       const speed=a.tier>b.tier?218:189;
       run(a,b.x,b.y,speed,dt);
       if(b.mood==='避人'||b.tier<a.tier)run(b,2*b.x-a.x,2*b.y-a.y,67,dt);
       else{b.action='对峙';run(b,a.x,a.y,75,dt)}
       continue
      }
     }
     if(a.from&&!a.from.down&&dist(h,a.from)<1580)continue;
     if(a.from){a.from.action='';a.from.hunt=null;a.action='';a.from=null}
     const n=dist(a,h);
     if(a.weary>0){a.weary-=dt;a.walk=false;continue}
     if(a.plant){
       a.walk=false;a.safe=Math.max(0,a.safe-dt);
       if(a.mood==='猎食'&&n<126&&!a.safe&&Wild51.challenge(a.age,0,0).gap+13>power){
        if(!a.action){a.action='蓄势';a.wind=1.3;a.goalX=h.x;a.goalY=h.y}
        if((a.wind-=dt)<=0&&!grace&&!attack){attack=a;a.action='';a.safe=8}
       }else a.action='';
       continue
     }
     // Temperament and relative threat both matter. Older, gentle animals
     // ignore a harmless passer-by. Outmatched hunters retreat.
     const gap=Wild51.challenge(a.age,0,0).gap*(a.weak?.68:1)-power;
     const intent=a.j<2?'反击':a.boss?'猎食':
        a.mood==='温和'?(gap< -8?'避人':'温和'):a.mood==='避人'&&gap>15?'温和':
        a.mood==='猎食'&&gap< -13?'避人':a.mood;
     const original=a.mood;a.mood=intent;
     const x0=a.x,y0=a.y;
     if(a.boss&&a.safe<=0&&n<257&&!a.action&&post(a,a)<a.territory+87){a.action='戒备';a.wind=1.36}
     if(Wild51.move(a,dt,h,hovered,env)&&!grace&&!attack)attack=a;
     if(!a.spirit&&!a.boss&&a.tier<3&&Canopy50.zone(a.x,a.y)===4){a.x=x0;a.y=y0}
     a.intent=intent;a.mood=original;
     if(d.scars[a.j])write(a)
    }
    for(const fight of encounters)cross(fight,fight.big,dt);
    encounters=encounters.filter(a=>!a.over);
    if(attack?.duel||attack?.down)return null;
    return attack
  }
  return {...env,bosses,tick,bait,stopLure,get lure(){return lure},get contests(){return encounters},
    nearbyBoss,report:()=>events.shift(),inspect:()=>nearby}
 }
 return {setup,trial,heading}
})();
