"""Scrolls a post in WebKit, the engine every iPad browser uses, and takes a picture at every step.
   xvfb-run -s "-screen 0 1400x1300x24" python3 story/webkit.py <url> <folder> <width> <height>    (apt-get install webkit2gtk-driver xvfb)
   Prints how long the page stood still while it scrolled, and every picture or label that sticks out of its section."""
import sys,json,time,base64,subprocess,urllib.request
from pathlib import Path
url,out,w,h=sys.argv[1],Path(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]);out.mkdir(parents=True,exist_ok=True);port=4450+w%40
d=subprocess.Popen(['WebKitWebDriver',f'--port={port}']);time.sleep(1)
op=urllib.request.build_opener(urllib.request.ProxyHandler({}))
def call(m,p,b=None):return json.load(op.open(urllib.request.Request(f'http://127.0.0.1:{port}{p}',method=m,data=None if b is None else json.dumps(b).encode(),headers={'Content-Type':'application/json'}),timeout=60))['value']
try:
    s='/session/'+call('POST','/session',{'capabilities':{'alwaysMatch':{'webkitgtk:browserOptions':{'binary':'/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser','args':['--automation']}}}})['sessionId']
    js=lambda c,*a:call('POST',s+'/execute/sync',{'script':c,'args':list(a)})
    aj=lambda c,*a:call('POST',s+'/execute/async',{'script':c,'args':list(a)})
    call('POST',s+'/timeouts',{'script':55000,'pageLoad':55000})
    call('POST',s+'/window/rect',{'width':w,'height':h+60})
    call('POST',s+'/url',{'url':url});time.sleep(3);iw,ih=js('return [innerWidth,innerHeight]');call('POST',s+'/window/rect',{'width':2*w-iw,'height':h+60+h-ih})
    print('engine',js('return navigator.userAgent')[-60:],js('return [innerWidth,innerHeight]'),js('return document.documentElement.className'))
    r=aj('''const done=arguments[0],end=document.querySelector('.s-facts,.c-board').getBoundingClientRect().top+scrollY,g=[];let l=0,y=0;const f=t=>{if(l)g.push(t-l);l=t;y+=14;scrollTo({top:y,behavior:'instant'});if(y<end)requestAnimationFrame(f);else{g.sort((a,b)=>a-b);done({frames:g.length,typical:Math.round(g[g.length>>1]),slow:Math.round(g[Math.floor(g.length*.99)]),longest:Math.round(g.at(-1)),over50:g.filter(x=>x>50).length})}};requestAnimationFrame(f)''');print(r)
    js("sessionStorage.clear();scrollTo({top:0,behavior:'instant'});location.reload()");time.sleep(3)
    end=js("return document.querySelector('.s-facts,.c-board').getBoundingClientRect().top+scrollY");y=n=0
    while y<end:
        js("scrollTo({top:arguments[0],behavior:'instant'})",y);time.sleep(.7);(out/f'{n:02}.png').write_bytes(base64.b64decode(call('GET',s+'/screenshot')));y+=h*.8;n+=1
    time.sleep(3)
    print('sticks out:',js('''const o=[];document.querySelectorAll('.story .dffl-prose>section').forEach((s,i)=>{const a=s.getBoundingClientRect();s.querySelectorAll('img,.s-tag,p,h2').forEach(e=>{const b=e.getBoundingClientRect();if(b.width&&(b.left<a.left-1||b.right>a.right+1||b.top<a.top-1||b.bottom>a.bottom+1))o.push(i+' '+(e.className||e.currentSrc||e.textContent).slice(-40))})});return o'''),'side scroll:',js('return document.documentElement.scrollWidth-innerWidth'),n,'pictures')
    call('DELETE',s)
finally:d.terminate()
