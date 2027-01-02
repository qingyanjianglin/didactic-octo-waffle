"""Place the wilderness rules in the actual map and arena code paths."""
from pathlib import Path
import sys, subprocess
src=Path(__file__).parent
out=Path(sys.argv[1])
def edit(a,b,n=1):
 global s
 assert s.count(a)==n,(a[:110],s.count(a))
 s=s.replace(a,b)
def sub(a,b,ins):
 global s
 i=s.index(a);j=s.index(b,i+1)
 s=s[:i]+ins+s[j:]
def end(f):
 if f.endswith('.js'):subprocess.run(['node','--check'],input=s,text=True,check=True)
 (out/f).write_text(s)
s=(out/'play27.js').read_text()
edit('strength:scale*strength*num(c.wildForce50,1,.5,3),','''strength:scale*strength*num(c.wildForce50,1,.3,11),
      wildScale51:num(c.wildScale51,1,.018,1.55),wildAge51:c.wildAge51||0,''')
edit('    const inDrill41=b===s.boss', '''    // At the shared hit boundary. Damage from allies, thorns, casts and ticks
    // must meet the same resistance as an opening strike.
    if(s.wildAge51)raw*=s.wildScale51;
    const inDrill41=b===s.boss''')
edit('b.posture32=Math.min(100,b.posture32+points);','b.posture32=Math.min(100,b.posture32+points*Math.min(1,Math.sqrt(s.wildScale51)));')
edit('    if(b.broken32)d=Math.max(d,b.broken32);','''    if(b.broken32)d=Math.max(d,b.broken32);
    else if(s.wildScale51<1)d*=Math.max(.22,Math.sqrt(s.wildScale51));''')
edit('    if(b.root27>0)timer(b,\'root27\');',"""    if(b.root27>0)b.root27=Math.max(0,b.root27-step/Math.max(.22,Math.min(1,Math.sqrt(s.wildScale51))));""")
edit('    if(c.dummy48){s.dummy48=true;',"""    if(c.ambush51)s.boss.left=s.boss.duration=.68;
    if(c.dummy48){s.dummy48=true;""")
edit("    get('.a22-time button').onclick=pause;", """    get('.a22-time button').onclick=pause;
    if(s.wildAge51){
      const retreat=document.createElement('button');retreat.type='button';retreat.className='escape51';
      retreat.textContent='撤离';retreat.setAttribute('aria-label','撤离战斗');
      retreat.onclick=()=>{if(!closed&&!s.end&&screen==='fight')finish('exit')};
      hud.append(retreat)
    }""")
edit("      else if(!won)tag('p',s.objective===3", """      else if(!won&&s.wildScale51<.32)tag('p','这头魂兽有 '+s.wildAge51+' 年修为。先去林缘历练，等吸收下一枚魂环再回来。');
      else if(!won)tag('p',s.objective===3""")
# Gait and weight transfer use distance, with a different rhythm for each body plan.
edit('gait=[0,4,0,-4,0,-2,6,0][phase]', 'gait=[0,6,1,-6,-1,-2,6,0][phase]')
edit("g.translate(0,head);\n      if(stag){", """g.translate(0,head+(phase===1?1:phase===3?-1:0));
      if(stag){""")
edit('c.drawImage(creatureSheet32,cellX,cellY,68,56,-34*size,-54*size+bob,68*size,56*size-bob);',"""if(!calm&&w?.walking&&phase<=4){
      const u=stride50*2*Math.PI;
      const lift=bird?6+Math.sin(u)*5:dragon?1+Math.sin(u)*2:Math.abs(Math.sin(u))*(rhino||ape?1.3:stag||fox?3.2:2.4);
      c.translate(0,-lift*size);c.rotate((dragon?.048:bird?.031:.018)*Math.cos(u));
    }
    c.drawImage(creatureSheet32,cellX,cellY,68,56,-34*size,-54*size+bob,68*size,56*size-bob);""")
edit("(state.ring==='cat'?390:320)", "(state.ring==='cat'?168:125)")
end("play27.js")
s=(out/'blood28.js').read_text()
edit('const Canopy50=(()=>{',(src/'wild51.js').read_text()+'\nconst Canopy50=(()=>{')
edit('const W=15360,H=3264,M=1632,N=23*9+2+8;', 'const W=23552,H=4192,M=2096,N=29*7+2+12;')
edit('const cut=[10,100,1000,10000,100000,149999],level=[1,9,23,46,80,99];','const cut=[10,100,1000,10000,100000,150000];')
edit('[[78,18,3,1,0],[48,39,10,3,0],[18,40,32,9,1],[7,19,43,28,3],[3,7,24,53,13]]','[[93,6,1,0,0],[19,74,6,1,0],[3,20,71,6,0],[1,4,23,69,3],[0,2,6,55,37]]')
edit('return {seed,clocks:Array(N).fill(0),down:[],traces:0}', 'return {seed,land51:1,clocks:Array(N).fill(0),down:[],traces:0}')
edit('M+row*(873+','M+row*(1144+')
edit('517+2010*k','517+3200*k')
edit('Math.round((x-517)/2010)','Math.round((x-517)/3200)')
sub(' function stats(t,age){',' const camp='," function stats(t,age){return {tier:t,age}}\n")
sub(' function populate(d) {',' function position(a,t){',""" function populate(d){return Wild51.populate(d,{W,H,M,rand,lane,quality,animal,zone})}
""")
edit('a.j<2?804:783','a.j<2?852:947')
sub('   function move(a,dt,hero,hovered){','   return {pack,local,move,allTrees',"""   const context={local,position,d};
   const move=(a,dt,hero,hovered)=>Wild51.move(a,dt,hero,hovered,context);
""")
edit('15189,Canopy50.M','Canopy50.W-172,Canopy50.M')
edit('    wild=Canopy50.create(q.forest50);','''    if(!q.forest50.land51){
      hero.y=Canopy50.M+(hero.y-1632)*1.22;
      if(hero.x>1600)hero.x=1600+(hero.x-1600)*(Canopy50.W-1600)/(15360-1600);
      q.forest50.land51=1
    }
    wild=Canopy50.create(q.forest50);''')
