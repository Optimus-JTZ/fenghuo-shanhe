# Hand-cranked transfer frame, port cargo and field services.
flange=mat('重梁 · 铁青',0x394440,.55,.67)
rust=mat('防锈漆 · 红丹',0x934c31,.71,.52)
bill=mat('旧票 · 骨白',0xdbc890,.83)
canvaswet=mat('桐油雨布 · 青灰',0x536164,.93,0,2)
rodgrey=mat('斑锈链条',0x766458,.43,.83)
crimson=mat('搪瓷 · 绛红',0x933626,.21)
pale=mat('白棉布 · 纱',0xe4d8b7,.966,0,2)
def keywheel(x,z,y,r,ma=iron):
    ring(ma,x,z,y,r,.021,36,7,(H,0,0))
    ring(ferrule,x,z,y,r-.022,.007,32,6,(H,0,0))
    cyl(ma,x,z,y,r*.19,.141,20,(H,0,0))
    for j in range(6):
        a=tau*j/6
        rod(ma,(x,z,y),(x+r*cos(a),z,y+r*sin(a)),.016,8)
    cyl(bare,x,z+.071,y,.043,.022,6,(H,0,0))
def sheave(x,z,y,r,wide):
    cyl(iron,x,z,y,r,wide,28,(H,0,0))
    for side in [-1,1]:
        C=z+side*wide*.5
        cyl(flange,x,C,y,r*1.13,.029,32,(H,0,0))
        ring(ferrule,x,C,y,r*1.11,.014,32,6,(H,0,0))
        cyl(iron,x,C+.02*side,y,r*.78,.024,24,(H,0,0))
        cyl(bare,x,C+.038*side,y,r*.248,.032,8,(H,0,0))
def rivets(x,z,lo,hi,count):
    for i in range(count):
        y=lo+(hi-lo)*i/max(1,count-1)
        cyl(ferrule,x,z,y,.019,.034,9,(H,0,0))
begin('pier27','汉口 · 吊架双肢柱')
box(iron,0,0,.148,.38,2.194,.233,.012)
box(flange,0,0,.081,.439,2.239,.073,.006)
for s in [-1,1]:
    z=s*.821
    box(oak,0,z,.042,.562,.627,.083,.003)
    for x in [-.132,.132]:
        batten(flange,(x,z,.155),(x,s*.157,4.985),.066,.126)
        batten(rust,(x*1.231,z,.155),(x*1.231,s*.157,4.985),.034,.042)
        for j in range(12):
            cyl(ferrule,x*1.38,s*(.786-.0538*j),.413+.391*j,.019,.024,8,(0,H,0))
    batten(iron,(0,z,.149),(0,s*.157,4.985),.138,.276)
    box(oxide,0,.832*s,.363,.372,.326,.34,.006)
    for x in [-.113,.113]:rivets(x,s*.999,.243,.47,3)
    for j in range(5):
        y=.438+j*.835
        batten(flange,(.186*s,s*(.805-.109*j),y),(.186*s,-s*(.696-.109*j),y+.818),.06,.045)
        if s==1:
            box(flange,0,0,y,.254,1.59-.22*j,.073)
for i in range(14):
    y=.476+.307*i
    box(steel,-.236,0,y,.248,.484,.034,.004)
for z in [-.214,.214]:
    cyl(flange,-.336,z,2.486,.026,4.32)
    batten(iron,(-.325,z,.497),(0,z,.384),.043)
    batten(iron,(-.325,z,4.544),(0,z,4.714),.043)
