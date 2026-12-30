# +Z is the stern. Place the craft by its waterline at 0, not its keel.
hemp=mat('沥青麻索',0x67543b,.91,0,2)
bilge=mat('桐油与柏油',0x302920,.574,.036,1)
strake=mat('湿榆木板',0x604431,.52,0,1)
wetwood=mat('刮磨舷缘',0x987447,.612,0,1)
hatch=mat('旧篷席',0xb4905e,.956,0,2)
rush=mat('浅色苇编',0xc6ac7a,.961,0,2)
burnish=mat('锻铁钩',0x4b4037,.51,.83)
hide=mat('船眼白漆',0xcfb889,.842)
amberwick=mat('灯油',0xefab54,.422)
def hullprofile(t):
    # Wide amidships, a pinched and slightly raised stern.
    return (1.147*(1-abs(t)**2.42)+.017+.048*(t+1),.706+.348*t*t-.133*t+.051*abs(t)**6)
def station(t,a,s):
    x,y=hullprofile(t)
    return (s*max(.017,x*(.265+.813*max(0,a)**.623-.079*a**2)),4.875*t,y-(1-a)*1.253)
def lip(m,path,sym=.05):
    tube(m,path,sym,7,True)
def reel(x,z,y,r,n=4,thick=.019,side=1):
    for j in range(n):
        tube(hemp if j%3 else cord,[(x+(r+.007*cos(j*1.713+i*.39))*sin(i*tau/30),z+side*(r+.02*sin(j*.691+i*.387))*cos(i*tau/30),y+j*thick*1.896+.007*cos(i*pi*.4+j))for i in range(32)],thick,6)
def tortoise(x,z,y,w,d,h):
    n=26;st=12;v=[];q=[]
    for j in range(st+1):
        f=j/st
        for i in range(n+1):
            a=(i/n-.5)*pi*.92
            X=w*sin(a)
            Y=h*cos(a)-.049*sin(pi*f)+.009*sin(45*f+i)
            v.append((X,d*(f-.5),Y));b=j*(n+1)+i
            if i*j:q.append((b-n-2,b-n-1,b,b-1))
    mesh(v,q,hatch,(x,z,y),soft=True)
    mesh(v,[f[::-1]for f in q],bark,(x,z,y-.014),soft=True)
    for j in range(5):
        r=.021 if j in (0,4)else .014
        Z=z+d*(j/4-.5)
        tube(bark,[(x+(w+.009)*sin((i/n-.5)*pi*.92),Z,y+h*cos((i/n-.5)*pi*.92)-.049*sin(pi*j/4)+.02)for i in range(n+1)],r,6)
    for s in [-1,1]:
        for a in [.497,1.055,1.449]:
            X=x+s*(w+.014)*sin(a)
            lip(wetwood,[(X,z+d*(i/12-.5),y+h*cos(a)-.049*sin(pi*i/12)+.019)for i in range(13)],.014)
def maststop(x,z,y):
    cyl(oak,x,z,y+.271,.068,.613,13)
    rod(wood,(x-.191,z,y+.497),(x+.194,z,y+.497),.039,10)
    for i in range(5):ring(twist,x,z,y+.192+i*.026,.074,.014,16,5)
def rudder(x,z,y):
    rod(wood,(x,z,y+1.193),(x,z+.43,y-.561),.078,12)
    for j in range(6):box(strake,x,z+.247+j*.094,y-.137,.106,.093,.976-.037*j,.006,(.218,0,0))
    rod(bark,(x+.018,z+.019,y+1.191),(x+.329,z-1.81,y+1.281),.054)
    for i in range(3):ring(iron,x,z+.097-.007*i,y+.736+i*.022,.083,.013,14,5,(.251,0,0))
def railseat(z,y,w):
    box(wetwood,0,z,y,w,.225,.076,.008)
    for s in [-1,1]:
        box(oak,s*(w*.5-.171),z,y-.184,.089,.186,.348)
        cyl(iron,s*w*.413,z,y+.04,.012,.011,7)
