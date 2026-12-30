# Northern Chinese cotton mill. Local X crosses the warp. Game +Z is
# the front cloth beam. All pivots of moving units are on the shaft axis.
engine=mat('铸铁 · 旧青漆',0x40554c,.558,.544)
edgeiron=mat('铸铁 · 机脚',0x2a3732,.627,.612)
nickel=mat('磨光镍层',0xadaba2,.288,.876)
bronze=mat('轴承座',0x826347,.541,.576)
oily=mat('黑色带轮',0x282f31,.439,.743)
rust=mat('朱红机件',0x8b3b27,.61,.302)
tape=mat('鞣革 · 皮带',0x53391f,.713)
muslin=mat('棉纱 · 牙白',0xe5debc,.93,0,2)
muslin2=mat('棉纱 · 自然色',0xcfc497,.91,0,2)
canvasblue=mat('包头布 · 靛青',0x465876,.946,0,2)
oldgrease=mat('积灰机油',0x242019,.46,.11)
cotton=mat('棉胎',0xdac9a4,.982,0,2)
card=mat('藏蓝纸号',0x23313b,.68)
husk=mat('草包装',0x9c7b4f,.973,0,2)
paper2=mat('纱签',0xe9d7a3,.944)
def bearing(x,z,y,W=1):
    box(engine,x,z,y-.066*W,.121*W,.241*W,.13*W,.014*W)
    cyl(bronze,x,z,y,.093*W,.134*W,18,(0,H,0))
    for s in [-1,1]:
        cyl(steel,x+s*.066*W,z,y,.072*W,.013*W,18,(0,H,0))
        cyl(iron,x,z+.096*s*W,y+.004*W,.014*W,.114*W,7)
    cyl(brass,x,z,y+.094*W,.021*W,.063*W,10)
    cyl(ferrule,x,z,y+.131*W,.032*W,.016*W,12)
def pulley(x,z,y,r,w=.078,ma=oily,spokes=6,teeth=0):
    # Full flange, turned groove, hub and keyed cast spokes.
    spin(ma,x,z,y,[(r-.033,-w*.49),(r-.017,-w*.58),(r,-w*.494),(r,w*.492),(r-.018,w*.558),(r-.034,w*.491),(r-.033,-w*.49)],40,(0,H,0),cap=False)
    for i in [-1,1]:
        ring(steel,x+i*w*.421,z,y,r-.005,.008,36,6,(0,H,0))
    cyl(ma,x,z,y,.072,w*1.283,18,(0,H,0))
    cyl(bronze,x,z,y,.055,w*1.539,18,(0,H,0))
    cyl(steel,x,z,y,.031,w*1.773,8,(0,H,0))
    for i in range(spokes):
        t=i*tau/spokes+.178
        batten(ma,(x,z+.048*cos(t+.34),y+.048*sin(t+.34)),(x,z+(r-.018)*cos(t),y+(r-.018)*sin(t)),.038,.035)
    for i in range(teeth):
        t=tau*i/teeth
        box(ma,x,z+r*cos(t),y+r*sin(t),w*.813,.027,r*tau/teeth*.536,.001,(t,0,0))
def leafspring(x,z,y,s):
    for j in range(4):
        tube(steel,[(x+.014*j,z+.368*cos(pi*i/14),y-.06*sin(pi*i/14)*s) for i in range(15)],.0061,6)
def spool(x,z,y,r=.054,h=.237,ma=muslin):
    cyl(oak,x,z,y+h*.481,r*.349,h*1.126,13)
    spin(ma,x,z,y,[(r*.853,.011*h),(r,.086*h),(r,.81*h),(r*.892,.911*h),(r*.52,.954*h)],18)
    for j in range(3):
        t=y+h*(.248+.194*j)
        ring(muslin2,x,z,t,r,.0024,17,4)
    cyl(umber,x,z,y+h*1.046,r*.22,.003,11)

