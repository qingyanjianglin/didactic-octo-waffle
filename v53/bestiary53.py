"""Illustrated field guide, lineage fit, source-locked skills and ring records."""
from pathlib import Path
import subprocess,sys
base=Path(__file__).parent
out=Path(sys.argv[1])
def edit(a,b,n=1):
 global s
 assert s.count(a)==n,(a[:106],s.count(a))
 s=s.replace(a,b)
def end(name):
 if name.endswith('.js'):subprocess.run(['node','--check'],input=s,text=True,check=True)
 (out/name).write_text(s)
s=(out/'blood28.js').read_text()
book='\n'.join((base/('bestiary53-'+f+'.js')).read_text() for f in ['data','art','power','ui'])
edit('const Bones52=(()=>{',book+'\nconst Bones52=(()=>{')
edit('b.element===element[b.type]&&Number.isInteger(b.slot)',"(b.species==null?b.element===element[b.type]:Bestiary53.valid(b))&&Number.isInteger(b.slot)")
edit('const b={uid:a.uid,type:a.type,age:a.age,name:a.name,element:element[a.type],slot};',"""const b={uid:a.uid,type:a.type,age:a.age,name:a.name,element:element[a.type],slot};
  if(a.species!=null){b.species=a.species;b.element=a.element}""")
edit('inc(types,b.type);','inc(types,b.species??b.type);')
edit('d.worn.find(b=>b?.type===type).name','d.worn.find(b=>b&&(b.species??b.type)===type).name')
edit('a.type<8&&a.element===elements[a.type]','a.type<8&&(a.species==null?a.element===elements[a.type]:Bestiary53.valid(a))')
edit('  s.loose.push(a);', '''  Bestiary53.identify(a,what);
  s.loose.push(a);''')
edit('   s.rings.push(a);', '''   Bestiary53.roll(a,p,random);
   s.rings.push(a);''')
edit('Bones52.apply(s.bones,s.rings,c);Guild52.apply(s.guild,c);','Bones52.apply(s.bones,s.rings,c);Guild52.apply(s.guild,c);Bestiary53.bind(p,c);')
edit("   if(s.loose.length)p.add('待吸收魂环", """   p.add('魂兽图鉴',()=>Bestiary53.open(ctx52()),'64 种 · 血脉、栖地与魂环适配','gold36');
   if(s.loose.length)p.add('待吸收魂环""")
edit("   p.add('魂环编排',()=>{done();ring29.open(explore)},n?'调整魂技与触发方式'", "   p.add('魂环编排',()=>{done();ring29.open(explore)},n?'查看魂技与触发方式'")
edit("cfg.names[i]+'　'+ring29.times[i]", "Bestiary53.summary(a)||cfg.names[i]+'　'+ring29.times[i]")
edit("   const info=r.n>=9?", """   const species53=Bestiary53.entry(a);
   if(species53&&!confirm)news=[news,Bestiary53.preview(species53,Bestiary53.spiritName(state))+'　'+species53.skill+' · '+species53.effect].filter(Boolean).join('\\n');
   const info=r.n>=9?""")
edit("cfg.names[r.n]+' · '+ring29.times[r.n]", "(Bestiary53.summary(a)||cfg.names[r.n]+' · '+ring29.times[r.n])")
edit("received.add('编排魂技'", "received.add('查看魂技'")
edit("    btn(grid,'魂骨',()=>Bones52.open(ctx52()));", """    btn(grid,'魂兽图鉴',()=>Bestiary53.open(ctx52(done)));
    btn(grid,'魂骨',()=>Bones52.open(ctx52()));""")
edit("     if(e.code==='KeyG'){e.preventDefault();atlas46();return}", """     if(e.code==='KeyP'){e.preventDefault();Bestiary53.open(ctx52(done));return}
     if(e.code==='KeyG'){e.preventDefault();atlas46();return}""")
end('blood28.js')
s=(out/'ring29.js').read_text()
edit("   return {set,colors,tally,mix,names:set.map((k,i)=>labels[i][k])", "   return {set,colors,tally,mix,names:set.map((k,i)=>src[i][2]?.skill||labels[i][k])")
edit("return p.hunt52.rings.map(a=>[a.name+' · '+a.age+'年',[4,1,2,3,5,0,2,1][a.type]])", """return p.hunt52.rings.map(a=>{
      const origin=typeof Bestiary53==='undefined'?null:Bestiary53.entry(a);
      return [a.name+' · '+a.age+'年',origin?.school??[4,1,2,3,5,0,2,1][a.type],origin]
     })""")
edit("const n=page[i]<0?a[1]:page[i]", "const n=a[2]||page[i]<0?a[1]:page[i]")
edit("v==null?'未得':group[v]", "v==null?'未得':cfg.names[i]")
edit("   const srcName=src[choose]?.[0];", """   const srcName=src[choose]?.[0],fixed=src[choose]?.[2];
   if(fixed){
    make(right,'b','',srcName+' · '+fixed.skill);
    make(right,'small','',fixed.blood+'血脉 · '+fixed.element+'属性');
    make(right,'p','',Bestiary53.summary(p.hunt52.rings[choose]));
    make(right,'small','',fixed.skill+'随魂环获得，不能改换。');
    make(right,'p','', '附加环效 · '+labels[choose][technique]+'　×'+cfg.potency[choose].toFixed(2)+'\\n'+times[choose]+'，'+effects[choose][technique]);
    return
   }""")
end('ring29.js')
s=(out/'play27.js').read_text()
edit("ring29.labels[i][cfg.set[i]]+' · '+ring29.times[i]", "cfg.names[i]+' · '+(src[i][2]?.effect||ring29.times[i])")
end('play27.js')
s=(out/'index.html').read_text()
edit('</head>', '<style>\n'+(base/'bestiary53.css').read_text()+'\n</style></head>')
end('index.html')
