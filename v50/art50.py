"""Use the native ink sprites from the very first paint. Grade only the village materials."""
import sys, subprocess, hashlib, base64
from pathlib import Path
root = Path(sys.argv[1])
def edit(hay, needle, replacement):
    if hay.count(needle)!=1:
        raise ValueError((needle[:100],hay.count(needle)))
    return hay.replace(needle,replacement)
def swap(hay, first, end, replacement):
    i=hay.index(first)
    return hay[:i]+replacement+hay[hay.index(end,i+1):]
def save(name, code):
    if name.endswith('.js'):
        subprocess.run(['node','--check'],input=code,text=True,check=True)
    (root/name).write_text(code)

# First idle cell of each of the 18 existing actor sheets. The crop removes only
# transparent margins. Rebuild with ImageMagick from the unmodified release:
# magick ink39-{0..17}.webp -crop 80x108+26+16 +repage +append -background none -alpha background -quality 100 -define webp:method=6 -define webp:lossless=true idle.webp
# Build from the 18 sheets already present on the site; no binary patch is required.
import shutil
tool=shutil.which('magick') or shutil.which('convert')
if not tool:raise RuntimeError('ImageMagick is needed to pack the local idle poses')
inputs=[str(root/f'ink39-{i}.webp') for i in range(18)]
pack=subprocess.check_output([tool,*inputs,'-crop','80x108+26+16','+repage','+append','-background','none','-alpha','background','-quality','100','-define','webp:method=6','-define','webp:lossless=true','webp:-'])
assert pack[0:4]==b'RIFF' and pack[8:12]==b'WEBP'
idle=base64.b64encode(pack).decode('ascii')
src=(root/'blood28.js').read_text()
src=swap(src,' // Measurements in hundredths of each sprite',' function tool40(id,who)',r'''
 // Keep each character's own first pose locally while their motion sheet decodes.
 // The dimensions, alignment, outline and colors are the same as the full sheet.
 const idle50=typeof Image!=='undefined'?load('data:image/webp;base64,IDLE50'):null;
 const ready50=im=>!!im&&im.complete&&im.naturalWidth>0&&im.naturalHeight>0;
 const poses50=new Map();
 function motion50(id){
   if(!poses50.has(id)){
     const item={im:load('ink39-'+id+'.webp'),decoded:false};
     poses50.set(id,item);
     const finish=()=>{item.decoded=ready50(item.im)&&item.im.naturalWidth===1120&&item.im.naturalHeight===1536};
     if(typeof item.im.decode==='function')item.im.decode().then(finish,finish);
     else if(item.im.complete)finish();else item.im.addEventListener('load',finish,{once:true})
   }
   const item=poses50.get(id);
   return item.decoded?item.im:null
 }
 const byId50=[8,9,12,11,4,5,7,3,17,10,2,0,1,16,6,4];
 function portrait50(id){
   const sheet=motion50(id),p=document.createElement('canvas');p.width=80;p.height=108;
   const g=p.getContext('2d');
   if(sheet)g.drawImage(sheet,26,16,80,108,0,0,80,108);
   else if(ready50(idle50))g.drawImage(idle50,id*80,0,80,108,0,0,80,108);
   return p.toDataURL()
 }
'''.replace('IDLE50',idle))
src=swap(src,'  const hero=id===\'hero\',walk=action===','    const moving=walk&&action!',r'''  const hero=id==='hero',walk=action==='walk'||action==='dash',face=hero?facing:a?.face||facing;
  const child=!hero&&(id===3||id===12),elder=!hero&&(id===11||id===2||a?.i===12);
  const age=hero&&typeof state!=='undefined'&&state?.years?years.age():18;
  const gait=Number.isFinite(a?.gait)?a.gait:t*(hero?.0151:child?.0137:elder?.0094:.0114);
  const named39={'村长':16,'老渔夫':12,'沈无咎':16,'沈遥':17,'阿石':13,'矿工 · 阿石':13,'矿工 · 老俞':12,'萧骥':4,'陆骁':8,'温九':7,'叶澜':9,'程墨':5};
  const candidate=hero?(age<=10?14:15):a?.resident?a.i:named39[a?.name]??byId50[id];
  const who39=Number.isInteger(candidate)&&candidate>=0&&candidate<18?candidate:6;
  const book=motion50(who39);
''')
src=edit(src,"if(sheet.naturalWidth){c.drawImage(sheet,210*phase","if(ready50(sheet)){c.drawImage(sheet,210*phase")
src=edit(src,'    c.drawImage(book,140*cell,128*row,140,128,-70,-120,140,128);',r'''    if(book){
      const col=Number.isInteger(cell)?cl(cell,0,7):0;
      c.drawImage(book,140*col,128*(Number.isInteger(row)?cl(row,0,11):0),140,128,-70,-120,140,128);
    }else if(ready50(idle50)){
      c.drawImage(idle50,80*who39,0,80,108,-44,-104,80,108)
    }''')