box(flange,0,0,4.863,.527,.894,.135,.007)
box(steel,0,0,4.961,.609,.857,.081,.005)
finish(16)
begin('headrail27','汉口 · 桁梁与走行道')
for s in [-1,1]:
    for i in range(2):
        y=.026+i*.627
        box(flange,0,s*.246,y,5.632,.171,.039,.005)
        box(flange,0,s*.265,y+.049,5.636,.035,.119,.0035)
        box(rust,0,s*.341,y,5.632,.014,.017)
    for i in range(11):
        x=-2.605+.521*i
        box(iron,x,.258*s,.321,.061,.053,.637)
        if i<10:batten(flange,(x,.306*s,.076 if i%2 else .646),(x+.521,.306*s,.646 if i%2 else .076),.063,.037)
        for y in [.083,.634]:
            box(flange,x,.331*s,y,.153,.013,.141)
            for b in [-1,1]:cyl(ferrule,x+b*.04,.343*s,y,.013,.018,8,(H,0,0))
for i in range(11):
    box(iron,-2.603+.521*i,0,.649,.076,.524,.079,.004)
for s in [-1,1]:
    box(rust,s*2.453,0,.086,.253,.776,.124,.008)
    for j in [-1,1]:
        box(flange,s*2.453,j*.253,.221,.142,.138,.314)
        rivets(s*2.453,j*.329,.107,.291,3)
finish(16)
begin('telfer27','汉口 · 手摇卷扬与滑轮')
for s in [-1,1]:
    z=s*.351
    for j in [-1,1]:sheave(.343*j,s*.273,.164,.112,.162)
    box(flange,0,z,.078,1.059,.061,.37,.011)
    box(oxide,0,z,-.163,.731,.06,.143,.004)
    for x in [-.442,-.317,-.142,.142,.317,.442]:rivets(x,s*.391,.039,.181,2)
    for j in [-1,1]:batten(iron,(j*.313,z,-.158),(j*.455,z,.14),.087,.034)
box(iron,0,0,-.29,.73,.824,.105,.008)
sheave(0,0,-.552,.192,.402)
for j in range(10):ring(steel,0,.034*j-.151,-.552,.194,.014,24,5,(H,0,0))
for z in [-.293,.293]:
    for x in [-.222,.222]:batten(flange,(x,z,-.211),(0,z,-.626),.096,.054)
    cyl(flange,0,z,-.55,.123,.091,18,(H,0,0))
    cyl(bare,0,z,-.55,.061,.139,6,(H,0,0))
keywheel(0,.425,-.556,.266,rust)
cyl(wood,.266,.519,-.556,.022,.213,12,(H,0,0))
finish(19)
begin('sheave27','汉口 · 双钩滑轮')
sheave(0,0,.322,.191,.206)
for s in [-1,1]:
    box(oxide,0,.142*s,.227,.308,.039,.429,.049,seg=3)
    cyl(steel,0,.181*s,.322,.068,.06,8,(H,0,0))
    for x in [-.091,.091]:rivets(x,s*.17,.082,.192,2)
cyl(flange,0,0,.034,.108,.109)
tube(iron,[(0,0,.04),(0,0,-.051),(-.087,0,-.108),(-.106,0,-.178),(-.074,0,-.224),(.008,0,-.249),(.071,0,-.216),(.104,0,-.149),(.107,0,-.107)],.039,12,True)
finish(18)
begin('motors27','武汉 · 机件木托与皮带轮')
for z in [-.457,0,.457]:box(oak,0,z,.077,2.51,.163,.154,.008)
for j in range(12):
    box(wood,(j-5.5)*.204,0,.177,.2,1.317,.072,.006,s=.83+.21*rng.random())
    for z in [-.464,.464]:cyl(iron,(j-5.5)*.204,z,.215,.01,.005,7)
for j in [-1,1]:
    box(flange,0,.348*j,.276,2.17,.19,.133,.011)
    for x in [-.991,-.68,-.22,.3,.95]:cyl(ferrule,x,.348*j,.357,.027,.058,6)
for u in [-1,1]:
    box(flange,-.36,.247*u,.396,1.161,.139,.127)
    batten(flange,(-.36,.248*u,.347),(-.36,.17*u,.696),.814,.079)
