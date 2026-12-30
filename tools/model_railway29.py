# Original steam goods engine. Local +Z faces the buffer beam. Hardware
# and running gear are exported independently of the boardable footplate.
graphite=mat('烟箱 · 石墨',0x353736,.702,.57)
greeniron=mat('包板 · 墨绿',0x344343,.64,.512)
blueblack=mat('轮心 · 氧化皮',0x34383b,.737,.429)
hot=mat('锅炉发蓝',0x454749,.553,.614)
rust=mat('锈点',0x805035,.79,.267)
glint=mat('轮箍 · 亮边',0xaaa395,.356,.891)
copper=mat('紫铜 · 汽管',0xb06a3f,.378,.742)
pipe=mat('铸铁 · 细管',0x4c4540,.723,.73)
worn=mat('螺母 · 磨损',0xa09078,.533,.815)
ironred=mat('缓冲梁漆',0x812819,.644,.411)
baked=mat('旧漆',0x562f25,.77,.482)
coalred=mat('余烬',0xbb592f,.9)
fresh=mat('霜痕',0xb7b6ab,.879)
one=mat('号牌 · 象牙',0xe7d7ab,.656)
face=mat('表盘 · 灰白',0xb5b19b,.724)
greyflange=mat('轮缘 · 黄钢',0x746c5d,.687,.734)
redglass=mat('尾灯 · 暗红',0xba3422,.179,.052)
cabpaint=mat('驾驶室 · 内漆',0x576358,.797,.16)
buff=mat('水瓢',0x937354,.544,.56)
def axle(c,x,z,y,r,l,n=20):
    cyl(c,x,z,y,r,l,n,(0,H,0))
def forward(c,x,z,y,r,l,n=20):
    cyl(c,x,z,y,r,l,n,(-H,0,0))
def lens(x,z,y,R=1,red=False):
    forward(iron,x,z,y,.151*R,.243*R,24)
    spin(ebony,x,z,y,[(r*R,w*R) for r,w in [(.131,.012),(.152,.022),(.191,.097),(.183,.139)]],32,(-H,0,0))
    ring(brass,x,z+.127*R,y,.168*R,.014*R,28,7,(H,0,0))
    ellipse(redglass if red else one,x,z+.142*R,y,.149*R,.025*R,.149*R,n=24,steps=11)
    cyl(iron,x,z,y+.149*R,.086*R,.06*R,16)
    cyl(ebony,x,z,y+.197*R,.069*R,.044*R,16)
    tube(iron,[(x+.117*R*cos(i*pi/14),z,y+.101*R+.184*R*sin(i*pi/14)) for i in range(15)],.013*R,7)
def thread(x,z,y,s):
    forward(iron,x,z,y,.071,.073,18)
    ring(iron,x,z+.065,y,.084,.017,17,6,(H,0,0))
    for j in range(5):
        ring(steel,x+.015*sin(2.6*j),z+.103,y-.101*j,.076,.015,19,6,((j%2)*H,0,H*.891*(1-j%2)),.682,1.181)
ebony=mat('乌木漆',0x1c1c1c,.45,.13)
begin('chassis29','正太线 · 机车底架和牵引装置')
for s in [-1,1]:
    x=s*.542
    box(graphite,x,-.019,.881,.152,9.603,.377,.015)
    box(blueblack,x,.11,1.124,.234,9.888,.161,.009)
    box(worn,x,.17,.679,.181,9.818,.042,.004)
    for j in range(21):
        z=-4.508+.458*j
        axle(iron,x+s*.09,z,.988,.037,.036,8)
        axle(worn,x+s*.103,z,.987,.02,.035,6)
    for j in range(9):
        z=-4.302+j*1.07
        box(greeniron,0,z,.916,1.561,.077,.376,.009)
    # Raised walkway with tread plate, under-deck reservoirs, stanchions.
    X=s*1.069
    box(hot,X,1.177,1.513,.691,6.978,.105,.009)
    box(glint,s*1.418,1.121,1.532,.033,7.041,.086,.004)
    for j in range(19):
        z=-2.141+j*.361
        box(graphite,X,z,1.577,.616,.312,.024,.003)
        for k in range(3):
            box(iron,X,z+.089*(k-1),1.591,.563,.037,.018,.002)
        if j%3==0:
            box(iron,X,z,1.408,.827,.071,.163)
            batten(pipe,(x,z,1.026),(s*1.338,z,1.419),.075)
    forward(hot,s*.933,-2.916,.954,.219,2.812,24)
    for j in range(5):
        Z=-4.232+.662*j
        ring(iron,s*.933,Z,.954,.221,.017,24,7,(H,0,0))
        box(blueblack,s*.933,Z,1.166,.203,.061,.106,.004)
    tube(copper,[(s*1.038,-4.296,.949),(s*1.067,-4.478,.952),(s*1.164,-4.632,1.074),(s*1.164,-4.742,1.234)],.029)
    for t in [-1,1]:
        z=t*4.838
        box(iron,s*1.204,z,.642,.103,.105,.914,.007)
        box(hot,s*1.123,z,.221,.373,.151,.071,.009)
        batten(iron,(s*.904,z,.987),(s*1.197,z,.284),.071)
        for j in range(5):axle(worn,s*1.26,z,.327+.133*j,.016,.024,8)
