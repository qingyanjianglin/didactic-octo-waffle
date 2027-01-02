"""Integrate field, quest, equipment and combat with one validated player record."""
import sys,subprocess
from pathlib import Path
base=Path(__file__).parent
out=Path(sys.argv[1])
def edit(a,b,n=1):
 global s
 assert s.count(a)==n,(a[:110],s.count(a))
 s=s.replace(a,b)
def part(a,b,code):
 global s
 i=s.index(a);j=s.index(b,i+1)
 s=s[:i]+code+s[j:]
def end(name):
 if name.endswith('.js'):subprocess.run(['node','--check'],input=s,text=True,check=True)
 (out/name).write_text(s)
s=(out/'blood28.js').read_text()
edit('const Wild51=(()=>{','\n'.join((base/f).read_text() for f in ['bones52.js','guild52.js','hunt52.js'])+'\nlet reward52=null;\nconst Wild51=(()=>{')
edit('  function encounter(a,ambush51=false){',(base/'field52.js').read_text()+'\n  function encounter(a,ambush51=false){')
edit('const d=q.forest50,canRing=!state.ring&&ascent.level()>=10&&a.j<2&&[2,3].includes(state.childhood?.stage);',"""const d=q.forest50,s=huntData52(),hire=Guild52.contract(s.guild),ready=ascent.size()<9&&ascent.level()>=(ascent.size()+1)*10;""")
part('    function battle(){\n     if(canRing)', '     bridge22.run({title:regionName(a.x)',"""    function battle(recruit=false){
     if(a.down||!here())return;
     const helper=recruit&&hire&&hire.maxAge>=a.age?Guild52.use(s.guild):null;
     done();reset();
     const allies=squad(m).slice();
     if(helper)allies.unshift({name:helper.name,role:'guard',power:2.35+helper.level*.04,model:10});
     allies.length=Math.min(2,allies.length);
     const trial=helper?Wild51.challenge(a.age,Math.max(helper.level,ascent.level()),Math.max(helper.rings,ascent.size())):trial51(a);
     if(helper)trial.wildForce50*=.64;
     if(helper)log33(helper.name+'随队猎杀'+a.name+'。');
""")
part("        cash(n);\n        log33('击退'+a.age", "       }else if(r.outcome==='exit')", """        threat51=null;grace51=5;
        award52(a,n)
""")
part("    if(a.j<2&&!state.ring&&!canRing)options.push", "    options.push(['退开'", """    options.push([ready?'迎战 · 猎取魂环':'迎战 · 历练',()=>battle(false)]);
    if(hire&&a.age<=hire.maxAge)options.push(['请'+hire.name+'出手',()=>battle(true)]);
    else options.push([hire?'更换帮手':'雇人猎魂',()=>{const back=()=>{done();encounter(a)};Guild52.open({...ctx52(back),onHired:back},'hire')}]);
""")
edit("Canopy50.tiers[a.tier]+' · '+a.mood+' · '+wildRisk(a)+'　'+a.note", """Canopy50.tiers[a.tier]+' · '+a.mood+' · '+wildRisk(a)+'　'+a.note+
     (ready?'　吸收成功率 '+Hunt52.risk(state,a.age,ascent.level()).chance+'%':'')+
     (hire&&a.age>hire.maxAge?'　超过'+hire.name+'的猎杀范围。':'')""")
edit("['魂环',()=>{save();ring29.open(explore)}]", "['魂环',hall52]")
edit("    p.add('随身药囊',medicine48,", """    p.add('魂骨',()=>Bones52.open(ctx52()),'吸收、搭配和更换','gold36');
    p.add('宗门与交易',()=>Guild52.open(ctx52()),'暗器、兵器、拍卖与雇猎');
    p.add('随身药囊',medicine48,""",2)
edit("    btn(grid,'生计与背囊',lifeMenu36);","""    btn(grid,'魂骨',()=>Bones52.open(ctx52()));btn(grid,'宗门',()=>Guild52.open(ctx52(),'sect'));
    btn(grid,'雇人猎魂',()=>Guild52.open(ctx52(),'hire'));btn(grid,'拍卖会',()=>Guild52.open(ctx52(),'auction'));
    btn(grid,'兵器铺',()=>Guild52.open(ctx52(),'trade'));btn(grid,'兵器囊',()=>Guild52.open(ctx52(),'equip'));
    btn(grid,'生计与背囊',lifeMenu36);""")
edit("btn(grid,'魂环',()=>ring29.open(explore))","btn(grid,'魂环',hall52)")
edit("    if(m.beast48)return done();", "    if(m.beast48)return done();")
edit("enemyHp:485,discipline:true,title:'北坡 · 守草的苔角鹿'", "...Wild51.challenge(92,ascent.level(),ascent.size()),discipline:true,title:'北坡 · 守草的苔角鹿'")
part("            m.beast48=1;gameSound.effect('find');log33('苔角鹿退进了林子", "          }else soloLine('先退到坡下", """            m.beast48=1;gameSound.effect('find');
            award52({type:0,name:'苔角鹿',age:92},3)
""")
edit("  const hud48=film?null:mount48();","""  const hud48=film?null:mount48();
  if(!film&&reward52){
   const gift=reward52;reward52=null;
   requestAnimationFrame(()=>{if(here())prize52(gift.a,gift.news)})
  }""")
