# Yard machinery, depot and irrigated villages. Each component has a
# mechanical datum and can be attached without recentering at runtime.
blueblack=mat("铸铁 · 青黑",0x344145,.53,.68)
steelblue=mat("给水塔 · 旧漆",0x4f625f,.526,.42)
galv=mat("铁皮",0x898477,.625,.55)
flint=mat("磨蚀石灰岩",0x958878,.936)
bucket=mat("木桶板",0x97613c,.759,0,1)
roughwood=mat("井架",0x5d3e27,.846,0,1)
tarmac=mat("烟尘涂层",0x312c28,.819,.2)
scar=mat("红丹",0x834932,.761,.386)
marl=mat("黄土",0xa78b60,.957)
greyrock=mat("青石",0x6e7167,.91)
slate=mat("小青瓦",0x4a4841,.816)
whitewash=mat("石灰",0xc9c09c,.91)
steelcut=mat("铸铁磨痕",0x86725b,.526,.692)
def dial(x,z,y,size,ma=scar):
    ring(ma,x,z,y,size,.013,33,6,(H,0,0))
    cyl(blueblack,x,z,y,size*.228,.117,18,(H,0,0))
    cyl(ferrule,x,z+.064,y,size*.114,.022,8,(H,0,0))
    for i in range(5):
        t=tau*i/5+.18
        rod(ma,(x,z-.013,y),(x+size*cos(t),z,y+size*sin(t)),.013,8)
def spanner(ma,x,z,y,w,rot=0):
    u=w*.149;v=w*.156;d=w*.397
    rod(ma,(x-d*cos(rot),z-d*sin(rot),y),(x+d*cos(rot),z+d*sin(rot),y),.021)
    for side in [-1,1]:
        X=x+side*d*cos(rot);Z=z+side*d*sin(rot)
        tube(ma,[(X+side*.72*u*cos(.793+4.704*j/12+rot),Z+side*.72*v*sin(.793+4.704*j/12+rot),y+.002) for j in range(13)],.016,8)
def collar(x,z,y,R,ma=blueblack,detail=True):
    cyl(ma,x,z,y,R+.061,.039,23)
    ring(steelcut,x,z,y,R+.061,.008,28,5)
    if detail:
        for i in range(9):
            a=tau*i/9
            cyl(iron,x+(R+.038)*cos(a),z+(R+.038)*sin(a),y+.019,.017,.047,6)
def steam(x,z,y,h,R):
    cyl(blueblack,x,z,y+h*.5,R,h,28)
    for v in [.086,.132,.764,.813,.962]:collar(x,z,y+v*h,R,steelcut,v in [.086,.764])
def ironrail(x,z,a,w,y,L):
    for s in [-1,1]:
        h=y+.15*s
        box(blueblack,x,z,h,w,L,.031,.004)
    box(steelblue,x,z,y,w*.183,L,.311,.004)

# The lower four legs, side cross bracing, pump and ladder each move
# about their own centroid. The gallery has no fictitious solid lower hull.
begin('aquapile27','给水塔 · 基脚和下法兰')
box(greyrock,0,0,.189,.537,.533,.378,.023,seg=2)
box(oxide,0,0,.363,.451,.426,.093,.004)
box(blueblack,0,0,.641,.291,.274,.564,.009)
for t in [-1,1]:
    box(steelblue,.14*t,0,.641,.024,.339,.564,.004)
    for i in range(2):
        cyl(steelcut,.164*t,0,.477+i*.279,.017,.035,7,(0,H,0))
box(iron,0,0,.729,.343,.394,.343,.007)
for a in [-1,1]:
    for b in [-1,1]:
        for side in [-1,1]:cyl(steelcut,a*.102,side*.198,.729+b*.111,.021,.038,7,(H,0,0))