for t in [-1,1]:
    z=4.824*t
    box(ironred if t>0 else graphite,0,z,1.092,2.867,.186,.384,.009,seg=2)
    for h in [.905,1.289]:box(ironred if t>0 else hot,0,z,h,2.893,.244,.036,.006)
    for j in range(16):
        if j in (1,2,7,8,13,14):continue
        for h in [.978,1.209]:forward(worn,(j-7.5)*.174,z+.096*t,h,.026,.048,9)
    for s in [-1,1]:
        x=s*1.083
        box(iron,x,z+.109*t,1.131,.333,.051,.307,.008)
        for a in [-1,1]:
            for b in [-1,1]:forward(worn,x+a*.127,z+.14*t,1.131+.118*b,.023,.039,6)
        forward(iron,x,z+.259*t,1.131,.116,.254,19)
        forward(greyflange,x,z+.386*t,1.131,.084,.142,24)
        forward(steel,x,z+.456*t,1.131,.181,.051,21)
        ring(worn,x,z+.453*t,1.131,.162,.012,21,6,(H,0,0))
    box(ebony,0,z+.141*t,1.127,.34,.177,.3,.009)
    box(hot,0,z+.319*t,1.13,.172,.276,.128,.009)
    box(blueblack,0,z+.466*t,1.128,.222,.097,.147,.011)
    if t>0:
        thread(.353,z+.151,.936,t)
        tube(black,[(-.481,z+.137,.992),(-.488,z+.175,.778),(-.422,z+.193,.592),(-.336,z+.245,.591),(-.296,z+.345,.746)],.032,9)
        forward(brass,-.283,z+.352,.759,.047,.087,14)
for j in range(11):box(oak,0,-4.821+j*.233,1.266,2.696,.23,.078,.002,s=.71+.273*rng.random())
finish(12)

def drivingwheel(x,z,y,R,large,side):
    for r,w,m,l in [(R-.033,.119,steel,0),(R-.108,.127,blueblack,0)]:
        spin(m,x,z,y,[(r+.037,-w/2),(r+.039,w/2),(r-.031,w/2),(r-.033,-w/2),(r+.037,-w/2)],52,(0,H,0),cap=False)
    ring(glint,x+side*.056,z,y,R-.024,.021,51,6,(0,H,0))
    ring(iron,x-side*.066,z,y,R-.003,.021,51,6,(0,H,0))
    n=16 if large else 11
    for i in range(n):
        q=i*tau/n
        batten(blueblack if i%3 else hot,(x,z+.099*cos(q),y+.099*sin(q)),(x,z+(R-.131)*cos(q),y+(R-.131)*sin(q)),.051,.084,.008)
        if large and i%2==0:axle(worn,x+.059*side,z+(R-.091)*cos(q),y+(R-.091)*sin(q),.012,.018,7)
    axle(iron,x,z,y,.168 if large else .126,.184,24)
    axle(steel,x+.087*side,z,y,.092,.096,15)
    axle(blueblack,x+.133*side,z,y,.071,.036,10)
    if large:
        a=-.93+1.57*(side==-1)
        # Cast crescent counterweight with a smooth outer arc.
        for j in range(16):
            t=a+pi+(j-7.5)*.087
            r=R-.186
            box(blueblack,x+.016*side,z+r*cos(t),y+r*sin(t),.147,.194,.074,.004,(t,0,0))
        Z=z+R*.41*cos(a);Y=y+R*.41*sin(a)
        axle(iron,x+.128*side,Z,Y,.131,.243,16)
        axle(glint,x+.254*side,Z,Y,.084,.067,15)
        axle(steel,x+.293*side,Z,Y,.051,.027,7)
        return (x+.207*side,Z,Y)
