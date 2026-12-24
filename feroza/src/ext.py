# ===== КУЗОВ ЗА КРЕСЛЕННЯМ І ФОТО (1 = 100 мм; x назад, y праворуч, z вгору)
_w=PchipInterpolator([3.5,4.6,6.6,8.0,8.62,9.02,9.6,10.6,11.0,11.3,11.62,12.2,13,14.2,15.5,16.45,17],[7.28,7.42,7.6,7.68,7.68,7.5,7.46,7.42,7.40,7.28,7.13,7.08,6.96,6.64,6.2,5.84,5.6])
def Wz(z): return float(_w(min(17,max(3.5,z))))
def tap(x): return .24*float(np.clip((-x+.5)/4.2,0,1))**2+.05*float(np.clip((x-23)/5.4,0,1))**2
def W(x,z): return Wz(z)-tap(x)
XF,XR=-3.6,28.35
def S3(s,u,z,o=0):       # борт, що загинається на носі й на кормі; o — виступ назовні
    if XF<=u<=XR: return (u,s*(W(u,z)+o),z)
    if u<XF:
        t=min(1.,(XF-u)/1.2); w=W(XF,z)+o; P0=(XF,w);P1=(-4.42-o*.6,w-.04);P2=(-4.62-o*.75,6.7+o*.35)
    else:
        t=min(1.,(u-XR)/1.75); w=W(XR,z)+o; P0=(XR,w);P1=(29.3+o,w-.02);P2=(29.34+o,6.42)
    x=P0[0]*(1-t)**2+2*P1[0]*t*(1-t)+P2[0]*t*t; y=P0[1]*(1-t)**2+2*P1[1]*t*(1-t)+P2[1]*t*t; return (x,s*y,z)
def side(s,o=0): return lambda x,z:S3(s,x,z,o)
sst=lambda t:(lambda q:q*q*(3-2*q))(min(1.,max(0.,t)))
edg=PchipInterpolator([-5,-4.3,-2,2,4.3,6.2],[9.68,9.82,10.3,10.86,11.12,11.3]); topc=PchipInterpolator([-5,-4.25,-3.1,-2.4,2,4.3,6.2],[9.85,10.04,10.42,10.56,11.17,11.45,11.68])
hw=lambda x:float(np.interp(x,[-4.6,4.3,6],[6.44,6.76,6.86]))
def smooth_poly(p,r): return p.buffer(-r,quad_segs=5).buffer(2*r,quad_segs=5).buffer(-r,quad_segs=5)
ROSE=[__import__('shapely').affinity.translate(Polygon(c[0],c[1:]).buffer(0),0,-.1) for c in json.load(open('rose.json'))]; ROSEC=unary_union([Polygon(q.exterior) for q in ROSE]).buffer(.045)
HALF=sbox(-60,3.98,60,60); GAP=.035
FA_o=[(-4.42,8.05),(-3.95,8.62),(2.05,8.66),(2.85,8.3),(3.5,7.45),(4.3,6.),(5.62,3.98)]; FA_i=[(-3.1,6.7),(-2.95,7.35),(-2.45,7.72),(1.6,7.74),(2.35,7.4),(2.95,6.62),(3.72,5.25),(4.55,3.98)]
RA_o=[(16.55,3.98),(17.15,5.85),(18.1,8.0),(18.85,8.62),(24.5,8.66),(25.4,8.2),(26.25,6.6),(26.95,4.6)]; RA_i=[(17.75,3.98),(18.35,5.8),(19.1,7.35),(19.9,7.74),(23.9,7.74),(24.85,7.25),(25.5,5.9),(26.05,4.6)]
FO,FI,RO,RI=[smooth_poly(Polygon(p+[(p[-1][0],-3),(p[0][0],-3)]),r) for p,r in ((FA_o,.38),(FA_i,.42),(RA_o,.38),(RA_i,.42))]
def ribbon(g,A,B,closed=False,th=.05):
    n=len(A); v=[]; A=[Vector(a) for a in A]; B=[Vector(b) for b in B]
    for i in range(n):
        a=A[(i+1)%n if closed else min(n-1,i+1)]-A[(i-1)%n if closed else max(0,i-1)]; nn=a.cross(B[i]-A[i]); nn=nn.normalized()*th if nn.length>1e-9 else Vector((0,0,th)); v+=[A[i],B[i],B[i]+nn,A[i]+nn]
    f=[]
    for i in range(n if closed else n-1):
        j=(i+1)%n; f+=[(i*4+k,j*4+k,j*4+(k+1)%4,i*4+(k+1)%4) for k in range(4)]
    if not closed: f+=[(0,1,2,3),((n-1)*4+3,(n-1)*4+2,(n-1)*4+1,(n-1)*4)]
    return _mk('rb',v,f,g)
def dome(g,c,d,r,h=.6): turn(g,c,d,[(r,0),(r,.03),(r*.86,r*h*.6),(r*.5,r*h*.92),(.001,r*h)],20,.01)
_fp=PchipInterpolator([0,.05,.4,.56,.72,1.3],[.015,.05,.44,.545,.575,.56])
def flare(M,S,s,O,I,e,c,nm,cut):
    g=part(f'{nm}_flare_{S}',M,'paint',c,e); ln=O.exterior; P=O.difference(I).intersection(HALF).difference(cut) if cut is not None else O.difference(I).intersection(HALF)
    f=lambda x,z:S3(s,x,z,float(_fp(min(1.3,ln.distance(Point(x,z)))))); panel(g,P,f,.09,.28,(0,s,0),.02,[O.buffer(-d,quad_segs=6).exterior for d in (.05,.16,.28,.4,.48,.56,.64,.78)])
    q=[p for p in I.exterior.segmentize(.22).coords if p[1]>=(6.72 if cut is not None and p[0]<0 else 4.0)]; k=max(range(len(q)-1),key=lambda i:abs(q[i+1][0]-q[i][0])+abs(q[i+1][1]-q[i][1])) if len(q)>1 else 0
    if math.dist(q[k],q[k+1])>1: q=q[k+1:]+q[1:k+1]
    ribbon(g,[S3(s,x,z,.56) for x,z in q],[S3(s,x,z,.02) for x,z in q],False,.05)
    q=[p for p in O.exterior.segmentize(.25).coords if p[1]>=(6.75 if cut is not None and p[0]<0 else 4.1)]; k=max(range(len(q)-1),key=lambda i:math.dist(q[i],q[i+1])); q=q[k+1:]+q[1:k+1] if math.dist(q[k],q[k+1])>1 else q
    g=part(f'{nm}_piping_{S}',M,'rubber',c,e); tube(g,[S3(s,x,z,.02) for x,z in q],.032,6)
BL=[LineString([(-60,z),(60,z)]) for z in (4.7,5.6,6.6,7.6,8.3,8.62,8.72,8.82,8.92,9.02,9.2,9.7,10.4,10.95,11.1,11.25,11.4,11.6,12.2,13.2,14.2,15.2)]
NL=[LineString([(x,0),(x,20)]) for x in (-4.7,-4.55,-4.4,-4.25,-4.1,-3.95,-3.8,-3.65)]; TL=[LineString([(x,0),(x,20)]) for x in np.arange(28.4,30.1,.14)]
DOOR=[(6.5,4.72),(5.86,5.7),(5.8,8.5),(5.82,10.95),(6.2,11.4),(10.5,15.95),(11.05,16.28),(16.6,16.3),(16.92,11.75),(17.25,11.),(17.4,9.3),(17.22,7.6),(16.7,4.72)]
WIN=[(7.35,11.75),(11.05,15.72),(16.12,15.86),(16.42,11.92)]
HT=[(17.98,16.4),(19.42,11.87),(29.03,11.87),(26.24,16.34)]; HTp=smooth_poly(Polygon(HT),.5)
PLT=Polygon([(17.0,12.22),(19.2,12.22),(19.05,12.72),(16.98,12.72)])
WXc=lambda y,z:5.55+(z-12.)*.875+.42*(abs(y)/6.5)**2.2
def rz(x): return float(np.interp(x,[9.3,9.7,10.1,10.6,11.5,14,17,25.9,26.35],[16.35,16.68,16.88,17.0,17.09,17.2,17.26,17.2,16.82]))
def rS(x,v):    # дах: середина майже плоска, край плавно переходить у борт
    a=abs(v); s=1 if v>=0 else -1; z0=rz(x)
    if a<=5.05: return (x,v,z0-.26*(a/5.05)**2.2)
    t=min(1.,(a-5.05)/1.05); zb=z0-.8; P0=(5.05,z0-.26);P1=(5.62,z0-.34);P2=(Wz(zb),zb); return (x,s*(P0[0]*(1-t)**2+2*P1[0]*t*(1-t)+P2[0]*t*t),P0[1]*(1-t)**2+2*P1[1]*t*(1-t)+P2[1]*t*t)
