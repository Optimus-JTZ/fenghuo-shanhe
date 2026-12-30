# Palings, pressed iron running gear and plankwork for a boxcar.
# Origin is at rail level in the middle of a 9.94 m two-axle van.
oiled=mat('旧式棚车 · 柏油漆',0x382f29,.726,.391)
blackiron=mat('旧式棚车 · 烟色钢',0x383a35,.532,.79)
wheeliron=mat('轮辋抛光',0x928a7b,.32,.824)
damper=mat('磨砂底漆',0x755342,.653,.51)
cedar=mat('斑旧桐油',0x8e5432,.796,0,1)
tie=mat('耐候杂木',0x765335,.869,0,1)
pine=mat('车帮木板',0x825332,.883,0,1)
oxide2=mat('锈蚀搭片',0x613f2b,.722,.526)
vermilion=mat('车号红',0x783424,.694,.274)
pitchblack=mat('门轨 · 油垢',0x241f1f,.676,.232)
fadedblue=mat('机厂蓝',0x384c58,.77,0,2)
rubber=mat('老化橡胶',0x252121,.893)
fibre=mat('黄麻布',0xb69762,.937,0,2)
chimney=mat('漆铁',0x303332,.52,.54)
topskin=mat('油毡屋面',0x564f47,.91,.049)
chalk=mat('石灰粉',0xe6dcc0,.867)
def stud(x,z,y,r=.017,side=0,m=ferrule):
    cyl(m,x,z,y,r,.023,7,(0,H,0) if side else (H,0,0))
def sill(a):
    z0=a*1.222
    for h in [.659,.881]:box(iron,z0,0,h,.16,9.876,.032,.004)
    box(blackiron,z0,0,.769,.073,9.906,.214)
    for i in range(49):stud(a*1.267,(i-24)*.201,.773,.017,1,steel)
    for z in [-3.411,3.411]:
        for b in [-1,1]:
            box(oiled,a*.976,z+b*.599,.628,.258,.226,.363,.012)
            box(oiled,a*.976,z+b*.599,.792,.281,.263,.068)
            cyl(ferrule,a*.982,z+b*.599,.531,.044,.207,13,(0,H,0))
            rod(iron,(a*.99,z+b*.624,.789),(a*.998,z+b*.426,.332),.029)
            rod(iron,(a*.899,z+b*.429,.716),(a*.899,z+b*.426,.352),.027)
            for j in range(4):
                ring(steel,a*.999,z+b*.621,.411+j*.039,.091,.017,12,5)
        box(blackiron,a*.974,z,.447,.227,.372,.352,.036,seg=2)
        box(oxide2,a*1.108,z,.432,.083,.319,.316,.024,seg=2)
        cyl(iron,a*1.159,z,.466,.144,.047,18,(0,H,0))
        cyl(wheeliron,a*1.187,z,.466,.071,.066,8,(0,H,0))
        for j in range(6):
            t=tau*j/6
            stud(a*1.192,z+.102*cos(t),.464+.102*sin(t),.016,1)
        for j in range(5):
            L=.626-.054*j
            tube(blackiron,[(a*1.076,z+L*cos(k*pi/10),.803-.067*j-.134*sin(k*pi/10)) for k in range(11)],.022,7)
        box(iron,a*1.062,z,.683,.226,.142,.287,.008)
    for i in range(12):
        z=(i-5.5)*.785
        box(oiled,.763*a,z,.733,1.122,.056,.176)
        box(steel,.761*a,z,.639,1.129,.109,.024)
