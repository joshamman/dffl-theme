"""Turns a whale model into a small file for the swim: blender -b --factory-startup -P make.py -- <model> <color picture or -> <out folder> <name> <triangles> <picture size>
Straightens the body along its own spine, so swim/reef.js can bend it as it swims. Nose at x=-.5, tail at x=.5, y up."""
import bpy,sys,json,base64,numpy as np
from mathutils import Vector
src,pic,out,name,tris,size=sys.argv[sys.argv.index('--')+1:][:6];tris=int(tris);size=int(size)
bpy.ops.wm.read_factory_settings(use_empty=True)
(bpy.ops.import_scene.gltf if src.endswith('.glb') else bpy.ops.import_scene.fbx)(filepath=src)
o=next(x for x in bpy.data.objects if x.type=='MESH' and x.name.startswith('Mesh'))
if pic=='-':
    im=next(n.image for n in o.data.materials[0].node_tree.nodes if n.type=='TEX_IMAGE' and n.outputs[0].is_linked and any(l.to_socket.name=='Base Color' for l in n.outputs[0].links))
else: im=bpy.data.images.load(pic)
bpy.context.view_layer.objects.active=o
for m in list(o.modifiers): o.modifiers.remove(m)
if len(o.data.polygons)>tris:
    d=o.modifiers.new('d','DECIMATE');d.ratio=tris/len(o.data.polygons);bpy.ops.object.modifier_apply(modifier='d')
me=o.data;me.calc_loop_triangles()
M=np.array(o.matrix_world);V=np.empty(len(me.vertices)*3);me.vertices.foreach_get('co',V);V=V.reshape(-1,3)@M[:3,:3].T+M[:3,3]
F=np.array([t.vertices[:] for t in me.loop_triangles]);L=np.array([t.loops[:] for t in me.loop_triangles])
uv=np.empty(len(me.loops)*2);me.uv_layers.active.data.foreach_get('uv',uv);uv=uv.reshape(-1,2)
area=np.linalg.norm(np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]),axis=1);w=np.zeros(len(V))
for k in range(3): np.add.at(w,F[:,k],area)
# Spine: slices from nose to tail, middle of each ring without the fins
K=26;C=np.stack([np.zeros(K),np.linspace(V[:,1].min(),V[:,1].max(),K),np.zeros(K)],1)
C[:,0]=np.interp(C[:,1],*(lambda e:(e,[np.median(V[abs(V[:,1]-y)<.15*np.ptp(V[:,1]),0]) for y in e]))(np.linspace(V[:,1].min(),V[:,1].max(),9)));C[:,2]=np.interp(C[:,1],*(lambda e:(e,[np.median(V[abs(V[:,1]-y)<.15*np.ptp(V[:,1]),2]) for y in e]))(np.linspace(V[:,1].min(),V[:,1].max(),9)))
def along(P,C):
    a,b=C[:-1],C[1:];d=b-a;ln=np.linalg.norm(d,axis=1);cum=np.r_[0,np.cumsum(ln)];best=np.full(len(P),1e9);s=np.zeros(len(P));q=np.zeros_like(P)
    for i in range(len(a)):
        t=(P-a[i])@d[i]/ln[i]**2;lo=-9 if i==0 else 0;hi=9 if i==len(a)-1 else 1;t=np.clip(t,lo,hi);c=a[i]+t[:,None]*d[i];r=((P-c)**2).sum(1);m=r<best;best[m]=r[m];s[m]=cum[i]+t[m]*ln[i];q[m]=c[m]
    return s,q,np.sqrt(best),cum[-1]
def smooth(C,n):
    for _ in range(n): C[1:-1]=C[1:-1]*.5+(C[:-2]+C[2:])*.25
    return C
