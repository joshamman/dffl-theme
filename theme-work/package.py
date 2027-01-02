"""Build the installable ZIP and compare every file with the working theme."""
from pathlib import Path
import hashlib
import json
import re
import zipfile
import sys
import subprocess

root=Path(__file__).resolve().parents[1]
source=root/'dffl'
name=re.search(r'^Version: (.+)$',(source/'style.css').read_text(),re.M).group(1)
archive=root/('dffl-'+name+'.zip')
assert "'"+name+"'" in (source/'functions.php').read_text() and '\nStable tag: '+name+'\n' in (source/'readme.txt').read_text()
mamp=[p for p in ('/Applications/MAMP/bin/php/php7.4.33/bin/php','/Applications/MAMP/bin/php/php/bin/php') if Path(p).is_file()]
phps=mamp or ['php']  # no MAMP away from Josh's Mac: the computer's own PHP checks the files
files=sorted(p for p in source.rglob('*') if p.is_file() and not any(x.startswith('.') for x in p.relative_to(root).parts))
for f in files:
    assert f.suffix in ['.txt','.webp','.woff2','.svg','.png','.php','.css','.js','.json','.html'] and not f.is_symlink()
    if f.suffix=='.php':
        for php in phps:
            subprocess.run([php,'-l',str(f)],stdout=subprocess.DEVNULL,check=True)
    if f.suffix=='.js':
        subprocess.run(['node','--check',str(f)],check=True)
    if f.suffix in ('.css','.php','.js','.json'):
        assert not re.search(r'/Volumes/|/Users/|127\.0\.0\.1|login\.json|/private/tmp|localhost',f.read_text()), f
theme=json.loads((source/'theme.json').read_text())
for family in theme['settings']['typography']['fontFamilies']:
    for face in family['fontFace']:
        for src in face['src']:
            assert (source/src.removeprefix('file:./')).is_file()
with zipfile.ZipFile(archive,'w',zipfile.ZIP_DEFLATED,compresslevel=9) as z:
    for f in files:
        z.write(f,f.relative_to(root))
with zipfile.ZipFile(archive) as z:
    assert z.testzip() is None
    assert all('dffl/'+f in z.namelist() for f in ('style.css','index.php','header.php','footer.php','theme.json','screenshot.png','functions.php','inc/customizer.php','inc/updates.php','assets/images/cover.webp','assets/images/lighting.webp'))
    assert all(z.read(f.relative_to(root).as_posix())==f.read_bytes() for f in files)
head=(source/'style.css').read_text()
get=lambda k:re.search('^'+k+': (.+)$',head,re.M).group(1)
(root/'update.json').write_text(json.dumps({'version':name,'requires':get('Requires at least'),'tested':get('Tested up to'),'requires_php':get('Requires PHP')},indent=2)+'\n')
print(archive.name,archive.stat().st_size,'bytes,',len(files),'files. SHA-256',hashlib.sha256(archive.read_bytes()).hexdigest())
