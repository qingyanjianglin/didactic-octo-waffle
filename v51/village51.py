"""The north road and the pasture are now part of the village's physical map."""
from pathlib import Path
import subprocess,sys
d=Path(sys.argv[1])
src=Path(__file__).parent
s=(d/'blood28.js').read_text()
def edit(a,b,n=1):
 global s
 assert s.count(a)==n,(a[:120],s.count(a),n)
 s=s.replace(a,b)
def section(a,b,c=''):
 i=s.index(a);j=s.index(b,i);edit(s[i:j],c)
# A logical pasture remains in the work schedule. Its southern boundary is
# coincident with the north end of the village trail. Same feet, same camera.
edit('[[27,262,3008,954]', '[[27,-3545,3008,954]')
edit('  const spots=[\n   {0:', '''  // Physical village. Leave the old IDs intact for saved quests and timetables.
  const ridge51=[305,-3750];
  const rise51=([x,y])=>[x+ridge51[0],y+ridge51[1]];
  bounds[0].push(
    [0,-3800,212,-1],[1972,-3800,8000,-1],
    [0,-135,877,100],[931,-135,2400,100],
    [0,-215,840,-128],[970,-215,2400,-128],
    [0,-3750,354,-3106],[1456,-3750,2050,-3106],
    ...bounds[1].slice(1).map(([x,y,u,v])=>[...rise51([x,y]),...rise51([u,v])]),
    [0,-3108,788,-2980],[1054,-3108,2075,-2980],
    [0,-1574,379,-1400],[522,-1574,815,-1400],[995,-1574,1457,-1400],[1620,-1574,2120,-1400],
    [252,-724,322,-666],[499,-856,558,-804],[630,-620,708,-563],
    [1256,-721,1380,-631],[1650,-1010,1780,-909],[1195,-1224,1263,-1166],
    [385,-1974,525,-1864],[1104,-2110,1290,-1940],[1464,-2417,1558,-2334],
    [285,-2750,568,-2546],[1130,-2865,1220,-2784],[1615,-2832,1756,-2673]
  );
  const spots=[
   {0:''')
edit('    const p=link(r,to).slice(2,4);','    const p=r===0&&to===1?rise51([595,636]):link(r,to).slice(2,4);')
edit('  return {fence50,itinerary,spans47,upperFloor47,floorPlan41,occlusion41,meets38,items,districts,phases,dimensions,doors,spawn35,bounds,roster,free,near,slide,route,position,clear,dist,timetables}', '''  const physical51=doors.map(row=>row.map(d=>d.slice()));
  physical51[0]=physical51[0].filter(d=>d[1]!==1);
  for(const [name,id,x,y] of doors[1])if(id!==0){
    physical51[0].push([name,id,...rise51([x,y])]);
    physical51[id].find(d=>d[1]===1)[1]=0
  }
  const placed51=items.slice();
  placed51[0]=items[0].concat(items[1].map(([k,x,y,v])=>[k,...rise51([x,v==='grass'?489:y]),v]));
  placed51[0].push(['山桃',531,-792,'tree51'],['山泉',1194,-1929,'spring51']);
  placed51[1]=[];
  const step51=(...args)=>{
    const a=position(...args);
    if(a.r===1){a.pasture51=true;a.r=0;[a.x,a.y]=rise51([a.x,a.y])}
    return a
  };
  const directions51=(a,b)=>{
   const queue=[[a]],seen=new Set([a]);
   for(const path of queue){
    if(path.at(-1)===b)return path;
    for(const [,r] of physical51[path.at(-1)])if(!seen.has(r)){seen.add(r);queue.push(path.concat(r))}
   }
   return itinerary(a,b)
  };
  return {fence50,itinerary:directions51,spans47,upperFloor47,floorPlan41,occlusion41,meets38,items:placed51,districts,phases,dimensions,doors:physical51,spawn35,bounds,roster,free,near,slide,route,position:step51,clear,dist,timetables,rise51}''')