RLN=[LineString([(5,sg*v),(30,sg*v)]) for sg in (-1,1) for v in (2.5,4,4.7,5.05,5.2,5.35,5.5,5.65,5.8,5.95)]
for s,S in SS:
    fn=side(s)
    # ---------- крило: верх заокруглено до стику з капотом
    M='fenders'; e=(-7,s*9.,0); LN[0]=None
    def ff(u,v,s=s):
        x=S3(s,u,9)[0]; xe=max(-4.55,min(5.8,x)); zs=float(edg(xe))-.6; b=S3(s,u,min(v,zs))
        if v<=zs: return b
        t=min(1.,(v-zs)/.95); q=(min(abs(b[1])-.04,hw(xe)+.03),float(edg(xe))); y=abs(b[1])*(1-t)**2+2*(abs(b[1])-.03)*t*(1-t)+q[0]*t*t; z=zs*(1-t)**2+2*(q[1]-.07)*t*(1-t)+q[1]*t*t; return (b[0],s*y,z)
    vt=lambda u:float(edg(max(-4.55,min(5.8,u))))+.35
    fp=Polygon([(-4.78,6.98),(-4.78,vt(-4.6))]+[(u,vt(u)) for u in np.linspace(-4.5,5.76,24)]+[(5.76,8.5),(5.79,5.62),(3.7,5.62),(3.7,6.98)]).buffer(0)
    vl=[LineString([(u,vt(u)-d) for u in np.linspace(-4.8,5.8,30)]) for d in (.12,.27,.42,.57,.72,.87,.97)]
    g=part(f'fender_{S}',M,'paint',(0,s*1.5,0),e); panel(g,fp.difference(FO.buffer(-.03)).buffer(-.012),ff,.09,.45,(0,s,0),.018,[l for l in BL if l.coords[0][1]<9.1]+NL+vl)
    g=part(f'fender_strip_{S}',M,'plastic',(0,s*1.2,-.8),e); panel(g,Polygon([(4.5,4.05),(4.5,5.58),(5.79,5.58),(5.84,5.35),(6.35,4.62),(6.35,4.05)]).difference(FO.buffer(-.03)),side(s,.01),.09,.4,(0,s,0),.015)
    flare(M,S,s,FO,FI,e,(0,s*3.2,-.4),'fender',sbox(-60,0,0,6.72))
    g=part(f'turnlamp_side_{S}',M,'amber',(0,s*4.2,.5),e); panel(g,poly([(4.3,7.8),(5.08,7.8),(5.08,8.14),(4.3,8.14)],.06),side(s,.15),.12,.3,(0,s,0),.03); g=part(f'turnlamp_base_{S}',M,'plastic',(0,s*3.6,.5),e); panel(g,poly([(4.24,7.74),(5.14,7.74),(5.14,8.2),(4.24,8.2)],.06),side(s,.06),.1,.3,(0,s,0),.02)
    g=part(f'mudliner_{S}',M,'rubber',(0,s*.2,-1.4),e); q=[p for p in FI.buffer(.1).exterior.segmentize(.3).coords if p[1]>=5.2]; k=max(range(len(q)-1),key=lambda i:math.dist(q[i],q[i+1])); q=q[k+1:]+q[1:k+1]; ribbon(g,[(x,s*(W(x,z)-.12),z) for x,z in q],[(x,s*4.95,z) for x,z in q],False,.05)
    # ---------- двері
    M='doors'; e=(0,s*12.5,0); LN[0]=None; D=smooth_poly(Polygon(DOOR),.14); Wn=smooth_poly(Polygon(WIN),.2); pk=smooth_poly(sbox(14.55,9.92,16.2,10.72),.17)
    g=part(f'door_{S}',M,'paint',(0,s*1.2,0),e); body=D.buffer(-GAP).difference(Wn).difference(pk); panel(g,body.intersection(sbox(0,5.55,40,40)),fn,.1,.6,(0,s,0),.018,BL)
    ln=pk.exterior; panel(g,pk.buffer(-.004),lambda x,z:S3(s,x,z,-.24*sst(ln.distance(Point(x,z))/.2)),.05,.16,(0,s,0),0,[pk.buffer(-d).exterior for d in (.05,.1,.15,.2)])
    g=part(f'door_strip_{S}',M,'plastic',(0,s*2.6,-.5),e); panel(g,D.buffer(-GAP).intersection(sbox(0,0,40,5.55-GAP)),side(s,.015),.1,.7,(0,s,0),.018)
    g=part(f'door_seal_{S}',M,'rubber',(0,-s*.6,.7),e); tube(g,[S3(s,x,z,-.02) for x,z in list(Wn.exterior.segmentize(.4).coords)[:-1]],.075,8,True); panel(g,Polygon([(7.35,11.62),(16.5,11.8),(16.5,11.98),(7.35,11.82)]),side(s,.05),.12,.8,(0,s,0),.03)
    g=part(f'door_glass_{S}',M,'glass',(0,s*.2,3.),e); panel(g,Wn.buffer(.08),side(s,-.09),.045,1.,(0,s,0),0)
    g=part(f'mirror_{S}',M,'plastic',(-1.2,s*3.,.6),e); panel(g,smooth_poly(Polygon([(6.72,11.7),(8.35,11.7),(8.3,12.05),(7.95,12.85),(7.75,12.72)]),.05),side(s,.1),.16,.4,(0,s,0),.04)
    yy=W(7.8,12.2); pl_=lambda c,sz,rot,n,a=26,b=14,t=0:pillow(g,c,sz,rot,n,a,b,t); pl_((7.55,s*(yy+.98),12.5),(.8,1.65,1.42),(0,0,s*-.1),3.6); loft(g,[(7.35,s*(yy+.02),11.85),(8.0,s*(yy+.02),11.85),(8.0,s*(yy+.02),12.15),(7.35,s*(yy+.02),12.15)],[(7.3,s*(yy+.55),11.95),(7.8,s*(yy+.55),11.95),(7.8,s*(yy+.55),12.3),(7.3,s*(yy+.55),12.3)],.05,3)
    g=part(f'mirror_glass_{S}',M,'chrome',(-.4,s*3.,.6),e); panel(g,smooth_poly(sbox(yy+.27,11.9,yy+1.68,13.1),.3),lambda a,z:(7.95-.1*(a-yy-.98)-.05*((z-12.5)/.6)**2,s*a,z),.02,.3,(1,0,0),0)
    g=part(f'door_handle_{S}',M,'plastic',(0,s*3.2,.4),e); panel(g,smooth_poly(sbox(14.68,10.2,16.07,10.66),.1),lambda x,z:S3(s,x,z,.06-.08*((z-10.43)/.23)**4),.14,.2,(0,s,0),.04)
    g=part(f'door_lock_{S}',M,'satin',(0,s*3.6,-.3),e); c=S3(s,15.84,9.56); turn(g,c,(0,s,0),[(.001,.05),(.085,.05),(.09,.075),(.16,.065),(.19,0)],28,.012); g=part(f'door_lock_core_{S}',M,'rubber',(0,s*4.,-.3),e); cbox(g,(c[0],c[1]+s*.05,c[2]),(.022,.02,.1),b=0,seg=1)
    # ---------- стійка, накладка LIMITED, боковина, крило, лампи
    M='quarters'; e=(6,s*10.,0); dl=D.buffer(.02)
    bp=Polygon([(16.0,12.75),(16.0,16.4),(17.95,16.4),(19.3,12.75)]).difference(D.buffer(.03)).difference(HTp.buffer(.05)); g=part(f'bpillar_{S}',M,'paint',(-1.,s*1.6,1.2),e); panel(g,bp.buffer(-.012),side(s,.0),.09,.45,(0,s,0),.018,[l for l in BL if l.coords[0][1]>12])
    g=part(f'bpillar_inner_{S}',M,'trim',(0,-s*.6,.6),e); panel(g,Polygon([(16.0,11.9),(16.0,16.2),(17.9,16.2),(19.3,11.9)]).difference(D.buffer(.06)).difference(HTp.buffer(.05)),side(s,-.24),.05,.5,(0,-s,0),.01)
    g=part(f'bpillar_plate_{S}',M,'paint',(-1.,s*2.4,.3),e); panel(g,PLT.difference(D.buffer(.03)).difference(HTp.buffer(.05)).buffer(-.012),side(s,.012),.06,.4,(0,s,0),.015)
    qp=Polygon([(16.5,4.6),(17.,9.4),(16.8,12.18),(19.6,12.18),(19.6,11.84),(30.1,11.84),(30.1,5.35),(28.6,4.75),(26.6,4.6),(26.6,3.98),(16.5,3.98)]).difference(D.buffer(.03)).difference(HTp.buffer(.06)); fd=smooth_poly(sbox(26.62,7.2,28.12,8.62),.18); lz=sbox(28.5,6.55,31,10.45)
    g=part(f'quarter_{S}',M,'paint',(0,s*1.4,0),e); q=qp.difference(RO.buffer(-.03)).difference(lz).buffer(-.012); q=q.difference(fd.buffer(.018)) if s>0 else q; panel(g,q,fn,.09,.55,(0,s,0),.018,[l for l in BL if l.coords[0][1]<12]+TL)
    us=np.concatenate([np.linspace(19.6,28.2,12),np.linspace(28.4,30.05,12)]); ribbon(g,[S3(s,u,11.835,-.02) for u in us],[S3(s,u,11.80,-.8) for u in us],False,.04)
    if s>0: g=part(f'fuel_door_{S}',M,'paint',(.4,s*3.6,0),e); panel(g,fd.buffer(-.018),side(s,.004),.08,.4,(0,s,0),.018)
    flare(M,S,s,RO,RI,e,(0,s*3.2,-.4),'quarter',None)
    g=part(f'quarter_plug_{S}',M,'rubber',(0,s*3.6,-.4),e); c=S3(s,17.05,4.9,.36); dome(g,c,(0,s,0),.075)
    g=part(f'rail_{S}',M,'alu',(0,s*.6,1.2),e); panel(g,Polygon([(19.6,11.6),(28.2,11.6),(28.2,11.82),(19.6,11.82)]),side(s,-.12),.06,.8,(0,s,0)); [hexb(g,S3(s,x,11.71,-.12),(0,s,0),.05,.03) for x in np.arange(20.2,28.1,1.85)]
    lb=lambda a,b,c_,d_:smooth_poly(sbox(XR+a,c_,XR+b,d_),.05)
    g=part(f'taillamp_base_{S}',M,'rubber',(1.6,s*.8,0),e); panel(g,sbox(28.52,6.57,30.08,10.43),side(s,.05),.2,.3,(0,s,0),.03,BL+TL)
    tl=smooth_poly(sbox(28.86,8.02,30.04,10.38),.07); g=part(f'taillamp_chamber_{S}',M,'chamber',(2.2,s*1.,.3),e); panel(g,tl.buffer(-.03),lambda x,z:S3(s,x,z,.09+.022*math.cos((z-8)*2*PI/.12)),.04,.05,(0,s,0),0)
    g=part(f'taillamp_top_{S}',M,'lampclear',(2.6,s*1.2,.3),e); panel(g,tl,side(s,.18),.05,.2,(0,s,0),.02,BL+TL); g=part(f'taillamp_{S}',M,'redglass',(2.6,s*1.2,-.3),e); panel(g,smooth_poly(sbox(28.86,6.62,30.04,7.98),.07),side(s,.17),.11,.2,(0,s,0),.03,TL)
    g=part(f'taillamp_ribs_{S}',M,'lampcream',(3.4,s*1.4,.3),e); [ribbon(g,[S3(s,u,z,.183) for u in np.linspace(28.88,30.02,10)],[S3(s,u,z+w_,.183) for u in np.linspace(28.88,30.02,10)],False,.014) for z,w_ in ((8.04,.06),(9.02,.05),(10.3,.06))]; g=part(f'taillamp_bulbs_{S}',M,'amber',(2.4,s*1.1,.3),e); [sphere(g,S3(s,29.5,z,.06),.11) for z in (8.55,9.7)]
    # ---------- поріг
    g=part(f'sill_{S}',M,'plastic',(-2,s*2.6,-1.2),e); panel(g,Polygon([(6.3,3.98),(16.75,3.98),(16.7,4.66),(6.45,4.66)]),side(s,-.03),.5,.9,(0,s,0),.05); rod(g,(6.35,s*7.3,4.12),(16.7,s*7.3,4.12),.16,12); panel(g,Polygon([(5.55,4.5),(6.9,4.5),(6.6,6.2),(5.55,6.2)]),side(s,-.16),.04,.5,(0,s,0),0)
    # ---------- смуги
    M='badges'; e=(0,s*17.,0); up=side(s,.013); zb=lambda x:9.1+.0095*(x+4); LN[0]=None
    def lines(g,x0s,x1,n=9,o=0):
        for k in range(n):
            x0=x0s[k]; t=.106-.0105*k; z=k*.118; xs=np.linspace(x0,x1,max(2,int(abs(x1-x0)/.8)+1)); panel(g,Polygon([(x,zb(x)+z+o) for x in xs]+[(x,zb(x)+z+t+o) for x in xs[::-1]]).difference(ROSEC),up,.012,.8,(0,s,0),0)
    def olive(g,x0,x1): xs=np.linspace(x0,x1,max(2,int((x1-x0)/.8)+1)); panel(g,Polygon([(x,zb(x)-.07) for x in xs]+[(x,zb(x)-.012) for x in xs[::-1]]),up,.012,.8,(0,s,0),0)
    def ffs(x,z,s=s,ff=ff):
        xe=max(-4.55,min(5.8,S3(s,x,9)[0])); zs=float(edg(xe))-.6; d=z-zs; f=lambda u,w:Vector(ff(u,w if w<=zs else zs+.95*(1.06-math.sqrt(max(0,1.1236-1.84*(w-zs))))/.92))
        p=f(x,z); n=(f(x+.03,z)-f(x-.03,z)).cross(f(x,z+.03)-f(x,z-.03)); n=n.normalized() if n.length>1e-9 else Vector((0,s,0)); n=n if n.y*s>0 else -n; return tuple(p+n*(.028+.03*sst((-3.0-x)/.5)))
    up0=up; up=ffs; g=part(f'stripes_fender_{S}',M,'stripe',(0,s*.8,0),e); lines(g,[-4.12,-4.06,-3.98,-3.8,-3.1,-2.2,-1.,.8,2.9],5.72); g=part(f'stripes_fender_line_{S}',M,'olive',(0,s*.8,0),e); olive(g,2.6,5.72); up=up0
    g=part(f'stripes_quarter_{S}',M,'stripe',(0,s*.8,0),e); lines(g,[17.62]*9,28.46); g=part(f'stripes_quarter_line_{S}',M,'olive',(0,s*.8,0),e); olive(g,17.6,28.46)
    M='doors'; e=(0,s*12.5,0)
    if s<0:
        zd=lambda x:zb(x)+.12; seg_=lambda g,a,b,l,h:panel(g,Polygon([(x,zd(x)+l) for x in np.linspace(a,b,12)]+[(x,zd(x)+h) for x in np.linspace(b,a,12)]),up,.012,.7,(0,s,0),0)
        g=part(f'stripes_door_{S}',M,'stripe',(0,s*.8,0),e); seg_(g,5.92,9.95,-.1,-.06); seg_(g,10.75,17.2,.2,.24); panel(g,smooth_poly(Polygon([(9.9,zd(10)-.12),(10.35,zd(10)-.12),(10.85,zd(10.6)+.25),(10.4,zd(10.6)+.25)]),.03),up,.012,.5,(0,s,0),0)
        g=part(f'stripes_doorband_{S}',M,'faded',(0,s*.6,0),e); seg_(g,5.92,9.85,-.02,.17); seg_(g,10.6,17.2,-.05,.15)
    else:
        g=part(f'stripes_door_{S}',M,'stripe',(0,s*.8,0),e); lines(g,[5.9]*9,17.22); g=part(f'stripes_doorband_{S}',M,'olive',(0,s*.6,0),e); olive(g,5.9,17.22)
    # ---------- шильдики
    M='badges'; e=(0,s*17.,0); tx=lambda x0,z0,k,o:(lambda x,y,d:tuple(S3(s,x0+(x if s<0 else -x)*k,z0+y,o+d)))
    g=part(f'badge_feroza_base_{S}',M,'plastic',(0,s*2.,0),e); panel(g,smooth_poly(sbox(3.3,9.02,5.36,9.6),.06),side(s,.05),.06,.3,(0,s,0),.015)
    g=part(f'badge_feroza_{S}',M,'chrome',(0,s*2.8,0),e); text(g,'FEROZA',.54,tx(4.33,9.31,.93,.055),.05,1.02)
    g=part(f'badge_limited_{S}',M,'cream',(0,s*2.4,0),e); text(g,'LIMITED',.36,tx(17.98,12.47,1.12,.03),.012,1.04)
    # троянда: обведена з фото лівої боковини
    g=part(f'rose_{S}',M,'rosegold',(0,s*1.8,.6),e)
    for q in ROSE: panel(g,q,side(s,.024),.012,.3,(0,s,0),0)
