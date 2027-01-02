import hashlib,sys,subprocess,json
from pathlib import Path
d=Path(sys.argv[1])
src=Path(__file__).parent
for file in ['village53','arena53','bestiary53','forest53']:
 subprocess.run([sys.executable,str(src/(file+'.py')),str(d)],check=True)
def rewrite(name,edits):
 p=d/name
 s=p.read_text()
 for old,new in edits:
  assert s.count(old)==1,(name,old[:65],s.count(old))
  s=s.replace(old,new)
 p.write_text(s)
rewrite('index.html',[('V52</title>','V53</title>')])
rewrite('play27.js',[("dbKey=legacyKey45+'-v52'","dbKey=legacyKey45+'-v53'"),
 ("const prior45=localStorage.getItem(legacyKey45+'-v51')","const prior45=localStorage.getItem(legacyKey45+'-v52')||localStorage.getItem(legacyKey45+'-v51')"),
 ('乌 桐 村　·　V52','乌 桐 村　·　V53')])
sha=lambda b:hashlib.sha256(b).hexdigest()
p=d/'sw.js'
assert not list(d.glob('*.m4a'))
hashes={f.name:sha(f.read_bytes()) for f in sorted(d.iterdir()) if f.name!='sw.js'}
assert len(hashes)==755
data=json.dumps(hashes,separators=(',',':'))
code=p.read_text()
# Finish a verified install before switching. No cache purges across projects or interference with localStorage.
code=code[:code.rindex('})(')+3]+json.dumps(sha(data.encode()))+','+data+');\n'

code=code.replace('// Respect the normal waiting lifecycle. Never switch a running game between builds.',"// Claim the new release once all critical files pass integrity checks.")
p.write_text(code)
for script in sorted(d.glob('*.js')):subprocess.run(['node','--check',str(script)],check=True)
print('V53 staged',len(hashes),'public files plus worker.')