edit('q.y>=0&&q.y<=','q.y>=(q.map===0&&!q.mem?.room34?-3545:0)&&q.y<=')
edit('    load(sheet36(m.room34));', '''    if(m.room34===1){[q.x,q.y]=village35.rise51([q.x,q.y]);m.room34=0}
    if(!m.room34)load(sheet36(1));
    load(sheet36(m.room34));''')
edit('const parent36=[-1,0,1,1,0,0,0,0,0,0,0,1,10,3,10,0];','const parent36=[-1,0,0,0,0,0,0,0,0,0,0,0,10,3,10,0];')
edit('else if(to===1&&from===11)goal=[x-105,y+32];','else if(to===0&&from===11)goal=[x-105,y+32];')
edit("r===0&&(to===15||to>=4&&to<=9)","r===0&&(to===2||to===15||to>=4&&to<=9)")
edit('const heading=(room===0&&to===10', 'const heading=!room&&to===11?vx:(room===0&&to===10')
edit('   [[15,2170,317,56,84]', '   [[2,575,-3441,61,77],[15,2170,317,56,84]')
edit("     if(p[1]>=176&&p[1]<=330&&Math.abs(p[0]-905)<32)return approach(baseCast.find(a=>a.dest===1))","")
edit('   if(!r)return pin48(\'square48\');',"""   if(r===1)return setMark48({r:0,label:'后山牧场',x:905,y:-3315});
   if(!r)return pin48('square48');""")
edit('if(!mark&&skilled&&room===1){','if(!mark&&skilled&&!room&&hero.y<0){')
edit('const villageFields49={','const villageFields49={peach51:300,water51:300,')
edit('  function interact(a){',"""  function interact(a){
    if(a.local==='tree51'||a.local==='spring51'){
      const peach=a.local==='tree51',key=peach?'peach51':'water51',n=peach?16:23;
      const gain=Math.min(n,100-(peach?m.food48??64:m.rest48??88));
      done();
      if(m[key]===day36+1)return hint49(peach?'熟透的桃子都摘完了。':'方才喝过，泉水还是凉的。');
      if(!gain)return hint49(peach?'还不饿，留给下一个路过的人吧。':'刚歇过脚，接着赶路吧。');
      m[key]=day36+1;
      recover48(0,peach?gain:0,peach?0:gain);save();
      hint49((peach?'摘了颗山桃，饱食度 +':'掬一捧山泉，精力 +')+gain);return
    }""")
edit('    if(r!==0||!id)continue;', '    if(r!==0||!id||id<0)continue;')
edit("    ['苔角鹿',610,306,-1,'beast48',1]\n  ];","""    ['苔角鹿',610,306,-1,'beast48',1]
  ];
  for(const d of square48)if(d[5]===1){
    const target={herb48a:[729,-422],herb48b:[1262,-901],herb48c:[515,-1194]}[d[4]];
    [d[1],d[2]]=target||V.rise51(d.slice(1,3));d[5]=0
  }""")
# Preserve time-of-day errands and the hunter's schedule in the combined scene.
edit('return site==null||room===site&&V.roster[x][3][part()]===site;', 'return site==null||(site===1?!room&&hero.y<-3075:room===site)&&V.roster[x][3][part()]===site;')
edit('const site=chores41[x].site,actual=V.position(x,clock,m).r;', 'const site=chores41[x].site,loc51=V.position(x,clock,m),actual=loc51.pasture51?1:loc51.r;')
edit("now.r===job.site?'　已经到了'", "(now.pasture51?1:now.r)===job.site?'　已经到了'")
edit('const stops=V.doors[0].map','const stops=[[\'后山小径\',1,905,294],...V.doors[0].filter(d=>d[3]>=0)].map')
edit("    const labels={1:[905,55]", "    if(loc&&loc[1]<0){loc[0]=905;loc[1]=200}\n    const labels={1:[905,55]")
edit("   if(y>816&&x>1800)return", """   if(y<-3075)return '后山牧场';
   if(y<-2460)return x<710?'北坡茶园':'松风岭';
   if(y<-1695)return x>1010?'山泉':'竹影坡';
   if(y<-1260)return '三桥溪';
   if(y<-250)return x<720?'桃花坞':x>1100?'晒谷坪':'后山小径';
   if(y<195&&x<2300)return '后山口';
   if(y>816&&x>1800)return""")