LN[0]=None
# ===== КАПОТ
M='hood'
def bow(y): return .2*(1-min(1,abs(y)/6.6)**2)
def hz(x,y):
    w=hw(x); t=min(1,abs(y)/w); z=float(edg(x))+(float(topc(x))-float(edg(x)))*(1-t**2.6); a=abs(y); xf=-3.07+.4*(min(a,5.4)/5.16)**2.2; L=float(np.interp(x,[-2.7,5.5],[5.2,6.55])); d1=(x-xf)/.8; d2=(L-a)/.5
    q=1-math.hypot(1-min(1,max(0,d1)),1-min(1,max(0,d2))); return z+.21*sst(q)
def hf(x,y):
    B=-4.2; 
    if x>=B: return (x-bow(y)*sst((-3.2-x)/1.),y,hz(x,y))
    t=B-x; z0=hz(B,y); R0=.24; a=min(t/R0,1.32); r=max(0,t-R0*1.32); return (B-bow(y)-R0*math.sin(a)-r*math.cos(1.32),y,z0-R0*(1-math.cos(a))-r*math.sin(1.32))
hp=Polygon([(x,-hw(max(-4.3,x))+.03) for x in np.linspace(-4.72,3.8,14)]+[(4.26,-6.15),(4.26,6.15)]+[(x,hw(max(-4.3,x))-.03) for x in np.linspace(3.8,-4.72,14)]).buffer(-.02,join_style=1).buffer(.01)
HL=[LineString([(xx,y) for y in np.linspace(-6.6,6.6,20)]) for xx in (-4.65,-4.58,-4.5,-4.42,-4.34,-4.26,-4.2)]+[LineString([(-3.07+.4*(abs(y)/5.16)**2.2+d,y) for y in np.linspace(-4.75,4.75,22)]) for d in (0,.13,.27,.4,.54,.67,.8)]+[LineString([(x,sg*(float(np.interp(x,[-2.7,5.5],[5.2,6.55]))-d)) for x in np.linspace(-1.95,4.2,16)]) for sg in (-1,1) for d in (0,.1,.2,.3,.4,.5)]
g=part('hood_panel',M,'paint',(0,0,1.)); panel(g,hp,hf,.085,.4,(0,0,1),.018,HL)
g=part('hood_frame',M,'paint',(0,0,-1.)); panel(g,hp.intersection(sbox(-4.05,-9,9,9)).buffer(-.45).difference(unary_union([smooth_poly(Polygon(p),.35) for p in ([(-3,-5.3),(3.4,-5.5),(3.4,-.6),(-.2,-.6)],[(-3,5.3),(3.4,5.5),(3.4,.6),(-.2,.6)])])),lambda x,y:(x,y,hz(x,y)-.34),.13,.6,(0,0,1))
g=part('hood_washers',M,'plastic',(0,0,2.4)); [turn(g,(2.9,y,hz(2.9,y)-.01),(0,0,1),[(.001,.14),(.07,.14),(.11,.05),(.14,0)],18,.02) for y in (-2.6,2.75)]
g=part('hood_hinges',M,'steel',(1.6,0,.2)); [cbox(g,(4.2,y,10.62),(1.0,.3,.12),(0,-.2,0),.03) for y in (-5.7,5.7)]
# ===== ПЕРЕДНЯ ПАНЕЛЬ, РАМКА ЛОБОВОГО, СКЛО
M='windshield'; WYo=lambda z:Wz(z)-.02
sl=[]
for y0,y1 in ((1.2,3.3),(-3.1,-.98)):
    for y in np.linspace(y0,y1,12): sl.append(LineString([(4.52,y),(5.08,y-.0)]).buffer(.046,quad_segs=3))
def cz(x,y):
    a=abs(y); z=float(np.interp(x,[4.2,5.0,5.6,6.4],[11.5,11.72,11.95,12.3]))-.38*(a/7.)**2.4; k=sst((a-5.7)/1.05); z=z*(1-k)+(float(edg(min(x,6.2)))+.02+.25*max(0,x-5.7))*k
    q=sst((x-4.28)/.55); return hz(4.24,max(-6.7,min(6.7,y)))*(1-q)+z*q
