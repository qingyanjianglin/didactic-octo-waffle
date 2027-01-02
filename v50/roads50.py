"""Unify village footpaths, village map artwork and touch movement."""
from pathlib import Path
import subprocess, sys

p=Path(sys.argv[1]) / 'blood28.js'
s=p.read_text()
def exact(before,after):
 global s
 assert s.count(before)==1,(before[:95],s.count(before))
 s=s.replace(before,after)

# Measured in world pixels on the cached village canvas, at the soles of the feet.
start=s.index('   [[45,262,2990,946]')
end=s.index('   [[49,205,1151,645]',start)
assert '[2261,588,2356,718]' in s[start:end]
s=s[:start]+"""   [[27,262,3008,954],
    // Fish stall, smithy, mountain arch, inn and dyer's rockery.
    [0,0,877,344],[0,0,248,365],[0,0,155,425],[0,0,46,448],
    [452,0,531,371],[745,0,872,357],
    [931,0,2380,344],[931,0,990,368],[1196,0,1270,367],[1360,0,1468,350],
    [1596,0,1788,367],[1689,0,1800,422],[1769,0,1800,438],
    // Tree roots and benches, headman's house and east field.
    [1799,0,2117,367],[1850,0,1981,410],[1799,0,1856,427],[1923,0,1979,439],
    [2223,0,2380,365],[2263,0,2380,420],[2377,0,3030,410],
    [2499,0,2562,426],[2686,0,2749,424],[2917,0,2980,419],
    [1833,644,1887,661],
    // Willow, cedars and boathouse. The horizontal lane reaches the end of the pier.
    [0,533,117,860],[0,561,150,860],[130,604,398,849],[387,634,477,849],
    [444,613,482,830],
    // Follow the outline of the roof. The head of the market spur must be free.
    [1209,598,1275,834],[1257,579,1703,839],[1331,542,1631,840],
    [1610,559,1712,841],[1706,584,1814,841],[1778,546,1813,563],
    [1240,829,1320,840],
    ...garden50,
    // Two rice paddies, marked by a raised earthen rim. Only the willow trunk is solid.
    [2483,600,2821,823],[2960,783,3030,818],[3008,541,3030,880],
    // Both timber piers project beyond the riverbank.
    [0,888,234,1220],[304,888,777,1220],[871,888,3030,1220]],
"""+s[end:]
exact('  const bounds=[',"""  // The posts, break in the rail and walking mesh share one coordinate system.
  const fence50=i=>[1812+42*i,760-Math.min(38,i*4)];
  const garden50=[];
  for(let j=0;j<13;j++){
    if(j===8||j===9)continue;
    const [x,y]=fence50(j);
    garden50.push([x,y-4,x+52,826])
  }
  const bounds=[""")
exact('return {itinerary,spans47,upperFloor47','return {fence50,itinerary,spans47,upperFloor47')
exact('const x=1812+j*42,y=760-Math.min(38,j*4);',"""if(j===9)continue;
    const [x,y]=village35.fence50(j);""")
