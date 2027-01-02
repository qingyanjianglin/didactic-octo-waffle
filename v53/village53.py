from pathlib import Path
import sys,subprocess
src=Path(__file__).resolve().parent
dest=Path(sys.argv[1])
def edit(a,b):
 global s
 assert s.count(a)==1,(a,s.count(a))
 s=s.replace(a,b)
def splice(a,b,replacement,start=0):
 global s
 x=s.index(a,start)
 s=s[:x]+replacement+s[s.index(b,x):]
s=(dest/'blood28.js').read_text()
edit('const Guild52=',(src/'village53.js').read_text()+'const Guild52=')
splice('  const join=()=>{','  function leave(){',"""  const join=()=>{
   const p=page('寻访师门','先在村里认识接引人，帮他们办一件事，再当面求师。',back('sect'));
   for(const i of [1,2,3])p.add('寻访'+names[i]+' · '+['','顾炽','闻照','白芷秋'][i],()=>ctx.visit53?.(i),[ctx.detail53?.(i),gear[10+i][0],gear[10+i][2]].filter(Boolean).join(' · '))
  };
""",s.index('const Guild52='))
edit('const ctx52=(home=hall52)=>({','const ctx52=(home=hall52)=>({visit53:i=>mark53(track53(i-1)),detail53:i=>detail53(i-1),')
edit('    if(!room)villagers46.forEach','''    if(!room)Village53.people.forEach(([name,job,x,y,id],i)=>baseCast.push({name,job,x,y,id,i:130+i,post53:i,local:'vill53'+i,h:98,dir:i%2?-1:1,prop:false}));
    if(!room)villagers46.forEach''')
edit(':a?.resident?a.i:named39',':a?.resident?a.i:a?.post53!=null?a.id:named39')
edit('    if(hero&&a?.battle39&&row!==6','    if(a?.post53!=null)Village53.paint(c,a,cell);\n    if(hero&&a?.battle39&&row!==6')
edit('&&!a.pass38&&a.resident&&!a.walk','&&!a.pass38&&(a.resident||a.post53!=null)&&!a.walk')
edit('     if(a.resident){\n      const label=a.name','     if(a.resident||a.post53!=null){\n      const label=a.name')
edit("    if(known)el('small','',title49,", "    if(a.post53!=null)el('small','',title49,a.job+' · '+detail53(a.post53));\n    else if(known)el('small','',title49,")
edit('   firstGreeting=village&&!!a.resident;', '   firstGreeting=village&&!!a.resident;\n   if(a.post53!=null){greeting49=null;return chat53(a)}')
edit('    if(a.prop&&/^(?:flat40','    if(a.post53!=null||a.prop&&/^(?:flat40')
edit('  function life(dt){',(src/'village53-field.js').read_text()+'  function life(dt){')
edit("    label('查地点 · 点选只标记方向');", """    btn(grid,'三派接引 · 百工名册',()=>book53(),'at32');
    label('查地点 · 点选只标记方向');""")
edit(' function contacts36(){',""" function book53(){
   const age=years.age();
   const p=page36('百工名册　·　'+age+' 岁','点名字标记位置。每个时辰可与同一人共事一次。');
   if(age<18)p.add('随百工游学',()=>{
    const panel=page36('随百工游学','跟车队出村，沿途到各地的工坊学艺。每年过去 12 个游戏日，限时的差事和拍卖可能错过。修为与魂环保持原样。',book53);
    for(const span of new Set([1,18-age]))panel.add(span===1?'游学一年':'游学至十八岁',()=>{
     if(years.age()!==age)return book53();
     const days=span*12;
     advance(days);day36=m.day36=(day36+days)%300;
     m.guest36=m.hosted36=0;
     const text='车队回到了乌桐村。你已满 '+years.age()+' 岁。';
     log33(text);result51(text)
    },'经过 '+(span*12)+' 日　·　归来时 '+(age+span)+' 岁');
    panel.add('再留些时日',book53)
   },'跟车队外出学艺，可选择游学到十八岁。')
   posts53(p.grid)
 }
 function contacts36(){""")
edit("   p.add('街坊小事',folkJournal41);","   p.add('街坊小事',folkJournal41);p.add('三派接引 · 百工名册',book53);")
blood=s
s=(dest/'play27.js').read_text()
edit("const ages=[6,7,8,9,10,11].map","const ages=[6,7,8,9,10,11,18].map")
edit('function validSave(p,e){','function validSave(p,e){\n  if(p?.vill53!==undefined&&!Village53.valid(p.vill53))return false;')
splice("   [1,2,3].forEach(i=>opts.push(['拜入'", "   opts.push(['自创乌桐宗", """   [1,2,3].forEach(i=>opts.push(['寻访'+factions[i]+' · '+perks[i],()=>dialog('接引人 · '+['','顾炽','闻照','白芷秋'][i],'回村打开「找人」里的「百工名册」，当面结识接引人。',[['知道了。',sect]])]));
""")
for f,data in [('blood28.js',blood),('play27.js',s)]:
 subprocess.run(['node','--check'],input=data,text=True,check=True)
 (dest/f).write_text(data)