for i in range(19):
    x=-.77+.047*i
    cyl(moss,x,0,.848,.467,.045,36,(0,H,0))
    if i%2==1:ring(flange,x,0,.848,.464,.023,40,5,(0,H,0))
for a in [-1,1]:
    x=-.354+a*.496
    cyl(moss,x,0,.848,.491,.137,42,(0,H,0))
    cyl(flange,x+.07*a,0,.848,.427,.064,36,(0,H,0))
    cyl(moss,x+.117*a,0,.848,.309,.096,36,(0,H,0))
    cyl(iron,x+.161*a,0,.848,.173,.161,22,(0,H,0))
    for i in range(16):
        t=tau*i/16
        cyl(bare,x+a*.081,.454*cos(t),.848+.454*sin(t),.024,.041,6,(0,H,0))
        rod(flange,(x+.196*a,.151*cos(t),.848+.151*sin(t)),(x+.124*a,.391*cos(t),.848+.391*sin(t)),.026)
cyl(steel,.679,0,.848,.068,.867,22,(0,H,0))
for x,R in [(.456,.312),(.592,.236),(.701,.166)]:
    cyl(iron,x,0,.848,R,.133,32,(0,H,0))
    for s in [-1,1]:ring(ferrule,x+s*.054,0,.848,R,.015,28,6,(0,H,0))
for s in [-1,1]:batten(moss,(.949,.326*s,.319),(.949,0,.881),.103,.089)
cyl(flange,.945,0,.848,.136,.192,21,(0,H,0))
cyl(bent,.949,0,1.011,.027,.142,14)
ring(iron,-.35,0,1.379,.078,.018,23,7,(H,0,0))
box(iron,-.354,.452,.857,.389,.072,.196,.01)
box(brass,-.354,.489,.857,.326,.007,.158,.005)
for j in range(5):box(peat,-.354,.494,.905-j*.023,.253-.027*(j%3),.002,.006,0)
for x in [-.931,.827]:
    for z in [-.452,.452]:
        ring(oxide,x,z,.07,.062,.013,16,6,(H,0,0))
        box(oxide,x,z,.146,.051,.089,.092)
finish(18)
begin('manifest27','汉口 · 设备钉箱')
for x in [-.754,0,.754]:box(umber,x,0,.066,.168,1.342,.132,.005)
strapped_box(0,0,.129,2.03,1.253,1.509,wood)
for s in [-1,1]:
    for y in [.198,.861,1.539]:
        box(oak,0,.669*s,y,2.157,.077,.153,.003)
        box(oak,1.038*s,0,y,.067,1.269,.147)
        boltline(iron,-.974,.974,s*.717,y,8,.014)
    for j in [-1,1]:
        x=.972*j
        box(nut,x,.641*s,.89,.109,.078,1.553)
        batten(oak,(.041*j,.657*s,.273),(.891*j,.657*s,1.46),.103,.057)
        box(iron,.473*j,s*.707,.946,.068,.025,1.537)
        box(iron,.47*j,0,1.687,.067,1.43,.031)
    box(bill,0,.688*s,1.168,.67,.017,.333,.002)
    box(walnut,0,.635*s,1.643,2.053,.088,.105)
    box(oxide,s*1.047,0,.87,.047,.069,1.541)
    for j in range(2):
        x=s*1.087;z=-.123+j*.239
        box(peat,x,z,1.178,.008,.039,.336,.0)
        for p in [-1,1]:
            batten(peat,(x,z,1.344),(x,z+p*.094,1.249),.028,.023)
finish(17)
begin('sleeper27','道班 · 枕木与联结板')
for i in range(5):
    for j in range(4 if i<4 else 3):
        z=.313*(j-1.5)+.04*sin(3.8*i+j)
        x=.112*cos(i*1.06+j*.47)
        y=.088+i*.183
        box([oak,nut,umber,burnt][(i+j*3)%4],x,z,y,2.593,.287,.174,.014,(0,0,sin(i*4)*.013),.83+.21*rng.random(),2)
        for s in [-1,1]:
            box(oxide,x+.729*s,z,y+.09,.329,.201,.019,.003)
            for k in [-1,1]:cyl(iron,x+.847*s,z+.04*k,y+.101,.021,.016,7)