begin('vanbase28','汉口 · 棚车底架与轮轴')
for s in [-1,1]:
    sill(s)
    box(blackiron,s*.244,0,.725,.106,9.88,.288)
    for y in [.598,.873]:box(oiled,s*.244,0,y,.193,9.919,.039)
    z=3.411*s
    cyl(oiled,0,z,.471,.083,2.219,23,(0,H,0))
    for side in [-1,1]:
        x=.719*side
        spin(blackiron,x,z,.471,[(.478,-.069),(.484,-.048),(.47,.071),(.412,.071),(.374,.023),(.227,.024),(.141,.093),(.108,.096)],40,(0,H,0))
        ring(wheeliron,x,z,.471,.448,.026,43,7,(0,H,0))
        ring(iron,side*.668,z,.471,.468,.027,40,7,(0,H,0))
        cyl(blackiron,x,z,.47,.387,.088,41,(0,H,0))
        for j in range(9):
            t=j*tau/9
            cyl(oiled,x+.051*side,z+.299*cos(t),.471+.298*sin(t),.041,.024,10,(0,H,0))
            ring(steel,x+.064*side,z+.298*cos(t),.471+.298*sin(t),.041,.004,11,4,(0,H,0))
    box(blackiron,0,s*4.929,.728,2.569,.118,.337,.012)
    box(oxide2,0,s*4.977,.711,2.672,.063,.126,.007)
    boltline(steel,-1.197,1.197,s*5.02,.71,12,.021)
    rod(iron,(s*.662,-3.073,.684),(s*.655,-.966,.298),.034,13)
    rod(iron,(s*.655,-.966,.298),(s*.655,.968,.298),.037,13)
    rod(iron,(s*.655,.968,.298),(s*.662,3.074,.684),.034,13)
    for v in [-1,1]:
        cyl(blackiron,s*.655,v*.966,.483,.047,.421)
        cyl(steel,s*.655,v*.966,.342,.067,.104,8)
spin(iron,0,0,.407,[(.117,-.868),(.162,-.776),(.162,.778),(.139,.882)],21,(H,0,0))
for z in [-.671,.673]:ring(steel,0,z,.408,.173,.016,21,5,(H,0,0))
for i in range(47):
    z=(i-23)*.209
    box(tie if i%3 else oak,0,z,.969,2.689,.205,.119,.004,s=.834+.296*rng.random())
    for x in [-1.069,1.081]:cyl(steel,x,z,1.03,.014,.008,7)
for s in [-1,1]:box(oiled,s*1.339,0,.973,.058,9.893,.127,.006)
finish(14)
# The sides are assembled around a 2.32 metre loading door. The box
# behind each set of slats is open to the interior, not a painted black card.
def siding(full):
    w=1.867
    for j in range(14):
        y=.081+.163*j
        if (not full) and j>=9 and j<=12:
            for s in [-1,1]:box(pine if j%3 else cedar,s*.677,0,y,.51,.096,.161,.003,s=.795+.21*rng.random())
        else:
            box(pine if j%3 else cedar,0,0,y,w,.096,.161,.003,s=.778+.241*rng.random())
        for a in [-1,1]:
            stud(.828*a,.051,y,.009,0,iron)
            stud(.827*a,-.051,y,.008,0,iron)
    for s in [-1,1]:
        box(blackiron,.891*s,.066,1.142,.077,.068,2.302,.004)
        box(oxide2,.874*s,-.069,1.147,.063,.06,2.298,.004)
        box(iron,.901*s,.079,.113,.067,.08,.212,.005)
        for j in range(10):stud(.889*s,.106,.064+j*.239,.017)
        for i in range(2):box(blackiron,.701*s,.07,.072+i*2.097,.277,.048,.119)
    if full:
        for z in [-.061,.066]:
            batten(oak if z<0 else blackiron,(-.839,z,.107),(.827,z,2.098),.067,.074)
        box(iron,-.056,.089,1.121,.084,.051,2.234,.004)
        for j in range(8):stud(-.056,.119,.189+j*.258)
    else:
        for s in [-1,1]:
            box(oak,.418*s,0,1.794,.081,.168,.721,.005)
            box(cedar,0,0,1.797+.328*s,.893,.176,.067,.004)
        for j in range(4):
            box(oiled,0,.023,1.559+j*.15,.803,.102,.094,.004,(.529,0,0))
            box(iron,0,.078,1.574+j*.15,.816,.016,.017)
        for k in range(5):rod(steel,(-.283+k*.141,-.044,1.491),(-.283+k*.141,-.044,2.114),.009)
        box(pitchblack,0,.056,.781,1.221,.061,.453,.004)
        box(oxide2,0,.086,.988,1.226,.017,.039,.002)
        for j in [-1,1]:
            for k in [-1,1]:stud(.574*j,.091,.781+.158*k,.012)