begin('sampan27','芦席篷船 · 肋骨、捻缝、活舵')
N=54;M=9
for side in [-1,1]:
    for j in range(M):
        verts=[];polys=[]
        for i in range(N+1):
            t=2*i/N-1
            for q in range(3):
                a=(j+[0,.119,1][q])/M
                x,z,y=station(t,a,side)
                verts.append((x+side*(.008-.003*q),z,y-.004*(1-q)))
                m=len(verts)-1
                if i*q:
                    f=(m-4,m-1,m,m-3)
                    polys.append(f if side>0 else f[::-1])
        color=bilge if j<4 else strake if j<8 else nut
        mesh(verts,polys,color,(0,0,0),shade=.76+.262*rng.random(),soft=True)
        back=[(x-.027*side,z,y) for x,z,y in verts]
        mesh(back,[f[::-1]for f in polys],oak,(0,0,0),shade=.73,soft=True)
        if j>=4:lip(peat if j<8 else wetwood,[station(2*i/N-1,j/M,side)for i in range(N+1)],.013)
    lip(wetwood,[station(2*i/N-1,1,side)for i in range(N+1)],.059)
    lip(iron,[station(2*i/N-1,.833,side)for i in range(N+1)],.028)
    for i in range(1,N,3):
        t=2*i/N-1
        rib=[station(t,n/9,side)for n in range(10)]
        tube(nut,[(u-.058*side,v,w) for u,v,w in rib],.042,7)
        x,z,y=rib[-1]
        cyl(iron,x,z,y+.055,.017,.018,7)
    for j in range(4):
        z=1.863*j-2.647;x,y=hullprofile(z/4.875);x*=side
        for p in range(5):
            ring(hemp,x+side*.077,z,y-.246,.137+p*.015,.022,21,5,(0,H,0),1,.862)
        rope((x-.108*side,z,y-.12),(x+.1*side,z+.02,y-.108),-.324,0,.017,cord,8)
    for j in range(4):
        t=-.922+.034*j;x,y=hullprofile(t)
        box(rose,side*x,4.875*t,y-.159,.046,.18,.201,.003,(0,.56*side,0))
    X,Y=hullprofile(-.881)
    cyl(hide,side*(X+.023),-4.31,Y-.167,.071,.018,17,(0,side*H,.539*side))
    cyl(peat,side*(X+.035),-4.31,Y-.168,.038,.02,17,(0,side*H,.539*side))
for i in range(37):
    z=(i-18)*.238
    w,y=hullprofile(z/4.875)
    h=max(.321,y-.52)
    box(oak if i%4 else strake,0,z,h,1.516*w,.234,.063,.003,s=.732+rng.random()*.283)
box(bilge,0,0,-.521,.49,8.86,.102,.013)
for z,y,w in [(-3.01,.677,1.488),(-2.032,.632,1.859),(-.971,.633,2.051),(.148,.623,2.063),(2.91,.657,1.805)]:railseat(z,y,w)
for z in [-4.072,4.058]:
    w,h=hullprofile(z/4.875)
    for x in [-.821*w,.821*w]:maststop(x,z,h-.238)
    box(strake,0,z,h-.234,1.82*w,.621,.069)
rudder(0,4.489,-.222)
tortoise(0,1.664,.423,.932,1.79,1.233)
for s in [-1,1]:
    rod(wood,(s*.889,.719,.447),(s*.862,2.646,.483),.048)
    reel(.551*s,.537,.399,.296,2,.021)
    rod(bark,(s*.78,-3.647,.883),(s*1.041,.901,.823),.029)
    for i in range(2):
        for j in range(3):
            ring(cord,s*.791,-3.41+i*.63+j*.016,.889,.041,.008,12,5,(H,0,0))
box(iron,0,-.482,.42,.264,.304,.204)
cyl(wood,0,-.48,1.058,.081,1.362,19)
for j in range(5):ring(cord,0,-.482,.619+.04*j,.087,.019,17,5)
finish(13)

# Sail and rigging pivot on the mast step, with multi-seam cotton panels.
begin('lugsail27','三道补丁 · 竹桁布帆')
rod(oak,(0,0,.33),(0,0,8.341),.064,13)
for i in range(7):
    y=1.74+i*.941
    for j in range(3):ring(hemp,0,0,y+.017*j,.073,.011,13,5)
def sailpoint(f,v):
    x=(f-.21)*(4.557-1.282*v)
    y=1.83+5.73*v+f*(v*.847-.378)-.033*sin(pi*f)
    z=.118+.374*sin(pi*f)*(.651+.349*sin(v*pi))+.063*sin(v*pi*12)-.073*v
    return x,z,y
