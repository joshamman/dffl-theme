"""Makes the logbook flight for the About page from the public dive log: python3 log.py <Dive Website/site folder>
Writes log.json (one row per dive) and log.webp (one small photo per dive, 8 across)."""
import json,sys
from pathlib import Path
from PIL import Image,ImageOps
site=Path(sys.argv[1]);out=Path(__file__).resolve().parents[2]/'dffl/assets/images/about';W,H,C=256,192,8
# Picked by eye. No unflattering faces. A dive without a good photo gets none.
pick=dict(p.split(':') for p in '''1:ds798_11 3:ds796_10 5:ds796_0 6:rt754A725 7:rt02798 8:dp7876 9:rt_pelican 10:rt4BDE365 11:dp7894 12:rtC2DD125 13:dp8065 14:az_flag 18:fb_gear 20:fb_bus 23:dr011_0 24:dr063_14 25:dr142_41 26:dr185_27 27:dr249_62 28:dr331_3 29:dr468_70 30:dr481_28 34:dr517_55 35:dr545_50 36:dr553_46 37:dr551_449 38:az_bcds 40:gq_lunch 44:fb_quarry amy2:fb_goahead 46:fb_tanks 47:ao_buoy 48:ds797_28 50:dm579_3 51:dm580_4 52:dm665_39 53:dm683_9 54:dm692_62 55:dm704_19 56:dm713_10 57:dm731_69 amy:namy_021182444pm amy3:namy3_021254740am 58:dm763_4 59:dm784_33 60:ds796_6 63:ds799_17 68:ds_banner 70:tc_buoy amy4:tc_schooner 72:hw_lineup'''.split())
def thin(p,tol=.6):
    if len(p)<3:return p
    (a,b),(c,d)=p[0],p[-1];k,m=0,0
    for i,(x,y) in enumerate(p[1:-1],1):
        e=abs(y-(b+(d-b)*(x-a)/((c-a) or 1)))
        if e>m:k,m=i,e
    return thin(p[:k+1],tol)[:-1]+thin(p[k:],tol) if m>tol else [p[0],p[-1]]
def guess(p):
    for a,b in (('Near ','near '),('South shore','the south shore'),('Southwest shore','the southwest shore'),('North side','the north side')):
        if p.startswith(a):return b+p[len(a):]
    return p
rows=[];shots=[]
for d in json.loads((site/'dives.json').read_text()):
    if d['kind']=='snorkel':continue
    p=d['prof']
    while len(p)>2 and p[-1][1]<=1 and p[-2][1]<=1:p=p[:-1]
    n=-1;k=pick.get(d['id'])
    if k:
        f=next(site/s/(k+'.jpg') for s in 'pv' if (site/s/(k+'.jpg')).exists());n=len(shots)
        shots.append(ImageOps.fit(ImageOps.exif_transpose(Image.open(f)).convert('RGB'),(W,H),Image.LANCZOS,centering=(1,1) if k.startswith('dp') else (.5,.45)))
    rows.append([d['id'],d['t'],d['s'] if d['sure'] else 'Probably '+guess(d['s']),d['when'][:10],d['ft'],d['min'],d['f'],d['reg'],1 if d['real'] else 0,n,[v for q in thin(p) for v in (round(q[0],1),round(q[1]))],d['line']])
im=Image.new('RGB',(C*W,-(-len(shots)//C)*H))
for i,s in enumerate(shots):im.paste(s,(i%C*W,i//C*H))
im.save(out/'log.webp',quality=70,method=6);(out/'log.json').write_text(json.dumps(rows,ensure_ascii=False,separators=(',',':')))
print(len(rows),'dives',len(shots),'photos',(out/'log.webp').stat().st_size//1024,'KB',(out/'log.json').stat().st_size//1024,'KB',max(r[10][-2] for r in rows),'min')
for r in rows:print(r[0],r[1],'|',r[2],'|',r[11])