begin('loomframe28','梭织车间 · 铸铁机架')
for s in [-1,1]:
    x=s*.825
    for q in [-1,1]:
        z=q*.656
        box(iron,x,z,.034,.238,.237,.068,.007)
        for d in [-1,1]:cyl(ferrule,x+.074*d,z,.079,.022,.054,7)
        batten(edgeiron,(x,z,.043),(x,z*.681,1.061),.127,.159,.009)
        batten(engine,(x+.064*s,z,.176),(x+.064*s,z*.664,1.047),.038,.126,.009)
        batten(engine,(x+.041*s,z*.213,.508),(x+.041*s,z*.991,.136),.052,.073)
        box(engine,x,z*.711,.841,.156,.274,.138,.023)
    box(engine,x,.013,1.035,.163,1.593,.166,.014,seg=2)
    for v in [.294,.649]:box(edgeiron,x,0,v,.103,1.171,.074)
    for z in [-.615,.642,.189,-.217]:bearing(x,z,1.203 if z!=.189 else 1.524,.766 if z!=-.217 else .992)
    batten(engine,(x-.016*s,.19,1.064),(x-.016*s,.19,1.577),.083,.097)
    batten(engine,(x,.471,1.098),(x,.183,1.481),.053,.051)
    for z in [-.538,.536]:
        rod(nickel,(x,z,1.043),(x,z,1.808),.019,12)
        box(steel,x,z,1.696,.092,.027,.194,.004)
        rod(iron,(x,z,1.803),(x,.051,1.717),.021)
    box(edgeiron,x,.058,1.786,.097,1.313,.079,.008)
    for j in range(11):
        cyl(ferrule,x+.092*s,-.681+.135*j,1.049,.015,.026,7,(0,H,0))
    leafspring(x-.036*s,-.15,.531,1)
    rod(oily,(x,-.47,.078),(x,-.382,.579),.039)
    cyl(steel,x,.013,.529,.059,.211,13,(0,H,0))
box(wood,0,.553,.136,1.778,.094,.114,.005)
for z in [-.654,-.231,.64]:
    cyl(steel,0,z,1.182,.039,2.119,16,(0,H,0))
    for s in [-1,1]:cyl(iron,s*.717,z,1.182,.077,.059,14,(0,H,0))
for z in [-.517,.521]:box(edgeiron,0,z,1.772,1.719,.091,.092,.008)
box(oak,0,.761,1.067,1.787,.064,.067,.004)
spin(muslin,0,.692,.793,[(.19,-.697),(.201,-.691),(.203,.692),(.19,.697)],48,(0,H,0))
spin(muslin2,0,-.695,.807,[(.267,-.708),(.271,-.681),(.274,.678),(.266,.709)],46,(0,H,0))
for s in [-1,1]:
    cyl(iron,.721*s,-.695,.807,.287,.042,32,(0,H,0))
    cyl(steel,s*.927,.692,.793,.058,.433,14,(0,H,0))
    cyl(steel,s*.913,-.695,.807,.068,.391,14,(0,H,0))
    for z in [-.701,.697]:
        batten(engine,(s*.831,z*.861,.578),(s*.831,z,.815),.11,.109,.012)
        bearing(s*.846,z,.81,.86)
    for j in range(4):ring(muslin2,s*(.676-.014*j),.691,.793,.204,.0032,37,5,(0,H,0))
    cyl(iron,.666*s,.641,1.182,.068,.049,14,(0,H,0))
# Rolled cotton. An uninterrupted arc follows the cloth beam, with a
# loose selvedge and a woven pair of coloured witness stripes.
def clothface(u,v):
    x=(u-.5)*1.366
    z=.651+.247*sin(v*H)+.004*cos(u*24)*sin(v*pi)
    h=1.249-.453*(1.-cos(v*H))+.0018*sin(11*u)*cos(pi*v)
    return (x,z,h)
nx=44;ny=34
v=[clothface(i/nx,j/ny) for j in range(ny+1) for i in range(nx+1)]
p=[]
for j in range(ny):
    for i in range(nx):
        a=j*(nx+1)+i
        p.append((a,a+1,a+nx+2,a+nx+1))
mesh(v,p,muslin,(0,0,0),None,1,True)
mesh(v,[q[::-1] for q in p],muslin2,(0,-.002,-.001),None,.95,True)
for k in [.003,.011,.981,.989,.998]:
    tube(canvasblue if k in [.011,.981] else muslin2,[clothface(k,i/34) for i in range(35)],.00286,5)
for k in range(91):
    x=-.683+1.366*k/90
    c=muslin2 if k%4 else ivory
    tube(c,[(x,-.904,.939),(x,-.663,1.247),(x,-.384,1.261),(x,.029,1.251+.085*(-1)**k),(x,.312,1.251),(x,.651,1.239)],.0027,4)
for x in [-.686,.688]:
    for y in [.484,1.414]:
        box(walnut,x,-.221,y,.086,.082,.094)
    rod(iron,(x,-.217,.384),(x,-.219,1.721),.018,9)
