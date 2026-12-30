"""Shanghai messenger and Liaoxi linesman. Local x, z, height in metres.
pocket33 and lostsock33 share their host's transform without re-centring.
"""
def build_liao33():
    rng33=random.Random(481009)
    storm=mat('沾雨路条',0xb5986a,.677)
    route=mat('墨青水线',0x426369,.823)
    stain=mat('水洇',0x94724d,.671)
    blot=mat('墨渍',0x3a3830,.793)
    wax=mat('封口火漆',0x842928,.507)
    indigo33=mat('蓝布油信袋',0x364b5a,.831,0,2)
    weave=mat('青布滚边',0x6b807c,.858,0,2)
    ochre=mat('报端土黄',0xb39257,.726,0,2)
    rag=mat('淡黄纸浆',0xcabb93,.897)
    wetwood=mat('深褐熟木',0x5a3828,.623,0,1)
    grain=mat('红松板',0x8e613d,.793,0,1)
    shine=mat('木槌磨亮处',0xb1814a,.569,0,1)
    cordage=mat('老麻绳',0x897049,.952,0,2)
    trim=mat('皮筋',0x503022,.733)
    sole=mat('千层底',0x958462,.923,0,2)
    cotton=mat('厚棉袜',0x9b917f,.96,0,2)
    heel=mat('袜跟补丁',0x6c6755,.967,0,2)
    case=mat('话机油革',0x6e4123,.506)
    tarnish=mat('黄铜挂扣',0xb78f52,.458,.783)
    greengrey=mat('养路车旧漆',0x424f42,.723,.45)
    forge=mat('打黑锻件',0x333330,.612,.636)
    flank=mat('轮缘磨口',0x928e81,.313,.88)
    oxide33=mat('钉头锈',0x704b38,.771,.45)
    salt=mat('粗盐',0xd6d4bc,.832)
    brine=mat('结晶盐花',0xe8e8d7,.563)
    grey=mat('芦席湿印',0x8c7851,.938,0,2)
    reed=mat('苇秆',0xa68148,.844,0,1)

    def stud(x,z,y,r=.01):
        cyl(forge,x,z,y,r*1.61,.007,12,(H,0,0))
        cyl(ferrule,x,z+.008,y,r,.017,6,(H,0,0))

    def wind(x,z,y,R,count,span,ma,axis=2,n=14):
        pts=[]
        for i in range(count*n+1):
            a=i*tau/n
            u=R*cos(a)
            v=R*sin(a)
            t=span*(i/(count*n)-.5)
            pts.append((x+u,z+v,y+t) if axis==2 else ((x+t,z+u,y+v) if axis==0 else (x+u,z+t,y+v)))
        tube(ma,pts,span*.517/count,5,True)

    def base33(w,d,h,polished=False):
        for u in [-1,1]:
            x=(w*.5-.106)*u
            for v in [-1,1]:
                z=(d*.5-.099)*v
                box(oak,x,z,(h-.058)*.5,.077,.079,h-.058,.005)
                box(wetwood,x,z,.037,.088,.092,.074,.005)
                batten(grain,(x,z,.467*h),(x*.657,z,h-.086),.049,.054,.004)
                stud(x,z+.044*v,.053)
            box(wetwood,x,0,.251*h,.057,d-.156,.061,.004)
            box(oak,0,(d*.5-.094)*u,h-.144,w-.121,.061,.164,.005)
            box(oak,x,0,h-.133,.058,d-.142,.143,.005)
        box(grain,0,-.062,h*.286,w-.101,.067,.073,.005)
        if polished:
            box(walnut,0,0,h-.034,w,d,.068,.013,seg=3)
        else:
            for j in range(5):
                box(wood if j%2 else grain,0,d*(j-2)/5,h-.032,w,d/5-.002,.064,.005,s=.928+.117*cos(j*2.51))
        for u in [-1,1]:
            for v in [-1,1]:
                box(forge,u*(w*.5-.063),v*(d*.5-.021),h-.037,.132,.053,.068,.004)
                box(iron,u*(w*.5-.018),v*(d*.5-.053),h-.037,.044,.104,.069,.004)
                for k in [-1,1]:cyl(ferrule,u*(w*.5-.074)+.027*k,v*(d*.5-.022),h,.006,.008,9)

    def pencil(x,z,h):
        cyl(ochre,x,z,h+.006,.006,.151,6,(0,H,0))
        spin(shine,x+.075,z,h+.006,[(.006,0),(.001,.016)],11,(0,H,0))
        cyl(blot,x+.091,z,h+.006,.0017,.006,7,(0,H,0))
        cyl(ferrule,x-.072,z,h+.006,.0069,.014,13,(0,H,0))
        cyl(wax,x-.082,z,h+.006,.006,.008,11,(0,H,0))

    begin('westbag33','八字桥 · 西哨的湿路条和封口火漆')
    base33(1.691,.807,.793)
    for k in range(2):
        x=.372 if k else -.372
        box(wetwood,x,.351,.652,.637,.044,.146,.005)
        box(wood,x,.374,.652,.569,.01,.118,.003)
        handle(x,.387,.649,.131)
        for u in [-1,1]:stud(x+.224*u,.382,.652,.008)
    # The paper has no words, as in the handover dialogue. A water-dark
    # edge interrupts the sunlit paper at a ragged tide mark.
    def paperpt(u,v,w=0):
        rise=.005*abs(cos(u*pi*3))**17+.004*abs(cos(v*pi*2))**15
        lift=.023*abs(2*u-1)**11*abs(2*v-1)**8*(.6+.36*cos(v*14+u))
        return (.607*u-.327,.468*v-.231,.794+rise+lift+w)
    for j in range(26):
        for k in range(36):
            verts=[paperpt((k+x)/36,(j+z)/26) for x,z in [(0,0),(1,0),(1,1),(0,1)]]
            v=(k-34)**2+(j-22)**2
            wet=v<66+9*sin(j*1.79+k*.321) or k<2.3+1.31*sin(j)
            mesh(verts,[(0,1,2,3)],storm if wet else rag,(0,0,0),None,.964+.036*sin(j*.24+k*.091))
    def pen(path,m,width):
        pts=[]
        for a,b in zip(path,path[1:]):
            n=max(1,math.ceil(math.dist(a,b)*30))
            pts.extend(paperpt(a[0]+i*(b[0]-a[0])/n,a[1]+i*(b[1]-a[1])/n,.002) for i in range(n))
        pts.append(paperpt(*path[-1],.002))
        tube(m,pts,width,5)
    for j in range(2):
        pen([(.022,.47+.076*j),(.212,.425+.076*j),(.512,.481+.075*j),(.721,.463+.069*j),(.979,.422+.071*j)],route,.0035)
    for k in range(5):
        u=.109+.186*k
        for z in [.223,.763]:
            pen([(u,z-.069),(u+.127,z-.063),(u+.124,z+.064),(u,z+.069),(u,z-.069)],stain,.0019)
    for u in [.45,.514]:
        pen([(u-.032,.059),(u,.358),(u+.002,.641),(u-.083,.951)],blot,.0036)
    for j in range(8):
        v=.426+.022*j
        pen([(.429,v),(.538,v)],blot,.0018)
    pen([(.075,.364),(.251,.32),(.58,.346),(.739,.291),(.928,.354)],blot,.003)
    for i in range(23):
        u=.683+.261*rng33.random()
        v=.712+.196*rng33.random()
        ellipse(stain,*paperpt(u,v,.0012),.009,.005,.0016,(0,0,i*.531),n=7,steps=3)
    pencil(.063,.316,.794)
    for k in range(7):
        box(paper,.523,.103,.795+.003*k,.292,.166,.003,.0004,(0,0,.111*cos(4.77*k)))
    box(gum,.49,.102,.815,.027,.179,.007,.001)
    spin(wax,.489,.107,.818,[(.017,0),(.026,.002),(.028,.005),(.021,.008)],17)
    for i in range(11):
        a=tau*i/11
        ellipse(wax,.488+.024*cos(a),.106+.024*sin(a),.821,.007,.006,.003,n=7,steps=4)
    box(wetwood,.397,-.178,.816,.057,.057,.045,.004)
    spin(walnut,.397,-.178,.839,[(.027,0),(.014,.023),(.017,.059),(.024,.073),(.017,.087)],18)
    cyl(wax,.568,-.084,.801,.009,.146,10,(0,H,0))
    spin(tarnish,.67,-.191,.793,[(.068,0),(.074,.014),(.049,.019),(.034,.04),(.028,.071)],19)
    cyl(ivory,.67,-.191,.919,.023,.154,18)
    tube(coal,[(.67,-.191,.987),(.667,-.191,1.004),(.678,-.191,1.012)],.0022,6)
    for i in range(8):
        a=i*tau/8
        tube(ivory,[(.67+.023*cos(a),-.191+.023*sin(a),.994-h) for h in [0,.014,.034+.027*sin(i*2.07)]],.003,5)
    finish(17)

    begin('pocket33','西哨 · 半开的青布信袋')
    # Detached load object. Its local y is the height of westbag33.
    x=-.562
    z=.016
    box(indigo33,x,z,.822,.352,.437,.059,.022,seg=3)
    for q in [-1,1]:
        tube(weave,[(x+.173*q,z+u,.846+.006*sin(u*22)) for u in [-.202,-.131,.024,.14,.211]],.007,6)
        box(trim,x+.131*q,z+.091,.852,.021,.209,.008,.002)
        cyl(tarnish,x+.131*q,.209,.858,.012,.009,11)
        for i in range(19):
            box(blue,x+.163*q,z-.178+.021*i,.85,.006,.012,.002,0)
    for j in range(6):
        box(iv if j%2 else paper,x,-.097,.858+.0025*j,.266,.244,.0027,.00046,(0,0,.043*cos(j)))
    cloth(indigo33,x,.126,.874,.333,.211,.042,5,.001)
    box(indigo33,x,-.209,.904,.333,.167,.016,.006,(-.547,0,0))
    for q in [-1,1]:
        box(gum,x+.111*q,-.243,.93,.021,.127,.013,.002,(-.547,0,0))
        cyl(brass,x+.111*q,-.263,.954,.007,.009,9,(-.547,0,0))
    tube(trim,[(-.727,.114,.829),(-.771,.133,.811),(-.79,.244,.804),(-.757,.302,.804),(-.564,.333,.805),(-.404,.274,.804),(-.384,.171,.832)],.01,7,True)
    finish(17)

    def news(x,z,h,t):
        # A fictional narrow-column broadsheet. The masthead is read from
        # the right edge. Fine text is typesetting texture at game distance.
        def pos(u,v,r):
            return (x+u,z+v*cos(t)-r*sin(t),h+v*sin(t)+r*cos(t))
        def line(u,v,w,d,ma=blot):
            mesh([pos(u+w*a,v+d*b,.004) for a,b in [(-.5,-.5),(.5,-.5),(.5,.5),(-.5,.5)]],
                 [(0,1,2,3)],ma,(0,0,0))
        box(rag,x,z,h,.301,.382,.006,.001,(t,0,0))
        for side in [-1,1]:
            line(.138*side,0,.0011,.351)
            line(0,.176*side,.278,.0014)
        line(0,-.1,.277,.002)
        line(0,-.091,.277,.001)
        line(.036,-.13,.002,.061)
        for u in [-.08,-.025]:
            for i in range(4):line(u,-.157+.013*i,.042,.003)
        # 小報
        for root,strokes in [(.111,[[(0,-2),(0,2),(-.7,1.58)],[(-1.34,-.49),(-1.83,.98)],[(1.11,-.49),(1.79,1.05)]]),
          (.063,[[(-1.21,-2.04),(-1.21,-.83)],[(-2,-1.603),(-.51,-1.603)],[(-2.21,-.867),(-.19,-.867)],
                 [(-1.91,-.653),(-1.573,.064)],[(-.663,-.643),(-.928,.023)],[(-2.196,.067),(-.213,.067)],
                 [(-2,.874),(-.441,.874)],[(-1.21,.099),(-1.21,2.037)],
                 [(.22,2.063),(.22,-1.897),(1.834,-1.897),(1.678,-.744),(1.091,-.81)],
                 [(.233,-.278),(1.913,-.278),(1.266,1.144),(.62,1.934)],[(.563,.009),(1.348,1.245),(2.187,1.881)]])]:
            for glyph in strokes:
                tube(ink,[pos(root+.009*p,-.137+.011*q,.0048) for p,q in glyph],.00152,4,True)
        for i in range(11):
            xx=.121-.0242*i
            line(xx+.012,.039,.00093,.244)
            line(xx,-.064,.013,.024,ink)
            for j in range(11):
                if i in (6,7,8,9) and 1<=j<=4:continue
                line(xx,.155-.0179*j,.009+.008*rng33.random(),.0032,blot)
                line(xx,.149-.0179*j,.011,.0028,blot)
        for i in range(4):
            line(-.099+.022*i,.101,.017,.038+.025*sin(i*1.61),stain)

    begin('presscart33','桥头 · 小报推车、卷纸插筒与铜币')
    for u in [-1,1]:
        x=.671*u
        z=-.04
        ring(tyre,x,z,.318,.296,.022,36,7,(0,H,0))
        ring(steel,x,z,.318,.274,.012,33,5,(0,H,0))
        cyl(wetwood,x,z,.318,.056,.124,16,(0,H,0))
        cyl(iron,x+.065*u,z,.318,.036,.057,12,(0,H,0))
        for i in range(24):
            a=i*tau/24
            b=a+.619*(1 if i%2 else -1)
            rod(ferrule,(x+.053*(1 if i%2 else -1),z+.044*cos(b),.318+.044*sin(b)),
               (x,z+.271*cos(a),.318+.271*sin(a)),.0038,5)
        box(wood,.519*u,0,.662,.081,.757,.536,.005)
        box(wetwood,0,.345*u,.68,1.125,.049,.457,.006)
        box(grain,0,.371*u,.664,1.024,.019,.347,.005)
        for v in [-1,1]:
            box(wetwood,.523*u,.311*v,1.171,.052,.053,1.459,.005)
            box(iron,.526*u,.313*v,1.076,.059,.061,.069,.003)
            batten(grain,(.516*u,.311*v,1.531),(.23*u,.311*v,1.861),.043,.057)
            box(iron,.517*u,.335*v,.076,.057,.079,.044,.005)
            box(oak,.517*u,.331*v,.243,.048,.047,.444,.004)
            box(forge,.519*u,.331*v,.031,.063,.061,.062,.005)
            stud(.522*u,.373*v,.559)
    cyl(oxide,0,-.04,.318,.024,1.478,14,(0,H,0))
    for x in [-.533,.533]:box(oxide,x,-.04,.376,.079,.138,.188,.004)
    for j in range(6):
        box(wood,0,.128*(j-2.5),.914,1.268,.127,.047,.003,s=.941+.091*cos(1.3*j))
    # Front page rack, sheets clipped to two rails; a reading copy open.
    for y in [1.133,1.526]:box(wetwood,0,-.266,y,1.087,.047,.064,.005)
    for i in range(3):
        x=.318*(i-1)
        news(x,-.241,1.347,-H)
        box(brass,x,-.225,1.532,.056,.028,.035,.003)
        cyl(iron,x,-.208,1.532,.006,.012,8,(H,0,0))
        for j in range(11):
            box(iv if j%3 else rag,x,.071,.941+.007*j,.302,.392,.007,.0008,(0,0,.012*sin(j*1.33)))
        news(x,.071,1.017,0)
        if i!=1:
            for j in [-1,1]:
                tube(twist,[(x+.081*j,-.13,.959),(x+.081*j,-.127,1.024),(x+.081*j,.266,1.024),(x+.081*j,.27,.961)],.003,5)
    # Rolled copies stand inside a metal tube lashed to the outside rail.
    for u in [-1,1]:
        x=.674*u
        z=.139
        spin(forge,x,z,.721,[(.089,0),(.115,.009),(.119,.301),(.111,.309),(.103,.077)],18)
        for h in [.784,.971,1.029]:
            ring(tarnish,x,z,h,.119,.005,19,5)
        box(iron,.586*u,z,.841,.081,.109,.047,.003)
        for j in range(6):
            a=j*tau/6
            xx=x+.068*cos(a)
            zz=z+.068*sin(a)
            height=.419+.046*sin(j*2.33)
            cyl(rag if j%3 else ivory,xx,zz,.822+height*.5,.031,height,12)
            cyl(wetwood,xx,zz,.823+height,.021,.003,12)
            ring(ochre,xx,zz,1.083,.031,.003,12,4)
    # Segmented striped canopy and scalloped slip. A soot-dark underside
    # on the curved valance is visible from behind the counter.
    for u in [-1,1]:
        box(wood,0,u*.367,1.878,1.624,.058,.047,.004)
        box(wetwood,u*.518,0,1.883,.064,.993,.062,.005)
    for j in range(13):
        x=(j-6)*.129
        for u in [-1,1]:
            box(ochre if j%2==0 else red,x,u*.257,1.947,.131,.536,.029,.005,(-u*.224,0,0))
            box(ochre if j%2==0 else red,x,.513*u,1.825,.13,.022,.149,.01,seg=2)
            cyl(ochre if j%2==0 else red,x,.513*u,1.753,.064,.021,16,(H,0,0))
    box(wetwood,0,0,1.982,1.664,.049,.049,.006)
    for i in range(14):
        x=.193+.423*rng33.random()
        z=.403+.112*rng33.random()
        cyl(tarnish,x,z,.002,.013,.004,13)
        ring(brass,x,z,.004,.011,.0016,12,4)
        box(blot,x,z,.004,.004,.004,.002,0)
    finish(17)

    def foot(x,z,h,hand=1,wooden=True):
        # Anatomical sections from the heel through arch, ball and toe.
        shape=[(-.136,.023,.054,.052),(-.122,.035,.062,.062),(-.096,.039,.068,.068),
               (-.063,.038,.069,.067),(-.032,.041,.058,.05),(.021,.05,.039,.034),
               (.059,.054,.032,.032),(.098,.049,.031,.03),(.131,.034,.028,.021),(.146,.012,.024,.012)]
        verts=[]
        fs=[]
        for i,(u,r,mid,rise) in enumerate(shape):
            for j in range(18):
                a=j*tau/18
                dz=r*cos(a)+hand*(.007*sin(i*.74)+.007*max(0,i-7))
                y=mid+rise*sin(a)
                verts.append((u,dz,y if wooden else y*.206))
                if i:
                    q=(i-1)*18+j
                    b=(i-1)*18+(j+1)%18
                    fs.append((q,b,b+18,q+18))
        fs.extend([tuple(reversed(range(18))),tuple(range(162,180))])
        mesh(verts,fs,shine if wooden else sole,(x,z,h),None,.971,True)
        if wooden:
            spin(oxide,x-.084,z,h+.128,[(.018,0),(.019,.007),(.012,.01),(.009,.001)],16)
            cyl(coal,x-.084,z,h+.134,.009,.009,13)
            cyl(tarnish,x-.068,z,h+.069,.007,.083,12,(H,0,0))
            tube(wetwood,[(x-.053,z+.037*cos(j*tau/21),h+.065+.062*sin(j*tau/21)) for j in range(22)],.0027,5)
        else:
            for u in [-1,1]:
                tube(sole,[(x+s,z+u*r+hand*(.007*sin(i*.74)+.007*max(0,i-7)),h+.008) for i,(s,r,_,_) in enumerate(shape)],.004,5)

    begin('shoeform33','旧鞋铺 · 鞋楦、锥子、麻线与千层底')
    base33(1.619,.766,.657)
    for j in range(4):
        box(wetwood,0,.114*(j-1.5),.198,1.443,.111,.037,.004)
    for i in range(3):
        foot(-.421+.381*i,-.047,.216,-1 if i%2 else 1,True)
    box(gum,.041,.102,.67,.641,.404,.026,.011,(0,0,.011))
    for s in [-1,1]:foot(.034,.104+s*.084,.683,s)
    for k in range(4):foot(.542,.178,.658+k*.017,1,False)
    x=-.552
    z=.072
    spin(iron,x,z,.657,[(.134,0),(.141,.013),(.132,.027),(.057,.048),(.041,.094)],18,None,.717)
    tube(forge,[(x,z,.712),(x+.014,z,.781),(x+.041,z,.871),(x+.031,z,.939),(x-.001,z,.975)],.036,12,True)
    spin(iron,x,z,.966,[(.128,0),(.134,.018),(.121,.037),(.081,.043)],23,None,.44)
    for s in [-1,1]:cyl(ferrule,x+.096*s,z,.688,.011,.018,8)
    for i in range(4):
        x=-.278+.123*i
        z=-.235
        h=.657
        cyl(wood,x,z,h+.079,.019,.154,14)
        for k in [.009,.144]:cyl(wetwood,x,z,h+k,.052,.017,16)
        cyl(cotton,x,z,h+.076,.037,.118,16)
        wind(x,z,h+.076,.041,13,.112,[cord,twist,ivory,heel][i])
    tube(cord,[(-.241,-.234,.744),(-.197,-.182,.692),(-.221,-.114,.671),(-.299,.043,.664),(-.318,.184,.664),(-.299,.312,.664)],.0021,5)
    box(oak,.463,-.217,.697,.412,.193,.087,.006)
    for i in range(5):
        x=.328+.067*i
        z=-.214
        cyl(coal,x,z,.74,.011,.003,9)
        rod(steel,(x,z,.734),(x,z,.818),.004,9)
        spin(walnut if i%2 else shine,x,z,.798,[(.011,0),(.013,.026),(.022,.068),(.024,.088),(.017,.106),(.008,.109)],14)
        cyl(tarnish,x,z,.807,.014,.019,14)
    cyl(wetwood,-.438,.302,.673,.016,.141,14,(0,H,0))
    spin(ferrule,-.332,.302,.674,[(.002,-.037),(.013,.023),(.012,.061)],13,(0,H,0))
    ring(oxide,.625,-.011,.668,.067,.011,19,6)
    for j in range(7):ring(ivory,.625,-.011,.679+.009*j,.066,.0056,20,5)
    for i in range(16):
        box(cord,.425+.016*i,.202,.735,.009,.005,.007,.001,(0,0,.287))
    finish(17)

    begin('sockset33','炕边 · 话机、熟皮套与一角便条')
    base33(1.269,.703,.516,True)
    x=-.23
    z=-.074
    box(case,x,z,.538,.559,.378,.044,.01)
    box(greengrey,x,z-.033,.664,.461,.261,.246,.023,seg=2)
    box(gum,x,-.257,.673,.506,.027,.289,.007)
    for u in [-1,1]:
        box(case,x+.263*u,z,.665,.027,.363,.275,.011)
        ring(tarnish,x+.276*u,z,.749,.041,.007,18,6,(0,H,0))
        box(trim,x+.261*u,z,.693,.038,.038,.116,.007)
        cyl(brass,x+.28*u,z,.699,.009,.012,9,(0,H,0))
    box(case,x,-.287,.844,.508,.027,.16,.009,(.291,0,0))
    box(trim,x,-.31,.918,.522,.031,.025,.003)
    box(gum,x,.078,.653,.49,.029,.182,.006)
    box(case,x,.151,.524,.441,.194,.016,.004)
    box(case,x,.239,.607,.447,.022,.17,.006)
    for u in [-1,1]:
        box(case,x+.212*u,.159,.604,.019,.143,.154,.005)
        box(trim,x+.162*u,.254,.613,.027,.013,.158,.004)
        box(tarnish,x+.162*u,.265,.636,.046,.009,.043,.003)
        box(case,x+.162*u,.272,.637,.026,.011,.025,.003)
        for j in range(9):
            box(cord,x+.198*u,.251,.546+.015*j,.004,.004,.009,0)
    tube(black,[(x+u,-.126,h) for u,h in [(-.172,.842),(-.133,.877),(-.073,.889),(.073,.889),(.133,.877),(.172,.842)]],.026,12,True)
    for u in [-1,1]:
        spin(black,x+.169*u,-.129,.786,[(.049,0),(.054,.013),(.052,.029),(.034,.057),(.019,.063)],19)
        ring(oxide,x+.169*u,-.129,.808,.054,.004,18,6)
        cyl(tarnish,x+.166*u,-.012,.803,.018,.046,12)
        cyl(forge,x+.166*u,-.012,.826,.022,.013,9)
    tube(coal,[(x-.179,-.125,.831),(-.489,-.113,.822),(-.529,-.057,.733),(-.553,.019,.598),(-.542,.129,.53),(-.487,.196,.528),(-.454,.102,.568)],.007,7,True)
    cup(.344,-.113,.516,1.26)
    for i in range(3):
        box(iv,.323,.124,.517+.002*i,.224,.146,.002,.0005,(0,0,.041*sin(i*4)))
    for i in range(8):
        xx=.408-i*.016
        for j in range((i*5+3)%7+1):
            box(blot,xx,.075+.0126*j,.523,.008,.006,.001,0,(0,0,.16*cos(i*j)))
    pencil(.341,.234,.517)
    finish(17)

    begin('lostsock33','旧话机套 · 石永安翻出的棉线袜')
    for s in [-1,1]:
        x=-.236+.074*s
        path=[(x,.149,.58),(x-.008,.139,.659),(x,.157,.721),(x+.016*s,.191,.767),(x+.018*s,.252,.772),(x+.039*s,.289,.735),(x+.057*s,.301,.693)]
        tube(cotton if s<0 else linen,path,.049,14,True)
        ellipse(heel,x+.019*s,.224,.776,.047,.041,.054,n=15,steps=7)
        for i in range(6):
            ring(cord if s>0 else ivory,x+.055*s,.296,.695+.008*i,.047,.0036,16,5,None,1,.989)
        for j in range(6):
            a=.36+j*.293
            tube(sole,[(xx+.048*cos(a),z,y+.047*sin(a)) for xx,z,y in path[2:6]],.0028,5)
    x=-.329
    z=.225
    ellipse(coal,x,z,.827,.019,.014,.003,n=14,steps=5)
    ring(sole,x,z,.828,.018,.003,15,5,None,1,.812)
    for i in range(5):
        tube(wax if i==2 else cotton,[(x-.013+.006*i,z-.018,.823),(x-.014+.006*i,z-.007,.83),(x-.016+.006*i,z+.002*(i%3),.829)],.0017,4)
    finish(17)

    begin('trolley33','铁道 · 养路手摇检修车')
    # Track centres are 1.528 m. The inboard flange is clear of the rail
    # face. Set the origin at .165 m for .191 m rail tops.
    for s in [-1,1]:
        z=.789*s
        cyl(forge,0,z,.287,.056,1.755,19,(0,H,0))
        for k in [-1,1]:
            x=.764*k
            # Turn from the inner to the outer edge in one local frame.
            spin(flank,x,z,.287,[(.229,-.073),(.282,-.072),(.287,-.06),(.281,-.052),(.261,-.043),(.261,.032),(.254,.049),(.216,.05),(.209,.037),(.209,-.062),(.229,-.073)],34,(0,H*k,0),cap=False)
            spin(forge,x,z,.287,[(.092,-.08),(.106,-.063),(.094,-.04),(.088,.042),(.101,.068),(.089,.085)],16,(0,H,0))
            for j in range(9):
                a=tau*j/9
                batten(greengrey,(x,z+.076*cos(a),.287+.076*sin(a)),
                    (x,z+.223*cos(a),.287+.223*sin(a)),.043,.039,.004)
            cyl(steel,x+.097*k,z,.287,.06,.046,16,(0,H,0))
            cyl(oxide,x+.122*k,z,.287,.037,.021,7,(0,H,0))
            ring(iron,x+.042*k,z,.287,.236,.012,28,6,(0,H,0))
            # Bearing cage, iron straps and a stack of tapered spring leaves.
            xx=.526*k
            box(greengrey,xx,z,.292,.176,.221,.154,.012)
            for j in range(4):
                length=.412-.061*j
                tube(iron,[(xx,z+length*u/8,.409+.042*(u/8)**2+.014*j) for u in range(-8,9)],.01,6)
            box(oxide,xx,z,.419,.074,.083,.163,.004)
            for u in [-1,1]:
                box(iron,xx,z+.32*u,.489,.104,.084,.132,.004)
                cyl(ferrule,xx,z+.323*u,.458,.017,.121,8,(0,H,0))
        box(greengrey,0,s*1.132,.562,1.596,.122,.147,.009)
        box(wetwood,0,s*1.18,.583,1.299,.109,.107,.009)
        box(greengrey,.526*s,0,.55,.109,2.286,.144,.006)
        for k in [-1,1]:
            stud(.533*k,s*1.241,.577,.024)
            batten(iron,(.532*k,.621*s,.528),(.083*k,.051*s,.54),.056,.053)
    for i in range(14):
        z=(i-6.5)*.164
        box(grain if i%2 else oak,0,z,.659,1.517,.159,.073,.005,s=.949+.076*cos(i))
        for x in [-.632,.632]:
            cyl(oxide33,x,z,.696,.014,.006,9)
    # Rocking beam on the trestle, bronze sleeves, a drop link and geared
    # rear shaft. The arm swings longitudinally, towards the track ends.
    for u in [-1,1]:
        x=u*.202
        for v in [-1,1]:
            batten(greengrey,(x,.436*v,.703),(x,0,1.407),.087,.069,.005)
            box(iron,x,v*.416,.716,.159,.209,.038,.003)
            for t in [-1,1]:
                cyl(ferrule,x+.052*t,v*.441,.744,.014,.031,7)
        box(greengrey,x,0,1.373,.101,.184,.174,.009)
        cyl(tarnish,x,0,1.411,.063,.136,17,(0,H,0))
        cyl(forge,x+u*.077,0,1.411,.034,.054,8,(0,H,0))
    cyl(flank,0,0,1.411,.033,.593,16,(0,H,0))
    batten(iron,(0,-.897,1.202),(0,.897,1.62),.093,.098,.007)
    for u in [-1,1]:
        z=.874*u
        y=1.411+u*.203
        cyl(grain,0,z,y,.037,1.075,17,(0,H,0))
        cyl(greengrey,0,z,y,.064,.144,19,(0,H,0))
        for v in [-1,1]:
            cyl(trim,.363*v,z,y,.039,.287,14,(0,H,0))
            for j in range(6):
                ring(forge,(.251+.043*j)*v,z,y,.039,.003,13,5,(0,H,0))
    for z,y,r,n in [(.789,.287,.188,19),(.467,.334,.116,12)]:
        cyl(forge,.051,z,y,r,.064,24,(0,H,0))
        ring(steel,.051,z,y,r,.012,19,5,(0,H,0))
        for j in range(n):
            a=j*tau/n
            box(oxide,.051,z+(r+.012)*cos(a),y+(r+.012)*sin(a),.058,.042,.027,.003,(a,0,0))
    cyl(steel,0,.467,.334,.041,1.184,14,(0,H,0))
    for u in [-1,1]:
        box(iron,.526*u,.467,.438,.119,.134,.276,.007)
    # Offset link runs through a narrow service slot next to the axle.
    batten(steel,(.128,.279,1.469),(.128,.482,.421),.038,.031)
    cyl(tarnish,.077,.279,1.469,.025,.155,13,(0,H,0))
    cyl(tarnish,.103,.482,.421,.026,.102,13,(0,H,0))
    box(iron,.128,.43,.698,.087,.221,.009,.002)
    box(coal,.128,.43,.704,.057,.19,.004,.002)
    strapped_box(-.474,.027,.691,.406,.583,.283,grain)
    for j in range(2):
        z=.224*j-.151
        cyl(iron,.491,z,.789,.096,.189,18)
        cyl(greengrey,.491,z,.893,.087,.028,18)
        cyl(tarnish,.491,z,.914,.033,.022,7)
    finish(17)

    def crystal(x,z,h,r):
        # Rough fracture facets, with a few exposed cubic crystals.
        verts=[]
        polys=[]
        for j,(q,y) in enumerate([(.811,-.52),(1,.01),(.62,.693)]):
            for i in range(7):
                a=tau*i/7+.072*j
                v=r*q*(.85+.28*rng33.random())
                verts.append((v*cos(a),v*sin(a),r*(y+.191*cos(i*4.683+j*8))))
                if j:
                    k=(j-1)*7+i
                    l=(j-1)*7+(i+1)%7
                    polys.append((k,l,l+7,k+7))
        polys.extend([tuple(reversed(range(7))),tuple(range(14,21))])
        mesh(verts,polys,salt if rng33.random()>.26 else brine,(x,z,h),(0,.128,rng33.random()*tau),rng33.uniform(.832,1.065))

    def saltbasket(x,z,r,h):
        cyl(reed,x,z,.017,r*.684,.034,26)
        for i in range(22):
            a=tau*i/22
            rod(bark,(x+r*.651*cos(a),z+r*.651*sin(a),.016),(x+r*cos(a),z+r*sin(a),h),.009,6)
        for i in range(19):
            t=(i+.485)/19
            v=[]
            for j in range(45):
                a=tau*j/44
                R=r*(.673+.337*t)+.008*cos(j*H+i*pi)
                for dh in [-.024,.024]:
                    v.append((x+(R+dh*.087)*cos(a),z+(R+dh*.087)*sin(a),h*(t+dh)))
            fs=[(2*k,2*k+2,2*k+3,2*k+1) for k in range(44)]
            mesh(v,fs,reed if i%3 else bamboo,(0,0,0),None,.846+.114*cos(i),True)
            mesh(v,[f[::-1] for f in fs],grey,(0,0,0),None,.819,True)
        for v in [.038,.097,.867,.922,.991]:
            ring(bark if v<.91 else bamboo,x,z,v*h,(.679+.337*v)*r,.016,25,6)
        for s in [-1,1]:
            ring(twist,x,z+s*r,h,.071,.012,15,5,(H,0,0))
            for j in [-1,1]:
                tube(cord,[(x+.067*j,z+s*r,h+.022),(x+.091*j,z+s*(r+.015),h-.056),(x+.115*j,z+s*(r-.023),h-.152)],.009,6)

    begin('saltbin33','盐风 · 晾盐木斗、编篓与盐铲')
    x=.421
    z=-.036
    for u in [-1,1]:
        xx=x+.362*u
        box(wetwood,xx,z,.062,.121,.989,.124,.009)
        for v in [-1,1]:
            zz=z+.324*v
            box(oak,xx,zz,.194,.104,.108,.288,.006)
            box(oxide,xx,zz,.116,.113,.117,.043,.003)
            stud(xx,zz+.063*v,.117)
        box(grain,x,z+.323*u,.282,.924,.097,.111,.005)
    for k in range(6):
        box(grain,x+.144*(k-2.5),z,.346,.14,.883,.065,.004,s=.882+.092*cos(k))
    for i in range(5):
        a=.434+.026*i
        b=.409+.022*i
        h=.393+.119*i
        for u in [-1,1]:
            box(wood,x+a*u,z,h,.041,2*b,.122,.004,(0,.216*u,0),s=.921+.086*sin(i*.792))
            box(grain if i%3 else shine,x,z+b*u,h,2*a+.044,.044,.124,.005,(-.183*u,0,0),s=.891+.086*cos(i*3.24))
            for t in [-1,1]:
                cyl(ferrule,x+t*(a-.036),z+u*(b+.021),h,.008,.022,9,(H,0,0))
    for s in [-1,1]:
        for q in [-1,1]:
            batten(iron,(x+.431*s,z+.418*q,.331),(x+.565*s,z+.536*q,.943),.047,.053,.003)
        box(wetwood,x,z+.532*s,.953,1.211,.062,.062,.005)
        box(wetwood,x+.569*s,z,.953,.064,1.072,.066,.004)
    box(salt,x,z,.82,1.02,.927,.181,.038,seg=2)
    ellipse(salt,x,z,.846,.531,.469,.186,n=28,steps=11)
    for i in range(133):
        dx=rng33.uniform(-.481,.481)
        dz=rng33.uniform(-.411,.411)
        y=max(.911,.846+.183*math.sqrt(max(0,1-(dx/.531)**2-(dz/.469)**2)))
        crystal(x+dx,z+dz,y,rng33.uniform(.014,.057))
    saltbasket(-.535,.038,.384,.727)
    spin(salt,-.535,.038,.453,[(.312,0),(.334,.176),(.266,.209),(.019,.251)],22)
    for j in range(48):
        a=j*2.399
        r=.309*math.sqrt(rng33.random())
        crystal(-.535+r*cos(a),.038+r*sin(a),.702-.068*r/.309,rng33.uniform(.018,.043))
    # Shoulder pole spans the basket lip and the left cheek of the salt box.
    rod(bamboo,(-.916,-.587,.032),(-.213,-.282,1.113),.031,14)
    for j in range(7):
        t=j/6
        rod(bark,(-.916+.703*t,-.587+.305*t,.032+1.081*t),(-.907+.703*t,-.583+.305*t,.046+1.081*t),.034,13)
    tube(cord,[(-.245,-.296,1.064),(-.304,-.322,.899),(-.437,-.342,.744),(-.556,-.349,.681),(-.616,-.341,.744)],.012,7)
    tube(twist,[(-.245,-.296,1.064),(-.331,.152,.902),(-.493,.364,.789),(-.547,.437,.702),(-.586,.419,.753)],.012,7)
    # A ribbed paddle, partially buried under the salt crust.
    box(forge,.529,-.194,1.047,.259,.223,.023,.006,(.214,.039,-.127))
    for u in [-1,1]:
        box(steel,.529+.114*u,-.194-.014*u,1.078,.021,.227,.059,.003,(.203,.049,-.127))
    rod(shine,(.529,-.176,1.057),(.652,.531,1.17),.022,14)
    cyl(wetwood,.652,.531,1.17,.024,.179,13,(0,H,0))
    for i in range(47):
        x=rng33.uniform(-.813,.704)
        z=rng33.uniform(.516,.637)
        box(salt if i%3 else brine,x,z,.008,.018,.019,.014,.003,(.087,.071,i*.153))
    finish(17)

build_liao33()
