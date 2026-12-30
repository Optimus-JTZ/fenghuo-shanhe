# Way station, 1931. The fittings and fictional company markings are designed
# to read at arm's length. No self-lit surfaces in the mesh.
nickel=mat('白铜 · 信号件',0xbaaa8c,.37,.81)
steelblue=mat('青黑铁',0x3a4243,.52,.648)
ebony=mat('拨杆旋钮',0x211e1b,.358,.18)
bronzebell=mat('铃 · 旧铜',0xb78541,.416,.821)
oxidegreen=mat('机箱 · 墨绿',0x374541,.651,.412)
bleached=mat('票纸',0xdccba2,.957)
mirror=mat('日期窗',0xe9dcb6,.247)
darkink=mat('墨绿漆',0x1c3430,.561,.086)
frost=mat('檐雪',0xcbd2d1,.925)
turn=mat('白桦',0x976038,.764,0,1)
lapel=mat('棉袄',0x677583,.933,0,2)
colddark=mat('油污',0x2c3233,.763,.136)
lanternred=mat('站灯 · 红玻璃',0x9f3924,.177,.06)
lanterngreen=mat('站灯 · 绿玻璃',0x305949,.181,.04)
amberglass=mat('站灯 · 琥珀',0xe6ac5f,.172,.06)
pine=mat('桦木粗板',0xae8458,.903,0,1)
coalbin=mat('烟灰桶',0x38393a,.847,.5)
def screws(x,z,y,w,h,r=.008):
    for a in [-1,1]:
        for b in [-1,1]:cyl(brass,x+a*w/2,z,y+b*h/2,r,.009,9,(H,0,0))
def dial(x,z,y,r=.092,steps=23,angle=.418):
    cyl(ebony,x,z,y,r,.028,32,(H,0,0))
    cyl(mirror,x,z+.021,y,r*.895,.013,32,(H,0,0))
    ring(bronzebell,x,z+.027,y,r*.897,.007,38,7,(H,0,0))
    for i in range(steps):
        t=(i/(steps-1)-.5)*4.67
        rod(red if i>steps*.834 else ink,(x+r*.76*sin(t),z+.029,y+r*.76*cos(t)),(x+r*(.63 if i%5 else .49)*sin(t),z+.029,y+r*(.63 if i%5 else .49)*cos(t)),.0016,5)
    rod(ink,(x-.014*sin(angle),z+.031,y-.014*cos(angle)),(x+r*.699*sin(angle),z+.031,y+r*.699*cos(angle)),.0031,6)
    cyl(brass,x,z+.031,y,.008,.011,12,(H,0,0))
def lamp(x,z,y,colour=amberglass,k=1,metal=oxidegreen):
    spin(metal,x,z,y,[(r*k,h*k) for r,h in [(.11,.001),(.12,.016),(.117,.051),(.109,.059),(.095,.073),(.093,.116),(.105,.132),(.098,.157)]],24)
    cyl(bronzebell,x,z,y+.143*k,k*.072,k*.067,21)
    spin(colour,x,z,y,[(r*k,h*k) for r,h in [(.051,.145),(.079,.169),(.095,.194),(.094,.224),(.066,.304),(.057,.327)]],24)
    spin(metal,x,z,y,[(r*k,h*k) for r,h in [(.113,.312),(.115,.334),(.086,.347),(.076,.359),(.063,.435),(.081,.441),(.075,.459),(.024,.475)]],24)
    for i in range(14):
        a=tau*i/14
        box(shadow,x+.066*k*sin(a),z+.066*k*cos(a),y+.411*k,.011*k,.012*k,.031*k,.001,(0,0,-a))
    for s in [-1,1]:
        tube(metal,[(x+s*dx*k,z,y+dy*k) for dx,dy in [(.087,.06),(.133,.103),(.139,.174),(.139,.332),(.118,.379),(.044,.396)]],.016*k,10)
        cyl(steel,x+.131*k*s,z+.014*k,y+.344*k,.024*k,.039*k,12,(H,0,0))
        tube(iron,[(x+s*.091*k*cos(t*pi/10),z+.081*k*sin(t*pi/10),y+k*(.316-.166*t/10)) for t in range(11)],.005*k,6)
    tube(wirecast,[(x+.14*k*cos(j*pi/19),z+.018,y+k*(.344+.246*sin(j*pi/19))) for j in range(20)],.006*k,7)
    cyl(brass,x+.043*k,z+.098*k,y+.057*k,.023*k,.035*k,12,(H+.119,0,0))
    for Y,R in [(.022,.119),(.062,.108),(.14,.106),(.324,.114),(.447,.081)]:
        ring(steelblue,x,z,y+Y*k,R*k,.006*k,24,6)
