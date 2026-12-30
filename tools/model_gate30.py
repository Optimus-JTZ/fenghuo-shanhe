"""Canal town market street and a hastily obstructed lane.
Workshop 'gate' for atelier30.py. Metric basis (x, z, height).
"""
def build_gate30():
    rnd=random.Random(380329)
    lacquer=mat('车辕黑漆',0x302521,.47,0,1)
    oxblood=mat('旧牛皮坐垫',0x71382a,.59)
    piping=mat('漆皮滚边',0xb07741,.56)
    hood=mat('车篷油帆布',0x5b5242,.86,0,2)
    hem=mat('折边包布',0x938361,.93,0,2)
    tar=mat('乌麻绳',0x55432d,.97,0,2)
    burlap=mat('糙绳',0xa4825a,.88,0,2)
    bistre=mat('水浸枣木',0x513825,.69,0,1)
    elm=mat('榆木手把',0xaf7c47,.71,0,1)
    sallow=mat('白茬柳木',0xc49664,.89,0,1)
    wicker=mat('老竹篾',0x9c733d,.82,0,1)
    kettle=mat('红铜壶',0x9a5833,.44,.762)
    tin=mat('白铁包口',0xa7a295,.49,.67)
    ashpot=mat('炉膛',0x352d29,.88)
    earthen=mat('粗陶炉',0x91593a,.94)
    buff=mat('白釉粗瓷',0xd4c7a6,.38)
    bluebrick=mat('运河青砖',0x64686a,.96)
    broken=mat('碎砖茬',0x83817b,.98)
    lime=mat('旧灰浆',0xb4a990,.99)
    ochre=mat('桐油伞纸',0xbf7a37,.61,0,2)
    yellow=mat('伞纸旧花',0xd4a255,.69,0,2)
    sienna=mat('胭脂伞纸',0x984431,.668,0,2)
    jadepaper=mat('石绿伞纸',0x436f61,.616,0,2)
    soot=mat('烟熏布',0x635847,.98,0,2)
    stone=mat('青石井圈',0x797567,.938)
    drip=mat('石面湿斑',0x57574b,.718)

    def visible_both(verts,polys,ma,shade=1.,soft=True):
        # Thin fabric and paper have independent backface normals.
        mesh(verts,polys,ma,(0,0,0),None,shade,soft)
        mesh(verts,[f[::-1] for f in polys],ma,(0,0,0),None,shade*.84,soft)

    def wrap(a,b,r,turns,ma=burlap,n=12,seg=5,wire=None):
        dx,dz,dy=[v-u for u,v in zip(a,b)]
        L=math.dist(a,b)
        D=math.hypot(dx,dz)
        ux,uz=(-dz/D,dx/D) if D>1.e-6 else (1,0)
        vx,vz,vy=-uz*dy/L,ux*dy/L,(uz*dx-ux*dz)/L
        path=[]
        for j in range(n*turns+1):
            t=j/(n*turns)
            p=r*cos(j*tau/n)
            q=r*sin(j*tau/n)
            path.append((a[0]+dx*t+p*ux+q*vx,a[1]+dz*t+p*uz+q*vz,a[2]+dy*t+q*vy))
        tube(ma,path,wire or .515*L/turns,seg,True)

    def hub(x,z,y,r):
        cyl(oxide,x,z,y,r*1.4,.032,17,(0,H,0))
        cyl(bent,x,z,y,r,.056,8,(0,H,0))
        cyl(iron,x,z,y,r*.503,.066,9,(0,H,0))

    begin('rickshaw30','北门 · 破篷人力车、弓架与车辕')
    # The carriage is parked nose down. A bowed foot under each shaft
    # supports the handgrips above the ground.
    axle=-.862
    r=.509
    y=.536
    cyl(iron,0,axle,y,.038,1.362,19,(0,H,0))
    for side in [-1,1]:
        x=.632*side
        ring(tyre,x,axle,y,r,.027,56,9,(0,H,0))
        ring(oxide,x,axle,y,r-.028,.014,52,6,(0,H,0))
        ring(tin,x+.012*side,axle,y,r-.031,.006,51,5,(0,H,0))
        spin(lacquer,x,axle,y,[(.06,-.078),(.067,-.053),(.047,-.034),(.048,.038),(.063,.054),(.058,.079)],20,(0,H,0))
        hub(x+.092*side,axle,y,.036)
        for j in range(36):
            a=j*tau/36
            s=1 if j%2 else -1
            u=a+(.621 if j%4<2 else -.621)
            rod(steel,(x+s*.058,axle+.054*cos(u),y+.054*sin(u)),(x,axle+.479*cos(a),y+.479*sin(a)),.0039,5)
        # Rolled sheet over the wheel, with a separate turned edge.
        def guard(i,q,extra=0):
            a=.374+i*2.55/24
            R=.587-.012*q*q+extra
            return (x+.064*q,axle+R*cos(a),y+R*sin(a))
        v=[guard(k,q) for k in range(25) for q in [-1,0,1]]
        f=[(j,j+1,j+4,j+3) for i in range(24) for j in [3*i,3*i+1]]
        visible_both(v,f,lacquer)
        for s in [-1,1]:
            tube(oxide,[guard(k,s) for k in range(25)],.008,5)
        for k in [1,11,22]:
            rod(iron,(x-.089*side,axle,y),guard(k,-side),.009,7)
        # Curved laminated springs clamped to the axle and the seat frame.
        xx=.392*side
        for k in range(4):
            reach=.42-.049*k
            tube(iron if k%2 else oxide,[(xx,axle+reach*t/8,.554+.117*(reach*t/3.36)**2+.016*k) for t in range(-8,9)],.012,6,True)
        box(oxide,xx,axle,.567,.101,.102,.141,.007)
        for s in [-1,1]:
            box(bistre,xx,axle+.362*s,.671,.091,.094,.093,.006)
            cyl(brass,xx,axle+.363*s,.653,.018,.109,14,(0,H,0))
        pole=[(xx,-.839,.631),(.453*side,-.351,.431),(.439*side,-.14,.393),(.359*side,.943,.182),(.331*side,1.31,.121),(.314*side,1.596,.079)]
        tube(lacquer,pole,.036,13,True)
        rod(elm,pole[-2],pole[-1],.037,14)
        rod(bent,(.321*side,1.532,.089),pole[-1],.041,14)
        wrap((.348*side,1.051,.166),(.339*side,1.186,.141),.038,8,tar)
        tube(iron,[(.34*side,1.228,.141),(.338*side,1.252,.046),(.329*side,1.323,.014),(.325*side,1.406,.014),(.32*side,1.447,.104)],.014,8,True)
        # Side cheeks, turned pivots and cushioned armrests.
        box(walnut,.448*side,-.841,.892,.065,.724,.411,.014,seg=2)
        box(lacquer,.448*side,-.845,1.11,.084,.767,.057,.019,seg=2)
        box(oxblood,.448*side,-.787,1.146,.082,.523,.042,.017,seg=2)
        hub(.501*side,-.636,1.04,.036)
        batten(lacquer,(.431*side,-.529,.819),(.428*side,-.217,.392),.045,.055)
    for i in range(8):
        box(bistre if i%2 else oak,0,-.11-.067*i,.393+.011*i,.877,.066,.044,.003,(-.161,0,0))
    for z,h in [(-.098,.37),(-.548,.453)]:
        cyl(iron,0,z,h,.027,.947,16,(0,H,0))
    box(lacquer,0,-.844,.694,.929,.82,.094,.018,seg=2)
    box(walnut,0,-.824,.785,.879,.734,.122,.014)
    box(bistre,0,-1.206,1.075,.921,.092,.761,.017,(.141,0,0))
    box(oxblood,0,-1.146,1.116,.848,.109,.602,.037,(.141,0,0),seg=3)
    cloth(oxblood,0,-.816,.873,.861,.683,.115,29,.012)
    tube(piping,[(-.41,-1.079,.879),(-.402,-.521,.877),(-.367,-.486,.869),(.367,-.486,.869),(.402,-.521,.877),(.41,-1.079,.879)],.007,6)
    for k in range(3):
        for j in range(6-k%2):
            xx=(j-2.5+.5*(k%2))*.127
            cyl(bent,xx,-1.077-k*.02,1.018+.141*k,.009,.012,10,(H+.141,0,0))
    for j in range(13):
        cyl(brass,(j-6)*.059,-.454,.793,.007,.012,8,(H,0,0))
    # Five actual bows, the cloth unsupported at the torn forward corner.
    bows=[(-1.302,1.206),(-1.388,1.598),(-1.176,1.815),(-.743,1.893),(-.154,1.768)]
    def head(u,v):
        k=min(3,int(v))
        t=v-k
        z,h=bows[k]
        z1,h1=bows[k+1]
        arch=1-u*u
        return (.485*u,z+t*(z1-z)-.023*arch,
                h+t*(h1-h)+.051*arch-.041*sin(pi*t)*(.83+.17*cos(11*u)))
    for k,(z,h) in enumerate(bows):
        tube(oxide,[(-.485,-.636,1.04)]+[head(j/8,k) for j in range(-8,9)]+[(.485,-.636,1.04)],.014,8,True)
        tube(hem,[head(j/8,k) for j in range(-8,9)],.016,6)
        if k==4:continue
        for i in range(18):
            end=8
            if k==3 and i>10:end=[7,5,6,3,1,3,4][i-11]
            coords=[]
            polys=[]
            for j in range(end+1):
                for t in [i,i+1]:
                    xx,zz,hh=head(t/9-1,k+j/8)
                    torn=j==end and end<8
                    coords.append((xx,zz+(.035*cos(t*6.1) if torn else 0),hh+.007-(.059+.057*sin(t*4.3) if torn else 0)))
                if j:
                    a=j*2
                    polys.append((a-2,a-1,a+1,a))
            visible_both(coords,polys,hood,.894+.066*cos(i*.327))
    for side in [-1,1]:
        for k in range(3):
            pts=[]
            polys=[]
            for i in range(7):
                z,h=bows[k]
                z1,h1=bows[k+1]
                t=i/6
                for g in [.088,.504,.996]:
                    pts.append((side*(.488+.026*sin(pi*t)*g),-.636+g*(z+.636+t*(z1-z)),1.04+g*(h-1.04+t*(h1-h))))
                if i:
                    for j in [0,1]:
                        a=i*3+j
                        polys.append((a-3,a-2,a+1,a))
            visible_both(pts,polys,hood,.871+.057*k)
        tube(bent,[(.496*side,-.636,1.037),(.496*side,-.39,1.458),(.496*side,-.154,1.768)],.011,8)
        hub(.494*side,-.39,1.458,.014)
    for j,end in [(12,5),(15,1),(17,4)]:
        p=head(j/9-1,3+(end-1)/8)
        tube(hem,[p,(p[0]+.013,p[1]+.059,p[2]-.121),(p[0]-.021,p[1]+.097,p[2]-.257)],.006,5,True)
    finish(18)

    def teabowl(x,z,y,r):
        spin(buff,x,z,y,[(s*r,t*r) for s,t in [(.386,0),(.444,.04),(.439,.119),(.61,.199),(.887,.507),(1,.786),(.931,.786),(.849,.573),(.538,.26),(.326,.23)]],17)
        ring(indigo,x,z,y+.776*r,r*.976,.003,19,5)
        cyl(indigo,x,z,y+.563*r,.922*r,.004,17,None,False)

    begin('teayoke30','集市 · 茶水挑、铜水壶与泥炉')
    for s in [-1,1]:
        x=s*.543
        for t in [-1,1]:
            box(bistre,x+.221*t,0,.041,.059,.546,.082,.006)
            box(wood,x,.257*t,.136,.642,.04,.161,.006)
            box(oak,x+.295*t,0,.141,.041,.492,.162,.006)
            for k in [-1,1]:
                cyl(brass,x+.263*k,.279*t,.143,.009,.012,8,(H,0,0))
            # Hemp stays cross at a peg through the shoulder pole.
            for k in [-1,1]:
                xx=x+.242*k
                z=.274*t
                tube(tar,[(xx,z,.117),(xx,.284*t,.311),(x+.172*k,.27*t,.689),(x+.068*k,.143*t,1.073),(x+.015*k,.055*t,1.201),(x+.008*k,0,1.237)],.009,7,True)
            box(oxide,x,.274*t,.201,.438,.009,.031,.002)
        for j in range(5):
            box(wood,x,.096*(j-2),.092,.587,.094,.036,.004,s=.925+.053*cos(j))
        wrap((x-.044,0,1.19),(x+.044,0,1.19),.052,6,burlap)
    for j in range(10):
        a=j*.178-.89
        b=a+.178
        batten(elm,(a,0,1.229-.126*a*a),(b,0,1.229-.126*b*b),.074,.04,.005)
    box(burlap,0,0,1.224,.332,.113,.081,.022,seg=2)
    for u in [-1,1]:
        box(oxide,.841*u,0,1.141,.027,.05,.077,.007,(0,.221*u,0))
        cyl(bistre,.631*u,0,1.178,.017,.121,14)
    x=-.543
    for side in [-1,1]:
        box(nut,x+side*.267,0,.408,.04,.451,.515,.004)
        box(bistre,x,0,.404+.238*side,.567,.482,.038,.005)
        box(oak,x-.003,-.211,.403,.541,.035,.472,.004)
    for j in range(2):
        h=.312+j*.202
        box(wood,x,.209,h,.478,.043,.196,.006)
        box(walnut,x,.235,h,.43,.016,.153,.003)
        handle(x,.254,h+.003,.115)
        for xx in [x-.196,x+.196]:
            cyl(bent,xx,.245,h,.012,.008,12,(H,0,0))
    box(tin,x,0,.667,.569,.483,.018,.004)
    for u in [-1,1]:
        box(bistre,x,.229*u,.687,.579,.027,.047,.004)
        box(bistre,x+.276*u,0,.687,.024,.443,.047,.004)
    for j in range(3):
        for k in range([3,1,2][j]):
            teabowl(x+.153*(j-1),.093,.677+k*.028,.071)
    spin(jade,x-.154,-.094,.677,[(.052,0),(.064,.026),(.074,.113),(.048,.137),(.044,.159)],18)
    cyl(spruce,x-.154,-.094,.846,.05,.023,16)
    cyl(wood,x-.154,-.094,.864,.021,.022,11)
    for j in range(4):
        box(blue if j%2 else ivory,x+.06,-.083,.693+.031*j,.211,.135,.033,.012,(0,0,.042*cos(j)),seg=2)
    # Inked 茶 on the hanging shop cloth.
    box(leaf,x,.29,.313,.173,.006,.221,.003)
    glyph=[[(0,2),(10,2)],[(3,0),(3,3)],[(7,0),(7,3)],[(5,3),(3,5),(0,6.3)],[(5,3),(7,4.9),(10,6)],[(2,7),(8,7)],[(5,5.6),(5,11.2),(4,10.7)],[(3.5,8.2),(1.2,10.1)],[(6.8,8.2),(9,10.2)]]
    for line in glyph:
        tube(ivory,[(x+(u-5)*.013,.294,.393-v*.014) for u,v in line],.006,6,True)
    rod(bamboo,(x-.124,.289,.429),(x+.124,.289,.429),.009,9)
    for u in [-1,1]:
        tube(twist,[(x+.092*u,.29,.431),(x+.072*u,.26,.613),(x+.054*u,.22,.698)],.004,5)
    # Portable earthen brazier, door and charcoal drawer.
    x=.543
    cyl(iron,x,0,.127,.237,.037,26)
    spin(earthen,x,0,.141,[(.18,0),(.201,.018),(.202,.058),(.184,.089),(.183,.161),(.211,.267),(.213,.308),(.175,.31),(.154,.249)],28)
    for h,r in [(.19,.204),(.39,.21),(.442,.218)]:
        ring(iron,x,0,h,r,.011,29,6)
    box(ashpot,x,.193,.272,.164,.031,.123,.014)
    box(iron,x,.217,.235,.158,.063,.033,.003)
    for j in range(8):
        box(oxide,x+.018*(j-3.5),.214,.278,.009,.009,.071,.001)
    cyl(ashpot,x,0,.409,.178,.021,24)
    for j in range(18):
        a=j*2.3999
        r=.117*sqrt(j/18)
        box(coal if j%3 else oxide,x+r*cos(a),r*sin(a),.425,.043,.04,.033,.006,(.16,.22,a))
    for j in range(3):
        a=j*tau/3
        box(oxide,x+.157*cos(a),.157*sin(a),.469,.117,.037,.06,.005,(0,0,a))
    # Flattened copper kettle and a rising spout with open rolled rim.
    spin(kettle,x,0,.492,[(.137,0),(.161,.011),(.18,.05),(.181,.127),(.154,.186),(.118,.215),(.078,.217),(.079,.239)],32)
    for h,r in [(.531,.178),(.562,.183),(.627,.18),(.726,.082)]:
        ring(bent,x,0,h,r,.004,31,6)
    spin(tin,x,0,.731,[(.094,0),(.093,.008),(.065,.021),(.021,.027)],27)
    spin(lacquer,x,0,.756,[(.017,0),(.014,.011),(.024,.018),(.022,.034)],14)
    spin(kettle,x-.123,0,.569,[(.051,0),(.041,.077),(.027,.142),(.023,.211),(.029,.228),(.018,.231),(.016,.205)],18,(0,-.797,0))
    cyl(ashpot,x-.279,0,.721,.016,.008,14,(0,-.797,0))
    for q in [-1,1]:
        ring(bent,x+q*.161,0,.672,.028,.007,16,6,(H,0,0))
        cyl(bent,x+.157*q,0,.648,.019,.074,14,(0,H,0))
    tube(iron,[(x+.169*cos(j*pi/26),0,.673+.283*sin(j*pi/26)) for j in range(27)],.01,8)
    tube(wicker,[(x+.169*cos(j*pi/26),0,.673+.283*sin(j*pi/26)) for j in range(9,18)],.017,10,True)
    finish(18)

    def brick(x,z,y,a=0,tip=0,chip=False):
        # A rubbed bevel around hand-struck, occasionally spalled bricks.
        rad=.033 if chip else .008
        base=[(-.119,-.051),(-.112,-.058),(.108,-.058),(.119,-.046),(.119,.052-rad),(.112-rad,.058),(-.114,.058),(-.12,.049)]
        verts=[]
        faces0=[]
        for i,(q,h) in enumerate([(.956,-.032),(1,-.027),(1,.026),(.945,.032)]):
            for j,(u,v) in enumerate(base):
                verts.append((u*q,v*q,h))
                if i:
                    k=(i-1)*8+j
                    l=(i-1)*8+(j+1)%8
                    faces0.append((k,l,l+8,k+8))
        faces0.extend([tuple(reversed(range(8))),tuple(range(24,32))])
        mesh(verts,faces0,bluebrick,(x,z,y),(0,tip,a),rnd.uniform(.73,1.21))
        if chip:
            # Pale exposed fracture plane under the clipped outer corner.
            mesh([(.1196,.019,-.026),(.079,.0586,-.026),(.079,.0586,.025),(.1196,.019,.025)],[(0,1,2,3)],broken,(x,z,y),(0,tip,a))

    def splinters(x,z,y,sign=1):
        for j in range(13):
            w=rnd.uniform(.004,.013)
            length=sign*rnd.uniform(.029,.139)
            verts=[(0,-w,-w),(0,w,-w),(0,w,w),(0,-w,w),(length,.23*w,.57*w)]
            fs=[(3,2,1,0),(0,1,4),(1,2,4),(2,3,4),(3,0,4)]
            mesh(verts,fs if sign>0 else [q[::-1] for q in fs],sallow if j%3 else bark,(x,z+.024*sin(j*3.75),y+.026*cos(j*2.362)),(0,.2*sin(j),.201*cos(j)))

    begin('brickbarrow30','巷口 · 折辕独轮车与散下的青砖')
    x0=-.356
    def deck(x):
        return .456-(x-x0)*.129
    tilt=math.atan(.129)
    # A tall central wheel and two narrow pannier platforms.
    ring(oxide,x0,0,.395,.376,.019,43,7,(H,0,0))
    ring(bistre,x0,0,.395,.346,.029,42,7,(H,0,0))
    for q in [-1,1]:
        ring(oak,x0,.029*q,.395,.346,.015,38,6,(H,0,0))
    spin(wood,x0,0,.395,[(.052,-.116),(.062,-.089),(.085,-.058),(.085,.061),(.065,.096),(.05,.124)],16,(H,0,0))
    cyl(iron,x0,0,.395,.031,.419,16,(H,0,0))
    for i in range(12):
        a=i*tau/12
        batten(wood,(x0+.044*cos(a),0,.395+.044*sin(a)),(x0+.344*cos(a),0,.395+.344*sin(a)),.031,.038,.004)
        cyl(oxide,x0+.349*cos(a),0,.395+.349*sin(a),.009,.093,7,(H,0,0))
    for side in [-1,1]:
        z=side*.121
        batten(bistre,(-.974,z,deck(-.974)-.093),(.674,z,deck(.674)-.093),.078,.09,.006)
        for u in [-1,1]:
            xx=x0+u*.439
            batten(oak,(xx,z,deck(xx)-.091),(x0+u*.236,z,.838),.057,.058)
            cyl(iron,x0+u*.236,z,.837,.017,.097,9,(H,0,0))
        box(walnut,x0,z,.841,.656,.063,.063,.005)
        box(oxide,x0,z,.391,.159,.101,.083,.006)
        cyl(ferrule,x0,z+.066*side,.395,.042,.029,7,(H,0,0))
        for k in range(4):
            zz=(.151+.083*k)*side
            width=.081
            end=.531 if side<0 or k<=1 else [.396,.259][k-2]
            xx=(end-.928)*.5
            box(wood if k%2 else oak,xx,zz,deck(xx)-.029,(end+.928)*1.008,width,.058,.005,(0,tilt,0),s=.931+.07*sin(k*2.5))
            if side>0 and k>1:splinters(end,zz,deck(end)-.028)
        zz=.401*side
        if side<0:
            batten(wood,(-.979,zz,deck(-.979)-.083),(1.123,zz,.133),.081,.084,.006)
            rod(bistre,(.968,zz,.164),(1.193,zz,.12),.044,13)
            wrap((.936,zz,.181),(1.041,zz,.154),.048,7,tar)
            box(bistre,.717,zz,.119,.069,.081,.24,.005)
        else:
            batten(wood,(-.979,zz,deck(-.979)-.084),(.57,zz,.229),.078,.074,.006)
            splinters(.563,zz,.23)
            rod(wood,(.658,.293,.042),(1.147,.455,.058),.042,13)
            wrap((.989,.403,.054),(1.111,.445,.057),.044,7,tar)
            splinters(.663,.294,.059,-1)
        for xx in [-.82,.218]:
            for k in [-1,1]:
                cyl(iron,xx,k*.36,deck(xx)-.029,.009,.072,8,(0,tilt,0))
    for xx in [-.851,.224]:
        box(bistre,xx,0,deck(xx)-.127,.088,.963,.075,.004,(0,tilt,0))
    for j in range(4):
        box(oak,x0, .06*(j-1.5),.886,.596,.058,.032,.003)
    for k in range(3):
        for i in range(5-k):
            for j in range(2):
                xx=-.748+.247*i+.011*k
                zz=-.223-.131*j+.005*cos(k*8+i)
                brick(xx,zz,deck(xx)+.032+.064*k,0,tilt,(i+j+k)%3==0)
    for j in range(3):
        xx=-.757+.243*j
        brick(xx,.242,deck(xx)+.033,0,tilt,True)
    # Remnants of the broken retaining rim and a loose strap.
    batten(wood,(-.957,.437,.59),(-.588,.437,.543),.049,.052)
    splinters(-.59,.437,.541)
    for u in [-1,1]:
        batten(oak,(-.829,u*.437,.416),(-.829,u*.437,.684),.043,.044)
    tube(burlap,[(-.828,.441,.673),(-.681,.463,.562),(-.521,.507,.317),(-.349,.535,.083),(-.196,.548,.014),(-.089,.571,.012),(.026,.602,.009)],.01,7,True)
    wrap((-.825,.437,.578),(-.825,.437,.656),.033,6,tar)
    for i,(x,z,a) in enumerate([(-1.083,.527,-.15),(-.769,.667,.026),(-.406,.673,.27),(.002,.653,-.18),(.328,.579,-1.201),(.586,.586,.034),(.869,.644,.612),(1.079,.69,-.216),(.817,.061,-.887),(.949,-.179,-.301),(1.111,.097,1.52),(-.82,-.591,.287)]):
        brick(x,z,.032,a,0,i%2==0)
    for j in range(56):
        x=rnd.uniform(-1.168,1.166)
        z=rnd.uniform(.474,.764)
        q=rnd.uniform(.012,.044)
        box(broken if j%4 else lime,x,z,q*.319,q,q*.79,q*.598,.003,(.154,.056,rnd.random()*pi))
    finish(18)

    def umbrella(x,z,y,R,tilt,n,small=False):
        # The paper develops over a curved rib profile. The runner and the
        # stretchers sit under the paper. A damaged panel exposes the join.
        def at(u,v,h):
            return (x+R*u,z+R*(v*cos(tilt)-h*sin(tilt)),y+R*(v*sin(tilt)+h*cos(tilt)))
        def ray(a,t,d=0):
            h=-.153*t-.304*t*t+d
            return at(t*cos(a),t*sin(a),h)
        angle=(tilt,0,0)
        for i in range(n):
            a=tau*i/n
            tube(bamboo if i%2 else wicker,[ray(a,j/6,-.014) for j in range(7)],.0073*R,5,True)
            rod(wicker,at(.017*cos(a),.017*sin(a),-.666),ray(a,.572,-.014),.0071*R,5)
            if i%2==0:
                rod(iron,ray(a,.557,-.017),ray(a,.585,-.014),.011*R,7)
            if small and 3<=i<11:continue
            if not small and i==5:continue
            # Paper sags between the individual ribs. An unbroken stitch
            # line follows the edge of every surviving gore.
            coords=[]
            polys=[]
            reach=.677 if small and i==11 else (.813 if not small and i in (4,6) else 1)
            for j in range(6):
                t=.019+j*(reach-.019)/5
                for q in [0,.5,1]:
                    b=a+q*tau/n
                    coords.append(ray(b,t,.001-.018*sin(q*pi)*t))
                if j:
                    for k in [0,1]:
                        w=j*3+k
                        polys.append((w-3,w-2,w+1,w))
            colour=(jadepaper if i%3 else celadon) if small else (yellow if i%4==0 else ochre)
            visible_both(coords,polys,colour,.889+.089*cos(i*.88))
            for t,width in [(reach-.041,.011),(reach-.008,.008)]:
                v=[ray(a+q*tau/n,t+offset,.004-.018*sin(q*pi)*t) for q in [0,.5,1] for offset in [0,width]]
                visible_both(v,[(0,1,3,2),(2,3,5,4)],sienna if not small else leaf,.917,False)
            if reach==1:
                tube(twist,[ray(a,1),ray(a+.5*tau/n,1,-.024),ray(a+tau/n,1)],.004*R,4)
        spin(elm,x,z,y,[(r*R,h*R) for r,h in [(.037,-.059),(.054,-.034),(.054,-.007),(.047,.017),(.028,.023),(.021,.069)]],17,angle)
        spin(nut,*at(0,0,-.684),[(.032*R,-.059*R),(.046*R,-.012*R),(.041*R,.039*R),(.033*R,.072*R)],17,angle)
        for h in [-.708,-.685,-.664]:
            ring(bark,*at(0,0,h),.041*R,.005*R,19,5,angle)
        rod(bamboo,at(0,0,-.948),at(0,0,0),.021*R,13)
        if small:
            rod(bistre,at(0,0,-1.37),at(0,0,-.941),.028*R,14)

    def furled(x,z,y,ma,a):
        # Alternating peaks and valleys make a pleated, tied umbrella.
        def at(r,u,h):
            return (x+r*cos(u)+h*sin(a),z+r*sin(u),y+h*cos(a))
        sections=[(.025,.164),(.073,.224),(.044,.371),(.065,.635),(.019,.851)]
        v=[]
        polys=[]
        for j,(r,h) in enumerate(sections):
            for k in range(24):
                t=k*tau/24
                v.append(at(r*(.781 if k%2 else 1),t+.26*h,h+.014*sin(t*3.4)))
                if j:
                    u=(j-1)*24+k
                    w=(j-1)*24+(k+1)%24
                    polys.append((u,w,w+24,u+24))
        visible_both(v,polys,ma,.964,False)
        for k in range(12):
            t=k*tau/12
            tube(wicker,[at(r,t+.26*h,h+.015*sin(t*3.4)) for r,h in sections],.0036,4)
        rod(bamboo,at(0,0,0),at(0,0,.928),.013,11)
        rod(wood,at(0,0,0),at(0,0,.161),.028,13)
        cyl(bent,*at(0,0,.879),.019,.063,12,(0,a,0))
        wrap(at(0,0,.351),at(0,0,.384),.045,4,cord,11,5)

    begin('parasol30','街口 · 修伞摊、伞骨、油纸与收拢的伞')
    x=-.103
    z=-.036
    umbrella(x,z,2.264,.989,0,30)
    for j in range(4):
        a=H*j
        batten(bistre,(x,z,.044),(x+.562*cos(a),z+.562*sin(a),.044),.081,.087,.005)
        batten(wood,(x,z,.49),(x+.387*cos(a),z+.387*sin(a),.069),.047,.041)
        cyl(iron,x+.457*cos(a),z+.457*sin(a),.088,.012,.011,8)
    cyl(wood,x,z,.864,.032,1.674,16)
    for h in [.128,.341,.742,1.344]:
        wrap((x,z,h),(x,z,h+.043),.034,5,tar)
    # Joiner's rack of returns. Two cross rails restrain the tied canopies.
    x=.728
    z=-.317
    for q in [-1,1]:
        for k in [-1,1]:
            box(oak,x+.283*q,z+.104*k,.319,.049,.048,.638,.005)
        box(wood,x,z+.106*q,.553,.613,.034,.078,.004)
        box(oak,x+.277*q,z,.063,.061,.393,.088,.006)
        for u in [-1,1]:
            cyl(iron,x+.277*u,z+.13*q,.552,.008,.014,9,(H,0,0))
    box(bistre,x,z,.114,.598,.244,.046,.006)
    for k in range(4):
        furled(x+.122*(k-1.5),z+.022*sin(k*4.7),.135,[sienna,ochre,leaf,jadepaper][k],.159*(k-1.5))
    # Low work counter.
    x=-.536
    z=.427
    for side in [-1,1]:
        xx=x+.456*side
        for k in [-1,1]:
            box(walnut,xx,z+.181*k,.311,.064,.067,.622,.005)
        box(oak,xx,z,.207,.064,.458,.065,.005)
        box(nut,x,z+.184*side,.541,1.022,.052,.122,.004)
        box(wood,xx,z,.53,.066,.416,.111,.004)
    for j in range(4):
        box(wood if j%2 else elm,x,z+.128*(j-1.5),.641,1.154,.126,.046,.005,s=.901+.082*sin(j))
    # Split spare ribs, two paper patches, paste crock and hinged shears.
    for i in range(10):
        zz=.232+.012*i
        rod(wicker if i%3 else bamboo,(-1.026,zz,.669),(-.427+.016*cos(i*5.7),zz+.016*sin(i*.42),.669),.005,7)
    for i in range(5):
        box(sienna if i%2 else yellow,-.713,.494,.665+i*.002,.394,.202,.0021,.0004,(0,0,.097*cos(i)))
    for q in [-1,1]:
        ring(iron,-.862,.477+q*.033,.679,.029,.005,17,5,None,1.24,.77)
        batten(steel,(-.836,.477+q*.028,.679),(-.635,.477-q*.026,.68),.009,.012,.001)
    cyl(brass,-.73,.477,.685,.008,.011,10)
    spin(earthen,-.267,.331,.664,[(.059,0),(.074,.024),(.069,.11),(.057,.133),(.052,.132),(.049,.109)],19)
    cyl(buff,-.267,.331,.778,.05,.009,16)
    rod(wood,(-.267,.331,.761),(-.17,.294,.957),.009,11)
    for i in range(3):
        cyl(bark,-.321+.081*i,.533,.712,.037,.096,14)
        wrap((-.321+.081*i,.533,.677),(-.321+.081*i,.533,.744),.037,6,[sienna,cord,leaf][i])
    umbrella(.603,.618,.473,.42,-1.205,16,True)
    # The bare section rests on a cradle under the loose umbrella.
    for q in [-1,1]:
        box(oak,.603+.15*q,.423,.034,.061,.519,.068,.006)
        batten(wood,(.603+.15*q,.331,.062),(.603+.046*q,.317,.327),.044)
    box(bistre,.603,.313,.249,.426,.066,.041,.004)
    box(elm,.603,.317,.326,.143,.078,.049,.004)
    finish(18)

    begin('ragfence30','封街 · 杂木路障、带铜扣的破帆')
    for side in [-1,1]:
        x=.994*side
        box(bistre,x,0,.059,.168,1.098,.118,.012,seg=2)
        for u in [-1,1]:
            xx=x+.047*u
            batten(oak if side*u>0 else wood,(xx,.467*u,.082),(xx,-.199*u,1.634+.044*side*u),.114,.103,.008)
            box(oxide,xx,.447*u,.119,.124,.129,.021,.002)
            cyl(iron,xx,.439*u,.137,.017,.026,6)
            batten(walnut,(xx,.256*u,.526),(xx,.393*u,.179),.074,.076,.005)
        cyl(iron,x,0,1.169,.017,.311,9,(0,H,0))
        hub(x+.127*side,0,1.167,.022)
        for k in range(6):
            y=1.12+k*.019
            tube(tar if k%2 else burlap,[(x+u,z,y+.127*u*side) for u,z in [(-.122,-.07),(-.101,-.111),(.096,-.098),(.119,-.052),(.105,.078),(.062,.105),(-.079,.116),(-.12,.054),(-.122,-.07)]],.011,6)
        for i in range(3):
            brick(x+side*.193,(i-1)*.23,.032,H+.066*cos(i),0,i==1)
        brick(x+side*.19,.059,.096,H+.13,0,True)
    # Mixed wood scavenged from two gates. No regularly spaced pickets.
    for k,(h,z) in enumerate([(.359,.257),(.871,.097),(1.372,.053)]):
        box(wood if k==1 else oak,.019*cos(3*k),z,h,2.593+.1*cos(k),.091,.138,.008,(0,.026*sin(k),0),s=.9+.12*cos(k))
        for q in [-1,1]:
            for t in [-1,1]:
                cyl(iron,q*.966,z+.054,h+.036*t,.012,.028,8,(H,0,0))
    for j in range(10):
        x=-.824+.181*j
        low=.112+.06*sin(j*1.44)
        high=1.47+.129*sin(j*3.42)
        batten(bistre if j%4 else nut,(x,.287,low),(x+.069*cos(j*2.91),-.034,high),.094+.042*sin(1+j*1.328),.041,.005)
        if j%3==0:
            for k in range(4):
                xx=x+.066*cos(j*2.91)+.016*(k-1.5)
                batten(sallow,(xx,-.034,high-.018),(xx+.013*sin(k),-.048,high+.089+.04*sin(1.47*k)),.013,.021,.001)
    batten(wood,(-.926,-.062,.194),(.983,-.135,1.534),.114,.058,.006)
    batten(walnut,(-.926,-.117,1.485),(.926,-.142,.23),.073,.042)
    # A ragged section of stitched sail has been clamped between the upper
    # cross piece and a thinner lath. The missing cloth exposes the planks.
    def sail(u,t):
        q=sin(u*pi)
        fold=.057*sin(23*u+1.63*t)+.016*sin(57*u-3*t)+.009*cos(98*u)
        return (-.877+1.774*u+.048*t*sin(9*u),
                .143+.222*t+.129*sin(t*pi)*q+fold*(.17+.82*t),
                1.421-1.143*t-.031*q+.029*sin(11*u+1.1)*t)
    cols=48
    rows=22
    gaps=[]
    for i in range(cols):
        limit=int(16+3.9*cos(.238*i)+1.66*sin(i*2.615))
        if i in [4,5,21,24,34,42]:limit-=5
        limit=max(4,limit)
        v=[]
        f=[]
        for j in range(limit+1):
            v.extend([sail(k/cols,j/rows) for k in [i,i+1]])
            if not j:continue
            hole=((i-11)/3.8)**2+((j-7)/2.6)**2<1+.22*sin(i*j*2.99) or ((i-29)/2.3)**2+((j-9)/4)**2<1 or (12<i<20 and j==6) or (38<i<45 and j==9)
            if hole:
                gaps.append((i,j))
                continue
            a=2*j
            f.append((a-2,a-1,a+1,a))
        tone=soot if i<4 else (linen if i>36 else canvas)
        visible_both(v,f,tone,.793+.117*cos(i*.302)+.039*cos(i*4))
        if i%2:
            a=sail(i/cols,limit/rows)
            b=sail(i/cols,limit/rows+.074)
            tube(burlap,[a,((a[0]+b[0])/2,a[1]+.013,a[2]-.047),b],.0037,4)
        if i in [4,21,36]:
            tube(hem,[sail(i/cols,j/rows) for j in range(limit+1)],.009,5)
    for i,j in gaps:
        if (i,j-1) in gaps or i%3==0:continue
        xx,zz,h=sail(i/cols,(j-1)/rows)
        tube(hem,[(xx,zz,h),(xx+.017,zz+.01,h-.032),(xx-.016,zz+.019,h-.069)],.003,4)
    for i in range(7):
        x,z,h=sail((i+.5)/7,.018)
        ring(bent,x,z+.012,h,.023,.006,14,5,(H,0,0))
        tube(tar,[(x,z+.011,h),(x-.013,.115,1.467),(x+.006,-.006,1.469),(x+.005,-.008,1.331),(x+.023,.106,1.307),(x,z+.011,h)],.009,6,True)
    box(bistre,-.48,.167,1.335,1.032,.044,.058,.004,(0,-.017,0))
    for x in [-.864,-.514,-.144]:
        cyl(ferrule,x,.193,1.337,.01,.01,8,(H,0,0))
    for t in [-1,1]:
        cloth(sandcloth if t<0 else linen,t*.493,-.289,.047,.767,.467,.224,13*t,.011)
        for j in range(9):
            box(twist,t*.493+.35,-.43+.036*j,.057,.019,.016,.028,.003,(.076,-.124,.121))
    finish(18)

    def wellstone(a,b,inner,outer,base,height,material):
        # Curved wedge stones have individual bevels, mortar joints and
        # separate end faces. The inside wall is visible down to the water.
        coords=[]
        polys=[]
        lip=min(.014,height*.11)
        sec=[(inner+lip,0),(outer-lip,0),(outer,lip),(outer,height-lip),
             (outer-lip,height),(inner+lip,height),(inner,height-lip),(inner,lip)]
        for j in range(4):
            theta=a+(b-a)*j/3
            for r,h in sec:
                coords.append((r*cos(theta),-.058+r*sin(theta),base+h))
            if j:
                for k in range(8):
                    i=(j-1)*8+k
                    q=(j-1)*8+(k+1)%8
                    polys.append((i,i+8,q+8,q))
        polys.extend([tuple(range(8)),tuple(reversed(range(24,32)))])
        mesh(coords,polys,material,(0,0,0),None,rnd.uniform(.823,1.109))

    def pail(x,z,y,r,h):
        # Tapered staves, bottom hoop, individual seams and a bent bail.
        spin(bistre,x,z,y,[(.796*r,0),(.813*r,.016),(.944*r,.719*h),(r,h),(.908*r,h),(.719*r,.122*h)],22)
        for k in range(22):
            t=k*tau/22
            rod(wood if k%4==0 else lacquer,
                (x+.81*r*cos(t),z+.81*r*sin(t),y+.015),
                (x+r*cos(t),z+r*sin(t),y+h),.0037,5)
        for v in [.116,.799,.914]:
            R=(.81+.199*v)*r
            cyl(oxide,x,z,y+v*h,R+.003,.022,22,None,False)
            ring(ferrule,x,z,y+v*h+.011,R+.003,.0031,22,5)
        for side in [-1,1]:
            box(iron,x+r*.979*side,z,y+h-.036,.019,.043,.114,.003)
            cyl(iron,x+r*side,z,y+h,.014,.052,10,(0,H,0))
        tube(oxide,[(x+r*1.071*cos(i*pi/24),z,y+h+r*1.16*sin(i*pi/24)) for i in range(25)],.009,8)
        tube(wood,[(x+r*1.071*cos(i*pi/24),z,y+h+r*1.16*sin(i*pi/24)) for i in range(10,15)],.015,10)

    begin('windlass30','井台 · 青石井圈、手摇辘轳和提水木桶')
    for layer,(base,height,inner,outer,n) in enumerate([(0,.119,.43,.847,14),(.121,.16,.446,.718,13),(.282,.162,.441,.729,13),(.445,.129,.452,.722,13),(.576,.114,.435,.796,11)]):
        for i in range(n):
            a=tau*(i+.421*(layer%2))/n
            wellstone(a+.003,a+tau/n-.003,inner,outer+.006*sin(i*2.9),base,height,stone if layer>0 or i%3 else drip)
    water=mat('井水',0x23312d,.162,.06)
    cyl(water,0,-.058,.046,.445,.009,39)
    for i in range(3):
        ring(glass,.063,.082,.051,.064+.042*i,.0025,33,4)
    for k in range(26):
        t=.263+.105*k
        radius=.533+.046*cos(k*.72)
        ellipse(drip,radius*cos(t),radius*sin(t)-.058,.689,.041+.021*sin(k*2.39),.029,.004,(0,0,t),n=8,steps=4)
    # The bearing timbers sit in iron shoes, above the outer rim, leaving
    # the opening and suspended bucket unobstructed.
    for u in [-1,1]:
        xx=.639*u
        box(oak,xx,-.078,1.381,.151,.178,1.389,.011,seg=2)
        box(oxide,xx,-.078,.783,.169,.196,.197,.007)
        box(bistre,xx,-.078,1.721,.188,.278,.239,.009,seg=2)
        cyl(iron,xx,-.078,1.721,.094,.232,19,(0,H,0))
        for h in [.841,1.619,1.816,2.049]:
            box(iron,xx,-.078,h,.196,.285 if 1<h<2 else .206,.034,.003)
            for f in [-1,1]:
                cyl(ferrule,xx+.049*f,.071 if 1<h<2 else .032,h,.011,.02,8,(H,0,0))
        for f in [-1,1]:
            batten(wood,(xx*.855,-.074+f*.412,.701),(xx,-.071+f*.067,1.32),.082,.067,.004)
            box(bistre,xx*.855,-.074+f*.408,.716,.117,.118,.048,.005)
            cyl(iron,xx*.855,-.074+f*.411,.741,.014,.023,8)
    box(bistre,0,-.084,2.072,1.686,.159,.109,.01,seg=2)
    for u in [-1,1]:
        box(wood,.639*u,-.078,2.137,.093,.098,.033,.004)
        box(oxide,.809*u,-.084,2.072,.042,.167,.119,.004)
    # Axle and stave drum. The free end leaves the drum tangent to the
    # outermost turn, directly over the eye of the hanging bucket.
    cy=1.721
    cz=-.078
    cyl(nut,0,cz,cy,.059,1.71,22,(0,H,0))
    cyl(oak,0,cz,cy,.147,.891,24,(0,H,0))
    for i in range(18):
        a=i*tau/18
        rod(bistre,(-.432,cz+.147*cos(a),cy+.147*sin(a)),(.432,cz+.147*cos(a),cy+.147*sin(a)),.0035,5)
    for u in [-1,1]:
        x=.431*u
        cyl(wood,x,cz,cy,.198,.059,27,(0,H,0))
        ring(oxide,x,cz,cy,.196,.012,29,7,(0,H,0))
        ring(iron,x+u*.031,cz,cy,.063,.008,20,6,(0,H,0))
        for j in range(9):
            a=tau*j/9
            cyl(ferrule,x+u*.034,cz+.172*cos(a),cy+.172*sin(a),.011,.015,7,(0,H,0))
    path=[]
    for k in range(289):
        t=k/288
        a=12*tau*t
        path.append((-.204+.284*t,cz+.159*cos(a),cy-.159*sin(a)))
    path.extend([(.08,.081,1.379),(.08,.081,1.254),(.051,.081,1.214),(.08,.081,1.183),(.111,.081,1.217),(.102,.081,1.263),(.101,.081,1.368)])
    tube(burlap,path,.012,8,True)
    wrap((.091,.081,1.268),(.091,.081,1.337),.024,6,tar)
    ring(iron,.08,.081,1.167,.041,.009,18,6,(H,0,0))
    pail(.08,.081,.661,.169,.279)
    cyl(water,.08,.081,.85,.138,.009,22)
    hub(-.806,cz,cy,.051)
    hub(.818,cz,cy,.051)
    batten(oxide,(.826,cz,cy),(.826,.217,1.412),.064,.07,.005)
    cyl(iron,.953,.217,1.412,.024,.32,13,(0,H,0))
    spin(elm,.885,.217,1.412,[(.038,0),(.042,.016),(.029,.038),(.03,.159),(.04,.193),(.038,.203)],17,(0,H,0))
    cyl(steel,1.097,.217,1.412,.035,.023,14,(0,H,0))
    pail(-.739,.654,0,.164,.293)
    # Shoulder yoke and rope for fetching a second load.
    batten(wood,(-.959,-.042,.019),(-.767,-.156,1.866),.046,.086,.005)
    for h in [.214,1.698]:
        xx=-.959+(h-.019)*.104
        zz=-.042-(h-.019)*.062
        cyl(iron,xx,zz,h,.011,.091,9,(0,H,0))
        ring(tar,xx-.049,zz,h-.017,.044,.007,16,5,(0,H,0))
    tube(twist,[(-.936,-.048,.221),(-.995,.074,.141),(-1.012,.302,.029),(-.969,.566,.02),(-.813,.707,.026),(-.762,.743,.185),(-.742,.655,.475)],.009,6,True)
    finish(18)

build_gate30()