cp=Polygon([(4.31,-6.13),(3.86,-6.72),(4.3,-6.79),(5.78,-6.88)]+[(WXc(y,11.9)+.1,y) for y in np.linspace(-7.02,7.02,21)]+[(5.78,6.88),(4.3,6.79),(3.86,6.72),(4.31,6.13)])
g=part('cowl',M,'paint',(-1.2,0,-.3)); panel(g,cp.difference(unary_union(sl)),lambda x,y:(x,y,cz(x,y)),.08,.35,(-.3,0,1),.012,[LineString([(3.8,sg*v),(6.3,sg*v)]) for sg in (-1,1) for v in np.arange(5.55,7.0,.13)]); g=part('cowl_grille',M,'rubber',(-1.4,0,-.8)); [cbox(g,(4.8,y,11.42),(.8,2.5,.04),b=0,seg=1) for y in (2.25,-2.05)]
wo=smooth_poly(Polygon([(-6.62,12.12),(6.62,12.12),(5.42,16.4),(-5.42,16.4)]),.32); fo=smooth_poly(Polygon([(-7.12,11.28),(-7.06,12.2),(-6.94,13),(-6.62,14.2),(-6.18,15.5),(-5.86,16.35),(-5.3,16.72),(5.3,16.72),(5.86,16.35),(6.18,15.5),(6.62,14.2),(6.94,13),(7.06,12.2),(7.12,11.28)]),.1)
WL=[LineString([(sg*k*float(np.interp(z,[11.5,13,16.7],[7.1,6.9,5.6])),z) for z in np.linspace(11.3,16.9,12)]) for sg in (-1,1) for k in (.9,.95)]
g=part('windshield_frame',M,'paint',(0,0,0)); panel(g,fo.difference(wo.buffer(.03)),lambda y,z:(WXc(y,z)+.03+.16*sst((abs(y)/WYo(max(11.5,z))-.93)/.07)**2,y,z),.35,.45,(-1,0,.8),.05,WL)
for s,S in SS:   # бік стійки, що замикає стик із дверима
    zz=np.linspace(11.42,16.4,16); ap=Polygon([(WXc(float(np.interp(z,[11.5,12.2,13,14.2,15.5,16.35],[7.1,7.06,6.94,6.62,6.18,5.86])),z)+.34,z) for z in zz]+[(x_,z_) for x_,z_ in [(11.3,16.42)]]+[(float(np.interp(z,[10.9,11.4,15.95,16.28],[5.82,6.2,10.5,11.05])),z) for z in zz[::-1]]).buffer(0).difference(smooth_poly(Polygon(DOOR),.14).buffer(.035)); 
    for q in (ap.geoms if hasattr(ap,'geoms') else [ap]):
        if q.area>.05: panel(g,q,side(s,-.045),.09,.35,(0,s,0),.015,BL)
    q=Polygon([(5.62,10.9),(5.8,10.9),(5.86,11.0),(6.22,11.42),(6.3,11.75),(6.0,11.75),(5.8,11.3)]); panel(g,q,side(s,-.05),.08,.2,(0,s,0),.0)
g=part('windshield_glass',M,'glass',(-1.6,0,2.)); panel(g,wo,lambda y,z:(WXc(y,z)+.0,y,z),.06,1.0,(-1,0,.8),0)
g=part('windshield_seal',M,'rubber',(-.9,0,1.)); ring=wo.buffer(.13,quad_segs=5).difference(wo.buffer(-.12,quad_segs=5)); panel(g,ring,lambda y,z:(WXc(y,z)-.05,y,z),.1,.35,(-1,0,.8),.03)
g=part('windshield_inner',M,'trim',(.8,0,-.2)); io=smooth_poly(Polygon([(-6.72,11.9),(6.72,11.9),(5.5,16.55),(-5.5,16.55)]),.3); panel(g,io.difference(wo.buffer(-.02)),lambda y,z:(WXc(y,z)+.44,y,z),.05,.4,(1,0,-.5),.01); panel(g,sbox(0,-6.6,1,6.6),lambda t,y:((WXc(y,12.06)+.1)*(1-t)+6.55*t,y,12.06*(1-t)+11.6*t),.06,.5,(0,0,1),.01); c=list(wo.buffer(-.02).exterior.segmentize(.4).coords)[:-1]; ribbon(g,[(WXc(y,z)+.06,y,z) for y,z in c],[(WXc(y,z)+.46,y,z) for y,z in c],True,.03)
g=part('wipers',M,'plastic',(-2.6,0,.6))
for py,b0,b1 in ((.75,2.35,6.35),(-4.87,-3.26,.6)):
    p0=(5.1,py,cz(5.1,py)); bz=lambda y:12.52+.02*(y-b0); X=lambda y,z,o:WXc(y,z)-o; m=(b0+b1)/2+.25; turn(g,p0,(-.35,0,1),[(.26,0),(.26,.03),(.16,.05),(.14,.16),(.08,.22),(.001,.22)],22,.015)
    tube(g,rpath([(p0[0],p0[1],p0[2]+.18),(p0[0]+.12,py+.5,p0[2]+.24),(X(m,bz(m),.2),m,bz(m)+.02)],.2,4),.052,8); ys=np.linspace(b0,b1,14); ribbon(g,[(X(y,bz(y),.02),y,bz(y)) for y in ys],[(X(y,bz(y),.12),y,bz(y)+.03) for y in ys],False,.03); tube(g,[(X(y,bz(y),.12+.07*math.sin(PI*(y-b0)/(b1-b0))),y,bz(y)+.035) for y in ys],.03,6); [cbox(g,(X(y,bz(y),.17),y,bz(y)+.04),(.08,.3,.05),b=.015) for y in (m-.9,m,m+.9)]
# ===== ДАХ: знімна фарбована панель (люк), рама під нею, перемичка
M='roof'
sp=smooth_poly(Polygon([(10.62,-6.06),(16.6,-6.06),(16.6,6.06),(10.62,6.06)]),.32); LN[0]=None
g=part('sunroof_panel',M,'paint',(0,0,2.6)); nt=[sbox(10.5,y-.42,10.86,y+.42) for y in (-3.9,3.9)]; panel(g,sp.buffer(-.02),lambda x,v:rS(x,v),.09,.45,(0,0,1),.02,RLN)
g=part('sunroof_caps',M,'satin',(0,0,3.4)); [panel(g,smooth_poly(sbox(10.92,y-.36,11.24,y+.36),.06),lambda x,v:tuple(Vector(rS(x,v))+Vector((0,0,.035))),.05,.2,(0,0,1),.015) for y in (-3.9,3.9)]
g=part('roof_panel',M,'paint',(0,0,0)); hd=Polygon([(9.42,-5.2),(9.75,-6.08),(10.58,-6.08),(10.58,6.08),(9.75,6.08),(9.42,5.2)]); panel(g,hd,lambda x,v:tuple(Vector(rS(x,v))+Vector((.28*(abs(v)/6)**2.2*(10.6-x)/1.1,0,0))),.09,.35,(0,0,1),.018,RLN)
fl=sp.buffer(.03).difference(smooth_poly(sp.buffer(-.75),.4)); panel(g,fl,lambda x,v:tuple(Vector(rS(x,v*.985))-Vector((0,0,.17))),.08,.45,(0,0,1),.012,RLN)
for s in (-1,1): pass
g=part('sunroof_seal',M,'rubber',(0,0,1.2)); q=smooth_poly(sp.buffer(-.62),.4); tube(g,[tuple(Vector(rS(x,v))-Vector((0,0,.15))) for x,v in list(q.exterior.segmentize(.3).coords)[:-1]],.13,12,True)
g=part('roof_drip_seal',M,'rubber',(0,0,.6)); [tube(g,[(x,s*(Wz(rz(x)-.83)-.035),rz(x)-.83) for x in np.linspace(10.95,17.95,24)],.06,8) for s in (-1,1)]
g=part('sunroof_hinges',M,'satin',(0,0,1.6)); [ (cbox(g,(10.98,y,rz(11)-.24),(.5,.55,.08),b=.02),rod(g,(10.82,y-.3,rz(11)-.17),(10.82,y+.3,rz(11)-.17),.05,10)) for y in (-3.9,3.9)]
oq=smooth_poly(sp.buffer(-.7),.4); g=part('headliner',M,'lining',(0,0,-1.4)); panel(g,Polygon([(9.75,-5.55),(17.85,-5.55),(17.85,5.55),(9.75,5.55)]).difference(oq),lambda x,v:tuple(Vector(rS(x,v))-Vector((0,0,.3))),.05,.45,(0,0,-1),.01,RLN); c=list(oq.exterior.segmentize(.35).coords)[:-1]; ribbon(g,[tuple(Vector(rS(x,v))-Vector((0,0,.2))) for x,v in c],[tuple(Vector(rS(x,v))-Vector((0,0,.34))) for x,v in c],True,.03)
g=part('sunroof_liner',M,'lining',(0,0,1.8)); panel(g,smooth_poly(sp.buffer(-.55),.35),lambda x,v:tuple(Vector(rS(x,v))-Vector((0,0,.115))),.03,.5,(0,0,-1),0,RLN)
g=part('roof_band',M,'paint',(0,0,.8)); bd=Polygon([(16.65,-6.08),(17.9,-6.08),(17.9,6.08),(16.65,6.08)]); panel(g,bd,rS,.09,.4,(0,0,1),.018,RLN)
# ===== ЗНІМНИЙ ВЕРХ
M='hardtop'; HG=Polygon([(19.05,16.12),(25.15,16.12),(26.95,12.42),(19.98,12.42)]); HGo=smooth_poly(HG,.3); HGi=smooth_poly(Polygon([(19.4,15.8),(24.85,15.8),(26.25,12.98),(20.2,12.98)]),.25)
for s,S in SS:
    g=part(f'hardtop_side_{S}',M,'paint',(0,s*1.8,0)); panel(g,HTp.difference(HGo.buffer(.02)).buffer(-.012),side(s,.012),.11,.45,(0,s,0),.02,[l for l in BL if l.coords[0][1]>11.8]); panel(g,Polygon([(17.95,s*4.67),(26.2,s*4.67),(26.2,s*6.08),(17.95,s*6.08)]),rS,.1,.4,(0,0,1),.018,RLN)
    g=part(f'hardtop_glass_{S}',M,'glass',(0,s*3.4,0)); panel(g,HGi.buffer(.03),side(s,.02),.05,1.,(0,s,0),0)
    g=part(f'hardtop_border_{S}',M,'roofglass',(0,s*3.4,0)); panel(g,HGo.difference(HGi),side(s,.035),.06,.35,(0,s,0),.012,[l for l in BL if l.coords[0][1]>12])
    g=part(f'hardtop_seal_{S}',M,'rubber',(0,s*2.6,0)); tube(g,[S3(s,x,z,-.0) for x,z in list(HGo.exterior.segmentize(.4).coords)[:-1]],.05,8,True); tube(g,[S3(s,x,11.855,-.06) for x in np.linspace(19.5,28.3,20)],.055,8); tube(g,[(x,s*(Wz(rz(x)-.83)-.045),rz(x)-.83) for x in np.linspace(18.0,26.0,16)],.055,8)
    g=part(f'hardtop_knobs_{S}',M,'rubber',(0,s*4.,0)); [dome(g,S3(s,x,z,.03),(0,s,0),.12,.7) for x,z in ((19.62,15.45),(20.25,13.2),(25.95,13.45))]