wirecast=mat('铁把手',0x635c52,.617,.638)
begin('oilbox29','夜巡 · 铁路信号灯')
lamp(0,0,0,lanternred,1.08)
finish(17)

# Telegraph: knife switch, armature and contact spring, coils, porcelain,
# terminal block, hanging cord and alarm bells on a wood/plated base.
begin('wireoffice29','桥北 · 值房收发台')
desk_base(2.008,.836,.814)
B=.814
box(oak,-.514,-.147,B+.321,.723,.433,.632,.012)
for h in [B+.023,B+.667]:
    box(walnut,-.514,-.147,h,.779,.486,.058,.01,seg=2)
box(oxidegreen,-.512,.087,B+.342,.699,.054,.583,.014,seg=2)
screws(-.512,.119,B+.342,.632,.511)
for i in [-1,1]:
    X=-.514+.161*i
    dial(X,.139,B+.476,.115,25,i*.491)
    cyl(ebony,X,.139,B+.219,.064,.059,14,(H,0,0))
    ring(brass,X,.177,B+.219,.042,.009,20,6,(H,0,0))
    cyl(turn,X,.209,B+.219,.034,.081,15,(H,0,0))
    box(bleached,X,.119,B+.109,.149,.008,.051)
    box(ink,X,.126,B+.109,.071,.004,.006)
    cyl(iron,X,-.143,B+.696,.018,.197,14)
    spin(bronzebell,X,-.139,B+.762,[(.117,-.039),(.119,-.026),(.106,.015),(.064,.073),(.014,.083)],29)
    cyl(steel,X,-.139,B+.861,.018,.029,7)
    for k in range(5):
        x=X+.034*(k-2)
        cyl(nickel,x,-.299,B+.723,.013,.056,10)
box(wirecast,-.514,-.132,B+.756,.028,.034,.121)
ellipse(ebony,-.528,-.132,B+.824,.021,.024,.023,n=11,steps=7)
cyl(iron,-.117,-.141,B+.38,.024,.145,16,(0,H,0))
rod(nickel,(-.06,-.143,B+.379),(-.06,-.042,B+.207),.017)
cyl(ebony,-.004,-.042,B+.207,.025,.123,17,(0,H,0))
for j in range(2):
    dx=.143+j*.226
    box(oak,dx,-.061,B+.039,.191,.342,.072,.006)
    for i in [-1,1]:
        z=-.073+.076*i
        cyl(iron,dx,z,B+.151,.049,.173,17)
        for k in range(10):ring(oxide if k%3 else brass,dx,z,B+.084+.012*k,.048,.008,17,4)
        cyl(brass,dx,z,B+.212,.056,.013,15)
    for side in [-1,1]:box(steelblue,dx+.063*side,-.063,B+.164,.02,.027,.18)
    box(brass,dx,-.073,B+.253,.169,.237,.016)
    cyl(black,dx,-.016,B+.278,.023,.046,10)
    tube(wire,[(dx-.061,-.076,B+.114),(dx-.147,-.074,B+.072),(dx-.132,-.219,B+.019),(-.183,-.318,B+.036),(-.2,-.185,B+.414)],.008)
box(ebony,.225,.253,B+.017,.393,.194,.032,.005)
for X in [.094,.296]:
    box(brass,X,.254,B+.087,.015,.066,.112)
    cyl(steel,X,.254,B+.123,.019,.099,10,(H,0,0))
box(nickel,.196,.253,B+.122,.32,.029,.017,.003,(0,.113,0))
cyl(ebony,.355,.253,B+.112,.036,.033,19)
for j in range(4):cyl(brass,.055+.046*j,.319,B+.043,.013,.034,10)
pile(.707,.117,B,.06)
cup(.819,-.2,B,1.08)
lamp(-.746,.249,B,lanterngreen,.775)
for j in range(2):paperbook(-.317,.273,B+.036*j,.126*j,celadon)
strapped_box(-.42,.024,0,.826,.601,.281,oak)
finish(17)

# Handed ticket rack and baggage window. Patterned wool, enamel and
# oiled brass are assigned per surface to retain highlights in the dark.
begin('tickets29','洮昂线 · 售票格与打票钳')
desk_base(1.924,.83,.903)
y0=.923
for i in [-1,1]:
    box(walnut,i*.921,-.169,1.521,.093,.342,1.29,.012)
    cyl(brass,i*.924,.009,1.592,.019,.017,12,(H,0,0))