for i in range(2):
    begin('vanpanel'+str(i)+'28','棚车 · '+('十字斜撑板' if i else '通风百叶板'))
    siding(i)
    finish(16)
begin('vanslide28','棚车 · 带锁鼻外滑门')
for j in range(16):box([cedar,nut,pine][j%3],(j-7.5)*.146,0,1.078,.142,.093,2.109,.004,s=.837+rng.random()*.167)
for s in [-1,1]:
    for x in [-1.116,.0,1.111]:
        box(iron,x,s*.063,1.101,.098,.041,2.174,.004)
        for j in range(9):stud(x,s*.091,.111+j*.24,.014)
    for y in [.108,1.078,2.089]:box(blackiron,0,s*.066,y,2.361,.048,.083,.004)
    for j in [-1,1]:
        box(iron,1.018*s,.094,1.103+j*.106,.147,.036,.071)
        for x in [.976,1.074]:stud(x*s,.112,1.103+j*.106,.015)
    tube(blackiron,[(1.016*s,.114,1.232),(1.016*s,.189,1.182),(1.016*s,.19,.999),(1.016*s,.104,.968)],.018,9)
    for h in [.163,2.076]:
        x=s*.858
        cyl(iron,x,.0,h+.079,.105,.141,20,(H,0,0))
        cyl(steel,x,.0,h+.079,.061,.161,12,(H,0,0))
        box(iron,x,.088,h,.126,.029,.292,.009)
        stud(x,.112,h+.079,.031)
    batten(oxide2,(.042*s,.077,.182),(.98*s,.077,2.025),.053,.044)
box(blackiron,-.934,.115,.973,.401,.057,.104,.019)
ring(ferrule,-1.058,.151,.911,.044,.009,16,6,(H,0,0))
box(bent,-1.058,.164,.857,.069,.044,.059,.005)
finish(18)
begin('vanend28','棚车 · 车头立柱与手闸')
for j in range(14):box(cedar if j%3 else tie,0,0,.083+.163*j,2.657,.131,.16,.004,s=.839+.157*rng.random())
for x in [-1.288,-.57,.584,1.277]:
    box(iron,x,.027,1.128,.078,.212,2.275,.005)
    for i in range(11):stud(x,.132,.067+i*.207)
for a in [-1,1]:batten(blackiron,(.063*a,.083,.047),(1.197*a,.083,2.152),.064)
cyl(blackiron,.751,.16,1.157,.022,2.198,14)
ring(blackiron,.751,.16,1.898,.235,.018,31,6,(H,0,0))
for i in range(6):
    a=tau*i/6
    rod(iron,(.751,.16,1.898),(.751+.237*cos(a),.16,1.898+.237*sin(a)),.011,9)
cyl(steel,.751,.17,1.897,.051,.086,7,(H,0,0))
for j in range(6):rod(iron,(-1.236,.146,.273+.333*j),(-.793,.146,.273+.333*j),.022)
for x in [-1.211,-.822]:rod(iron,(x,.146,.197),(x,.146,2.306),.021)
finish(17)
begin('vanroof28','棚车 · 弧顶和车内龙骨')
steps=28
def arch(x):return .221*(1-(x/1.438)**2)
for i in range(steps):
    x=(i-(steps-1)*.5)*2.88/steps
    y=arch(x)
    slope=.442*x/(1.438**2)
    box(topskin,x,0,y,2.89/steps*sqrt(1+slope*slope),2.476,.083,.003,(0,math.atan(slope),0))
    box(tie if i%5 else nut,x,0,y-.069,2.875/steps*sqrt(1+slope*slope),2.477,.062,.003,(0,math.atan(slope),0),s=.86+.141*rng.random())