box(iron,0,0,.925,.361,.417,.037)
finish(15)
begin('aqualeg27','给水塔 · 下段接柱')
box(blueblack,0,0,1.668,.291,.274,1.472,.009)
box(iron,0,0,.963,.359,.413,.043,.003)
for t in [-1,1]:
    box(steelblue,.14*t,0,1.671,.024,.339,1.461,.004)
    for i in range(5):
        cyl(steelcut,.164*t,0,1.103+i*.272,.017,.04,7,(0,H,0))
    for j in [-1,1]:
        cyl(steelcut,.119*t,.172*j,.963,.023,.119,7)
finish(15)
begin('aquastrut27','给水塔 · 下段交叉支撑')
box(iron,0,0,.719,.106,1.923,.117,.004)
for side in [-1,1]:
    batten(steelblue,(.036*side,.956*side,.703),(.036*side,-.956*side,2.344),.075,.077)
    box(steelcut,side*.046,0,1.524,.057,.179,.157,.006)
    cyl(iron,side*.068,0,1.524,.051,.035,7,(0,H,0))
finish(15)
begin('scaffold27','给水塔 · 上部钢架与检修平台')
for side in [-1,1]:
    for face in [-1,1]:
        x=side*1.08;z=face*1.08
        box(blueblack,x,z,3.552,.291,.274,2.338,.009)
        box(steelblue,x-.14*side,z,3.552,.022,.339,2.338,.004)
        box(steelblue,x+.14*side,z,3.552,.029,.349,2.338,.004)
        for h in [2.517,4.413]:
            box(iron,x,z,h,.343,.394,.343,.007)
            for a in [-1,1]:
                for b in [-1,1]:
                    cyl(steelcut,x+a*.102,z+face*.198,h+b*.111,.021,.038,7,(H,0,0))
        for i in [1]:
            h=.714+1.854*i
            if i:batten(steelblue,(x,z+face*.107,h),(-x,z+face*.107,h+1.813),.081,.074)
            batten(steelblue,(x+side*.146,z,h),(x+side*.146,-z,h+1.813),.068,.088)
    for h in [2.546,4.41]:
        box(iron,side*1.081,0,h,.112,2.198,.119)
        if h>1:box(iron,0,side*1.081,h,2.196,.143,.113)
    ironrail(1.091*side,0,0,.226,4.625,3.311)
    box(blueblack,0,side*1.613,4.743,3.373,.112,.175)
    for j in range(5):
        x=(j-2)*.799
        cyl(iron,x,1.596*side,5.236,.025,.932,11)
        cyl(iron,1.596*side,x,5.236,.025,.932,11)
    for h in [5.238,5.681]:
        rod(steelcut,(-1.611,side*1.591,h),(1.611,side*1.591,h),.019)
        rod(steelcut,(side*1.591,-1.611,h),(side*1.591,1.611,h),.019)
for j in range(19):box(oak if j%4 else wood,0,(j-9)*.166,4.824,3.229,.163,.081,.004,s=.794+.178*rng.random())
steam(.223,-.307,2.386,2.422,.172)
finish(15)
begin('aqualadder27','给水塔 · 弯头检修梯')
for x in [.213,.699]:
    rod(iron,(x,1.748,.215),(x,1.748,5.383),.029)
    for h in [.731,2.493,4.723]:rod(iron,(x,1.748,h),(x,1.047,h),.019)
    tube(iron,[(x,1.591+.151*cos(j*pi/16),5.378+.151*sin(j*pi/16)) for j in range(17)]+[(x,1.441,4.834)],.026,8)
for i in range(17):rod(steelcut,(.213,1.746,.301+.299*i),(.699,1.746,.301+.299*i),.026)
finish(15)
begin('aquavalve27','给水塔 · 止水阀与下水管')
steam(.223,-.307,0,1.207,.172)
tube(steelblue,[(.221,-.307,1.034),(.226,.225,1.034),(.226,.357,1.021),(.226,.53,.977),(.226,.576,.867),(.226,.576,0)],.124,16,True)
rod(iron,(.219,.15,.857),(.219,.896,.857),.062,16)
dial(.219,.956,.858,.271)
finish(15)
begin('aquapipe27','给水塔 · 活接筒')
steam(.223,-.307,1.207,1.171,.172)
collar(.223,-.307,1.214,.172)
finish(15)