for j in range(7):
    h=y0+j*.183
    box(oak,0,-.223,h,1.777,.261,.038,.003)
    if j==6:
        box(walnut,0,-.204,h+.049,2.008,.382,.082,.012)
        box(turn,0,-.194,h+.094,2.067,.426,.032,.005)
box(oak,0,-.348,1.496,1.784,.047,1.218)
for i in range(12):
    x=(i-5.5)*.155
    box(turn,x,-.224,1.479,.027,.26,1.11,.0023)
    if i==11:continue
    for j in range(6):
        h=y0+j*.183+.042
        if rng.random()<.111:continue
        X=x+.077
        k=rng.randrange(1,6)
        box([paper,bleached,paper,ivory,linen][(i*5+j)%5],X,-.218,h+.011*k,.113,.208,.019*k,.002)
        for a in range(k):
            box(oak,X,-.113,h+.018*a-.0083*k+.008*k,.107,.006,.002,.00035)
        box(walnut,X,-.088,h,.129,.018,.06)
        box(brass,X,-.076,h,.074,.007,.039,.001)
        box(paper,X,-.071,h,.062,.003,.026,.001)
        box(ink,X,-.068,h,.026,.003,.005,0)
# stamp block, price book, punch mechanism, rolled token forms
box(darkink,-.578,.179,.93,.354,.261,.051,.006)
box(oxide,-.577,.172,.967,.311,.213,.044)
for s in [-1,1]:
    box(iron,-.591,.16+s*.039,1.034,.145,.021,.12,.004)
    cyl(iron,-.571,.16+s*.052,1.069,.022,.029,11,(H,0,0))
batten(brass,(-.593,.159,1.079),(-.344,.159,1.197),.046)
cyl(ebony,-.308,.158,1.213,.043,.156,16,(H,0,0))
for j in range(3):
    cyl(bleached,-.162+j*.086,.097,.963,.054,.081,27,(0,H,0))
    cyl(iron,-.126+j*.086,.097,.963,.021,.022,12,(0,H,0))
paperbook(.254,.209,.91,.04,burgundy)
for i in range(3):
    box(bleached,.414+.027*i,.212,.929+i*.006,.154,.07,.006,.0002,(0,.014,.143*i))
    for j in range(6):box(ink,.351+.026*i+.019*j,.207,.933+.006*i,.002,.051,.001,0)
for i in range(4):
    x=.637+.062*i
    cyl(walnut,x,.092,.972,.023,.113,17)
    cyl(brass,x,.092,.928,.026,.016,11)
    ellipse(iron,x,.092,1.027,.026,.024,.022,n=10,steps=5)
cup(.751,.283,.909)
strapped_box(.313,-.012,0,.83,.53,.482,wood)
finish(14)

begin('coalstove29','站房 · 铁炉与水坐壶')
# Six feet, ash pan, fire door and pipe elbow
cyl(coalbin,0,0,.067,.397,.045,39)
for j in range(5):
    a=j*tau/5
    batten(steelblue,(.299*cos(a),.299*sin(a),.023),(.196*cos(a),.196*sin(a),.286),.072,.043)
spin(steelblue,0,0,.207,[(.338,-.064),(.347,-.04),(.332,.019),(.315,.141),(.306,.49),(.33,.61),(.324,.661),(.373,.677),(.374,.723),(.26,.726)],40)
for y,r in [(.192,.345),(.412,.315),(.779,.333),(.892,.379)]:
    ring(oxide,0,0,y,r,.018,38,8)
for j in range(34):
    a=j*tau/34
    tube(iron,[(.337*cos(a),.337*sin(a),.235),(.317*cos(a),.317*sin(a),.316),(.313*cos(a),.313*sin(a),.558),(.331*cos(a),.331*sin(a),.76)],.009,6)
box(iron,0,.31,.314,.338,.131,.152,.013)
box(coal,0,.391,.314,.294,.087,.106,.009)
for i in range(5):box(oxide,(i-2)*.056,.441,.308,.018,.018,.096)
box(steelblue,0,.32,.598,.39,.091,.296,.031,seg=2)
box(iron,0,.378,.6,.342,.046,.246,.013)
box(coal,0,.409,.609,.284,.014,.128,.006)
for i in range(5):
    box(amberglass if i%2 else red,(i-2)*.046,.42,.587,.027,.008,.082+.007*i,.002)
    box(steelblue,(i-2)*.047,.432,.61,.009,.016,.167,.002)