for i in range(2):
    x=.49-i*1.147
    for j in range(3):
        box(iron,x,-.126,.954+.052*j,.674,.14,.052,.009,(0,0,j*.086))
    for q in range(4):cyl(coal,x+.145*q-.215,-.094,1.095,.023,.006,12)
sling(-.279,-.35,.963,.241,.138)
finish(15)

# A 4 metre demountable weather shelter. The ridge rests on a pair of
# independent yokes. The cloth has a double hem, two seam rows and tie loops.
begin('awningpost27','野外 · 棚柱与绳结')
cyl(bark,0,0,1.257,.066,2.514,16)
for i in range(9):
    y=.17+i*.286
    cyl(bamboo,0,0,y,.071,.021,18)
    ring(umber,0,0,y+.011,.069,.003,18,5)
box(oak,0,0,.056,.23,.246,.112,.005)
for side in [-1,1]:
    batten(oak,(side*.079,0,.016),(side*.057,0,.443),.06,.046)
for y in [.38,2.012,2.364]:
    for j in range(5):ring(twist,0,0,y+j*.017,.08 if y<.5 else .067,.011,16,6)
tube(cord,[(0,.066,2.021),(.029,.081,1.912),(.024,.06,1.879),(.01,.065,1.844)],.011)
finish(16)

begin('yoke27','野外 · 斜撑和横档')
box(wood,0,0,.028,3.99,.119,.105,.006)
for s in [-1,1]:
    batten(nut,(0,0,.816),(s*1.999,0,.034),.091,.102)
    batten(oak,(s*1.837,0,-.426),(s*1.316,0,.026),.066,.071)
    batten(oak,(s*.342,0,.041),(s*.892,0,.469),.059)
    box(oak,s*.871,0,.231,.067,.079,.383,.004)
    for x,y in [(1.837,.029),(1.296,.032),(.891,.439)]:
        cyl(iron,x*s,.009,y,.018,.154,9,(H,0,0))
    for j in range(4):ring(twist,s*(1.788+.019*j),0,.044,.093,.014,16,6,(0,H,0))
box(wood,0,0,.423,.091,.11,.874,.006)
box(oak,0,0,.78,.194,.151,.113,.01)
for j in range(4):ring(cord,0,0,.751+.022*j,.116,.013,16,6)
finish(18)
def awningPt(u,v):
    x=2.153*u
    z=1.682*v
    cut=abs(u)
    rise=.996-.867*cut
    fold=.019*sin(21*v+u*.61)+.009*sin(66*v-u*4)+.026*sin(5*v-3*u)
    wave=(.168+.832*cut)*fold
    dip=.079*max(0,1.-(v/.834)**4)*sin(pi*(cut%1.))
    return (x,z,rise+wave-dip)
begin('shelter27','野外 · 油布棚顶及绳眼')
for x in [0,-1,1]:
    rod(wood,(x*1.844,-1.656,.831-.751*abs(x)),(x*1.844,1.656,.831-.751*abs(x)),.049,14)
U=52;D=40
verts=[awningPt(2*i/U-1,2*j/D-1) for j in range(D+1) for i in range(U+1)]
cells=[]
for j in range(D):
    for i in range(U):
        a=j*(U+1)+i
        cells.append((a,a+1,a+U+2,a+U+1))
mesh(verts,cells,ivory,(0,0,0),None,.929,True)
mesh(verts,[tuple(reversed(q)) for q in cells],canvas,(0,0,-.008),None,.94,True)
for v in [-1,-.61,-.22,.22,.61,1]:
    tube(canvas,[awningPt(2*i/U-1,v) for i in range(U+1)],.014,6)
    if abs(v)<1:
        for j in range(17):
            u=j*.117-.966
            rod(twist,awningPt(u,v),awningPt(u+.068,v),.008,5)