for j in [-1,1]:
    for y in [1.049,1.462]:
        box(nut,0,-.136+j*.087,y+.056*j,1.361,.032,.059)
    for k in range(30):
        x=(k-14.5)*.0443
        rod(steel,(x,-.136+j*.087,.996+.053*j),(x,-.136+j*.087,1.442+.055*j),.0034,4)
box(bronze,.833,.809,1.067,.176,.018,.063,.004)
for i in range(4):box(iron,.834,.821,1.088-i*.012,.105+.022*sin(i),.003,.006,0)
for j in [-1,1]:cyl(nickel,.832+.078*j,.822,1.067,.006,.009,8,(H,0,0))
pulley(-.999,.691,.791,.248,.081,edgeiron,7,36)
pulley(-1.004,.451,1.079,.138,.078,bronze,6,24)
pulley(-1.043,-.686,.807,.212,.08,engine,6,29)
pulley(.998,-.711,.8,.263,.087,iron,6)
box(oily,.814,-.329,1.684,.217,.318,.128,.008)
finish(16)
# Rock about the lower pivot. Local zero is the crankshaft centreline.
begin('sley28','梭织车间 · 筘座')
for s in [-1,1]:
    x=.693*s
    batten(oak,(x,.0,0),(x,.014,.768),.063,.078)
    box(bronze,x,0,.093,.101,.118,.127)
    cyl(nickel,x,0,0,.071,.123,14,(0,H,0))
    box(bronze,x,.0,.746,.077,.099,.166)
    box(wood,s*.715,.127,.633,.326,.227,.045,.005)
    box(nut,s*.794,.208,.681,.256,.045,.081,.006)
    box(iron,s*.829,.104,.683,.026,.201,.079,.005)
box(nut,0,.011,.641,1.458,.054,.064)
box(walnut,0,.019,.917,1.463,.059,.051)
box(wood,0,.103,.67,1.633,.181,.024)
for i in range(95):
    x=(i-47)*.01398
    rod(nickel,(x,.01,.669),(x,.006,.905),.0028,4)
for j in range(22):
    x=(j-10.5)*.062
    cyl(steel,x,.049,.92,.006,.014,6,(H,0,0))
finish(16)

begin('pick28','梭织车间 · 枣木梭子')
for s in [-1,1]:
    box(walnut,0,.028*s,.025,.212,.017,.047,.006,seg=2)
    for k in range(2):
        batten(wood,(s*.099,(k*2-1)*.031,.027),(s*.163,0,.023),.016,.036,.004)
    spin(steel,s*.172,0,.023,[(.018,-.019),(.007,.017)],12,(0,s*H,0))
cyl(muslin,0,0,.024,.022,.184,19,(0,H,0))
for j in range(5):ring(muslin2,.028*j-.066,0,.022,.021,.0014,15,4,(0,H,0))
finish(18)
begin('drives28','梭织车间 · 皮带轮')
pulley(0,0,0,.337,.102,oily,7)
cyl(tape,-.131,0,0,.242,.114,25,(0,H,0))
ring(iron,-.167,0,0,.239,.018,26,6,(0,H,0))
cyl(steel,.109,.191,.136,.042,.138,14,(0,H,0))
cyl(ferrule,0,0,0,.038,.348,8,(0,H,0))
finish(16)
begin('ringframe28','细纱间 · 双面环锭机床')
# One coupled section of the frame with a cast bridge over the spindle rails.
for a in [-1,1]:
    x=a*1.664
    box(edgeiron,x,0,.066,.259,1.232,.132,.01)
    box(engine,x,0,.627,.182,.118,1.197,.012)
    box(engine,x,0,1.117,.191,.867,.089,.007)
    for s in [-1,1]:
        z=.557*s
        batten(engine,(x,z,.116),(x,s*.371,.924),.113,.173)
        batten(engine,(x,z,.095),(x,.046*s,.744),.086,.082)
        box(iron,x,s*.41,.927,.134,.143,.108)
        cyl(steel,x,s*.472,1.112,.072,.172,16,(0,H,0))
        rod(steel,(x,s*.257,1.116),(x,s*.448,.761),.021)
        cyl(nickel,x,s*.491,.137,.022,.061,7)
    box(brass,x+.126*a,0,.975,.021,.244,.107,.01)
    for j in range(3):box(ink,x+.139*a,.01,.941+j*.031,.006,.157,.009,.001)
