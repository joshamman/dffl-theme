"""Puts the traced shapes into the cover script: python3 build.py [theme folder] (edit cover.src.js, not assets/js/cover.js)."""
import re,sys,json
from pathlib import Path
here=Path(__file__).resolve().parent;s=(here/'cover.src.js').read_text();t=(here/'layers.py').read_text()
ns={};exec(t[t.index('RAYS='):t.index('DARK=')],ns)
s=s.replace('@@SHARK@@',re.search("'([^']+)'",(here/'outline.txt').read_text())[1]).replace('@@RAYS@@',json.dumps(ns['RAYS'],separators=(',',':'))).replace('@@FISH@@',(here/'fish.txt').read_text())
assert '@@' not in s;((Path(sys.argv[1]) if len(sys.argv)>1 else here.parents[1]/'dffl')/'assets/js/cover.js').write_text(s)