for s in [-1,1]:
    coords=[];polys=[]
    for j in range(D+1):
        v=2*j/D-1;x,z,y=awningPt(s,v)
        bottom=y-.19-.015*sin(v*18.73)
        coords.extend([(x,z,y),(x+.028*s+.014*cos(17*v),z,bottom)])
        if j>0:polys.append((j*2-2,j*2-1,j*2+1,j*2))
    for sign in [1,-1]:mesh(coords,polys if sign==s else [q[::-1] for q in polys],ivory,(.003*s*sign,0,0),None,1,True)
    tube(canvas,[coords[j*2+1] for j in range(D+1)],.01,6)
    for j in range(7):
        x,z,y=coords[(2+j*6)*2+1]
        ring(ferrule,x,z,y+.041,.017,.004,14,5,(0,H,0))
    for i in [-1,1]:
        x,z,y=coords[(20+i*18)*2+1]
        rope((x,z,y+.036),(s*1.843,i*1.374,-.462),.035,.023,.014,twist)
finish(14)
begin('woundcase27','救护所 · 抢救箱与消毒台')
desk_base(1.761,.756,.864,False)
strapped_box(-.401,-.031,.867,.813,.512,.274,moss,False)
box(moss,-.401,-.308,1.368,.806,.061,.504,.007,(-.149,0,0))
box(umber,-.401,-.272,1.361,.699,.041,.431,.003,(-.149,0,0))
box(crimson,-.401,-.239,1.351,.278,.042,.086,.002,(-.149,0,0))
box(crimson,-.401,-.235,1.351,.087,.042,.279,.002,(-.149,0,0))
for i in range(5):
    x=-.704+.132*i
    bottle(x,-.133,.911,.052,.305 if i%2 else .238,amber if i<3 else glass)
    for j in range(2):
        cyl(pale,x,.047+j*.103,1.133,.049,.103,18,(0,H,0))
        cyl(oak,x+.054,.047+j*.103,1.133,.016,.009,12,(0,H,0))
for i in range(3):cloth(pale,-.532,.283,.895+i*.038,.563,.154,.057,i)
spin(enamel,.336,-.063,.867,[(.154,0),(.165,.014),(.245,.128),(.251,.159),(.24,.16),(.155,.022)],38)
ring(indigo,.336,-.063,1.026,.247,.009,46,7)
cyl(pane,.336,-.063,.972,.211,.008,38)
rod(steel,(.236,-.063,.971),(.585,.023,1.088),.006)
rod(steel,(.236,-.062,.973),(.586,-.004,1.09),.006)
for t in [-.004,.023]:ring(steel,.598,t,1.095,.019,.003,17,6,(0,-.35,0))
for i in range(3):bottle(.712,-.202+i*.158,.868,.053,.221+.031*i,amber)
box(enamel,.267,.268,.889,.487,.146,.037,.008,seg=2)
for j in range(4):
    z=.214+.031*j
    rod(steel,(.13,z,.916),(.467-j*.023,z,.916),.007,9)
    ring(steel,.11,z,.917,.015,.003,12,5)
for i in range(2):strapped_box(-.343+i*.7,0,.012,.581,.421,.269,oak)
finish(19)

begin('cot27','衡阳 · 担架与折叠支架')
for s in [-1,1]:
    y=.693;z=.334*s
    rod(oak,(-1.251,z,y),(1.251,z,y),.037,15)
    for a in [-1,1]:
        x=.812*a
        batten(oak,(x-.031,z,.056),(x-.031,-z,.689),.077,.057)
        batten(wood,(x+.031,-z,.066),(x+.031,z,.688),.066,.047)
        cyl(iron,1.011*a,z,y,.047,.068,12,(0,H,0))
        cyl(nut,1.144*a,z,y,.036,.224,17,(0,H,0))
        box(oak,x,z,.041,.154,.096,.082,.006)
    box(iron,0,z,.591,1.753,.033,.043)
