"""Builds the Story files into the theme: python3 story/build.py. Needs esbuild and three (npm install). Edit the files here, never the built ones."""
import subprocess,shutil
from pathlib import Path
here=Path(__file__).resolve().parent;out=here.parents[1]/'dffl/assets/js/story';out.mkdir(parents=True,exist_ok=True)
shutil.copyfile(here/'story.src.js',out/'story.js')
for f in here.glob('*.src.js'):
    n=f.name.split('.')[0]
    if n!='story':subprocess.run([str(here.parent/'node_modules/.bin/esbuild'),str(f),'--bundle','--minify','--format=iife','--log-level=warning','--outfile='+str(out/(n+'.js'))],check=True)
