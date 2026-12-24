def pillow(g,c,sz,rot=(0,0,0),n=3.2,a=20,b=12,taper=0):     # м'яка форма: суперэліпсоїд
    f=lambda w,m:math.copysign(abs(w)**(2/m),w); v=[]; R=(Matrix.Rotation(rot[2],3,'Z')@Matrix.Rotation(rot[1],3,'Y')@Matrix.Rotation(rot[0],3,'X')); c=Vector(c); F=[]
    for i in range(b+1):
        p=-PI/2+PI*i/b
        for k in range(a): t=2*PI*k/a; z=f(math.sin(p),n); q=1-taper*z; v.append(c+R@Vector((sz[0]/2*f(math.cos(p),n)*f(math.cos(t),n)*q,sz[1]/2*f(math.cos(p),n)*f(math.sin(t),n)*q,sz[2]/2*z)))
    for i in range(b):
        for k in range(a): F.append((i*a+k,i*a+(k+1)%a,(i+1)*a+(k+1)%a,(i+1)*a+k))
    return _mk('pil',v,F,g)
