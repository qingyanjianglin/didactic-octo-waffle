"""Assemble the standalone web release, preserving the entire previous release and its local saves."""
from pathlib import Path
import sys,subprocess,json,hashlib
d=Path(sys.argv[1])
src=Path(__file__).parent
for f in ['traits50.py','roads50.py','art50.py']:
 subprocess.run([sys.executable,str(src/f),str(d)],check=True)
def read(f):return (src/f).read_text()
def edit(a,b,n=1):
 global s
 assert s.count(a)==n,(a[:140],s.count(a),n)
 s=s.replace(a,b)
def done(f):
 if f.endswith('.js'):subprocess.run(['node','--check'],input=s,text=True,check=True)
 (d/f).write_text(s)
s=(d/'play27.js').read_text()
edit("dbKey=legacyKey45+'-v49'","dbKey=legacyKey45+'-v50'")
edit("const prior45=localStorage.getItem(legacyKey45+'-v48.1')","const prior45=localStorage.getItem(legacyKey45+'-v49')||localStorage.getItem(legacyKey45+'-v48.1')")
edit("乌 桐 村　·　V49","乌 桐 村　·　V50")
edit("strength:scale*strength,grace:", "strength:scale*strength*num(c.wildForce50,1,.5,3),grace:")
edit("在世界地图选择金叶林。到林中寻找兽迹，十级可猎环。","在世界地图选择金叶林。沿营地东侧主道，找百年苔角鹿或灰爪狸辨迹，十级可猎首环。")
done('play27.js')
s=(d/'blood28.js').read_text()
edit('const people32=(()=>{',read('forest50.js')+'\n'+read('grove50.js')+'\nconst people32=(()=>{')
edit('[[327,331],[841,276],[551,225],[193,432],[405,539],[985,444],[685,362],[764,525]]','Canopy50.camp')
edit("if(map===1)folk.push(['苔角鹿',424,360,-1],['灰爪狸',895,385,-2]);","")
edit('[557,447],[526,400]', '[547,Canopy50.M],[526,400]')
edit('[[93,388,0],[1082,374,2]]','[[114,Canopy50.M,0],[15189,Canopy50.M,2]]')
edit('q.x>=0&&q.x<=(q.map===0&&!q.mem?.room34?3030:1200)&&q.y>=0&&q.y<=(q.map===0&&!q.mem?.room34?1220:675)',
     'Canopy50.valid(q.forest50)&&q.x>=0&&q.x<=(q.map===1?Canopy50.W:q.map===0&&!q.mem?.room34?3030:1200)&&q.y>=0&&q.y<=(q.map===1?Canopy50.H:q.map===0&&!q.mem?.room34?1220:675)')
edit('q.map=map;[q.x,q.y]=spawn[map]', 'if(map===1&&q.map!==1)q.forest50=Canopy50.fresh(q.forest50?.seed);q.map=map;[q.x,q.y]=spawn[map]')
edit('  const [worldW,worldH]=village?V.dimensions(room):[1200,675];',read('hunt50.js')+'''
  const [worldW,worldH]=forest?[Canopy50.W,Canopy50.H]:village?V.dimensions(room):[1200,675];''')
edit('const localLand=(i,x,y)=>village?', 'const localLand=(i,x,y)=>forest?wild.local(x,y):village?')
edit("for(const a of cast){a.ox=a.x;a.oy=a.y}","for(const a of cast)if(!a.wild50){a.ox=a.x;a.oy=a.y}")
edit("从村口选金叶林，靠近苔角鹿或灰爪狸，选择迎战。到达十级后可以猎环。","从村口选金叶林。沿林口东侧主路找百年苔角鹿或灰爪狸，十级后可猎首环。")
edit("if(map===1&&a.id<0){","if(forest&&a.wild50)return encounter(a);\n   if(map===1&&a.id<0){")
# Remove the now-unreachable one-screen hunting interaction.
i=s.index('   if(map===1&&a.id<0){');j=s.index('   if(!map&&a.i>=8)',i);s=s[:i]+s[j:]
edit("soloLine('鹿角擦过树干。北坡那株紫露草就在它身后。'", "soloLine('苔角鹿 · 92年 · 8级，守着紫露草。'")
edit("bossName:'苔角鹿',solo:true,skipGuide:true,count:1,enemyHp:485","bossName:'苔角鹿 · 8级',solo:true,skipGuide:true,count:1,enemyHp:485")
edit('  const hud48=film?null:mount48();',"""  const hud48=film?null:mount48();
  if(forest){
   root.classList.add('forest50');
   const route=btn(bar,'林中图',groveMap,'way50');
   forestBar=btn(root,'',()=>{if(near?.wild50)approach(near);else groveMap()},'depth50');
   inspect=el('span','',forestBar);
   landmark=el('progress','',forestBar);landmark.max=100;
   landmark.setAttribute('aria-label','入林深度')
  }""")
edit("a.b.setAttribute('aria-label',(a.id<0?", "if(a.wild50){a.b.setAttribute('aria-label','观察 · '+woodLabel(a));a.b.dataset.beast=a.j;a.b.hidden=true;continue}\n    a.b.setAttribute('aria-label',(a.id<0?")
edit("if(hud48)hud48(false,t);","if(hud48)hud48(false,t);if(forest)alongTrail();")
edit("pick=cast.reduce((p,a)=>{","pick=cast.reduce((p,a)=>{\n      if(a.down)return p;")
edit('if(!village&&pick)approach(pick)', 'if(!village&&pick&&(!forest||dis(hero,pick)<365))approach(pick)',2)
edit("const current=map===0?null:near;","const current=map===0||near?.wild50?null:near;")
edit('ducks49.length=0;if(village)field35(small?0:t*.001);', 'ducks49.length=0;if(forest)scenery.draw(c,camX,camY,vw,vh,small?0:t*.001,hero,cast);else if(village)field35(small?0:t*.001);')
edit('if(duel49?.a===a)continue;', 'if(a.wild50){wild.move(a,dt,hero,target?.a);continue}\n    if(duel49?.a===a)continue;')
edit('for(const a of [...cast,...companions,...decor47,hero].sort((a,b)=>a.y-b.y)){', '''let visible50=cast;
   if(forest)visible50=cast.filter(a=>{
    const show=!a.down&&a.x>=camX-135&&a.x<=camX+vw+135&&a.y>=camY-40&&a.y<=camY+vh+170;
    if(!show&&a.b&&!a.b.hidden)a.b.hidden=true;
    return show
   });
   for(const a of [...visible50,...companions,...decor47,hero].sort((a,b)=>a.y-b.y)){''')