def bars(s,anchors):
    for a,b in zip(anchors,anchors[1:]):
        batten(glint,a,b,.084,.117,.009)
        batten(worn,tuple(Vector(a)+Vector((s*.051,0,0))),tuple(Vector(b)+Vector((s*.051,0,0))),.016,.041,.005)
    for x,z,y in anchors:
        axle(glint,x,z,y,.116,.089,17)
        ring(brass,x+s*.049,z,y,.079,.014,19,6,(0,H,0))
        axle(hot,x+.068*s,z,y,.053,.052,8)
    X,Z,Y=anchors[1]
    batten(steel,(X+.132*s,Z,Y),(1.049*s,2.188,.851),.102,.114,.011)
    axle(worn,X+s*.131,Z,Y,.104,.126,11)
    axle(blueblack,X+s*.209,Z,Y,.055,.043,7)
    box(steel,s*1.047,2.116,.868,.164,.468,.219,.018)
    for q in [-1,1]:
        box(steel,s*1.047,1.906,.867+.151*q,.151,1.892,.054,.007)
    forward(glint,1.047*s,2.642,.87,.039,1.174,16)
    for j in range(4):
        a=j/3
        rod(steel,(1.143*s,-.356+a*.214,1.251),(1.143*s,.132+a*.264,.676),.031,11)
        axle(glint,1.143*s,.132+a*.264,.676,.058,.045,10)
begin('drive29','正太线 · 动轮组与偏心连杆')
for z,large in [(-4.212,False),(-3.062,False),(-1.348,True),(.176,True),(1.702,True),(3.287,False),(4.34,False)]:
    R=.726 if large else .451
    axle(iron,0,z,R+.139,.093,1.687)
for s in [-1,1]:
    A=[]
    for z,large in [(-4.212,False),(-3.062,False),(-1.348,True),(.176,True),(1.702,True),(3.287,False),(4.34,False)]:
        R=.726 if large else .451
        pin=drivingwheel(.718*s,z,R+.139,R,large,s)
        if pin:A.append(pin)
    bars(s,A)
    for h,R,z,L in [(.844,.258,3.423,1.027),(1.152,.163,3.449,1.129)]:
        forward(hot,s*1.062,z,h,R,L,27)
        for d in [-1,1]:
            forward(iron,s*1.062,z+d*L*.467,h,R+.034,.093,23)
            for i in range(12):
                a=i*tau/12
                forward(worn,s*1.062+(R-.017)*cos(a),z+d*L*.528,h+(R-.017)*sin(a),.016,.028,8)
    tube(copper,[(1.091*s,3.422,1.221),(1.118*s,3.408,1.416),(.897*s,3.378,1.638),(.736*s,3.414,1.953)],.068,11)
finish(12)

def strap(x,z,y,R,L,m):
    spin(m,x,z,y,[(R-.027,-L*.5),(R,-L*.39),(R,L*.42),(R-.014,L*.5),(R-.074,L*.5),(R-.074,-L*.5),(R-.027,-L*.5)],54,(-H,0,0),cap=False)
def rivets(x,z,y,R,n=29,r=.016,ma=steel):
    for j in range(n):
        q=tau*j/n
        forward(ma,x+R*cos(q),z,y+R*sin(q),r,.032,7)
# Boiler shell, reliefs, steam domes, sand dome and feedwater pipes.
begin('barrel29','蒸汽机车 · 烟箱与锅炉')
Y=2.486
spin(greeniron,0,0,Y,[(.974,-2.297),(.979,-2.006),(.948,.556),(.916,2.354),(.894,4.394)],63,(-H,0,0))
forward(graphite,0,3.523,Y,.944,2.161,57)
for i in range(9):
    Z=i*.738-2.111
    radius=1.002-min(i,5)*.006
    strap(0,Z,Y,radius,.068,hot)
    ring(steel,0,Z-.027,Y,radius-.009,.014,54,6,(H,0,0))
    for j in range(9):
        t=tau*j/9
        ellipse(pipe,(radius-.014)*cos(t),Z,Y+(radius-.01)*sin(t),.021,.017,.021,n=8,steps=5)