sub('  function woodLabel(a){','  function regionName(x)',"""  const woodLabel=a=>Wild51.fmt(a);
  const trial51=a=>Wild51.challenge(a.age,ascent.level(),ascent.size());
  const wildRisk=a=>trial51(a).danger;
  let threat51=null,grace51=1.2;
""")
edit('const focus=a&&!a.down?a:null;', 'const focus=threat51||((a&&!a.down)?a:null);')
edit("woodLabel(focus)+' · '+wildRisk(focus)", "woodLabel(focus)+' · '+(threat51?(focus.action==='蓄势'||focus.action==='冲扑'?'快闪开！':'正在逼近'):wildRisk(focus))")
edit("if(near?.wild50)approach(near);else groveMap()","if(threat51)encounter(threat51);else if(near?.wild50)approach(near);else groveMap()")
edit('720+i*2928','720+i*(Canopy50.W-720)/5')
edit('720+(i+1)*2928','720+(i+1)*(Canopy50.W-720)/5')
edit('  function encounter(a){','  function encounter(a,ambush51=false){')
edit("   c.enemyHp=630+185*c.allies.length;", """   c.bossName=b.id==='deer'?'苔角鹿 · 125年':'灰爪狸 · 168年';
   c.enemyHp=630+185*c.allies.length;""")
edit('   if(dis(hero,a)<129)return talk(a);',"""   if(forest&&a.wild50&&a.mood==='避人'&&dis(hero,a)<339)return talk(a);
   if(dis(hero,a)<129)return talk(a);""")
edit('if(forest&&dis(hero,a)>148)approach(a);',"""if(forest&&dis(hero,a)>(a.mood==='避人'?338:148))approach(a);""")
edit('   if(!film&&!viewing&&target){',"""   if(forest&&target?.a?.mood==='避人'&&dis(hero,target.a)<286){
    const animal=target.a;target=null;talk(animal);vx=vy=0
   }
   if(!film&&!viewing&&target){""")
edit("     bridge22.run({title:regionName(a.x)+' · '+a.age+'年',bossName:a.name+' · '+a.lv+'级',beast:a.model,variant:a.style,", """     const trial=trial51(a);
     bridge22.run({title:regionName(a.x)+' · '+Canopy50.tiers[a.tier],bossName:woodLabel(a),beast:a.model,variant:a.style,ambush51,...trial,""")
edit('enemyHp:Math.round(a.hp*(1+.18*allies.length)),wildForce50:a.force,','enemyHp:Math.round(trial.enemyHp*(1+.18*allies.length)),')
edit('const n=2+a.tier*4+Math.floor(a.lv/10);','const n=2+a.tier*4+Math.floor(2*Math.log10(a.age/10));')
edit("       }else{save();soloLine('你退到了林道上。先看看伤势。'", """       }else if(r.outcome==='exit'){grace51=7;a.safe=9;threat51=null;save();log33('已经拉开距离。')}
       else{grace51=7;a.safe=9;threat51=null;save();soloLine('你退到了林道上。先看看伤势。'""")
edit("    const label=woodLabel(a);","""    if(ambush51){threat51=null;return battle()}
    const label=woodLabel(a);""")
edit("    options.push(['退开',done]);","""    options.push(['退开',()=>{if(a.j>=2){a.safe=5;grace51=3}threat51=null;done()}]);""")
edit("Canopy50.tiers[a.tier]+' · '+wildRisk(a)+'　'+a.note","Canopy50.tiers[a.tier]+' · '+a.mood+' · '+wildRisk(a)+'　'+a.note")
edit('    info.style.color=\'inherit\';choices(options);',"""    info.style.color=Wild51.swatches[a.tier];choices(options);""")
edit("苔角鹿 · 92年 · 8级，守着紫露草。","苔角鹿 · 92年修为。它正守着紫露草。")
edit("bossName:'苔角鹿 · 8级'", "bossName:'苔角鹿 · 92年'")
edit("if(a.local==='beast48'){hart48(a,time,d);continue}","if(a.local==='beast48'){Wild51.mark(c,{x,y:a.y,tier:0},scale,a===near,talking);hart48(a,time,d);continue}")
edit('    if(a.wild50){wild.move(a,dt,hero,target?.a);continue}',"""    if(a.wild50){
     if(wild.move(a,dt,hero,target?.a)&&grace51<=0){encounter(a,true);return}
     continue
    }
    if(forest&&a.id>=0&&a.ox<750){
     if(Wild51.watch(a,wild.pack,dt))continue;
     a.walk=false
    }""")