begin('cistern27','江桥 · 环箍水箱及锥顶')
spin(steelblue,0,0,0,[(1.256,.0),(1.31,.066),(1.321,.223),(1.333,.496),(1.346,2.534),(1.377,2.614),(1.374,2.733)],52)
for j in range(48):
    t=tau*j/48
    box([wood,oak,nut,roughwood][j%4],1.328*cos(t),1.328*sin(t),1.387,.078,.171,2.573,.009,(0,0,t),s=.831+.158*rng.random())
for j in range(6):
    y=.137+.479*j
    cyl(blueblack,0,0,y,1.381,.079,56,None,False)
    ring(steelcut,0,0,y+.029,1.383,.008,44,5)
    for i in range(8):
        a=i*pi*.25
        box(iron,1.388*cos(a),1.388*sin(a),y,.057,.142,.108,.004,(0,0,a))
        rod(steelcut,(1.376*cos(a),1.376*sin(a),y),(1.438*cos(a),1.438*sin(a),y),.024,7)
spin(galv,0,0,2.669,[(1.538,.0),(1.541,.064),(.129,.687),(.1,.717)],48)
for j in range(24):
    t=tau*j/24
    rod(steelblue,(1.541*cos(t),1.541*sin(t),2.729),(.1*cos(t),.1*sin(t),3.378),.014)
cyl(blueblack,0,0,3.442,.179,.217,24)
spin(steelcut,0,0,3.533,[(.333,0),(.328,.036),(.038,.172)],24)
box(iron,0,1.373,1.518,1.158,.087,.477,.009)
for a in [-1,1]:boltline(bare,-.478,.478,1.426,1.518+.181*a,6,.018)
finish(17)

# Windlass on a masonry rim. Each voussoir is a separate wedge.
def voussoir(ma,x,z,y,R,r,thickness,a,b,shade=1):
    shape=[];f=[]
    for Y in [-thickness/2,thickness/2]:
        for t in [a,b]:
            for rad in [r,R]:shape.append((rad*cos(t),rad*sin(t),Y))
    f=[(0,2,3,1),(4,5,7,6),(0,1,5,4),(1,3,7,5),(2,6,7,3),(0,4,6,2)]
    mesh(shape,f,ma,(x,z,y),None,shade)
begin('windlass27','江南 · 里巷水井')
for j in range(7):
    count=17 if j<6 else 12
    R=.846+.119*(1-min(1.,j*.5))+.044*(j==6)
    for i in range(count):
        a=(i+.491*(j%2))*tau/count
        voussoir([flint,greyrock,ash,flint][(j*7+i)%4],0,0,j*.132+.054,R+.017*rng.random(),.57,.13,a+.006,a+tau/count-.006,.738+.268*rng.random())
spin(roughwood,0,0,0,[(.695,.028),(.711,.836),(.618,.835),(.587,.092)],32)
cyl(pane,0,0,.247,.584,.009,45)
ring(steelblue,0,0,.255,.355,.005,44,5)
for side in [-1,1]:
    x=.964*side
    box(roughwood,x,0,1.089,.137,.184,2.178,.01,(0,.026*side,0),seg=2)
    box(flint,x,0,.243,.294,.323,.486,.027,seg=2)
    box(roughwood,x,0,.083,.236,1.389,.166,.007)
    for j in [-1,1]:
        batten(oak,(x,j*.576,.041),(x,j*.074,.814),.084,.083,.005)
        cyl(ferrule,x+.069*side,.098*j,.788,.017,.071,7,(0,H,0))
    cyl(iron,x,.0,1.87,.115,.191,17,(0,H,0))
    for y in [1.648,2.066]:box(oxide,x+.016*side,0,y,.153,.22,.057,.005)
