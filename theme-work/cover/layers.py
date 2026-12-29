"""Cuts cover.webp into moving layers: shark.webp and front.webp (surface and reef).
The sunbeams behind them are drawn live by assets/js/ocean.js with the same RAYS.
Usage: python layers.py <output folder for checks>   (needs numpy, pillow, opencv-python-headless)"""
import sys,re,json
from pathlib import Path
import numpy as np,cv2
from PIL import Image
here=Path(__file__).resolve();theme=here.parents[2]/'dffl';out=Path(sys.argv[1])
im=np.array(Image.open(theme/'assets/images/cover.webp').convert('RGB')).astype(np.float32);H,W=im.shape[:2]
G,T,N,C,B,O=[np.array(c,np.float32) for c in((127,228,163),(1,120,155),(1,35,60),(255,238,197),(0,138,190),(255,117,0))]
G=np.median(im[430:470,1720:1840].reshape(-1,3),0);T=np.median(im[600:640,1110:1180].reshape(-1,3),0);N=np.median(im[300:400,200:400].reshape(-1,3),0)
print('inks',[('#%02x%02x%02x'%tuple(int(round(v)) for v in c)) for c in(G,T,N)])
RAYS=[[[1481,110],[822,455]],[[1582,110],[1046,470]],[[1655,110],[927,768]],[[1707,110],[1075,768]],
 [[1746,110],[1379,768]],[[1790,110],[1482,768]],[[1829,110],[1829,768]],[[1868,110],[1990,768]],
 [[1909,110],[2160,768]],[[1950,110],[2320,768]],[[1991,110],[2550,768]],[[2060,110],[2800,768]]]
RAYS=[[a,[round(b[0]+(b[0]-a[0])*.05),round(b[1]+(b[1]-a[1])*.05)]] for a,b in RAYS]
DARK=[[0,-20],[1400,-20],[1324,110],[957,228],[1201,520],[891,801],[0,801]]
def poly(img,pts,c,k=4):cv2.fillPoly(img,[np.round(np.array(pts,float)*k*16).astype(np.int32)],[float(v) for v in c],cv2.LINE_AA,4)
def bg():
    k=2;a=np.zeros((H*k,W*k,3),np.float32);a[:]=G
    for i in range(0,len(RAYS),2):poly(a,RAYS[i]+RAYS[i+1][::-1],T,k)
    poly(a,DARK,N,k);return cv2.resize(a,(W,H),interpolation=cv2.INTER_AREA)
P=bg()
pts=np.array([[int(v) for v in p.split(',')] for p in re.search(r"SHARK = '([^']+)'",(here.parent/'outline.txt').read_text())[1].split()])
base=np.zeros((H,W),np.uint8);cv2.fillPoly(base,[pts],255)
K=lambda r:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1))
wide=cv2.dilate(base,K(9));inks=np.stack([G,T,N,C,B,O]);cls=((im[:,:,None]-inks)**2).sum(-1).argmin(-1)
# Sea seen around him: green or teal connected to the outside, and navy outside the traced line.
yy,xx=np.mgrid[:H,:W]
# Right of the gills only the near fin is blue, so other blue there is sea.
fin=np.zeros((H,W),np.uint8);cv2.line(fin,(1400,430),(1800,595),255,150);fin=(fin>0)&(yy>400)&(yy-430<(xx-1400)*.62+70)&(xx<1815)
sea=(np.isin(cls,(0,1))|(cls==4)&(xx>1560)&~fin).astype(np.uint8);n,lab=cv2.connectedComponents(sea,connectivity=4)
out_ids=set(np.unique(lab[(wide==0)&(sea>0)]))-{0};open_sea=np.isin(lab,list(out_ids))
dark=(xx<1000)|(xx<1090)&(yy<206)|(xx<1205)&(yy>470)
solid=(wide>0)&~open_sea&~((cls==2)&(base==0)&dark);solid=solid.astype(np.uint8)*255
n,lab,st,_=cv2.connectedComponentsWithStats(solid);solid=(lab==1+st[1:,4].argmax()).astype(np.uint8)*255
if n>2:pass
inner=cv2.erode(base,K(9));inner[open_sea&(xx>1560)]=0;solid=cv2.medianBlur(cv2.bitwise_or(solid,inner),7)
near=((im[:,:,None]-inks)**2).sum(-1).min(-1)
def fill(ok):
    """Each pixel's nearest trusted color."""
    _,i=cv2.distanceTransformWithLabels(255-ok.astype(np.uint8)*255,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL)
    ys,xs=np.nonzero(ok);look=np.zeros((i.max()+1,3),np.float32);look[i[ys,xs]]=im[ys,xs];return look[i]
