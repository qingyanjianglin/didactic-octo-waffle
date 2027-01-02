"""Spatial animal calls in the V49 web game. Run after build.py, before SW rehash."""
from pathlib import Path
import json
import re
import subprocess
import sys

root = Path(sys.argv[1])
blood, weather = [root / name for name in ('blood28.js', 'weather45.js')]
b, w = [f.read_text() for f in (blood, weather)]

def edit(s, old, new):
    assert s.count(old) == 1, (old, s.count(old))
    return s.replace(old, new)

# Site-owned original clips. Never emit URLs for missing audio.
tracks = {'chick': ['hen1', 'hen0']}
files = {}
aliases = dict(cat='cat36', dog='dog49', hen='chick', rooster='chick', chick='chick',
               chicken='chick', cow='ox', ox='ox', duck='duck49')
for f in sorted(root.glob('fauna49-*.mp3')):
    assert f.stat().st_size > 0
    if f.stem in ('fauna49-bird4','fauna49-bird5','fauna49-flap'):
        files[f.stem[8:]] = f.name
        continue
    name = re.fullmatch(r'fauna49-([a-z]+)(?:-?\d+)?\.mp3', f.name)
    if not name or name[1] not in aliases:
        raise ValueError(f'Unassigned animal sound {f.name}')
    key = f.stem
    tracks.setdefault(aliases[name[1]], []).append(key)
    files[key] = f.name
if 'flap' in files:
    tracks.setdefault('duck49', []).append('flap')

b = edit(b, '  function villageMix45(){', '''  let replyPet49=null;
  function petReply49(a,wings=false){
   // Prompt response on a real interaction, even in a dialogue or at night.
   replyPet49={a,wings};soundDelay45=0
  }
  function villageMix45(){''')
b = edit(b, '''   let d=Infinity;
   for(const a of baseCast)if(a.local==='chick')d=Math.min(d,dis(hero,a));
   gameSound.village45(room,outdoors36,sky45.rain,part()===4,d,cl((hero.y-712)/205,0,1))''',
'''   const animals=[];
   for(const a of baseCast)if(a.pet)animals.push({
    kind:a.local,id:room+'-'+a.i,dx:a.x-hero.x,dist:dis(hero,a),
    reply:replyPet49?.a===a?(replyPet49.wings?'wings':'call'):null
   });
   replyPet49=null;
   gameSound.village45(room,outdoors36,sky45.rain,part()===4,animals,cl((hero.y-712)/205,0,1),
     !!(viewing||talking||passing||duel49),room===0&&Math.hypot(hero.x-1940,hero.y-407)<295)''')
for line in [
    "['挠挠下巴',()=>{a.purr=2;",
    "m.cat36=1;m.catday36=day36+1;a.fed=true;a.purr=2;",
    "a.follow46=!a.follow46;a.walk=false;",
    "a.fed=true;a.purr=1.8;a.walk=false;",
    "[cow?'摸摸牛头':'轻抚羽毛',()=>{a.purr=2;",
    "['学一声鸡叫',()=>{a.purr=1.5;",
]:
    b = edit(b, line, line+('petReply49(a,!cow);' if '轻抚羽毛' in line else 'petReply49(a);'))

if 'duck49' in tracks:
    # Consume the actual painted positions, including the old ferry's low tide.
    b = edit(b,'  let replyPet49=null;', '  const ducks49=[];let replyPet49=null;')
    b = edit(b,'   const animals=[];', '   const animals=ducks49.slice();')
    b = edit(b,'   if(village)field35(small?0:t*.001);', '   ducks49.length=0;if(village)field35(small?0:t*.001);')
    b = edit(b,'  function duck(x,y,d,t){', '''  function duck(x,y,d,t){
   if(village)ducks49.push({kind:'duck49',id:room+'-duck'+ducks49.length,dx:x-hero.x,dist:Math.hypot(x-hero.x,y-hero.y)});''')

