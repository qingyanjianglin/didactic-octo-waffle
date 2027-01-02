"""Keyboard motion, village visibility and floor queries."""
import sys,subprocess
from pathlib import Path
p=Path(sys.argv[1])/'blood28.js'
s=p.read_text()
def replace(a,b):
 global s
 assert s.count(a)==1,(a,s.count(a))
 s=s.replace(a,b)
# The old free() copied each wall into a new array for each candidate and near()
# uses many candidates. Test against the source rectangles in place.
replace('function free(r,p){const [outer,...walls]=bounds[r];return inside(p,outer)&&!walls.some(b=>inside(p,b))}', '''function free(r,p){
   const walls=bounds[r];
   if(!inside(p,walls[0]))return false;
   for(let i=1;i<walls.length;i++)if(inside(p,walls[i]))return false;
   return true
  }''')
replace('    // Slab intersection, so even a short diagonal cannot clip a corner.','''    const xmin=Math.min(a[0],b[0]),xmax=Math.max(a[0],b[0]),
          ymin=Math.min(a[1],b[1]),ymax=Math.max(a[1],b[1]);
    // Slab intersection, so even a short diagonal cannot clip a corner.''')
replace('const box=bounds[r][k];let lo=0,hi=1;', '''const box=bounds[r][k];
      if(xmax<box[0]||xmin>box[2]||ymax<box[1]||ymin>box[3])continue;
      let lo=0,hi=1;''')
# Remove manual-only scans of off-screen landmarks. Retain the route the player selected.
i=s.index('  const leads471=');j=s.index('  function area471(',i)
s=s[:i]+s[j:]
i=s.index('  function steeringHint471(');j=s.index('  function setMark48(',i)
s=s[:i]+s[j:]
replace("    }else if(!target)label=steeringHint471(t,vx,vy)||''","    }")
replace('if(e.type===\'keydown\'&&e.repeat&&pressed.has(e.code)){e.preventDefault();return}',"""if(e.type==='keydown'&&e.repeat&&/^(Arrow|Key[WASD])/.test(e.code)){e.preventDefault();return}""")
# Cull before DOM writes (including hidden hit areas). Residents remain simulated off-screen.
replace('   let visible50=cast;',"""   let visible50=cast;
   if(village&&!room)visible50=cast.filter(a=>{
     const show=a.x>=camX-175&&a.x<=camX+vw+175&&a.y>=camY-86&&a.y<=camY+vh+228;
     if(!show&&a.b&&!a.b.hidden)a.b.hidden=true;
     return show
   });""")
replace('let camX=0,camY=0,scale=1,width=0,height=0,prev=0,dt=0,how=0,ux=0,uy=0,near=null;',"""let camX=0,camY=0,scale=1,width=0,height=0,prev=0,dt=0,how=0,ux=0,uy=0,near=null;
  let movingTime51=0;""")
# Same micro-step integration for keyboard, stick and tap. Spread a long display frame
# over several subsequent frames, with no extra motion when a key is released.
replace('    const sp=(duel49?.65:', '''    const held51=village&&!target&&!duel49;
    const frame51=held51&&movingTime51?Math.min(.045,movingTime51*.45+dt*.55):dt;
    movingTime51=held51?frame51:0;
    const sp=(duel49?.65:''')
replace(')))*dt/Math.max(Math.hypot(vx,vy),1);',')))*frame51/Math.max(Math.hypot(vx,vy),1);')
replace('    let [x,y]=village?V.slide(room,hero.x,hero.y,hero.x+vx*sp,hero.y+vy*sp):localLand(map,hero.x+vx*sp,hero.y+vy*sp);',"""    let x=hero.x,y=hero.y;
    if(village){
     const steps=Math.max(1,Math.ceil(sp/7));
     for(let i=0;i<steps;i++)[x,y]=V.slide(room,x,y,x+vx*sp/steps,y+vy*sp/steps)
    }else [x,y]=localLand(map,hero.x+vx*sp,hero.y+vy*sp);""")
replace('else if(!film&&how){how=0;save()}', 'else if(!film&&how){movingTime51=0;how=0;save()}')
subprocess.run(['node','--check'],input=s,text=True,check=True)
p.write_text(s)
