"""Inks the dive site's 3D squirrelfish and turtle for the cover: flat textures and one small model file.
Usage: python life.py "<Dive Website folder>" <output folder for checks>"""
import sys,json,base64
from pathlib import Path
import numpy as np,cv2
from PIL import Image
src=Path(sys.argv[1])/'site/m';out=Path(sys.argv[2]);theme=Path(__file__).resolve().parents[2]/'dffl/assets'
hexs=lambda s:np.array([int(s[i:i+2],16) for i in(0,2,4)],np.float32)
def smooth(a,sp,sr,n=2):
    a=cv2.cvtColor(a,cv2.COLOR_RGB2BGR)
    for _ in range(n):a=cv2.pyrMeanShiftFiltering(a,sp,sr)
    return cv2.cvtColor(a,cv2.COLOR_BGR2RGB)
def tidy(lab,k,n):
    """Rounds the edges of each ink so it looks cut, not scanned."""
    v=np.stack([cv2.GaussianBlur((lab==i).astype(np.float32),(0,0),k) for i in range(n)],-1);return v.argmax(-1)
def paint(lab,inks):return np.stack([hexs(c) for c in inks])[lab].astype(np.uint8)
def steve():
    a=np.array(Image.open(src/'squirrel_a.webp').convert('RGB'));m=smooth(a,9,26).astype(np.float32)
    # Stripes run along the body: blur lengthwise only, so they come out as whole bands.
    r,g,b=[m[...,i] for i in range(3)];L=cv2.cvtColor(a,cv2.COLOR_RGB2LAB)[...,0].astype(np.float32)
    hsv=cv2.cvtColor(m.astype(np.uint8),cv2.COLOR_RGB2HSV);h,s,v=[hsv[...,i].astype(int) for i in range(3)]
    red=((h<17)|(h>168))&(s>70);dark=(v<75);pale=(s<72)&(v>165)|((r-g)<62)&(r>205)
    fin=(h>25)&(h<110)&(s>40)
    lab=np.full(h.shape,0);lab[fin]=2;lab[fin&(v>205)]=1;lab[pale&~fin]=1;lab[red]=0;lab[dark]=3;lab[(r<150)&red&(v<165)]=4
    return paint(tidy(lab,1.6,5),['e85d18','ffeab8','ff9a2e','001d31','c23f12'])
SHELL=lambda p,n,w:n[1]>.05 and w[1]<.12 and -.36<p[0]<.27
def turtle():
    a=np.array(Image.open(src/'turtle_m.webp').convert('RGB'));m=smooth(a,7,22)
    hsv=cv2.cvtColor(m,cv2.COLOR_RGB2HSV);h,s,v=[hsv[...,i].astype(int) for i in range(3)]
    lab=np.full(h.shape,2);lab[v<150]=1;lab[v<88]=0
    lab=tidy(lab,1.7,3)
    # The shell's fine marbling turns to noise at this size. Find the shell on the model and keep only its large patches.
    J=json.load(open(src/'guests.json'))['turtle_m'];g=lambda k,T,c:np.frombuffer(base64.b64decode(J[k]),T)[:J['n']*c].reshape(-1,c)
    pos=g('pos',np.int16,3)/32767*J['s'];nor=g('nor',np.int8,3)/127;uv=g('uv',np.uint16,2)/65535*1024;uv[:,1]=1024-uv[:,1];wt=g('w',np.uint8,4)/255
    tri=np.frombuffer(base64.b64decode(J['idx']),np.uint16)[:J['t']*3].reshape(-1,3);mask=np.zeros(h.shape,np.uint8)
    for q in tri:
        if SHELL(pos[q].mean(0),nor[q].mean(0),wt[q].mean(0)):cv2.fillConvexPoly(mask,np.round(uv[q]).astype(np.int32),255,cv2.LINE_8)
    mask=cv2.dilate(mask,np.ones((5,5),np.uint8))>0
    L=cv2.cvtColor(a,cv2.COLOR_RGB2LAB)[...,0].astype(np.float32);b=cv2.GaussianBlur(L,(0,0),7);c=cv2.GaussianBlur(L,(0,0),30)
    lab=np.where(mask,np.where(b>c-2,1,0),lab)
    return paint(tidy(lab,1.7,3),['001d31','008abe','ffeab8'])
for n,f in(('steve',steve),('turtle',turtle)):
    t=f();Image.fromarray(t).save(out/(n+'-ink.png'));Image.fromarray(cv2.resize(t,(768,768),interpolation=cv2.INTER_AREA)).save(theme/f'images/{n}.webp',quality=72,method=6)
J={'steve':json.load(open(src/'squirrels.json'))['squirrel_a'],'turtle':json.load(open(src/'guests.json'))['turtle_m']}
(theme/'models').mkdir(exist_ok=True)
json.dump({k:{q:v[q] for q in('n','s','pos','nor','uv','w','idx')} for k,v in J.items()},open(theme/'models/life.json','w'),separators=(',',':'))
