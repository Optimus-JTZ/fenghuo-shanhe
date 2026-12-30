"""Luodian, 1937. Street props for atelier31, dimensions in metres.
Positive z faces the visitor. The skiff rests on the bottom of its keel.
"""
def build_luo31():
    rnd=random.Random(370823)
    pine=mat('杉木新茬',0xd0a367,.853,0,1)
    ashwood=mat('枣木芯',0x8a542b,.731,0,1)
    soaked=mat('湿樟木',0x54402e,.603,0,1)
    worm=mat('虫蛀旧板',0x866844,.882,0,1)
    seam=mat('油浸棕丝',0x3c3024,.771,0,2)
    chart=mat('桐油布图',0xd2b888,.724,0,2)
    wash=mat('草绿水色',0x597f73,.897)
    creek=mat('青墨',0x3c5655,.797)
    border=mat('茶褐线',0x896343,.835)
    graph=mat('铅粉',0x43413a,.439,.24)
    ruby=mat('漆皮铅笔',0x913828,.457,0,1)
    strap=mat('鞣革',0x64412c,.589)
    fix=mat('旧件包铜',0x896337,.491,.71)
    kernel=mat('晚稻',0xd0a251,.843)
    husk=mat('谷壳',0xc7aa76,.936,0,2)
    cane=mat('篾青',0x908048,.854,0,1)
    strip=mat('篾片',0xc49a58,.814,0,1)
    cable=mat('潮湿棉包线',0x342925,.567,0,2)
    copper=mat('剥开的红铜',0xc77545,.378,.798)
    sea=mat('老绿瓷',0x536d64,.41)
    bright=mat('刚磨过的黄铜',0xc99b52,.36,.802)
    medicine=mat('旧药单',0xc3a16f,.912)
    saffron=mat('菊花与干药片',0xc28f4e,.938)
    embers=mat('炭化断面',0x312621,.943,0,1)
    smoke=mat('灰褐旧漆',0x574032,.874,0,1)
    charcoal=mat('焦炭',0x24221d,.977)
    soot=mat('草木灰',0x877a6c,.982)

    def stud(x,z,y,r=.01):
        cyl(oxide,x,z,y,.016*r/.01,.01,13,(H,0,0))
        cyl(ferrule,x,z+.006,y,r,.015,6,(H,0,0))

    def bind(x,z,y,r,span,count,material,axis=2,wire=None,n=12):
        path=[]
        for k in range(count*n+1):
            a=k*tau/n
            q=span*(k/(count*n)-.5)
            u=r*cos(a)
            v=r*sin(a)
            path.append((x+u,z+v,y+q) if axis==2 else ((x+q,z+u,y+v) if axis==0 else (x+u,z+q,y+v)))
        tube(material,path,wire or .507*span/count,6,True)

    def page(x,z,h,w,d,tone,tilt=0):
        box(tone,x,z,h,w,d,.0019,.00033,(0,0,tilt))

    begin('oilmap31','罗店 · 小马的铅笔头和油布地图')
    # Iron-bound travelling table. Its worn tips project past the apron.
    for u in [-1,1]:
        for v in [-1,1]:
            x=.754*u
            z=.325*v
            box(oak,x,z,.397,.079,.085,.794,.007,seg=2)
            box(oxide,x,z,.048,.088,.091,.096,.004)
            stud(x,z+.045*v,.061)
            batten(ashwood,(x,z,.438),(x*.63,z,.746),.05,.069)
        box(worm,.753*u,0,.748,.079,.719,.123,.004)
        box(ashwood,0,.325*u,.749,1.581,.061,.108,.003)
        box(ashwood,.753*u,0,.198,.066,.724,.076,.005)
    box(oak,0,-.077,.203,1.597,.08,.079,.006)
    for j in range(6):
        box(wood if j%3 else nut,0,.143*(j-2.5),.818,1.774,.142,.062,.004,s=.939+.091*cos(j*2.67))
    for u in [-1,1]:
        for v in [-1,1]:
            box(fix,.828*u,.398*v,.85,.12,.067,.006,.002)
            box(fix,.833*u,.427*v,.82,.11,.011,.061,.003)
            box(fix,.885*u,.391*v,.82,.011,.081,.064,.002)
            for k in [-1,1]:
                cyl(brass,.832*u+.03*k,.397*v,.854,.007,.004,8)
                cyl(ferrule,.834*u+.027*k,.432*v,.814,.007,.01,8,(H,0,0))
    # The map is an original sketch, with raised fold ridges. All ink uses
    # the same surface equation so it remains in contact across the creases.
    def paperpoint(u,v,dy=0):
        ridge=.008*(1-abs(sin(4*pi*u)))**4+.007*(1-abs(sin(3*pi*v)))**4
        return (1.012*(u-.5)-.039,.642*(v-.5)-.043,.851+dy+ridge+.003*sin(29*u)*sin(11*v))
    mesh([paperpoint(i/56,j/42) for j in range(43) for i in range(57)],
         [(57*j+i,57*j+i+1,57*j+i+58,57*j+i+57) for i in range(56) for j in range(42)],chart,(0,0,0),None,1.,True)
    for side in [0,1]:
        for axis in [0,1]:
            vals=[paperpoint(t/48,side) if axis else paperpoint(side,t/48) for t in range(49)]
            v=[(x,z,h0) for x,z,h in vals for h0 in [h,.849]]
            f=[(2*j,2*j+1,2*j+3,2*j+2) for j in range(48)]
            mesh(v,[q[::-1] for q in f] if axis==side else f,border,(0,0,0))
    def mark(points,ma=graph,t=.0017):
        path=[]
        for a,b in zip(points,points[1:]):
            n=max(1,math.ceil(math.dist(a,b)*31))
            for j in range(n):
                path.append(paperpoint(a[0]+j*(b[0]-a[0])/n,a[1]+j*(b[1]-a[1])/n,.002))
        path.append(paperpoint(*points[-1],.002))
        tube(ma,path,t,4)
    mark([(.029,.04),(.971,.04),(.971,.96),(.029,.96),(.029,.04)],border,.0027)
    for j in range(1,8):
        u=.03+.1175*j
        mark([(u,.041),(u,.96)],border,.00086)
    for j in range(1,5):
        v=.043+.183*j
        mark([(.029,v),(.971,v)],border,.00085)
    river=[(.03,.698),(.116,.657),(.148,.528),(.298,.494),(.373,.311),(.54,.387),(.634,.201),(.797,.251),(.856,.132),(.971,.089)]
    mark(river,wash,.011)
    mark([(.355,.36),(.476,.597),(.447,.818),(.513,.958)],wash,.005)
    mark([(.449,.736),(.713,.759),(.836,.594),(.97,.575)],creek,.0037)
    mark([(.03,.22),(.262,.328),(.462,.283),(.734,.545),(.793,.84),(.872,.949)],graph,.0037)
    for u,v in [(.224,.663),(.52,.469),(.71,.331),(.651,.601),(.135,.216)]:
        for i in range(4):
            mark([(u+.027*i,v),(u+.027*i,v+.067)],border,.004)
    mark([(.142,.842),(.294,.765),(.329,.63),(.466,.583),(.597,.283),(.816,.318)],red,.0036)
    for u,v in [(.143,.843),(.47,.578),(.813,.319)]:
        mark([(u+.019*cos(j*tau/12),v+.031*sin(j*tau/12)) for j in range(13)],ruby,.0025)
    mark([(.872,.188),(.894,.061),(.916,.188),(.894,.149),(.872,.188)],ink,.0028)
    # Small, heavily sharpened pencil, with graphite, cedar and shavings.
    x=-.214
    z=.351
    h=.856
    spin(ruby,x,z,h,[(.006,-.043),(.006,.031),(.0056,.035)],6,(0,H,0))
    spin(pine,x+.034,z,h,[(.006,0),(.0019,.014)],11,(0,H,0))
    spin(graph,x+.048,z,h,[(.0019,0),(.00054,.004)],9,(0,H,0))
    cyl(graph,x-.043,z,h,.002,.002,9,(0,H,0))
    for i in range(7):
        a=i*.63
        tube(pine if i%3 else ruby,[(-.141+.016*i+.008*cos(a+.53*j),.334+.012*sin(a+.53*j),.851+.0012*j) for j in range(7)],.0019,4,True)
    # Oilcloth tube with leather ends, two bands and a sling.
    cyl(linen,-.707,0,.918,.069,.708,20,(H,0,0))
    for u in [-1,1]:
        cyl(strap,-.707,.316*u,.918,.074,.093,22,(H,0,0))
        cyl(bent,-.707,.35*u,.918,.077,.017,22,(H,0,0))
        ring(fix,-.637,.253*u,.928,.025,.005,14,5,(0,H,0))
        bind(-.707,.243*u,.918,.071,.03,4,twist,1)
    tube(strap,[(-.64,.253,.924),(-.599,.139,.883),(-.582,.035,.859),(-.591,-.139,.862),(-.643,-.258,.921)],.011,6,True)
    cloth(celadon,.651,-.136,.865,.288,.351,.107,3,.002)
    for x in [.583,.715]:
        tube(strap,[(x,-.307,.869),(x,-.259,.935),(x,-.136,.978),(x,-.041,.937),(x,.039,.868)],.012,6)
        box(bent,x,-.012,.921,.044,.04,.009,.002,(-.481,0,0))
    # Brass compass on the near end, ring and two-colour needle.
    x=.643
    z=.21
    spin(fix,x,z,.849,[(.062,0),(.068,.008),(.067,.035),(.061,.037)],26)
    cyl(ivory,x,z,.885,.059,.005,25)
    ring(brass,x,z,.887,.062,.005,24,6)
    ring(bent,x,z-.079,.869,.019,.004,16,5)
    for j in range(24):
        a=tau*j/24
        box(ink,x+.048*cos(a),z+.048*sin(a),.888,.013 if j%3==0 else .008,.002,.001,0,(0,0,a))
    for side in [-1,1]:
        mesh([(-.007,-.002,0),(.009*side,-.041*side,0),(.007,.002,0)],[(0,1,2) if side>0 else (0,2,1)],red if side>0 else ink,(x,z,.891))
    cyl(brass,x,z,.893,.006,.005,11)
    finish(18)

    def winnow(x,z,y,R,Y):
        cyl(strip,x,z,y+.009,R*.792,.018,26)
        for i in range(8):
            q=R*(.805+i*.026)
            ring(strip if i%3 else bark,x,z,y+Y*(i+.5)/8,q,Y*.068,28,5,None,1,.938)
        for j in range(20):
            a=j*tau/20
            rod(cane,(x+.811*R*cos(a),z+.762*R*sin(a),y+.01),(x+.999*R*cos(a),z+.934*R*sin(a),y+Y),.006,5)
        ring(bark,x,z,y+Y,R,.011,30,6,None,1,.938)

    def grain(x,z,y,r,count):
        cyl(husk,x,z,y-.008,.94*r,.018,21)
        for j in range(count):
            a=tau*rnd.random()
            v=r*math.sqrt(rnd.random())
            ellipse(kernel if j%3 else rice,x+v*cos(a),z+v*sin(a),y+.002,.009,.004,.003,(0,.06,a*1.93),n=6,steps=3)

    begin('ricefan31','稻场 · 木斗风车、手柄与接粮竹箕')
    # A four-legged trestle carries a transverse paddle fan. The front
    # bearing rests on an open cross, permitting a view into the drum.
    for q in [-1,1]:
        for s in [-1,1]:
            x=-.121+.643*q
            z=-.046+.322*s
            batten(ashwood,(x+.061*q,z+.042*s,.003),(x,z,1.039),.077,.082,.006)
            box(soaked,x+.055*q,z+.038*s,.054,.087,.092,.107,.005)
            stud(x,z+.04*s,.572,.014)
        box(oak,-.077,-.047+.317*q,.547,1.692,.076,.091,.005)
        box(worm,-.017,-.047+.316*q,1.066,1.84,.07,.089,.005)
        box(oak,-.127+.66*q,-.042,.204,.062,.746,.062,.005)
        batten(wood,(-.687,-.043+.317*q,.206),(-.243,-.043+.317*q,.549),.066,.051,.004)
    cx=-.568
    cz=-.052
    cy=.763
    for j in range(23):
        a=.757+(tau-1.514)*(j+.5)/23
        xx=cx+.414*cos(a)
        yy=cy+.414*sin(a)
        box(worm if j%3 else wood,xx,cz,yy,.088,.621,.026,.004,(0,H-a,0),s=.938+.084*sin(j*1.41))
    cyl(worm,cx,cz-.308,cy,.397,.031,28,(H,0,0))
    for u in [-1,1]:
        z=cz+.322*u
        ring(ashwood,cx,z,cy,.393,.037,37,7,(H,0,0))
        ring(oxide,cx,z,cy,.424,.014,38,5,(H,0,0))
        ring(pine,cx,z+.022*u,cy,.37,.009,31,5,(H,0,0))
        box(nut,cx,z,cy,.821,.046,.081,.006,(0,.273,0))
        box(nut,cx,z,cy,.807,.051,.084,.006,(0,H+.273,0))
        for j in range(12):
            a=tau*j/12
            cyl(iron,cx+.398*cos(a),z+.034*u,cy+.398*sin(a),.009,.022,9,(H,0,0))
    for j in range(6):
        a=j*tau/6+.284
        box(wood,cx+.213*cos(a),cz,cy+.213*sin(a),.31,.513,.031,.005,(0,-a,0),s=.964+.085*cos(j*4))
        for s in [-1,1]:
            batten(walnut,(cx,cz+.243*s,cy),(cx+.317*cos(a),cz+.243*s,cy+.317*sin(a)),.036,.033)
    cyl(ashwood,cx,cz,cy,.083,.655,18,(H,0,0))
    cyl(iron,cx,cz,cy,.033,.858,17,(H,0,0))
    cyl(fix,cx,.303,cy,.064,.055,14,(H,0,0))
    batten(oxide,(cx,.344,cy),(-.356,.344,.538),.046,.033,.004)
    stud(cx,.371,cy,.022)
    spin(wood,-.356,.341,.538,[(.019,0),(.032,.034),(.024,.068),(.027,.137),(.031,.15),(.02,.164)],16,(-H,0,0))
    cyl(ferrule,-.356,.51,.538,.013,.014,8,(H,0,0))
    # Timber blast duct and grain hopper. The funnel is hollow to the
    # shutter at its throat. Adjustable slide handle on the aisle side.
    for u in [-1,1]:
        for j in range(4):
            box(worm if j%2 else wood,.359,cz+.266*u,.636+.115*j,1.108,.031,.112,.005,s=.927+.084*cos(j))
        for xx in [-.077,.737]:
            box(oak,xx,cz+.292*u,.817,.053,.03,.513,.003)
            for h in [.58,.771,1.041]:stud(xx,cz+.312*u,h,.009)
    box(soaked,.311,cz,.586,1.048,.532,.038,.003)
    box(oak,.33,cz,1.045,1.22,.61,.042,.003)
    box(ashwood,.284,cz,1.109,.437,.389,.093,.005)
    box(worm,.284,.182,1.11,.261,.227,.027,.003)
    cyl(wood,.285,.276,1.09,.019,.19,12,(0,H,0))
    for j in range(5):
        h=1.19+.073*j
        w=.212+j*.054
        d=.154+j*.047
        for u in [-1,1]:
            box(wood,.284+w*u,cz,h,.028,2*d+.062,.091,.004,(0,.615*u,0),s=.938+.057*sin(j*4))
            box(pine,.284,cz+d*u,h,2*w+.048,.024,.092,.004,(-.573*u,0,0),s=.875+.066*cos(j*4))
            for q in [-1,1]:
                cyl(oxide,.284+(w-.016)*q,cz+(d+.012)*u,h,.006,.016,7,(H,0,0))
    box(soaked,.284,cz,1.184,.421,.296,.034)
    grain(.284,cz,1.211,.135,48)
    for u in [-1,1]:
        box(ashwood,.284,cz+.362*u,1.527,.992,.043,.043,.004)
        box(ashwood,.284+.464*u,cz,1.527,.046,.738,.043,.004)
        batten(oak,(.284+.202*u,cz+.214,1.152),(.284+.472*u,cz+.362,1.52),.044,.047)
    # Downward grain chute, replaceable slatted sieve, low round basket.
    box(wood,.227,.221,.423,.322,.467,.033,.003,(-.581,0,0))
    for q in [-1,1]:
        box(walnut,.227+.158*q,.244,.451,.024,.448,.076,.003,(-.581,0,0))
    for j in range(9):
        z=.13+j*.031
        rod(iron,(.085,z,.509-.66*(z-.13)),(.362,z,.509-.66*(z-.13)),.004,6)
    box(wood,.894,cz,.553,.258,.531,.028,.004,(0,.318,0))
    for u in [-1,1]:
        box(oak,.905,cz+.248*u,.596,.247,.03,.083,.004,(0,.318,0))
    winnow(.182,.217,0,.278,.131)
    grain(.182,.217,.088,.228,93)
    finish(18)

    def terminal(x,z,y):
        spin(enamel,x,z,y,[(.029,0),(.033,.008),(.033,.018),(.024,.022),(.021,.034),(.03,.041),(.028,.049),(.019,.057)],13)
        cyl(fix,x,z,y+.069,.014,.028,6)
        cyl(copper,x,z,y+.089,.008,.033,12)
        cyl(brass,x,z,y+.092,.018,.01,14)
        box(iron,x,z,y+.103,.002,.012,.002,0,(0,0,.58))

    begin('splice31','电线架 · 绞盘、瓷座和淋湿的接线头')
    for u in [-1,1]:
        x=.651*u
        for t in [-1,1]:
            z=.277*t
            box(soaked,x,z,.293,.083,.083,.586,.006)
            box(iron,x,z,.071,.089,.089,.142,.005)
            stud(x,z+.049*t,.081)
        box(ashwood,x,0,.179,.069,.675,.077,.006)
        box(worm,0,.281*u,.529,1.493,.068,.091,.005)
        batten(oak,(x,-.275,.529),(x,.275,.129),.044,.043)
    for j in range(6):
        box(oak if j%2 else wood,0,.117*(j-2.5),.605,1.537,.115,.059,.005,s=.935+.086*sin(j))
        box(worm,0,.086*(j-2.5),.235,1.402,.084,.043,.004)
    # Two timber cheeks and a bearing saddle supporting an open reel.
    x=.213
    z=-.034
    h=.951
    for u in [-1,1]:
        xx=x+.333*u
        for side in [-1,1]:
            batten(wood,(xx,z+.254*side,.635),(xx,z+.024*side,h),.061,.057)
            box(oxide,xx,z+.243*side,.659,.087,.112,.034,.003)
            cyl(ferrule,xx,z+.271*side,.682,.009,.015,7)
        box(nut,xx,z,h,.076,.146,.124,.009)
        cyl(iron,xx,z,h,.049,.128,16,(0,H,0))
        cyl(brass,xx+u*.07,z,h,.028,.022,14,(0,H,0))
    cyl(steel,x+.026,z,h,.021,.937,18,(0,H,0))
    cyl(oak,x,z,h,.163,.553,23,(0,H,0))
    cyl(cable,x,z,h,.216,.479,28,(0,H,0))
    for u in [-1,1]:
        xx=x+.26*u
        for j in range(9):
            zz=.061*(j-4)
            waist=2*math.sqrt(.277**2-zz**2)
            box(worm if j%3 else wood,xx,z+zz,h,.029,.059,waist,.006,s=.889+.102*cos(j))
        ring(iron,xx,z,h,.277,.015,34,7,(0,H,0))
        cyl(oxide,xx+.017*u,z,h,.081,.028,17,(0,H,0))
        for i in range(6):
            a=i*tau/6+.21
            batten(oxide,(xx+.02*u,z,h),(xx+.02*u,z+.266*cos(a),h+.266*sin(a)),.024,.033)
            cyl(fix,xx+.038*u,z+.227*cos(a),h+.227*sin(a),.011,.019,8,(0,H,0))
    path=[]
    for j in range(513):
        t=j/512
        a=16*t*tau
        path.append((x+.217-.434*t,z+.227*cos(a),h-.227*sin(a)))
    path.extend([(-.008,.202,.839),(-.033,.216,.703),(-.09,.239,.661),(-.187,.21,.647),(-.255,.078,.682),(-.31,-.047,.805)])
    tube(cable,path,.0138,8,True)
    for i in range(11):
        xx=x+.202-.041*i
        a0=.677*cos(i*.81)
        tube(seam,[(xx-.004*j,z+.239*cos(a0+j*.143),h-.239*sin(a0+j*.143)) for j in range(8)],.0023,4)
    batten(oxide,(.671,z,h),(.671,.118,.775),.057,.042,.004)
    cyl(iron,.681,z,h,.042,.044,10,(0,H,0))
    spin(nut,.673,.118,.775,[(.021,0),(.026,.02),(.021,.064),(.026,.117),(.021,.134)],16,(0,H,0))
    cyl(steel,.815,.118,.775,.017,.015,8,(0,H,0))
    # Porcelain binding posts, cloth-insulated wire and exposed copper tails.
    box(ashwood,-.452,-.096,.688,.453,.249,.111,.011)
    box(black,-.452,-.096,.747,.438,.237,.014,.006)
    for i in range(4):
        xx=-.613+.107*i
        for u in [-1,1]:terminal(xx,-.096+u*.055,.754)
        tube(copper,[(xx,-.146,.83),(xx-.012,-.107,.855),(xx-.013,-.082,.855),(xx,-.04,.83)],.0038,5)
        box(brass,xx,.031,.696,.058,.005,.023,.001)
        for k in range(i+1):
            box(ink,xx-.018+.011*k,.035,.696,.004,.002,.014,0)
    tube(cable,[(-.612,-.155,.83),(-.712,-.197,.783),(-.73,-.237,.645),(-.612,-.31,.645),(-.256,-.32,.647),(-.171,-.365,.593),(-.169,-.372,.302),(-.08,-.249,.266),(.039,-.133,.308)],.009,6,True)
    tube(copper,[(-.309,-.043,.805),(-.309,-.052,.841),(-.28,-.065,.86),(-.275,-.079,.838),(-.297,-.083,.831)],.004,6,True)
    # Flat-nosed pliers and a pair of stranded offcuts.
    for u in [-1,1]:
        rod(black,(-.671,.167+.049*u,.649),(-.537,.167+.016*u,.649),.013,11)
        batten(steel,(-.551,.167+.02*u,.648),(-.413,.167-.013*u,.648),.014,.012,.001)
        box(iron,-.415,.167-.009*u,.648,.046,.014,.016,.002)
    cyl(oxide,-.474,.167,.656,.014,.016,10)
    for i in range(2):
        zz=.247+i*.041
        rod(cable,(-.589,zz,.644),(-.37,zz,.644),.009,9)
        for u in [-1,0,1]:
            tube(copper,[(-.375,zz,.644),(-.337,zz+.003*u,.642),(-.304,zz+.01*u,.642)],.002,5,True)
    # A few wet loops hang from the lower peg.
    box(wood,.438,.277,.477,.069,.05,.126,.004)
    cyl(wood,.438,.223,.451,.02,.357,14,(H,0,0))
    for i in range(6):
        ring(cable,.438,.167+i*.026,.356,.144,.011,23,6,(H,0,0),1.05,.724)
    strapped_box(-.404,-.012,.252,.413,.356,.208,oak,True)
    finish(18)

    def creel(x,z,y,r,h):
        n=20
        def point(a,t,w):
            R=(.673+.317*math.sin(t*pi)**.723+.037*t)*r+w
            return (x+R*cos(a),z+R*sin(a),y+h*t)
        cyl(bark,x,z,y+.012,r*.694,.024,n)
        for j in range(12):
            v=[]
            for k in range(n+1):
                a=tau*k/n
                for t in [(j+.011)/12,(j+.94)/12]:
                    v.append(point(a,t,.003*(-1)**(k+j)))
            polys=[(2*i,2*i+2,2*i+3,2*i+1) for i in range(n)]
            mesh(v,polys,strip if j%4 else cane,(0,0,0),None,.908+.103*sin(j),True)
            mesh(v,[p[::-1] for p in polys],worm,(0,0,0),None,.863,True)
        for j in range(n):
            a=j*tau/n
            tube(cane if j%3 else bark,[point(a,k/12,.005*(-1)**(k+j+1)) for k in range(13)],.006,4,True)
        ring(bark,x,z,y+h,.709*r,.013,n,6)
        ring(strip,x,z,y+h-.019,.784*r,.008,n,5)
        tube(cane,[(x+.709*r*cos(a*pi/18),z,y+h+.89*r*sin(a*pi/18)) for a in range(19)],.01,6,True)
        for u in [-1,1]:
            bind(x+.705*r*u,z,y+h,.014,.071,6,twist,2,n=9)

    begin('basketboat31','河汊 · 竹篓、卷席与短桨小划子')
    # A shallow river hull with a broad stern and narrow, upswept bow.
    # Both the inner planks and their outer skins follow the changing chine.
    def beam31(t):
        return .657*(1-.831*t*t-.092*t**3+.012*cos(7*t))
    def sheer(t):
        return .507+.242*t*t+.079*t
    def floor31(t):
        return .044+.163*t*t
    def shell(t,k,u,inner=0):
        X=[0,.562,.737,.844,.936,1][k]
        Y=[0,.091,.266,.533,.771,1][k]
        x=max(0,beam31(t)*X-inner*.019)
        h=floor31(t)*(1-Y)+sheer(t)*Y+inner*.023*(1-Y)
        return (u*x,2.508*t,h)
    for u in [-1,1]:
        for k in range(5):
            for inner in [0,1]:
                verts=[]
                polys=[]
                for i in range(39):
                    t=i/19-1
                    verts.extend([shell(t,k,u,inner),shell(t,k+1,u,inner)])
                    if i:
                        j=2*i
                        f=(j-2,j,j+1,j-1)
                        polys.append(f if (u>0)!=bool(inner) else f[::-1])
                tone=(wood if k%2 else worm) if inner else (ashwood if k>1 else soaked)
                mesh(verts,polys,tone,(0,0,0),None,.853+.099*sin(k*2.73),True)
            tube(seam,[shell(i/19-1,k+1,u) for i in range(39)],.0063,5)
        tube(soaked,[shell(i/19-1,5,u) for i in range(39)],.029,8,True)
        tube(pine,[(beam31(t)*u,t*2.508,sheer(t)+.023) for t in (i/19-1 for i in range(39))],.006,5)
        for i in range(22):
            t=i/11-.977
            cyl(iron,*shell(t,5,u),.007,.063,8)
    # Solid ends, a broad transom and the keel strip.
    for t in [-1,1]:
        verts=[shell(t,k,-1) for k in range(5,-1,-1)]+[shell(t,k,1) for k in range(1,6)]
        f=tuple(range(len(verts)))
        mesh(verts,[f if t<0 else f[::-1]],oak,(0,0,0))
        mesh(verts,[f if t>0 else f[::-1]],oak,(0,-.014*t,0))
        w=beam31(t)
        box(soaked,0,t*2.501,sheer(t),w*2+.043,.058,.061,.006)
        if t==1:
            batten(ashwood,(0,2.497,.186),(0,2.529,.919),.059,.062,.004)
            bind(0,2.523,.842,.044,.092,7,twist)
    for i in range(18):
        t=i/9-1
        batten(soaked,(0,2.508*t,floor31(t)-.017),(0,2.508*(t+1/9),floor31(t+1/9)-.017),.053,.054)
    for i in range(15):
        t=(i-7)*.128
        path=[shell(t,k,-1,1) for k in range(5,-1,-1)]+[shell(t,k,1,1) for k in range(1,6)]
        tube(oak,path,.024,7,True)
    for k in range(7):
        v=[]
        f=[]
        for j in range(23):
            t=.063*(j-11)
            for q in [-.48,.48]:
                v.append((.189*beam31(t)*(k-3+q),2.508*t,.232))
            if j:f.append((2*j-2,2*j-1,2*j+1,2*j))
        mesh(v,f,worm if k%2 else oak,(0,0,0),None,.91+.07*sin(k))
    for t in [-.613,-.332,0,.332,.613]:
        box(ashwood,0,t*2.508,.193,beam31(t)*1.375,.076,.076,.005)
    for t in [-.51,.51]:
        box(worm,0,t*2.508,.489,beam31(t)*1.926,.242,.048,.006)
        for u in [-1,1]:
            box(oak,u*beam31(t)*.751,t*2.508,.348,.061,.159,.242,.006)
            cyl(oxide,u*beam31(t)*.74,t*2.508,.514,.009,.009,9)
    creel(-.217,.143,.232,.196,.346)
    creel(.213,-.211,.232,.176,.294)
    # Rolled reed mat. Light and dark reed tips are visible at both ends.
    cyl(straw,-.029,-1.28,.609,.096,.746,27,(0,H,0))
    for i in range(31):
        a=tau*i/31
        rod(cane if i%4 else strip,(-.4,-1.28+.095*cos(a),.609+.095*sin(a)),(.342,-1.28+.095*cos(a),.609+.095*sin(a)),.005,5)
    for k in [-1,1]:
        bind(-.028+.217*k,-1.28,.609,.102,.04,4,twist,0,n=17)
        for j in range(4):
            ring(bark,-.029+.374*k,-1.28,.609,.023+j*.018,.0038,19,5,(0,H,0))
    # The short scull lies along the starboard side on two pegged rests.
    def paddle(z):
        return .629+.076*z
    for z in [-.746,.587]:
        box(oak,.516,z,paddle(z)-.067,.241,.063,.071,.005)
        box(worm,.598,z,.531,.051,.068,.163,.005)
        cyl(wood,.416,z,paddle(z)-.011,.021,.135,13)
        cyl(wood,.52,z,paddle(z)-.011,.021,.135,13)
    rod(ashwood,(.468,-1.03,paddle(-1.03)),(.468,.958,paddle(.958)),.033,17)
    tube(twist,[(.468+.035*cos(tau*i/12),-.994+.143*i/132,paddle(-.994+.143*i/132)+.035*sin(tau*i/12)) for i in range(133)],.006,5)
    cyl(wood,.468,-1.032,paddle(-1.032),.022,.156,13,(0,H,0))
    verts=[]
    fs=[]
    for i,(z,w,h) in enumerate([(.737,.034,.026),(.972,.054,.021),(1.318,.089,.017),(1.656,.088,.014),(1.716,.065,.009)]):
        for dx,dy in [(-1,0),(0,-1),(1,0),(0,1)]:
            verts.append((.468+w*dx,z,paddle(z)+h*dy))
        if i:
            for k in range(4):
                a=(i-1)*4+k
                b=(i-1)*4+(k+1)%4
                fs.append((a,a+4,b+4,b))
    fs.extend([tuple(range(4)),tuple(reversed(range(16,20)))])
    mesh(verts,fs,wood,(0,0,0))
    # Painter and bow mooring eye.
    ring(oxide,0,2.408,.677,.052,.012,18,6,(H,0,0))
    rod(oxide,(0,2.421,.678),(0,2.533,.678),.015,10)
    for k in range(3):
        ring(twist,-.158,1.268,.525+.022*k,.148,.012,24,6,None,1,.719)
    tube(twist,[(-.26,1.334,.567),(-.297,1.397,.531),(-.287,1.66,.421),(-.176,1.914,.336),(-.089,2.226,.463),(0,2.389,.671)],.011,6)
    finish(18)

    def key31(x,z,h,a,L,i):
        def pt(u,v,d=0):
            return (x+u*cos(a)-v*sin(a),z+u*sin(a)+v*cos(a),h+d)
        ma=bright if i%2 else brass
        ring(ma,x,z,h,.018,.004,17,6,None,1.12,.945)
        rod(ma,pt(.02,0),pt(L,0),.0055,12)
        for u in [.03,.037,L-.039,L-.007]:
            rod(fix,pt(u,0),pt(u+.003,0),.0079,12)
        box(ma,*pt(L-.021,.006),.028,.016,.008,.001,(0,0,a))
        for j in range(3):
            d=.009+.004*((i+j)%3)
            box(ma,*pt(L-.03+j*.009,.013+d*.5),.006,d,.008,.001,(0,0,a))
        rod(ink,pt(L-.001,0),pt(L+.0008,0),.0036,9)

    def ledger(x,z,h):
        # The two paper blocks meet a thread-sewn spine. A red bookplate
        # and vertical rules show through the gaps in the handwritten entries.
        for u in [-1,1]:
            xx=x+.122*u
            box(leaf,xx,z,h+.005,.248,.356,.009,.002)
            for j in range(13):
                page(xx+u*.001*(j%2),z,h+.011+.002*j,.241,.342,iv if j%4 else paper,.011*cos(j))
            a=h+.0367
            for j in range(12):
                v=xx+.019*(j-5.5)
                box(ruby,v,z,a,.001,.294,.00064,0)
                if j==11:continue
                n=(j*7+5*u)%16 if u>0 or j>3 else 0
                for i in range(n):
                    dx=rnd.uniform(.003,.008)
                    box(ink,v+.009,z-.086+.012*i,a+.00057,dx,.006,.0009,0,(0,0,.21*sin(i*j)))
                    if i%3==0:box(ink,v+.01,z-.081+.012*i,a+.00082,.011,.001,.00091,0)
            for v in [-.148,-.114,.118,.147]:
                box(ruby,xx,z+v,a,.21,.001,.00067,0)
            for i in range(8):
                box(ink,xx-.071+.019*i,z-.129,a+.0008,.006,.009,.001,0)
            xx+=.025*u
            ring(red,xx,z+.069,a+.001,.027,.0018,22,5)
            ring(red,xx,z+.069,a+.001,.022,.0012,19,5)
            for i in range(3):
                box(red,xx+.009*(i-1),z+.068,a+.001,.004,.019,.001,0)
        cyl(nut,x,z,h+.032,.005,.343,10,(H,0,0))
        for k in range(6):
            ring(cord,x,z-.146+k*.058,h+.032,.006,.0014,10,4,(H,0,0))

    def jar31(x,z,y,r,h,ma):
        spin(ma,x,z,y,[(.694*r,0),(.731*r,.06*h),(.748*r,.133*h),(.986*r,.347*h),(r,.736*h),(.903*r,.81*h),(.617*r,.877*h),(.617*r,.962*h),(.674*r,h)],21)
        ring(indigo,x,z,y+.747*h,r*.986,.003,22,5)
        spin(china,x,z,y+h,[(r*.695,0),(.737*r,.009),(.616*r,.02),(.184*r,.026),(.117*r,.034),(.21*r,.044)],21)
        box(paper,x,z+r,y+.511*h,r*.571,.004,h*.474,.001)
        for k in range(3):
            box(ink,x,z+r+.002,y+h*(.657-.138*k),.016,.003,.011,.0004)
            box(ruby,x,z+r+.002,y+h*(.611-.138*k),.022,.003,.003,.0004)

    begin('keybook31','仁和药铺 · 铜钥匙串与门板上的名册')
    for u in [-1,1]:
        x=.661*u
        for q in [-1,1]:
            batten(soaked,(x,.342*q,.031),(x,-.284*q,.729),.069,.083,.005)
            box(ashwood,x,.335*q,.046,.088,.101,.092,.005)
        box(wood,x,0,.721,.129,.78,.08,.007)
        box(worm,x,0,.179,.051,.567,.051,.004)
        cyl(iron,x,0,.413,.021,.136,12,(0,H,0))
    box(ashwood,0,-.093,.268,1.488,.061,.082,.005)
    for x in [-.672,.672]:box(oak,x,-.056,.243,.089,.172,.071,.005)
    for i in range(6):
        box(worm if i%2 else oak,0,.134*(i-2.5),.786,1.87,.132,.053,.004,s=.889+.14*cos(i*.71))
    # The door's remaining stiles, hinge leaves, iron keeper and nail heads.
    for side in [-1,1]:
        box(ashwood,0,.387*side,.822,1.886,.071,.037,.005)
        box(nut,.901*side,0,.819,.086,.772,.047,.006)
        box(iron,.686*side,-.32,.827,.083,.187,.03,.004)
        cyl(oxide,.687*side,-.413,.838,.023,.163,15,(0,H,0))
        for z in [-.359,-.309,-.263]:
            cyl(ferrule,.685*side,z,.845,.009,.009,8)
    box(iron,.668,.362,.844,.179,.095,.013,.004)
    for i in [-1,1]:
        cyl(oxide,.67+.065*i,.366,.854,.009,.014,8)
    ring(iron,.673,.367,.866,.043,.008,18,6,(H,0,0))
    box(oxide,.674,.363,.851,.028,.044,.041,.006)
    ledger(-.354,.031,.813)
    jar31(.59,-.103,.813,.113,.242,sea)
    jar31(.773,.093,.813,.071,.158,china)
    paperbook(-.723,-.051,.814,-.017,burgundy)
    paperbook(-.723,-.051,.84,.037,leaf)
    # Inkstone with a worn hollow, seal paste and brush.
    box(coal,-.714,.197,.827,.157,.11,.028,.009,seg=2)
    ellipse(ink,-.719,.197,.84,.059,.041,.006,n=16,steps=6)
    cyl(bamboo,-.369,.274,.825,.008,.286,13,(0,H,0))
    cyl(iron,-.516,.274,.825,.01,.031,13,(0,H,0))
    spin(ink,-.545,.274,.825,[(.0012,-.028),(.008,.002),(.007,.021)],12,(0,H,0))
    cyl(oxide,.491,.204,.826,.051,.026,17)
    ring(bent,.491,.204,.841,.047,.005,22,6)
    cyl(red,.491,.204,.84,.043,.005,17)
    box(walnut,.623,.184,.836,.054,.056,.045,.005)
    spin(ashwood,.623,.184,.859,[(.025,0),(.009,.023),(.019,.052),(.012,.068)],16)
    finish(18)

    # The entire return bundle follows the exact keybook31 transform.
    # Preserve the height above ground, including in the packed mesh.
    begin('returnedkeys31','仁和药铺 · 三把铜钥匙和褪色红绳')
    fadedred=mat('褪色红棉线',0xad5841,.932,0,2)
    x=.206
    z=.034
    ring(fix,x,z,.826,.068,.0054,29,7)
    for i,(a,length) in enumerate([(-1.014,.113),(0,.169),(1.049,.126)]):
        key31(x+.068*cos(a),z+.068*sin(a),.819+.0008*(i%2),a,length,i)
    bind(.336,.034,.821,.0068,.031,7,fadedred,0,n=11)
    tube(fadedred,[(.325,.034,.828),(.343,.057,.817),(.328,.084,.817),(.348,.106,.817),(.367,.097,.817)],.0023,6,True)
    box(strip,.052,.033,.819,.149,.061,.012,.005)
    cyl(coal,.106,.035,.825,.005,.004,10)
    tube(fadedred,[(.106,.035,.828),(.127,.017,.83),(.143,.014,.833),(.151,.042,.828),(.133,.053,.83),(.106,.035,.828)],.003,5)
    # Incised 仁和 on the key tag, read from right to left.
    strokes=[[(.064,.016),(.052,.033)],[(.058,.025),(.058,.053)],[(.071,.021),(.088,.021)],[(.066,.049),(.092,.049)],
             [(-.007,.022),(.014,.017)],[(.003,.019),(.003,.052)],[(-.01,.032),(.015,.032)],[(-.008,.048),(.003,.032),(.013,.044)],
             [(.019,.026),(.02,.048),(.036,.048),(.036,.026),(.019,.026)]]
    for pts in strokes:tube(ink,[(u,v,.825) for u,v in pts],.0015,4,True)
    finish(18)

    def drawer(x,z,h,variant,openbox=False):
        ma=smoke if variant%5==0 else (ashwood if variant%2 else walnut)
        if openbox:
            box(worm,x,z-.136,h-.061,.181,.278,.018,.002)
            for s in [-1,1]:
                box(worm,x+s*.086,z-.132,h,.012,.257,.104,.002)
            box(worm,x,z-.267,h,.177,.018,.108,.003)
            box(medicine,x,z-.129,h-.038,.159,.239,.014,.002)
        box(ma,x,z,h,.192,.028,.14,.005,s=.831+.162*cos(.67*variant))
        box(nut if variant%3 else smoke,x,z+.013,h,.157,.009,.114,.004,s=.869+.156*sin(variant))
        # A little handwritten paper slip above each pull.
        box(medicine,x,z+.018,h+.031,.084,.002,.029,.001,(0,.026*cos(variant),0))
        for j in range(3):
            xx=x+(j-1)*.021
            box(ink,xx,z+.02,h+.031,.005,.002,.016,.0005,(0,.24*sin(variant*3+j),0))
            box(ink,xx,z+.02,h+.03+.004*cos(j*2+variant),.015,.002,.003,0)
        cyl(fix,x,z+.025,h-.017,.017,.015,8,(H,0,0))
        cyl(brass,x,z+.036,h-.017,.009,.012,10,(H,0,0))
        ring(brass,x,z+.036,h-.034,.018,.0037,12,5,(H,0,0),1.22,1)

    begin('shutter31','仁和药铺 · 砸下的排门与熏黑的药屉')
    # An unevenly burnt cabinet. Each empty mortise is a real opening.
    for x in [-1.029,-.653,-.241,.298]:
        for z in [-.382,-.003]:
            box(soaked,x,z,.092,.088,.084,.184,.006)
            box(smoke,x,z,.028,.098,.097,.053,.005)
    box(walnut,-.368,-.191,.166,1.557,.493,.123,.009)
    for j in range(7):
        x=-.989+.207*j
        n=5 if j<4 else 4
        high=.226+.164*n
        box(embers if j>3 else smoke,x,-.408,.5*(high+.19),.206,.038,high-.187,.003)
        for k in range(n):
            h=.307+.164*k
            box(soaked,x,-.185,h-.079,.211,.426,.016,.002)
            if (j,k) in [(0,2),(2,1),(1,4),(3,3),(5,2),(6,3),(6,1)]:continue
            opened=(j,k) in [(1,1),(3,0),(0,3)]
            drawer(x,.191 if opened else .032,h,j*5+k,opened)
        if j==0:
            box(smoke,x-.104,-.193,.641,.031,.439,.856,.004)
        box(embers if j>2 else ashwood,x+.104,-.193,(.189+high)*.5,.017,.431,high-.178,.003)
        box(embers if j>3 else walnut,x,-.178,high,.206,.49,.044,.005)
    # Broken backboard above the counter. Black root, open split, pale ash.
    for i in range(16):
        x=-1.041+.088*i
        base=1.038 if i<9 else .883
        h=(.233+.077*sin(i*.66)) if i<8 else (.119+.081*cos(i))
        box(embers,x,-.391,base+.5*h,.086,.051,h,.003)
        for j in range(5):
            dx=-.033+j*.016
            tip=min(1.395,base+h+rnd.uniform(.009,.088))
            verts=[(-.008,-.026,0),(.008,-.026,0),(.008,.026,0),(-.008,.026,0),(.009*cos(j*8),-.009,tip-base-h+.019)]
            mesh(verts,[(3,2,1,0),(0,1,4),(1,2,4),(2,3,4),(3,0,4)],charcoal if (i+j)%3 else soot,(x+dx,-.389,base+h-.019))
    box(smoke,-.676,-.143,1.067,.879,.552,.038,.005)
    box(embers,.066,-.123,.924,.69,.613,.053,.006)
    for j in range(48):
        x=-1.041+j*.029
        y=1.084 if x<-.25 else .951
        box(soot if j%4==0 else charcoal,x,-.272+.143*cos(j*2.58),y+.004,.028,.056,.016,.003,(0,.134,sin(j*3.6)))
    # A section of the slatted shopfront has fallen over the counter.
    # The rear end rests on the remaining ledge. Two cleats hold it together.
    x0=.374
    z0=.06
    rise=.947
    run=.731
    theta=math.atan2(rise,run)
    length=math.hypot(run,rise)
    for j in range(5):
        z=z0+j*.105
        x=x0+run*.5
        h=.042+rise*.5
        box(embers if j<2 else (smoke if j==2 else worm),x,z,h,length,.101,.057,.005,(0,theta,0),s=.866+.098*sin(j*2.89))
        if j>=3:
            tube(embers,[(x0+run*k/12+.021,z+.015*sin(k*2.8),.063+rise*(1-k/12)) for k in range(7)],.004,4)
    for v in [.148,.819]:
        x=x0+v*run+.031
        h=.074+(1-v)*rise
        box(soaked,x,z0+.21,h,.069,.526,.031,.004,(0,theta,0))
        for j in range(5):
            cyl(oxide,x+.014,z0+.105*j,h+.014,.009,.01,9,(0,theta,0))
    rod(iron,(.452,.069,.946),(.452,.201,.946),.013,11)
    ring(iron,.451,.14,.948,.049,.009,17,6,(0,theta,0))
    # Two missing drawers have landed on the cobbles with their contents.
    for x,z,i in [(-.913,.479,5),(-.507,.444,2),(-.052,.475,7)]:
        drawer(x,z,.07,i,True)
        for j in range(19):
            xx=x+rnd.uniform(-.07,.07)
            zz=z-rnd.uniform(.036,.245)
            ellipse(saffron if j%3 else bark,xx,zz,.048,.013,.007,.009,(.096,.078,tau*rnd.random()),n=6,steps=3)
    for i in range(48):
        x=rnd.uniform(-.386,-.173)
        z=rnd.uniform(.145,.491)
        box(embers if i%4 else medicine,x,z,.008,.024,.011,.012,.003,(0,.12,i*.684))
    # Surviving glazed medicine jar, snapped lid and shards.
    jar31(-.929,-.134,1.086,.089,.184,sea)
    for i in range(13):
        x=-.839+.532*rnd.random()
        z=rnd.uniform(-.23,.061)
        size=rnd.uniform(.009,.026)
        mesh([(u*size,v*size,w) for w in [-.002,.002] for u,v in [(-1,-.33),(.76,-.716),(.24,.89)]],
             [(0,2,1),(3,4,5),(0,1,4,3),(1,2,5,4),(2,0,3,5)],china if i%3 else jade,(x,z,1.089),(.05,.097,i*2.73))
    finish(18)

build_luo31()