for z in [-1.163,-.41,.409,1.164]:
    tube(blackiron,[(-1.36+2.72*i/20,z,arch(-1.36+2.72*i/20)-.109) for i in range(21)],.031,8)
    tube(iron,[(-1.436+2.872*i/20,z,arch(-1.436+2.872*i/20)+.043) for i in range(21)],.017,6)
for x in [-1.383,1.383]:box(blackiron,x,0,-.03,.136,2.487,.104)
finish(15)
begin('gangway28','货场 · 跳板与防滑木档')
# Upper landing at local Z=-1.035, floor at +1.035, y rises 1.318 m.
a=math.atan(1.318/2.07)
for i in range(14):
    d=(i-6.5)*.151
    h=.659-d*1.318/2.07
    box(wood if i%2 else oak,0,d,h-.053,1.721,.174,.108,.005,(-a,0,0),s=.913+.193*rng.random())
    if i%2==0:box(umber,.002,d,h+.027,1.537,.059,.036,.003,(-a,0,0))
    for x in [-.701,-.216,.215,.701]:cyl(iron,x,d,h+.013,.012,.017,7,(-a,0,0))
for x in [-.771,-.236,.236,.771]:
    batten(umber,(x,-.998,1.132),(x,.846,.008),.103,.149)
for x in [-.851,.851]:
    box(iron,x,0,.671,.051,2.495,.126,.004,(-a,0,0))
    for j in range(3):
        d=.841*(j-1);h=.655-.644*d
        cyl(oak,x,d,h+.361,.037,.847,13)
        cyl(iron,x,d,h+.107,.044,.136,14)
        cyl(bent,x,d,h+.729,.041,.048,14)
        if j:rope((x,d-.841,h+1.272),(x,d,h+.726),.054,.008,.019,cord)
        if j:rope((x,d-.841,h+.967),(x,d,h+.421),.062,.006,.017,twist)
finish(16)

begin('railbox28','转运 · 套角护铁机件箱')
for s in [-1,1]:
    box(umber,.37*s,0,.05,.121,.963,.097)
strapped_box(0,0,.097,1.059,.921,.698,cedar)
for s in [-1,1]:
    for y in [.158,.737]:
        box(tie,0,.493*s,y,1.132,.064,.098,.003)
        box(tie,.554*s,0,y,.063,.921,.099,.003)
        boltline(blackiron,-.501,.502,.536*s,y,7,.009)
    box(iron,s*.373,0,.052,.044,.988,.031)
    for k in [-1,1]:
        x=s*.522;z=k*.465
        box(iron,x,z,.749,.116,.124,.132,.004)
        box(iron,x,z,.166,.122,.128,.114,.004)
        for y in [.166,.748]:
            stud(x,z+.073*k,y,.013)
            stud(x+.073*s,z,y,.013,1)
    box(wood,.451*s,0,.813,.077,.928,.036)
    box(blackiron,.369*s,0,.821,.044,1.037,.024)
    box(iron,.369*s,.511,.489,.044,.017,.681)
    box(chalk,0,.473*s,.463,.391,.012,.216,.003)
    for x in [-.171,.171]:
        for y in [.39,.544]:stud(x,.486*s,y,.007)
finish(16)
begin('measure28','木箱 · 铺底棉垫与量具盒座')
strapped_box(0,0,0,.868,.681,.206,tie,False)
cloth(linen,0,-.101,.083,.761,.419,.097,7)
for j in range(4):
    x=-.224+.147*j
    cyl(leather,x,.171,.12,.073,.237,15,(H,0,0))
    cyl(spruce,x,.289,.119,.069,.013,16,(H,0,0))
    for s in [-1,1]:ring(oxide,x,.168+s*.09,.121,.073,.004,14,5,(H,0,0))
for x in [-.224,.227]:
    tube(cord,[(x,-.321,.179),(x,-.236,.197),(x,.059,.173),(x,.191,.207),(x,.279,.177)],.008)
finish(17)
