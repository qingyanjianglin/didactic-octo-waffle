from pathlib import Path
import sys,json,hashlib
root=Path(sys.argv[1])
p=root/'play27.js'
s=p.read_text()
def patch(a,b):
 global s
 assert s.count(a)==1,(s.count(a),a)
 s=s.replace(a,b)
patch("sigil.textContent='乌 桐 村　·　V48.1'","sigil.textContent='乌 桐 村　·　V48.2'")
patch("    if(typeof old?.enabled", "    if(typeof old?.shuffle482==='boolean')preferences.shuffle482=old.shuffle482;\n    if(typeof old?.enabled")
patch("  function showButton(){",Path(__file__).with_name('player.js').read_text()+"\n  function showButton(){")
patch("nowPlaying.source.volume=preferences.music*.5;","nowPlaying.source.volume=preferences.music*.5*(nowPlaying.level??1);")
patch("if(nowPlaying?.key===wanted){","if(nowPlaying?.key===(mix482()?'mix482':wanted)){")
patch("next.gain.gain.setTargetAtTime(1,context.currentTime,.11)","next.gain.gain.setTargetAtTime(next.level??1,context.currentTime,.11)")
patch("    const id=++request,key=wanted","    if(mix482())return start482();\n    const id=++request,key=wanted")
patch("place=next;wanted=key;request++;stop(nowPlaying);nowPlaying=null;sync()","place=next;wanted=key;if(!mix482()){request++;stop(nowPlaying);nowPlaying=null;sync()}else document.body.dataset.score=key")
patch("document.querySelector('#nextMusic').onclick=()=>{","""document.querySelector('#nextMusic').onclick=()=>{
      if(mix482()){
        if(!preferences.enabled){songLabel.textContent='请先打开声音';return}
        if(nowPlaying?.advance)nowPlaying.advance();else unlock();
        return
      }""")
patch("    function restart(){\n      request++;stop(nowPlaying);","    function restart(){\n      if(mix482())return;\n      request++;stop(nowPlaying);")
patch("    const loaded=readLists();","    setup482(openDB);\n    const loaded=readLists();")
patch("      changed();\n    };\n    status();","      if(mix482())switch482(false);\n      changed();\n    };\n    status();")
p.write_text(s)
p=root/'index.html'
s=p.read_text()
patch('V48.1</title>','V48.2</title>')
p.write_text(s)
p=root/'sw.js'
if p.exists():
 sha=lambda b:hashlib.sha256(b).hexdigest()
 files={f.name:sha(f.read_bytes()) for f in sorted(root.iterdir()) if f.name!='sw.js'}
 assert len(files)==790
 data=json.dumps(files,separators=(',',':'))
 s=p.read_text()
 i=s.rindex('})(')
 p.write_text(s[:i+3]+json.dumps(sha(data.encode()))+','+data+');\n')
