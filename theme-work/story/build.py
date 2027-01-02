"""Builds the Story files into the theme: python3 story/build.py. Needs esbuild and three (npm install). Edit the files here, never the built ones."""
import subprocess,shutil
from pathlib import Path
here=Path(__file__).resolve().parent;out=here.parents[1]/'dffl/assets/js/story';out.mkdir(parents=True,exist_ok=True)
# The scout comes first: every story and gear comparison uses it.
(out/'story.js').write_text(subprocess.run([str(here.parent/'node_modules/.bin/esbuild'),'--minify','--target=es2020','--log-level=warning'],input=(here/'scout.src.js').read_text()+(here/'story.src.js').read_text(),text=True,check=True,capture_output=True).stdout)
for f in here.glob('*.src.js'):
    n=f.name.split('.')[0]
    if n not in('story','scout'):subprocess.run([str(here.parent/'node_modules/.bin/esbuild'),str(f),'--bundle','--minify','--format=iife','--log-level=warning','--outfile='+str(out/(n+'.js'))],check=True)
