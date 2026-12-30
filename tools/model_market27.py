# Period shop fronts and rural work. All dimensions in metres.
def bowl(x,z,y,R=.095,h=.077,m=china):
    spin(m,x,z,y,[(.364*R,0),(.46*R,.014),(.54*R,h*.295),(.74*R,h*.43),(.881*R,h*.64),(R,h),(R*.907,h*.99),(R*.78,h*.68),(R*.56,h*.491),(.435*R,h*.29)],21)
    ring(indigo,x,z,y+.92*h,R*.979,.0038,21,5)
    ring(jade,x,z,y+.733*h,R*.929,.0021,21,4)
def canopy(x,z,y,w,d,m,damaged=0,roll=.19):
    I=27;J=19;verts=[];fs=[]
    def at(i,j):
        s=i/I;t=j/J
        edge=abs(s-.5)*2
        dimple=sin(pi*s)**.62*sin(pi*t)**.72
        slack=.113*(1-edge**2)+.048*sin(t*pi)+.017*sin(s*31+t*2)+.066*dimple+damaged*.113*s*t
        return (x+(s-.5)*w,z+(t-.5)*d,y-slack-.243*abs(2*t-1)**1.44)
    for j in range(J+1):
        for i in range(I+1):
            verts.append(at(i,j));n=j*(I+1)+i
            if i*j>0 and not(damaged and j>=J-3 and i in [7,8,9,10] and j>J-4+abs(i-8.5)):
                fs.append((n-I-2,n-I-1,n,n-1))
    mesh(verts,fs,m,(0,0,0),soft=True)
    mesh(verts,[q[::-1] for q in fs],m,(0,0,-.002),shade=.827,soft=True)
    for j in [0,J//2,J]:tube(oak,[at(i,j) for i in range(I+1)],.022,8)
    for i in [0,I,8,19]:
        tube(cord,[at(i,j) for j in range(J+1)],.0085,5)
    for j in [0,J]:
        for i in range(I):
            if damaged and j==J and 6<=i<=9:continue
            a=at(i,j);b=at(i+1,j)
            pts=[a,b,(b[0],b[1]+.013*sin(i),b[2]-roll*(.96+.116*sin(i*1.41))),(a[0],a[1]+.019*sin(i*.5),a[2]-roll*(.982+.061*sin(i)))]
            mesh(pts,[(0,1,2,3),(3,2,1,0)],m if i%4 else grey,(0,0,0),shade=.83)
            if i%4==2:rod(cord,pts[2],(pts[2][0]-.014,pts[2][1],pts[2][2]-.104),.004,6)
    for s in [-1,1]:
        X=x+s*(w*.5-.19)
        for a in [-1,1]:
            Z=z+a*(d*.5-.189)
            rod(bark,(X,Z,y*.276),(X,Z,y-.196-damaged*.062*(s+a+2)),.026,12)
            for k in range(4):ring(cord,X,Z,y-.262-k*.013,.031,.009,12,6)
            batten(bamboo,(X,Z,1.331),(X-s*.272,Z,1.537),.038)
        rod(bark,(X,z-d*.5,y-.266),(X,z+d*.5,y-.266),.026)
        for t in [-1,1]:rod(bamboo,(X,z+t*d*.43,y-.269),(X,z,y-.039),.023)
def pushstall(w,d,h,ma=oak):
    for s in [-1,1]:
        for t in [-1,1]:
            x=s*(w-.126)*.5;z=t*(d-.126)*.5
            box(ma,x,z,h*.513,.073,.073,h,.006,s=.92+rng.random()*.155)
            box(iron,x,z,.061,.079,.084,.118)
        box(umber,0,s*d*.5,h*.909,w+.057,.047,.113)
        box(umber,s*w*.5,0,h*.909,.057,d+.054,.098)
        box(wood,0,s*d*.48,.217,w,.06,.076)
    for j in range(6):
        box(ma,0,(j-2.5)*d/6,h-.02,w+.092,d/6-.004,.043,.003,s=.86+.21*rng.random())
        box(wood,0,(j-2.5)*d/6,.278,w,d/6-.003,.041,.002)
    for j in range(11):
        box(ma,w*(j-5)/11,d*.477,h*.57,w/11-.004,.047,h*.578,.005,s=.76+.31*rng.random())
    for s in [-1,1]:
        boltline(ferrule,-w*.435,w*.435,s*d*.539,h*.916,6)
        for j in range(4):box(wood,s*(w/2-.016),(j-1.5)*d/4,h*.58,.037,d/4-.005,h*.536,.003,s=.85+.222*rng.random())
def wicker(x,z,y,r,h,grain=False,coarse=False):
    spin(bark,x,z,y,[(.754*r,.011),(.858*r,.19*h),(r,h),(.943*r,h),(.772*r,.14*h)],19)
    for i in range(21):
        a=tau*i/21
        rod(spruce,(x+.764*r*sin(a),z+.764*r*cos(a),y+.012),(x+r*sin(a),z+r*cos(a),y+h),.0094,5)
    for j in range(9 if coarse else 14):
        J=(j+.5)/(9 if coarse else 14)
        R=r*(.81+.203*J)+.004
        tube(cord if j%3==0 else bamboo,[(x+(R+.006*sin(i*1.569+j*pi))*cos(i*tau/44),z+(R+.006*sin(i*1.569+j*pi))*sin(i*tau/44),y+J*h) for i in range(45)],h/(17 if coarse else 26),4)
    ring(cord,x,z,y+h,r,.018,28,6)
    ring(oak,x,z,y+.025,r*.802,.013,24,6)
    if grain:
        ellipse(rice,x,z,y+h*.946,r*.961,r*.961,h*.314,None,21,8)
        for i in range(93):
            a=i*2.399;f=sqrt(i/94);u=x+r*.946*f*cos(a);v=z+r*.946*f*sin(a)
            box(wheat if i%4 else ivory,u,v,y+h*(.949+.308*sqrt(1-f*f)),.019,.009,.009,0,(.21,.47,a))
        cyl(wood,x-.024,z,y+h*1.335,.017,.21,9,(.21,-.47,0))
begin('steamer27','罗店 · 笼屉与面摊')
pushstall(1.692,1.012,.82,oak)
canopy(0,0,2.355,2.031,1.323,cerulean,1)
x=-.431;z=.071
spin(peat,x,z,.815,[(.202,.01),(.246,.146),(.277,.247),(.284,.274),(.267,.294)],30)
for j in range(3):
    y=1.112+.118*j
    cyl(bamboo,x,z,y+.056,.244,.117,36)
    for d in [.011,.1]:ring(bark,x,z,y+d,.249,.008,36,5)
    for i in range(3):
        box(umber,x+(i-1)*.016,z+.248,y+.045,.009,.007,.041)
spin(bark,x,z,1.456,[(.265,.0),(.258,.042),(.198,.067),(.048,.089)],36)
for i in range(20):
    a=tau*i/20
    rod(bamboo,(x+.06*sin(a),z+.06*cos(a),1.542),(x+.244*sin(a),z+.244*cos(a),1.503),.0061,6)
tube(cord,[(x+.069*cos(j*pi/14),z,1.541+.048*sin(j*pi/14)) for j in range(15)],.011)
for i in range(3):
    for j in range(i+2):bowl(.146+i*.216,.251,.833+j*.036)
for i in [-1,1]:
    crock(.366+.16*i,-.173,.828,.112,.266,ft,True,18)
cyl(bark,.034,-.207,.914,.054,.182)
for i in range(13):
    a=i*2.399
    rod(wood if i%3 else umber,(.034,-.207,.837),(.034+.069*sin(a),-.207+.062*cos(a),1.074+.076*rng.random()),.005,6)
banded(.482,-.04,.291,.205,.366,oak,False)
wicker(-.473,-.063,.296,.237,.306,False,True)
finish(18)

begin('paddy27','米行 · 竹筐、斛斗与小秤')
wicker(-.391,.126,0,.31,.459,True,True)
wicker(.184,.284,0,.218,.347,False,True)
for j in range(4):ricebag(.09,-.234,.038+j*.185,j,canvas if j%2 else sandcloth)
box(oak,.579,-.128,.238,.212,.611,.445,.005)
for q in [-1,1]:
    rod(oxide,(.577,-.12,.49),(.577+q*.155,-.12,.522),.013)
cyl(iron,.577,-.127,.64,.02,.457,12)
rod(steel,(.083,-.16,.886),(.733,-.124,.842),.008,9)
for j in [-1,1]:rope((.341,-.145,.878),(.339+.092*j,-.157,.746),0,0,.004,twist)
spin(bent,.34,-.137,.692,[(.057,-.001),(.159,.037),(.161,.051),(.073,.021)],21)
finish(17)

begin('kettle27','湘南 · 茶炉与搪瓷碗架')
pushstall(1.369,.768,.757,wood)
for s in [-1,1]:
    X=s*.579
    cyl(bark,X,-.309,1.276,.037,1.174)
    for j in range(4):ring(twist,X,-.311,1.708+j*.015,.039,.009,14,5)
for j in range(2):
    h=1.281+.354*j
    box(nut,0,-.225,h,1.304,.209,.037,.006)
    for k in range(5):
        if j==0 and k<2:continue
        if j==0:cup(.226*(k-2),-.216,h+.021,.911+.093*k)
        else:bowl(.226*(k-2),-.206,h+.021,.079,.052,ivory)
rod(bamboo,(-.697,-.309,1.827),(.689,-.309,1.827),.024)
for i in range(3):
    X=-.376;z=.079;base=.766
    if i==0:
        cyl(coal,X,z,.821,.179,.122,24)
        ring(iron,X,z,.889,.171,.013)
        base=.897
    else:X=.115+.273*(i-1)
    R=.174 if not i else .111
    metal=al if i==0 else jade if i==1 else burgundy
    spin(metal,X,z,base,[(R*.69,.0),(R,.049),(R,R*.812),(.758*R,R*1.148),(.617*R,R*1.185)],26)
    ring(steel,X,z,base+R*1.173,R*.611,.008)
    cyl(black,X,z,base+R*1.218,R*.134,.038)
    tube(gum,[(X+R*cos(j*pi/20),z,base+R*(.694+1.287*sin(j*pi/20))) for j in range(21)],.013)
    tube(metal,[(X+.63*R,z+.21*R,base+R*.469),(X+1.081*R,z+.512*R,base+R*.802),(X+1.142*R,z+.784*R,base+R*.98)],R*.131,10)
for i in range(4):bowl(.452,-.237,.774+i*.047)
for s in [-1,1]:crock(.31*s,0,.301,.184,.311,jade if s>0 else glass,True)
finish(17)

# Hand-turned stone mill and grain fan. Traces of flour are part of the mesh.
begin('millstone27','粮坊 · 双扇石磨')
for i in range(8):
    x=sin(tau*i/8);z=cos(tau*i/8)
    box(ash,x*.38,z*.38,.338,.314,.224,.662,.018,(0,0,-tau*i/8),s=.82+rng.random()*.26)
spin(ash,0,0,.658,[(.521,0),(.613,.061),(.607,.148),(.568,.143),(.555,.086)],36)
spin(ash,0,0,.733,[(.389,0),(.451,.036),(.458,.209),(.435,.231),(.029,.231)],42)
spin(flour,0,0,.959,[(.42,0),(.44,.013),(.429,.03),(.081,.032)],42)
spin(ash,0,0,.981,[(.406,0),(.416,.021),(.402,.192),(.391,.214),(.09,.238),(.069,.18)],42)
for i in range(49):
    a=tau*i/49
    rod(ash,(.431*sin(a),.431*cos(a),.962),(.413*sin(a+.07),.413*cos(a+.07),.912),.007,4)
batten(wood,(.169,0,1.026),(.766,.029,1.194),.057)
cyl(oak,.72,.02,1.286,.026,.272)
box(wood,0,.601,.735,.204,.362,.063,.006,(.151,0,0))
for s in [-1,1]:box(wood,.093*s,.601,.787,.031,.352,.112,.005,(.151,0,0))
wicker(.021,.742,0,.256,.424,True,True)
finish(16)

begin('winnow27','田头 · 木风车与扬谷斗')
for s in [-1,1]:
    for j in [-1,1]:
        box(oak,s*.549,j*.307,.411,.097,.087,.831,.009,(j*.151,-s*.155,0))
    box(wood,s*.518,0,.303,.052,.731,.091)
    box(umber,0,s*.351,.511,1.28,.062,.118)
    batten(wood,(-.544,s*.337,.238),(.55,s*.337,.689),.045,.037)
for s in [-1,1]:
    cyl(nut,-.282,s*.351,1.056,.491,.057,36,(H,0,0))
    box(wood,.368,s*.341,1.012,.978,.049,.517,.009)
    for j in range(7):
        a=-.79+j*.36
        X=-.282-.466*cos(a)
        Y=1.056+.466*sin(a)
        cyl(iron,X,s*.386,Y,.016,.021,7,(H,0,0))
    for dy in [-.235,.22]:box(wood,.43,0,1.03+dy,.978,.701,.062)
    box(ferrule,.223,s*.368,.942,.032,.016,.732,.003)
    batten(wood,(.632,s*.341,.714),(.764,s*.358,1.281),.036)
for j in range(16):
    a=.935+j*.238
    box(wood,-.282+.49*cos(a),0,1.056+.49*sin(a),.052,.668,.119,.005,(0,-a,0),s=.79+.29*rng.random())
cyl(iron,-.282,.017,1.06,.061,.946,17,(H,0,0))
ring(ferrule,-.282,.403,1.06,.081,.019,20,6,(H,0,0))
batten(iron,(-.282,.492,1.062),(-.209,.508,.786),.041,.023)
cyl(walnut,-.21,.557,.786,.038,.185,16,(H,0,0))
for j in range(3):
    for s in [-1,1]:
        box(wood,.288,s*(.177+.044*j),1.337+j*.119,.378+.11*j,.044,.137,.004,(-.36*s,0,0))
        box(oak,.288+s*(.177+.056*j),0,1.34+j*.119,.044,.367+.09*j,.139,.005,(0,.41*s,0))
box(shadow,.278,0,1.28,.291,.285,.02)
for s in [-1,1]:
    box(ferrule,.288,s*.309,1.651,.687,.049,.031)
    box(ferrule,.288+s*.318,0,1.651,.048,.617,.031)
box(oak,.199,0,.698,.288,1.05,.047,.002,(.331,0,0))
finish(19)

# One wheel under a protective timber hood. Side outriggers support two balanced loads.
begin('barrow27','淮海 · 支前独轮车')
wheel(0,-.172,.513,.486,14,nut,1.03)
for s in [-1,1]:
    beam=(.184*s,-.814,.612);end=(.332*s,1.642,.761)
    batten(oak,beam,end,.074,.067,.008)
    rod(walnut,(s*.331,1.512,.753),(.379*s,1.858,.777),.036,15)
    for j in range(5):ring(twist,s*.334,1.538+j*.012,.762,.039,.006,14,5,(H,0,0))
    batten(wood,(.251*s,.741,.724),(.33*s,.832,.011),.068,.075)
    box(iron,s*.329,.832,.048,.076,.081,.073,.006,(.133,0,0))
    batten(wood,(.271*s,.811,.139),(.226*s,.268,.672),.041)
    for j in range(9):
        z=-.787+j*.177
        box(wood,.431*s,z,.676,.491,.174,.051,.005,s=.852+rng.random()*.151)
    for j in range(4):
        z=-.724+.424*j
        box(oak,.449*s,z,.596,.632,.079,.086,.004)
        box(bark,.663*s,z,.751,.043,.052,.438,.003,(0,s*.117,0))
    for j in range(3):
        z=-.604+j*.447
        box(nut,.146*s,z,.893,.044,.046,.52,.005,(0,-s*.039,0))
    box(bark,.143*s,-.168,1.162,.061,1.13,.073,.009)
    batten(iron,(.15*s,-.681,.628),(.147*s,.223,1.157),.025)
    for j in range(3):
        x=.436*s;z=-.431+j*.411
        cloth(sandcloth if j!=1 else linen,x,z,.748,.491,.547,.273,j+1,.011)
    for j in range(2):cloth(grey if j==0 else canvas,.422*s,-.214+j*.617,.994,.514,.704,.303,j,.013)
    for t in [-1,1]:
        rope((.35*s,.684*t+.103,.643),(.66*s,.681*t+.103,.712),-.053,.024,.019,twist)
    sling(.429*s,.396,1.261,.196,.22,3)
    for z in [-.402,.068,.503]:
        tube(twist,[(.751*s,z,.652),(.697*s,z,1.078),(.632*s,z,1.227),(.534*s,z,1.288),(.415*s,z,1.315),(.292*s,z,1.281),(.198*s,z,1.196),(.148*s,z,1.057),(.134*s,z,.68)],.012,7)
for i in range(6):box(nut,0,-.614+i*.184,1.191,.319,.18,.029,.005)
for z in [-.754,.452,.964]:box(wood,0,z,.628,.577,.061,.071)
cyl(iron,0,-.17,.51,.045,.578,18,(0,H,0))
for i in [-1,1]:
    box(iron,i*.231,-.17,.556,.074,.111,.151)
    cyl(ferrule,i*.272,-.17,.514,.045,.029,7,(0,H,0))
    for j in range(4):ring(twist,.214*i,.611+.012*j,.697,.051,.009,13,6,(H,0,0))
rope((-.32,1.271,.73),(.32,1.271,.73),.247,.011,.021,twist,18)
finish(19)

begin('wreck27','断街 · 旧书摊倾覆')
for k in range(8):
    x=(k-3.5)*.193
    box(burnt if k%3 else umber,x,-.19,.309+(3-k)*.035,.19,.033,.607-.022*k,.004,(.271,-.171,0),s=.98+.109*sin(k))
for s in [-1,1]:
    batten(oak,(-.83,s*.28,.134),(.775,s*.18,.333),.072)
    batten(burnt,(.792*s,-.41,.018),(.754*s,-.316,.455-s*.15),.058)
    batten(wood,(.694*s,-.24,.226),(s*.993,.491,.037),.073)
for i in range(13):
    x=-.776+.121*i
    box(umber if i%3 else burnt,x,.017,.199+.068*sin(i*1.811),.114,.046,.662,.004,(1.348+.248*sin(i*1.9),.026,.094))
for j in range(6):
    x=-.683+j*.268
    paperbook(x,.458+.05*cos(12*j),.031+.006*(j%2),.41*cos(j),[leaf,grey,burgundy][j%3])
for j in range(42):
    x=rng.uniform(-.858,.953);z=rng.uniform(-.642,.687)
    if j%3==1:box(iv,x,z,.009+j*.00031,.179,.121,.003,.0004,(.03,.11,rng.uniform(-2,2)))
    else:box([burnt,rose,redbrick][j%3],x,z,.059,.206,.107,.093,.016,(.14,.311,rng.random()*pi))
finish(17)