# Remove painted direction boards and obvious identity labels. Retain only
# practical details such as drying racks, windows and the inn's red pennant.
section('   function glyph(mark,x,y,size,ink){','   function garland(')
section('   for(const x of [141,190])box(', "   // Shi's smithy")
section('   for(const x of [499,537])', '   // Wan')
section("   glyph('酒',1197", '   for(const x of [1173,1218])')
section("   for(const [r,col] of [[30,'#25171d']", '   // The upper trail')
section('     box(gx-26,y-89,52,22,', '    }\n    lane(535,true)')
section('    // Stepped timber arch at the fork,','   }\n   g.restore();\n   // Preserve every old foot anchor')
section('   function sign(x,y,text){','   f(2199,201,6,118')
section('   for(const x of [2927,2970])','   // Extension of the same river.')
section("   if(!room){\n    c.save();\n    for(const [x,y,text] of [[107,487,", "   if(room===1||room===10)cottage45(fill);")
edit('for(let y=178;y<472;y+=3){','for(let y=0;y<472;y+=3){')
edit('Math.round(9+(y-178)*.072+Math.max(0,y-410)*.34),haze=Math.min(1,(y-178)/60,(472-y)/52);','Math.round(y<325?29+Math.max(0,120-y)*.046:20+(y-178)*.039+Math.max(0,y-410)*.34),haze=Math.min(1,(472-y)/52);')
edit('905+(y<365?10*Math.sin((y-185)*.036):0)','905+(y<365?3*Math.sin((y-185)*.036):0)')
edit('for(let y=209;y<446;y+=14+roll(10)){','for(let y=19;y<446;y+=14+roll(10)){')
edit(" let facade45=null;"," let facade45=null,ridgePaint51=null;")
# The two existing paintings stay at native scale. Their connecting pass
# has no transitions, input cancellation, replacement canvas or setTimeout.
edit('  function cottage45(fill){','  function cottage45(fill,room51=room){')
i=s.index('  function cottage45(');j=s.index('  function field35(',i)
edit(s[i:j],s[i:j].replace('if(room===1){','if(room51===1){'))
edit('  function field35(t){',(src/'village51.js').read_text()+'\n  function field35(t){')
edit('   else if(!room)c.drawImage(villageExterior45(sheet),0,0,worldW,worldH);', '''   else if(!room){
    const main51=villageExterior45(sheet);
    c.drawImage(main51,0,0,3030,1220);
    // FIELD51_EAST
    if(camY<1)north51(t)
   }''')
edit('    flow49(t,fill);waterfront46(t,fill);', '''    if(camY+height/scale>=600){flow49(t,fill);waterfront46(t,fill)}
    if(camY<-2900&&light){
     for(const x of [867,1040,132])glow(x+305,-3516,89,'rgba(255,189,77,'+light*.79+')')
    }''')
edit('camY=cl(camY+(panY-camY)*ease,0,Math.max(0,worldH-vh));','''const northLimit51=village&&!room?Math.max(-3750,Math.min(0,-3750+(hero.x-2020)*6)):0;
   camY=cl(camY+(panY-camY)*ease,northLimit51,Math.max(0,worldH-vh));''')
edit("if(dusk>0)fill(0,0,worldW,worldH,", "if(dusk>0)fill(0,Math.min(0,camY),worldW,worldH-Math.min(0,camY),")
edit("if(night>0)fill(0,0,worldW,worldH,", "if(night>0)fill(0,Math.min(0,camY),worldW,worldH-Math.min(0,camY),")
edit('    weather45?.draw(c,worldW,worldH,time,small,outdoors36,sky45);', '''    if(!room&&camY<0){c.save();c.translate(0,camY);weather45?.draw(c,worldW,worldH,time,small,outdoors36,sky45);c.restore()}
    else weather45?.draw(c,worldW,worldH,time,small,outdoors36,sky45);''')
subprocess.run(['node','--check'],input=s,text=True,check=True)
(d/'blood28.js').write_text(s)
