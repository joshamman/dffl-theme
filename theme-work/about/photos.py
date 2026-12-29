"""Makes the About page pictures: web sizes, the divers cut out, and a map for each deep photo.
Map: red = nearness, green = the divers, blue = how much moving light falls there.
Usage: python photos.py <folder with the other pictures> <Roatan originals folder> [check folder]   (numpy, pillow, opencv-python-headless)
masks/ came from cut.swift, which uses the subject cutout built into macOS."""
import sys
from pathlib import Path
import numpy as np,cv2
from PIL import Image,ImageOps
here=Path(__file__).resolve().parent;out=here.parents[1]/'dffl/assets/images/about';more=Path(sys.argv[1]);orig=Path(sys.argv[2]);chk=Path(sys.argv[3]) if len(sys.argv)>3 else None
W,H=1200,800;Y,X=np.mgrid[0:H,0:W].astype(np.float32);x=X/W;y=Y/H
ss=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
blur=lambda a,s:cv2.GaussianBlur(a.astype(np.float32),(0,0),s)
grow=lambda a,r:cv2.dilate(a.astype(np.float32),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1)))
def save(im,n,q=78,**k):im.save(out/(n+'.webp'),quality=q,method=6,**k)
for n in ('8066','7852','7862','7881','7887'):
    im=Image.open(here/f'photos/roatan-{n}.jpg').convert('RGB');save(im.resize((2000,1333),Image.LANCZOS),n,76);save(im.resize((1000,667),Image.LANCZOS),n+'-s',74)
    c=np.array(im.resize((W,H),Image.LANCZOS)).astype(np.float32)/255;r,g,b=c[...,0],c[...,1],c[...,2]
    m=np.array(Image.open(here/f'masks/{n}.png').convert('L').resize((W,H),Image.LANCZOS)).astype(np.float32)/255
    water=blur(((b-r>.22)&(b+g>.55)).astype(np.float32),2)
    if n=='8066':d=.12+.50*ss(.58,1,y)+.22*ss(.35,0,y);who=.80;light=ss(.60,.85,y)
    if n=='7852':
        d=.10+.75*ss(.77,.86,x)+.40*ss(.42,.05,x)+.62*ss(.62,1,y)*ss(.86,.78,x);who=.72;light=ss(.5,.8,y)+.4*ss(.77,.85,x)
    if n=='7862':d=.12+.62*ss(.50,.05,x)*(.55+.45*y)+.60*ss(.66,.9,x)*(.6+.4*y)+.2*ss(.8,1,y);who=.80;light=ss(.5,.2,x)+ss(.68,.85,x)
    if n=='7881':
        reef=blur(grow((water<.5)*(y>.32)*(m<.3),5),4);d=.10+.18*ss(.35,0,y)+reef*(.22+.68*ss(.40,1,y));who=.42;light=reef
    if n=='7887':d=.10+.55*ss(.55,1,y)+.2*ss(.3,0,y);who=.45+.38*ss(.66,.54,x);light=ss(.52,.75,y)
    gm=blur(grow(m,9),6);d=np.clip(d*(1-gm)+who*gm,0,1);d=blur(d,5)
    mp=np.stack([d,m,np.clip(light,0,1)*(1-.65*m)],-1)
    Image.fromarray((mp*255).round().astype(np.uint8)).save(out/(n+'-map.webp'),quality=82,method=6)
    if chk:Image.fromarray((mp*255).astype(np.uint8)).save(chk/f'map{n}.png')
    if n in('7852','7862'):
        big=np.array(im.resize((1600,1067),Image.LANCZOS));a=np.array(Image.open(here/f'masks/{n}.png').convert('L').resize((1600,1067),Image.LANCZOS));save(Image.fromarray(np.dstack([big,a])),n+'-cut',76,alpha_quality=80)
im=Image.open(next(orig.glob('_MG_8066.jpg'))).convert('RGB');w,h=im.size;save(im.crop((int(w*.07),int(h*.42),int(w*.34),int(h*.72))),'fin',78)
def pick(n,box,size,name):
    im=ImageOps.exif_transpose(Image.open(more/n)).convert('RGB');w,h=im.size
    save(im.crop((int(box[0]*w),int(box[1]*h),int(box[2]*w),int(box[3]*h))).resize(size,Image.LANCZOS),name)
pick('snorkeller.jpg',(.27,0,.8325,.97),(900,873),'snorkel');
im=Image.open(next(orig.glob('_MG_7872.jpg'))).convert('RGB');w,h=im.size;save(im.crop((w-int(h*1.031),0,w,h)).resize((900,873),Image.LANCZOS),'diving')
pick('luna.jpg',(.06,0,1,1),(1200,1108),'luna');pick('rt_puppies.jpg',(0,0,1,1),(750,1000),'puppies');pick('rt_amypup.jpg',(0,0,1,1),(1000,750),'amy-puppy');pick('rt_thenerd.jpg',(0,0,1,1),(750,1000),'nerd');pick('rt_puppile.jpg',(0,0,1,1),(1000,750),'sandals')
pick('hw_lineup.jpg',(0,0,1,1),(1500,1125),'pumpkins');pick('hw_costumes.jpg',(0,0,1,1),(720,960),'costumes')
print(sum(f.stat().st_size for f in out.iterdir())//1024,'KB')
