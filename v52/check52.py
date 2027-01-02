"""Add the arena journeys to the existing offline Chrome walk."""
import sys
from pathlib import Path
p=Path(sys.argv[1])
s=p.read_text()
line=next(l for l in s.splitlines() if 'if(!live)await battleFromSave' in l)
s=s.replace(line,line+'\n'+line.replace('battleFromSave(b,', "require('../v52/hunt52-live.cjs')(b,base,"))
s=s.replace("const old=new URL('../v50/'","const old=new URL('../v51/'")
p.write_text(s)
