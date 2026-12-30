"""North bank boatyard and grain landing. Metres, local front +z.
Run as the 'quay' collection of atelier30.py.
"""
def build_quay30():
    rnd=random.Random(490421)
    weather=mat('晒白杉木',0x937457,.87,0,1)
    pitch=mat('黑桐油',0x38291c,.42,0,1)
    pine=mat('杉木新茬',0xd3a463,.8,0,1)
    beam=mat('桐油老木',0x64412d,.71,0,1)
    tar=mat('油浸棕绳',0x544430,.96,0,2)
    ropewax=mat('油麻',0xa08359,.86,0,2)
    rust=mat('水锈',0x744531,.84,.29)
    stone=mat('花岗石台基',0x7e7a70,.88)
    mossy=mat('水线青苔',0x56523c,.99)
    cobalt=mat('靛青布封皮',0x233e46,.91,0,2)
    jute=mat('麻袋灰米色',0xae9568,.97,0,2)
    endgrain=mat('木芯',0xb1885b,.91,0,1)

    def stud(x,z,y,size=.018):
        cyl(oxide,x,z,y,size*1.6,.008,15,(H,0,0))
        cyl(ferrule,x,z+.004,y,size,.02,6,(H,0,0))

    def spool(x,z,y,r,h,turns,radius,ma,axis=2):
        path=[]
        count=turns*24
        for i in range(count+1):
            t=i/count
            a=tau*turns*t
            d=(t-.5)*h
            u=(r+.001*cos(7*a))*cos(a)
            v=(r+.001*cos(7*a))*sin(a)
            path.append((x+u,z+v,y+d) if axis==2 else (x+u,z+d,y+v))
        tube(ma,path,radius,8,True)

    def hand_crank(x,z,y,span):
        cyl(iron,x,z,y,.048,.11,20,(H,0,0))
        batten(oxide,(x,z+.042,y),(x+span*.8,z+.042,y+span*.6),.033,.046)
        stud(x,z+.088,y,.024)
        x+=span*.8
        y+=span*.6
        spin(nut,x,z+.06,y,[(.026,0),(.033,.016),(.022,.055),(.025,.121),(.032,.148),(.027,.159)],18,(-H,0,0))
        stud(x,z+.22,y,.013)

    def timber_skid(w,d):
        for side in [-1,1]:
            z=side*(d/2-.115)
            box(beam,0,z,.075,w,.164,.15,.012,seg=2)
            for u in [-1,1]:
                x=u*(w/2-.148)
                box(weather,x,0,.189,.149,d,.111,.009,seg=2)
                cyl(iron,x,z,.246,.032,.01,16)
                cyl(ferrule,x,z,.259,.018,.028,6)
                box(iron,x+u*.113,z,.077,.05,.17,.154,.004)

    begin('quayderrick30','渡口 · 双轮木吊架与手摇卷筒')
    # The rope follows both sheave grooves, down to a forged, open hook.
    timber_skid(1.56,1.1)
    for z in [-.322,.322]:
        box(wood,-.502,z,.189,.434,.178,.114,.008)
        batten(beam,(-.5,z,.241),(-.5,.056*(1 if z>0 else -1),1.148),.111,.101,.006)
        batten(oak,(.61,z,.244),(-.498,z*.38,1.77),.103,.124,.007)
        box(beam,-.495,z*.39,1.355,.199,.114,2.42,.012,seg=2)
        box(wood,.054,z*.39,2.407,1.857,.116,.191,.013,seg=2)
        batten(beam,(-.481,z*.39,1.411),(.566,z*.39,2.35),.143,.108,.008)
        box(oxide,-.476,z*.584,2.409,.218,.018,.144,.006)
        for x in [-.547,-.405]:
            for h in [2.369,2.452]:stud(x,z*.594,h,.016)
        for x in [-.184,.801]:
            box(iron,x,z*.579,2.412,.13,.018,.165,.007)
            for a in [-1,1]:
                cyl(steel,x+a*.043,z*.625,2.408,.009,.033,9,(H,0,0))
    for h in [.292,1.032,1.69,2.198,2.528]:
        box(oxide,-.496,0,h,.223,.396,.056,.005)
        for x in [-.56,-.429]: stud(x,.199,h,.011)
    for x in [-.184,.801]:
        spin(iron,x,0,2.413,[(.141,-.058),(.142,-.036),(.111,-.02),(.111,.02),(.142,.036),(.141,.058)],28,(H,0,0))
        cyl(steel,x,0,2.413,.031,.419,18,(H,0,0))
        stud(x,.215,2.413,.029)
    for k in [-1,1]:
        box(wood,-.226,k*.174,.784,.744,.079,.157,.009)
        batten(oak,(-.476,k*.165,.316),(.066,k*.165,.79),.076,.076)
        box(iron,-.105,k*.217,.784,.281,.018,.114,.006)
        for x in [-.209,.008,-.502]: stud(x,k*.232,.782)
        cyl(beam,-.101,k*.117,.785,.151,.031,24,(H,0,0))
        ring(iron,-.101,k*.117,.785,.151,.016,30,6,(H,0,0))
    cyl(wood,-.101,0,.785,.098,.266,24,(H,0,0))
    cyl(iron,-.101,0,.785,.043,.543,24,(H,0,0))
    spool(-.101,0,.785,.112,.171,6,.015,ropewax,1)
    hand_crank(-.101,.277,.785,.327)
    path=[(-.21,-.086,.788),(-.279,-.019,1.899)]
    path+=[(-.184-.127*cos(t*H/11),0,2.413+.127*sin(t*H/11)) for t in range(12)]
    path+=[(.801+.127*sin(t*H/11),0,2.413+.127*cos(t*H/11)) for t in range(12)]
    path.extend([(.928,0,1.575),(.947,0,1.506),(.97,0,1.464),(.944,0,1.423),(.908,0,1.422),(.883,0,1.467),(.917,0,1.527),(.911,0,1.636)])
    tube(ropewax,path,.015,9,True)
    spool(.922,0,1.567,.025,.072,6,.0065,tar)
    ring(iron,.929,0,1.386,.049,.013,22,8,(H,0,0))
    tube(oxide,[(.928,0,1.348),(.929,0,1.301),(.984,0,1.227),(.984,0,1.193),(.954,0,1.155),(.906,0,1.144),(.861,0,1.172),(.852,0,1.205),(.862,0,1.243)],.021,11,True)
    cyl(iron,.928,0,1.327,.033,.058,12)
    for z in [-.126,.126]:
        box(endgrain,-.495,z,2.568,.183,.113,.007,.001)
    finish(18)

    begin('quaycapstan30','过驳 · 立式绞关与止回铁爪')
    timber_skid(1.26,1.04)
    for i in range(5):
        box(weather,0,.146*(i-2),.279,1.108,.142,.068,.006,s=.87+.145*cos(i))
    spin(iron,0,0,.31,[(.366,0),(.376,.019),(.353,.047),(.239,.057),(.229,.096)],36)
    for i in range(16):
        a=i*tau/16
        cyl(ferrule,.303*cos(a),.303*sin(a),.368,.016,.027,6)
        box(oxide,.289*cos(a),.289*sin(a),.436,.077,.081,.062,.003,(0,0,a+.29))
    cyl(iron,0,0,.431,.287,.072,32)
    for side in [-1,1]:
        batten(steel,(.422*side,.194*side,.441),(.194*side,.216*side,.441),.059,.049)
        cyl(oxide,.422*side,.194*side,.396,.046,.159,16)
        cyl(ferrule,.422*side,.194*side,.49,.021,.027,6)
    profile=[(.291,.46),(.302,.495),(.283,.538),(.204,.591),(.178,.722),(.178,.815),(.212,.972),(.271,1.014),(.285,1.056),(.27,1.105)]
    spin(beam,0,0,0,profile,32)
    for i in range(24):
        a=i*tau/24
        tube(umber,[(r*cos(a),r*sin(a),y) for r,y in profile],.004,5)
    for y,r in [(.49,.3),(.547,.273),(1.062,.283),(1.093,.276)]:
        ring(oxide,0,0,y,r,.017,38,7)
    # Hemp cable seated in the waisted barrel rather than through its cheeks.
    line=[]
    for i in range(241):
        a=i*tau/30
        h=.607+i*.00124
        r=.2+1.12*(h-.765)**2
        line.append((r*sin(a),r*cos(a),h))
    tube(ropewax,line,.019,9,True)
    tube(ropewax,[(0,.228,.607),(-.266,.249,.608),(-.462,.28,.553),(-.545,.321,.415),(-.586,.37,.264),(-.673,.43,.065),(-.783,.438,.02),(-.907,.394,.02)],.019,9,True)
    spin(nut,0,0,1.093,[(.211,0),(.215,.033),(.204,.265),(.181,.294)],20)
    for y in [1.131,1.242,1.343]:
        cyl(oxide,0,0,y,.219,.034,24,None,False)
    for j in range(4):
        a=.53+H*j
        h=1.185 if j%2 else 1.291
        box(black,.21*cos(a),.21*sin(a),h,.044,.112,.087,.003,(0,0,a))
        batten(wood,(0,0,h),(.642*cos(a),.642*sin(a),h),.079,.069,.008)
        for t in [.608,.724,.797,.873,.945]:
            rod(wood if t>.61 else iron,(t*cos(a),t*sin(a),h),((t+.082)*cos(a),(t+.082)*sin(a),h),.037 if t>.61 else .047,16)
        rod(pine,(1.026*cos(a),1.026*sin(a),h),(1.03*cos(a),1.03*sin(a),h),.033,15)
    cyl(iron,0,0,1.394,.092,.027,20)
    cyl(ferrule,0,0,1.428,.042,.041,8)
    finish(18)

    def sawhorse(x,z,y,w,leg=.083):
        for side in [-1,1]:
            batten(beam,(x,z+side*(w*.45-leg*.5),.008),(x,z+side*w*.225,y-.037),leg,leg,.005)
            stud(x,z+side*w*.3,y-.091,.012)
        box(weather,x,z,y-.045,leg*1.41,w,.09,.006)
        box(wood,x,z,.145,leg*.74,w*.923,.049,.004)
        for u in [-1,1]:
            cyl(iron,x,z+u*w*.268,y,.011,.006,10)

    def plane(x,z,h,length):
        # A transverse wooden handgrip passes through the stock.
        for u in [-1,1]:
            box(nut,x,z+u*.038,h+.037,length,.018,.074,.005,seg=2)
            box(beam,x+.047,z+u*.036,h+.043,.073,.006,.006,.001)
        box(wood,x-.25*length-.009,z,h+.037,.5*length-.018,.061,.074,.004)
        box(wood,x+.25*length+.022,z,h+.037,.5*length-.044,.061,.074,.004)
        box(iron,x+.03,z,h+.073,.009,.055,.176,.001,(0,.416,0))
        box(steel,x+.066,z,h+.151,.01,.056,.009,.001,(0,.416,0))
        box(pine,x+.002,z,h+.084,.021,.047,.118,.003,(0,.389,0))
        cyl(beam,x+.093,z,h+.04,.016,.339,17,(H,0,0))
        for u in [-1,1]:
            cyl(wood,x+.093,z+.17*u,h+.04,.014,.005,16,(H,0,0))
        cyl(oxide,x+.006,z,h+.063,.006,.103,10,(H,0,0))
        box(pitch,x,z,h+.003,length,.094,.006,.001)

    def curl(x,z,h,ang,s):
        # A shaved ribbon has two faces, rolled edges and an open centre.
        verts=[]
        polys=[]
        for i in range(32):
            a=i*.28
            r=(.021-.00037*i)*s
            for u,v in [(-1,-1),(1,-1),(1,1),(-1,1)]:
                dx=(r-v*.00072)*sin(a)
                dz=(u*.008+.00029*i)*s
                verts.append((dx*cos(ang)-dz*sin(ang),dx*sin(ang)+dz*cos(ang),.021*s-(r-v*.00072)*cos(a)))
                if i:
                    p=4*i+len(verts)%4
                    q=4*i+(len(verts)-1)%4
                    polys.append((q-4,p-4,p,q))
        polys.extend([(3,2,1,0),(124,125,126,127)])
        mesh(verts,polys,pine if s>.88 else edge,(x,z,h),None,1,True)

    begin('shipwright30','船排 · 绷弦木锯、横把木刨与刨花')
    for x in [-.724,.724]:
        sawhorse(x,0,.729,.787,.105)
        box(oak,x,0,.336,.124,.536,.091,.006)
        for z in [-.257,.257]:
            box(wood,x,z,.314,.111,.096,.167,.006)
    box(beam,0,0,.31,1.698,.114,.119,.006)
    for j in range(5):
        z=(j-2)*.157
        box(weather if j%2 else wood,.003*cos(j),z,.779,1.933+.009*sin(j),.156,.1,.007,s=.9+.053*cos(j))
        for x in [-.72,.72]:
            cyl(umber,x,z,.829,.012,.003,10)
            cyl(oxide,x,z,.831,.007,.003,8)
    for x in [-.86,.86]:
        box(beam,x,.382,.764,.181,.088,.12,.005)
        stud(x,.429,.767,.022)
    for j in range(10):
        box(pitch,-.68+j*.132,.3,.828,.03,.024,.005,.002)
    # Timber offcuts and long boards on the lower stretcher.
    for j in range(4):
        box(wood if j%2 else oak,.044*sin(j*2.1),.014*cos(j),.389+.042*j,1.821-.073*j,.283-.035*j,.042,.004,(0,0,.033*cos(j*1.3)))
    for u in [-1,1]:
        x=.481*u-.106
        box(oak,x,-.323,1.013,.052,.055,.488,.006)
        cyl(iron,x,-.276,1.124,.015,.125,13,(H,0,0))
        cyl(ferrule,x,-.214,1.124,.021,.008,16,(H,0,0))
    # Traditional tensioned frame saw. Cut teeth are actual prisms.
    for u in [-1,1]:
        x=-.106+.414*u
        box(nut,x,-.254,1.152,.051,.046,.415,.009,(0,.042*u,0),seg=2)
        cyl(steel,x,-.254,.984,.021,.097,14,(0,H,0))
        cyl(iron,x,-.254,1.308,.007,.061,10,(H,0,0))
        cyl(brass,x,-.228,1.158,.009,.011,9,(H,0,0))
        box(oxide,x,-.254,.979,.057,.055,.036,.003)
    box(wood,-.106,-.254,1.16,.971,.035,.044,.003)
    box(steel,-.106,-.254,.979,.82,.005,.051,.001)
    for i in range(72):
        x=-.479+i*.0104
        mesh([(u,v,h) for v in [-.002,.002] for u,h in [(0,0),(.003,-.009),(.01,0)]],
             [(0,1,2),(5,4,3),(0,3,4,1),(1,4,5,2),(2,5,3,0)],ferrule,(x,-.254,.954))
    for k in [-1,1]:
        tube(twist,[(-.542+i*.016,-.254+k*.005*cos(.56*i),1.313+k*.005*sin(.56*i)) for i in range(55)],.003,5)
    batten(bark,(-.047,-.247,1.136),(-.107,-.247,1.397),.021,.014)
    box(pine,-.042,.024,.863,1.643,.236,.068,.006)
    for j in range(3):
        box(edge,-.052+.003*j,.022,.8975+j*.001,1.611,.003,.001,0,(0,0,.023*j))
    plane(-.192,.038,.897,.384)
    # A pinned stop, a bevel square and a long paring chisel.
    box(beam,-.776,.003,.904,.052,.278,.035)
    for z in [.103,-.066]:cyl(steel,-.777,z,.924,.009,.007,7)
    box(walnut,.567,.268,.847,.389,.047,.036,.004)
    box(steel,.727,.082,.868,.033,.373,.007,.001)
    cyl(brass,.728,.265,.874,.008,.005,12)
    for i in range(24):
        box(coal,.722,.22-i*.012,.872,.01 if i%5 else .02,.0013,.001,0)
    cyl(wood,-.619,.222,.849,.02,.184,14,(0,H,0))
    cyl(oxide,-.517,.222,.849,.019,.025,14,(0,H,0))
    box(steel,-.402,.222,.841,.219,.027,.011,.001,(0,.061,0))
    for j in range(34):
        x=rnd.uniform(-.53,.327)
        z=rnd.uniform(.229,.376) if j%2 else rnd.uniform(-.207,-.122)
        if x<-.288 and z>.207 and z<.267:continue
        curl(x,z,.829,rnd.random()*tau,rnd.uniform(.58,1.1))
    for j in range(8):
        curl(.097+.058*j,.043+.033*sin(j*5),.897,j*1.32,.986)
    finish(18)

    begin('caulking30','木船补缝 · 棕榔头、捻凿、油灰和麻缕')
    for x in [-.629,.629]:
        sawhorse(x,0,.51,.801)
    box(beam,0,0,.26,1.366,.087,.076,.005)
    for x in [-.629,.629]:box(oak,x,0,.263,.102,.576,.083,.005)
    for j in range(4):
        z=(j-1.5)*.172
        box(weather if j%2 else oak,.041*cos(j*3),z,.556,1.866-.081*j,.166,.092,.007,s=1-.062*j)
        for x in [-.633,.633]:
            for t in [-1,1]:
                cyl(pitch,x,z+.044*t,.602,.012,.004,13)
                cyl(ferrule,x,z+.044*t,.603,.006,.003,8)
    for j in [-1,0,1]:
        z=.172*j
        tube(pitch if j<=0 else tar,[(-.819+k*.033,z+.001*sin(8*k),.594+.003*cos(k)) for k in range(50)],.0074,8)
    # Oakum unravels from a low skein directly into the board seam.
    spool(-.486,-.167,.677,.117,.133,8,.0093,ropewax)
    for i in range(5):
        ring(tar,-.484,-.167,.608+.033*i,.087,.021,26,6)
    for j in range(6):
        tube(ropewax if j%2 else twist,[(-.597,-.209,.733),(-.565,-.253,.718),(-.449,-.281,.699),(-.343,-.229,.625),(-.296,-.185,.611)]+[(-.237+.029*k,-.172+.007*cos(k+j),.606+.005*sin(k+j)) for k in range(16)],.0037,5,True)
    # Caulking mallet with iron bands, and a fan of three spreading irons.
    spin(nut,-.185,.128,.657,[(.032,-.15),(.048,-.133),(.055,-.115),(.04,-.067),(.042,.06),(.055,.109),(.052,.132),(.04,.147)],20,(H,0,0))
    for u in [-1,1]:
        cyl(iron,-.185,.128+u*.117,.657,.056,.024,22,(H,0,0))
        cyl(endgrain,-.185,.128+u*.149,.657,.035,.008,18,(H,0,0))
    rod(wood,(-.186,.134,.658),(-.659,.234,.625),.023,17)
    rod(beam,(-.549,.21,.633),(-.665,.234,.625),.025,17)
    for j in range(3):
        x=.161+.084*j
        spin(oxide,x,.169,.62,[(.02,-.093),(.02,-.082),(.014,-.06),(.011,.036),(.017,.089)],13,(H,0,0))
        box(steel,x,.064,.618,.036+.008*j,.046,.009,.002,(-.21,0,0))
    x=.611
    z=-.081
    spin(oxide,x,z,.602,[(.147,0),(.153,.019),(.163,.222),(.154,.222),(.141,.044)],29)
    for y in [.631,.792,.827]:
        ring(steel,x,z,y,.153 if y<.64 else .162,.007,30,7)
    cyl(ash,x,z,.766,.158,.023,29)
    for i in range(32):
        a=rnd.random()*tau
        r=.131*sqrt(rnd.random())
        ellipse(ash if i%3 else linen,x+r*cos(a),z+r*sin(a),.777,.024,.016,.009,(0,0,a),n=9,steps=4)
    for u in [-1,1]:stud(x+.161*u,z,.793,.011)
    tube(iron,[(x+.168*cos(i*pi/24),z+.071*sin(i*pi/24),.798+.19*sin(i*pi/24)) for i in range(25)],.006,8)
    batten(wood,(.61,-.089,.726),(.487,-.223,1.031),.042,.016)
    for i in range(6):
        a=i*.231
        tube(ash,[(x+.165*cos(a),z+.165*sin(a),.822),(x+.166*cos(a),z+.166*sin(a),.801),(x+.161*cos(a),z+.161*sin(a),.728-.037*sin(i*8))],.004+i*.001,6)
    finish(18)

    def abacus(x,z,y):
        for u in [-1,1]:
            box(umber,x+.16*u,z,y+.014,.014,.188,.028,.002)
            box(umber,x,z+.091*u,y+.014,.336,.013,.029,.002)
            for q in [-1,1]:
                box(bent,x+.16*u,z+.09*q,y+.029,.017,.015,.003,.0005)
                cyl(brass,x+.16*u,z+.09*q,y+.032,.0028,.003,8)
        box(nut,x,z-.025,y+.015,.308,.011,.029,.001)
        for j in range(13):
            xx=x+.023*(j-6)
            cyl(bamboo,xx,z,y+.014,.0026,.174,8,(H,0,0))
            for k in range(7):
                if k<2:
                    zz=-.075+.014*k+(.024 if (k==1 and j in [1,7,8,11]) else 0)
                else:
                    zz=.075-.014*(k-2)-(.031 if (7-k)<=(0,3,4,1,2,1,0,0,2,1,4,2,0)[j] else 0)
                spin(walnut if j%3 else pitch,xx,z+zz,y+.014,[(.006,-.0063),(.01,-.004),(.011,0),(.01,.004),(.006,.0063)],10,(H,0,0))
            if j%3==0:cyl(ivory,xx,z-.025,y+.03,.0024,.002,8)

    def quay_plaque(x,z,y):
        # Painted vertical 渡口. Strokes are on the panel itself, no font lookup.
        box(beam,x,z,y,.181,.027,.35,.006)
        box(pine,x,z+.014,y,.159,.004,.324,.001)
        for q in [-1,1]:
            cyl(iron,x+.069*q,z+.017,y+.146,.006,.009,10,(H,0,0))
        strokes=[[(0,1),(1.7,2)], [(-.25,4),(1.2,5)],[(.1,9.3),(2.2,6.2)],
                 [(5.2,0),(6.2,1.1)],[(9.8,1.8),(3.3,1.8),(3.1,6.6),(2.1,9.8)],
                 [(3.1,3.7),(10.1,3.7)],[(5,2.6),(5,5.4),(8,5.4),(8.3,2.5)],
                 [(4,6.5),(9.1,6.35),(7.7,8.25),(4,10)],[(4.7,6.5),(6.6,8.5),(9.8,10)],
                 [(.9,12.7),(1.3,21.4)],[(1,13.1),(9,13),(8.6,21.3)],[(1.3,20.7),(8.6,20.55)]]
        for i,stroke in enumerate(strokes):
            tube(ink,[(x+.0114*(u-5),z+.018,y+.116-v*.0115) for u,v in stroke],.0057 if i<9 else .0072,6,True)

    begin('quayledger30','渡口登记 · 船户簿、朱印、算盘与号筹')
    desk_base(1.574,.733,.81)
    for j in range(5):
        box(weather,0,(j-2)*.149,.819,1.593,.147,.021,.002,s=.93+.084*sin(2.4*j))
    # Tally board on a stick. Ties go through the tag holes.
    box(beam,-.704,-.326,.951,.062,.046,.633,.006)
    box(wood,-.444,-.322,1.199,.578,.036,.068,.006)
    for j in range(7):
        xx=-.619+.065*j
        if j in (2,5):continue
        cyl(iron,xx,-.293,1.205,.005,.042,9,(H,0,0))
        ring(twist,xx,-.287,1.17,.03,.0029,16,5,(H,0,0),.43,1.16)
        box(bamboo,xx,-.288,1.061,.049,.009,.176,.004,s=.998-.054*sin(j))
        cyl(coal,xx,-.283,1.136,.004,.002,8,(H,0,0))
        box(bronzed,xx,-.281,1.112,.05,.004,.014,.001)
        for k in range(j+1):
            box(ink,xx,-.282,1.09-.014*k,.021,.005,.004,.0007,(0,-.073,0))
    box(beam,.647,-.321,1,.064,.034,.666,.003)
    quay_plaque(.647,-.293,1.182)
    abacus(-.488,.134,.83)
    paperbook(-.47,-.127,.83,.034,cobalt)
    paperbook(-.473,-.127,.856,-.058,burgundy)
    # The ledger lies open, with red vertical ruling and stamped entries.
    for side in [-1,1]:
        xx=.035+side*.124
        box(cobalt,xx,.061,.834,.251,.35,.009,.002)
        for j in range(7):
            box(iv,xx+side*(j%3)*.001,.062,.839+j*.0027,.245,.344,.0028,.00043,s=.859+.025*j)
        for j in range(12):
            x=xx+.0195*(j-5.5)
            box(russet,x,.062,.8576,.0011,.295,.00061,0)
            if j==11:continue
            for k in range((j*11+7*side)%14 if side<0 or j>5 else 0):
                box(coal,x+.009,.027+k*.0122,.8578,.0035+rnd.random()*.007,.006,.0009,0,(0,0,rnd.uniform(-.4,.4)))
        for q in [-.085,-.044,.208]:
            box(russet,xx,q,.8576,.216,.0011,.00067,0)
        ring(red,xx+.04,.148,.858,.019,.0015,21,5)
        for i in [-1,1]:box(bronzed,xx+.04+i*.005,.148,.859,.004,.016,.001,0)
    cyl(umber,.039,.063,.854,.005,.343,9,(H,0,0))
    for j in range(6):
        ring(cord,.039,-.091+j*.061,.852,.006,.0013,10,4,(H,0,0))
    x=.417
    z=.044
    spin(iron,x,z,.83,[(.056,0),(.068,.011),(.064,.033),(.059,.036),(.054,.027)],23)
    cyl(red,x,z,.859,.054,.009,24)
    box(walnut,.529,.176,.853,.057,.056,.048,.005)
    spin(umber,.529,.176,.875,[(.024,0),(.015,.009),(.012,.031),(.022,.062),(.018,.071)],16)
    spin(ft,.411,-.144,.83,[(.047,0),(.062,.019),(.061,.079),(.045,.109),(.022,.111),(.023,.136),(.016,.136),(.014,.116)],22)
    cyl(ink,.411,-.144,.946,.014,.004,16)
    cup(.661,-.04,.83,1.11)
    # A brush with a tapered bristle end rests across the clerk's end.
    spin(bark,.378,.25,.837,[(.005,-.154),(.008,-.145),(.007,.091),(.005,.095)],12,(0,H,0))
    cyl(iron,.475,.25,.837,.008,.024,13,(0,H,0))
    spin(ink,.491,.25,.837,[(.007,-.005),(.006,.01),(.001,.039)],11,(0,H,0))
    for j in range(4):
        box(bamboo,.589,-.168,.837+.014*j,.056,.154,.014,.003,(0,0,.11*cos(j)))
    for j in range(3):
        box(cobalt if j%2 else burgundy,.231,-.118,.314+.061*j,.546,.231,.059,.004)
        box(paper,.231,-.004,.313+.061*j,.521,.012,.044,.001)
    finish(18)

    begin('quaygrain30','粮站 · 升斗、刮板与待装船的米包')
    timber_skid(1.76,1.19)
    for k in range(8):
        z=.144*(k-3.5)
        box(weather if k%3 else oak,0,z,.267,1.775,.139,.046,.005,s=.882+.146*sin(5.2*k))
        for x in [-.732,.732]:cyl(iron,x,z,.291,.007,.005,9)
    for j in range(5):
        x=(-.452 if j<3 else .419)+.027*sin(j*3.6)
        z=(-.287 if j<3 else -.29)+.019*cos(j*5)
        y=.327+.204*(j if j<3 else j-3)
        ricebag(x,z,y-.047,j*13,jute if j%2 else sandcloth)
        for k in [-1,1]:
            # Overhand sack bindings sink into the compressible shoulder.
            tube(twist,[(x+.184*k,z+u,y+v) for u,v in [(-.23,.028),(-.218,.101),(-.171,.174),(-.08,.212),(.034,.225),(.107,.194),(.179,.154),(.218,.114),(.236,.023)]],.006,6)
    # A sixth sack faces the aisle with hand-stitched selvage.
    ricebag(-.424,.276,.28,7,vellum)
    for j in range(17):
        x=-.721+j*.037
        tube(cord,[(x,.509,.347),(x+.005,.526,.335),(x+.017,.506,.321)],.0032,5)
    x=.315
    z=.261
    for j in range(4):
        r=.204+.009*j
        h=.331+j*.076
        for u in [-1,1]:
            box(wood,x+r*u,z,h,.022,.389+.018*j,.079,.003,(0,.116*u,0),s=.902+.039*j)
            box(pine,x,z+r*u,h,.422+.018*j,.022,.079,.003,(-.116*u,0,0),s=.899+.033*j)
            for side in [-1,1]:
                cyl(ferrule,x+(.188+.009*j)*side,z+(r+.012)*u,h,.006,.009,8,(H,0,0))
    box(beam,x,z,.302,.396,.396,.024)
    for k in [-1,1]:
        for u in [-1,1]:
            batten(iron,(x+.203*u,z+.203*k,.291),(x+.239*u,z+.239*k,.596),.024,.026,.001)
    box(rice,x,z,.56,.437,.437,.049,.009)
    for j in range(127):
        dx=rnd.uniform(-.208,.208)
        dz=rnd.uniform(-.208,.208)
        ellipse(rice if j%3 else paper,x+dx,z+dz,.585,.009,.004,.003,(0,.1,rnd.uniform(0,pi)),n=6,steps=3)
    box(nut,x+.051,z+.066,.627,.686,.047,.067,.004,(0,0,.107))
    for u in [-1,1]:
        box(iron,x+.051+u*.303,z+.066+u*.032,.627,.017,.052,.071,.001,(0,0,.107))
    for j in range(56):
        x=.613+.208*rnd.random()
        z=.041+.45*rnd.random()
        if min((z/.144)%1,1-(z/.144)%1)<.08:continue
        ellipse(rice,x,z,.294,.008,.004,.003,(0,0,rnd.uniform(0,pi)),n=6,steps=3)
    finish(18)

    begin('quaybitts30','岸线 · 过缆双桩与防磨棕垫')
    # The drip edges and the scoured lower stones give the pier a waterline.
    for i in range(3):
        x=(i-1)*.505
        box(mossy,x,0,.089,.502,.871,.178,.031,seg=2)
        box(stone,x,0,.241,.499,.844,.161,.022,s=.87+.104*sin(i*2),seg=2)
        for u in [-1,1]:
            for t in range(7):
                box(stone if (i+t)%3 else mossy,x-.206+t*.071,.413*u,.182+.02*cos(i*t),.064,.022,.061+.028*cos(t*2),.008,(0,.31*sin(i+t),0))
    for x in [-.394,.394]:
        spin(beam,x,-.033,.313,[(.17,0),(.164,.091),(.142,.209),(.146,.568),(.159,.703),(.163,.737),(.158,.747)],20)
        cyl(endgrain,x,-.033,1.062,.15,.012,20)
        for i in range(4):
            ring(wood,x-.007,-.042,1.068,.017+.034*i,.0025,20,5,None,1,.867)
        for t,r in [(.399,.167),(.446,.16),(.973,.161),(1.025,.166)]:
            cyl(oxide,x,-.033,t,r,.035,21,None,False)
            for k in range(7):
                a=k*tau/7
                rod(ferrule,(x+(r-.005)*cos(a),-.033+(r-.005)*sin(a),t),(x+(r+.007)*cos(a),-.033+(r+.007)*sin(a),t),.008,7)
        for j in range(16):
            a=j*tau/16
            tube(pitch if j%2 else weather,[(x+r*cos(a),-.033+r*sin(a),h) for h,r in [(.521,.143),(.871,.145),(.932,.15)]],.0032,4)
    box(oak,0,-.032,.908,1.422,.112,.096,.012,seg=2)
    for u in [-1,1]:
        box(iron,.676*u,-.032,.907,.051,.12,.102,.006)
        cyl(iron,.391*u,-.035,.906,.019,.376,13,(H,0,0))
        stud(.391*u,.151,.906,.028)
    # Continuous three-turn figure eight, each pass crosses at a different height.
    path=[]
    for k in range(3):
        h=.51+k*.113
        for i in range(26):
            a=-2.009+4.018*i/25
            path.append((.394+.175*cos(a),-.033+.175*sin(a),h+.028*i/25))
        for i in range(26):
            a=-1.133-4.018*i/25
            path.append((-.394+.175*cos(a),-.033+.175*sin(a),h+.057+.028*i/25))
    tube(twist,path,.025,10,True)
    tube(twist,[path[-1],(-.133,.207,.753),(.109,.242,.58),(.24,.235,.371),(.391,.244,.348),(.633,.187,.348)],.025,9,True)
    # Rope-wrapped suspended rubbing pad, bridle passes over the crossbar.
    for u in [-1,1]:
        x=u*.116
        tube(tar,[(x,.579,.245),(x,.571,.343),(x,.477,.39),(x,.258,.666),(x,.034,.972),(x,-.077,.968),(x,-.103,.914),(x,-.076,.844),(x,.189,.631),(x,.491,.295)],.014,7,True)
    cyl(tar,0,.544,.216,.104,.459,20,(0,H,0))
    for j in range(17):
        x=.025*(j-8)
        ring(twist if j%3 else ropewax,x,.544,.216,.123-.00032*(j-8)**2,.014,22,6,(0,H,0))
    finish(18)

build_quay30()