g=part('hardtop_lining',M,'lining',(0,0,.6)); panel(g,Polygon([(18.0,-5.5),(25.9,-5.5),(25.9,5.5),(18.0,5.5)]),lambda x,v:tuple(Vector(rS(x,v))-Vector((0,0,.17))),.04,.5,(0,0,-1),0,RLN)
g=part('hardtop_roof',M,'paint',(0,0,1.5)); panel(g,Polygon([(17.95,-4.63),(26.3,-4.63),(26.3,4.63),(17.95,4.63)]),rS,.11,.5,(0,0,1),.018,RLN+[LineString([(x,-6),(x,6)]) for x in (25.6,25.75,25.9,26.05,26.2)])
hx=lambda y,z:29.02-(z-11.9)*.585-.34*sst((abs(y)/Wz(min(16.5,z))-.8)/.2)**2
ro=smooth_poly(Polygon([(-7.1,11.92),(-7.0,12.8),(-6.66,14.1),(-6.2,15.5),(-5.85,16.35),(-5.2,16.8),(5.2,16.8),(5.85,16.35),(6.2,15.5),(6.66,14.1),(7.0,12.8),(7.1,11.92)]),.14); ri=smooth_poly(Polygon([(-6.36,11.0),(-6.3,12.6),(-5.28,16.2),(5.28,16.2),(6.3,12.6),(6.36,11.0)]),.3)
g=part('hardtop_rear',M,'paint',(2.2,0,0)); panel(g,ro.difference(ri),lambda y,z:(hx(y,z),y,z),.14,.4,(1,0,.5),.02); ribbon(g,[(hx(y,z)-.02,y,z) for y,z in [p for p in ri.exterior.segmentize(.3).coords if p[1]>11.95]][:-1],[(hx(y,z)-.5,y,z) for y,z in [p for p in ri.exterior.segmentize(.3).coords if p[1]>11.95]][:-1],False,.04) if False else None
pg=smooth_poly(Polygon([(-6.26,12.22),(6.26,12.22),(5.2,16.12),(-5.2,16.12)]),.3); pi_=smooth_poly(Polygon([(-5.72,12.55),(5.72,12.55),(4.78,15.72),(-4.78,15.72)]),.3); hg=lambda o:lambda y,z:(29.02-(z-11.9)*.585-.12+o,y,z)
g=part('hardtop_rear_glass',M,'glass',(3.8,0,.4)); panel(g,pi_.buffer(.03),hg(0),.05,1.2,(1,0,.5),0)
g=part('hardtop_rear_glass_border',M,'roofglass',(3.8,0,.4)); panel(g,pg.difference(pi_),hg(.012),.06,.5,(1,0,.5),.012)
g=part('hardtop_rear_glass_heater',M,'brass',(3.6,0,.4)); [tube(g,[hg(-.07)(y,z) for y in np.linspace(-1,1,9)*(5.6-.27*(z-12.5))],.012,4) for z in np.linspace(12.95,15.4,9)]
g=part('hardtop_rear_glass_arms',M,'plastic',(4.4,0,.2)); 
for y in (-4.95,4.95): panel(g,LineString([(y,12.2),(y,13.3)]).buffer(.36,quad_segs=6),hg(.05),.05,.4,(1,0,.5),.012); [dome(g,hg(.05)(y,z),(1,0,.5),.13,.5) for z in (12.6,13.3)]
g=part('hardtop_rear_glass_reflectors',M,'amber',(4.2,0,.4)); [panel(g,smooth_poly(Polygon([(s*5.93,12.9),(s*6.1,12.9),(s*5.85,13.9),(s*5.72,13.85)]),.04),hg(.03),.02,.3,(1,0,.5),0) for s in (-1,1)]
# ===== МОРДА
M='front'; fx=lambda y,z:-4.8+.22*(abs(y)/6.6)**2+.05*(z-8.5); rr=lambda cy,cz_,w,h,r:smooth_poly(sbox(cy-w/2,cz_-h/2,cy+w/2,cz_+h/2),r)
FZ0,FZ1=7.46,9.6; fr=rr(0,(FZ0+FZ1)/2,13.3,FZ1-FZ0,.3); bowl={s:rr(s*4.95,8.55,2.62,1.88,.4) for s in (-1,1)}; up_=smooth_poly(Polygon([(-3.38,8.4),(3.38,8.4),(3.44,8.96),(-3.44,8.96)]),.12); lo_=smooth_poly(Polygon([(-3.22,7.7),(3.22,7.7),(3.36,8.18),(-3.36,8.18)]),.12)
g=part('grille_frame',M,'bright',(-1.4,0,0)); panel(g,fr.difference(unary_union([bowl[-1],bowl[1],up_,lo_])),lambda y,z:(fx(y,z)-.1*sst(min(fr.exterior.distance(Point(y,z)),.16)/.16),y,z),.16,.3,(-1,0,0),.03,[fr.buffer(-d).exterior for d in (.05,.1,.16)])
for z in (7.53,7.585,7.64): tube(g,[(fx(y,z)-.1,y,z) for y in np.linspace(-6.4,6.4,17)],.016,6)
tube(g,[(fx(y,8.29)-.12,y,8.29) for y in np.linspace(-3.3,3.3,13)],.07,10)
for s in (-1,1): tube(g,[(fx(y,z)-.1,y,z) for y,z in list(bowl[s].buffer(.035).exterior.segmentize(.25).coords)[:-1]],.032,8,True)
g=part('grille_opening',M,'bright',(-1.,0,0)); 
for q in (up_,lo_): c=list(q.exterior.segmentize(.3).coords)[:-1]; ribbon(g,[(fx(y,z)-.08,y,z) for y,z in c],[(fx(y,z)+.2,y,z) for y,z in c],True,.03)
g=part('grille_slats',M,'plastic',(-.2,0,0)); 
for z,w in ((8.86,3.4),(8.71,3.38),(8.55,3.36),(8.06,3.3),(7.94,3.25),(7.82,3.2)): panel(g,sbox(-4.55,-w,-4.05,w),lambda x,y,z=z:(x+.22*(abs(y)/6.6)**2,y,z-.1*(x+4.55)),.035,.8,(0,0,1),.01)
[cbox(g,(-4.15,y,8.33),(.35,.035,1.3),b=.008,seg=1) for y in (-2.4,-1.2,0,1.2,2.4)]; g=part('grille_back',M,'rubber',(.4,0,0)); cbox(g,(-3.92,0,8.35),(.05,6.9,1.5),b=0,seg=1)
g=part('grille_marker_base',M,'plastic',(-1.8,0,.3)); g2=part('grille_markers',M,'markred',(-2.2,0,.4))
for y in (-2.86,2.86): panel(g,rr(y,8.71,1.0,.2,.08),lambda a,z:(fx(a,z)+.0,a,z),.12,.3,(-1,0,0),.02); panel(g2,rr(y,8.71,.68,.105,.03),lambda a,z:(fx(a,z)-.025,a,z),.05,.3,(-1,0,0),.012)
g=part('badge_daihatsu',M,'silver',(-2.4,0,.7)); panel(g,rr(0,9.24,2.95,.36,.03),lambda y,z:(fx(y,z)-.15,y,z),.08,.4,(-1,0,0),.015); g=part('badge_daihatsu_text',M,'rubber',(-3.,0,.7)); text(g,'DAIHATSU',.32,lambda x,y,d:(fx(x*1.32,9.24+y)-.155-d,-x*1.32,9.24+y),.02,1.02)
g=part('front_panel',M,'paint',(1.2,0,0)); panel(g,smooth_poly(sbox(-6.62,6.98,6.62,7.43),.05),lambda y,z:(fx(y,z)+.02+.35*sst((7.12-z)/.2)**2,y,z),.1,.4,(-1,0,0),.02,[LineString([(-9,z),(9,z)]) for z in (7.02,7.06,7.1,7.14)])
fs_=Polygon([(-6.1,5.5),(6.1,5.5),(6.3,7.05),(-6.3,7.05)]).difference(smooth_poly(sbox(-2.7,5.75,2.7,6.85),.2)); g=part('front_support',M,'paint',(1.6,0,-.6)); panel(g,fs_,lambda y,z:(-3.85,y,z),.08,.8,(-1,0,0),.02); [cbox(g,(-4.02,y,6.3),(.34,.06,1.4),b=.01) for y in (-5.6,-4.6,-3.1,3.1,4.6,5.6)]
for s,S in SS:
    lc=s*5.03; g=part(f'headlamp_bezel_{S}',M,'satin',(-1.7,0,0)); a=[]; b=[]; m_=[]
    c1=list(bowl[s].exterior.segmentize(.16).coords)[:-1]; L0=rr(lc,8.56,2.12,1.56,.27); ln=L0.exterior
    for y,z in c1: d=math.atan2(z-8.55,y-s*4.95); p=ln.interpolate(ln.project(Point(lc+(y-s*4.95)*.82,8.56+(z-8.55)*.83))); a.append((fx(y,z)-.09,y,z)); m_.append((fx(y,z)+.1,(y*.6+p.x*.4),(z*.6+p.y*.4))); b.append((fx(p.x,p.y)+.27,p.x,p.y))
    ribbon(g,a,m_,True,.03); ribbon(g,m_,b,True,.03)
    g=part(f'headlamp_shadow_{S}',M,'rubber',(-1.3,0,0)); panel(g,L0.buffer(.03),lambda y,z:(fx(y,z)+.34,y,z),.03,.6,(-1,0,0),0)
    LG=rr(lc,8.56,2.0,1.44,.24); dm=lambda y,z:1-max(abs(y-lc)/1.0,abs(z-8.56)/.72)**3
    g=part(f'headlamp_{S}',M,'reflector',(-1.9,0,0)); panel(g,LG.buffer(-.1),lambda y,z:(fx(lc,8.56)+.42-.36*min(1,(((y-lc)/.95)**2+((z-8.56)/.7)**2)),y,z),.03,.16,(-1,0,0),0); turn(g,(fx(lc,8.56)+.1,lc,8.56),(1,0,0),[(.001,0),(.12,.02),(.13,.3),(.001,.3)],20,.02)
    g=part(f'headlamp_ring_{S}',M,'rubber',(-2.2,0,0)); panel(g,LG.buffer(.02).difference(LG.buffer(-.075)),lambda y,z:(fx(y,z)+.03,y,z),.12,.3,(-1,0,0),.02)
    g=part(f'headlamp_glass_{S}',M,'lampglass',(-2.6,0,0)); panel(g,LG.buffer(-.06),lambda y,z:(fx(y,z)+.0-.09*dm(y,z)-.011*math.cos((y-lc)*2*PI/.085)*(z>8.05),y,z),.03,.045,(-1,0,0),0); g=part(f'headlamp_ribs_{S}',M,'lampglass',(-2.9,0,0)); [tube(g,[(fx(lc+k,z)-.095*dm(lc+k,z)-.004,lc+k,z) for z in np.linspace(8.05,9.2,8)],.014,5) for k in np.arange(-.86,.87,.086)]