for x in [-.806,.806]:
    cyl(ferrule,x,0,.357,.036,.21,8,(0,H,0))
    cyl(wood,x,0,.665,.032,.758,14,(H,0,0))
box(canvas,0,0,.685,1.991,.668,.057,.021)
for j in range(18):
    x=j*.108-.917
    for s in [-1,1]:ring(pale,x,.33*s,.69,.044,.006,15,5,(0,H,0))
cloth(blue,0,0,.723,1.937,.662,.064)
cloth(ivory,-.759,.003,.794,.402,.57,.132,7)
for i in range(3):cloth(grey,.673,0,.766+.042*i,.492,.638,.065,i+2)
for z in [-.144,.141]:
    tube(twist,[(.448,z,.771),(.456,z,.865),(.517,z,.894),(.598,z,.908),(.673,z,.911),(.783,z,.906),(.869,z,.883),(.887,z,.831),(.888,z,.758)],.008,7,True)
finish(18)

begin('gruel27','支前 · 两口粥锅')
for x,R in [(-.443,.384),(.422,.331)]:
    for j in range(3):
        for i in range(11):
            t=tau*(i+.5*(j%2))/11
            if j!=2 and sin(t)>.9:continue
            box(rose if j else burnt,x+R*cos(t),R*sin(t),.077+.143*j,.126,.526*R,.141,.009,(0,0,t+.014),s=.73+rng.random()*.36)
    for j in range(3):
        rod(burnt,(x+j*.094-.093,.487+.128*cos(2*j),.064),(x+j*.127-.12,.066,.057),.055,9)
    spin(iron,x,0,.426,[(R*.49,-.126),(R*.892,-.014),(R*1.174,.122),(R*1.251,.209),(R*1.125,.23),(R*.874,.018),(R*.58,-.061)],32)
    ring(peat,x,0,.633,R*1.216,.019,33,6)
    for s in [-1,1]:ring(iron,x+R*1.25*s,0,.644,.065,.014,16,5,(0,H,0))
    if x<0:
        cyl(rice,x,0,.552,R*1.023,.007,36)
        for i in range(54):
            r=R*math.sqrt(rng.random())*.972
            ellipse(wheat if i%3 else ivory,x+r*cos(1.33*i),r*sin(1.33*i),.554,.013,.021,.007,n=6,steps=3)
        rod(bark,(x-.028,.09,.558),(x-.359,-.457,1.061),.019,10)
        rod(bamboo,(x-.028,.074,.552),(x-.056,.031,.587),.044,10)
    else:
        spin(wood,x,0,.655,[(R*1.24,0),(R*1.194,.028),(R*.911,.126),(R*.283,.18)],36)
        box(oak,x,0,.881,.206,.037,.109,.012)
for x in [-.379,.301]:
    for i in range(7):
        spin(china,x,-.599,.019+i*.038,[(.05,0),(.054,.017),(.118,.082),(.115,.094),(.053,.039)],22)
        ring(indigo,x,-.599,.112+i*.038,.116,.004,24,5)
finish(16)

seabass=mat('风干鱼背',0x747b6a,.583,.082)
fin=mat('鱼鳍',0x8c754e,.77)
scale=mat('银鳞',0xadb5a3,.36,.21)
meshline=mat('浸油麻网',0x876647,.94)
def fish(x,z,y,U,hue=seabass):
    spin(hue,x,z,y,[(r*U,v*U) for r,v in [(.021,0),(.063,.063),(.09,.142),(.104,.223),(.088,.334),(.052,.412),(.023,.481),(.014,.523)]],14,sy=.471)
    spin(fin,x,z,y+.467*U,[(.022*U,0),(.035*U,.046*U),(.068*U,.112*U)],8,sy=.264)
    for s in [-1,1]:
        ellipse(fin,x+.071*U*s,z,y+.266*U,.022*U,.014*U,.09*U,(0,.319*s,0),n=8,steps=4)
        cyl(ink,x-.013*U,z+.03*U*s,y+.059*U,.011*U,.026*U,10,(H,0,0))
        tube(scale,[(x+.077*U*cos(j*pi/10),z+s*.042*U*sin(j*pi/10),y+.149*U+.011*U*sin(j*pi/10)) for j in range(11)],.0037*U,5)
        for j in range(4):
            b=y+U*(.191+.047*j)
            tube(fin,[(x+U*(.012*k-.06),z+U*s*(.044-.0005*(k-5)**2),b+.008*sin(k*.314)) for k in range(11)],.0026*U,4)
    ring(cord,x,z,y+.484*U,.027*U,.006,8,4)