edit('if(!me&&a.id<0){arena22.creature32', '''if(a.wild50){
     arena22.creature32(c,{x,y:a.y,angle:(a.walk?a.dir:d)>0?0:Math.PI},{walking:a.walk&&!talking,cycle:a.cycle||0},time,.75+a.tier*.067,a.model,small);
     if(a===near||a===who||a===clicked48){
      c.save();c.strokeStyle=Canopy50.shade[a.tier];c.lineWidth=2;
      c.beginPath();c.ellipse(x,a.y+1,40,11,0,0,Math.PI*2);c.stroke();c.restore()
     }
     continue
    }
    if(!me&&a.id<0){arena22.creature32''')
edit("if(!a||viewing||film||passing)return;", "if(!a||a.down||viewing||film||passing)return;")
edit('if(dis(hero,a)<129)return talk(a);','if(a.down)return;\n   if(dis(hero,a)<129)return talk(a);')
edit('if(shell46&&a.resident&&(a.r!==room||dis(hero,a)>120||!withinReach471(a)))approach(a);','if(forest&&dis(hero,a)>148)approach(a);else if(shell46&&a.resident&&(a.r!==room||dis(hero,a)>120||!withinReach471(a)))approach(a);')
edit('const w=village?Math.min(worldW,', '''const w=forest&&!talkZoom?Math.max(906,width/height*(m.camera33===2?477:m.camera33===1?851:627)):village?Math.min(worldW,''')
edit("function wipe(){root.classList.remove('dialogue49');","function wipe(){bubble.classList.remove('survey50');root.classList.remove('dialogue49');")
done('blood28.js')
s=(d/'index.html').read_text()
edit('V49</title>','V50</title>')
edit('</head>',"""<style>
.world32.forest50 .depth50{display:flex;position:absolute;z-index:2;top:calc(var(--y48) + clamp(35px,8.6cqh,58px));left:50%;transform:translateX(-50%);height:auto;min-height:0;padding:.31em 1.1em .45em;flex-direction:column;border:0;border-radius:0;background:linear-gradient(90deg,transparent,#142922eb 8% 92%,transparent);color:#ffebbe;gap:.23em;font:600 var(--ui48)/1.2 var(--sans48);white-space:nowrap;text-shadow:0 1px 2px #000}
.world32.forest50 .depth50[hidden]{display:none}
.forest50 .depth50 progress{width:100%;height:3px;appearance:none;border:0;accent-color:#e6c17d;background:#849c71}
.forest50 .depth50 progress::-webkit-progress-bar{background:#798470}
.forest50 .depth50 progress::-webkit-progress-value{background:#eac46a}
.world32.forest50 .say32.survey50{left:50%!important;top:4cqh!important;transform:translateX(-50%)!important;max-width:94cqw;min-width:min(44cqw,350px);text-align:center;background:linear-gradient(90deg,#162b28f5,#20332ef5);border:1px solid #e4c48b;color:#ffe4a8;font:600 clamp(15px,3.5cqh,24px)/1.55 var(--sans48);padding:.4em 1.15em;text-shadow:0 1px 1px #13191a;border-radius:3px;pointer-events:none}
.world32.forest50 .say32.survey50:after{display:none}
.forest50 .say32.survey50+.answers32{left:50%;right:auto;bottom:5cqh;transform:translateX(-50%);width:94cqw;max-width:94cqw;display:flex;justify-content:center}
.world32.forest50 .say32.survey50+.answers32 button{padding:.45em .7em;min-height:40px;border-radius:3px;font-size:clamp(14px,3.5cqh,22px)}
.forest50 .beastInfo50{display:block;font-size:.85em;padding-top:.3em}
.forest50 .depth50.close50{padding-inline:1.7em}
.forest50 .woodMap50 .mapBar46:last-child{font-size:var(--ui48);white-space:normal}
@container(max-width:730px){.world32.forest50 .depth50{font-size:11px;left:54%}.forest50 .bar32>button{padding:.2em .3em}}
</style></head>""")
done('index.html')
# Retire the two obsolete sprite families only after checking all production code.
outdated=list(d.glob('hero32-*.webp'))+list(d.glob('folk32-*.webp'))
assert len(outdated)==33
for f in d.iterdir():
 if f.name!='sw.js' and f.suffix in ('.css','.js','.html'):
  assert all(key not in f.read_text() for key in ['hero32-','folk32-'])
for f in outdated:f.unlink()
sw=d/'sw.js' 
if sw.is_file():
 sha=lambda b:hashlib.sha256(b).hexdigest()
 hashes={f.name:sha(f.read_bytes()) for f in sorted(d.iterdir()) if f.name!='sw.js'}
 assert len(hashes)==755
 data=json.dumps(hashes,separators=(',',':'))
 code=sw.read_text()
 s=code[:code.rindex('})(')+3]+json.dumps(sha(data.encode()))+','+data+');\n'
 done('sw.js')