edit('   if(hud48)hud48(false,t);if(forest)alongTrail();',"""   if(hud48)hud48(false,t);
   if(forest){
    if(!viewing&&!talking)grace51=Math.max(0,grace51-dt);
    threat51=wild.pack.find(a=>!a.down&&a.mood==='猎食'&&a.action&&dis(hero,a)<430)||null;
    alongTrail()
   }""")
edit('const d=quiet41&&a.resident?a.dir:', 'const d=forest&&a.alert51?1:quiet41&&a.resident?a.dir:')
edit("     arena22.creature32(c,{x,y:a.y,angle:(a.walk?a.dir:d)>0?0:Math.PI},{walking:a.walk&&!talking,cycle:a.cycle||0},time,.75+a.tier*.067,a.model,small);","""     Wild51.mark(c,a,scale,a===near||a===who,talking);
     const action=a.action==='冲扑'?'charge':a.action==='蓄势'||a.action==='戒备'?'warn':'';
     arena22.creature32(c,{x,y:a.y,state:action,angle:(a.walk||action?a.dir:d)>0?0:Math.PI},{walking:a.walk&&!talking,cycle:a.cycle||0},time,.75+a.tier*.067,a.model,small&&!a.walk);""")
# Scale the original landscape details to the expanded terrain.
edit("if(left+w>14160)","if(left+w>W-1300)")
edit("const x=14790,y=M-78;","const x=W-570,y=M-78;")
edit("if(x>14180||y<top-15", "if(x>W-1180||y<top-15")
edit('[15120,M-140]];', '[15720,M-140],[18450,M+141],[21130,M-120],[W-210,M-140]];')
edit(' const tiles=new Map(),sprites=new Map(),sizes=384;',""" const tiles=new Map(),sprites=new Map(),sizes=384;""")
edit('   const stone=random()<.15,mag=.63+random()*.58;', '   const stone=random()<.15,mag=.58+random()*.73;')
edit('    g.globalAlpha=opacity;g.drawImage(sprite50,x-150*k,y-306*k,300*k,332*k);g.globalAlpha=1',"""    // Base stays planted. The crown catches wind above the fork.
    const sway=stone||!t?0:Math.sin(1.25*t+x*.018+y*.012)*.018+Math.sin(.53*t-x*.005)*.009;
    g.save();g.globalAlpha=opacity;g.translate(x,y);g.transform(n%2?-1:1,0,sway,1,0,0);
    g.drawImage(sprite50,-150*k,-306*k,300*k,332*k);g.restore()""")
edit("  // Small stone markers along the main trail.", """  // A watch camp separates the human trailhead from the animals' patrols.
  if(left<920){
   for(const dir of [-1,1]){
    for(let n=0;n<11;n++){
      const x=748+Math.round(16*Math.sin(n*.57)),y=M+dir*(123+51*n);
      oval(g,'#122d2959',x+4,y,25,8);
      for(let j=0;j<3;j++){
       const h=[49,68,45][j];
       g.fillStyle='#4b3226';g.fillRect(x+j*10-13,y-h,12,h);g.fillStyle='#896444';g.fillRect(x+j*10-12,y-h,7,h-2);
       g.fillStyle='#e4bb72';g.fillRect(x+j*10-12,y-h,8,3)
      }
      g.fillStyle='#3f3025';g.fillRect(x-15,y-28,36,8);g.fillStyle='#96785a';g.fillRect(x-14,y-29,35,4)
    }
    const cx=390,cy=M+dir*394;
    for(let j=0;j<9;j++){const a=j*.698;oval(g,'#544735',cx+Math.cos(a)*33,cy+Math.sin(a)*17,14,9);oval(g,'#99917a',cx+Math.cos(a)*33,cy+Math.sin(a)*17-3,11,7)}
    for(let j=0;j<7;j++){
     const h=23+Math.sin(t*6+j*2)*9;
     g.fillStyle=j%2?'#f69d42':'#ffe48c';g.fillRect(cx-16+j*5,cy-h,6,h)
    }
   }
  }
  // Small stone markers along the main trail.""")
assert 'a.lv' not in s
end('blood28.js')
s=(out/'index.html').read_text()
edit('</head>',"""<style>
.a22-hud .escape51{position:absolute;top:clamp(65px,12cqh,112px);right:2%;pointer-events:auto;color:#ffedc7;font-weight:bold;font-size:clamp(13px,1.35vw,19px);min-height:34px;padding:.25em .85em;background:#223732ed;border:1px solid #b09968;border-radius:3px}
.world32.forest50 .say32.survey50{max-width:min(90cqw,42em);white-space:normal}
</style></head>""")
end('index.html')