begin('fishrack27','塔山 · 补网和晾鱼架')
for s in [-1,1]:
    x=s*1.326
    cyl(bark,x,-.214,1.021,.059,2.041,12)
    box(umber,x,-.081,.06,.161,.857,.118,.005)
    batten(bark,(x,-.221,.673),(x,.274,.096),.069)
    for j in range(7):
        cyl(bamboo,x,-.214,.157+j*.283,.063,.019,15)
rod(bamboo,(-1.485,-.214,1.872),(1.465,-.214,1.878),.051,14)
for s in [-1,1]:
    for j in range(4):ring(twist,s*(1.291+.018*j),-.214,1.881,.072,.013,16,6,(0,H,0))
for j in range(6):
    x=-1.132+.22*j
    u=.786+.177*sin(j*1.484)
    y=1.779-u*.572-.038*(j%3)
    fish(x,-.162,y,u,scale if j%3==0 else seabass)
    rod(cord,(x,-.161,y+u*.49),(x,-.171,1.917),.006)
    ring(cord,x,-.214,1.874,.057,.006,14,5,(0,H,0))
def stringnet(u,v):
    s=sin(pi*u)
    return (.164+1.043*u+.019*v*sin(16*u),-.214+.214*v**6+.033*sin(u*15)*v,1.913-.139*s-.956*v-.058*v*s+.012*sin(u*28))
for j in range(22):
    tube(meshline,[stringnet(j/21,t/12) for t in range(13)],.0039,4)
    tube(meshline,[stringnet(t/21,j/21) for t in range(22)],.0041,4)
for i in range(8):ellipse(cork,*stringnet(i/7,.019),.034,.024,.047,n=9,steps=4)
for j in range(14):box(oak,(j-6.5)*.181,.022,.809,.178,.695,.054,.004,s=.85+.033*(j%5))
for x in [-1.061,1.061]:
    for z in [-.207,.269]:box(wood,x,z,.394,.073,.083,.792)
    box(wood,x,.009,.739,.163,.667,.084)
sling(.748,.062,.871,.344,.187,5)
box(oak,-.597,.031,.863,.77,.402,.051,.009,(0,0,.084))
box(steel,-.609,.061,.894,.291,.079,.011,.004,(0,0,.097))
box(umber,-.82,.043,.901,.138,.027,.029,.004,(0,0,.097))
finish(17)

begin('sheaves27','辽西 · 秸秆垛与收拢的谷穗')
for i in range(12):
    t=i*tau/12
    rod(umber,(.89*cos(t),.89*sin(t),.01),(.72*cos(t),.72*sin(t),1.689),.032,7)
spin(bark,0,0,.064,[(.762,.01),(.871,.519),(.928,1.281),(.86,1.753),(.591,1.973),(.16,2.439)],18)
for layer in range(6):
    for j in range(31):
        t=tau*(j+.5*(layer%2))/31
        h=.055+.361*layer+.071*rng.random()
        r=.889+.036*sin(t*5)-max(0,layer-4)*.316
        R=.875-max(0,layer-2.94)*.31
        u=t+.104*sin(5.2*j)
        a=(r*cos(t),r*sin(t),h);b=(R*cos(u),R*sin(u),h+.56)
        rod([cork,wheat,straw,cord][(j*2+layer)%4],a,b,.119 if layer<5 else .084,7)
        for k in range(3):
            u=t+(k-1)*.073
            rod(straw if k==0 else wheat,((r+.143)*cos(u),(r+.141)*sin(u),h-rng.random()*.115),((R+.091)*cos(u+.03),(R+.093)*sin(u+.03),h+.419+rng.random()*.18),.014,4)