for s in [-1,1]:
    # Upper steam pipe and lower injector line both follow the barrel.
    for j,h in enumerate([1.905,2.173,2.753,3.051]):
        X=[.881,.974,1.009,.826][j]*s
        radius=[.033,.018,.027,.042][j]
        a=-2.371+.074*j
        b=4.376-.341*j
        tube(copper if j==1 else hot,[(s*.904,a,h-.229),(X,a+.187,h),(X,b,h),(s*.807,b+.126,h-.07),(s*.654,b+.157,h-.173)],radius,12)
        for k in range(8):
            z=a+.24+k*.117*(b-a)
            axle(iron,X*.932,z,h,.041,.201,11)
            forward(worn,X,z,h,radius*1.279,.069,13)
    tube(copper,[(s*.439,-1.068,3.731),(s*.706,-1.068,3.473),(s*.921,-1.068,3.113),(s*1.047,-.933,2.884),(s*1.055,.306,2.691),(s*1.061,.893,2.479),(s*1.109,.972,1.658)],.032,13)
    tube(pipe,[(s*.294,1.954,3.613),(s*.673,1.881,3.289),(s*.928,1.831,2.981),(s*1.091,1.937,2.459),(s*1.043,2.144,1.778)],.064,13)
    for h in [2.181,2.317,2.361]:
        cyl(brass,s*1.073,1.976,h,.092,.047,14)
    for j in range(4):
        z=-1.823+j*1.756
        box(iron,s*1.217,z,1.927,.068,.071,.722,.006)
        box(greeniron,s*1.217,z,1.619,.118,.136,.077,.004)
        axle(brass,s*1.217,z,2.239,.05,.078,14)
    forward(pipe,s*1.217,.874,2.241,.024,5.641,12)
    # Feed height valves, pressure flanges, side handrail and guard.
    for z in [-1.527,2.736]:
        axle(hot,s*1.011,z,2.439,.121,.18,17)
        axle(iron,s*1.149,z,2.439,.029,.143,11)
        ring(ironred,s*1.246,z,2.439,.103,.013,25,5,(0,H,0))
        for j in range(3):
            a=pi*j/3
            rod(worn,(s*1.246,z-.096*sin(a),2.439-.096*cos(a)),(s*1.246,z+.096*sin(a),2.439+.096*cos(a)),.009,6)
for z,R in [(-1.17,.396),(.554,.337),(1.846,.425)]:
    spin(greeniron,0,z,3.293,[(1.23*R,-.052),(1.27*R,.071),(R,.157),(R,.523),(.97*R,.572),(.73*R,.631),(.36*R,.658),(.042,.677)],33)
    for h,r in [(.163,1),(.499,1.015),(.543,.999)]:ring(pipe,0,z,3.288+h,r*R,.023,26,5)
    for j in range(14):
        a=tau*j/14
        cyl(worn,R*1.116*cos(a),z+R*1.116*sin(a),3.403,.018,.038,7)
for x in [-.223,.041]:
    spin(brass,x,-1.897,3.456,[(.103,.0),(.109,.055),(.071,.098),(.052,.247),(.068,.263),(.068,.316),(.043,.352)],21)
    ring(worn,x,-1.897,3.626,.08,.016,17,6)
    cyl(steel,x,-1.897,3.828,.028,.157,15)
    box(worn,x,-1.856,3.889,.039,.273,.042)
tube(copper,[(-.139,-2.232,3.559),(-.188,-1.743,3.721),(-.233,-1.676,3.783),(-.233,-1.406,3.775)],.013)
for x in [-.791,.791]:
    forward(pipe,x,4.126,1.867,.179,1.053,19)
    box(blueblack,x,4.281,1.702,.482,.689,.336)
finish(13)

begin('smoke29','烟箱门 · 锁柄与机灯')
Z=4.626
forward(graphite,0,Z,Y,.988,.164,68)
strap(0,4.689,Y,1.038,.113,iron)
rivets(0,4.756,Y,.964,53,.023,worn)
spin(hot,0,4.714,Y,[(.868,-.083),(.863,.023),(.777,.079),(.716,.115),(.438,.169),(.066,.19)],51,(-H,0,0))
ring(iron,0,4.789,Y,.804,.033,44,6,(H,0,0))
for i in range(13):
    a=i*tau/13
    x=.844*cos(a);y=Y+.844*sin(a)
    box(pipe,x,4.776,y,.227,.106,.064,.007,(0,-a,0))
    forward(worn,.887*cos(a),4.848,Y+.887*sin(a),.033,.073,9)
    forward(glint,.782*cos(a),4.827,Y+.782*sin(a),.021,.046,10)
for s in [-1,1]:
    box(blueblack,.481,Z+.229,Y+.267*s,.619,.084,.116,.009)
    cyl(steel,.766,Z+.227,Y+.264*s,.072,.19,17)
    for j in range(3):forward(greyflange,.261+.174*j,Z+.276,Y+.267*s,.027,.026,7)
