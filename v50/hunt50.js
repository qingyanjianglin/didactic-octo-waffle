  const forest=map===1&&!film;
  let wild=null,scenery=null,forestBar=null,inspect=null,landmark=null;
  if(forest){
    if(!q.forest50){q.forest50=Canopy50.fresh();hero.x=547;hero.y=Canopy50.M}
    wild=Canopy50.create(q.forest50);scenery=Grove50(wild);
    [hero.x,hero.y]=wild.local(hero.x,hero.y);
    cast.push(...wild.pack);
  }
  function woodLabel(a){
    return a.name+' · '+a.age+'年 · '+a.lv+'级'
  }
  function wildRisk(a){
    const gap=a.lv-ascent.level();
    return gap>=16?'凶险':gap>=5?'强敌':gap>=-4?'相当':'从容'
  }
  function regionName(x){return x<740?'巡林营地':Canopy50.zones[Canopy50.zone(x)]}
  function alongTrail(){
    if(!forest||!forestBar)return;
    const a=near?.wild50?near:near?.local==='beast48'?near:null;
    const focus=a&&!a.down?a:null;
    const title=regionName(hero.x)+' · ';
    if(mapBtn.textContent!==title)mapBtn.textContent=title;
    const quiet=talking||viewing||!!rest49;
    forestBar.hidden=!!quiet;
    if(quiet)return;
    const pct=Math.min(100,Math.max(0,Math.round((hero.x-520)*100/(Canopy50.W-796))));
    if(landmark.value!==pct)landmark.value=pct;
    const str=focus?woodLabel(focus)+' · '+wildRisk(focus):hero.x<740?'向东入林　南北访营':'向东深入　·　'+pct+'%';
    if(inspect.textContent!==str){
      inspect.textContent=str;
      inspect.style.color=focus?Canopy50.shade[focus.tier]:'#ffebbe';
      forestBar.classList.toggle('close50',!!focus)
    }
  }
  function groveMap(){
    if(viewing||talking||rest49||film)return;
    done();reset();viewing=true;tile=el('div','atlas46 woodMap50');
    const head=el('div','mapBar46',tile),paper=el('div','paper46',tile),foot=el('div','mapBar46',tile);
    el('strong','',head,'金叶林');el('span','mapHere46',head,'此处 · '+regionName(hero.x));
    btn(head,'世界地图',()=>atlas46(true));btn(head,'返回',done);
    el('span','',foot,'只标附近兽踪。向东强敌渐多，也会有魂兽越界。');
    const ca=el('canvas','road46',paper);ca.width=1600;ca.height=600;
    const g=ca.getContext('2d'),project=(x,y)=>[x*1510/Canopy50.W+45,113+y*401/Canopy50.H];
    const rand=Canopy50.rand(50);
    g.fillStyle='#163931';g.fillRect(0,0,1600,600);
    const colors=['#495c33','#685130','#315744','#224b46','#1e4249'];
    for(let i=0;i<5;i++){
      const a=project(i?720+i*2928:0,0)[0],b=project(720+(i+1)*2928,0)[0];
      g.fillStyle=colors[i];g.fillRect(a,80,b-a+1,450);
      for(let j=0;j<300;j++){
       const x=a+rand()*(b-a),y=91+rand()*420;
       g.fillStyle=j%2?'#111c2050':'#d6e6951d';
       g.beginPath();g.moveTo(x,y);g.lineTo(x-12,y+19);g.lineTo(x+12,y+19);g.fill()
      }
      g.textAlign='center';g.fillStyle='#fff2c7';g.font='bold 31px serif';g.fillText(Canopy50.zones[i],(a+b)/2,53)
    }
    function trail(n,fn,big){
     g.beginPath();for(let x=0;x<=n;x+=48)g.lineTo(...project(...fn(x)));
     g.lineWidth=big?12:5;g.strokeStyle=big?'#eabf72':'#bdab76';g.stroke()
    }
    for(let i=0;i<8;i++)trail(Canopy50.H,y=>[Canopy50.cross(y,i),y],false);
    for(const l of [-1,1,0])trail(Canopy50.W,x=>[x,Canopy50.lane(x,l)],!l);
    const dot=(a,r,col)=>{g.fillStyle=col;g.strokeStyle='#173025';g.lineWidth=3;g.beginPath();g.arc(...project(a.x,a.y),r,0,7);g.fill();g.stroke()};
    for(const a of wild.pack)if(!a.down&&dis(hero,a)<1700)dot(a,8,Canopy50.shade[a.tier]);
    dot(hero,19,'#4af8cf');dot(hero,9,'#17443e');
    g.font='bold 27px sans-serif';g.fillStyle='#64ffe1';g.fillText('◎  我',158,574);
    for(let i=0;i<5;i++){g.fillStyle=Canopy50.shade[i];g.fillText('●  '+Canopy50.tiers[i],380+i*251,574)}
  }
  function encounter(a){
    if(a.down)return done();
    const d=q.forest50,canRing=!state.ring&&ascent.level()>=10&&a.j<2&&[2,3].includes(state.childhood?.stage);
    function track(){
     const seen=(d.traces&(1<<a.type))||(a.type===0&&m.deer33)||(a.type===1&&m.cat33);
     d.traces|=1<<a.type;
     if(a.type===0)m.deer33=1;
     if(a.type===1)m.cat33=1;
     const up=seen?0:train33(a.type<2?2:1);
     const msg=up?'观察'+a.name+'，修为提升 '+up+' 级。':seen?'已经认得这种足迹。':'已记下兽踪。修为到了瓶颈。';
     log33(msg);
     soloLine(msg,[[ascent.level()>=10&&!state.ring&&a.j<2?'准备猎环':'再看一眼',()=>talk(a)],['退开',done]])
    }
    function battle(){
     if(canRing){
       if(state.childhood.stage===2){state.childhood.stage=3;state.childhood.lesson=1;state.rep.wild++}
       state.zone='forest';save();fight(a.type===0?'deer':'cat',{openingTactics:true});return
     }
     done();reset();const allies=squad(m);
     bridge22.run({title:regionName(a.x)+' · '+a.age+'年',bossName:a.name+' · '+a.lv+'级',beast:a.model,variant:a.style,
        field:'forest',count:1,discipline:true,allies,solo:!allies.length,skipGuide:true,kind:a.tier>=3?'boss':a.tier>=2?'elite':'normal',
        enemyHp:Math.round(a.hp*(1+.18*allies.length)),wildForce50:a.force,seed:(q.forest50.seed+a.j*91)>>>0},r=>{
       if(!here())return;
       if(r.outcome==='won'){
        wild.defeat(a);a.b.hidden=true;near=pick=null;
        const n=2+a.tier*4+Math.floor(a.lv/10);
        cash(n);
        log33('击退'+a.age+'年'+a.name+'，获得 '+n+' 银铢。');
        soloLine(a.name+'退入林中，银铢 +'+n+'。',[['继续探林',done]])
       }else{save();soloLine('你退到了林道上。先看看伤势。',[['继续探林',done],['背包',bag48]])}
     })
    }
    const label=woodLabel(a);
    const options=[['辨认足迹',track]];
    if(a.j<2&&!state.ring&&!canRing)options.push(['修至十级可猎首环',()=>{},'',true]);
    else options.push([canRing?'迎战 · 猎取首环':'迎战 · 历练',battle]);
    options.push(['退开',done]);
    wipe();reset();talking=true;who=a;
    line(hero,label);
    bubble.classList.add('survey50');
    const info=el('small','beastInfo50',bubble,Canopy50.tiers[a.tier]+' · '+wildRisk(a)+'　'+a.note);
    info.style.color='inherit';choices(options);answers.classList.remove('beside47');save()
  }
