import time,sys,re; T0=time.time()
for f in ('base','pil','ext','wire','tune'):
    exec(compile(open(f+'.py').read(),f+'.py','exec')); print(f,round(time.time()-T0),len(GROUP),flush=True)
from embreex import rtcore_scene as rs; from embreex.mesh_construction import TriangleMesh
KEEP_IN={'doors':r'door_(inner|fabric|piping|carpet|armrest|switches|release|label)|speaker','roof':r'sunvisors|sunroof_(latch|loops|label)','quarters':r'inner_quarter','rear':r'cargo_'}
FULL={'hood','fenders','windshield','hardtop','front','bumper_front','badges'}
raw=open('a.raw','rb').read(); OLD=json.load(open('a.raw.json')); keep=[]; drop=[]
for p in OLD:
    m,n=p['m'],p['n']
    d=m in FULL or (m in KEEP_IN and not re.match(KEEP_IN[m],n)) or re.match(r'(rim|wheel_nuts)_|free_hub|steering_(wheel|pad|insert|badge|badge_blue|column)$|hose_(upper|lower)$|thermostat',n)
    (drop if d else keep).append(p)
print('лишаю',len(keep),'замінюю',len(drop),'нових',len(GROUP)); nk={p['n'] for p in keep}; assert not nk&set(GROUP),nk&set(GROUP)
EDIT=json.load(open('edit.json')) if __import__('os').path.exists('edit.json') else {}   # зсуви збережених деталей
DT=np.dtype([('p','<i2',3),('w','<i2'),('n','i1',3),('t','i1'),('c','u1',4)]); 
def dec(p):
    V=np.frombuffer(raw,DT,p['u'],p['V'][0]); X=np.frombuffer(raw,'<u4',p['i'],p['X'][0]).reshape(-1,3); return V,X
v0,_=dec(keep[0]); print('шкала',keep[0]['s'],np.abs(v0['p']).max(),keep[0]['z'],keep[0]['p'])
Z=lambda q:np.stack([q[:,0],-q[:,2],q[:,1]],1)   # назад у координати побудови
def wpos(p,V):
    s=np.array(p['s'],float); return V['p']*s+np.array(p['p'],float)
out={}
for g,obs in GROUP.items():
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in obs]; bpy.context.view_layer.objects.active=obs[0]
    if len(obs)>1: bpy.ops.object.join()
    o=bpy.context.view_layer.objects.active; o.name=g; o.data.name=g; out[g]=o
def sph(k):
    z=(np.arange(k)+.5)/k; r=np.sqrt(1-z*z); p=np.arange(k)*2.39996; return np.c_[r*np.cos(p),r*np.sin(p),np.sqrt(z)]
DD=sph(int(__import__('os').environ.get('RAYS','32'))); ALLT=[]
NOAO={'lampclear','glass','lampglass','case','poly'}
KG={}
for p in keep:
    e=EDIT.get(p['n']) or next((EDIT[k] for k in EDIT if k[0]=='^' and re.match(k,p['n'])),None)
    V,X=dec(p); 
    if e:
        if 'd' in e: p['p']=[a+b for a,b in zip(p['p'],e['d'])]
        if 'k' in e: p['k']=e['k']
        if 'shy' in e: V=V.copy(); q=V['p'].astype(float); q[:,1]+=e['shy']*np.sign(p['p'][2])*q[:,2]; V['p']=np.round(q).clip(-32767,32767)
        if 'sc' in e: p['sc']=e['sc']; p['z']=[round(a*q) for a,q in zip(p['z'],e['sc'])]
    if 'sc' in p:
        V=V.copy(); V['p']=np.round(V['p']*np.array(p.pop('sc')))
    co=Z(wpos(p,V)); KG[p['n']]=(co,V,X)
    if p['k'] in NOAO or p['m'] in('hardtop','badges'): continue
    ALLT.append(co[X])
MD={}
for g,o in out.items():
    me=o.data; bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.triangulate(bm,faces=[f for f in bm.faces if len(f.verts)>3]); bm.to_mesh(me); bm.free()
    if g.startswith('tune_') or META[g]['mat'] in NOAO or META[g]['mod'] in('hardtop','badges'): continue
    n=len(me.vertices); co=np.empty(n*3,np.float32); me.vertices.foreach_get('co',co); F=np.empty(len(me.polygons)*3,np.int32); me.polygons.foreach_get('vertices',F); ALLT.append(co.reshape(-1,3)[F.reshape(-1,3)])
