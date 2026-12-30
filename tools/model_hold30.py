# A shallow-draught ferry built in its own moving frame.
# Negative Z is the bow. The island of cargo is aft of the oarsmen.
redpine=mat('杉木 · 桐油',0x986840,.687,0,1)
lime=mat('石灰麻缝',0x6d5942,.969,0,1)
drift=mat('船底水痕',0x504030,.344,0,1)
riverwood=mat('坞修补板',0x755038,.674,0,1)
fir=mat('艏柱',0x715343,.753,0,1)
ringmetal=mat('泛锈熟铁',0x695246,.533,.611)
pewter=mat('舵销光痕',0x9f8664,.461,.743)
cleat=mat('横栓',0x936332,.734,0,1)
newwood=mat('磨白木棱',0xc4905b,.876,0,1)
grey=mat('木灰',0x514436,.854,0,1)
cordage=mat('湿棕缆',0x846340,.857,0,2)
wax=mat('上蜡棉纱',0xc9ad79,.937,0,2)
coalblack=mat('船底灰',0x2b2820,.57,.092)
oxide3=mat('漆痕 · 铁红',0x792c20,.725)
stain=mat('捻船麻油',0x362e25,.463)
# Sweep a chine or a broad plank. Closed, bevelled section. The end face
# follows the actual sheer at each frame instead of a rigid grid of ribs.
L=5.95
def beam(t):
    return 1.546*(1.-.884*t*t)+.074*t
def lip(t):
    return .342+.449*t*t-.046*t
def shell(t,u,s,dr=0):
    return (s*(beam(t)*sqrt(.007+.993*max(0,u))+dr),t*L,lip(t)-(1-u)*1.72)