if 'dog49' in tracks:
    # A dye-house yard dog belongs to the world, not a fixed off-screen speaker.
    b = edit(b, '    if(!room)sideDoors47.forEach', "    if(!room)fixed.push(['阿黄',1435,495,'dog49']);\n    if(!room)sideDoors47.forEach")
    b = edit(b, "const pet=local==='ox'||", "const pet=local==='dog49'||local==='ox'||")
    b = edit(b, "case 'cat36':return catTalk41(a);", """case 'dog49':
       return soloLine(a.follow46?'阿黄回头望着梁家染坊，尾巴还在摇。':'一只黄狗从染坊门口跑过来，先闻了闻我的鞋。',[
        ['挠挠耳根',()=>{a.purr=2;a.walk=false;petReply49(a);soloLine('它扬起脑袋，把另一只耳朵也凑了过来。',[invite46(a),bye])}],
        ['轻轻唤它',()=>{a.purr=1.6;petReply49(a);soloLine('“阿黄。”它竖起耳朵，短短地应了一声。',[invite46(a),bye])}],invite46(a),bye]);
     case 'cat36':return catTalk41(a);""")
    b = edit(b, "if(a.pet){if(a.local==='cat36')cat36(a,time);", "if(a.pet){if(a.local==='dog49')dog49(a,time);else if(a.local==='cat36')cat36(a,time);")
    b = edit(b, "  function cat36(a,t){", """  function dog49(a,t){
    const ink='#392126',tan='#b56829',sun='#e39943',cream='#ffe1a6',brown='#774127';
    const s=a.walk?Math.sin(a.step46||0):0,wag=Math.sin(t*(a.purr>0?18:8)+.17);
    c.save();c.translate(Math.round(a.x),Math.round(a.y));c.scale(a.dir*2,2);
    const p=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(Math.round(x),Math.round(y),w,h)};
    for(const j of [-1,1])for(const d of [-1,1]){
      const q=s*d*j,x=d*6+j*1.5+q*2,y=-1-Math.max(0,q*2);
      p(x-2,y-6,4,7,ink);p(x-1,y-6,2,5,j===1?tan:brown);p(x-1,y-1,3,1,cream)
    }
    c.translate(0,-Math.round(Math.abs(s)));
    for(let i=0;i<8;i++){
      const x=-9-i*.85+Math.max(0,i-5)*1.9+wag*i*.39,y=-10-i*1.08;
      p(x-2,y,5,4,ink);p(x-1,y+1,3,2,i>5?cream:sun)
    }
    p(-10,-12,20,7,ink);p(-8,-14,16,11,ink);p(-9,-11,18,6,tan);p(-7,-13,14,5,sun);
    p(-6,-6,12,2,cream);p(6,-12,4,7,cream);p(6,-12,5,2,'#af3926');p(8,-10,2,2,'#fed667');
    c.translate(9,a.purr>0?-2:Math.round(Math.cos(t*3)));
    p(-4,-20,9,8,ink);p(-3,-23,3,4,ink);p(2,-23,2,4,ink);p(-5,-21,4,6,ink);
    p(-3,-19,7,6,sun);p(-4,-20,3,5,brown);p(-3,-21,2,3,brown);
    p(1,-15,8,4,ink);p(0,-15,7,3,cream);p(6,-16,3,2,ink);
    p(1,-18,2,a.purr>0||Math.sin(t*1.6)>.97?1:2,ink);
    if(a.purr>0||a.walk)p(4,-12,2,2,'#ef8570');
    c.restore()
  }
  function cat36(a,t){""")