cyl(wood,0,0,1.873,.123,1.702,31,(0,H,0))
cyl(steelcut,0,0,1.873,.063,2.324,19,(0,H,0))
for s in [-1,1]:
    cyl(oak,.761*s,0,1.873,.21,.089,24,(0,H,0))
    ring(oxide,.761*s,0,1.873,.206,.011,27,6,(0,H,0))
tube(twist,[(-.533+.787*j/734,.139*cos(tau*j/27),1.873+.139*sin(tau*j/27)) for j in range(735)],.016,6)
box(wood,1.166,.162,1.879,.077,.478,.091,.008,(.551,0,0))
cyl(iron,1.18,.348,1.986,.021,.648,13,(0,H,0))
cyl(roughwood,1.347,.348,1.986,.039,.319,15,(0,H,0))
for s in [-1,1]:cyl(bent,1.358+.134*s,.348,1.986,.042,.019,17,(0,H,0))
rod(twist,(.248,.133,1.873),(.223,.113,1.089),.015)
banded(.221,.101,.413,.228,.407,bucket,False)
tube(oxide,[(.221+.183*cos(j*pi/28),.101,.788+.298*sin(j*pi/28)) for j in range(29)],.012,8)
for i in range(4):ring(twist,.223,.113,1.079+.014*i,.022,.008,13,5)
banded(-.671,.94,-.019,.242,.464,wood,False)
sling(.679,.926,.017,.276,.205)
finish(18)

begin('hydrant27','道班 · 铸铁水鹤')
box(greyrock,0,0,.133,.838,.833,.266,.018,seg=2)
spin(iron,0,0,.239,[(.391,0),(.391,.093),(.314,.112),(.269,.168),(.247,.309),(.22,.951),(.29,1.051)],32)
for i in range(13):
    t=tau*i/13
    cyl(steelcut,.353*cos(t),.353*sin(t),.339,.028,.043,7)
steam(0,0,1.221,3.139,.183)
rod(blueblack,(0,0,1.067),(0,.366,1.067),.116,17)
dial(0,.377,1.073,.239)
for i in range(9):
    y=1.648+i*.289
    rod(steelcut,(-.283,-.262,y),(.279,-.262,y),.019)
for x in [-.242,.242]:
    rod(blueblack,(x,-.259,1.514),(x,-.259,4.104),.027)
    for y in [1.571,3.848]:rod(iron,(x,-.261,y),(0,0,y),.029)
tube(steelblue,[(0,0,4.163),(0,0,4.282),(.063,0,4.437),(.173,0,4.526),(.316,0,4.579),(.463,0,4.59),(2.44,0,4.59),(2.596,0,4.554),(2.69,0,4.469),(2.752,0,4.394),(2.772,0,4.186)],.159,22,True)
for x in [.521,1.788,2.334]:
    cyl(oxide,x,0,4.591,.194,.082,22,(0,H,0))
    ring(steelcut,x,0,4.591,.194,.009,23,5,(0,H,0))
for s in [-1,1]:
    rod(blueblack,(.053,s*.142,3.557),(1.786,s*.104,4.562),.037)
    rod(iron,(0,s*.141,4.18),(.897,s*.11,4.576),.029)
    rod(black,(1.87,s*.127,4.554),(1.91,s*.127,4.161),.021,8)
    rod(black,(1.91,s*.127,4.161),(2.736,s*.127,4.101),.021,8)
spin(tyre,2.772,0,4.261,[(.167,-.73),(.151,-.689),(.149,-.115),(.182,-.063),(.183,0)],24,cap=False)
for i in range(4):ring(oxide,2.77,0,3.61+.191*i,.15,.012,23)
collar(2.772,0,4.211,.156,iron)
rope((.067,.234,3.81),(2.592,.129,4.588),.364,.028,.013,wire)
finish(17)