for x in [-1.673,-.821,0,.821,1.673]:
    cyl(engine,x,0,1.671,.029,1.973,13)
    for h in [1.604,2.078,2.587]:
        box(wood,x,0,h,.039,1.169,.041)
        batten(iron,(x,0,h-.154),(x,.436,h),.027)
        batten(iron,(x,0,h-.154),(x,-.436,h),.027)
        cyl(bronze,x,0,h,.051,.091,10)
for s in [-1,1]:
    for h in [.237,.392]:box(edgeiron,0,s*.483,h,3.412,.039,.064,.004)
    box(engine,0,s*.428,.632,3.468,.194,.077,.006)
    box(steel,0,s*.448,.953,3.47,.098,.034,.003)
    box(wood,0,s*.344,1.187,3.489,.128,.044,.006)
    for j in range(3):
        cyl(steel,0,s*(.263+j*.051),1.071-j*.019,.026,3.461,15,(0,H,0))
    for h in [1.582,2.059,2.536]:
        box(nut,0,s*.429,h,3.61,.248,.038,.003)
        box(oak,0,s*.539,h+.025,3.621,.029,.058,.003)
    for i in range(26):
        x=(i-12.5)*.1245
        z=s*(.452+sin(i)*.004)
        col=muslin if (i+int(s))%5 else muslin2
        cyl(oily,x,z,.53,.031,.187,9)
        cyl(nickel,x,z,.843,.012,.489,8)
        spin(col,x,z,.681,[(.037,0),(.044,.016),(.043,.152),(.025,.21),(.019,.23)],12)
        cyl(umber,x,z,.921,.021,.036,9)
        ring(nickel,x,z,.797,.052,.0056,12,5)
        rod(steel,(x,z,.942),(x,.364*s,1.044),.004,5)
        if i%2==0:
            cyl(oak,x,s*.32,1.082,.054,.097,10,(0,H,0))
            rod(ferrule,(x,s*.131,1.129),(x,s*.391,1.059),.012,7)
        for j in range(2):
            h=1.661+j*.477;Z=s*(.422-.021*(i%2))
            if (j*11+i+int(s))%17==1:
                cyl(nut,x,Z,h+.123,.017,.343,7)
                continue
            spin(muslin2 if (i+j)%6==0 else muslin,x,Z,h,[(.036,.001),(.055,.045),(.052,.244),(.034,.269)],11)
            cyl(wood,x,Z,h+.128,.017,.333,7)
            cyl(tape,x,Z,h+.283,.024,.014,9)
            rod(muslin,(x,Z,.027+h),(x+.021,s*.366,1.141),.0029,4)
cyl(iron,0,0,.396,.098,3.867,23,(0,H,0))
pulley(1.881,0,.397,.317,.092)
pulley(1.873,.034,.954,.269,.077,engine,7,36)
pulley(1.874,.399,.959,.138,.091,bronze,6,19)
pulley(-1.886,0,.397,.354,.124,iron)
for j in [-1,1]:
    batten(tape,(-1.887,j*.349,.395),(-1.887,j*.156,1.167),.07,.011)
pulley(-1.884,0,1.124,.16,.057,bronze)
finish(13)

begin('bales28','储棉间 · 铁皮扎带棉包')
def bale(x,z,y,w,d,h,material,salt):
    # Compressed cotton swells slightly between the five iron straps.
    A=52;V=14;v=[];f=[]
    for j in range(V+1):
        t=j/V*2-1
        for i in range(A):
            a=tau*i/A
            xx=math.copysign(abs(cos(a))**.294,cos(a))
            zz=math.copysign(abs(sin(a))**.313,sin(a))
            wave=.014*sin(j*.717+salt+i*3.231)+.013*sin(1.94*i+.642*j)
            compression=.988-.078*abs(t)**6-.036*(.5+.5*cos(5*pi*xx))**4+wave
            X=w*.5*xx*compression
            Z=d*.5*zz*compression
            Y=h*.5*t+.014*cos(14*a+salt)
            v.append((X,Z,Y))
            if j:
                b=(j-1)*A+i;c=(j-1)*A+(i+1)%A
                f.append((b,c,c+A,b+A))
    mesh(v,f,material,(x,z,y+.5*h),None,.954+.043*sin(salt),True)
    for side in [-1,1]:
        box(material,x,z,y+h*.5+side*h*.434,.888*w,.896*d,.136*h,.058,seg=4)
        for i in range(7):
            t=i/6-.5
            ellipse(cotton,x+w*t*.819,z+d*.464*side,y+.629*h+.03*sin(t*9),.091,.046,.093,(.23,.267*sin(i),-.128),n=9,steps=5)
    for j in range(5):
        X=x+w*(j-2)*.19
        for side in [-1,1]:
            Z=z+side*(.494-.012*abs(j-2))*d
            box(iron,X,Z,y+.5*h,.031,.021,h*.873,.002)
            box(iron,X,z,y+.5*h+side*.493*h,.031,d*(.913-.024*abs(j-2)),.014,.002)
            for top in [-1,1]:batten(iron,(X,Z,y+.5*h+top*.415*h),(X,z+d*side*(.421-.011*abs(j-2)),y+.5*h+top*.493*h),.032,.014,.001)
            box(bronze,X,Z+.008*side,y+.32*h,.041,.013,.094)
    box(paper2,x+w*.097,z+d*.513,y+h*.427,w*.147,.017,h*.371,.001,(0,.035,.067))
    for i in range(4):box(card,x+w*.095,z+d*.53,y+h*(.516-.058*i),w*(.101-.017*(i%2)),.003,.018,.001)
