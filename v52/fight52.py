"""Year pressure in wildlife combat. Other encounters keep their original rules."""
from pathlib import Path
import sys,subprocess
d=Path(sys.argv[1])
def edit(old,new):
 global s
 assert s.count(old)==1,(old,s.count(old))
 s=s.replace(old,new)
def save(file):
 subprocess.run(['node','--check'],input=s,text=True,check=True)
 (d/file).write_text(s)
s=(d/'blood28.js').read_text()
# Exceeding the group's capacity progressively increases both attack strength
# and poise. A hired hunter changes that capacity before the arena is created.
edit('return {gap,enemyHp:Math.round(interp(v,[180,508,1610,4040,8850,12700])),', '''const pressure52=Math.min(1,Math.max(0,(over-9)/17));
  return {gap,pressure52,enemyHp:Math.round(interp(v,[180,508,1610,4040,8850,12700])),''')
edit('Math.min(5.5,(1+.023*over+(over/19)**2)/(1+.013*under))', 'Math.min(11,(1+.023*over+(over/19)**2)*(1+.52*pressure52)/(1+.013*under))')
edit('wildScale51:Math.max(.018,yield51)', 'wildScale51:Math.max(.009,yield51/(1+.7*pressure52))')
save('blood28.js')

s=(d/'play27.js').read_text()
edit("    const disciplined=c.discipline===true&&kind!=='tutorial'&&difficulty!=='easy';\n    const veteran=difficulty!=='easy'&&(kind==='boss'||kind==='elite'||disciplined);", """    const pressure52=c.wildAge51?num(c.pressure52,0,0,1):0;
    // Easy still buys longer telegraphs. A dangerous hunt should never enable
    // the training-room shortcuts (free lunges and repeated interrupts).
    const live52=difficulty!=='easy'||pressure52>=.6;
    const disciplined=c.discipline===true&&kind!=='tutorial'&&live52;
    const veteran=live52&&(kind==='boss'||kind==='elite'||disciplined);""")
edit("practice:kind==='tutorial'||difficulty==='easy',camp:", "practice:kind==='tutorial'||!live52,camp:")
edit("strength:scale*strength*num(c.wildForce50,1,.3,11),","""pressure52,strength:scale*(strength+Math.max(0,1-strength)*pressure52*.8)*num(c.wildForce50,1,.3,22),""")
edit('wildScale51:num(c.wildScale51,1,.018,1.55)','wildScale51:num(c.wildScale51,1,.009,1.55)')
edit('    if(s.wildAge51)raw*=s.wildScale51;',"""    if(s.wildAge51){
      raw*=s.wildScale51;
      if(s.pressure52){
        // Preserve fractional damage on the victim. Splitting one hit into
        // many ticks no longer awards a guaranteed point for every tick.
        const exact=raw+(b.fraction52||0);
        raw=Math.floor(exact);
        b.fraction52=exact-raw;
        if(!raw)return
      }
    }""")
edit("    return !b.id&&(b.reprisal&&b.state==='warn'||b.resist>0);", """    return !b.id&&(b.reprisal&&b.state==='warn'||b.resist>0||
       s.pressure52>=.6&&!b.broken32&&(b.state==='warn'||b.state==='charge'));""")
edit("else{raw=s.practice?64:43;hint(s,'迎击蓄力可打断并增伤')}","else{raw=s.practice?64:43;hint(s,armored(s,b)?'霸体 · 闪避或弹反':'迎击蓄力可打断并增伤')}")
edit("    if(s.hero.domain>0&&distance(s.hero,h)<=220)damage*=.7;", """    // Natural armour, guard support, domain and shield normally multiply.
    // Overwhelming force pierces a share of passive layers, while deliberate
    // blocking, perfect parries, dodges and once-per-fight traits still work.
    const force52=damage;
    let block52=1;
    if(s.hero.domain>0&&distance(s.hero,h)<=220)damage*=.7;""")
edit("lesson(s);damage*=s.style==='guard'?.18:.36;gain(s,-8);","lesson(s);block52=s.style==='guard'?.18:.36;damage*=block52;gain(s,-8);")
edit("    if(hero&&s.knack48===32&&!s.stone50)", """    if(s.pressure52)damage+=Math.max(0,force52*block52-damage)*s.pressure52*.66;
    if(hero&&s.knack48===32&&!s.stone50)""")
# Don't let a single guard soak half of every ferocious animal's attacks.
# A marked area still locks before the windup so it remains dodgeable.
edit("const aim=protector&&b.index%2===1?protector:", "const aim=protector&&b.index%(s.pressure52>=.6?4:2)===1?protector:")
edit("    if(chain){\n      b.attack=s.variant==='surge'?", """    if(!b.id&&s.pressure52>=.6&&!chain&&b.index%3===2)b.tracked=true;
    if(chain){
      b.attack=s.variant==='surge'?""")
save('play27.js')