# ===== БАМПЕР, ЛЕБІДКА
M='bumper_front'; XB,XT,ZT=-5.95,-4.4,6.72; zbm=lambda a:float(np.interp(a,[0,3.5,7.7],[4.86,4.86,5.62]))
def bbox(g,ya,yb):
    st=[]; 
    for y in np.linspace(ya,yb,5): a=abs(y); s_=1 if y>0 else -1; yf=s_*(a-.38*max(0,(a-6.7))) ; st.append([(XB,yf,zbm(a)),(XB,yf,ZT),(XT,y,ZT+.02),(XT,y,zbm(a))])
    v=sum(st,[]); f=[(i*4+k,i*4+(k+1)%4,(i+1)*4+(k+1)%4,(i+1)*4+k) for i in range(4) for k in range(4)]+[(3,2,1,0),(16,17,18,19)]; _mk('bb',v,f,g,.05,3)
g=part('bumper_steel',M,'coat',(0,0,0)); bbox(g,-7.7,-2.05); bbox(g,3.15,7.7); cbox(g,((XB+.06),.55,(4.86+ZT)/2),(.12,5.24,ZT-4.86),b=.03); cbox(g,(-5.15,.55,4.95),(1.55,5.24,.12),b=.02)
g=part('bumper_brackets',M,'chassis',(1.2,0,0)); [cbox(g,(-4.45,s*2.9,5.5),(.7,.25,.9),b=.03) for s in (-1,1)]
g=part('winch',M,'coat',(.6,0,2.2)); AX=-5.08; AZ=6.42; cbox(g,(AX,2.18,6.72),(1.2,1.62,1.62),b=.24,seg=5); [cbox(g,(AX-.62,2.18+k*.52,6.95),(.05,.1,.75),b=.02) for k in (-1.3,1.3)]; [cbox(g,(AX+.05,1.36,6.75+k*.32),(.7,.05,.1),(.0,.35,0),.015) for k in (-1,0,1)]
[cbox(g,(AX,y,AZ),(1.05,.16,1.05),b=.05) for y in (1.18,-.62)]; turn(g,(AX,-.7,AZ),(0,-1,0),[(.001,0),(.5,0),(.5,.62),(.42,.7),(.28,.72),(.28,1.0),(.001,1.0)],36,.03); [hexb(g,(AX+.42*math.cos(a),-1.38,AZ+.42*math.sin(a)),(0,-1,0),.04,.05) for a in np.linspace(.3,2*PI+.3,7)[:-1]]; turn(g,(AX-.61,2.18,7.2),(-1,0,0),[(.001,.09),(.16,.09),(.2,.03),(.3,.02),(.34,0)],6,.02)
g=part('winch_drum',M,'belt',(.4,0,3.4)); [turn(g,(AX,-.52+k*.135,AZ),(0,1,0),[(.3,0),(.36+.05*((k*7)%3)/2,.067),(.3,.135)],26,.03) for k in range(12)]
g=part('winch_rods',M,'chrome',(.4,0,3.)); [rod(g,(AX+dx,-.72,AZ+dz),(AX+dx,1.28,AZ+dz),.065,14) for dx,dz in ((-.42,.42),(.42,.42),(.42,-.38))]; [hexb(g,(AX+dx,-.72,AZ+dz),(0,-1,0),.09,.1) for dx,dz in ((-.42,.42),(.42,.42))]
g=part('winch_button',M,'redpin',(.2,0,2.6)); turn(g,(AX-.6,2.18,7.2),(-1,0,0),[(.001,.07),(.09,.07),(.12,.02),(.12,0)],24,.015); g=part('winch_lever',M,'alu',(.4,-.6,3.2)); cbox(g,(AX-.05,-1.78,AZ+.32),(.62,.1,.26),(.0,-.2,0),.05,3); rod(g,(AX,-1.7,AZ),(AX,-1.78,AZ+.3),.09)
g=part('winch_label',M,'cream',(.2,0,2.9)); panel(g,Polygon([(-.35,-.16),(.35,-.16),(.35,.16),(-.35,.16)]),lambda a,b:(AX-.18+b*.95,2.18+a,7.535),.02,.5,(0,0,1),0); panel(g,sbox(-.09,-.3,.09,.3),lambda a,b:(AX-.53,-.62+a,AZ+.1+b),.012,.5,(-1,0,0),0)
g=part('winch_decal',M,'freshblue',(.2,0,3.)); ribbon(g,[(AX+.505*math.cos(a),-.78,AZ+.505*math.sin(a)) for a in np.linspace(1.4,3.3,10)],[(AX+.505*math.cos(a),-1.2,AZ+.505*math.sin(a)) for a in np.linspace(1.4,3.3,10)],False,.012)
g=part('fairlead',M,'alu',(-1.4,0,0)); q=smooth_poly(Polygon([(-1.2,-.13),(-.95,-.3),(.95,-.3),(1.2,-.13),(1.2,.13),(.95,.3),(-.95,.3),(-1.2,.13)]),.06).difference(LineString([(-.6,-.02),(.6,-.02)]).buffer(.11)); panel(g,q,lambda y,z:(XB-.24,.2+y,5.66+z),.24,.3,(-1,0,0),.05); g=part('fairlead_bolts',M,'steel',(-1.8,0,0)); [turn(g,(XB-.24,.2+k,5.66),(-1,0,0),[(.001,.06),(.045,.06),(.045,.1),(.1,.1),(.13,.03),(.13,0)],20,.012) for k in (-.93,.93)]
P=rpath([(XB-.1,.12,5.64),(XB-.45,.18,5.5),(XB-.5,.45,5.0),(XB-.48,1.0,4.6),(XB-.46,1.75,4.5)],.35,6); g=part('winch_rope',M,'belt',(-2.,0,-.3)); tube(g,P,.115,12); L=LineString([tuple(p) for p in P]); [turn(g,tuple(L.interpolate(t,normalized=True).coords[0]),tuple(np.array(L.interpolate(min(1,t+.01),normalized=True).coords[0])-np.array(L.interpolate(max(0,t-.01),normalized=True).coords[0])),[(.11,0),(.135,.03),(.11,.06)],12,.01) for t in np.linspace(.2,.97,18)]
g=part('winch_hook',M,'satin',(-2.4,0,-.4)); H0=Vector((XB-.46,1.72,4.5)); rod(g,H0,H0+Vector((0,.36,.1)),.1,16); hc=Vector((XB-.46,2.72,4.88)); tube(g,[H0+Vector((0,.36,.1)),H0+Vector((0,.58,.2))]+[hc+Vector((0,.36*math.cos(a),.36*math.sin(a))) for a in np.linspace(-2.3,1.25,16)],.105,12); rod(g,H0+Vector((-.16,.5,.16)),H0+Vector((.16,.5,.16)),.07); cbox(g,H0+Vector((0,.72,.42)),(.07,.42,.1),(.55,0,0),.02)
for s,S,y in ((-1,'L',-2.55),(1,'R',2.9)):
    g=part(f'shackle_mount_{S}',M,'coat',(-1.,s*.6,0)); cbox(g,(XB-.05,y,5.72),(.1,1.15,.95),b=.03); cbox(g,(XB-.32,y,5.6),(.5,.16,.62),b=.06,seg=3); g=part(f'shackle_bolts_{S}',M,'rust',(-1.4,s*.6,0)); [hexb(g,(XB-.1,y+a,5.72+b),(-1,0,0),.085,.1) for a,b in ((-.43,.34),(.43,.34),(-.43,-.12),(.43,-.12))]
    g=part(f'shackle_{S}',M,'coat',(-1.8,s*.6,0)); [turn(g,(XB-.42,y+k*.12,5.52),(0,k,0),[(.1,0),(.3,0),(.33,.03),(.33,.13),(.28,.16),(.1,.16)],28,.02) for k in (-1,1)]; tube(g,rpath([(XB-.42,y-.36,5.52),(XB-.44,y-.4,5.1),(XB-.45,y-.3,4.72),(XB-.45,y+.3,4.72),(XB-.44,y+.4,5.1),(XB-.42,y+.36,5.52)],.3,6),.095,12)
    g=part(f'shackle_pin_{S}',M,'redpin',(-1.8,s*1.5,.5)); rod(g,(XB-.42,y-.42,5.52),(XB-.42,y+.42,5.52),.085); cbox(g,(XB-.42,y-.55,5.52),(.1,.22,.22),b=.04)