edit("沿林口东侧主路找百年苔角鹿或灰爪狸，十级后可", "击杀魂兽后收好魂环，十级后可")
end('blood28.js')
s=(out/'ring29.js').read_text()
edit('   if(!p.ring)return [];',"""   if(!p.ring)return [];
   if(p.hunt52?.rings?.length&&p.hunt52.rings.length===1+(p.gorge?.ring?1+(p.path?.rings?.length||0):0)){
     return p.hunt52.rings.map(a=>[a.name+' · '+a.age+'年',[4,1,2,3,5,0,2,1][a.type]])
   }""")
end('ring29.js')
s=(out/'play27.js').read_text()
edit("function validSave(p,e){","""function validSave(p,e){
  if(p?.hunt52!==undefined&&!Hunt52.valid(p))return false;""")
edit("  if(state.water32)pixel32.localHunt(c,b);","""  if(state.water32)pixel32.localHunt(c,b);
  const target52=quarry52(b);
  if(target52){
    Object.assign(c,Wild51.challenge(target52.age,ascent.level(),ascent.size()));
    c.bossName=target52.name+' · '+target52.age+'年'
  }""")
edit("  bonuses(p,config);blood28.modify(p,config);","""  bonuses(p,config);blood28.modify(p,config);
  if(p.hunt52)Hunt52.apply(p,config);""")
edit("function victory(b){","""function quarry52(b){
  if(b.kind==='apex'){const [name,age,type]=ascent.beast(b);return {name,age,type}}
  if(!['field','leagueHunt'].includes(b.kind))return null;
  const i=['deer','cat','rhino','falcon'].indexOf(b.id);
  return i<0?null:{name:['苔角鹿','灰爪狸','岩背犀','风纹隼'][i],age:[125,168,650,580][i],type:i}
}
function victory(b){
  const target=quarry52(b);
  if(target&&state.water32){
    pendingReward=battle=null;reward52=Hunt52.collect(state,target);
    if(b.kind==='apex')state.coins=Math.min(1e7,state.coins+12);
    addLog('获得'+target.name+'的'+target.age+'年魂环。');writeCheckpoint();
    return explore()
  }""")
edit("  if(p)options.push(['继续上次进度',()=>resume('same',true)]);","  if(p)options.push([p.hunt52?.death?'查看陨落记录':'继续上次进度',()=>resume('same',true)]);")
edit("  const p=db.slots[e].auto;\n  if(!p)return title();","""  const p=db.slots[e].auto;
  if(!p)return title();
  if(p.hunt52?.death){state=clone(p);return Hunt52.end(state)}""")
edit("function explore(){\n  if(!state)return title();","""function explore(){
  if(!state)return title();
  if(state.hunt52?.death)return Hunt52.end(state);""")
edit(" const types=['全部','装备','材料','补给','魂骨'];"," const types=['全部','装备','材料','补给','剧情传承'];")
edit("['魂环与魂骨 · '+n+", "['魂环与传承 · '+n+")
edit("    if(p.ring)add(p.ring==='cat'?1:4,p.ring==='cat'?'灰爪狸':'苔角鹿','一环');","""    if(p.hunt52?.rings?.length&&p.hunt52.rings.length===ringCount(p)){
      p.hunt52.rings.forEach((a,i)=>add([4,1,2,0,5,3,2,1][a.type],a.name+' · '+a.age+'年',(i+1)+'环'))
    }else{
    if(p.ring)add(p.ring==='cat'?1:4,p.ring==='cat'?'灰爪狸':'苔角鹿','一环');""")
edit("    if(p.path?.second)(p.front?.twin||[]).forEach((k,i)=>add(", "    }\n    if(p.path?.second)(p.front?.twin||[]).forEach((k,i)=>add(")
edit("稳妥路线必定成功。越阶路线的成功率受血脉契合与仙草影响，成功后魂技伤害提高。","先猎取魂环，再看体魄和年限决定是否吸收。")
edit("  const x=init();return i===0?100:Math.min(100,58+((jobs[t][i][2]+t)%5===branch()?23:0)+x.miss*22+(x.brew?20:0))", "  return Hunt52.risk(state,jobs[t][i][1],level()).chance")
edit("吸收失败保留等级，下次提升成功率。可先去江湖寻仙草。","收好魂环后可在魂环页查看重伤或爆体风险。")
end('play27.js')
s=(out/'index.html').read_text()
edit('</head>','<style>\n'+(base/'field52.css').read_text()+'\n</style></head>')
end('index.html')