exact('if(j<13)for(let k of [14,32])','if(j<13&&j!==8)for(let k of [14,32])')
# Shift the upright spear rack back onto its plinth, outside the walking lane.
exact('   // A shaded medicine basket', '   a.restore();\n   // A shaded medicine basket')
exact('   for(let j=0;j<4;j++){\n    const x=1252+j*18,h=77+j%2*14;', '   a.save();a.translate(0,-26);\n   for(let j=0;j<4;j++){\n    const x=1252+j*18,h=77+j%2*14;')
# Draw within the same static layer used on the map, before light and weather.
exact('willow49(2991,810,1.3);','willow49(3005,810,1.12);')
exact('   // Blue occlusion under the eaves,',"""   // The old garden path meets the bank opposite the floating basket.
   // Keep a dedicated seed so this path does not displace the rest of the scenery.
   {
    const backup=seed48;
    // Continue the walking surface over the two dark seams of the river painting.
    for(const [left,right] of [[329,506],[1183,1249],[1594,1842]]){
     for(let x=left;x<right;x+=4){
       const y=865+Math.round(2*Math.sin(x*.05));
       const h=17+ran(4);
       f(x,y-h+ran(5),5,h*2-2,['#dbaf74','#d9a86c','#dcaf78','#d5aa72'][ran(4)]);
       if(!ran(3))f(x+ran(2),y-11+ran(20),3,2,ran(2)?'#f5d396':'#ba8957')
     }
     for(let x=left+4;x<right-8;x+=29){
       flag(x,856+ran(9),18+ran(10),9+ran(3),'#bca37e','#ebcb92')
     }
    }
    const [gx,gy]=village35.fence50(9),mid=gx+5;
    for(let j=0;j<24;j++){
     const x=mid+Math.round(Math.sin(j*.31)*3),y=gy-52+j*8;
     for(let k=-29;k<30;k+=4){
       const tone=['#cda266','#d7ae73','#deb67a','#dbb375'][ran(4)];
       f(x+k,y+ran(4)-1,5,11,tone);
       if(!ran(6))f(x+k,y+ran(7),3,2,'#ebc78a')
     }
     if(!(j%2)){
       const u=x-21+ran(10);
       flag(u,y,25+ran(12),11,'#b7a486','#e8d0a1');
       if(j%6)flag(u+31,y+4,13+ran(5),8,'#b89b75','#e0c493')
     }
    }
    for(const i of [8,10]){
      const [x,y]=village35.fence50(i);
      f(x-2,y-47,15,7,'#48362a');f(x-1,y-46,13,3,'#ebbc6e');
      for(let j=0;j<3;j++)f(x-1,y-36+3*j,13,2,'#e8c187')
    }
    // The narrow verge on the east side reads as a fence, not an open exit.
    for(let j=0;j<=8;j++){
      const x=3013,y=540+42*j;
      if(j)for(const k of [14,29]){
       f(x+6,y-k-42,6,44,'#604327');f(x+7,y-k-42,3,44,'#ba8944')
      }
      f(x,y-39,11,44,'#563522');f(x+2,y-38,6,39,'#b68543');f(x+1,y-38,9,3,'#f2cf81')
    }
    seed48=backup
   }
   // Blue occlusion under the eaves,""")
# No gameplay state changes any of the outdoor walls. Cache only links between
# permanent turning points. Checks involving the player or a moving goal stay live.
exact('  function route(r,from,to){', '''  const stationary50=corners[0].map(()=>[]);
  function route(r,from,to){''')
exact('''       const d=ds[i]+dist(pts[j],pts[i]);
       if(d<ds[j]&&clear(r,pts[i],pts[j])){prev[j]=i;ds[j]=d}''','''       let len;
       if(!r&&i>=2&&j>=2){
        const row=stationary50[Math.min(i,j)-2],col=Math.max(i,j)-2;
        len=row[col]??=(clear(r,pts[i],pts[j])?dist(pts[j],pts[i]):Infinity)
       }else{
        len=dist(pts[j],pts[i]);
        if(ds[i]+len>=ds[j]||!clear(r,pts[i],pts[j]))continue
       }
       const d=ds[i]+len;
       if(d<ds[j]){prev[j]=i;ds[j]=d}''')
# A single time step used to stop 14 px before a wall or a corner. Keep the
# swept-segment check while using the unblocked fraction of the movement.
exact('    for(const b of [[u,y],[x,v]])if(free(r,b)',"""    if(!r){
     const open=b=>free(r,b)&&clear(r,p,b);
     let lo=0,hi=1,out=p;
     const dx=u-x,dy=v-y;
     for(let i=0;i<8;i++){
       const t=(lo+hi)*.5,b=[x+t*dx,y+t*dy];
       if(open(b)){out=b;lo=t}else hi=t
     }
     // Preserve motion parallel to the wall without cutting through corners.
     for(const b of [[u,out[1]],[out[0],v],[u,y],[x,v]]){
       if(dist(b,p)>dist(out,p)&&open(b))out=b
     }
     return out
    }
    for(const b of [[u,y],[x,v]])if(free(r,b)""")
# Avoid treating the main street as a click on the market sign or a side door.
exact("if(p[1]>=176&&p[1]<=362&&Math.abs(p[0]-905)<52)return guide46('1')","if(p[1]>=176&&p[1]<=330&&Math.abs(p[0]-905)<32)return approach(baseCast.find(a=>a.dest===1))")
exact("const door=baseCast.find(a=>a.dest!=null&&Math.abs(p[0]-a.x)<(a.dest===1?55:72)&&p[1]>=a.y-(a.dest===1?50:137)&&p[1]<=a.y+19);","""const door=baseCast.find(a=>{
      if(a.dest==null)return false;
      const [w,h,pad]=room?[a.dest===1?55:72,a.dest===1?50:137,19]:
       a.dest===10?[30,43,7]:a.local==='alley47'?[31,86,9]:a.dest===1?[31,51,19]:[49,118,14];
      return Math.abs(p[0]-a.x)<w&&p[1]>=a.y-h&&p[1]<=a.y+pad
     });""")