forward(graphite,0,4.99,Y,.114,.179)
ring(greyflange,0,5.086,Y,.241,.029,41,8,(H,0,0))
for i in range(6):
    a=tau*i/6
    rod(iron,(0,5.086,Y),(.234*cos(a),5.086,Y+.234*sin(a)),.013,7)
forward(brass,0,5.121,Y,.073,.048,9)
box(iron,0,4.612,3.541,.365,.401,.132)
lens(0,4.663,3.791,1.407)
for s in [-1,1]:
    tube(pipe,[(s*1.038,4.836,1.356),(s*1.038,4.817,2.09),(s*1.001,4.777,2.224),(s*.796,4.711,2.27)],.021,11)
    box(blueblack,s*1.141,4.813,1.587,.09,.132,.451)
    lens(s*1.141,4.813,1.87,.712,True)
# Flared stack and dark bore.
spin(graphite,0,3.625,3.212,[(.427,.016),(.458,.146),(.416,.214),(.293,.284),(.273,.419),(.326,.917),(.437,1.13),(.474,1.161),(.472,1.217),(.386,1.217),(.301,.962),(.221,.489)],38)
for h,r in [(.146,.46),(.223,.398),(.911,.326),(1.184,.473)]:ring(steel,0,3.625,3.212+h,r,.018,38,6)
cyl(coal,0,3.625,3.881,.264,.032,32)
for i in range(8):
    z=4.639+i*.064
    box(steel,0,z,1.487-i*.046,2.613,.083,.082,.003)
for j in range(19):
    x=(j-9)*.128
    batten(hot,(x,4.861,1.0),(x,5.341,.287+abs(x)*.227),.052,.086,.003)
for a in [-1,1]:
    batten(ironred,(a*1.251,4.886,1.057),(a*1.213,5.377,.554),.096,.076,.004)
    batten(blueblack,(a*1.219,5.357,.545),(0,5.352,.28),.096,.097)
finish(15)

# Driver's cab. There are open side doors on both sides. Windows and
# glass are independent bodies in the runtime. Rear rim is at -4.93 m.
begin('cabin29','司机室 · 门柱与铆接围板')
for s in [-1,1]:
    x=s*1.339
    for y in [1.39,3.751]:
        box(graphite,x,-3.596,y,.159,2.734,.144,.008)
        box(greyflange,s*1.417,-3.594,y+.037,.03,2.774,.026,.003)
    for z in [-4.881,-3.141,-2.326]:
        box(greeniron,x,z,2.551,.147,.144,2.478,.009)
        box(cabpaint,x-s*.088,z,2.551,.046,.163,2.443,.004)
        for j in range(12):axle(worn,s*1.421,z,1.478+.201*j,.017,.019,7)
    box(greeniron,x,-2.724,1.859,.113,.826,1.021)
    for h in [2.336,3.581]:
        box(steel,x,-2.73,h,.147,.921,.092)
    for j in [-1,1]:
        box(oak,x,-2.733+.314*j,2.965,.157,.047,1.209)
        tube(worn,[(1.391*s,-3.976+.784*j,y) for y in [1.431,1.867,2.376]],.023)
    for j in [1.551,1.684,1.847,2.252]:box(hot,x,-2.762,j,.134,.861,.028)
    for i in range(7):
        for y in [1.45,2.268,3.628]:axle(worn,x+s*.078,-3.051+.102*i,y,.016,.027,8)
    for z in [-4.738,-3.248]:
        tube(brass,[(s*1.354,z,1.46),(s*1.441,z,1.546),(s*1.479,z,1.675),(s*1.479,z,2.531),(s*1.433,z,2.628),(s*1.354,z,2.648)],.026,12)
    box(greeniron,.707*s,-4.871,1.858,1.334,.141,.986,.006)
    box(cabpaint,.694*s,-4.782,1.844,1.23,.035,.936,.006)
    for j in range(3):
        box(pipe,.719*s,-4.939,1.512+j*.316,1.453,.041,.04)
        for k in range(6):forward(worn,(.204+k*.195)*s,-4.963,1.512+j*.316,.014,.031,7)
    box(wood,.681*s,-4.86,2.349,1.393,.233,.06)
    box(greeniron,.662*s,-4.898,3.683,1.412,.104,.234)
    for X in [.202,1.204]:box(iron,X*s,-4.868,2.984,.124,.127,1.216)
    tube(pipe,[(s*1.194,-4.826,3.56),(s*1.204,-4.816,3.731),(s*.866,-4.811,3.954),(s*.033,-4.827,4.017)],.047,11)
