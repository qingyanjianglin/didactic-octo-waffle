"""Village furniture, gathering, conversation and market. Preserve existing save slots."""
from pathlib import Path
import subprocess,sys
d=Path(sys.argv[1])
src=Path(__file__).parent
s=(d/'blood28.js').read_text()
def edit(before,after,n=1):
    global s
    assert s.count(before)==n,(before[:88],s.count(before))
    s=s.replace(before,after)
def between(a,b,t):
    global s
    i=s.index(a)
    j=s.index(b,i+len(a))
    s=s[:i]+t+s[j:]

# An open cupboard is visible in the room. Inspecting never takes a villager's
# property. Keep consent, theft, and returns as distinct, immediately applied acts.
between('  function home40(j){','  // The pot belongs',r"""  function result51(text){
   reset();done();
   hint49(text);
   note49.setAttribute('role','status')
  }
  function home40(j){
   const r=room,owner=owner41(r),n=name37(owner),rel=score37(owner);
   const inside=residents.filter(a=>a.r===r),present=inside.some(a=>a.i===owner);
   const back=()=>home40(j),key='boxX'+r,bit=1<<j,tab=bit<<4,known=m['missing41'+r]||0;
   if(!j){
    function sleep(k){
     let woke=false;
     while(k-->0){
      nextPart36();
      if(part()===4&&rel<40&&V.position(owner,clock,m).r===r){woke=true;break}
     }
     result51(woke?n+'把你叫了起来。“醒醒，我也得歇会儿呀。”':'醒来时已是'+V.phases[part()]+'。')
    }
    if(part()===4&&present&&rel<40)return result51(n+'说：“我要睡了，明天再来吧。”');
    const bed=page36('木床','床边叠着一床薄被。',done,'room51');
    bed.add('眯一会儿',()=>sleep(1),'睡到'+V.phases[(part()+1)%5]);
    bed.add('睡到天亮',()=>sleep(5-part()));return
   }
   const item=goods41(r,j),label=names36[item],empty=!!(m[key]&bit),owed=!!(m[key]&tab);
   if(!empty)m['peek41'+r]=(m['peek41'+r]||0)|bit;
   if(empty&&!owed&&j!==3)return result51(j===1?'翻过叠好的衣裳，底下已经空了。':'箱底只剩一张旧报纸。');
   const found=empty?'这里原先放着'+label+'。':[
    '', '翻开一叠冬衣，底下压着'+label+'。','箱盖一掀，旧报纸上搁着'+label+'。','灶边放着'+label+'。'
   ][j];
   function take(sneak){
    if(m[key]&bit)return done();
    if(count36(item)>=99)return result51('包里装不下了。');
    const watcher=sneak&&residents.find(a=>a.r===r&&sees41(a));
    if(watcher){
     change37(owner,-18,true,4);m.alarm40=Math.min(99,(m.alarm40||0)+1);
     return result51(name37(watcher.i)+'一把按住你的手。“放下！”　'+n+'好感 −18')
    }
    add36('i'+item,1);m[key]=(m[key]||0)|bit|(sneak?tab:0);
    if(sneak){
     if(!present)m['away41'+r]=(m['away41'+r]||0)|bit;
     if(quiet41&&inside.length&&!(m['learn41'+r]&bit)){
      m['learn41'+r]=(m['learn41'+r]||0)|bit;m.sneak40=Math.min(99,(m.sneak40||0)+1)
     }
    }
    gameSound.effect('find');
    result51((sneak?'你悄悄把东西收进袋里。':n+'说：“拿去吧，家里还有。”')+'　'+label+' +1')
   }
   const ops=[];
   if(owed)ops.push(['放回'+label,()=>return41(r,j,false,done)]);
   if(!empty){
    if(rel>=40&&present&&!known)ops.push(['能给我一点'+label+'吗？',()=>take(false)]);
    ops.push(['悄悄拿走'+label,()=>take(true)]);
    if(inside.length)ops.push([quiet41?'换个位置':'放轻脚步',()=>{done();setQuiet41(true)}])
   }
   if(j===3){
    const p=page36('灶台',empty&&!owed?'灶膛里还留着火星。':found,done,'room51');
    kitchen41(p,owner,present,back,result51);
    for(const [txt,fn] of ops)p.add(txt,fn);
    return
   }
   reset();wipe();talking=true;
   root.classList.add('dialogue49');
   line(hero,found);
   bubble.querySelector('strong').textContent=j===1?'衣柜':'木箱';
   const close=()=>{m['peek41'+r]&=~bit;done()};
   choices([[empty?'先离开':j===1?'合上柜门':'盖上箱子',close],...ops]);save()
  }

""")
# Show results in the playfield. Avoid the old "continue/leave" dialog with identical buttons.
edit("  function note36(text,next=lifeMenu36){","  function note36(text,next=lifeMenu36){\n    if(village&&next===done)return result51(text);")
edit("'主动归还扣 2 好感，折钱赔扣 4。'","'当面还回去，或者照价赔给对方。'")
edit("沿着亮点划过去，今天第一次做会加 3 点交情","沿着亮点划过去")
edit("p.add('动手试试',()=>trace39(title,finish40,furniture39,room),'沿着亮点划过去')","if(!relaxed40())return trace39(title,finish40,furniture39,room);\n   p.add('动手试试',()=>trace39(title,finish40,furniture39,room),'沿着亮点划过去')")
# Ordinary gathering activates from the object. A general helper lets older
# scripted quests request the very same action without affecting availability.

