import bpy, bmesh, math, numpy as np
from mathutils import Vector, Matrix
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
GROUP={}
ALB=[1.0]
class alb:
    def __init__(s,v): s.v=v
    def __enter__(s): s.o=ALB[0]; ALB[0]=s.v
    def __exit__(s,*a): ALB[0]=s.o
def _mk(name,verts,faces,group,bevel=0.0,seg=2,smooth=False,ang=35):
    me=bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in verts],[],[tuple(f) for f in faces]); me.validate(); 
    bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5); bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    if bevel>0:
        ed=[e for e in bm.edges if len(e.link_faces)==2 and e.calc_face_angle(0)>math.radians(ang)]
        if ed: bmesh.ops.bevel(bm,geom=ed,offset=bevel,segments=seg,profile=.6,affect='EDGES',clamp_overlap=True)
    for f in bm.faces: f.smooth=True
    bm.to_mesh(me); bm.free(); q=me.attributes.new('alb','FLOAT','FACE'); q.data.foreach_set('value',[ALB[0]]*len(me.polygons))
    o=bpy.data.objects.new(name,me); bpy.context.scene.collection.objects.link(o); GROUP.setdefault(group,[]).append(o); return o
def box(g,x0,x1,y0,y1,z0,z1,b=.012,seg=2,M=None):
    v=[(x,y,z) for x in (x0,x1) for y in (y0,y1) for z in (z0,z1)]; f=[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]
    if M is not None: v=[M@Vector(p) for p in v]
    return _mk('box',v,f,g,b,seg)
def cbox(g,c,s,rot=(0,0,0),b=.012,seg=2):
    M=Matrix.Translation(c)@Matrix.Rotation(rot[2],4,'Z')@Matrix.Rotation(rot[1],4,'Y')@Matrix.Rotation(rot[0],4,'X'); x,y,z=[q/2 for q in s]; return box(g,-x,x,-y,y,-z,z,b,seg,M)
def loft(g,lo,hi,b=.02,seg=2):     # два багатокутники з однаковою кількістю вершин
    n=len(lo); v=list(lo)+list(hi); f=[tuple(range(n))[::-1],tuple(range(n,2*n))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]; return _mk('loft',v,f,g,b,seg,ang=12)
def prism(g,pts,y0,y1,b=.015,seg=2): return loft(g,[(x,y0,z) for x,z in pts],[(x,y1,z) for x,z in pts],b,seg)
def basis(d):
    d=Vector(d).normalized(); a=Vector((0,0,1)) if abs(d.z)<.9 else Vector((1,0,0)); u=d.cross(a).normalized(); return u,d.cross(u).normalized(),d
def lathe(g,c,d,prof,n=32,b=0,closed=True):   # prof: (r, вздовж осі)
    u,w,d=basis(d); c=Vector(c); v=[];f=[]
    for r,t in prof:
        for k in range(n): a=2*math.pi*k/n; v.append(c+d*t+(u*math.cos(a)+w*math.sin(a))*max(r,1e-4))
    for i in range(len(prof)-1):
        for k in range(n): f.append((i*n+k,i*n+(k+1)%n,(i+1)*n+(k+1)%n,(i+1)*n+k))
    if closed: f.append(tuple(range(n))[::-1]); f.append(tuple((len(prof)-1)*n+k for k in range(n)))
    return _mk('lathe',v,f,g,b,2)
def cyl(g,a,b_,r,r2=None,n=24,b=.006):
    a=Vector(a); b_=Vector(b_); L=(b_-a).length; return lathe(g,a,b_-a,[(r,0),(r if r2 is None else r2,L)],n,b)
def tube(g,pts,r,n=10,cyc=False):
    pts=[Vector(p) for p in pts]; N=len(pts); v=[];f=[]
    t0=(pts[1]-pts[0]).normalized(); u,w,_=basis(t0)
    for i,p in enumerate(pts):
        a=pts[(i-1)%N] if (cyc or i>0) else p; c=pts[(i+1)%N] if (cyc or i<N-1) else p; t=(c-a).normalized(); u=(u-t*u.dot(t)).normalized(); w=t.cross(u)
        for k in range(n): q=2*math.pi*k/n; v.append(p+(u*math.cos(q)+w*math.sin(q))*r)
    for i in range(N if cyc else N-1):
        for k in range(n): f.append((i*n+k,i*n+(k+1)%n,((i+1)%N)*n+(k+1)%n,((i+1)%N)*n+k))
    if not cyc: f.append(tuple(range(n))[::-1]); f.append(tuple((N-1)*n+k for k in range(n)))
    return _mk('tube',v,f,g)
def rpath(pts,r=.05,s=5):      # заокруглена ламана
    pts=[Vector(p) for p in pts]; o=[pts[0]]
    for i in range(1,len(pts)-1):
        a=(pts[i-1]-pts[i]); c=(pts[i+1]-pts[i]); q=min(r,a.length*.45,c.length*.45); p0=pts[i]+a.normalized()*q; p1=pts[i]+c.normalized()*q
        for k in range(s+1): t=k/s; o.append(p0*(1-t)**2+pts[i]*2*t*(1-t)+p1*t*t)
    o.append(pts[-1]); return o
def bolts(g,ps,d,r=.014,h=.012,n=6):
    for p in ps: cyl(g,p,Vector(p)+Vector(d).normalized()*h,r,r*.9,n,0)
def sphere(g,c,r,sx=1,sy=1,sz=1):
    bm=bmesh.new(); bmesh.ops.create_uvsphere(bm,u_segments=20,v_segments=12,radius=r); v=[(c[0]+q.co.x*sx,c[1]+q.co.y*sy,c[2]+q.co.z*sz) for q in bm.verts]; f=[[x.index for x in q.verts] for q in bm.faces]; bm.free(); return _mk('sph',v,f,g)
def finish(name,parents,pivots):
    out=join(parents,pivots); print(name,sum(sum(len(p.vertices)-2 for p in o.data.polygons) for o in out.values()),list(out)); bpy.ops.wm.save_as_mainfile(filepath=f'./coast/{name}.blend'); return out
def join(parents={},pivots={}):
    out={}
    for g,obs in GROUP.items():
        bpy.ops.object.select_all(action='DESELECT')
        for o in obs: o.select_set(True)
        bpy.context.view_layer.objects.active=obs[0]
        if len(obs)>1: bpy.ops.object.join()
        o=bpy.context.view_layer.objects.active; o.name=g; o.data.name=g
        o.data.set_sharp_from_angle(angle=math.radians(38)); out[g]=o
    for g,p in pivots.items():
        o=out[g]; p=Vector(p); o.data.transform(Matrix.Translation(-p)); o.location=p
    bpy.context.view_layer.update()
    for c,p in parents.items(): o=out[c]; o.parent=out[p]; o.matrix_parent_inverse=out[p].matrix_world.inverted()
    return out