N=22;M=4
for k in range(6):
    verts=[];polys=[]
    for j in range(M+1):
        for i in range(N+1):
            s=i/N;t=j/M;v=(k+t)/6
            x,z,y=sailpoint(s,v)
            verts.append((x,z+.017*sin(pi*t)*sin(s*7+k),y))
            h=len(verts)-1
            if i*j and not ((k==4 and i in [15,16] and j in [2,3])or(k==2 and i==2 and j==1)or(k==0 and i==21 and j==1)or(k==3 and i==13 and j==3)):
                polys.append((h-N-2,h-1,h,h-N-1))
    c=canvas if k%3==0 else sandcloth
    mesh(verts,polys,c,(0,0,0),shade=.837+.136*sin(k*2.19),soft=True)
    mesh(verts,[p[::-1]for p in polys],c,(0,-.003,0),shade=.746+.146*cos(k*1.27),soft=True)
    for side in range(2):
        tube(bark,[sailpoint(side,(k+i/4)/6)for i in range(5)],.018,5)
    for i in range(4):
        tube(hemp,[sailpoint((i+.741)/4,(k+j/4)/6)for j in range(5)],.004,4)
for i in range(7):
    f=i/6
    verts=[sailpoint(j/18,f)for j in range(19)]
    tube(bamboo,verts,.024 if i%3 else .031,7)
    if i%2==0:rope((0,0,8.224),verts[-1],.143,.061,.013,cord,10)
    rod(hemp,verts[0],(0,0,.732),.013,6)
for i,j in [(.17,.36),(.723,.15),(.568,.749)]:
    pts=[sailpoint(i+x,j+y)for x,y in [(-.068,-.037),(.047,-.034),(.057,.03),(-.054,.04)]]
    mesh(pts,[(0,1,2,3),(0,3,2,1)],linen,(0,.013,0))
for s in [-1,1]:
    rope((0,0,8.19),(1.01*s,1.011,.761),.227,.062,.015,hemp,13,5)
    rope((0,0,7.861),(0,3.81*s,.94),.307,.07,.018,hemp,15)
finish(9)

begin('hamper27','舱口 · 鱼篓与木浮子')
spin(bark,0,0,.004,[(.165,0),(.216,.06),(.235,.225),(.219,.318),(.145,.441),(.117,.468),(.112,.496),(.103,.493),(.094,.431)],27)
for i in range(29):
    t=i*tau/29
    tube(bamboo,[(sin(t)*r,cos(t)*r,y)for y,r in [(0,.16),(.064,.22),(.215,.243),(.311,.228),(.42,.168),(.471,.123),(.502,.119)]],.007,5)
edges=[(0,.163),(.06,.221),(.225,.242),(.318,.226),(.445,.149),(.466,.121),(.51,.12)]
for j in range(19):
    y=.022+j*.026
    a,b=next((a,b)for a,b in zip(edges,edges[1:])if a[0]<=y<=b[0])
    r=a[1]+(b[1]-a[1])*(y-a[0])/(b[0]-a[0])
    tube(twist if j%3==2 else cord,[((r+.004*sin(i*1.61+j*pi))*cos(tau*i/54),(r+.004*sin(i*1.61+j*pi))*sin(tau*i/54),y)for i in range(55)],.012,4)
ring(bark,0,0,.494,.125,.014,28,6)
cyl(wetwood,0,0,.477,.108,.028,16)
for j in range(7):box(bamboo,(j-3)*.025,0,.497,.02,.116,.008)
sling(.112,.283,.018,.232,.144,4)
for i in range(5):ellipse(cork,.13+.16*cos(i),.282+.124*sin(i),.161,.043,.024,.021,(.013,.1,i),11,7)
rope((-.113,0,.445),(-.087,.318,.15),.068,-.072,.013)
finish(17)

begin('marline27','桨座 · 沥青缆绳与木滑轮')
reel(0,0,.022,.237,7,.019,.844)
for j in range(2):
    z=.064*(j*2-1)
    ellipse(wood,.067,z,.289,.19,.038,.079,(.045,.13,.26),17,7)
    for i in [-1,1]:cyl(iron,.071+i*.109,z,.288-i*.014,.021,.102,8,(H,0,0))
for j in range(2):cyl(brass,.036+j*.117,0,.284,.067,.084,18,(H,0,0))
rope((-.098,.013,.348),(-.286,.402,.041),.069,-.082,.018,twist)
rope((.135,.066,.349),(.361,.211,.032),.048,.042,.013,cord)
finish(16)