for it in range(14):
    s,q,r,T=along(V,C);N=C.copy();e=np.linspace(s.min(),s.max(),K)
    for i in range(K):
        m=abs(s-e[i])<T/K*.9
        if m.sum()<6: continue
        R=np.median(r[m]);k=m&(r<R*1.45);p=V[k];N[i]=np.average(p,axis=0,weights=w[k])
    e=np.linspace(0,1,K);k=(e>.10)&(e<.90)   # one gentle curve, so the skin does not ripple
    C=np.stack([np.polyval(np.polyfit(e[k],N[k][:,i],3),e) for i in range(3)],1)
    for i in np.where(e>=.93)[0]: C[i]=2*C[i-1]-C[i-2]
    for i in np.where(e<=.07)[0][::-1]: C[i]=2*C[i+1]-C[i+2]
s,q,r,T=along(V,C)
# Frames carried along the spine without twisting
P=np.linspace(0,1,200)*(len(C)-1);D=np.stack([np.interp(P,np.arange(K),C[:,i]) for i in range(3)],1);D=smooth(D,12)
s,q,r,T=along(V,D);g=np.gradient(D,axis=0);g/=np.linalg.norm(g,axis=1)[:,None];cum=np.r_[0,np.cumsum(np.linalg.norm(np.diff(D,axis=0),axis=1))]
up=np.array([0,0,1.]);U=[]
mid=len(D)//4;U=[None]*len(D);u=up-g[mid]*(g[mid]@up);U[mid]=u/np.linalg.norm(u)
for i in list(range(mid+1,len(D)))+list(range(mid-1,-1,-1)):
    j=i-1 if i>mid else i+1;u=U[j]-g[i]*(g[i]@U[j]);U[i]=u/np.linalg.norm(u)
U=np.array(U);S=np.cross(g,U);at=lambda A:np.stack([np.interp(np.clip(s,0,T),cum,A[:,i]) for i in range(3)],1)
f=V-q;y=(f*at(U)).sum(1);z=(f*at(S)).sum(1);x=s
# Untwist, so the tail stands the way the animal's does
n=(x-x.min())/np.ptp(x);tail=n>.9;c=np.cov(np.stack([y[tail],z[tail]]),aweights=w[tail]);val,vec=np.linalg.eigh(c);a=np.arctan2(vec[1,1],vec[0,1])   # widest direction: angle from up
want=0 if name=='shark' else np.pi/2;tw=(a-want+np.pi/2)%np.pi-np.pi/2;print('TWIST',np.degrees(tw),'LEN',np.ptp(x))
h=-tw*np.clip((n-.3)/.6,0,1)**1.0;y,z=y*np.cos(h)-z*np.sin(h),y*np.sin(h)+z*np.cos(h)
k=1/np.ptp(x);X=np.stack([n-.5,y*k,z*k],1)
# Smooth normals, one point per picture corner
nf=np.cross(X[F[:,1]]-X[F[:,0]],X[F[:,2]]-X[F[:,0]]);N=np.zeros_like(X)
for j in range(3): np.add.at(N,F[:,j],nf)
N/=np.linalg.norm(N,axis=1)[:,None]+1e-9
if (N*X*[0,1,1]).sum()<0: N=-N
keys={};idx=[];VI=[];UV=[]
for t,l in zip(F.ravel(),L.ravel()):
    key=(t,round(uv[l,0],4),round(uv[l,1],4))
    if key not in keys: keys[key]=len(VI);VI.append(t);UV.append(uv[l])
    idx.append(keys[key])
UV=np.clip(np.array(UV),0,1);b=lambda a:base64.b64encode(a.tobytes()).decode()
json.dump({'n':len(idx),'at':b((X[VI]*32767).round().astype('<i2')),'nm':b((N[VI]*127).round().astype('i1')),'uv':b((UV*65535).round().astype('<u2')),'x':b(np.array(idx,'<u2'))},open(f'{out}/models/{name}.json','w'),separators=(',',':'))
print('POINTS',len(VI),'TRIS',len(idx)//3,'HIGH',np.ptp(X[:,1]),'WIDE',np.ptp(X[:,2]));assert len(VI)<65536
im.scale(size,size);sc=bpy.context.scene;sc.render.image_settings.file_format='WEBP';sc.render.image_settings.color_mode='RGB';sc.render.image_settings.quality=80;sc.view_settings.view_transform='Standard';im.save_render(f'{out}/images/{name}-3d.webp')