begin('piston27','机修 · 卧式往复水泵')
for s in [-1,1]:
    box(oak,0,s*.492,.091,2.471,.187,.182,.008)
    box(blueblack,0,s*.421,.246,2.244,.151,.149,.004)
    for x in [-.962,-.655,.179,.467,.916]:
        cyl(steelcut,x,s*.432,.331,.038,.036,7)
    for x in [-.946,-.298]:
        batten(steelblue,(x,s*.421,.318),(-.665,.346*s,.727),.089,.117)
    box(blueblack,-.664,.342*s,.742,.276,.129,.109)
    cyl(steelcut,-.664,s*.349,.797,.101,.12,17,(H,0,0))
    ring(blueblack,-.665,s*.474,.794,.538,.052,56,8,(H,0,0))
    ring(ferrule,-.665,s*.474,.794,.565,.015,56,6,(H,0,0))
    for i in range(7):
        t=tau*i/7
        rod(steelblue,(-.665,.471*s,.795),(-.665+.515*cos(t),.471*s,.795+.515*sin(t)),.023)
    for j in range(4):cyl(blueblack,.039+j*.203,.381*s,.44,.074,.311,12)
rod(steelcut,(-.665,-.621,.798),(-.665,.621,.798),.045,17)
cyl(galv,-.665,0,.795,.233,.25,24,(H,0,0))
cyl(steelblue,.393,.031,.853,.304,.932,32,(0,H,0))
for j in range(11):
    ring(steelcut,.002+.081*j,.031,.853,.305,.019,26,6,(0,H,0))
rod(steelcut,(-.475,.021,.799),(.251,.021,.799),.069,16)
batten(blueblack,(-.79,.159,.621),(.185,.159,.816),.082,.063)
for x in [.21,.678]:
    box(steelblue,x,0,.491,.158,.362,.383,.009)
    cyl(steelblue,x,.056,1.296,.137,.441,19)
    collar(x,.056,1.221,.122)
tube(iron,[(.207,.057,1.441),(.214,.057,1.537),(.269,.057,1.579),(.353,.057,1.603),(.616,.057,1.603),(.679,.057,1.563),(.689,.057,1.451)],.093,13)
dial(.452,.471,.808,.154)
cyl(iron,1.024,.06,.86,.176,.511,23,(0,H,0))
for s in [-1,1]:
    cyl(oxide,1.067+.165*s,.06,.859,.244,.055,23,(0,H,0))
    for j in range(12):
        t=j*tau/12
        cyl(steelcut,1.09+.164*s,.06+.21*cos(t),.859+.213*sin(t),.017,.055,7,(0,H,0))
finish(17)

# Remote floodlamp. The pivot of the shell is the centre of the bearing
# journals. Positive game Z is the optical axis of the lamp.
drab=mat("探照灯 · 防锈漆",0x454941,.57,.407)
tubePaint=mat("探照灯 · 黑漆",0x313636,.408,.518)
stamped=mat("探照灯 · 箱体",0x5a615a,.536,.481)
reflector=mat("反光镜",0xb8ad90,.237,.881)
frosted=mat("外透镜",0x928a76,.281,.333)
begin('towerlight27','夜岗 · 探照灯塔及吊梯')
for a in [-1,1]:
    for b in [-1,1]:
        x=a*1.267;z=b*1.267
        box(ash,x,z,.181,.541,.58,.362,.044)
        batten(umber,(x,z,.125),(x*.639,z*.639,9.334),.197,.199)
        for j in range(4):
            y=.469+j*2.128
            x=(1.257-.107*j)*a;z=(1.257-.107*j)*b
            box(oxide,x,z,y,.231,.236,.146)
            batten(oak,(x,z,y),(x-.102*a,-z+.106*b,y+2.112),.081,.097)
            batten(oak,(x,z,y),(-x+.109*a,z-.101*b,y+2.112),.071,.073)
            cyl(ferrule,x,z+b*.139,y,.032,.039,8,(H,0,0))
    for j in range(5):
        y=.469+j*2.128;w=1.257-.107*j
        box(walnut,a*w,0,y,.115,w*2,.153)
        box(oak,0,a*w,y,w*2,.122,.113)
    box(wood,0,a*.798,9.153,3.072,.195,.239)
    box(oak,a*1.474,0,9.299,.146,2.886,.164)
    for j in range(4):
        x=(j-1.5)*.943
        box(oak,x,a*1.417,9.831,.074,.082,1.127)
        box(wood,a*1.419,x,9.828,.073,.074,1.119)
    for h in [9.736,10.341]:
        rod(oxide,(-1.419,a*1.423,h),(1.419,a*1.423,h),.038)
        rod(oxide,(a*1.423,-1.419,h),(a*1.423,1.419,h),.038)
    batten(walnut,(a*.276,1.702,.075),(a*.276,1.567,10.273),.065)
