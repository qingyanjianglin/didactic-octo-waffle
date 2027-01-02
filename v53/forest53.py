import sys,re
from pathlib import Path
d=Path(sys.argv[1])
src=Path(__file__).parent
read=lambda name:(src/name).read_text()
s=(d/'blood28.js').read_text()
def edit(a,b,n=1):
 global s
 assert s.count(a)==n,(a,s.count(a))
 s=s.replace(a,b)
def splice(a,b,t):
 global s
 i=s.index(a)
 s=s[:i]+t+s[s.index(b,i+1):]
# One distribution. Remove the old linearly zoned generator.
splice(' // Herds share a preferred habitat',' // Telegraph, pursue','')
edit('return {tier,challenge,populate,move','return {tier,challenge,move')
edit("const moods=['避人','反击','反击','猎食','猎食','猎食','反击','避人'];",'')
edit('h.x>1160','(h.x>1160||Math.abs(h.y-Canopy50.M)>900)',2)
edit("const warning=a.mood==='猎食'&&a.action","const warning=['戒备','追猎','蓄势','冲扑','追踪'].includes(a.action)")
edit('-(93+8*t)','-(98+8*t+(a.boss===4?61:a.boss?22:0))')
splice('const Canopy50=(()=>{','// The woods use a bounded',read('ecology53.js')+read('canopy53.js'))
edit('lane,distance,zone,rand,cross','lane,distance,zone,rand')
edit('(x-720)*5/(W-720)-.5','Canopy50.depth(x,y)*5-.5')
edit('zone(ox+x*2)','zone(ox+x*2,oy+y*2)')
edit('zone(x)','zone(x,y)',5)
edit('if(left+w>W-1300){\n   const x=W-570,y=M-78;','if(left+w>M-740&&left<M+740&&top+h>M-450&&top<M+450){\n   const x=M,y=M-78;')
edit('if(left<920){','if(left<920&&Math.abs(top+h*.5-M)<1550){')
splice(' const nodes=[[686,M-103]',' function beacon(',''' const nodes=Canopy50.paths.flatMap((r,i)=>[-1,1].map(h=>[M+h*r*Canopy50.R+80,M+(i%2?-135:135)]));
''')
edit('q.map===1?Canopy50.W:',"q.map===1?(q.forest50?.circle53?Canopy50.W:23552):")
splice('    if(!q.forest50.land51){','    wild=Canopy50.create(','''    Canopy50.migrate(q.forest50,hero);
''')
edit('const trial51=a=>Wild51.challenge(a.age,','const trial51=a=>Ecology53.trial(a,')
edit('const trial=helper?Wild51.challenge(a.age,','const trial=helper?Ecology53.trial(a,')
splice('  function regionName(x){','  function alongTrail()', '  const regionName=Canopy50.region;\n')
splice('    const pct=Math.min(100,Math.max(0,Math.round((hero.x-520)','    if(landmark.value','    const pct=Math.round(Canopy50.depth(hero.x,hero.y)*100);\n')
splice('    const str=focus?woodLabel','    if(inspect.textContent!==str)',"""    const str=wild.lure?trace53():focus?woodLabel(focus)+' · '+(focus.duel?'交战中':threat51?(focus.action==='蓄势'||focus.action==='冲扑'?'快闪开！':'正在逼近'):wildRisk(focus)):trace53();
""")
splice("  function groveMap(){","  function page52(",read('atlas53.js'))
edit("regionName(hero.x)","regionName(hero.x,hero.y)")
edit("    if(a.down)return done();\n    const d=q.forest50","""    if(a.down)return done();
    if(a.duel){target=null;return hint49('它们正在交战。退后一些，等它们分出胜负。')}
    const d=q.forest50""")
splice('     const seen=(d.traces','     d.traces|=',"""     const seen=d.seen53.includes(a.species);
     if(!seen)d.seen53.push(a.species);
""")
edit('if(a.type===0)m.deer33','if(a.species===0)m.deer33')
edit('if(a.type===1)m.cat33','if(a.species===1)m.cat33')
edit('     bridge22.run({title:regionName(a.x)',"""     if(wild.lure===a)wild.stopLure();
     bridge22.run({species53:a.species,boss53:a.boss,title:regionName(a.x,a.y)""")
edit("    options.push(['退开',()=>{if(a.j>=2)", """    if(a.boss)options.push([wild.lure===a?'停止引诱':'引离领地',()=>{
     done();reset();threat51=null;
     if(wild.lure===a){wild.stopLure();trailGoal53=null;return}
     if(wild.bait(a)){
       if(!trailGoal53||trailGoal53===a)trailGoal53=wild.nearbyBoss(a);
       grace51=1.8;hint49(trailGoal53?'沿箭头跑，让它追进另一片领地。':'附近已没有其他领兽。')
     }
    }]);
    options.push(['退开',()=>{if(a.j>=2)""")
edit("a.mood+' · '+wildRisk(a)+'　'+a.note+", """a.mood+' · '+wildRisk(a)+'　'+a.note+
     (a.defiant?'　负伤 · 不甘，魂骨掉率提高 2.5 个百分点。':a.boss?'　可将它引到另一头领兽的地盘。':'')+""")
edit('[[114,Canopy50.M,0],[Canopy50.W-172,Canopy50.M,2]]','[]')
edit("if(kind==='road')return atlas46();","if(kind==='road')return forest?groveMap():atlas46();")
edit("a.mood==='猎食'&&a.action&&dis(hero,a)<430","['戒备','蓄势','追猎','冲扑'].includes(a.action)&&dis(hero,a)<430")
key='    advance36(hero,x,y,village);hero.x=x;hero.y=y;how+=dt*1000;'
edit(key,key+"""
    if(forest&&Canopy50.radius(x,y)>=Canopy50.R-9){
      [hero.x,hero.y]=Canopy50.bounds(x,y,38);save();return atlas46(true)
    }""")
splice('   ground49(time);','    if(forest&&a.id>=0&&a.ox<750)',"""   ground49(time);
   if(forest){
    wilderness53(c,camX,camY,vw,vh,time);
    if(!film&&!viewing&&!talking){
      const attack=wild.tick(dt,hero,target?.a,ascent.level(),ascent.size(),grace51>0);
      const report=wild.report();
      if(report){hint49(report);save()}
      if(attack){encounter(attack,true);return}
    }
   }
   if(!film&&!viewing&&!talking)for(const a of cast){
    if(a.wild50)continue;
""")
splice("     const action=a.action==='冲扑'","     if(a===near||a===who||a===clicked48)","     sprite53(c,a,t*.001,small);\n")
edit('const rates=[.05,.10,.18,.35,1];','const rates=[.001,.002,.004,.007,.01];')
edit("!force&&d.trace.length&&roll('bone/'+a.uid)>=rates[tier(a.age)]","!force&&roll('bone/'+a.uid)>=rates[tier(a.age)]+(a.defiant?.025:0)")
edit('初猎必得一块，修为越高越易掉落','魂兽修为越高，越有机会获得魂骨')
edit('十年至十万年掉落率依次为 5%、10%、18%、35%、100%。','十年至十万年掉落率依次为 0.1%、0.2%、0.4%、0.7%、1%。领兽争域后，击败心有不甘的胜者，另加 2.5 个百分点。')
for name,body in [('blood28.js',s),('play27.js',(d/'play27.js').read_text())]:
 (d/name).write_text(re.sub('金叶林(?!缘)','星斗大森林',body))
p=d/'index.html'
p.write_text(p.read_text().replace('</head>','<style>'+read('atlas53.css')+'</style></head>'))
