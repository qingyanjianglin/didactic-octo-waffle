"""Apply forest-only arena and line-of-sight rules to an assembled stage."""
from pathlib import Path
import sys,subprocess
src=Path(__file__).parent
out=Path(sys.argv[1])
s=(out/'play27.js').read_text()
def edit(old,new,n=1):
 global s
 assert s.count(old)==n,(old,s.count(old))
 s=s.replace(old,new)
def js(name):
 return (src/('arena53-'+name+'.js')).read_text()
edit('    configure(s);return s;','''    if(s.wildAge51)furniture53(s,c);
    configure(s);return s;''')
edit('  function bound(p,npc=false) {',js('physics')+'''  function bound(p,npc=false,s) {
    if(s?.court53){
      const r=npc?24:16,{x,y,side}=s.court53;
      p.x=clamp(p.x,x+r,x+side-r);p.y=clamp(p.y,y+r,y+side-r);return
    }''')
for args,n in [('p,npc',2),('q,true',1),('to,true',1),('aim',1),('p',1),('bounded',1)]:
 edit('bound('+args+')','bound('+args+('' if ',' in args else ',false')+',s)',n)
edit('      if(impact<len){len=impact;ret={x:p.x+dx*len,y:p.y+dy*len}}', '''      if(impact<len){
        len=impact;ret={x:p.x+dx*len,y:p.y+dy*len};
        if(o.cover)Object.defineProperty(ret,'blocked53',{value:o})
      }''')
edit("""    if(s.obstacles.some(o=>distance(o,p)<o.r+p.radius)){
      emit(s,'spark',p,.12);return false;
    }""","""    const wall53=s.obstacles.find(o=>distance(o,p)<o.r+p.radius);
    if(wall53){
      if(wall53.cover)impact53(s,wall53,p,p.friendly?1:stress53(s));
      else emit(s,'spark',p,.12);
      return false
    }
    if(s.court53&&(Math.abs(p.x-500)>220||Math.abs(p.y-252)>220))return false;""")
# Each linear swing and dash stops at the first obstruction. Aimed
# ground eruptions bypass it, so using one hiding place isn't sufficient.
edit("    const basic=type==='light'||type==='heavy',player=basic||type==='skill';","""    if(s.court53&&['skill','ally','heavy','light'].includes(type)&&from&&Number.isFinite(from.x)){
      const wall=shadow53(s,from,b,2);
      if(wall){impact53(s,wall,wall);return}
    }
    const basic=type==='light'||type==='heavy',player=basic||type==='skill';""")
edit("if(['break','shadow','ranged'].includes(s.style)&&clip(s,h,b,4)!==b)", "if((s.court53?s.style!=='heal':['break','shadow','ranged'].includes(s.style))&&clip(s,h,b,4)!==b)")
edit('||clip(s,h,b,3)!==b)continue;\n      let amount=n;', ''')continue;
      const intercepted53=clip(s,h,b,3);
      if(intercepted53!==b){impact53(s,intercepted53.blocked53,intercepted53);continue}
      let amount=n;''')
edit("    const n=b.id?2:1+b.phase;", """    const n=b.id?2:s.wildAge51>=100000?5:s.wildAge51&&s.wildAge51<100?1:1+b.phase;""")
edit("  function pick(s,b,aim){","""  function pick(s,b,aim){
    if(!b.id&&s.wildAge51>=100000){
      const move=['wave','rush','fall','quake'][b.index++%4];
      return move==='quake'&&distance(b,aim)>180?'rush':move
    }""")
edit("    setState(b,'warn',time);","""    setState(b,'warn',s.wildAge51>=100000?Math.max(.61,time-.09):time);""")
# The lord's cross must supersede region-specific mirror/rock patterns.
for variant in ('mirror','rubble'):
 old="if(!b.id&&!b.tracked&&s.variant==='"+variant+"'){"
 edit(old,old.replace("if(","if(s.wildAge51<100000&&"))
edit("      const count=b.tracked||b.id||s.kind==='tutorial'?0:b.phase;", """      if(!b.id&&s.wildAge51>=100000){
        for(const dir of [-1,1])for(const d of [108,216]){
          b.falls.push({x:aim.x+dir*d,y:aim.y},{x:aim.x,y:aim.y+dir*d})
        }
        hint(s,'十字地裂 · 向斜角闪避',1.1);return event(s,'warn')
      }
      const count=b.tracked||b.id||s.kind==='tutorial'||s.wildAge51&&s.wildAge51<100?0:b.phase;""")
# Process every collision before removing a broken barrier; a shielded
# companion and the hero behind it are both protected for that strike.
edit("        for(const u of s.team)if(distance(b,u)<r)hurt(s,u,b,25,'quake');", """        for(const u of s.team)if(distance(b,u)<r&&!(s.court53&&shadow53(s,b,u,4)))hurt(s,u,b,25,'quake');
        if(s.court53)for(const o of s.obstacles)if(distance(o,b)<r+o.r)impact53(s,o,o,stress53(s,true));""")
edit("        const countering=b.reprisal,area=b.falls.slice();", """        const countering=b.reprisal,area=b.falls.slice();
        if(s.court53)for(const o of s.obstacles)if(area.some(r=>distance(o,r)<74+o.r))impact53(s,o,o,stress53(s,true));""")
edit("        b.collided|=1<<i;hurt(s,s.team[i],b,23,'rush');", """        if(s.court53&&shadow53(s,b,s.team[i],3))continue;
        b.collided|=1<<i;hurt(s,s.team[i],b,23,'rush');""")