for y in [2.394,3.476]:
    box(iron,0,-4.931,y,2.837,.084,.071)
    box(worn,0,-4.801,y,2.631,.037,.031)
box(steel,0,-4.891,2.984,.261,.128,1.284)
for j in range(12):forward(worn,0,-4.813,2.443+.094*j,.016,.029,8)
box(graphite,0,-2.326,2.529,2.672,.131,2.514,.006)
for s in [-1,1]:
    box(cabpaint,.749*s,-2.399,2.641,1.288,.054,2.411)
    for j in range(7):box(iron,s*(.31+.148*j),-2.488,3.726,.127,.161,.072)
finish(12)

begin('cabroof29','司机室 · 圆弧炉顶和通风天窗')
n=25
for j in range(n):
    u=2.*(j+.5)/n-1
    x=u*1.547;y=4.084-u*u*.245
    angle=.306*u
    b=.131
    if abs(u)<.282:
        for s in [-1,1]:
            box(hot,x,-3.571+s*.921,y,b,1.249,.112,.004,(0,angle,0))
            box(cabpaint,x,-3.571+s*.921,y-.081,b,1.244,.051,.002,(0,angle,0))
    else:
        box(graphite,x,-3.571,y,b,3.092,.119,.003,(0,angle,0))
        box(cabpaint,x,-3.571,y-.086,b,3.079,.051,.003,(0,angle,0))
for s in [-1,1]:
    box(iron,s*1.542,-3.571,3.822,.097,3.174,.161)
    for j in range(18):axle(worn,s*1.602,-5.038+.172*j,3.819,.017,.024,8)
    for z in [-3.872,-3.277]:
        box(iron,s*.41,z,4.138,.066,.079,.264)
    for j in range(5):
        x=.427*s
        rod(iron,(x,-3.98+j*.175,4.109),(x,-3.98+j*.175,4.38),.018)
    box(hot,s*.226,-3.571,4.389,.494,.926,.081,.012,(0,s*.184,0))
for z in [-4.935,-4.129,-3.039,-2.253]:
    tube(iron,[(1.53*x/24,z,3.961-.258*(x/24)**2) for x in range(-24,25)],.053,8)
finish(11)

def gauge(x,z,y,R,angle):
    forward(graphite,x,z,y,R*1.119,.091,32)
    forward(face,x,z-.054,y,R,.021,33)
    ring(brass,x,z-.063,y,R,.011,37,8,(H,0,0))
    for j in range(29):
        a=1.222*pi*(j/28-.5)
        rod(ironred if j>24 else ink,(x+.837*R*sin(a),z-.069,y+.837*R*cos(a)),(x+(.584 if j%4==0 else .706)*R*sin(a),z-.069,y+(.584 if j%4==0 else .706)*R*cos(a)),.002,5)
    rod(ink,(x+R*.142*sin(angle),z-.071,y+R*.141*cos(angle)),(x-R*.715*sin(angle),z-.071,y+R*.715*cos(angle)),.0041,5)
    forward(brass,x,z-.074,y,.012,.018,9)
    box(steel,x,z,y-R,.041,.061,.124)
    tube(copper,[(x,z,y-R-.012),(x,z,y-R-.213),(x-.059,z+.039,y-R-.296),(x-.079,z+.179,y-R-.311)],.012,9)
def valve(x,z,y,R,ma=ironred):
    forward(steel,x,z+.092,y,.024,.214,11)
    forward(brass,x,z+.019,y,.048,.055,13)
    ring(ma,x,z,y,R,.014,29,7,(H,0,0))
    for j in range(4):
        a=tau*j/4
        rod(ma,(x,z,y),(x+R*sin(a),z,y+R*cos(a)),.01,7)
    forward(glint,x,z-.021,y,.031,.042,8)
begin('controls29','司炉位 · 仪表、阀轮与炉门')
# All controls face the footplate at local -Z.
box(graphite,0,-2.537,2.096,1.612,.344,1.527,.061,seg=2)
forward(iron,0,-2.523,2.527,.774,.326,37)
ring(greyflange,0,-2.697,2.547,.74,.024,38,6,(H,0,0))
rivets(0,-2.716,2.551,.681,32,.017)
box(iron,0,-2.759,1.851,.819,.143,.623,.054)
box(ebony,0,-2.851,1.853,.691,.087,.421,.056)
for i in range(7):
    box(iron,0,-2.903,1.702+i*.051,.583,.021,.043)
    box(coalred,0,-2.905,1.678+i*.051,.563,.02,.006)