for h in [.521,.688]:cyl(brass,-.161,.416,h,.021,.089,11)
rod(iron,(.139,.399,.658),(.24,.459,.558),.016)
ellipse(walnut,.229,.451,.564,.041,.042,.043,n=12,steps=6)
# Kettle with bail; the flue is joined to a taller segment in the room.
spin(iron,-.033,.11,.94,[(.167,0),(.191,.022),(.204,.174),(.178,.216),(.123,.231)],27)
ring(wirecast,-.033,.11,1.159,.144,.012,26,6)
cyl(walnut,-.033,.11,1.191,.045,.047,13)
tube(iron,[(-.038+.177*cos(i*pi/24),.11,1.096+.252*sin(i*pi/24)) for i in range(25)],.013,8)
tube(steelblue,[(-.217,.116,1.034),(-.28,.134,1.071),(-.34,.147,1.183),(-.357,.147,1.188)],.034,13)
cyl(coalbin,.081,-.231,1.627,.096,1.428,25)
for j in range(4):ring(iron,.081,-.231,.958+.431*j,.104,.009,24,6)
banded(.612,-.067,0,.193,.333,steelblue,False)
for j in range(23):
    a=2.39*j;r=.138*rng.random()
    ellipse(coal if j%3 else shadow,.61+r*cos(a),-.065+r*sin(a),.317+.055*rng.random(),.046,.052,.037,(.19,a,.913),7,3)
for i in range(2):
    tube(iron,[(.358+i*.093,-.176,.02),(.41+i*.092,-.221,.259),(.537+i*.074,-.296,.625)],.012)
    ring(iron,.537+i*.074,-.296,.663,.04,.009,17,5,(H,0,0))
finish(14)

begin('bench29','候车 · 棉衣和藤箱')
for s in [-1,1]:
    for t in [-1,1]:
        batten(oak,(s*.831,t*.24,.031),(s*.831,t*.183,.487),.097,.08)
        box(darkink,s*.831,t*.242,.039,.113,.089,.057)
    batten(oak,(s*.831,-.179,.286),(s*.831,-.31,1.08),.081,.094)
    box(pine,.831*s,.017,.503,.138,.561,.09)
    box(walnut,.842*s,.011,.735,.14,.576,.066,.009)
    box(pine,s*.831,.21,.61,.076,.073,.208)
box(walnut,0,-.13,.294,1.748,.074,.081)
for i in range(5):box(turn,0,(i-2)*.12,.481,1.998,.115,.068,.005,s=.889+.144*rng.random())
for i in range(4):
    box(oak if i%2 else wood,0,-.241-i*.021,.604+i*.127,2,.067,.118,.006,(-.143,0,0))
    for s in [-1,1]:cyl(iron,.866*s,-.201-i*.021,.604+i*.127,.017,.018,9,(H-.128,0,0))
for i in range(2):cloth(lapel if i else grey,-.413,.033,.521+i*.142,.572,.467,.141,i,.021)
for s in [-1,1]:
    tube(black,[(-.41+s*.154,.237,.791),(-.41+s*.152,.233,.69),(-.41+s*.144,.195,.537)],.012)
    box(brass,-.412+s*.154,.242,.722,.046,.017,.043)
for i in range(2):
    x=.21+.159*i
    spin(gum,x,.109,.514,[(.056,0),(.062,.031),(.07,.046),(.064,.083),(.052,.105)],18,(0,0,.06*i),1.86)
    spin(gum,x,-.01,.581,[(.061,-.01),(.069,.09),(.082,.266),(.069,.292),(.054,.302),(.054,.232)],24)
    cyl(black,x,-.01,.855,.057,.017,15)
strapped_box(.267,-.014,.021,.866,.406,.312,oak)
finish(16)

# Wall set next to the receiving desk. The speaking tube and receiver are
# separate shapes; the return cord has the sag of a braided lead.
begin('horn29','桥北值房 · 壁挂电话')
box(oak,0,-.069,.427,.476,.077,.852,.012,seg=3)
box(walnut,0,-.021,.413,.431,.044,.786,.011)
box(turn,0,.071,.348,.389,.179,.478,.019,seg=2)
box(walnut,0,.159,.355,.374,.043,.421,.009)
box(oxidegreen,0,.183,.377,.348,.012,.356,.01)
screws(0,.196,.378,.299,.318)
for i in [-1,1]:
    X=i*.106
    spin(bronzebell,X,.052,.668,[(.082,-.024),(.087,.002),(.08,.032),(.064,.048),(.028,.073),(.009,.074)],24,(H,0,0))
    cyl(nickel,X,.138,.668,.016,.02,10,(H,0,0))
    box(bleached,i*.084,.201,.257,.122,.009,.053)
    for v in range(3):box(ink,i*.084,.208,.248+v*.011,.081-.009*v,.004,.004,.0007)
