import sys,math,json,numpy as np; sys.path.insert(0,'.')
import bpy,bmesh
from lib import *
from lib import _mk
from mathutils import geometry
from mathutils.bvhtree import BVHTree
from scipy.interpolate import PchipInterpolator
from shapely.geometry import Polygon,LineString,Point,MultiPolygon,box as sbox
from shapely.ops import unary_union
PI=math.pi; R_=math.radians
reset(); GROUP.clear(); META={}
def part(id,mod,mat,c=(0,0,0),e=(0,0,0),piv=None): META[id]=dict(mod=mod,mat=mat,c=list(c),e=list(e),piv=piv); return id
def poly(p,r=0,holes=()):
    q=Polygon(p,holes).buffer(0)
    if r: q=q.buffer(-r,join_style=1,quad_segs=4).buffer(2*r,join_style=1,quad_segs=4).buffer(-r,join_style=1,quad_segs=4)
    return q
LN=[None]
def panel(g,P,fn,th=.1,step=.8,out=None,bev=.018,lines=None,nd=None):
    lines=lines if lines is not None else LN[0]   # плоский контур -> гнута панель з товщиною
    if isinstance(P,MultiPolygon): 
        for q in P.geoms: panel(g,q,fn,th,step,out,bev,lines,nd)
        return
    if P.is_empty or P.area<1e-3: return
    P=P.simplify(.004).segmentize(step*.7); V=[];E=[]
    for ring in [P.exterior]+list(P.interiors):
        c=list(ring.coords)[:-1]; b=len(V); V+=c; E+=[(b+i,b+(i+1)%len(c)) for i in range(len(c))]
    x0,y0,x1,y1=P.bounds; I=P.buffer(-step*.38)
    if lines:       # лінії форми: сітка йде вздовж них, без хвиль на вигинах
        In=P.buffer(-.012); U=unary_union(lines).intersection(In); LL=[q for q in (U.geoms if hasattr(U,'geoms') else [U]) if q.geom_type in('LineString','LinearRing') and q.length>.05]
        for q in LL:
            c=[tuple(p) for p in q.segmentize(step).coords]; cl=len(c)>3 and c[0]==c[-1]; c=c[:-1] if cl else c; b=len(V); V+=c; E+=[(b+i,b+i+1) for i in range(len(c)-1)]+([(b+len(c)-1,b)] if cl else [])
        I=I.difference(unary_union(LL).buffer(step*.42)) if LL else I
    for i,x in enumerate(np.arange(x0+step/2,x1,step)):
        for y in np.arange(y0+step*(.25+.5*(i%2)),y1,step):
            if I.contains(Point(x,y)): V.append((x,y))
    v,_,f,*_=geometry.delaunay_2d_cdt([Vector(p) for p in V],E,[],0,1e-6)
    pp=P.buffer(1e-4); f=[t for t in f if pp.contains(Point(*(sum((v[i] for i in t),Vector((0,0)))/len(t))))]
    vv=[Vector(fn(p.x,p.y)) for p in v]; bm=bmesh.new(); lay=bm.verts.layers.float_vector.new('an'); bv=[bm.verts.new(q) for q in vv]
    for t in f:
        try: bm.faces.new([bv[i] for i in t])
        except ValueError: pass
    bmesh.ops.delete(bm,geom=[q for q in bm.verts if not q.link_faces],context='VERTS'); bm.normal_update()
    n=sum((q.normal*q.calc_area() for q in bm.faces),Vector())
    if out is not None and n.dot(Vector(out))<0: bmesh.ops.reverse_faces(bm,faces=bm.faces)
    bm.normal_update(); N={q:q.normal.copy() for q in bm.verts}; h=.02
    for q,p in zip(bv,v):       # точна нормаль поверхні: панель гладка незалежно від сітки
        if not q.is_valid: continue
        a=(Vector(fn(p.x+h,p.y))-Vector(fn(p.x-h,p.y))).cross(Vector(fn(p.x,p.y+h))-Vector(fn(p.x,p.y-h)))
        if a.length>1e-9: a.normalize(); q[lay]=a if a.dot(N[q])>0 else -a
    AN={q:q[lay].copy() for q in bm.verts}; F=list(bm.faces); B=[e for e in bm.edges if len(e.link_faces)==1]; ND=Vector(nd).normalized() if nd is not None else None; low={q:bm.verts.new(q.co-(ND or N[q])*th) for q in list(bm.verts)}
    for q,r in low.items(): r[lay]=-AN[q]
    for q in F: bm.faces.new([low[a] for a in reversed(q.verts)])
    for e in B:
        l=[k for k in e.link_loops][0]; a=l.vert; b=l.link_loop_next.vert
        try: bm.faces.new([b,a,low[a],low[b]])
        except ValueError: pass
    bm.normal_update()
    if bev:
        ed=[e for e in bm.edges if len(e.link_faces)==2 and e.calc_face_angle(0)>1.0]
        if ed: bmesh.ops.bevel(bm,geom=ed,offset=min(bev,th*.4),segments=2,profile=.6,affect='EDGES',clamp_overlap=True)
    for q in bm.faces: q.smooth=True
    me=bpy.data.meshes.new('p'); bm.to_mesh(me); bm.free(); q=me.attributes.new('alb','FLOAT','FACE'); q.data.foreach_set('value',[1.]*len(me.polygons)); o=bpy.data.objects.new('p',me); bpy.context.scene.collection.objects.link(o); GROUP.setdefault(g,[]).append(o); return o