between("        return soloLine(bit===8?'紫露草能抵", "      }\n    }\n  }\n  function deer48",r"""        const pickNow51=!!a.bit48;
        const herb=bit===8?'紫露草':'雨露草';
        const harvest=()=>{
          if(m.herbs48&bit||m.rainQuest48!==1)return done();
          const extra50=trait50(48)&&count36(2)<99;
          if(extra50)add36('i2',1);
          m.herbs48=(m.herbs48||0)|bit;recover48(0,-1,-3);gameSound.effect('find');
          log33('雨后采药 · '+herb+'入篓。');
          const picked=herb+' +1'+(extra50?'　慧眼识草 · 月见草 +1':'');
          if(enough48())return soloLine(picked+'。药材齐了。',[['回去找桑大夫',()=>mark48('doctor48')],...(good48()?[]:[['我再往里走走',()=>mark48(m.beast48?'herb48d':'beast48')]]),['先收好',done]]);
          return pickNow51?result51(picked):done()
        };
        if(pickNow51)return harvest();
        return soloLine(herb,[['采下'+herb,harvest],bye])
""")



edit("m.reed49===1?soloLine('一角红布从苇丛里露了出来。就是它！',[['弯腰捡起',()=>take(3)],bye]):","m.reed49===1?take(3):")
edit("finish=(k,v,msg)=>{m[k]=v;log33(msg);soloLine(msg)}","finish=(k,v,msg)=>{m[k]=v;log33(msg);result51(msg)}")
edit("case 'basket':return m.herb34?soloLine('篓里只剩几片干叶子。'):soloLine('半篓山菇。竹签上写着，路过的自己煮。',[['取山菇',()=>finish('herb34',1,'取了一把山菇。')],bye]);","case 'basket':return m.herb34?result51('篓里只剩几片干叶子。'):finish('herb34',1,'从篓里取了一把山菇。');")
edit("case 'grass':return m.wheat34?soloLine('手里还攥着一把麦穗。'):soloLine('麦穗沉甸甸的。',[opt('摘一把',()=>finish('wheat34',1,'摘了青麦，牛和鸡都爱吃。')),bye]);","case 'grass':return m.wheat34?result51('手里还攥着一把麦穗。'):finish('wheat34',1,'摘了把青麦，牛和鸡都爱吃。');")
edit("soloLine('夹钳下有两块铜坯。',[['夹一块入炉',()=>{heat36=m.heat36=36;finish('hot35',1,'铜料发红。趁热，到右边的铁砧上敲。')}],bye])","(heat36=m.heat36=36,finish('hot35',1,'铜料烧红了。趁热去右边的铁砧上敲。'))")
edit("soloLine('一脚踩下去，经线分开了。',[['送梭织灯面',()=>finish('silk35',m.dye35,'织好一块'+colors[m.dye35]+'灯面。客栈有空灯架。')],bye])","finish('silk35',m.dye35,'织好一块'+colors[m.dye35]+'灯面。客栈有空灯架。')")
edit("soloLine('渡口画了两道线，左边急，右边深。',[['记下暗礁的位置',()=>finish('chart35',1,'记下了深水道，河埠头可以试船。')],bye])","finish('chart35',1,'记下了右岸的深水道，河埠头可以试船。')")
edit("soloLine('护指磨在右边。旁边放着一根新弦。',[['换成左手弓',()=>finish('bow34',1,'弓弦换好了，护指在左边。')],bye])","finish('bow34',1,'弓弦换好了，护指在左边。')")
edit("if(loft46&&a.local?.startsWith('flat40'))return soloLine(","if(loft46&&a.local?.startsWith('flat40'))return result51(")
# No outcome forecasts in relationship menus. Keep prices and quantities at the point of use.
edit("'先查看耐久和报价'","'看看还能用多久'")
edit("'仅一次 +35'","''")
edit("' ×1　+25'","' ×1'")
edit("names36[gift]+' ×2 · 好感 +8'","''")
edit("'花 4 铢，报酬 '+pay50+' 铢，好感 +24'","'托人跑腿 · 4 铢'")
edit("'有 '+count36(k)+'　帮忙 +'+(26+friend50)","'身上还有 '+count36(k)+' 份'")
edit("trait50(61)?'妙语连珠 · 每天一次 +10':'每天一次 +4'","''")
edit("},(r===g?'喜欢　':'')+'+'+d)","},'送一份').disabled=!count36(r)")
edit("'初次修炼 +2，受等级上限限制'","''")
edit("'交情 -32'","''")
edit("'本人 -30，亲友也会知道'","''")
between("    if(i!==1&&i!==11&&!m['stole'+i]", "    if(f>-100)p.add('出言挑衅'",r"""    if(i!==1&&i!==11&&!m['stole'+i]&&count36(k)<99)p.add('趁机偷走'+names36[k],()=>{
      if(m['stole'+i]||count36(k)>=99)return done();
      m['stole'+i]=1;change37(i,-55,true,2);add36('i'+k,1);
      tell('你竟敢当着我的面拿东西！给我出去！')
    });
""")
edit("p.add('答应了又反悔'","p.add('这忙我帮不上了。'")
edit("p.add('送礼'","p.add('给你带了点东西。'")
edit("p.add('聊两句'","p.add('这两天还好吗？'")
edit("p.add('交给对方 · '+names36[k]","p.add('你要的'+names36[k]+'，带来了。'")
edit("p.add('聊聊浅滩'","p.add('浅滩那边怎么样了？'")
edit("p.add('出言挑衅'","p.add('你也就这点本事？'")
edit("['继续挑衅'","['怎么，我说错了？'")
edit("p.add('赔礼'","p.add('上次是我不对。'")
edit("p.add('还东西'","p.add('我来还东西。'")
# Market receipts remain inside the list, without replacing it with a confirmation scene.
between('  function market36(selling=false){','  function buyThing36',r"""  function market36(selling=false,receipt='',offset=0){
   if(score37(6)<=-50)return note36('掌柜不肯赊货给摊上。先去客栈跟他和好。',contacts36);
   const p=page36(selling?'杂货摊 · 卖出':'杂货摊 · 买入',receipt||'摊主招手道：“眼下最缺'+names36[[2,1,4,6,7][part()]]+'，有的话我收。”',done,'market51');
   p.wall.querySelector('.lifeNote36').setAttribute('role','status');
   p.add(selling?'看看摊上的货':'卖些东西',()=>market36(!selling),'','tradeMode51');
   p.add('去管铺子',business36,'','tradeMode51');
   names36.forEach((name,i)=>{
    const price=selling?price36(i):Math.max(price36(i)+1,buy36(i)+(score37(6)<=-20?2:score37(6)>=60?-1:0));
    const count=count36(i);
    const stock=p.add(name,()=>{
     const again=txt=>market36(selling,txt,p.wall.scrollTop);
     if(selling&&!count36(i))return again('袋里已经没有'+name+'了。');
     if(!selling&&state.coins<price)return again('还差 '+(price-state.coins)+' 铢。');
     if(!selling&&count36(i)>=99)return again('背包里放不下更多'+name+'了。');
     money36(selling?price:-price);add36('i'+i,selling?-1:1);
     again((selling?'卖出':'买入')+name+' ×1　银铢 '+(selling?'+':'−')+price)
    },'','ware51');
    el('small','',stock,'持有 '+count);
    el('span','',stock,(selling?'卖出':'买入')+' · '+price+' 铢');
    stock.disabled=selling?count===0:count>=99
   });
   p.wall.scrollTop=offset
  }
""")