cyl(iron,0,.207,.437,.081,.027,20,(H,0,0))
spin(ebony,0,.231,.437,[(.066,.0),(.036,.044),(.042,.087),(.102,.151),(.106,.168),(.08,.17),(.047,.121),(.018,.096)],32,(-H-.14,0,0))
cyl(shadow,0,.321,.432,.032,.009,25,(-H,0,0))
for i in [-1,1]:rod(brass,(-.14,.083+.024*i,.544),(-.298,.093+.024*i,.524),.011,9)
cyl(ebony,-.271,.086,.422,.038,.186,21)
for y in [.361,.469,.508]:ring(iron,-.271,.086,y,.04,.006,18,4)
spin(ebony,-.271,.086,.327,[(.069,-.014),(.076,.007),(.069,.034),(.037,.072)],25)
cyl(bronzebell,-.271,.086,.302,.071,.026,22)
tube(wire,[(-.271,.08,.516),(-.32,.061,.585),(-.364,.077,.566),(-.366,.116,.307),(-.336,.123,.091),(-.287,.156,-.021),(-.112,.144,-.103),(.021,.108,-.011),(.035,.096,.129)],.009)
rod(brass,(.169,.093,.287),(.256,.086,.292),.019)
rod(brass,(.248,.086,.294),(.248,.172,.155),.014)
cyl(ebony,.305,.174,.158,.021,.121,14,(0,H,0))
for j in range(4):cyl(brass,(j-1.5)*.063,.022,.796,.013,.043,10)
finish(17)

begin('snowload29','工段 · 苫布和冻硬的绑绳')
for i in range(3):box(oak,(i-1)*.539,0,.053,.102,.962,.106)
for j in range(6):box(turn,0,(j-2.5)*.167,.134,1.44,.163,.061)
for s in [-1,1]:
    strapped_box(s*.328,-.026,.179,.634,.82,.475,oak)
cloth(linen,0,.027,.637,1.214,.838,.369,3,.03)
top_offset=len(pos)
cloth(grey,.024,-.019,1,1.139,.795,.246,2,.034)
for i in [-1,1]:
    for k in range(6):
        x=.447*i+.012*sin(k)
        z=-.411+.164*k
        box(oak,.657*i,z,1.038,.047,.157,.299,.003,(.008,.062,.019*k))
    tube(twist,[(.458*i,-.461,.163),(.458*i,-.467,.653),(.439*i,-.419,.948),(.383*i,-.35,1.239),(.356*i,-.128,1.253),(.356*i,.256,1.256),(.381*i,.363,1.227),(.436*i,.446,.942),(.457*i,.45,.816),(.459*i,.462,.184)],.022)
    for z in [-.383,.383]:
        tube(cord,[(-.709,z,.164),(-.705,z,.398),(-.681,z,.786),(-.647,z,1.072),(-.48,z,1.18),(.371,z,1.204),(.635,z,1.105),(.679,z,.773),(.703,z,.182)],.013)
# Follow the actual woven surface so snow touches both the ridges and the
# compressed grooves. Exposed corners and rope tracks melt first.
flakes=[];widths=[];polys=[]
for j in range(18):
    for i in range(26):
        x,v,y=pos[top_offset+i+j*26];z=-v
        edge=min(i,j,25-i,17-j)
        extent=min(1.,edge*.364)
        wind=.019+.012*sin(i*.4-.17*j)+.0087*cos(j*.671-i*.262)+.01*sin(j*.41+i*.61)
        d=(wind+.004*rng.random())*extent-.003
        if abs(abs(x)-.368)<.034:d*=.13
        if edge<=1:d=-.004
        flakes.append((x,z,y+d));widths.append(d)
for j in range(17):
    for i in range(25):
        q=j*26+i
        ring0=(q,q+1,q+27,q+26)
        if max(widths[k] for k in ring0)>.0003:polys.append(ring0)
mesh(flakes,polys,frost,(0,0,0),None,.85,True)
finish(12)