# Route through the same ambient bus as the river, birds and rain. Existing
# front-end overrides for hen0 / hen1 still pass through the normal decoder.
w = edit(w,"   const r=await fetch('env45-'+key+'.mp3');","   const r=await fetch(animalFiles[key]||'env45-'+key+'.mp3');")
w = edit(w,'let bird=0,hen=0,indoor=false,nextBird=ctx.currentTime+1.4,nextHen=0,','let bird=0,indoor=false,nextBird=ctx.currentTime+1.4,')
w = edit(w,'node.onended=()=>{calls.delete(item);','node.onended=()=>{item.pan?.disconnect();calls.delete(item);')
w = edit(w,'   calls.clear();loops.clear()', '   calls.clear();loops.clear();activePet=null;answer=null;roomLast=-1;gap=0')
w = edit(w, '  function mix(room,open,rain,night,distance,shore){', '''
  const animalFiles=__FILES__,animalKeys=__TRACKS__;
  // Per-recording trim before distance and the user's ambient gain. The
  // sharp transients of a bark and the duck call have notably lower RMS.
  const trim49={hen0:3.65,hen1:1.95,flap:1.32,'fauna49-cat':2.24,
   'fauna49-dog':3.35,'fauna49-cow':3.15,'fauna49-duck':3.05};
  const until=new Map(),turn=new Map();
  let answer=null,activePet=null,gap=0,roomLast=-1,birdZone='',lastSong=-10,localSong=true;
  function animalsAt(room,open,rain,night,sources,quiet){
   const now=ctx.currentTime;
   if(roomLast!==room){
    if(activePet&&calls.has(activePet))retire(activePet);
    roomLast=room;answer=activePet=null;gap=0
   }
   const volume=a=>clamp((252-a.dist)/176)*(1-(open?rain*.6:0))*(night?.76:1);
   const pan=a=>Math.min(.72,Math.max(-.72,a.dx/265));
   // A passed animal fades as one walks away. Another chicken cannot drag
   // a still-playing call across to its side of the road.
   if(activePet&&calls.has(activePet)){
    const a=sources.find(v=>v.id===activePet.id);
    smooth(activePet.gain.gain,a?activePet.level*volume(a):0,.07);
    if(a&&activePet.pan)smooth(activePet.pan.pan,pan(a),.06)
   }else activePet=null;
   const candidates=[];
   for(const a of sources){
    const keys=animalKeys[a.kind];
    if(!keys||a.dist>520)continue;
    for(const key of keys)read(key);
    if(a.kind==='chick'&&animalFiles.flap)read('flap');
    if(a.reply)answer={id:a.id,expires:now+4.6,wings:a.reply==='wings'&&animalFiles.flap};
    if(a.dist>165||now<(until.get(a.kind)||0))continue;
    if(night&&!['cat36','dog49'].includes(a.kind)||open&&rain>.77)continue;
    candidates.push(a)
   }
   if(answer&&now>answer.expires)answer=null;
   const direct=answer&&sources.find(a=>a.id===answer.id&&a.dist<180);
   if(!direct&&(quiet||now<gap||activePet))return;
   const a=direct||candidates.sort((x,y)=>x.dist-y.dist)[0];
   if(!a)return;
   if(activePet){
    if(activePet.id===a.id)return;
    retire(activePet);activePet=null
   }
   const wings=direct&&answer.wings&&clips.has('flap');
   const keys=wings?['flap']:animalKeys[a.kind],start=wings?0:turn.get(a.kind)||0;
   let index=start;
   for(let i=0;i<keys.length&&!clips.has(keys[index]);i++)index=(index+1)%keys.length;
   const key=keys[index],buffer=clips.get(key);
   if(!buffer)return;
   if(!wings)turn.set(a.kind,(index+1)%keys.length);
   const level=(trim49[key]||1.85)*(direct?1.1:1);
   const output=ctx.createStereoPanner?.();
   if(output){output.pan.value=pan(a);output.connect(bus)}
   const item=sound(key,buffer,output||bus,level*volume(a));
   item.id=a.id;item.pan=output;item.level=level;
   activePet=item;
   if(wings)answer.wings=false;else answer=null;
   const length=Math.min(3.2,buffer.duration);
   if(buffer.duration>length){
    const retireLater=()=>{
     if(activePet===item&&calls.has(item))retire(item)
    };
    setTimeout(retireLater,Math.max(50,length*1000-220))
   }
   gap=now+length+.65;
   nextBird=Math.max(nextBird,gap);
   until.set(a.kind,now+length+6+Math.random()*6)
  }
  function mix(room,open,rain,night,sources,shore,quiet,underTree){'''.replace('__FILES__',json.dumps(files)).replace('__TRACKS__',json.dumps(tracks)))
old = w[w.index("   const near=clamp((224-distance)/157);"):w.index("   if(rain<.22&&now>=nextBird){")]
w = edit(w,old,'''   animalsAt(room,open,rain,night,sources,quiet);
   for(const a of calls)if(a.key.startsWith('bird'))smooth(a.gain.gain,a.level*(1-rain)*(activePet?.36:1),.14);
   if(!open||night)return;
   const habitat=room===14||room===0&&shore>.24?'bird5':room===1||room===11||underTree?'bird4':'';
   if(habitat!==birdZone){
    birdZone=habitat;localSong=true;
    if(animalFiles[habitat])nextBird=Math.max(gap,lastSong+5,Math.min(nextBird,now+.8))
   }
''')
w = edit(w, "    const key='bird'+bird,b=read(key);", """    const local=localSong&&animalFiles[habitat]&&!failed.has(habitat);
    const key=local?habitat:'bird'+bird,b=read(key);""")
w = edit(w, '     sound(key,b,air,.91+Math.random()*.25);', '''     sound(key,b,air,.91+Math.random()*.25);
     localSong=!local;lastSong=now;''')
for f,s in [(blood,b),(weather,w)]:
    subprocess.run(['node','--check'],input=s,text=True,check=True)
for f,s in [(blood,b),(weather,w)]:
    f.write_text(s)
print("Animal calls:",tracks)