begin('shutterlamp27','舵边 · 遮光马灯')
spin(iron,0,0,0,[(.085,.0),(.114,.013),(.116,.023),(.109,.032),(.097,.085),(.072,.105),(.064,.123),(.093,.133)],32)
spin(amberwick,0,0,.127,[(.058,0),(.073,.03),(.078,.057),(.059,.101),(.044,.185)],31)
for s in [-1,1]:
    tube(oxide,[(s*.076,0,.077),(s*.112,0,.117),(s*.113,0,.268),(s*.087,0,.321),(s*.049,0,.331)],.014,9)
    ring(iron,s*.107,0,.319,.021,.004,14,6,(0,H,0))
    for t in [-1,1]:
        tube(ferrule,[(s*.049,.041*t,.12),(s*.078,.052*t,.16),(s*.055,.053*t,.254),(s*.039,.04*t,.331)],.004,6)
    cyl(oak,s*.099,.027,.068,.014,.061,12,(H,0,0))
spin(iron,0,0,.306,[(.092,0),(.099,.012),(.094,.018),(.062,.034),(.058,.079),(.069,.092),(.061,.108),(.027,.119)],29)
for j in range(18):
    t=tau*j/18
    cyl(black,.059*sin(t),.059*cos(t),.366,.005,.027,8)
ring(brass,0,0,.42,.024,.004,20,6,(H,0,0))
tube(iron,[(.108*cos(i*pi/24),-.002-.045*sin(i*pi/24),.319+.231*sin(i*pi/24))for i in range(25)],.006,6)
for j in range(16):
    a=pi*(j/15-.5)
    box(peat,.084*sin(a),-.084*cos(a),.212,.021,.007,.172,.001,(0,0,a))
finish(19)

begin('deckbags27','舱底 · 叠放的雨布和缆桩')
for i in range(3):cloth(sandcloth if i==0 else grey,.005,0,.047+i*.109,.866,.636,.166,i,.011)
for x in [-.26,.27]:
    tube(gum,[(x,-.22,.012),(x,-.338,.121),(x,-.329,.313),(x,-.217,.407),(x,-.11,.421),(x,.181,.423),(x,.305,.358),(x,.334,.241),(x,.329,.094),(x,.199,.011)],.016,7)
    box(oxide,x,.338,.217,.061,.023,.088,.006)
    box(wood,x,.347,.217,.041,.024,.066,.004)
reel(0,.05,.46,.234,3,.019)
rod(bamboo,(-.429,.133,.488),(.412,-.132,.482),.034)
for i in range(3):ring(hemp,-.214+.017*i,.072,.499,.04,.009,15,4,(0,H,-.274))
finish(16)

# Figures for other vessels. Their seat is the origin. Lower legs hang
# down between the thwarts. The near player boat uses the full IK rig.
face=mat('风吹过的皮肤',0xa77053,.81)
lipshade=mat('嘴角',0x623723,.88)
clothA=mat('行军棉布',0x8e824f,.94,0,2)
clothB=mat('染过的军衣',0x6d6b4d,.95,0,2)
clothC=mat('青布罩衣',0x565b5d,.95,0,2)
puttee=mat('裹腿',0x7f755c,.95,0,2)
def fold27(ma,a,b,r0,r1,seed=0):
    a=Vector(a);b=Vector(b)
    delta=b-a;along=delta.normalized()
    u=along.orthogonal().normalized();v=along.cross(u)
    verts=[];polys=[];n=13
    for k in range(9):
        t=k/8;center=a+delta*t
        base=(1-t)*r0+t*r1
        base*=[.81,.982,1.079,.963,1.041,.94,.985,.93,.75][k]
        for j in range(n):
            theta=tau*j/n
            w=base*(1+.033*sin(theta*3.8+seed+5*t)+.046*cos(5*theta+seed))
            pt=center+u*(w*sin(theta))+v*(.88*w*cos(theta))+along*(.007*sin(theta+seed+k*.39))
            verts.append(tuple(pt))
            if k>0:
                m=k*n+j;h=k*n+(j+1)%n
                polys.append((m-n,m,h,h-n))
    polys.extend([tuple(range(n)),tuple(reversed(range(8*n,9*n)))])
    mesh(verts,polys,ma,(0,0,0),soft=True)