WS=rs.EmbreeScene(); TriangleMesh(WS,np.concatenate(ALLT).astype(np.float32)); print('сцена',sum(len(a) for a in ALLT),round(time.time()-T0),flush=True)
def blurf(F,n):
    ed=np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]); dg=np.bincount(ed.ravel(),minlength=n)+1e-9
    def blur(a,k):
        for _ in range(k): a=.4*a+.6*(np.bincount(ed[:,0],a[ed[:,1]],n)+np.bincount(ed[:,1],a[ed[:,0]],n))/dg
        return a
    return blur
def tangent(no):
    u=np.where(np.abs(no[:,2:3])<.9,[[0,0,1.]],[[1.,0,0]]); u=u-no*(u*no).sum(1,keepdims=True); u/=np.linalg.norm(u,axis=1,keepdims=True)+1e-9; return u,np.cross(no,u)
def carAO(co,no,F,mat):
    u,v=tangent(no); s2=np.zeros(len(co)); esc=np.zeros(len(co))
    for d in DD:
        w=(u*d[0]+v*d[1]+no*d[2]).astype(np.float32); t=WS.run((co+no*.03).astype(np.float32),w,query='DISTANCE'); t2=np.where(t<.55,9.,t); s2+=np.minimum(1,t2/9.)**.6; esc+=t>60
    s2=blurf(F,len(co))(s2,3 if mat=='paint' else 1); return s2/len(DD),int(esc.max()==0)
ch=[]; pos=0; REC=[]
def put(b):
    global pos; r=[pos,len(b)]; ch.append(b); pos+=len(b); return r
B8=lambda a:np.clip(np.round(a*255),0,255).astype(np.uint8)
for p in keep:
    co,V,X=KG[p['n']]; no=Z(V['n'].astype(float)); no/=np.linalg.norm(no,axis=1,keepdims=True)+1e-9
    b,h=carAO(co,no,X,p['k']); W_=V.copy(); W_['c'][:,2]=B8(b); q={k:x for k,x in p.items() if k not in('V','X')}
    q['h']=h
    pass
    q['V']=put(W_.tobytes()); q['X']=put(X.astype('<u4').tobytes()); REC.append(q)
print('збережені готові',round(time.time()-T0),flush=True)
yup=lambda q:[q[0],q[2],-q[1]]; rd=lambda a,k=4:[round(float(x),k) for x in a]
ms=__import__('collections').Counter()
for g,o in out.items():
    me=o.data; mt=META[g]; me.set_sharp_from_angle(angle=math.radians(36))
    w=o.modifiers.new('wn','WEIGHTED_NORMAL'); w.keep_sharp=True; w.weight=60; bpy.context.view_layer.objects.active=o; o.select_set(True); bpy.ops.object.modifier_apply(modifier='wn'); me=o.data
    n=len(me.vertices); nl=len(me.loops); co=np.empty(n*3,np.float32); me.vertices.foreach_get('co',co); co=co.reshape(-1,3); vno=np.empty(n*3,np.float32); me.vertices.foreach_get('normal',vno); vno=vno.reshape(-1,3)
    F=np.empty(len(me.polygons)*3,np.int32); me.polygons.foreach_get('vertices',F); F=F.reshape(-1,3); vi=np.empty(nl,np.int32); me.loops.foreach_get('vertex_index',vi); cn=np.empty(nl*3,np.float32); me.corner_normals.foreach_get('vector',cn); cn=cn.reshape(-1,3).copy()
    if 'an' in me.attributes:
        an=np.empty(n*3,np.float32); me.attributes['an'].data.foreach_get('vector',an); an=an.reshape(-1,3); fn_=np.repeat(np.array([q.normal for q in me.polygons]),3,0); A=an[vi]; ok=((A*fn_).sum(1)>.86)&(np.linalg.norm(A,axis=1)>.5); cn[ok]=A[ok]
    lo,hi=co.min(0),co.max(0); dist=max(.6,min(5.,.5*float(np.linalg.norm(hi-lo)))); sc=rs.EmbreeScene(); TriangleMesh(sc,co[F].astype(np.float32)); u,v=tangent(vno); s=np.zeros(n)
    for d in DD: t=sc.run((co+vno*.012).astype(np.float32),(u*d[0]+v*d[1]+vno*d[2]).astype(np.float32),query='DISTANCE'); s+=np.minimum(1,np.maximum(0,t/dist))**.7
    s=blurf(F,n)(s,2 if mt['mat']=='paint' else 0)/len(DD); s2,h=carAO(co,vno,F,mt['mat'])
    cv=np.zeros(n); bm=bmesh.new(); bm.from_mesh(me)
    for e in bm.edges:
        if len(e.link_faces)==2 and e.is_convex:
            a=e.calc_face_angle(0)
            if a<.05: continue
            c_=a/max(sum(f.calc_area() for f in e.link_faces)/2/max(e.calc_length(),1e-5),1e-3)
            for q in e.verts: cv[q.index]=max(cv[q.index],c_)
    bm.free(); g_=np.clip((cv-7)/22,0,1)
    piv=(lo+hi)/2; k=float(max(np.abs(co-piv).max(),1e-4)); R=np.zeros(nl,DT); L=(co-piv)/k; L=np.stack([L[:,0],L[:,2],-L[:,1]],1)[vi]; R['p']=np.round(L*32767); N=np.stack([cn[:,0],cn[:,2],-cn[:,1]],1); N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9; R['n']=np.round(N*127); R['c'][:,0]=B8(s)[vi]; R['c'][:,1]=B8(g_)[vi]; R['c'][:,2]=B8(s2)[vi]
    U,inv=np.unique(R.view('V16').reshape(-1),return_inverse=True); tr=inv.reshape(-1,3); tr=tr[(tr[:,0]!=tr[:,1])&(tr[:,1]!=tr[:,2])&(tr[:,0]!=tr[:,2])]
    z=hi-lo; q=dict(n=g,m=mt['mod'],k=mt['mat'],c=rd(yup(mt['c']),3),e=rd(yup(mt['e']),3),z=[round(float(z[0])*100),round(float(z[2])*100),round(float(z[1])*100)],p=rd(yup(piv)),s=k/32767,u=len(U),i=int(tr.size))
    q['h']=h
    q['V']=put(U.tobytes()); q['X']=put(tr.astype('<u4').tobytes()); REC.append(q); ms[g]=len(tr)