# Let a click on a reachable static object also walk the last steps. Use exactly
# the normal path and collision mesh. Manual controls still cancel this route.
edit("    if(dis(hero,a)<114&&withinReach471(a))return talk(a);", """    if(dis(hero,a)<114&&withinReach471(a))return talk(a);
    if(a.prop&&/^(?:flat40[0-3]|homeX|v36shop|grass|basket|loom|chart|forge|bow|meal47|reeds49|tree51|spring51|herb48[abcd])$/.test(a.local)){
     const goal=V.near(room,[a.x,a.y]);
     const path=V.route(room,[hero.x,hero.y],goal),end=path.at(-1);
     if(V.dist(end,[a.x,a.y])<95&&V.clear(room,end,goal)){
      const prev=path.at(-2),length=V.dist(prev,end);
      const cut=Math.min(length,Math.max(0,68-V.dist(end,[a.x,a.y])));
      if(length>.01)path[path.length-1]=[end[0]+(prev[0]-end[0])*cut/length,end[1]+(prev[1]-end[1])*cut/length];
      reset();
      for(let i=path.length-1;i>0;i--)target={x:path[i][0],y:path[i][1],a:target?null:a,next:target};
      return
     }
    }""")
# The counter advertises the price before charging. Walking up to the table
# or stairs still allows the player to browse or leave without paying.
between('  function book46(){','  const tales47=',"""  function roomAtInn51(){
   if(m.inn46)return stairs46(true);
   if(state.coins<4)return result51('客房要四铢，还差 '+(4-state.coins)+' 铢。');
   cash(-4);m.inn46=1;log33('万家客栈 · 付了 4 铢，领到临窗客房的钥匙。');stairs46(true)
  }
  function book46(){
   if(m.inn46)return stairs46(true);
   const p=page36('万家客栈','楼上两间房都空着，您挑一间。',done,'room51');
   p.add('住一晚 · 4 铢',roomAtInn51,'','gold36');
   p.add('我再看看。',done)
  }
""")
between('  function cook48(){','  function sleep46(east48=',"""  function order51(fresh=false){
   const cost=fresh?1:2;
   if(m.food48>=100)return result51('刚吃饱，过会儿再来吧。');
   if(fresh&&!count36(1))return result51('得先带一尾河鲫来。村南柳树下就能钓。');
   if(state.coins<cost)return result51('还差 '+(cost-state.coins)+' 铢。');
   if(fresh){add36('i1',-1);m.cooked48=1}
   cash(-cost);put36('meal',1);
   const msg=(fresh?'掌柜接过鱼，熬了碗热粥。':'热粥配酱笋，吃得身子都暖了。')+'　银铢 −'+cost;
   log33(msg);result51(msg)
  }
  function meal46(){
   const p=page36('万家客栈','鱼粥刚出锅，要来一碗吗？',done,'room51');
   p.add('买碗鱼粥 · 2 铢',()=>order51(false),'配一碟酱笋','gold36');
   p.add('请掌柜熬粥 · 1 铢',()=>order51(true),'自带河鲫一尾');
   p.add('临窗听书',story47,'不收钱');
   p.add('离桌',done)
  }
""")
edit("['点餐 · 2 铢',meal46],['请掌柜做鱼',cook48]", "['买碗鱼粥 · 2 铢',()=>order51(false)],['自带河鲫熬粥 · 1 铢',()=>order51(true)]")
edit("'住店 · 4 铢',book46","'住一晚 · 4 铢',roomAtInn51")

