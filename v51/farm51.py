"""Village east bank: working rice terraces, towpath, sluice, reeds and grain crops."""
from pathlib import Path
import subprocess,sys
src=Path(__file__).parent
p=Path(sys.argv[1])/'blood28.js'
s=p.read_text()
def change(old,new):
 global s
 assert s.count(old)==1,(old,s.count(old))
 s=s.replace(old,new)
# Positive X remains in the same village and save. Historical positions stay valid.
if '    // The narrow verge on the east side' in s:
 i=s.index('    // The narrow verge on the east side')
 s=s[:i]+s[s.index('    seed48=backup',i):]
# Paint the willow onto both sides of the old map edge in one operation.
change("const a=ext.getContext('2d');a.imageSmoothingEnabled=false;","let a=ext.getContext('2d');a.imageSmoothingEnabled=false;")
change('willow49(3005,810,1.12);',"""{
    const old=a,piece=document.createElement('canvas');piece.width=306;piece.height=288;
    a=piece.getContext('2d');willow49(153,244,1.12);a=old;
    a.drawImage(piece,2852,566);ext.willow51=piece
   }""")
change('!r?[3030,1220]' , '!r?[4850,1220]')
change(',3008,954]',',4825,954]')
change('?3030:1200','?4850:1200')
change('  const bounds=[\n',"""  // x, y, east, south, crop. Wet rows have a separate sluice from the riverbank.
  const plots51=[
   [2483,600,2821,823,0],[2416,302,2984,410,3],
   [3135,176,3428,395,0],[3515,169,3779,388,1],[3988,184,4272,387,1],[4370,155,4665,400,2],
   [3122,615,3416,810,2],[3517,598,3789,806,1],[3978,601,4274,808,1],[4371,628,4628,802,0]
  ];
  const bounds=[
""")
change('return {fence50,itinerary','return {plots51,fence50,itinerary')
change('[3008,541,3030,880]',"""...plots51.slice(2).map(p=>p.slice(0,4)),
    [3030,-4000,4900,88],[3844,0,3936,413],[3844,577,3936,810],
    [4767,0,4850,430],[4767,566,4850,888]""")
change('[871,888,3030,1220]', '[871,888,4850,1220]')
s=s.replace('2940,492','4750,492').replace('?92:2940,y:492','?92:4750,y:492').replace('hero.x>2935','hero.x>4745')
change("if(x>2840&&y<585)return '东村口';","if(x>4630&&y<585)return '东村口';")
change("if(y>816&&x>1800)return", "if(x>=3030&&x<=4630)return y>=820?'水车埠':x>3800&&x<3980?'石桥':'东圩田';\n   if(y>816&&x>1800)return")
change("const villageFields49={","const villageFields49={farmDay51:300,grain51:255,grainB51:3,sluice51:300,")
change("const chartWidth48=world?1800:3030","const chartWidth48=world?1800:4850")
change("['东村口','east',4750,492,[2890,499]]","['东村口','east',4750,492,[4640,499]],['东圩田','point:3480,422',3480,422,[3390,230]],['水车','point:3890,836',3890,836,[3880,762]]")
change("g.fillStyle='#19213260';g.fillRect(0,0,3030,1220);","""if(im.naturalWidth)eastArt51(g,im,0,m,day36,clock,0,4850);
     g.fillStyle='#19213260';g.fillRect(0,0,4850,1220);""")
change("[[272,872],[2890,872]]","[[272,872],[4710,872]],[[3470,125],[3470,872]],[[4319,125],[4319,872]],[[3080,125],[3080,872]],[[4708,125],[4708,872]]")
change("    load(sheet36(m.room34));","    load(sheet36(m.room34));if(!m.room34)load('farm35.webp');")
change(" function villageExterior45(sheet){",(src/'farm51-art.js').read_text()+"\n function villageExterior45(sheet){")
if '// FIELD51_EAST' in s:
 change('// FIELD51_EAST','if(camX+width/scale>2410)eastArt51(c,sheet,t,m,day36,clock,camX,camX+width/scale);')
else:
 change('else if(!room)c.drawImage(villageExterior45(sheet),0,0,worldW,worldH);',"""else if(!room){c.drawImage(villageExterior45(sheet),0,0,3030,1220);
    if(camX+width/scale>2410)eastArt51(c,sheet,t,m,day36,clock,camX,camX+width/scale);
   }""")
change("  function footTap35(p){",(src/'farm51-work.js').read_text()+"""\n  function footTap35(p){
    if(!room&&p[0]>=2410&&farmTap51(p))return;""")
change("if(a.local==='gate46')return atlas46(true);","if(a.field51!=null)return farmWork51(a.field51);\n   if(a.local==='gate46')return atlas46(true);")
change("    if(!near&&village&&!room&&hero.y>=850", """    if(!near&&village&&!room&&hero.x>=2360&&!viewing&&!talking&&!film)near=farmNear51();
    if(!near&&village&&!room&&hero.y>=850""")
subprocess.run(['node','--check'],input=s,text=True,check=True)
p.write_text(s)