for s in [-1,1]:
    box(graphite,.316*s,-2.958,1.833,.052,.039,.484)
    cyl(iron,.371*s,-2.923,1.817,.046,.373,13)
    for dy in [-.16,0,.16]:cyl(brass,.371*s,-2.933,1.827+dy,.053,.031,13)
    for j in range(5):
        X=s*(.817+j*.083)
        tube([copper,pipe,brass,steel,hot][j],[(s*.581,-2.728,2.677+j*.144),(X,-2.796,2.731+j*.147),(X+s*.059,-2.823,2.721+j*.131),(X+s*.072,-2.831,2.49),(X+s*.082,-2.841,1.543),(X+s*.098,-2.741,1.402)],.016+j*.003,11)
        for y in [1.691,2.033,2.41]:cyl(worn,X+s*.078,-2.84,y,.032+j*.003,.057,8)
    valve(s*.588,-2.974,2.18,.132)
    valve(s*.44,-2.993,2.611,.091,worn)
    valve(s*.211,-2.986,2.626,.078,greeniron)
    gauge(s*.322,-2.851,3.121,.149,-s*.983)
    tube(copper,[(s*.711,-2.778,1.666),(s*.711,-2.893,1.941),(s*.71,-2.883,2.536),(s*.624,-2.803,2.578)],.026,12)
    for j in range(4):
        y=2.151+.179*j
        cyl(worn,s*.707,-2.891,y,.051,.073,8)
    box(brass,s*.811,-2.822,3.454,.214,.053,.137)
    for j in range(3):box(ink,s*.811,-2.852,3.414+j*.033,.166,.004,.008)
gauge(0,-2.891,3.417,.136,.138)
forward(iron,0,-2.924,2.887,.089,.371,18)
batten(hot,(0,-3.103,2.887),(-.521,-3.151,2.587),.056,.034)
rod(ebony,(-.51,-3.155,2.585),(-.687,-3.158,2.484),.035,14)
forward(worn,0,-3.121,2.887,.046,.054,9)
box(oxide,0,-2.788,2.297,.642,.062,.147)
for j in range(9):forward(brass,-.264+.066*j,-2.839,2.291,.017,.047,8)
box(iron,-1.129,-2.579,1.933,.281,.341,.979,.014)
valve(-1.088,-2.977,2.522,.183,hot)
for i in range(4):
    x=.891+i*.065
    batten(worn,(x,-2.811,1.783),(x,-2.931-i*.061,2.278-.04*i),.032)
    ellipse(ironred if i%2==0 else ebony,x,-2.931-i*.061,2.278-.04*i,.034,.041,.059,n=12,steps=7)
finish(17)

