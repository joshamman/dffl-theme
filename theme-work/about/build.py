"""Copies about.src.js into the theme: python3 build.py [theme folder]. Edit the .src.js file, never the built one."""
import sys
from pathlib import Path
here=Path(__file__).resolve().parent;theme=Path(sys.argv[1]) if len(sys.argv)>1 else here.parents[1]/'dffl'
(theme/'assets/js/about.js').write_text((here/'about.src.js').read_text())