open('merged.raw','wb').write(b''.join(ch)); json.dump(REC,open('merged.raw.json','w')); print('разом',len(REC),'трик.',sum(r['i'] for r in REC)//3,round(time.time()-T0)); print(ms.most_common(14)); print('матеріали',sorted({META[g]['mat'] for g in out}))
# перевірка: чи не проколюють збережені деталі нову обшивку
def rzz(x,v):
    a=min(abs(v),5.05); return rz(x)-.26*(a/5.05)**2.2 if abs(v)<=5.05 else rS(x,v)[2]
for p in keep:
    co,V,X=KG[p['n']]; r=[]
    if p['m'] in('wheels','front_hub','spare','badges'): continue
    q=co[(co[:,0]>9.6)&(co[:,0]<26)&(co[:,2]>15.5)&(np.abs(co[:,1])<5.05)]
    if len(q): d=max(z-(rzz(x,y)-.1) for x,y,z in q[::3]); r+=[('дах',round(d,2))] if d>0 else []
    q=co[(co[:,0]>-3.4)&(co[:,0]<28.3)&(co[:,2]>4.75)&(co[:,2]<16.2)]; q=q[np.abs(q[:,1])>5.2]
    if len(q): d=max(abs(y)-(W(x,z)-.09) for x,y,z in q[::3]); r+=[('борт',round(d,2))] if d>0 else []
    q=co[(co[:,0]>-4)&(co[:,0]<4.2)&(np.abs(co[:,1])<6.2)&(co[:,2]>8.5)]
    if len(q): d=max(z-(hz(x,y)-.1) for x,y,z in q[::3]); r+=[('капот',round(d,2))] if d>0 else []
    q=co[(co[:,0]>28)&(co[:,2]>6.2)&(co[:,2]<11.7)&(np.abs(co[:,1])<6.3)]
    if len(q) and p['m']!='rear' : d=max(x-(tz(y,z)-.1) for x,y,z in q[::3]); r+=[('корма',round(d,2))] if d>0 else []
    if r: print('ПРОКОЛ',p['n'],r)
for n,(co,V,X) in KG.items():
    q=co[(co[:,0]>4.3)&(co[:,0]<5.7)&(np.abs(co[:,1])<7)&(co[:,2]>10)]
    if len(q):
        d=[(z-cz(x,y)+.08,x,y,z) for x,y,z in q]; m=max(d)
        if m[0]>0: print('ПРОКОЛ під склом',n,[round(float(a),2) for a in m])