src=swap(src,"    c.restore();return true\n   }\n  }\n\n  const im=load((hero?",' // Recruiting is explicit',"""    c.restore();return true
 }
""")
src=edit(src,"    for(const [,id] of village35.roster)load('folk32-'+id+'.webp')","")
src=edit(src,"  load('ink39-'+(years.age()<=10?14:15)+'.webp');","  motion50(years.age()<=10?14:15);")
src=edit(src,'   if(!here()||document.hidden){last=0;return}',"""   if(!here()||document.hidden||idle50&&!idle50.complete){last=0;return}""")
src=swap(src,' // Optional pre-pass clips the fixed weapon','  for(const a of cast){a.ox=a.x;a.oy=a.y}',"")
src=edit(src,"    const old39=atWork&&!load('ink39-'+a.i+'.webp').naturalWidth;","")
src=edit(src,"    if(old39){c.save();job35(c,a,d,time,true)}","")
src=edit(src,"    if(old39)c.restore();\n    if(old39)job35(c,a,d,time);","")
src=swap(src,"     if(!load('ink39-'+a.i+'.webp').naturalWidth)for(let j=0;j<=12;j++){","     if(a.pass38.hold){","")
src=edit(src,"'folk32-'+f[1]+'.webp'","portrait50(byId50[f[1]]??6)")
src=edit(src," return {prime40:id=>[14,15].forEach(i=>tool40(id,i)),village35,"," return {artReady50:()=>!idle50||idle50.complete,prime40:id=>[14,15].forEach(i=>{motion50(i);tool40(id,i)}),village35,")
# Color and illumination: tone only bright material samples in world space before 
# adding any characters, weather, doors, signs, flame animations or UI.
src=swap(src,"   // Blue occlusion under the eaves","   facade45=ext;return ext",r'''   // Tile glaze, lime plaster and compacted earth have different highlight
   // responses. Preserve hue and all midtones. This work runs ONCE per map.
   const grade50=()=>{
     if(!a.getImageData)return;
     let image;
     try{image=a.getImageData(0,0,3030,950)}catch(e){return} // file:// canvas
     const pixels=image.data;
     function curve(x,y,w,h,knee,strength,material){
       for(let j=0;j<h;j++){
         const row=(y+j)*3030+x,fade=Math.min(1,j/11,(h-1-j)/11);
         for(let u=0;u<w;u++){
           const off=(row+u)*4,R=pixels[off],G=pixels[off+1],B=pixels[off+2];
           const lum=(R*54+G*183+B*19)/256;
           if(lum<=knee)continue;
           if(material==='earth'&&(G>R+5||B>G+7))continue;
           if(material==='plaster'&&(G<B||G>R+8))continue;
           const edge=fade*Math.min(1,u/13,(w-1-u)/13);
           const excess=lum-knee;
           const roll=1-edge*strength*excess*excess/((excess+13)*lum);
           pixels[off]=R*roll;pixels[off+1]=G*roll;pixels[off+2]=B*roll
         }
       }
     }
     // Each entry follows an individual roof footprint and its recessed wall.
     for(const [x,y,w,h,bottom,knee] of [
       [107,75,375,118,326,179],[512,75,345,118,326,192],
       [909,8,402,95,166,188],[924,169,366,61,326,183],
       [1351,74,412,119,326,182],[1984,78,379,122,331,184],
       [86,595,379,118,825,186],[1220,532,534,160,825,176]
     ]){
       curve(x,y,w,h,knee,.48,'tile');
       curve(x+20,y+h-4,w-40,bottom-y-h+4,193,.48,'plaster')
     }
     curve(0,349,3030,200,206,.46,'earth');
     curve(415,535,870,406,207,.40,'earth');
     curve(1798,535,1217,402,207,.40,'earth');
     curve(66,827,369,93,206,.42,'earth');
     curve(1265,827,512,93,206,.42,'earth');
     a.putImageData(image,0,0)
   };
   grade50();
   // Soft, tapered contact shadows directly below the overhang and at the sill.
   for(const [x,y,w,h,edge] of [
     [117,331,343,36,183],[527,331,322,38,183],[953,331,320,39,218],
     [1379,331,354,36,183],[2001,337,339,32,190],[102,824,353,41,701],[1268,822,435,38,668]
   ]){
     const recess=a.createLinearGradient(0,edge,0,edge+53);
     recess.addColorStop(0,'#29213d48');recess.addColorStop(.55,'#33294014');recess.addColorStop(1,'#33294000');
     f(x,edge,w,53,recess);
     for(let j=0;j<h;j+=2){
       const k=1-j/h;
       f(x+j*.68,y+j,w-j*.54,2,'rgba(37,29,48,'+(.29*k*k)+')')
     }
   }
   // One canopy penumbra plus a sparse, repeatable leaf pattern, never an
   // accumulation of opaque circles at the roots. Preserve the sunlit path.
   for(const [x,y,r] of [[1952,421,179],[1765,389,93],[509,692,77],[1145,726,98],[2446,423,127],[2782,415,168],[2964,824,91],[40,494,84]]){
     a.save();a.translate(x,y);a.scale(1,.46);
     const shade=a.createRadialGradient(0,0,0,0,0,r*1.08);
     shade.addColorStop(0,'#122c423b');shade.addColorStop(.58,'#1a33422a');shade.addColorStop(1,'#1b374800');
     f(-r*1.1,-r*1.1,r*2.2,r*2.2,shade);a.restore();
     for(let j=0;j<r*1.33;j++){
       let u=ran(628)/100,d=Math.sqrt(ran(104)/100);
       ellipse(x+Math.cos(u)*r*d,y+Math.sin(u)*r*.46*d,3+ran(13),2+ran(5),j%8?'#162e4316':'#f9d37424')
     }
   }

''')
src=edit(src,"if(open>.05)glow(x,y-25,w*1.35,'rgba(245,163,63,'+open*.29+')');","if(open>.05&&part()>=3)glow(x,y-25,w*.98,'rgba(245,163,63,'+open*.20+')');")
src=edit(src,"glow(x,y,76,tint===1?'#5bc3ffbf':'#ffab3ccc');","if(part()>=3)glow(x,y,64,tint===1?'#5bc3ff8a':'#ffab3c90');")
src=edit(src,"glow(846,276,29+Math.sin(t*8)*4,'#ffaf3d69');","glow(846,276,24+Math.sin(t*8)*3,'#ffaf3d43');")
src=edit(src,"'#dee8e81b'","'#dee8e80c'")
assert "'hero32-'" not in src and "'folk32-'" not in src
save('blood28.js',src)
html=(root/'index.html').read_text()
html=edit(html,'.world32 .field32{filter:saturate(.79) brightness(.935) contrast(.99)}','')
save('index.html',html)
weather=(root/'weather45.js').read_text()
weather=edit(weather,"   c.fillStyle='#ffd881';c.globalAlpha=.105*sun;c.fillRect(0,0,w,h);",r'''   // Rain breaks in patches. Leave the white walls and roofs unlit.
   if(w===3030)for(const [x,y,r] of [[627,500,165],[999,742,120],[2185,568,130],[2740,509,147]]){
     c.save();c.translate(x,y);c.scale(1,.5);c.globalAlpha=.07*sun;
     const beam=c.createRadialGradient(0,0,0,0,0,r);
     beam.addColorStop(0,'#ffda81');beam.addColorStop(1,'#ffda8100');
     c.fillStyle=beam;c.fillRect(-r,-r,2*r,2*r);c.restore()
   }''')
save('weather45.js',weather)
play=(root/'play27.js').read_text()
play=edit(play,"  function creature32(c,u,w,t,k,kind,calm){",r'''  function creature32(c,u,w,t,k,kind,calm){
    // Exploration supplies only walking. Combat also supplies a distance-
    // based cycle. Missing or negative cycles must never select a NaN cell.
    const stride50=Number.isFinite(w?.cycle)?w.cycle:Number.isFinite(t)?t*1.95:0;
    const step50=1+((Math.floor(stride50*4)%4+4)%4);
    if(!Number.isInteger(kind)||kind<0&&kind!==-2||kind>6)kind=1;''')
play=edit(play,"calm?0:w.walking?1+Math.floor(w.cycle*4)%4:0,","calm?0:w?.walking?step50:0,")
play=edit(play,"        if(t<artDeadline28&&paint.assets.some(a=>!a.complete)){","        if((typeof pixel32!=='undefined'&&pixel32.artReady50&&!pixel32.artReady50())||(t<artDeadline28&&paint.assets.some(a=>!a.complete))){")
save('play27.js',play)
