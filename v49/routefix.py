"""Player walk corrections applied after the normal V49 build."""
from pathlib import Path
import sys,subprocess,hashlib,json
d=Path(sys.argv[1])
def update(f,edits):
 p=d/f
 s=p.read_text()
 for a,b in edits:
  assert s.count(a)==1,(a,s.count(a))
  s=s.replace(a,b)
 if f.endswith('.js'): subprocess.run(['node','--check'],input=s,text=True,check=True)
 p.write_text(s)
update('blood28.js',[
 ('&&!who.pet&&who!==hero&&!(who.id<0)', '&&who!==hero&&!(who.id<0)'),
 ("if(a===hero&&root.classList.contains('dialogue49'))el('strong','',bubble,'我');","if(a===hero&&root.classList.contains('dialogue49'))el('strong','',bubble,who?.pet?who.name:'我');"),
 ('它眯起眼，喉咙里咕噜咕噜地响。','它眯起眼，仰着下巴，又往手心里蹭了蹭。'),
 ("if(!skill){if(d.combo===3)d.heavy49=3;recover48(0,0,0,7);","""if(!skill){
      const heavy=d.combo===3;
      if(heavy){
       d.heavy49=3;
       if(gift==='先声夺人'&&!d.opened49){dmg*=1.6;d.opened49=true}
      }
      recover48(0,0,0,heavy&&gift==='借力回元'?12:7);"""),
 ("d.casts++;recover48(gift==='枯木逢春'?8:0,0,0,-kit.cost);","d.casts++;if(gift==='枯木逢春')d.hp=Math.min(b.hp,d.hp+8);recover48(0,0,0,-kit.cost);"),
 ("follow?'追击':d.aim?'架住':'连击 ×'+d.combo","follow?'追击':d.aim?'架住':d.combo===3?'重击':'连击 ×'+d.combo"),
 ("if(d.soul.index===157&&d.heavy49>0)dmg*=1.5;", "if(style==='break'&&d.soul.index===157&&d.heavy49>0)dmg*=1.5;"),

 ('顺主街向东，过染坊到大树下。入夜后村长在广场北面的家中。','白天到村口广场，找树北侧的村长。入夜后沿广场东北的小路去村长家。'),
 ('去武馆木桩试魂技','去武馆试魂技，或找萧骥陪练'),
 ('沿东侧巷道往南，进临溪武馆。靠近木人桩，释放一次魂技。也可以请萧骥陪练。','从广场向西到万家客栈，沿客栈对面的小巷向南，右转进武馆侧门。在木人桩前或与萧骥切磋时施放魂技。'),
 ('沿街往西，过染坊往南拐。兵器架旁就是练武场。','往西走到万家客栈，看见酒旗就拐进对面的巷子。往南走，右手边就是武馆侧门。'),
 ('setMark48({r,label:info[0],x:info[1],y:info[2],local})',"setMark48({r,label:info[0],x:info[1],y:info[2],local,side:local==='dummy'&&room===0&&hero.y<760})"),
 ('沿东边田埂到河堤横木旁','沿广场东面的田埂走到河岸，再向西走到横木旁'),
 ('沿东边田埂下去，帮我看一眼？','沿东边田埂走到河岸，往西拐就是横木。帮我看一眼？'),
 ("if(!talking||!root.classList.contains('dialogue49')||answers.hidden)return false;", "if(!talking||film||answers.hidden||!answers.children.length)return false;"),
 ("if(mark.bit48&&m.herbs48&mark.bit48||mark.local==='beast48'&&m.beast48){","if(mark.bit48&&m.herbs48&mark.bit48||mark.local==='beast48'&&m.beast48||mark.local==='chief48'&&m.greet48&&room===mark.r&&Math.hypot(hero.x-mark.x,hero.y-mark.y)<50){"),
 ("m.reed49=3;cash(8);","m.reed49=3;if(guides48.get(q)?.local==='doctor48'){guides48.delete(q);route48=null;}cash(8);"),
 ("' 满魂耗 100，附体 4 秒。</p></article>'","' 野外满魂可附体 4 秒。</p></article>'"),
 ("if(teacher&&casts&&!m.art48){m.art48=1;","if(teacher&&casts&&guides48.get(q)?.local==='dummy'){guides48.delete(q);route48=null}if(teacher&&casts&&!m.art48){m.art48=1;"),
 ("ui.info.textContent='三息为一周天 · 每息三秒  饱食 −2  战技经验 +1';","ui.info.textContent='每息 3 秒，消耗 2 饱食，获得 1 点战技经验。三息一周天。';")
])
update('play27.js',[
 (":scope > .arts49 button[data-b22=back]'",":scope > .arts49 button[data-b22=back],:scope > .loom29 .head29 button:first-child'"),
 ("每战首次重击伤害 +60%","首次重击伤害 +60%，切磋时第 3 击为重击"),
 ("每次重击命中额外回复 5 魂力","重击命中额外回 5 魂力，切磋时第 3 击为重击"),

 ("return line+([156,157,158].includes(m.index)", """const spar=kit===a.bind?'单体定身 1.7 秒':kit===a.shadow?'每段普攻连击为魂技增加 7 点基础伤害':kit===a.heal?'回复自身 26 生命':kit===a.ranged?'相距超过 1.55 丈时基础伤害 +20':kit===a.guard?'1.73 秒内反弹一次，反伤 19':'打断蓄力，眩晕 1.45 秒';
  return '切磋 · '+spar+'。野外 · '+line+([156,157,158].includes(m.index)"""),
 ('满魂耗 100，附体 4 秒。','野外满魂可附体 4 秒。')
])
# Dialogue is framed in screen space only. The player still stands exactly
# where they stopped walking. Never change collision, route, save or camera.
update('blood28.js',[
 ('  const ducks49=[];let replyPet49=null;', '  let asideX49=0;const ducks49=[];let replyPet49=null;'),
 ('   const companions=[];\n   if(!film&&(m.first||m.second))',"""   let offset49=0;
   if(village&&talking&&!film&&who&&who!==hero&&!who.prop&&cast.includes(who)&&
      Math.abs(who.y-hero.y)<75&&Math.abs(who.x-hero.x)<70){
     const left=hero.x<=who.x?-1:1, gap=who.pet?57:68;
     if(Math.abs(hero.x-who.x)<gap){
      for(const sign of [left,-left]){
       const x=who.x+sign*gap,y=hero.y;
       if(Math.abs(x-hero.x)>82)continue;
       const land=V.near(room,[x,y]);
       if(Math.abs(land[0]-x)+Math.abs(land[1]-y)>3||!V.clear(room,[hero.x,y],[x,y]))continue;
       offset49=x-hero.x;break
      }
     }
   }
   if(!talking&&moving||rest49||duel49||passing)asideX49=0;
   else asideX49+=(offset49-asideX49)*(1-Math.exp(-dt*23));
   if(Math.abs(asideX49)<.25)asideX49=0;
   const companions=[];
   if(!film&&(m.first||m.second))"""),
 ('    const me=a===hero,x=a.x;', '    const me=a===hero,x=me?a.x+Math.round(asideX49):a.x;'),
 ('Math.sign(a.pass38.dx):me?hero.dir:a.resident&&a.walk', 'Math.sign(a.pass38.dx):me?(talking&&asideX49&&who?(x<who.x?1:-1):hero.dir):a.resident&&a.walk'),
 ("   const heard=!village?", """   const doctor=a.local==='doctor48',helped=doctor&&m.reed49===3;
   const dispute=m.cause49===1?'你跟'+n+'拌了嘴':'你在'+n+'那儿'+incident49();
   const heard=helped?'刚才有人说'+dispute+'。我跟他们讲，你还特地去河边替我找药篓。怎么闹的？':
     doctor?'刚有人来抓药，说'+dispute+'。怎么闹的？':!village?"""),
 ("n+'说你'+incident49()+'。这事当真？';", "dispute+'，这事当真？';"),
 ("   const detail=defend?", """   const detail=helped?'那一篓药是给人救急的，你替我找了回来。我记着这份情，不能让人只听一面之词。':defend?"""),
 ("   voice('咱们一起走，我也被人指指点点。'+rumorName49()+'说你'+incident49()+'，我想听你亲口讲。',[", """   voice(m.cause49===1?'路上连我也挨了几句闲话。你跟'+rumorName49()+'怎么吵起来的？我想听你亲口说。':
      '咱们一起走，我也被人指指点点。听说你在'+rumorName49()+'那儿'+incident49()+'，我想听你亲口讲。',["""),
 ("[defend?'你怎么跟他们说的？':'你也信了？',", "[helped?'你替我说话了？':defend?'你怎么跟他们说的？':'你也信了？',"),
])
# At the fishing pegs a passing NPC used to take the E action. Keep direct
# clicks on the NPC available and use the same timing game for the loaned rod.
fishingSource=(d/'blood28.js').read_text()
start=fishingSource.index('    const hook=stage=>{')
end=fishingSource.index('\n   }\n   case 2:',start)
update('blood28.js',[
 (fishingSource[start:end],"""    if(!api.atBank())return speak(m.pfish?'你上回钓的那尾鱼，我跟大伙说有船那么大。':'柳树底下水浅，等漂沉下去再收竿。',['指一指柳岸钓位',api.showBank]);
    return speak(m.pfish?'水底又有动静。再抛一竿？':'我守了一早上，手都麻了。你来？',[m.pfish?'再钓一尾':'接过钓竿',api.shareRod]);"""),
 ("  const api={say,done,reward:n=>", """  const api={say,done,
    atBank:()=>village&&!room&&hero.y>=807,
    showBank:()=>mark48('bank46'),
    shareRod:()=>fish46(hero.x>2370?'rapid49':'bank46',true),
    reward:n=>"""),
 ("  function fish46(spot){", "  function fish46(spot,borrowed=false){"),
 ("if(caught){add36('i1',caught);add36('x1',1,9);save();gameSound.effect('find')}", """if(caught){
       add36('i1',caught);add36('x1',1,9);
       if(borrowed&&!m.pfish){m.pfish=1;cash(3);addLog('和泥鳅一起钓到鱼，得三铢。可以去找梅婆婆炖汤。')}
       else gameSound.effect('find');
       save()
      }"""),
 ("    if(!near&&village&&!room&&hero.y>=850&&!viewing&&!talking&&!film){", """    if(village&&!room&&hero.y>=850&&!viewing&&!talking){
      const peg=cast.find(a=>(a.local==='bank46'||a.local==='rapid49')&&dis(hero,a)<=61&&withinReach471(a));
      if(peg)near=peg;
    }
    if(!near&&village&&!room&&hero.y>=850&&!viewing&&!talking&&!film){""")
])
p=d/'sw.js'
if p.exists():
 sha=lambda b:hashlib.sha256(b).hexdigest()
 hashes={f.name:sha(f.read_bytes()) for f in sorted(d.iterdir()) if f.name!='sw.js'}
 assert len(hashes)==781+len(list(d.glob('fauna49-*.mp3')))
 data=json.dumps(hashes,separators=(',',':'))
 sw=p.read_text()
 p.write_text(sw[:sw.rindex('})(')+3]+json.dumps(sha(data.encode()))+','+data+');\n')
 subprocess.run(['node','--check',str(p)],check=True)