def sweep(g,prof,path,up=(0,0,1),cap=True,b=0,closedprof=True):   # перетин (вбік, вгору) вздовж шляху
    path=[Vector(p) for p in path]; up=Vector(up); v=[];f=[];m=len(prof);n=len(path)
    for i,p in enumerate(path):
        a=path[max(0,i-1)];c=path[min(n-1,i+1)]; t=(c-a).normalized(); s=t.cross(up).normalized(); w=s.cross(t).normalized()
        k=1.
        if 0<i<n-1: d1=(p-a).normalized();d2=(c-p).normalized(); k=1/max(.5,math.cos(d1.angle(d2,0)/2))
        for x,y in prof: v.append(p+s*x*k+w*y)
    for i in range(n-1):
        for j in range(m): f.append((i*m+j,i*m+(j+1)%m,(i+1)*m+(j+1)%m,(i+1)*m+j))
    if cap: f+=[tuple(range(m))[::-1],tuple((n-1)*m+j for j in range(m))]
    return _mk('sw',v,f,g,b,2,ang=25)
def rrect(w,h,r=.1,s=3):
    o=[]
    for cx,cy,a0 in ((w/2-r,h/2-r,0),(-w/2+r,h/2-r,90),(-w/2+r,-h/2+r,180),(w/2-r,-h/2+r,270)):
        for k in range(s+1): a=R_(a0+90*k/s); o.append((cx+r*math.cos(a),cy+r*math.sin(a)))
    return o
def rnd(pts,r=.02,s=2):
    o=[pts[0]]
    for i in range(1,len(pts)-1):
        p=np.array(pts[i],float);a=np.array(pts[i-1])-p;c=np.array(pts[i+1])-p; la,lc=np.linalg.norm(a),np.linalg.norm(c)
        if la<1e-6 or lc<1e-6: continue
        q=min(r,la*.45,lc*.45); p0,p1=p+a/la*q,p+c/lc*q
        for k in range(s+1): t=k/s; o.append(tuple(p0*(1-t)**2+p*2*t*(1-t)+p1*t*t))
    o.append(pts[-1]); return o
def turn(g,c,d,prof,n=40,r=.02,closed=False): return lathe(g,c,d,rnd(prof,r),n,0,closed)     # точена деталь: (r, вздовж осі)
def disc(g,c,d,r,h,n=40,b=.02,ri=0): return turn(g,c,d,[(ri or .001,0),(r,0),(r,h),(ri or .001,h)]+([(ri,0)] if ri else []),n,b)
def rod(g,a,b,r,n=14): return tube(g,[a,b],r,n)
def hexb(g,c,d,r=.09,h=.07): # болт з фланцем
    c=Vector(c); d=Vector(d).normalized(); lathe(g,c,d,[(r*1.35,0),(r*1.35,h*.25)],14,.006); lathe(g,c+d*h*.25,d,[(r,0),(r,h)],6,.01)
def spring(g,a,b,r,w,turns,n=8,s=14):
    a=Vector(a);b=Vector(b); u,v,d=basis(b-a); L=(b-a).length; N=int(turns*s); return tube(g,[a+d*L*i/N+(u*math.cos(2*PI*i/s)+v*math.sin(2*PI*i/s))*r for i in range(N+1)],w,n)
def gear(g,c,d,ro,ri,h,z,dep=.05,b=.008):
    u,w,d=basis(d); c=Vector(c); o=[];N=z*4
    for i in range(N): r=ro-(dep if i%4 in(2,3) else 0); a=2*PI*(i+(.25 if i%4 in(1,2) else 0))/N; o.append((u*math.cos(a)+w*math.sin(a))*r)
    lo=[c+p for p in o]; hi=[c+d*h+p for p in o]; il=[c+(u*math.cos(2*PI*i/N)+w*math.sin(2*PI*i/N))*ri for i in range(N)]; ih=[p+d*h for p in il]; v=lo+hi+il+ih; f=[]
    for i in range(N): j=(i+1)%N; f+=[(i,j,N+j,N+i),(2*N+i,3*N+i,3*N+j,2*N+j),(N+i,N+j,3*N+j,3*N+i),(i,2*N+i,2*N+j,j)]
    return _mk('gear',v,f,g,b,1)
def text(g,s,size,fn,depth=.03,sp=1.,bold=True):
    cu=bpy.data.curves.new('t','FONT'); cu.body=s; cu.size=size; cu.align_x='CENTER'; cu.align_y='CENTER'; cu.space_character=sp; cu.resolution_u=6; cu.offset=.03*size if bold else 0; o=bpy.data.objects.new('t',cu); bpy.context.scene.collection.objects.link(o); bpy.context.view_layer.update(); me=bpy.data.meshes.new_from_object(o); bpy.data.objects.remove(o)
    v=[(p.co.x,p.co.y) for p in me.vertices]; F=[tuple(p.vertices) for p in me.polygons]; n=len(v); bm=bmesh.new(); bm.from_mesh(me); B=[tuple(q.index for q in e.verts) for e in bm.edges if len(e.link_faces)==1]; bm.free()
    return _mk('txt',[fn(x,y,depth) for x,y in v]+[fn(x,y,-.02) for x,y in v],F+[tuple(i+n for i in reversed(f)) for f in F]+[(a,b,b+n,a+n) for a,b in B],g)
SS=((-1,'L'),(1,'R'))