edit("      if(!b.left&&b.state==='charge'){", """      if(!b.left&&b.state==='charge'){
        if(b.target.blocked53&&!b.target.blocked53.cover.gone){
          impact53(s,b.target.blocked53,b.target,stress53(s,true));
          setState(b,'recover',s.wildAge51>=10000?.53:1.19);return
        }""")
edit("      if(b.phase!==phase){","      if(b.phase!==(s.wildAge51>=100000?Math.max(2,phase):phase)){")
edit("        b.phase=phase;s.phase=phase;b.feint25=false;", "        b.phase=s.phase=s.wildAge51>=100000?Math.max(2,phase):phase;b.feint25=false;")
edit("  return {reply471,chaseReady471,", "  return {clip,reply471,chaseReady471,")
edit('  function hit(s,b,raw,type,critical=false,from=s.hero){','  function hit(s,b,raw,type,critical=false,from=s.hero,projected53=false){')
edit("if(s.court53&&['skill','ally','heavy','light'].includes(type)","if(s.court53&&!projected53&&['skill','ally','heavy','light'].includes(type)")
edit("prior?'echo27':p.type,p.critical);","prior?'echo27':p.type,p.critical,s.hero,true);")
edit('  function obstacle(c,o){',js('art')+'  function obstacle(c,o){')
edit('    let width=1,height=1;', '    let width=1,height=1,mat53=null;')
edit("      c.setTransform(x/1000,0,0,y/460,0,0);", """      if(s.court53){
        const view=frame53(x,y);
        if(!mat53||mat53.width!==x||mat53.height!==y||mat53.ground!==ground.naturalWidth){
          mat53=clearing53(ground,x,y,view);mat53.ground=ground.naturalWidth;
        }
        c.setTransform(1,0,0,1,0,0);c.drawImage(mat53,0,0);
        c.setTransform(view.unit,0,0,view.unit,view.x,view.y)
      }else c.setTransform(x/1000,0,0,y/460,0,0);""")
edit("      if(ground.naturalWidth)c.drawImage(ground,-5,-7,1010,474);", "      if(s.court53){}else if(ground.naturalWidth)c.drawImage(ground,-5,-7,1010,474);")
edit("      for(const b of s.enemies)if(b.hp>0)warnings(c,s,b);", """      if(s.court53){
        for(const a of s.cover53)if(a.gone)coverPaint53(c,a,t,calm);
        c.save();c.beginPath();c.rect(280,32,440,440);c.clip()
      }
      for(const b of s.enemies)if(b.hp>0)warnings(c,s,b);
      if(s.court53)c.restore();""")
edit('        if(u.r){obstacle(c,u);continue}', '''        if(u.r){
          if(u.main53)coverPaint53(c,u.cover,t,calm);
          else if(!u.cover)obstacle(c,u);
          continue
        }''')
edit("          else if(type!==-1)creature32(c,u,w,t,", """          else if(s.wildAge51&&Number.isInteger(s.species53)&&typeof Bestiary53!=='undefined')Bestiary53.draw(c,{species:s.species53,age:s.wildAge51,x:u.x,y:u.y,dir:Math.cos(u.angle)>=0?1:-1,action:u.state,walk:w.walking,cycle:w.cycle||0},t,s.kind==='boss'?1.13:1,false);
          else if(type!==-1)creature32(c,u,w,t,""")
edit('        const end=action22.offset(b,angle,900);', '''        const ray53=action22.offset(b,angle,900);
        const end=s.court53?action22.clip(s,b,ray53,8):ray53;''')
edit("    root.className='a22';if(s.lab27)","    root.className='a22';if(s.court53)root.classList.add('huntArena53');if(s.lab27)")
edit('      action22.lock33(s,x*1000/root.clientWidth,y*460/root.clientHeight);', '''      if(s.court53){
        const v=frame53(root.clientWidth,root.clientHeight);action22.lock33(s,(x-v.x)/v.unit,(y-v.y)/v.unit)
      }else action22.lock33(s,x*1000/root.clientWidth,y*460/root.clientHeight);''')
edit("warn?(flurry?'连击被看穿 · 横移'", "warn?(s.wildAge51>=100000&&warn.attack==='fall'&&!warn.reprisal?'十字地裂 · 斜向闪避':flurry?'连击被看穿 · 横移'")
edit("s.elapsed<3?s.mark33?'踩旗回魂 · 夺旗加分'", "s.elapsed<3?s.court53?(s.wildAge51>=100000?'兽威能击碎掩体 · 及时换位':'绕至岩石或倒木后避开攻击'):s.mark33?'踩旗回魂 · 夺旗加分'")
subprocess.run(['node','--check'],input=s,text=True,check=True)
(out/'play27.js').write_text(s)
s=(out/'index.html').read_text()
edit('</head>',"""<style>
.a22.huntArena53 .a22-boss{right:var(--right);left:auto;grid-template-columns:minmax(0,1fr)}
.a22.huntArena53 .a22-boss,.a22.huntArena53 .a22-me{width:clamp(19cqw,45cqw - 38.5cqh,24.5cqw)}
.a22.huntArena53 .a22-time,.a22.huntArena53 .escape51{top:calc(var(--top) + clamp(57px,16cqh,95px))}
.a22.huntArena53 .escape51{right:calc(var(--right) + clamp(90px,12cqw,162px));padding:.15em .5em}
.a22.huntArena53 .a22-cue{bottom:auto;top:42%;left:var(--left);transform:none;max-width:21cqw;white-space:normal;line-height:1.36;text-align:center}
</style></head>""")
(out/'index.html').write_text(s)
