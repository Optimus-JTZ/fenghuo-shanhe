"""River fishery equipment for the north shore. Local +z faces the customer.
This is the 'net' workshop of atelier30.py. All components are metric.
"""
def build_net30():
    rnd=random.Random(490420)
    cane=mat('散竹 · 旧青皮',0x928446,.73,0,1)
    reed=mat('篾黄',0xceab71,.86,0,1)
    node=mat('青竹节疤',0x736839,.79,0,1)
    split=mat('细篾',0xad844c,.81,0,1)
    sedge=mat('蓑草',0x988045,.91,0,2)
    tips=mat('干草尖',0xc7a35f,.93,0,2)
    root=mat('湿苇',0x705635,.94,0,2)
    seine=mat('栲胶网线',0x765332,.94,0,2)
    mended=mat('新结线',0xbe9b65,.98,0,2)
    tarline=mat('乌麻绳',0x41372a,.97,0,2)
    floats=mat('软木浮子',0xc38b46,.73,0,1)
    sinker=mat('陶坠',0x704938,.83)
    drift=mat('银灰旧板',0x8a7359,.86,0,1)
    wet=mat('浸水柞木',0x513d2c,.59,0,1)
    shell=mat('鱼鳃银白',0xc1bfa2,.39,.23)
    back=mat('青背',0x42564f,.347,.23)
    flank=mat('银鳞',0x889587,.37,.27)
    golden=mat('鲫鱼鳞',0x9e8b5e,.45,.14)
    tail=mat('青鳍',0x525d53,.48,.12)
    fin=mat('茶红尾鳍',0x875539,.48,.11)
    pupil=mat('鱼眼',0x111615,.17,.02)
    blood=mat('鱼鳃暗红',0x6f3328,.55)
    wetiron=mat('湿铁',0x473f34,.48,.72)

    def culm(a,b,r,nodes=4,n=14):
        L=math.dist(a,b)
        def at(k):
            return tuple(u+(v-u)*k for u,v in zip(a,b))
        rod(cane,a,b,r,n)
        for j in range(nodes):
            t=(j+.523)/nodes
            d=min(.012,r*.23)/L
            rod(node,at(t-d),at(t+d),r*1.068,n)
            rod(reed,at(t+d*.12),at(t+d*.67),r*1.091,n)
        for t in (0,1):
            d=.002/L*(1 if t else -1)
            rod(reed,at(t),at(t+d),r*.93,n)
            rod(shadow,at(t+d),at(t+d*1.6),r*.727,n)

    def tie(x,z,h,r,axis=2,n=5,wire=.005,ma=tarline):
        path=[]
        for j in range(14*n+1):
            a=tau*j/14
            v=r*sin(a)
            u=r*cos(a)
            w=wire*2.08*(j/14-n/2)
            path.append((x+u,z+v,h+w) if axis==2 else ((x+w,z+u,h+v) if axis==0 else (x+v,z+w,h+u)))
        tube(ma,path,wire,6,True)

    def diamonds(point,cols,rows,thick,ma=seine,n=4,repair=False):
        """Two families of continuous diagonal twines. Point maps a
        rectangular sheet onto the rigging, including slack and folds.
        """
        for sign in [-1,1]:
            for i in range(-rows,cols+rows+1,2):
                path=[]
                for j in range(rows+1):
                    k=i+sign*j
                    if 0<=k<=cols:
                        x,z,h=point(k/cols,j/rows)
                        path.append((x,z+thick*.34*sign,h))
                if len(path)>1:
                    tube(mended if repair and 3<i<8 and sign>0 else ma,path,thick,n,True)

    def woodfloat(x,z,y,scale=1,rot=(0,H,0),paint=False):
        spin(floats,x,z,y,[(r*scale,h*scale) for r,h in [(.013,-.057),(.024,-.051),(.032,-.039),(.033,.036),(.027,.05),(.013,.056)]],12,rot)
        if paint:cyl(bronzed,x,z,y,.0334*scale,.022*scale,12,rot,False)

    begin('seinerack30','网场 · 竹撑晒网、修补线和陶坠')
    for side in [-1,1]:
        x=1.324*side
        box(wet,x,-.013,.054,.164,.934,.108,.009)
        box(drift,x,-.013,.145,.193,.206,.089,.009)
        culm((x,-.011,.08),(x,-.011,2.086),.056,6)
        for s in [-1,1]:
            batten(oak,(x,s*.379,.098),(x,-.018+s*.036,.867),.077,.064,.005)
            cyl(oxide,x,s*.374,.111,.017,.026,8)
        tie(x,-.011,.829,.077,2,6,.007,twist)
        tie(x,-.011,1.902,.061,2,6,.007,twist)
        for s in [-1,1]:
            tube(twist,[(x+s*.079,.127,1.91),(x+s*.044,.09,1.978),(x,-.042,1.991),(x-s*.042,-.078,1.933),(x-s*.078,.111,1.869),(x-s*.078,.129,1.914)],.008,6,True)
    culm((-1.55,.078,1.923),(1.557,.078,1.923),.041,9)
    # Top line hangs from short bridles. The gathered right edge is lifted.
    def sheet(u,v):
        q=sin(pi*u)
        fold=sin(31*u+v*1.9)+.4*sin(52*u-v*3.2)
        return ((u-.5)*2.494-.161*u**6*v**1.6+.04*sin(v*pi)*q,
                .081+.13*q*sin(pi*v)+.033*fold*(.19+.81*v)+.046*sin(5.6*u)*v,
                1.852-.108*q-v*(1.29-.456*u**6)+.036*fold*v-.039*sin(11*u)*v)
    diamonds(sheet,48,24,.0033,repair=True)
    for v in [0,1]:
        tube(twist,[sheet(i/48,v) for i in range(49)],.009 if not v else .007,7,True)
        for i in range(17):
            u=(i+.5)/17
            x,z,h=sheet(u,v)
            if not v:
                woodfloat(x,z,h,.928,(0,H+.13*cos(pi*u),.04),i%4==0)
            elif i%2==0:
                ring(tarline,x,z,h-.018,.017,.004,11,4,(H,0,0),.56,1)
                spin(sinker,x,z,h-.032,[(.012,-.057),(.018,-.046),(.019,-.016),(.013,0)],10)
    for u in [0,1]:
        tube(twist,[sheet(u,i/24) for i in range(25)],.008,7,True)
    for i in range(10):
        x,z,h=sheet(i/9,0)
        tube(tarline,[(x-.014,z,h),(x-.011,.043,1.899),(x,.046,1.953),(x+.008,.096,1.966),(x+.012,.126,1.923),(x+.018,z,h),(x-.014,z,h)],.005,6)
    rope(sheet(1,1),(1.328,-.007,1.282),.077,0,.008,twist)
    tie(1.324,-.011,1.292,.058,2,4,.006,twist)
    for k in range(4):
        tube(cord,[(-1.398+.104*cos(i*tau/25+.081*k),.099+.016*k+.032*cos(i*tau/25),1.481+.468*sin(i*tau/25)) for i in range(26)],.011,6)
    tie(-1.396,.124,1.718,.099,2,4,.007,tarline)
    finish(18)

    def fishtrap(x,z,h,r,length,n,nrings):
        # Woven eel pot. Longitudinal ribs alternate over and under the
        # wrapping weft. The entrance narrows to inward-pointing split tips.
        def radius(t):
            return r*(.573+.379*sin(t*pi)**.58+.085*t)
        def pt(a,t,extra=0):
            R=radius(t)+extra
            return (x+R*cos(a),z+length*(t-.5),h+R*sin(a))
        for i in range(n):
            a=i*tau/n
            seq=[pt(a,k/nrings,.004*(-1)**(i+k)) for k in range(nrings+1)]
            tube(split if i%4 else reed,seq,.006,5,True)
        for k in range(nrings+1):
            t=k/nrings
            ring(cane if k%5 else root,x,z+length*(t-.5),h,radius(t),.006 if k%5 else .009,n,4,(H,0,0))
        for u in [0,1]:
            zz=z+(u-.5)*length
            R=radius(u)
            ring(oak,x,zz,h,R,.015,n,6,(H,0,0))
            ring(reed,x,zz+.009,h,R*.945,.007,n,5,(H,0,0))
            if u==0:
                cyl(wet,x,zz,h,R*.947,.011,20,(H,0,0))
                for i in range(9):
                    dx=R*.189*(i-4)
                    box(drift,x+dx,zz-.008,h,.172*R,.013,2*sqrt((R*.952)**2-dx*dx),.002,s=.946+.115*cos(i))
                box(oak,x,zz-.031,h,R*2.19,.033,.052,.004)
            else:
                for i in range(n):
                    a=i*tau/n
                    tube(reed if i%2 else split,[(x+R*w*cos(a),zz-length*v,h+R*w*sin(a)) for w,v in [(.965,0),(.916,.053),(.709,.161),(.412,.271),(.298,.321+.014*cos(5*i))]],.0049,4,True)
                for w,v in [(.916,.053),(.709,.161),(.412,.271)]:
                    ring(twist,x,zz-length*v,h,R*w,.006,22,5,(H,0,0))
        for i in range(4):
            a=(i+.5)*H
            tube(bark,[pt(a,j/14,.006) for j in range(15)],.009,6,True)
        # Suspension line caught loosely over an exterior stave.
        path=[pt(H,.194),pt(H,.351,.062),pt(H,.487,.085),pt(H,.651,.059),pt(H,.827)]
        tube(twist,path,.01,7,True)
        for t in [.21,.81]:
            ring(tarline,x,z+length*(t-.5),h,radius(t)+.009,.008,n,5,(H,0,0))

    begin('eelcreel30','鱼行 · 一对倒须竹篓与堵头')
    fishtrap(-.248,0,.274,.265,1.143,30,19)
    fishtrap(.253,-.102,.213,.204,.878,24,15)
    for x in [-.248,.253]:
        for u in [-1,1]:
            box(wet,x+u*(.157 if x<0 else .13),-.071,.029,.073,.58,.058,.006)
    finish(18)

    def fish(x,z,y,size,a,bronze=False):
        """Fish resting on one side. Latitudinal colour bands and curved
        scale edges follow the same sections, including the tapering tail.
        """
        skin=golden if bronze else flank
        fins=fin if bronze else tail
        def p(u,d,h):
            return (x+size*(u*cos(a)-d*sin(a)),z+size*(d*cos(a)+u*sin(a)),y+size*(.077+h))
        profile=[(-.49,.003,.02,.012),(-.451,-.006,.062,.038),(-.396,-.009,.092,.053),
                 (-.317,-.005,.118,.065),(-.207,0,.139,.077),(-.05,.005,.14,.073),
                 (.079,.002,.113,.06),(.192,-.012,.076,.042),(.27,-.022,.038,.026),(.351,-.029,.026,.019)]
        def skinpoint(section,t,extra=0):
            u,c,w,b=section
            return p(u,c+w*cos(t),b*sin(t)+extra)
        for i in range(14):
            t=i*tau/14
            coords=[skinpoint(q,b) for q in profile for b in [t,t+tau/14]]
            tone=shell if i in [0,1,12,13] else (back if i in [5,6,7,8] else skin)
            mesh(coords,[(j,j+1,j+3,j+2) for j in range(0,len(coords)-2,2)],tone,(0,0,0),None,.934+.06*sin(i*.63),True)
        for section,direction in [(profile[0],-1),(profile[-1],1)]:
            mesh([skinpoint(section,k*tau/14) for k in range(14)],[tuple(range(14))[::direction]],blood if direction<0 else fins,(0,0,0))
        def finplate(pts,thickness=.006):
            n=len(pts)
            verts=[p(u,d,h+b) for b in [-thickness,thickness] for u,d,h in pts]
            poly=[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
            poly.extend([tuple(reversed(range(n))),tuple(range(n,n+n))])
            mesh(verts,poly,fins,(0,0,0))
        finplate([(.292,-.042,0),(.386,-.094,0),(.526,-.132,.01),(.468,-.034,.003),(.51,.064,-.004),(.391,.038,0),(.298,-.006,0)])
        finplate([(-.198,-.105,0),(-.049,-.181,.004),(.119,-.154,.002),(.177,-.057,0)])
        finplate([(.015,.109,0),(.148,.07,0),(.196,.129,.005)])
        finplate([(-.281,.026,.064),(-.208,.031,.075),(-.103,.103,.056),(-.229,.084,.061)])
        for i in range(7):
            tube(shell if i%3==0 else skin,[p(.333,-.033,.006),p(.418,-.082+.016*i,.008),p(.481-.012*cos(i),-.105+.024*i,.011)],size*.0028,4)
        tube(blood,[skinpoint(profile[3],.257+i*.204,.002) for i in range(12)],.0047*size,5)
        tube(shell,[skinpoint(profile[3],.212+i*.211,.0045) for i in range(12)],.0033*size,4)
        eye=p(-.407,-.029,.054)
        cyl(brass,*eye,.023*size,.009*size,11)
        cyl(pupil,*p(-.408,-.029,.062),.014*size,.009*size,12)
        cyl(enamel,*p(-.414,-.034,.068),.004*size,.002*size,7)
        # Small crescent glints follow the round shoulder, not a flat decal.
        for j in range(4,8):
            for k in range(2):
                t=(k+.29)/2
                sec=tuple(v+t*(w-v) for v,w in zip(profile[j],profile[j+1]))
                for q in range(4):
                    ang=.849+.346*q+.089*(k%2)
                    points=[]
                    for i in range(3):
                        f=(sec[0]+(.018 if i==1 else 0),*sec[1:])
                        points.append(skinpoint(f,ang+(i-1)*.158,.0025))
                    tube(shell if (k+q+j)%3 else skin,points,.0026*size,4)

    def steelyard(x,z,h):
        # Balance hangs from above. All three slings end at the pan rim.
        box(oak,x+.558,z-.091,h+.163,.064,.069,.941,.004)
        box(wood,x+.294,z-.09,h+.607,.749,.073,.059,.004)
        batten(wet,(x+.55,z-.09,h+.284),(x+.231,z-.09,h+.592),.046,.055,.004)
        cyl(iron,x+.166,z-.042,h+.599,.014,.197,12,(H,0,0))
        ring(iron,x+.166,z,h+.559,.033,.007,17,6,(H,0,0))
        for u in [-1,1]:
            tube(tarline,[(x+.165+u*.008,z,h+.539),(x+.168+u*.019,z+.002,h+.467),(x+.164+u*.016,z,h+.383)],.005,6)
        spin(nut,x,z,h+.373,[(.019,-.046),(.021,-.025),(.018,.145),(.011,.518),(.009,.703)],16,(0,H,0))
        for dx in [-.034,.005,.164,.691]:
            cyl(brass,x+dx,z,h+.373,.021 if dx<.18 else .014,.021,16,(0,H,0))
        for j in range(35):
            r=.017-.007*j/34
            cyl(ivory if j%5 else brass,x+.203+j*.0136,z,h+.373,r,.0027 if j%5 else .005,10,(0,H,0),False)
        for i in range(3):
            a=tau*i/3
            u=.153*cos(a)
            v=.153*sin(a)
            tube(twist,[(x,z,h+.358),(x+u*.22,z+v*.22,h+.311),(x+u,z+v,h+.052)],.004,6,True)
            ring(brass,x+u,z+v,h+.049,.012,.003,11,5,(H,0,a))
        spin(bent,x,z,h,[(.068,0),(.101,.006),(.155,.037),(.162,.048),(.154,.053),(.151,.043),(.093,.014),(.061,.009)],27)
        ring(brass,x,z,h+.049,.157,.004,30,7)
        dx=.528
        tube(tarline,[(x+dx,z-.016,h+.364),(x+dx,z,h+.395),(x+dx,z+.019,h+.364),(x+dx,z,h+.223),(x+dx,z-.016,h+.364)],.005,6)
        ring(iron,x+dx,z,h+.215,.023,.006,15,5,(H,0,0))
        spin(oxide,x+dx,z,h+.083,[(.038,0),(.049,.012),(.047,.06),(.026,.093),(.018,.108)],8)
        cyl(brass,x+dx,z+.044,h+.122,.012,.008,10,(H,0,0))

    begin('fishmonger30','鱼行 · 鲜鱼盘、杆秤、砧墩与剖鱼刀')
    for side in [-1,1]:
        x=side*.786
        for t in [-1,1]:
            z=t*.317
            box(wet,x,z,.395,.096,.083,.79,.007)
            box(oak,x,z,.067,.102,.095,.127,.007)
        box(drift,x,0,.248,.081,.787,.079,.005)
        box(wood,x,0,.726,.093,.816,.117,.006)
        box(wet,0,.328*side,.723,1.727,.067,.119,.004)
        for u in [-1,1]:
            cyl(iron,x+.041*u,.365*side,.732,.009,.017,9,(H,0,0))
    for i in range(6):
        z=.139*(i-2.5)
        box(oak if i%2 else drift,0,z,.792,1.881,.137,.054,.006,s=.915+.064*cos(i))
        box(wet,0,z*.744,.309,1.657,.094,.05,.003)
    # Customer side is +z. Raised rim on a washed, slatted tray.
    for j in range(9):
        box(wet,-.423,.017+.075*(j-4),.837,.958,.073,.037,.004,s=.895+.086*sin(j*1.69))
    for s in [-1,1]:
        box(drift,-.423,.017+.341*s,.863,.991,.031,.084,.006)
        box(wood,-.423+.484*s,.017,.861,.027,.681,.086,.005)
        for u in [-1,1]:
            cyl(oxide,-.423+.474*u,.017+.359*s,.862,.009,.011,9,(H,0,0))
    for i in range(4):
        for j in range(2):
            k=i*2+j
            fish(-.661+.472*j+.009*cos(4.1*k),-.22+.156*i,.856,.359+.035*sin(5*k),pi*(k%2)+.077*sin(k),k in [2,5,7])
    spin(wood,.438,.142,.819,[(.216,0),(.231,.009),(.235,.112),(.225,.129)],24)
    cyl(drift,.438,.142,.949,.221,.006,26)
    for k in range(8):
        ring(oak,.446,.136,.952,.027+k*.024,.0018,24,4,None,.938,1)
    for j in range(18):
        z=.093+.012*j
        x=.429+.017*cos(1.7*j)
        box(wet,x,z,.952,.104+.07*sin(j*1.692),.002,.002,0,(0,0,.267*sin(j)))
    for a in [.732,2.883,5.066]:
        rod(wet,(.438+.095*cos(a),.142+.095*sin(a),.952),(.438+.221*cos(a),.142+.221*sin(a),.952),.003,4)
    box(steel,.419,.173,.993,.194,.009,.087,.004,(.036,.041,0))
    box(iron,.419,.175,1.036,.19,.013,.008,.001)
    cyl(wood,.601,.175,1.023,.018,.18,14,(0,H,0))
    cyl(oxide,.53,.175,1.023,.022,.029,14,(0,H,0))
    cyl(ferrule,.677,.175,1.023,.019,.015,13,(0,H,0))
    steelyard(.231,-.242,1.026)
    # Inverted slatted boxes below, plus a shallow pail with a stave bail.
    for k in range(2):
        h=.337+.139*k
        for j in range(5):
            box(drift,-.331,.097*(j-2),h+.123,.737,.087,.027,.003,s=.912+.042*cos(j*2))
        for s in [-1,1]:
            box(wet,-.331,.223*s,h+.057,.731,.029,.114,.003)
            box(wood,-.331+.351*s,0,h+.057,.029,.418,.114,.004)
    banded(.42,0,.329,.189,.291,oak,False)
    tube(iron,[(.42+.169*cos(i*pi/17),.083*sin(i*pi/17),.579+.171*sin(i*pi/17)) for i in range(18)],.006,6)
    finish(18)

    begin('livewell30','江边鱼排 · 双浮竹活水鱼箱、掀盖与系索')
    # Open slats let water circulate. A separate pair of bamboo floats
    # on each long side is bound back to the corner frames.
    for j in range(13):
        box(wet,(j-6)*.116,0,.032,.109,.854,.064,.005,s=.91+.081*cos(j))
    for side in [-1,1]:
        x=.734*side
        z=.397*side
        for u in [-1,1]:
            box(wet,x,.385*u,.438,.085,.083,.821,.006)
            for h in [.146,.72]:
                box(wetiron,x,.429*u,h,.093,.015,.131,.004)
                for k in [-1,1]:
                    cyl(ferrule,x,.443*u,h+.035*k,.013,.019,7,(H,0,0))
        for h in [.097,.79]:
            box(oak,0,z,h,1.572,.075,.082,.005)
            box(oak,x,0,h,.083,.849,.082,.005)
        for i in range(18):
            xx=(i-8.5)*.076
            box(wet if i%4 else drift,xx,.397*side,.439,.052,.032,.632,.005,s=.879+.114*cos(i*2.3))
            for h in [.152,.726]:
                cyl(oxide,xx,.414*side,h,.006,.007,8,(H,0,0))
        for i in range(8):
            box(oak if i%3 else drift,x,(i-3.5)*.084,.439,.037,.061,.621,.005,s=.928+.11*cos(i*2.6))
        batten(wet,(x+.029*side,-.338,.139),(x+.029*side,.338,.751),.061,.044)
        for h in [.66,.508]:
            culm((-.99,.536*side,h),(.99,.536*side,h),.073,5,16)
        for xx in [-.728,.009,.728]:
            box(wet,xx,.48*side,.435,.063,.285,.057,.004)
            box(wet,xx,.48*side,.751,.063,.296,.053,.004)
            for i in range(4):
                u=xx+.016*(i-1.5)
                tube(tarline if i%3 else twist,[(u,side*v,h) for v,h in [(.334,.767),(.387,.792),(.609,.788),(.637,.752),(.644,.432),(.617,.402),(.411,.398),(.342,.431),(.334,.767)]],.008,6)
            if xx>.001 and xx<.1:
                box(drift,xx,.422*side,.422,.073,.047,.793,.005)
        for j in range(5):
            box(drift,side*(.394+j*.088),0,.853,.086,.854,.048,.004,s=.911+.075*cos(j*3))
        box(oak,0,.363*side,.854,.747,.126,.049,.004)
        box(iron,side*.32,-.293,.895,.099,.068,.037,.004)
        cyl(steel,side*.32,-.293,.92,.021,.136,14,(0,H,0))
        for u in [-1,1]:
            x0=side*.664
            z0=u*.288
            box(oxide,x0,z0,.882,.094,.071,.014,.004)
            ring(wetiron,x0,z0,.926,.047,.009,18,6,(H,0,0))
            cyl(iron,x0,z0,.893,.023,.025,14)
    tilt=.992
    def hatch(x,t,height=0):
        return (x,-.293+t*cos(tilt)-height*sin(tilt),.917+t*sin(tilt)+height*cos(tilt))
    for j in range(7):
        box(wood if j%2 else oak,*hatch((j-3)*.103,.306),.1,.617,.036,.004,(tilt,0,0),s=.904+.081*sin(j*2.1))
    for v in [.066,.544]:
        box(wet,*hatch(0,v,-.035),.739,.061,.042,.005,(tilt,0,0))
        for u in [-1,1]:
            cyl(steel,*hatch(.303*u,v,.021),.011,.013,9,(tilt,0,0))
    for u in [-1,1]:
        box(oxide,*hatch(.301*u,.091,.024),.042,.176,.013,.003,(tilt,0,0))
        tube(twist,[hatch(.352*u,.491),(.372*u,.147,1.091),(.397*u,.333,.889)],.009,7,True)
        for t in [.043,.133]:
            cyl(ferrule,*hatch(.3*u,t,.038),.011,.017,8,(tilt,0,0))
    tube(wetiron,[hatch(x,.512,h) for x,h in [(-.077,.016),(-.077,.048),(-.067,.069),(.067,.069),(.077,.048),(.077,.016)]],.009,8,True)
    # A bridle lies slack on the adjacent cover boards.
    for side in [-1,1]:
        tube(twist,[(side*.664*cos(t*pi),.288-.065*sin(t*2*pi),.939-.058*sin(t*pi)) for t in [0,.042,.091,.173,.239,.29,.321]],.011,7,True)
        tube(twist,[(side*.664,.288,.939),(side*.593,.309,.912),(side*.523,.199,.895),(side*.589,-.047,.898),(side*.688,-.157,.896),(side*.664,-.288,.932)],.014,8,True)
    finish(18)

    def strawhat(x,z,h,r,tilt):
        c=cos(tilt)
        s=sin(tilt)
        def wp(q,a,b):
            return (x+q*cos(a),z+c*q*sin(a)-s*b,h+s*q*sin(a)+c*b)
        profile=[(r,.001),(.899*r,.024),(.612*r,.089),(.282*r,.159),(.116*r,.184),(.031*r,.189)]
        spin(sedge,x,z,h,[(q,-.012+b) for q,b in reversed(profile)]+profile,44,(tilt,0,0))
        for k in range(36):
            a=k*tau/36
            tube(reed if k%4 else split,[wp(q,a,b+.003) for q,b in profile],.0044,5,True)
            if k%4==0:tube(bark,[wp(q,a,b-.015) for q,b in profile],.005,5)
        for j in range(10):
            u=j/10
            q=r*(1-.906*u)
            b=.006+.199*u
            ring(split if j%2 else tips,*wp(0,0,b),q,.006 if j else .011,36,5,(tilt,0,0))
        ring(tarline,*wp(0,0,.003),r,.006,40,5,(tilt,0,0))
        spin(root,*wp(0,0,.185),[(.037,0),(.029,.012),(.007,.016)],21,(tilt,0,0))
        tube(twist,[wp(.214,pi,-.018),(x-.137,z+.086,h-.238),(x+.023,z+.21,h-.444),(x+.148,z+.146,h-.268),wp(.214,0,-.018)],.006,7,True)

    def strawcape(x,z,h):
        # A layered cape, open down the front. Each folded reed has its own
        # taper, splay and ragged cut end. A woven backing catches light in
        # between the bundles, with separate inner faces visible at the hem.
        def drape(u,v,rise=0):
            gap=.226+.18*v
            a=gap+u*(tau-2*gap)
            radius=.119+.247*min(1,v/.181)**.77-.053*sin(pi*v)+.036*v
            radius+=.013*sin(13*a-v*1.6)+.01*cos(19*a+3*v)+rise
            return (x+radius*sin(a),z+.571*radius*cos(a),
                    h-v*1.134+.037*sin(a-.305)*min(1,7*v)+.017*sin(6*a+1.8)*v)
        for k in range(2):
            coords=[drape(i/38,j*.0784,-k*.015) for j in range(13) for i in range(39)]
            faces0=[]
            for i in range(38):
                for j in range(12):
                    v=j*39+i
                    f=(v,v+1,v+40,v+39)
                    faces0.append(f[::-1] if k else f)
            mesh(coords,faces0,root if k else sedge,(0,0,0),None,.735 if not k else .651,True)
        for u in [0,1]:
            tube(root,[drape(u,j*.05,.002) for j in range(20)],.013,6)
        for layer in range(4):
            top=[0,.154,.386,.645][layer]
            bottom=[.241,.512,.772,.997][layer]
            count=[69,94,91,103][layer]
            for j in range(count):
                u=(j+.46)/count
                end=bottom+rnd.uniform(-.028,.036)
                spread=rnd.uniform(-.013,.013)
                width=rnd.uniform(.49,.77)/count
                verts=[]
                polys=[]
                for k in range(5):
                    t=.25*k
                    v=top+t*(end-top)
                    mid=u+spread*t+.002*sin(j*3.2+t*6)
                    w=width*(1-.861*t**5)
                    lift=.011+.017*t+.043*t**3+.008*sin(1.7*j+t)
                    for q in [-1,0,1]:
                        verts.append(drape(mid+q*w,v,lift+(.013 if q==0 else 0)))
                    if k:
                        b=3*k
                        for d in [0,1]:
                            f=(b+d-3,b+d-2,b+d+1,b+d)
                            polys.append(f)
                tone=rnd.choices([tips,sedge,reed,root],[.29,.48,.087,.143])[0]
                mesh(verts,polys,tone,(0,0,0),None,rnd.uniform(.771,1.027))
                # The outermost row parts at the hem. Give those ends backs.
                if layer==3:
                    mesh(verts[-6:],[(3,4,1,0),(4,5,2,1)],root,(0,0,0),None,.875)
        for k in [0,.015,.166,.406,.674]:
            tube(twist if k else cord,[drape(i/46,k,.043) for i in range(47)],.008 if k>.041 else .012,6,True)
        for u in [0,1]:
            tube(twist,[drape(u,.153,.031),(x,z+.237,h-.196),(x+.041*(2*u-1),z+.247,h-.267),(x+.032*(2*u-1),z+.251,h-.412)],.009,7,True)

    begin('reedcoat30','渔舍 · 破蓑、篾笠与竹挂架')
    for u in [-1,1]:
        x=.609*u
        box(wet,x,-.075,.054,.147,.813,.108,.011,seg=2)
        culm((x,-.115,.069),(x,-.115,1.927),.044,6)
        for q in [-1,1]:
            batten(drift,(x,-.061+q*.328,.093),(x,-.115+q*.024,.632),.057,.065)
        tie(x,-.115,.653,.049,2,4,.006,twist)
        tie(x,-.115,1.802,.049,2,5,.006,twist)
    culm((-.821,-.044,1.81),(.821,-.044,1.81),.042,5)
    culm((-.688,-.041,.276),(.688,-.041,.276),.035,4)
    for x in [-.609,.609]:
        for y in [.277,1.807]:
            tie(x,-.041,y,.047,0,5,.006,twist)
    for x in [-.302,.407]:
        cyl(wood,x,.032,1.809,.019,.229,13,(H,0,0))
        cyl(iron,x,.145,1.809,.026,.019,10,(H,0,0))
    ring(twist,-.302,.088,1.755,.073,.009,19,6,(H,0,0),.559,1)
    for u in [-1,1]:
        batten(oak,(-.302,.088,1.685),(-.302+.222*u,.088,1.52),.033,.022)
        tube(tarline,[(-.302+.03*u,.088,1.69),(-.302+.096*u,.109,1.664),(-.302+.137*u,.098,1.649)],.009,6)
    strawcape(-.302,.096,1.698)
    tube(tarline,[(.407,.099,1.827),(.359,.132,1.744),(.394,.148,1.691),(.445,.123,1.741),(.407,.099,1.827)],.006,6)
    strawhat(.407,.258,1.38,.348,-1.214)
    finish(18)

    def hamper(x,z,h,R,depth,count=32,rows=16):
        """Open wickerwork. Strips pass over and under every other upright.
        Inside faces use separate vertices, avoiding zero vertex normals.
        """
        def pt(a,t,d):
            r=R*(.703+.275*t+.101*sin(pi*t))+d
            return (x+cos(a)*r,z+sin(a)*r,h+t*depth)
        def reedstrip(v,mt,shade,flip=False):
            faces0=[]
            for i in range(0,len(v)-2,2):
                f=(i,i+1,i+3,i+2)
                faces0.append(f[::-1] if flip else f)
            mesh(v,faces0,mt,(0,0,0),None,shade,True)
            mesh(v,[f[::-1] for f in faces0],mt,(0,0,0),None,.839*shade,True)
        cyl(bark,x,z,h+.011,.708*R,.022,count)
        for j in range(rows):
            v=[]
            for i in range(count+1):
                a=i*tau/count
                d=.004*(-1)**(i+j)
                for t in [(j+.051)/rows,(j+.95)/rows]:
                    v.append(pt(a,t,d))
            reedstrip(v,reed if j%4 else split,.922+.087*cos(j*1.4),True)
        for i in range(count):
            v=[]
            for j in range(rows+1):
                d=-.004*(-1)**(i+j)
                for u in [-.192,.192]:
                    v.append(pt((i+u)*tau/count,j/rows,d))
            reedstrip(v,split if i%3 else bark,.881+.118*sin(i*1.4))
        for t,r in [(0,.702),(.032,.733),(.922,.998),(.963,.995),(1,.99)]:
            ring(bark if .05<t<.95 else split,x,z,h+depth*t,r*R,.008 if t!=1 else .012,count,6)
        if R>.22:
            for i in range(16):
                a=tau*(i+.25)/16
                tube(reed,[pt(a,t,d) for t,d in [(.923,-.011),(.956,.011),(1.012,.013),(1.028,0),(1.007,-.013),(.954,-.016)]],.005,5,True)

    begin('fishyoke30','鱼市脚夫 · 竹扁担、篾筐与松开的提绳')
    for side in [-1,1]:
        x=.611*side
        hamper(x,0,.008,.294,.437,32,17)
        for j in [-1,1]:
            for i in [-1,1]:
                xx=x+.176*i
                zz=.226*j
                tube(twist,[(xx,zz,.407),(xx,.253*j,.434),(xx,.227*j,.463),(xx,.208*j,.437),(xx,zz,.408)],.007,6)
                # Loose retaining cords lie in loops along the outside.
                tube(twist,[(xx,.238*j,.443),(x+.121*i,.307*j,.341),(x+.058*i,.312*j,.257+.018*i),(x+.027*side,.303*j,.217),(x+.077*side,.294*j,.363),(x+.089*side,.285*j,.454),(x+.094*side,.125*j,.497),(x+.092*side,.033*j,.488)],.007,7,True)
        if side>0:
            # Removable woven lid seated just inside the rim.
            cyl(split,x,0,.411,.274,.015,32)
            for j in range(21):
                d=.025*(j-10)
                w=2*sqrt(.268**2-d*d)
                box(reed if j%2 else bamboo,x+d,0,.422,.022,w,.009,.002,s=.92+.103*cos(j*.857))
            for j in [-1,1]:
                box(cane,x,j*.121,.435,.481,.033,.016,.002)
                for k in [-1,1]:
                    cyl(oxide,x+k*.213,j*.12,.445,.006,.005,8)
            ring(bark,x,0,.417,.269,.014,31,6)
        else:
            cloth(cerulean,x,0,.224,.422,.332,.142,2,.003)
            for k in range(4):
                a=tau*k/4
                woodfloat(x+.135*cos(a),.133*sin(a),.337,.998,(0,H,a+H),k in [1,3])
            for j in range(3):
                ring(seine,x,0,.35+.018*j,.173,.011,23,5)
    # A bent shoulder pole rests across the two basket rims. Its section is
    # a broad split bamboo with rounded corners, not a round staff.
    def pole(t,q,v):
        x=.943*t
        width=.034+.014*(1-t*t)
        return (x,.027*(1-t*t)+q*width,.443+.073*(1-t*t)+v*.011+.004*(1-q*q))
    coords=[]
    poly=[]
    for j in range(33):
        for q,v in [(-1,-.5),(-.75,-1),(.75,-1),(1,-.5),(1,.5),(.75,1),(-.75,1),(-1,.5)]:
            coords.append(pole(j/16-1,q,v))
        if j:
            for k in range(8):
                a=(j-1)*8+k
                b=(j-1)*8+(k+1)%8
                poly.append((a,b,b+8,a+8))
    poly.extend([tuple(reversed(range(8))),tuple(range(256,264))])
    mesh(coords,poly,cane,(0,0,0))
    for k in range(3):
        tube(reed,[pole(j/16-1,(k-1)*.66,.966) for j in range(33)],.002,5)
    for side in [-1,1]:
        t=side*.751
        for j in range(6):
            u=t+.01*(j-2.5)
            tube(tarline,[pole(u,q,v) for q,v in [(-1,-1),(1,-1),(1.13,0),(1,1.4),(-1,1.4),(-1.13,0),(-1,-1)]],.005,5)
        cyl(wood,*pole(side*.931,0,1),.013,.057,13)
    # Worn shoulder wrap stitched down both edges.
    box(linen,0,.026,.519,.263,.111,.042,.018,seg=2)
    for u in [-1,1]:
        for j in range(12):
            box(cord,.021*(j-5.5),.026+u*.047,.536,.013,.005,.004,.001,(0,0,.25))
    finish(18)

    begin('mendstool30','补网处 · 竹凳、梭子、线团和浮子篓')
    x=-.243
    z=-.157
    for u in [-1,1]:
        for v in [-1,1]:
            xx=x+u*.215
            zz=z+v*.178
            culm((xx,zz,.004),(xx,zz,.417),.034,2,12)
            tie(xx,zz,.354,.036,2,4,.005,twist)
        for h in [.146,.399]:
            rod(cane,(x-.264,z+u*.176,h),(x+.264,z+u*.176,h),.024,12)
            rod(bark,(x+u*.215,z-.201,h-.031),(x+u*.215,z+.201,h-.031),.021,12)
    for j in range(13):
        xx=x+.04*(j-6)
        box(cane if j%3 else reed,xx,z,.434,.036,.43,.024,.006,s=.873+.103*sin(3.69*j))
        for u in [-1,1]:
            cyl(iron,xx,z+u*.176,.447,.004,.005,8)
    def laidout(u,v):
        if v<=.25:
            f=v/.25
            zz=-.303+.357*f
            h=.452+.006*sin(9*u)
        elif v<=.666667:
            f=(v-.25)/(.666667-.25)
            zz=.074+.047*f+.011*sin(22*u+5*f)*sin(pi*f)
            h=.442-.424*f
        else:
            f=(v-.666667)/.333333
            zz=.121+.424*f+.029*sin(8*u)*f
            h=.016+.006*sin(19*u+f*7)
        xx=x+(u-.5)*(.362+.289*v*v)+.093*v*v+.016*sin(tau*v)
        return xx,zz,h
    diamonds(laidout,20,24,.0034,tarline,5,True)
    for j in [0,1]:
        tube(seine,[laidout(j,k/24) for k in range(25)],.007,7,True)
        tube(mended,[laidout(k/20,j) for k in range(21)],.005,6,True)
    for i in range(5):
        xx,zz,h=laidout(1,i/5)
        woodfloat(xx,zz,max(.021,h if i else h+.021),.585,(H if i in [0,1,4] else 0,0,0),i%2)
    # Slotted wooden netting shuttle. Cord runs through the eye and round
    # the end notches. A single strand trails down to the last repaired knot.
    for u in [-1,1]:
        tube(reed,[(x-.166,z+.019*u,.474),(x-.123,z+.016*u,.474),(x+.097,z+.019*u,.474),(x+.141,z+.014*u,.474),(x+.176,z,.474)],.007,6,True)
    box(bark,x-.103,z,.474,.027,.039,.012,.002)
    box(reed,x+.011,z,.474,.182,.009,.012,.002)
    for k in range(9):
        zz=z+.002*(k-4)
        hh=.474+.004*(k%3)
        tube(mended,[(x+xx,zz,hh+dy) for xx,dy in [(-.145,-.011),(.072,-.01),(.089,-.005),(.091,.005),(.069,.01),(-.132,.01),(-.145,.004),(-.145,-.011)]],.0025,5)
    tube(mended,[(x+.061,z,.484),(x+.108,z-.037,.467),(x+.122,z-.085,.466),(x+.047,z-.116,.463),laidout(.574,0)],.003,5,True)
    for j in range(4):
        xx=.328+.081*cos(2.5*j)
        zz=-.099+.098*sin(2.5*j)
        woodfloat(xx,zz,.176,1.007,(0,H,.58*j),j!=2)
    hamper(.328,-.099,.009,.217,.202,24,9)
    for j in range(5):
        ring(twist,.328,-.099,.042+.024*j,.139,.014,21,5)
    for k in range(2):
        xx=.219+.176*k
        zz=.283+.057*k
        cyl(wood,xx,zz,.099,.035,.189,14)
        for y in [.012,.189]:
            cyl(nut,xx,zz,y,.077,.024,17)
            ring(reed,xx,zz,y,.069,.004,17,5)
        cyl(twist if k else mended,xx,zz,.1,.054,.155,20)
        tie(xx,zz,.099,.056,2,14,.005,twist if k else mended)
        for q in [-1,1]:
            tube(tarline if k else cord,[(xx+.061*cos(i*.43),zz+.061*sin(i*.43),.051+.103*(i/26 if q>0 else 1-i/26)) for i in range(27)],.003,5)
    tube(mended,[(.161,.28,.077),(.145,.359,.028),(.107,.394,.008),(.06,.39,.006),laidout(.833,1)],.004,6)
    finish(18)

build_net30()