def plate(nm,M,F,c,out):
    g=part(nm,M,'plate',c); panel(g,smooth_poly(sbox(-2.6,-.56,2.6,.56),.07),lambda a,b:F(a,b,0),.035,1.,out,.01); g=part(nm+'_edge',M,'rubber',c); tube(g,[F(a,b,.012) for a,b in list(smooth_poly(sbox(-2.55,-.51,2.55,.51),.07).exterior.segmentize(.6).coords)[:-1]],.02,6,True)
    g=part(nm+'_band',M,'plateblue',c); panel(g,sbox(-2.5,-.47,-2.08,.47),lambda a,b:F(a,b,.012),.012,1.,out,0); g=part(nm+'_flag',M,'yellow',c); panel(g,sbox(-2.42,.02,-2.16,.12),lambda a,b:F(a,b,.02),.008,1.,out,0)
    g=part(nm+'_text',M,'rubber',c); text(g,'FEROZA',.84,lambda x,y,d:F(.2+x*1.08,y,.01+d*.5),.03,1.1)
plate('plate_front',M,lambda a,b,o:(XB-.2-o-.2*b*-1*.6,.32-a,6.42+b),(-1.9,0,1.),(-1,0,0))
# ===== КОРМА
M='rear'; tz=lambda y,z:29.27+(Wz(z)-7.42)*.75-.1*(abs(y)/6.4)**4
tg=smooth_poly(sbox(-6.38,6.12,6.38,11.72),.12); hr=smooth_poly(sbox(-5.72,10.34,-4.32,11.34),.16); ln=hr.exterior; g=part('tailgate',M,'paint',(1.,0,0)); RB=[LineString([(-9,l.coords[0][1]),(9,l.coords[0][1])]) for l in BL]; panel(g,tg.difference(hr),lambda y,z:(tz(y,z),y,z),.1,.6,(1,0,0),.02,RB); panel(g,hr.buffer(-.004),lambda y,z:(tz(y,z)-.24*sst(ln.distance(Point(y,z))/.2),y,z),.05,.16,(1,0,0),0,[hr.buffer(-d).exterior for d in (.05,.1,.15,.2)])
g=part('tailgate_handle',M,'paint',(2.,0,.5)); panel(g,smooth_poly(sbox(-5.6,10.82,-4.44,11.26),.09),lambda y,z:(tz(0,11.)+.07-.05*((z-11.04)/.22)**2,y,z),.14,.14,(1,0,0),.03); g=part('tailgate_lock',M,'satin',(2.4,0,.2)); turn(g,(tz(-5.45,9.98),-5.45,9.98),(1,0,0),[(.001,.05),(.085,.05),(.09,.075),(.16,.065),(.19,0)],28,.012)
g=part('tailgate_top',M,'plastic',(1.6,0,.8)); panel(g,smooth_poly(sbox(-6.36,11.76,6.36,12.26),.08),lambda y,z:(29.14-(z-11.9)*.5,y,z),.2,.8,(1,0,.4),.05)
g=part('tailgate_nub',M,'plastic',(2.2,0,.6)); cbox(g,(tz(-2.6,11.2)+.13,-2.45,11.22),(.28,.5,.2),(0,0,.25),.06,3); turn(g,(tz(-1.8,11.1),-1.75,11.1),(1,0,0),[(.13,0),(.13,.06),(.05,.1),(.05,.3),(.001,.3)],18,.015)
g=part('tailgate_inner',M,'paint',(-1.,0,0)); io=smooth_poly(sbox(-6.28,6.22,6.28,11.68),.14); ix=smooth_poly(sbox(-5.75,6.75,5.75,10.55),.35); ho=unary_union([smooth_poly(q,.1) for q in (sbox(-5.1,8.1,-4.25,9.7),sbox(-4.6,7.1,-3.9,7.9),sbox(-3.6,7.1,-2.5,8.1),sbox(-2.2,7.1,-1.3,8.1),sbox(.5,7.0,2.3,8.5),sbox(3.9,7.2,4.9,9.4))])
rb=[smooth_poly(sbox(-3.5,z-.16,-.6,z+.16),.12) for z in (9.75,9.2)]
def ti(y,z):
    p=Point(y,z); x=28.44-(.18*sst(ix.exterior.distance(p)/.22)*-1 if ix.contains(p) else 0)
    for r in rb:
        if r.contains(p): x-=.1*sst(r.exterior.distance(p)/.12)
    return (x,y,z)
panel(g,io.difference(ho),ti,.06,.6,(-1,0,0),.015,[ix.buffer(-d).exterior for d in (0,.07,.15,.22)]+[r.buffer(-d).exterior for r in rb for d in (0,.05,.11)]+[LineString([(-9,11.05),(9,11.05)])]); [hexb(g,(28.43,y,11.35),(-1,0,0),.06,.04) for y in (-5.4,-3.6,-1.8,0,1.8,3.6,5.4)]
for y in (-6.25,6.25): panel(g,sbox(28.42,6.2,29.2,11.7),lambda x,z,y=y:(x,y,z),.05,.7,(0,y,0),0)
for z in (6.2,11.7): panel(g,sbox(28.42,-6.25,29.1,6.25),lambda x,y,z=z:(x,y,z),.05,.8,(0,0,z-9),0)
g=part('tailgate_wiring',M,'belt',(-1.4,0,0)); tube(g,rpath([(28.5,-5.2,9.),(28.36,-4.7,8.3),(28.36,-3.2,8.35),(28.36,-1,7.75),(28.36,1.2,7.9),(28.36,3,8.8),(28.4,5.6,9.3)],.5,6),.06,8); tube(g,rpath([(28.5,-3.9,7.6),(28.4,-2.4,7.3),(28.5,-1.1,7.6)],.4,5),.035,6)
g=part('tailgate_grommets',M,'cream',(-1.4,0,0)); [turn(g,(28.6,y,z),(-1,0,0),[(.001,.05),(r*.8,.05),(r,.02),(r,0)],20,.01) for y,z,r in ((-5.2,10.2,.12),(-2.2,10.25,.12),(-1.1,10.1,.24),(2.6,10.1,.1))]
g=part('tailgate_arms',M,'plastic',(-1.6,0,.4)); g2=part('tailgate_knobs',M,'rubber',(-2.2,0,.4))
for y in (-4.95,4.95): tube(g,rpath([(28.3,y,7.3),(28.3,y,10.9),(28.2,y,11.9),(27.8,y,13.5)],.4,5),.15,10); panel(g,LineString([(y,11.5),(y,13.4)]).buffer(.33,quad_segs=6),lambda a,z:(28.34-.22*sst((z-11.)/1.)-.585*max(0,z-12.1),a,z),.1,.3,(-1,0,0),.03); [turn(g2,(xx,y,z),(-1,0,0),[(.001,.22),(.2,.22),(.24,.14),(.24,.05),(.1,0)],8,.03) for xx,z in ((28.17,7.5),(28.15,11.2))]
g=part('tailgate_hinges',M,'steel',(1.6,1.2,0)); [cbox(g,(29.32,6.42,z),(.26,.3,.55),b=.05) for z in (7.2,11.25)]
g=part('spare_carrier',M,'coat',(2.6,0,0)); cbox(g,(29.62,2.6,10.35),(.55,2.2,1.9),b=.12); turn(g,(29.85,2.6,10.35),(1,0,0),[(1.,0),(1.,.12),(.5,.3),(.48,.75),(.001,.75)],36,.04)
g=part('rear_panel',M,'paint',(0,0,-1.4)); panel(g,smooth_poly(sbox(-6.44,5.1,6.44,6.07),.06),lambda y,z:(tz(y,z)-.02,y,z),.1,.7,(1,0,0),.02)
g=part('bumper_rear',M,'coat',(2.4,0,-1.8))
for s in (-1,1): loft(g,[(28.55,s*7.62,5.12),(30.45,s*7.3,5.12),(30.45,s*5.35,5.12),(29.45,s*5.6,5.12),(29.45,s*6.6,5.12),(28.55,s*7.0,5.12)],[(28.55,s*7.62,6.62),(30.45,s*7.3,6.62),(30.45,s*5.35,6.62),(29.45,s*5.6,6.62),(29.45,s*6.6,6.62),(28.55,s*7.0,6.62)],.05,3)
cbox(g,(30.05,0,5.65),(.8,10.9,1.06),b=.05,seg=3); [hexb(g,(30.45,y,z),(1,0,0),.07,.05) for y in (-2.6,2.6) for z in (5.4,5.95)]
g=part('towball',M,'chassis',(3.2,0,-2.4)); cbox(g,(29.9,.2,4.75),(1.1,.9,.14),b=.03); tube(g,rpath([(30.1,.2,4.6),(31.1,.2,4.5),(31.35,.2,4.75),(31.35,.2,5.0)],.25,5),.13,12); g=part('towball_ball',M,'steel',(3.6,0,-2.2)); sphere(g,(31.35,.2,5.18),.26)
PY=-2.95; g=part('plate_rear_lamp',M,'paint',(3.6,0,.6)); cbox(g,(30.45,PY,7.75),(.75,2.7,.62),(0,.1,0),.08,3); [rod(g,(29.2,y,z),(30.6,y,z),.12,12) for y,z in ((PY-1.4,7.5),(PY+1.4,7.5),(PY-1.6,6.5))]
g=part('plate_rear_frame',M,'plastic',(3.8,0,0)); fp_=unary_union([smooth_poly(sbox(PY-2.72,5.72,PY+2.72,7.0),.12),smooth_poly(Polygon([(PY-1.6,6.6),(PY+1.6,6.6),(PY+1.5,8.2),(PY-1.5,8.2)]),.2)]); panel(g,fp_,lambda y,z:(30.75+.02*(z-6),y,z),.16,.6,(1,0,0),.04)
plate('plate_rear',M,lambda a,b,o:(30.8+o,PY+a,6.36+b),(4.4,0,0),(1,0,0))
# смуги й напис на задніх дверях
ut=lambda o:lambda y,z:(tz(y,z)+o,y,z); g=part('tailgate_stripes',M,'stripe',(1.6,0,0)); g2=part('tailgate_stripes_line',M,'olive',(1.6,0,0)); [panel(g,Polygon([(-6.3,9.38+k*.118),(6.3,9.38+k*.118),(6.3,9.38+k*.118+.106-.0105*k),(-6.3,9.38+k*.118+.106-.0105*k)]),ut(.013),.012,1.,(1,0,0),0) for k in range(9)]; panel(g2,sbox(-6.3,9.3,6.3,9.365),ut(.013),.012,1.,(1,0,0),0)
g=part('tailgate_badge_base',M,'plastic',(2.4,0,0)); panel(g,smooth_poly(sbox(-5.62,9.22,-3.4,9.82),.06),ut(.05),.06,.4,(1,0,0),.015); g=part('tailgate_badge',M,'chrome',(3.,0,0)); text(g,'FEROZA',.56,lambda x,y,d:(tz(-4.5,9.5)+.055+d,-4.51+x,9.52+y),.05,1.02)
# ===== ДИСКИ, ГАЙКИ, АВТОМАТИЧНІ ХАБИ
wz=3.48; YW=6.625
def wheel2(id,c,s,e,M='wheels'):
    c=Vector(c); Dv=Vector((0,s,0)); P=lambda y:c+Dv*y; g=part(f'rim_{id}',M,'rim',(0,s*.4,0),e)
    turn(g,c,Dv,[(2.02,-.98),(2.02,-.86),(1.88,-.8),(1.86,-.5),(1.62,-.38),(1.62,.2),(1.86,.42),(1.88,.8),(2.02,.86),(2.02,.98),(1.97,.98),(1.83,.82),(1.8,.46),(1.57,.24),(1.57,-.42),(1.8,-.54),(1.83,-.84),(1.97,-.98),(2.02,-.98)],72,.03)
    wn=[]; 
    for k in range(8): a=2*PI*(k+.5)/8; pt=lambda r,d:(r*math.cos(a+d),r*math.sin(a+d)); wn.append(smooth_poly(Polygon([pt(.99,-.07),pt(.99,.07),pt(1.37,.235),pt(1.42,.0),pt(1.37,-.235)]),.05))
    nut=[2*PI*k/5+.3 for k in range(5)]; q=Point(0,0).buffer(1.6,quad_segs=18).difference(Point(0,0).buffer(.5,quad_segs=10)).difference(unary_union(wn)).difference(unary_union([Point(.69*math.cos(a),.69*math.sin(a)).buffer(.07) for a in nut]))
    dish=lambda r:.05+.2*sst((1.15-abs(r-1.02)*2.6)/1.)*(r>.4)-.06*sst((.9-r)/.2)+.05*sst((.84-r)/.08); panel(g,q,lambda x,y:tuple(P(dish(math.hypot(x,y)))+Vector((x,0,y))),.07,.18,tuple(Dv),.015,[Point(0,0).buffer(r,quad_segs=14).exterior for r in (.62,.78,.86,.94,1.48)])
    for a in nut: turn(g,P(.02)+Vector((.69*math.cos(a),0,.69*math.sin(a))),Dv,[(.07,.02),(.16,.02),(.19,-.04)],18,.01)
    g=part(f'wheel_nuts_{id}',M,'steel',(0,s*3.2,0),e); [lathe(g,P(.0)+Vector((.69*math.cos(a),0,.69*math.sin(a))),Dv,[(.095,0),(.095,.27),(.085,.33),(.05,.36)],6,.01) for a in nut]
    g=part(f'wheel_valve_{id}',M,'silver',(0,s*2.6,0),e); a=3.9; p=P(.3)+Vector((1.66*math.cos(a),0,1.66*math.sin(a))); d=Vector((-math.cos(a)*.35,s,-math.sin(a)*.35)).normalized(); rod(g,p,p+d*.3,.045,10); rod(g,p+d*.26,p+d*.42,.06,10)