# Spoken options keep controller/key bindings and underlying callback IDs untouched.
edit('  function choices(opts){',"""  function spoken51(txt){
   if(!village||!who)return txt;
   if(txt==='走开')return who.prop?'先放着':'我先走了。';
   if(txt.startsWith('往来 · '))return '想跟你说点事。';
   if(txt.startsWith('闲聊 · '))return '今天忙什么呢？';
   return ({
    '武馆怎么走':'请问武馆怎么走？','树下怎么围着人':'那边怎么围了这么多人？','村长家在哪':'您住哪一户？',
    '接下采药':'我去帮您采。','交付药草':'您看，这些够吗？','归还药篓':'您的药篓，我找回来了。',
    '标记山路':'上山的路怎么走？','标记木人桩':'木人桩在哪儿？','标记桑大夫':'桑大夫在哪儿？',
    '标记村长':'村长在哪儿？','标记后山':'上后山怎么走？','标记武馆':'武馆在哪儿？',
    '问路':'想打听个地方。','回楼上客房':'我先回房了。','请教习陪练':'师父，陪我练两招？',
    '修理武器':'帮我看看这把兵器？','切磋':'咱俩过两招？','再聊聊':'再陪我聊会儿吧。',
    '说点别的':'对了，还有件事。','学垂钓':'能教我钓鱼吗？','标记钓位':'该在哪儿下竿？',
    '我来吧':'这事交给我吧。','这回不行':'这回恐怕帮不上忙。',
    '月见草换粳米':'一株月见草换一份粳米','粳米换铁砂':'一份粳米换一份铁砂'
   })[txt]||txt
  }
  function choices(opts){""")
edit("const b=btn(answers,txt,()=>{if(!b.isConnected)return;wipe();fn()});","const b=btn(answers,spoken51(txt),()=>{if(!b.isConnected)return;wipe();fn()});")
edit("const here=()=>root.isConnected&&!overlay.hidden","if(!film&&map===0)root.classList.add('vTalk51');\n  const here=()=>root.isConnected&&!overlay.hidden")
edit("见面选「往来」","见面问他还东西的事")
s=s.replace('点「往来」聊渡口的事','跟他说起渡口的事').replace(' · 往来',' · 聊聊浅滩').replace('点「往来」','聊聊浅滩')
subprocess.run(['node','--check'],input=s,text=True,check=True)
(d/'blood28.js').write_text(s)
html=(d/'index.html').read_text()
assert html.count('</head>')==1
(d/'index.html').write_text(html.replace('</head>','<style>\n'+(src/'interact51.css').read_text()+'\n</style></head>'))