# A tin number tag and the bowl left on the mess table. Its reverse
# contains a blue enamel rim, a worn foot and a double-stamped number.
begin('canteen29','饭堂 · 没吃完的早饭')
desk_base(1.391,.841,.752,False)
B=.752
box(pine,0,.004,B-.047,1.419,.877,.078,.006)
for i in range(6):
    box(wood if i%3 else turn,0,(i-2.5)*.143,B-.004,1.382,.139,.014,.002,s=.84+.144*rng.random())
for s in [-1,1]:
    x=.467*s
    spin(steelblue,x,-.252,B+.011,[(.079,.001),(.077,.05),(.092,.117),(.076,.138),(.042,.152)],25)
    ring(brass,x,-.252,B+.131,.09,.006,19,5)
    cyl(oak,x,-.252,B+.171,.047,.041,12)
    ellipse(walnut,x,-.252,B+.214,.024,.029,.032,n=12,steps=5)
for q in [-1,1]:
    box(iron,.519,.16+q*.057,B+.024,.232,.046,.038)
    box(oak,.411,.161+.061*q,B+.046,.041,.071,.093)
for i in range(6):
    rod(bamboo,(.418,.277-i*.025,B+.081),(.592,-.106-i*.025,B+.037),.006,7)
lamp(-.503,.184,B+.018,amberglass,.644)
cloth(blue,-.081,-.227,B+.009,.377,.281,.077,7)
for j in [-1,1]:
    rod(oak,(.19+j*.014,.031,.792),(.264+j*.014,.334,.777),.006,10)
    rod(spruce,(.202+j*.014,.084,.789),(.224+j*.014,.176,.782),.008,9)
for j in range(29):
    x=-.079+.211*cos(j*1.93)*rng.random()
    z=.133+.145*sin(9.11*j)*rng.random()
    ellipse(rice,x,z,.769,.011,.004,.003,(.053,j*.774,.71),7,3)
finish(16)
begin('bowl29','工号十七 · 粗瓷碗')
spin(china,0,0,0,[(.066,.003),(.073,.006),(.072,.026),(.089,.034),(.117,.062),(.14,.099),(.153,.117),(.153,.124),(.143,.123),(.129,.099),(.096,.061),(.056,.044),(.018,.042)],39)
for y,R in [(.102,.144),(.119,.153),(.122,.151)]:
    ring(indigo,0,0,y,R,.0029,39,7)
for i in range(24):
    a=tau*i/24
    tube(indigo,[(.131*cos(a-.071),.131*sin(a-.071),.087),(.117*cos(a),.117*sin(a),.064),(.131*cos(a+.071),.131*sin(a+.071),.087)],.0024,5)
ring(indigo,0,0,.046,.062,.0021,34,5)
ring(ash,0,0,.006,.069,.003,31,5)
# Small blue number on the foot, shown when the player lifts the bowl.
for a,b in [((-.019, .022),(-.019,-.022)),((-.019,-.022),(-.03,-.014)),((.003,-.022),(.031,-.022)),((.031,-.022),(.012,.022))]:
    rod(indigo,(a[0],-a[1],.0001),(b[0],-b[1],.0001),.0034,7)
finish(18)
begin('mitt29','巡线 · 补过的棉手闷子')
for side in [-1,1]:
    x=side*.078
    shell=lapel if side>0 else grey
    ellipse(shell,x,.026,.043,.069,.109,.039,rot=(.035,.02,.012*side),n=28,steps=18)
    ellipse(shell,x+side*.056,.019,.042,.033,.059,.029,rot=(.14,.04,-.329*side),n=21,steps=11)
    for j in range(9):
        ring(shell if j%3 else blue,x,-.124+.008*j,.04,.047,.007,19,6,(H,0,0),1.225,.651)
    cyl(shadow,x,-.128,.041,.026,.012,19,(H,0,0))
    for j in range(17):
        a=j*pi/18
        rod(bleached,(x+.068*cos(a),.025+.105*sin(a),.05),(x+.068*cos(a+.062),.025+.105*sin(a+.062),.05),.0016,4)
    if side==1:
        box(blue,x+.018,.037,.081,.058,.066,.006,.002,(0,0,.11))
        for i in range(7):box(bleached,x-.008+i*.008,.066,.087,.002,.006,.002,.0002)
tube(twist,[(-.097,-.133,.04),(-.043,-.199,.011),(.011,-.211,.009),(.066,-.184,.018),(.083,-.127,.044)],.005,7)
box(walnut,.102,-.156,.043,.091,.052,.013,.004,(0,0,.023))
box(mirror,.103,-.156,.051,.068,.039,.004,.001)
finish(15)