def cut(mask):
    """Soft edges: how much ink against the sea next to it."""
    pure=near<700;F=fill(pure&(mask>0));Bk=fill(pure&(mask==0));d=F-Bk;q=(d*d).sum(-1)
    a=((im-Bk)*d).sum(-1)/np.maximum(q,1);a=np.where(q<900,(mask>0).astype(np.float32),np.clip(a,0,1))
    band=(cv2.dilate(mask,K(3))>0)&(cv2.erode(mask,K(3))==0)
    a=np.where(band,np.where(pure,(mask>0),a),mask>0).astype(np.float32)
    return np.dstack([np.where((band&~pure)[...,None],F,np.where((mask>0)[...,None],im,F)),a*255])
shark=cut(solid)
def save(a,box,name,q=88):
    x0,y0,x1,y1=box;Image.fromarray(np.clip(np.round(a[y0:y1,x0:x1]),0,255).astype(np.uint8)).save(name,quality=q,alpha_quality=95,method=6)
# Still picture of his eye is painted out, because the script draws a living one.
e=np.zeros((H,W),np.uint8);cv2.circle(e,(1200,311),19,255,-1);shark[...,:3][e>0]=np.median(im[335:345,1190:1210].reshape(-1,3),0)
save(shark,(820,140,2030,640),theme/'assets/images/shark.webp')
# Reef: navy and orange low on the right, but not the two fish.
rf=np.isin(cls,(2,5)).astype(np.uint8)*255;rf[:432]=0;rf[:,:1100]=0;rf[cv2.dilate(solid,K(3))>0]=0
n,lab,st,_=cv2.connectedComponentsWithStats(rf);keep=np.zeros_like(rf);fish=[]
left=lab[700,1000] if rf[700,1000] else -1
for i in range(1,n):
    x,y,w,h,ar=st[i]
    if ar<60:continue
    if x+w<1500 and y<680 and h<120 and w>60 and w<200:
        c,_=cv2.findContours((lab==i).astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);c=max(c,key=len)[:,0];fish.append([c[::4].tolist(),[int(x),int(y),int(w),int(h)]]);continue
    if y+h>700 or x>1500:keep[lab==i]=255
keep[(xx<1137)|(xx-1100<(700-yy)*1.2)&(xx<1190)]=0
front=cut(keep);strip=112
front[:strip,:,:3]=im[:strip];front[:strip,:,3]=0;front[:strip,1040:,3]=255
save(front,(1040,0,W,H),theme/'assets/images/front.webp')
json.dump(fish,open(out/'fish.json','w'));print('fish',[f[1] for f in fish])
def over(b,a):al=a[...,3:]/255;return b*(1-al)+a[...,:3]*al
Image.fromarray(P.clip(0,255).astype(np.uint8)).save(out/'rays.png')
Image.fromarray(over(P,front).clip(0,255).astype(np.uint8)).save(out/'plate.png')
full=over(over(P,shark),front);Image.fromarray(full.clip(0,255).astype(np.uint8)).save(out/'full.png')
shift=np.roll(shark,(-22,-40),(0,1));Image.fromarray(over(over(P,shift),front).clip(0,255).astype(np.uint8)).save(out/'shift.png')
print('difference',np.abs(full-im).mean())