for y in [.272,.828,1.331,1.769]:
    ring(twist,0,0,y,1.028 if y<1.6 else .91,.023,44,6)
cyl(bark,0,0,1.39,.076,2.794,11)
for j in range(11):
    t=tau*j/11
    rod(cord,(.125*cos(t),.125*sin(t),2.463),(.97*cos(t),.97*sin(t),1.722),.014,6)
ring(bamboo,0,0,2.438,.233,.027,23,6)
finish(13)

# Paired wicker revetments. The dark pack between the faces is earth.
willow=mat('柳条 · 深褐',0x654e34,.875,0,1)
split=mat('柳条 · 露青',0x9a834d,.786,0,1)
earth=mat('湿土',0x635143,.965)
begin('revet27','救护点 · 夹土柳条墙')
box(earth,0,0,1.02,1.678,.348,2.041,.044,seg=2)
for s in [-1,1]:
    for i in range(9):
        x=(i-4)*.201
        rod(willow,(x,s*.192,0),(x+.006*cos(i),s*.221,2.107+.051*sin(i*12.71)),.029+(i%3)*.001,9)
    for i in range(32):
        y=.055+i*.06
        z=s*(.192+.013*y)
        points=[(-.839+1.678*j/34,z+.031*sin(j*8.*pi/34+.61+i*pi),y+.018*sin(j*.24+.41*i)+.006*cos(2*j)) for j in range(35)]
        tube([bark,split,willow,twist,willow][i%5],points,.028,5)
    box(oak,0,s*.252,1.956,1.676,.054,.124,.005)
    box(wood,0,s*.238,.166,1.672,.044,.102,.004)
    for x in [-.786,-.399,0,.399,.779]:
        for h in [1.956,.171]:
            cyl(oxide,x,s*(.286 if h>1 else .267),h,.013,.025,7,(H,0,0))
for i in range(2):cloth(vellum if i else linen,-.418+.834*i,0,2.042,.851,.515,.18,i,.013)
for x in [-.65,-.254,.239,.64]:
    tube(twist,[(x,-.28,1.934),(x,-.265,2.11),(x,-.199,2.192),(x,-.012,2.225),(x,.215,2.188),(x,.269,2.124),(x,.279,1.92)],.012,7)
finish(15)
begin('sheet27','救护点 · 麻布屏风')
for x in [-.828,.828]:
    cyl(bark,x,0,1.078,.019,2.157,13)
    box(oak,x,0,.027,.067,.472,.054)
rod(bamboo,(-.846,0,2.137),(.846,0,2.137),.021,12)
rod(bamboo,(-.846,0,.193),(.846,0,.193),.018,10)
for i in range(14):ring(oxide,(i-6.5)*.119,0,2.113,.044,.005,11,6,(0,H,0))
v=[];f=[]
for j in range(23):
    for i in range(61):
        x=(i/60-.5)*1.553;y=j/22
        v.append((x,.046*sin(x*33)+.012*cos(x*67+y*3)+.019*sin(pi*y),.217+1.859*y-.028*sin(i*.681)*sin(pi*y)))
        if i*j:
            k=len(v)-1
            f.append((k-62,k-61,k,k-1))
mesh(v,f,pale,(0,0,0),None,.923,True)
mesh(v,[q[::-1] for q in f],ivory,(0,0,.001),None,.921,True)
for j in [0,21]:tube(canvas,v[61*j:61*j+61],.009,6)
for i in [0,60]:tube(canvas,v[i::61],.009,6)
finish(16)