for x in [-.457,.457]:box(oak,x,0,.069,.107,1.533,.138)
for i in range(7):box(wood,0,(i-3)*.208,.144,1.379,.204,.066)
for z in [-.367,.367]:bale(0,z,.182,1.292,.723,.632,husk if z>0 else muslin,1+z)
bale(.034,-.119,.82,1.274,.736,.651,muslin2,2)
finish(15)

begin('creel28','上浆间 · 络筒料架与空纱管')
rack(1.727,.602,4,2.017,False)
for j in range(4):
    for i in range(10):
        x=(i-4.5)*.156
        z=.169+.017*sin(j+i*2)
        h=.187+j*(2.017-.18)/4
        if (i+8*j)%11==0:continue
        if j==0 or (i+4*j)%5==1:
            cyl(wood,x,z,h+.173,.036,.346,10)
            for a in [0,.331]:cyl(walnut,x,z,h+.012+a,.058,.026,13)
        else:spool(x,z,h,.062,.332,[muslin,canvasblue,muslin2][(i+2*j)%3])
for x in [-.731,-.39,.47,.782]:
    z=.315
    box(bronze,x,z,1.067,.197,.021,.079)
    box(paper2,x,z+.013,1.067,.168,.009,.057)
    for s in [-1,1]:box(ink,x+s*.026,z+.02,1.067,.026,.009,.029)
finish(14)

begin('rolls28','库存 · 卷布车与封样')
for k in [-1,1]:
    for t in [-1,1]:
        x=.756*k;z=.361*t
        cyl(iron,x,z,.138,.123,.083,24,(0,H,0))
        ring(steel,x,z,.139,.127,.01,21,6,(0,H,0))
        cyl(bare,x+.051*k,z,.139,.039,.027,8,(0,H,0))
        box(oak,x-.109*k,z,.168,.081,.115,.258)
        box(wood,x,z,.761,.061,.057,1.015,.006)
    box(oak,k*.749,0,1.211,.078,.949,.107,.006)
    box(iron,0,k*.441,.267,1.697,.058,.131,.008)
    for h in [.339,.711,.982]:box(walnut,k*.749,0,h,.059,.849,.068)
for j in range(9):box(nut,(j-4)*.183,0,.314,.178,.973,.066)
for j in range(3):
    for i in range(3-j):
        z=(i-1+.5*j)*.307
        h=.489+j*.267
        x=.019*cos(i+2*j)
        cyl([muslin,muslin2,canvasblue,celadon][(i+2*j)%4],x,z,h,.152,1.318,29,(0,H,0))
        cyl(oak,x,z,h,.039,1.524,14,(0,H,0))
        for s in [-1,1]:
            for k in range(4):ring(muslin if j!=1 else blue,x+.664*s,z,h,.063+.022*k,.003,26,5,(0,H,0))
            cyl(tape,x+.406*s,z,h,.156,.036,22,(0,H,0),False)
rope((-.752,-.394,1.22),(-.762,.385,1.22),.172,.013,.014,cord)
tube(iron,[(.763,-.312,1.167),(.997,-.312,1.14),(1.034,-.269,1.131),(1.034,.269,1.131),(.997,.311,1.14),(.763,.311,1.167)],.018,9)
rod(umber,(1.034,-.213,1.131),(1.034,.213,1.131),.027,13)
finish(16)
