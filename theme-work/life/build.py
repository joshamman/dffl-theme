"""Builds steve.js, sea.js and torch.js into the theme: python3 build.py [theme folder]. Edit the .src.js files here, never the built ones."""
import re,sys,json
from pathlib import Path
here=Path(__file__).resolve().parent;theme=Path(sys.argv[1]) if len(sys.argv)>1 else here.parents[1]/'dffl'
c=(here.parent/'cover/cover.src.js').read_text();sh=lambda n:re.search('const '+n+' = `(.*?)`;',c,re.S)[1]
for n in('steve','sea','torch'):
    f=here/(n+'.src.js')
    if f.exists():
        s=f.read_text().replace('@@LIFE_V@@',sh('LIFE_V')).replace('@@LIFE_F@@',sh('LIFE_F'));assert '@@' not in s;(theme/f'assets/js/{n}.js').write_text(s)
m=theme/'assets/models';life=m/'life.json'
if life.exists():
    j=json.loads(life.read_text())
    for k in j:(m/(k+'.json')).write_text(json.dumps(j[k],separators=(',',':')))
    life.unlink()
