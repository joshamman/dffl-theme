"""Turns the drawn stills into the post's pictures: python3 story/layers.py <stills folder>. Prints the CSS spots of the parts of the rig that come together one by one."""
import sys
from pathlib import Path
from PIL import Image,ImageChops,ImageFilter
import numpy as np
src=Path(sys.argv[1]);out=Path(__file__).resolve().parents[2]/'dffl/assets/images/story/gopro'
# A tall picture with the rig in it loses the empty top and bottom: it goes from 13% to 83% of the drawing.
def load(n,k):
    i=Image.open(src/f'{n}-{k}.png').convert('RGB');return i.crop((0,164,1000,1046)) if k=='tall' and n not in('dark','lit','two') else i
save=lambda i,n,q=74:i.save(out/(n+'.webp'),quality=q,method=6)
for k in('wide','tall'):
    t='' if k=='wide' else '-t'
    for n in('dark','lit','two','hold','turn','low','full','b0','b5'):save(load(n,k),{'b0':'teal','b5':'whole'}.get(n,n)+t,60 if n=='b0' else 74)
    for i,name in enumerate(('tray','grips','cam','lamps'),1):
        a,b=(load(f'b{j}',k) for j in(i-1,i));W,H=b.size
        d=ImageChops.difference(a,b).convert('L').point(lambda v:255 if v>7 else 0).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.MinFilter(3));x0,y0,x1,y1=d.getbbox()
        c=b.copy();c.putalpha(d.filter(ImageFilter.GaussianBlur(.6)));c=c.crop((x0,y0,x1,y1));save(c,'p-'+name+t,82)
        print(k,name,f'left:{x0/W*100:.2f}%;top:{y0/H*100:.2f}%;width:{(x1-x0)/W*100:.2f}%',c.size)
# The two big lights, switched on: the glow is in the picture.
for n,cx,cy,r in(('hydra-l',.655,.785,.40),('hydra',.185,.645,.30)):
    i=Image.open(Path(__file__).parent/'art'/(n+'.webp')).convert('RGBA');w,h=i.size;a=np.asarray(i).astype(float)/255;y,x=np.mgrid[0:h,0:w];R=r*w
    d=np.hypot(x-cx*w,y-cy*h)/R;g=np.clip(1-d,0,1)**1.6;core=np.clip(1-d*2.4,0,1)**.8;g=np.clip(g*.75+core,0,1)[...,None]
    edge=np.minimum(np.minimum(x,w-1-x),np.minimum(y,h-1-y))/(w*.10);g=g*np.clip(edge,0,1)[...,None]
    col=np.array([1,.985,.9]);al=a[...,3:];oa=g+al*(1-g);rgb=(col*g+a[...,:3]*al*(1-g))/np.maximum(oa,1e-4)
    save(Image.fromarray((np.concatenate([rgb,oa],2)*255).round().astype('uint8')),n,80)
i=Image.open(out/'remotef.webp').convert('RGBA');b=i.getchannel('A').point(lambda v:255 if v>8 else 0).getbbox();print('remote',b,i.size)
if b!=(0,0,*i.size):save(i.crop(b),'remotef',84)