# Goods van and water tender, both at the rail height of the Taihang set.
def wagonbase(L,axles):
    Y=.682
    for z in axles:
        axle(iron,0,z,Y,.083,2.063)
        for s in [-1,1]:
            x=s*.716
            axle(blueblack,x,z,Y,.501,.134,36)
            ring(glint,x,z,Y,.523,.025,39,8,(0,H,0))
            ring(iron,.661*s,z,Y,.546,.022,36,7,(0,H,0))
            ring(worn,x+s*.051,z,Y,.467,.019,37,6,(0,H,0))
            axle(steel,x+s*.045,z,Y,.147,.144,24)
            for j in range(9):
                a=j*tau/9
                axle(coal,x+.071*s,z+.344*sin(a),Y+.344*cos(a),.079,.009,12)
                axle(worn,x+.079*s,z+.201*sin(a),Y+.201*cos(a),.021,.029,7)
            X=s
            box(pipe,X,z,Y,.242,.361,.381,.032,seg=2)
            box(graphite,X,z,Y+.228,.256,.21,.124)
            box(baked,X+s*.089,z,Y,.149,.304,.327,.033)
            axle(hot,s*1.184,z,Y,.124,.061,19)
            axle(worn,s*1.222,z,Y,.089,.035,8)
            for t in [-1,1]:
                box(iron,X,z+t*.466,.921,.176,.121,.376,.009)
                axle(worn,X+s*.104,z+t*.466,.787,.032,.061,10)
                for j in range(4):ring(steel,X,z+t*.494,.794+.048*j,.091,.019,13,5)
            for j in range(4):
                u=.552-j*.045
                tube(iron,[(X+s*.096,z+u*cos(t*pi/10),1.08-.038*j-.113*sin(t*pi/10)) for t in range(11)],.018,6)
    for s in [-1,1]:
        for x in [s*1.226,s*.383]:
            box(blueblack,x,0,1.062,.094,L-.073,.243,.005)
            for y in [.936,1.172]:box(iron,x,0,y,.158,L-.034,.033,.004)
        box(baked,0,s*(L*.5-.078),1.079,2.658,.154,.327,.011)
        for j in range(13):
            forward(worn,(j-6)*.198,s*L*.5,1.068,.021,.038,8)
        for x in [-1.079,1.079]:
            forward(iron,x,s*(.5*L+.137),1.113,.093,.32,15)
            forward(hot,x,s*(.5*L+.31),1.113,.167,.042,21)
        box(pipe,0,s*(L*.5+.217),1.104,.18,.537,.14,.009)
        box(iron,0,s*(L*.5+.418),1.109,.272,.17,.163,.013)
        for v in range(34):
            axle(worn,s*1.282,(v-16.5)*(L-.195)/33,1.036,.016,.037,7)
        for j in range(7):
            z=(j-3)*L/7
            box(graphite,0,z,.984,.966,.076,.215)
            batten(pipe,(s*.374,z,.888),(s*1.263,z,1.18),.047,.081)
    n=round(L/.237)
    for j in range(n):
        z=(j+.5)*L/n-L*.5
        box(oak,0,z,1.247,2.697,L/n-.004,.121,.003,s=.71+rng.random()*.311)
        for s in [-1,1]:cyl(iron,s*1.176,z,1.31,.017,.009,7)
begin('railsill29','站场 · 棚车钢底架和板簧')
wagonbase(9.94,[-3.395,3.395])
finish(11)
begin('tenderbase29','煤水车 · 三轴底架')
wagonbase(8.068,[-2.811,0,2.811])
finish(11)

begin('tender29','煤水车 · 储水柜与注水口')
box(greeniron,0,0,1.912,2.665,7.946,1.222,.055,seg=3)
for s in [-1,1]:
    x=1.313*s
    box(hot,x,1.268,2.853,.066,5.268,.717,.007)
    box(worn,x,1.268,3.207,.092,5.296,.036,.005)
    for z in [-3.814,-2.598,-1.336,-.013,1.267,2.541,3.826]:
        box(graphite,x,z,1.936,.067,.1,1.225)
        for j in range(7):axle(worn,x+s*.041,z,1.411+.163*j,.016,.026,7)
    for y in [1.34,2.481]:
        box(hot,x,0,y,.064,7.89,.081)
        for j in range(36):axle(worn,x+s*.041,(j-17.5)*.222,y,.018,.024,7)
    for z in [-1.3,3.862]:box(greeniron,0,z,2.826,2.606,.095,.699)
    for q in [.113,1.29,2.519]:batten(steel,(s*1.279,q,3.095),(s*.817,q,2.496),.057)
    tube(pipe,[(s*.896,-3.596,2.503),(s*.896,-3.599,2.783),(s*.884,-3.518,2.914),(s*.884,-1.462,2.927)],.031)
    for j in range(4):rod(pipe,(s*.884,-3.352+j*.581,2.531),(s*.884,-3.352+j*.581,2.913),.021)
    box(iron,s*1.036,-2.564,2.57,.31,2.313,.071)
    for j in range(16):box(greyflange,s*1.047,-3.681+j*.146,2.61,.297,.026,.022)
for x in [-.297,.297]:
    tube(iron,[(x,-4.027,.528),(x,-4.082,.71),(x,-4.082,2.735),(x,-3.99,2.827),(x,-3.731,2.839),(x,-3.65,2.533)],.031)
for j in range(9):axle(worn,0,-4.082,.584+.239*j,.021,.612,12)
cyl(graphite,0,-2.449,2.576,.464,.211,29)
cyl(pipe,0,-2.449,2.703,.496,.091,31)
ring(steel,0,-2.449,2.744,.449,.014,32,7)
for j in range(12):cyl(worn,.389*cos(tau*j/12),-2.449+.389*sin(tau*j/12),2.757,.019,.032,7)
tube(worn,[(-.173,-2.449,2.728),(-.174,-2.449,2.818),(-.147,-2.449,2.844),(.146,-2.449,2.844),(.174,-2.449,2.811),(.175,-2.449,2.723)],.017)
finish(12)