for j in range(29):rod(oak,(-.276,1.711-.0046*j,.221+j*.323),(.276,1.711-.0046*j,.221+j*.323),.026)
for i in range(15):box(oak if i%2 else wood,0,(i-7)*.2,9.347,3.062,.194,.069)
cyl(iron,0,0,9.488,.53,.216,32)
spin(drab,0,0,9.488,[(.429,0),(.431,.171),(.334,.198),(.236,.453),(.29,.607),(.344,.649)],34)
for j in range(15):
    t=j*tau/15
    cyl(ferrule,.465*cos(t),.465*sin(t),9.62,.034,.074,7)
box(stamped,-.841,-.955,9.716,.573,.467,.653,.027,seg=2)
for i in range(6):box(iron,-.841,-.697,9.573+i*.061,.383,.061,.024)
tube(wire,[(-.552,-.95,9.671),(-.439,-.918,9.406),(-.004,-.469,9.441),(.024,-.292,9.966)],.028)
finish(11)
begin('cradle27','夜岗 · 水平转台和仰角轴')
cyl(iron,0,0,-.844,.5,.169,32)
for s in [-1,1]:
    x=s*.686
    box(drab,x,0,-.349,.114,.287,.881,.018)
    box(tubePaint,x*.53,0,-.819,.76,.372,.146,.011)
    batten(stamped,(x,0,-.521),(.386*s,0,-.757),.128)
    cyl(iron,x,0,0,.192,.244,25,(0,H,0))
    cyl(ferrule,.807*s,0,0,.113,.038,19,(0,H,0))
    cyl(steel,.827*s,0,0,.065,.029,7,(0,H,0))
    for i in range(9):
        t=tau*i/9
        cyl(steel,.809*s,.159*cos(t),.156*sin(t),.018,.032,7,(0,H,0))
ring(steel,-.871,0,0,.235,.019,23,6,(0,H,0))
for i in range(6):
    a=tau*i/6
    rod(steel,(-.873,0,0),(-.873,.234*cos(a),.234*sin(a)),.013)
finish(15)
begin('projector27','夜岗 · 灯体和反光镜')
spin(drab,0,0,0,[(.211,-.731),(.352,-.671),(.478,-.553),(.575,-.398),(.608,-.247),(.608,.418),(.659,.477),(.656,.541),(.574,.535),(.564,.274)],48,(-H,0,0))
for z in [-.374,-.21,.283,.493]:
    ring(tubePaint,0,z,0,.613,.024,42,6,(H,0,0))
for i in range(18):
    t=tau*i/18;x=cos(t);y=sin(t)
    cyl(ferrule,.612*x,.54,.612*y,.023,.029,7,(H,0,0))
    rod(tubePaint,(.619*x,.282,.619*y),(.619*x,-.266,.619*y),.014)
cyl(frosted,0,.484,0,.575,.02,48,(H,0,0))
for j in range(6):ring(reflector,0,.508,0,.089+j*.096,.011,36,5,(H,0,0))
box(tubePaint,0,-.701,0,.406,.219,.362,.027,seg=2)
for a in [-1,1]:
    tube(iron,[(.284*a,-.26,.489),(.293*a,-.26,.691),(.293*a,.137,.691),(.284*a,.137,.481)],.019,7)
finish(15)