exact("const i=a.local?.startsWith('flat40')?+a.local.slice(6):-1;","""if(!room&&a.y>=870&&p[1]<a.y-29)return false;
     const i=a.local?.startsWith('flat40')?+a.local.slice(6):-1;""")
# Short taps use the same route as the navigation arrows. The path length budget
# is unchanged, including when the taps are made on the other side of a fence.
exact('    const pt=V.near(room,p),dx=pt[0]-hero.x',"""    if(!room){
      const path=V.route(room,[hero.x,hero.y],p);
      let budget=166,lastStep=null;
      reset();
      for(let i=1;i<path.length&&budget>.01;i++){
       const [x,y]=path[i-1],[u,v]=path[i],d=V.dist(path[i-1],path[i]);
       if(d<.01)continue;
       const f=Math.min(1,budget/d),next={x:x+(u-x)*f,y:y+(v-y)*f,ground50:[(u-x)/d,(v-y)/d]};
       if(lastStep)lastStep.next=next;else target=next;
       lastStep=next;budget-=d;
      }
      return
    }
    const pt=V.near(room,p),dx=pt[0]-hero.x""")
exact('const {a,next,tail41}=target;', 'const {a,next,tail41,ground50}=target;')
exact('else if(!target&&!tail41)walkThrough45(0,0,true)','else if(!target&&!tail41){if(ground50)walkThrough45(...ground50);else walkThrough45(0,0,true)}')
# Tapping a nearby visible threshold is one physical step, with manual
# steering still able to interrupt it. Distant markers never teleport.
exact('     if(dis(hero,a)<58&&withinReach471(a))return talk(a);','''     if(dis(hero,a)<58&&withinReach471(a))return talk(a);
     if(!room&&dis(hero,a)<=166&&withinReach471(a)){
      reset();target={x:a.x,y:a.y,a};return
     }''')
exact('Math.abs(hero.y-492)<41&&','Math.abs(hero.y-492)<55&&')
# Preserve entry when deliberately walking into a door or clicking its step.
# A parallel approach must not grab someone crossing the waterfront.
exact('    if(!isDoor36(room,to)){',"""    if(!room&&(Math.abs(hero.x-x)>53||Math.abs(hero.y-y)>42||!V.clear(0,[hero.x,hero.y],[x,y])))continue;
    if(!isDoor36(room,to)){""")
exact('     if(Math.abs(dx)>53||Math.abs(dy)>38)continue;',"""     if(!room&&to===10&&(Math.abs(dx)>32||Math.abs(dy)>24))continue;
     if(!room&&to===1&&Math.abs(dx)>28)continue;
     if(Math.abs(dx)>53||Math.abs(dy)>38)continue;""")
exact('const stepIn=vy<-.35*Math.abs(vx);','const stepIn=vy<-(room===0&&y>750?.20:.35)*Math.abs(vx);')
exact('const slideIn=Math.abs(dy)<=16&&dx*vx>0&&vy<=0;', 'const slideIn=room!==0&&Math.abs(dy)<=16&&dx*vx>0&&vy<=0;')
exact('if(Math.abs(hero.x-x)<32&&Math.abs(hero.y-y)<34&&(groundTap||inward>.5*Math.abs(vy)))','if(Math.abs(hero.x-x)<32&&Math.abs(hero.y-y)<34&&(groundTap||inward>.75*Math.abs(vy))&&V.clear(0,[hero.x,hero.y],[x,y]))')
# Cache even a negative steering hint and skip OS key repeats. Act on the
# first keyboard frame while retaining the analog easing for the touch pad.
exact('if(t<hintAt471&&manual471)return manual471;', 'if(t<hintAt471)return manual471;')
exact('if(t>=refresh48||!route48){','if(t>=refresh48){')
exact('if(village&&!small&&!target&&!passing&&!viewing&&!talking){','if(village&&!pressed.size&&!small&&!target&&!passing&&!viewing&&!talking){')
exact('   if(key49(e))return;',"""   if(e.type==='keydown'&&e.repeat&&pressed.has(e.code)){e.preventDefault();return}
   if(key49(e))return;""")
subprocess.run(['node','--check'],input=s,text=True,check=True)
p.write_text(s)