def path(ma,points,closed=True,shade=1.):
    nv=[];nf=[];n=len(points[0])
    for i,row in enumerate(points):
        nv.extend(row)
        if i>0:
            for j in range(n):
                a=(i-1)*n+j;b=(i-1)*n+(j+1)%n
                nf.append((a,b,b+n,a+n))
    if closed:
        nf.append(tuple(range(n-1,-1,-1)))
        nf.append(tuple(range(len(nv)-n,len(nv))))
    # Correct winding including mirrored port-side planks.
    a,b,c,d=[Vector(nv[q]) for q in nf[n//2]]
    com=sum([Vector(q) for q in points[0]],Vector((0,0,0)))/n
    if ((b-a).cross(d-a)).dot((a+b)*.5-com)<0:
        nf=[f[::-1] for f in nf]
    mesh(nv,nf,ma,(0,0,0),shade=shade)
def batten30(ma,s,l,r,U,H,W,n=37,T=0):
    q=[]
    for j in range(n+1):
        t=l+(r-l)*j/n
        off=U(t) if callable(U) else U
        h=(H(t) if callable(H) else H)
        a=(beam(t)+off)*s
        y=lip(t)+h
        q.append([(a+s*W*u,t*L,y+T*v) for u,v in [(-.44,-.5),(.4,-.5),(.5,-.35),(.5,.39),(.37,.5),(-.36,.5),(-.5,.32),(-.5,-.319)]])
    path(ma,q)
def rivet(s,t,u,dr,k=.014):
    x,z,y=shell(t,u,s,dr)
    cyl(ringmetal,x,z,y,k,.026,9,(0,H,0))
begin('shell30','渡江 · 船壳、艏柱与压舷板')
for side in [-1,1]:
    for k in range(11):
        a=k/11;b=(k+1)/11
        ma=drift if k<6 else [riverwood,redpine,fir][k%3]
        # Hook-scarfed planks with fresh ends at different stations.
        breaks=[-1,-.331-.038*((k+1)%5),.263+.049*(k%5),1]
        for i in range(3):
            long=breaks[i+1]-breaks[i]
            count=math.ceil(long*33)
            rows=[]
            for j in range(count+1):
                t=breaks[i]+.0006+(long-.0012)*j/count
                row=[shell(t,a+(b-a)*v,side,delta) for v,delta in [(.017,.001),(.057,.013),(.933,.01),(.998,-.003),(.991,-.032),(.919,-.043),(.052,-.041),(.018,-.028)]]
                rows.append(row)
            path(ma,rows,shade=.821+.196*rng.random())
        if k>=4:
            tube(stain,[shell(-1+i/42,a,side,.001) for i in range(85)],.0081,5)
        if k>=5:
            for i in range(24):
                t=-.955+i*1.912/23
                rivet(side,t,a+.018,.014,.0097 if k!=10 else .0126)
    batten30(riverwood,side,-1,1,.011,.018,.165,74,.132)
    batten30(newwood,side,-1,1,.017,.081,.168,73,.023)
    batten30(fir,side,-.971,.968,.011,-.281,.131,66,.099)
    for j in range(-28,29):
        t=j*.0347
        cyl(iron,side*(beam(t)+.014),t*L,lip(t)+.098,.013,.013,8)
    for j in [-.887,-.615,-.334,.12,.487,.723,.949]:
        x=side*(beam(j)+.049);y=lip(j)
        box(ringmetal,x,j*L,y+.014,.137,.101,.174,.004,(0,0,.15*side))
        cyl(steel,x,j*L,y+.11,.012,.019,7)
    # Curved scarf at the waterline, plank rubbing strip and lap joins.
    for q in range(7):
        start=-.806+q*.218
        t0=start+.033*rng.random()
        for n in range(4):
            h=.511+.049*rng.random();length=.024+.089*rng.random()
            tube(lime,[shell(t0+length*j/7,h+.0007*sin(j),side,.0145) for j in range(8)],.0036,5)
    if side==1:
      for s in [-1,1]:
        tube(fir,[(s*.064,L*t,lip(t)-1.67) for t in [j/38 for j in range(-38,39)]],.081,10)
for s in [-1,1]:
    v=beam(s)*2
    Y=lip(s)
    for j in range(9):
        m=[grey,riverwood,fir][j%3]
        box(m,0,s*5.945,Y-.071-.132*j,v*sqrt(1-.0781*j)+.011,.087,.134,.003)
    box(fir,0,s*5.993,Y-.38,.12,.142,1.388,.018,seg=2)
    for j in range(5):
        box(ringmetal,0,s*5.981,Y+.146-j*.251,.137,.212,.071,.005)
        cyl(pewter,0,s*6.095,Y+.146-j*.251,.013,.031,7,(H,0,0))
    box(riverwood,0,s*5.909,Y+.085,v+.183,.33,.155,.008)
finish(10)


def width_at(t,h):
    return beam(t)*sqrt(max(.014,1-.993*(lip(t)-h)/1.72))-.057
begin('sole30','渡江 · 活舱板与曲肋')
# Scantlings are bent to meet the measured sheer. The front high thwart
# is 424 mm over the main sole so it can support the arriving passengers.
for i in range(19):
    t=(i-9)*.099
    z=t*L
    u=max(0,1.-lip(t)/1.72)
    if abs(z)>3.721:u=.87
    w=beam(t)*.935
    y=lip(t)-1.72*(1.-u)
    box(fir,0,z,y-.115,w*1.987,.11,.115,.004)
    for s in [-1,1]:
        points=[shell(t,.2+.79*j/11,s,-.081) for j in range(12)]
        tube(fir,points,.063,9)
        tube(cleat,[(x-.036*s,z+.011,h) for x,z,h in points],.031,7)
        for t2 in [.956,.883,.81]:
            x,z2,y2=shell(t,t2,s,-.127)
            cyl(ringmetal,x,z2,y2,.018,.052,7,(0,H,0))
for i in range(-28,29):
    z=i*.2033;t=z/L
    h=.422 if abs(z)>3.789 else .0
    w=width_at(t,h)
    box([redpine,riverwood,cleat,oak][(i*7)%4],0,z,h-.037,w*2,.198,.074,.005,s=rng.uniform(.714,1.182))
    for s in [-1,1]:
        for j in range(2):
            x=(w-.073-.047*j)*s
            cyl(ringmetal,x,z+.049*(j*2-1),h+.003,.009,.013,8)
        for j in range(2):
            x=s*(.297+.296*j)*w;zz=z+.021*cos(i*1.683)
            rod(grey,(x,zz,h+.001),(x+.137*s*w,zz+.003,h+.001),.0016,4)
for s in [-1,1]:
    box(grey,0,s*3.759,.176,1.41,.123,.37)
    box(fir,0,s*3.738,.388,1.674,.214,.072)
    for j in range(3):box(riverwood,0,s*3.691,.061+.112*j,1.424,.033,.112,.004)
    box(iron,0,s*4.256,.428,.882,.571,.035,.018)
    for j in range(-2,3):box(redpine,j*.17,s*4.256,.446,.161,.549,.027,.003)
    ring(steel,0,s*4.101,.489,.058,.009,21,7,(H,0,0))
    for a in [-1,1]:
        box(iron,a*.29,4.439*s,.482,.056,.144,.019)
        cyl(pewter,a*.29,4.44*s,.489,.014,.011,8)
finish(12)


begin('thwarts30','渡江 · 桨座、桨架与套索')
for s in [-1,1]:
    x=.655*s;seat=-2.148+.054*s
    for j in range(4):
        z=seat+.102*(j-1.5)
        box(redpine if j%2 else oak,x,z,.391,1.248,.101,.105,.006,s=1.07-.06*j)
        for a in [-1,1]:cyl(pewter,x+.517*a,z,.443,.0095,.011,7)
    for b in [-1,1]:
        for k in [0,1]:
            x1=x+s*.46*b
            box(cleat,x1,seat,.217,.113,.298,.437,.011)
            box(fir,x1,seat,.029,.141,.367,.058)
            box(iron,x1,seat+.14*(2*k-1),.292,.121,.054,.121,.003)
        batten(oak,(x1,seat,.108),(x,seat,.344),.059)
    X=s*1.369;z=seat+.364
    box(fir,X-s*.027,z,.314,.189,.343,.11,.013)
    for i in [-1,1]:
        box(iron,X,.103*i+z,.411,.089,.029,.198,.006)
        rod(steel,(X-.036*s,z+.103*i,.417),(X-.201*s,z+.16*i,.283),.018)
        cyl(pewter,X+s*.05,z+.109*i,.431,.018,.017,8,(0,H,0))
    # Elliptic collars and long fenders are aligned with the oarlocks.
    ring(ringmetal,X,z,.485,.103,.017,32,8,(0,H,0),.86,1.085)
    for b in [-1,1]:
        ring(pewter,X+s*b*.013,z,.484,.098,.004,29,7,(0,H,0),.86,1.085)
    for j in range(7):
        ring(cordage,X-.029*s,z+.218+.0187*j,.392,.122,.011,20,6,(H,0,0),.878,.726)
    for j in range(1):
        tube(wax,[(s*1.244,z+.192,.495),(s*1.162,z+.131,.456),(s*1.14,z+.156,.332),(s*1.176,z+.189,.261),(s*1.321,z+.298,.249)],.013)
    # Several turns of worn rope on the forward cleats.
    for b in [-1,1]:
        p=.396*s;Z=4.971*b
        cyl(fir,p,Z,.622,.063,.512,23)
        cyl(redpine,p,Z,.883,.081,.023,19)
        for i in range(6):
            ring(wax if i%3 else cordage,p,Z,.567+i*.032,.078,.017,23,7)
        box(iron,p,Z,.493,.157,.118,.065,.006)
        box(cleat,p,Z,.821,.086,.38,.049,.01)
        box(ringmetal,p,Z,.783,.154,.071,.101,.006)
        cyl(iron,p,Z,.824,.019,.081,8)
    for Z in [-5.324,2.336]:
        p=beam(Z/L)*s
        tube(iron,[(p-.041*s,Z-.166,lip(Z/L)+.071),(p-.046*s,Z-.163,lip(Z/L)+.145),(p-.046*s,Z+.163,lip(Z/L)+.144),(p-.046*s,Z+.177,lip(Z/L)+.061)],.013)
    batten(fir,(s*.093,-5.541,.454),(s*.078,-6.077,1.147),.102,.113,.007)
    for j in range(3):cyl(iron,s*.13,-5.953+j*.142,.938-j*.158,.018,.083,7,(0,H,0))
for i in range(4):
    cloth(oiled if i!=2 else canvas,(i-1.5)*.461,-3.094,.013,.465,.97,.039,i,.002)
finish(12)

begin('standingrig30','木桅 · 滑车、支索与缆桩')
Z=1.28
spin(redpine,0,Z,-.193,[(.157,0),(.154,.334),(.137,1.223),(.117,4.983),(.091,7.162),(.069,7.938)],37)
box(oak,0,Z,.115,.487,.526,.23,.022)
for s in [-1,1]:
    box(iron,s*.215,Z,.113,.053,.561,.062)
    batten(riverwood,(s*.211,Z,.083),(s*.123,Z,.601),.061,.148)
    for b in [-1,1]:
        cyl(iron,s*.218,Z+b*.211,.169,.026,.033,9)
for h in [.283,1.81,3.728,5.49,6.894,7.438]:
    R=.146-h*.007
    cyl(iron,0,Z,h-.032,R+.017,.047,22)
    for j in range(6):ring(cordage if j%3 else wax,0,Z,h+.014+j*.027,R+.013,.015,25,7)
    for s in [-1,1]:cyl(pewter,s*(R+.018),Z,h-.027,.014,.037,9,(0,H,0))
for s in [-1,1]:
    for q in [-1,1]:
        h=6.814 if q<0 else 6.419
        top=(.11*s,Z+.144*q,h)
        base=(s*(1.076 if q<0 else 1.242),(-3.116 if q<0 else 2.822),(.578 if q<0 else .517))
        # Lanyards are split at an actual pair of deadeyes.
        B=Vector(base);C=Vector(top)
        for i in [0,.039]:
            X,T,Y=B.lerp(C,i+.009)
            cyl(fir,X,T,Y,.085,.087,24,(0,H,0))
            ring(cordage,X,T,Y,.084,.011,27,6,(0,H,0))
            for j in range(3):
                a=j*tau/3
                cyl(walnut,X,T+.039*cos(a),Y+.039*sin(a),.014,.091,11,(0,H,0))
        for j in [-1,1]:
            a=B.lerp(C,.008)+Vector((j*.026,j*.031,0))
            b=B.lerp(C,.052)+Vector((j*.026,j*.031,0))
            rod(wax,a,b,.008,8)
        rope(tuple(B.lerp(C,.051)),top,.066,.031,.017,cordage,17,8)
        ring(iron,*base,.053,.013,17,6,(0,H,0))
    X=.278*s
    Z0=Z+.017
    cyl(oak,X,Z0,1.403,.058,.269,19)
    cyl(iron,X,Z0,1.403,.029,.423,13,(H,0,0))
    for j in range(4):ring(wax,X,Z0,1.314+.025*j,.061,.012,21,6)
    rope((.081*s,Z,7.409),(X,Z+.067,1.486),.047,.042,.012,cordage,21,7)
    box(fir,.192*s,Z,1.397,.28,.196,.119,.009)
    for j in range(9):
        ring(cordage,X,Z+.103,1.009+j*.031,.178,.013,28,7,(H,0,0),.517,1.386)
finish(11)

# Origin at the actual stern stock. Handle and leaf turn as a single assembly.
begin('tiller30','操舵 · 舵柄和包铁舵叶')
cyl(fir,0,0,-.22,.088,2.217,22)
for i in range(4):
    z=.147*i-.151
    box(fir if i%2 else oak,0,z,-.724,.121,.148,1.286+i*.07,.01,(-.061,0,0))
for h in [-1.186,-.342,.415,.735]:
    cyl(iron,0,0,h,.119,.093,24)
    if h<0:box(iron,0,.034,h,.141,.677,.092)
    else:
        box(iron,0,-.117,h,.214,.287,.113,.006)
        cyl(pewter,0,0,h,.037,.277,13,(0,H,0))
for i in range(16):
    t=i/15
    batten(redpine,(.348*t,-4.749*t,.879+.176*t),(.348*(t+.066667),-4.749*(t+.066667),.879+.176*(t+.066667)),.087-.036*t,.093-.042*t,.006)
for k in range(21):
    h=(k-10)*.015
    ring(cordage if k%2 else wax,.332-h*.073,-4.534+h,1.042-h*.037,.038,.008,17,5,(H,0,0))
for k in range(4):ring(iron,.05*k,-.668*k,.883+.0247*k,.071-.005*k,.011,23,7,(H,0,0))
finish(14)