for s,S in SS: wheel2('F'+S,(0,s*YW,wz),s,(-3.,s*13,0)); wheel2('R'+S,(21.75,s*YW,wz),s,(3.,s*13,0))
wheel2('SP',(31.05,2.6,10.35),1,(0,0,0),'spare')
for k in ('rim_SP','wheel_nuts_SP','wheel_valve_SP'):
    Rm=Matrix.Translation(Vector((31.05,2.6,10.35)))@Matrix.Rotation(-PI/2,4,'Z')@Matrix.Translation(-Vector((31.05,2.6,10.35))); [o.data.transform(Rm) for o in GROUP[k]]; c=META[k]['c']; META[k]['c']=[c[1],0,0]
M='front_hub'
for s,S in SS:
    e=(0,s*8.5,0); Dv=(0,s,0); P=lambda y:(0,s*y,wz); at=lambda r,a,y:(r*math.cos(a),s*y,wz+r*math.sin(a))
    g=part(f'free_hub_{S}',M,'satin',(0,s*2.6,0),e); turn(g,P(7.15),Dv,[(.3,0),(.52,0),(.52,.1),(.46,.14),(.4,.2),(.4,.5),(.44,.56),(.3,.56)],44,.02); g=part(f'free_hub_bolts_{S}',M,'rust',(0,s*3.1,0),e); [turn(g,at(.45,a,7.25),Dv,[(.001,.05),(.035,.05),(.035,.09),(.07,.09),(.07,0)],14,.008) for a in np.linspace(.2,2*PI+.2,6)[:-1]]
    g=part(f'free_hub_cap_{S}',M,'coat',(0,s*3.7,0),e); turn(g,P(7.71),Dv,[(.44,0),(.47,.03),(.47,.12),(.42,.17),(.001,.18)],44,.02); [turn(g,at(.39,a,7.8),Dv,[(.001,.09),(.07,.09),(.085,.03),(.085,0)],14,.01) for a in np.linspace(.5,2*PI+.5,6)[:-1]]
    g=part(f'free_hub_ring_{S}',M,'orange',(0,s*4.1,0),e); turn(g,P(7.885),Dv,[(.225,0),(.225,.012),(.265,.012),(.265,0),(.225,0)],48,.002); text(g,'AUTO',.12,lambda x,y,d:(x if s<0 else -x,s*(7.89+d),wz+y),.012,1.0)
    g=part(f'rear_hub_cap_{S}','rear_axle','rust',(0,s*6.2,0),(0,s*2.4,0)); turn(g,(21.75,s*6.92,wz),Dv,[(.001,.1),(.36,.1),(.4,.05),(.4,0)],40,.02)
# ===== КЕРМО: вал іде прямо від карданчика до керма, обід перед щитком, а не в ньому
CW=Vector((10.7,-3.35,10.85)); AW=(CW-Vector((5.5,-3.35,8.4))).normalized(); UW=Vector((0,1,0)); VW=Vector((-AW.z,0,AW.x)); LW=lambda a,b,n:tuple(CW+UW*a+VW*b+AW*n)
g=part('steering_wheel','interior','leather',(1.53,0,2.73)); RW=1.8
tube(g,[LW(RW*math.cos(t),RW*math.sin(t),0) for t in np.linspace(0,2*PI,109)[:-1]],.155,16,True)
for s in (-1,1):
    sp_=smooth_poly(Polygon([(s*.82,.1),(s*1.1,.05),(s*1.38,.02),(s*1.6,.12),(s*1.72,.32),(s*1.86,.3),(s*1.86,-.5),(s*1.66,-.86),(s*1.54,-.88),(s*1.42,-.66),(s*1.22,-.52),(s*.8,-.52)]),.07)
    def spf(a,b,s=s):
        t=min(1,max(0,(abs(a)-.85)/.85)); lo=-.52-.3*t**2.5; hi=.08+.14*t**3; m=(lo+hi)/2; h=(hi-lo)/2; return LW(a,b,-.36+.4*sst(t)+.07*(1-min(1,abs(b-m)/h)**2))
    panel(g,sp_,spf,.2,.12,tuple(AW),.05)
pdn=lambda a,b:-.1-.07*(a/1.05)**2-.1*max(0,(b-.1)/.6)**2
g=part('steering_pad','interior','trim',(1.98,0,3.15)); pdp=smooth_poly(Polygon([(-.66,.74),(.66,.74),(1.1,.16),(1.06,-.48),(.7,-.64),(-.7,-.64),(-1.06,-.48),(-1.1,.16)]),.14)
panel(g,pdp,lambda a,b:LW(a,b,pdn(a,b)-.09*(1-sst(pdp.exterior.distance(Point(a,b))/.16))),.42,.16,tuple(AW),.05,[pdp.buffer(-d).exterior for d in (.04,.08,.12,.17)]); turn(g,LW(0,0,-.86),tuple(AW),[(.001,0),(.62,0),(.62,.12),(.52,.4),(.5,.6),(.001,.6)],40,.03)
ins=smooth_poly(Polygon([(-.86,.02),(.86,.02),(.95,-.42),(.6,-.55),(-.6,-.55),(-.95,-.42)]),.07)
g=part('steering_insert','interior','plastic',(2.2,0,3.2)); panel(g,ins,lambda a,b:LW(a,b,pdn(a,b)+.035),.06,.2,tuple(AW),.02)
ell=lambda rx,ry:Polygon([(rx*math.cos(t),.36+ry*math.sin(t)) for t in np.linspace(0,2*PI,41)[:-1]])
g=part('steering_badge','interior','chrome',(2.34,0,3.36)); panel(g,ell(.17,.13).difference(ell(.145,.105)),lambda a,b:LW(a,b,pdn(a,b)+.03),.05,.2,tuple(AW),.008)
dl_=Polygon([(-.075,.29),(.045,.29),(.075,.35),(.06,.41),(.0,.435),(-.045,.435),(-.03,.4),(.02,.395),(.035,.355),(.02,.325),(-.055,.325)]); panel(g,dl_,lambda a,b:LW(a,b,pdn(a,b)+.032),.02,.2,tuple(AW),0)
g=part('steering_badge_blue','interior','navy',(2.3,0,3.34)); panel(g,ell(.15,.11),lambda a,b:LW(a,b,pdn(a,b)+.018),.04,.2,tuple(AW),0)
g=part('steering_column','steering','trim',(1.8,0,2.)); rod(g,(5.5,-3.35,8.4),tuple(CW-AW*.85),.17,18)
sec=lambda n,wx,zt,zb:[LW(-wx,zt-.18,n),LW(-wx+.18,zt,n),LW(wx-.18,zt,n),LW(wx,zt-.18,n),LW(wx,zb+.22,n),LW(wx-.25,zb,n),LW(-wx+.25,zb,n),LW(-wx,zb+.22,n)]
loft(g,sec(-3.2,.72,.5,-.75),sec(-1.05,.6,.42,-.62),.06,3); loft(g,sec(-1.04,.6,.42,-.62),sec(-.88,.52,.34,-.5),.05,3)