def shiplad(index):
    ma=[clothA,clothB,clothA,clothC,clothB,clothA][index]
    worker=index==3
    lean=.061+.047*cos(index*2.71)
    bend=-.029-.123*(index%3)
    vy=.071+.017*sin(index*2.16)
    spin(ma,0,0,vy,[(.172,-.054),(.195,.013),(.193,.054),(.171,.085),(.168,.134),(.186,.152),(.172,.191),(.19,.252),(.196,.343),(.222,.385),(.201,.421),(.112,.456),(.086,.477)],19,(bend,0,0),.681)
    for j in range(5):cyl(gum,0,.121-.284*sin(bend),.212+j*.065,.011,.017,8,(H,0,0))
    spin(ma,0,-.461*sin(bend),.542,[(.083,-.059),(.092,.012),(.085,.026)],15)
    # Pack and a blanket lashed over its top.
    box(grey,.003,-.184-.264*sin(bend),.322,.28,.182,.306,.029,(bend,0,0),seg=2)
    cyl(linen,0,-.191-.315*sin(bend),.463,.071,.438,14,(0,H,0))
    for s in [-1,1]:
        cyl(leather,s*.136,-.191-.315*sin(bend),.463,.075,.036,14,(0,H,0))
        rod(gum,(s*.118,-.087,.499),(s*.077,.075,.196),.018,6)
        # Breeches, leg wraps, boot, knee crease.
        k=(.126*s,.362-.078*sin(index*2+s),.101-.031*cos(index*4.19+s))
        foot=(.117*s,k[1]-.067-.059*s*sin(index*1.71),-.297)
        fold27(ma,(s*.095,0,.076),k,.104,.081,index)
        ellipse(ma,*k,.086,.087,.085,None,10,6)
        fold27(puttee,k,foot,.071,.058)
        for j in range(4):
            p=Vector(foot).lerp(Vector(k),.13+.156*j)
            cyl(puttee,*p,.069,.033,8)
        ellipse(black,foot[0],foot[1]+.049,foot[2]-.014,.069,.132,.055,None,9,5)
        # Vary whether a man braces the rail, his pack or the sling.
        e=(s*.241,.114-bend*.18,.211+.022*cos(index+s))
        if worker:e=(s*.232,.071,.271)
        hand=(-.078,.334,.196+.014*index) if s<0 else (.211,.271,.334+.013*index)
        if index==2 and s>0:hand=(.219,.241,.496)
        if index==1 and s<0:hand=(-.252,.381,.083)
        if worker:hand=(s*.164,.32,.271)
        start=(s*.186,-.359*sin(bend),.437)
        fold27(ma,start,e,.081,.073,index+2)
        ellipse(ma,*start,.08,.082,.081,None,9,5)
        ellipse(ma,*e,.072,.073,.071,None,9,5)
        fold27(ma,e,hand,.074,.052,index+4)
        ellipse(face,*hand,.044,.062,.038,None,13,7)
        for c in range(4):ellipse(face,hand[0]+s*.021,hand[1]+.029,hand[2]+.014*c-.022,.024,.034,.009,(s*.214,.014,0),7,4)
        if not worker:box(gum,.093*s,.106,.196,.13,.076,.101,.012)
    Z=-.493*sin(bend);H0=.637+.016*cos(index*1.712)
    cyl(face,0,Z,H0-.109,.061,.15,12)
    spin(face,0,Z,H0,[(.041,-.083),(.065,-.053),(.072,-.025),(.077,-.008),(.081,.024),(.077,.049),(.076,.074),(.051,.106)],19,(lean,0,0),1.181)
    for s in [-1,1]:
        ellipse(face,s*.082,Z,H0-.005,.017,.016,.031,None,7,5)
        rod(coal,(.012*s,Z+.088,H0+.027),(.053*s,Z+.068,H0+.028),.006,5)
        ellipse(coal,s*.031,Z+.081,H0+.009,.014,.006,.004,None,7,4)
    rod(lipshade,(-.024,Z+.068,H0-.04),(.024,Z+.068,H0-.04),.004,5)
    ellipse(face,0,Z+.091,H0-.008,.014,.021,.027,None,8,5)
    cap=clothC if worker else ma
    spin(cap,.002,Z,H0+.068,[(.088,-.024),(.098,-.013),(.109,.026),(.076,.059),(.018,.072)],14,(lean,0,0),1.13)
    ellipse(cap,0,Z+.096,H0+.056,.101,.074,.012,(lean,0,0),12,5)
    if not worker:
        ellipse(bronzed,0,Z+.117,H0+.081,.011,.006,.012,None,6,4)
        v=(.22+.047*cos(index*1.46),.114,.866)
        a=(.145,.358,-.19)
        rod(wood,a,(v[0]+.034,v[1]+.06,v[2]-.21),.035,9)
        rod(iron,(v[0]+.034,v[1]+.06,v[2]-.215),(v[0]-.025,v[1]-.044,v[2]+.142),.013,8)
        rod(gum,(v[0]+.052,v[1]+.024,.514),a,.011,6)
    else:
        rod(oak,(-.296,.346,.228),(.32,.319,.263),.031,9)
for i in range(6):
    begin('deck'+str(i)+'27','渡江 · 同船第'+str(i+1)+'人')
    shiplad(i)
    finish(10)
