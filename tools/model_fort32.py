"""The carry path and the Yuliao road. Positive Z is the near side.
Turned-over barrow, litter, woven rock retainers and a shuttered signal lamp.
"""
def build_fort32():
    rand=random.Random(400920)
    post=mat('日晒榆木',0x916748,.867,0,1)
    rubbed=mat('车架磨损',0xb78955,.737,0,1)
    splinter=mat('断木新茬',0xd3a572,.91,0,1)
    darkoak=mat('车轴油污',0x503120,.71,0,1)
    soot=mat('火燎木',0x2d2521,.927,0,1)
    pack=mat('洗旧的土布',0x81725b,.926,0,2)
    earth=mat('红土',0x845534,.94)
    whitewash=mat('白灰记号',0xcdc49d,.921)
    steelband=mat('打铁箍',0x564b43,.582,.616)
    nail=mat('钉头',0x857b6b,.513,.81)
    cinch=mat('鞍带',0x5e3f2a,.586)
    oldline=mat('黑棕绳',0x584a35,.952,0,2)
    lampbronze=mat('油灯旧铜',0xb98852,.417,.68)
    blacktin=mat('灯罩乌铁',0x393738,.491,.719)
    firelight=mat('余光',0xf89d43,.457)
    cane=mat('柳皮',0x7c583c,.912,0,1)
    lightcane=mat('刮白柳条',0xb48d5f,.863,0,1)
    quarry=[mat('灰色页岩',0x84786a,.968),mat('砂岩',0xab8668,.956),mat('石头断茬',0x968975,.952),mat('石笼阴影',0x5e5648,.982)]

    def tie(x,z,h,r,n,ma,axis=2,d=.005):
        path=[]
        for j in range(n*13+1):
            a=j*tau/13
            u=r*cos(a)
            v=r*sin(a)
            t=d*2.07*(j/13-n*.5)
            path.append((x+u,z+v,h+t) if axis==2 else ((x+t,z+u,h+v) if axis==0 else (x+u,z+t,h+v)))
        tube(ma,path,d,5,True)

    def cracked(x,z,h,r,axis=0):
        for j in range(17):
            a=tau*j/17
            w=rand.uniform(.004,.011)
            tip=rand.uniform(.017,.131)
            verts=[(-w,-w,0),(w,-w,0),(w,w,0),(-w,w,0),(.012*cos(a),.011*sin(a),tip)]
            poly=[(3,2,1,0),(0,1,4),(1,2,4),(2,3,4),(3,0,4)]
            origin=[(x,z+r*cos(a),h+r*sin(a)),(x+r*cos(a),z,h+r*sin(a)),(x+r*cos(a),z+r*sin(a),h)][axis]
            mesh(verts,poly,splinter if j%3 else post,origin,[(0,H,0),(-H,0,0),(0,0,0)][axis])

    begin('drayFort32','过路的人 · 歪倒的板车、断辕和压坏的板凳')
    # Rotate the entire broken flatbed onto the improvised stool. The other
    # wheel lies flat, axle pin and retaining peg in the centre of the rim.
    roll=.261
    c=cos(roll)
    s=sin(roll)
    def at(x,z,h):
        return (-.191+c*x+s*h,z-.209,.309-s*x+c*h)
    def plank(ma,x,z,h,w,d,b):
        box(ma,*at(x,z,h),w,d,b,.005,(0,roll,0),s=1-.034*sin(z*7))
    for side in [-1,1]:
        plank(darkoak,.356*side,0,.09,.098,1.981,.102)
        for q in [-1,1]:
            plank(steelband,.356*side,.746*q,.139,.106,.061,.226)
        plank(wood,.489*side,-.004,.229,.052,1.922,.124)
        for z in [-.832,-.287,.285,.823]:
            plank(post,.495*side,z,.367,.047,.064,.414)
            rod(nail,at(.528*side,z,.261),at(.462*side,z,.261),.009,8)
        plank(post,.485*side,.001,.496,.064,1.841,.059)
        plank(rubbed,0,.869*side,.306,.956,.044,.231)
        if side<0:
            plank(wood,.353*side,1.046,.093,.062,1.047,.065)
            rod(darkoak,at(.353*side,1.397,.094),at(.353*side,1.712,.094),.032,13)
        else:
            plank(wood,.353,1.022,.093,.062,.215,.065)
            cracked(*at(.353,1.126,.093),.027,1)
    for j in range(7):
        z=(j-3)*.233
        plank(post if j%2 else wood,0,z,.178,.939,.229,.068)
        for u in [-1,1]:
            rod(steelband,at(u*.352,z,.197),at(u*.352,z,.218),.009,9)
    rod(steelband,at(-.767,0,0),at(.671,0,0),.055,17)
    for i in range(2):
        centre=at(-.588,0,0) if not i else (.539,.904,.084)
        angle=(0,H+roll,0) if not i else None
        ring(oxide,*centre,.451,.023,43,7,angle)
        ring(post,*centre,.419,.037,43,7,angle)
        spin(darkoak,*centre,[(.055,-.079),(.072,-.063),(.086,-.019),(.086,.057),(.073,.069),(.058,.081)],17,angle)
        cyl(steel,*centre,.043,.165,16,angle)
        for j in range(14):
            a=j*tau/14
            def pt(r,q=0):
                return at(-.588-q,r*cos(a),r*sin(a)) if not i else (centre[0]+r*cos(a),centre[1]+r*sin(a),.084+q)
            batten(wood,pt(.065),pt(.424),.034,.041)
            rod(oxide,pt(.421,-.035),pt(.421,.045),.009,7)
        if i:
            # The hub projects below the wheel, so two stones prop up the rim.
            for a in [.49,2.573,4.46]:
                box(quarry[2],*pt(.429,-.055),.113,.104,.057,.017,(0,0,a))
            rod(nail,pt(.027,.089),pt(.13,.089),.009,8)
    # The stove stool gave way beneath the right end of the axle.
    box(post,.347,-.206,.112,.457,.381,.068,.005,(0,.082,0))
    for q in [-1,1]:
        z=-.206+.142*q
        box(wood,.204,z,.048,.076,.086,.096,.006)
        batten(rubbed,(.504,z,.091),(.664,z+.038,.036),.067,.065,.005)
        rod(darkoak,(.616,z,.026),(.842,z+.113*q,.026),.025,10)
    cracked(.562,-.277,.082,.016)
    # Heavy bundles slipped to the low side of the tilted bed.
    for j in range(3):
        x=.134-.032*j
        z=-.509+.486*j
        plank(pack,x,z,.339,.558,.449,.267)
        for q in [-1,1]:
            tube(twist,[at(x+q*.146,z+u,h) for u,h in [(-.227,.228),(-.223,.452),(-.187,.481),(.181,.481),(.224,.446),(.228,.241)]],.01,6,True)
    for i in range(5):
        ring(oldline,*at(-.307,-.232,.222+.023*i),.123,.012,22,6,(0,roll,0),.786,1.31)
    finish(16)

    begin('litterFort32','两条沟 · 担架、枕卷与断下的抬杆')
    # A suspended canvas bed, not a flat board. Double skin is visible
    # from below and where the cloth loops around the two side poles.
    for side in [-1,1]:
        z=side*.312
        rod(post,(-1.19,z,.499),(1.199,z,.499),.035,16)
        for u in [-1,1]:
            x=.692*u
            batten(oak,(x,z+.065*side,.021),(x,z-.01*side,.498),.054,.066)
            box(oxide,x,z+.039*side,.053,.072,.107,.106,.004)
            box(wood,x,0,.367,.079,.742,.051,.005)
            cyl(steelband,x,z,.414,.017,.114,11,(H,0,0))
            tie(x,z,.495,.042,5,oldline,0)
            rod(steelband,(1.17*u,z,.499),(1.209*u,z,.499),.037,14)
            tie(1.025*u,z,.499,.036,14,cord,0,.006)
        batten(oxide,(-.681,z,.17),(.687,z,.404),.027,.019)
        batten(oxide,(-.681,z,.403),(.687,z,.16),.027,.019)
        cyl(nail,0,z,.281,.017,.064,11,(H,0,0))
    def clothpoint(u,v):
        return (.916*u,.313*v,.504-.081*(1-v*v)*(.937+.173*sin(u*5)+.111*cos(u*13))+.009*sin(26*u+.6*v))
    verts=[clothpoint(i/16-1,j/7-1) for j in range(15) for i in range(33)]
    fs=[(33*j+i,33*j+i+1,33*j+i+34,33*j+i+33) for j in range(14) for i in range(32)]
    mesh(verts,fs,linen,(0,0,0),None,1,True)
    mesh(verts,[f[::-1] for f in fs],pack,(0,0,0),None,.868,True)
    for k in [-1,1]:
        tube(cord,[clothpoint(k,j/7-1) for j in range(15)],.01,6)
        for i in range(13):
            cyl(linen,(i-6)*.14,.312*k,.499,.041,.093,13,(0,H,0),False)
    # Rolled army blanket, tin cup, loosely folded sling and a tethered card.
    cyl(grey,-.588,0,.588,.139,.512,19,(H,0,0))
    for s in [-1,1]:
        tie(-.588,s*.177,.588,.142,4,twist,1,.006)
        for i in range(5):
            ring(pack if i%2 else grey,-.588,s*.258,.588,.022+.024*i,.013,19,6,(H,0,0))
    for j in range(3):
        cloth(ivory if j==2 else blue,.399,.012,.479+j*.081,.581,.426,.101,j,.013)
    for u in [-1,1]:
        tube(twist,[(.394+.198*u,z,h) for z,h in [(-.219,.493),(-.173,.665),(.011,.71),(.167,.677),(.211,.487)]],.008,6)
    ring(iron,.788,.342,.461,.048,.009,16,6,(H,0,0))
    box(paper,.798,.359,.367,.123,.011,.156,.005,(.042,-.123,0))
    for i in range(5):
        box(ink,.797+.003*i,.366,.402-.021*i,.071,.003,.005,.001,(0,.057,0))
    tube(oldline,[(-.56,-.313,.531),(-.439,-.337,.545),(-.297,-.372,.534),(-.212,-.339,.493),(-.254,-.326,.432)],.009,6)
    cup(-.251,-.412,.357,.974)
    tie(-.249,-.415,.398,.047,3,twist,2,.004)
    rod(rubbed,(-.79,.519,.036),(.29,.579,.036),.036,13)
    tie(-.668,.525,.043,.037,8,cord,0,.005)
    cracked(.279,.579,.041,.028)
    finish(17)

    def shale(x,z,h,r,depth,ma):
        a=rand.random()*pi
        coords=[]
        polys=[]
        shape=[r*rand.uniform(.813,1.104) for k in range(7)]
        for j,(s,y) in enumerate([(.693,-.47),(.986,-.144),(.859,.313),(.538,.52)]):
            for k,v in enumerate(shape):
                u=k*tau/7+a
                coords.append((v*s*cos(u),v*s*sin(u)*.819,(y+.037*sin(k*3.491))*depth))
                if j:
                    i=(j-1)*7+k
                    b=(j-1)*7+(k+1)%7
                    polys.append((i,b,b+7,i+7))
        polys.extend([tuple(reversed(range(7))),tuple(range(21,28))])
        mesh(coords,polys,ma,(x,z,h),None,rand.uniform(.817,1.049))

    def gabion(x,z,h,r,n):
        # Rush or willow fascines turn around whole stakes. The open top
        # reveals a separate layer of dressed and undressed stones.
        spin(quarry[3],x,z,0,[(.821*r,.022),(.909*r,.313*h),(.946*r,.873*h),(.919*r,.911*h)],22)
        for j in range(20):
            a=tau*j/20
            rod(cane if j%3 else post,(x+r*.832*cos(a),z+r*.832*sin(a),.018),
                (x+r*.989*cos(a),z+r*.989*sin(a),h+.058+.052*sin(j*8.11)),.017,7)
        for k in range(n):
            t=(k+.45)/n
            path=[]
            for i in range(41):
                a=tau*i/40
                w=r*(.856+.153*t)+.011*cos(i*H+k*pi)
                path.append((x+w*cos(a),z+w*sin(a),h*t+.009*sin(a*3+.12*k)))
            tube(lightcane if k%4==0 else cane,[(u,v,w+.011) for u,v,w in path],.47*h/n,5)
        for k in range(13):
            a=k*tau/13
            w=r*.751
            shale(x+w*cos(a),z+w*sin(a),h*.923,r*.279,.187,quarry[k%3])
        for k in range(5):
            a=k*tau/5
            shale(x+.316*r*cos(a),z+.316*r*sin(a),h*.972,r*.392,.19,quarry[(k+2)%3])
        for t in [.151,.859]:
            ring(oldline,x,z,h*t,r*(.896+.152*t),.013,21,5)

    begin('gabionFort32','寨口 · 柳条石笼和护坡料')
    gabion(-.394,-.043,1.133,.386,23)
    gabion(.407,.054,.829,.369,17)
    for j in range(13):
        x=rand.uniform(-.626,.616)
        z=.468+.039*cos(j*3)
        shale(x,z,.044,rand.uniform(.059,.12),.074,quarry[j%3])
    for s in [-1,1]:
        batten(post,(-.667,.389,.176+.122*s),(.663,.449,.28+.122*s),.081,.064,.005)
    tube(twist,[(-.398,.323,.18),(-.408,.452,.117),(-.29,.463,.381),(-.324,.354,.481),(-.373,.317,.197)],.013,6)
    tube(twist,[(.439,.398,.173),(.461,.492,.195),(.364,.517,.496),(.378,.422,.517),(.423,.408,.172)],.013,6)
    finish(17)

    begin('lanternFort32','西沟 · 遮光联络灯、交接袋与山道炭笔')
    for s in [-1,1]:
        x=.486*s
        box(darkoak,x,0,.054,.124,.717,.108,.006)
        box(post,x,-.121,.953,.081,.083,1.832,.005)
        for k in [-1,1]:
            batten(oak,(x,k*.298,.097),(x,k*.037-.121,.685),.057,.053,.005)
        tie(x,-.119,.734,.056,5,twist)
        tie(x,-.119,1.781,.055,5,oldline)
        box(rubbed,0,.177*s,.826,1.104,.057,.071,.004)
        box(oak,x,0,.866,.054,.558,.069,.005)
    box(darkoak,0,-.117,1.803,1.278,.134,.127,.008)
    for i in range(8):
        box(post if i%2 else wood,0,-.289+.079*i,1.923+.012*i,1.346,.083,.038,.004,(.149,0,0))
        box(oak,0,.091*(i-3.5),.911,1.118,.089,.042,.004)
    for u in [-1,1]:
        box(darkoak,.49*u,.004,1.917,.062,.681,.076,.004,(.149,0,0))
        batten(rubbed,(.49*u,-.117,1.437),(.49*u,.228,1.898),.05,.053,.003)
        for y in [.318,1.097]:
            box(oxide,.486*u,-.121,y,.089,.093,.043,.003)
            cyl(nail,.486*u,-.071,y,.012,.017,7,(H,0,0))
    # Shuttered reflector, Fresnel ridges and the folding hood.
    x=-.222
    z=.059
    y=1.354
    spin(blacktin,x,z,y,[(.106,-.177),(.163,-.144),(.165,-.112),(.117,.021),(.078,.09)],28,(H,0,0))
    cyl(firelight,x,z+.178,y,.132,.013,24,(H,0,0))
    for j in range(5):ring(lampbronze,x,z+.186,y,.045+j*.026,.005,24,5,(H,0,0))
    ring(blacktin,x,z+.178,y,.161,.012,26,7,(H,0,0))
    for j in range(5):
        box(blacktin,x,z+.206,y+.046*(j-2),.259-.033*abs(j-2),.051,.028,.003,(-.174,0,0))
    for s in [-1,1]:
        box(steelband,x+.174*s,z+.073,y,.018,.17,.215,.004)
        cyl(nail,x+.174*s,z+.064,y,.027,.046,11,(0,H,0))
        batten(blacktin,(x+.174*s,z+.064,y),(x+.143*s,z,1.044),.029,.027)
    spin(lampbronze,x,z,.933,[(.127,0),(.143,.024),(.128,.092),(.083,.137),(.061,.152)],22)
    rod(blacktin,(x,z,1.056),(x,z,1.232),.039,13)
    tube(blacktin,[(x+.174*cos(i*pi/17),z+.063,y+.223*sin(i*pi/17)) for i in range(18)],.009,6)
    box(pack,.221,.015,1.071,.364,.267,.284,.036,seg=3)
    box(gum,.22,.148,1.104,.357,.028,.101,.009)
    for u in [-1,1]:
        box(darkoak,.221+.11*u,.164,1.081,.033,.015,.114,.005)
        cyl(brass,.221+.11*u,.177,1.067,.011,.016,8,(H,0,0))
    tube(gum,[(.05,.073,1.138),(.136,.074,1.284),(.332,.074,1.293),(.384,.088,1.186)],.015,7,True)
    paperbook(.241,.263,.933,.036,blue)
    cyl(black,.219,.325,.967,.007,.132,9,(0,H,0))
    box(darkoak,0,-.121,.414,1.022,.036,.096,.006)
    box(post,-.049,-.142,.649,.063,.047,.451,.004)
    cyl(wood,-.046,-.027,.81,.019,.239,13,(H,0,0))
    for j in range(5):
        ring(twist,-.047,-.046+.021*j,.614,.223,.014,24,6,(H,0,0),.728,1)
    finish(16)

build_fort32()
