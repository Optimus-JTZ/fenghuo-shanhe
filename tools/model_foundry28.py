# A vehicle shop servicing steam stock. X is the axle, local Z advances
# down the track. Wear is concentrated on the wheel treads, rims and handles.
spinsteel=mat('机务 · 轮箍亮面',0x988a70,.36,.814)
coalpaint=mat('机务 · 石墨漆',0x333330,.573,.631)
redprimer=mat('机务 · 旧红漆',0x823022,.589,.416)
keyed=mat('渗油轴承',0x72513d,.457,.55)
greeniron=mat('机修 · 墨绿底座',0x3e5049,.518,.412)
greenrail=mat('机修 · 暗绿立面',0x516158,.592,.264)
buttress=mat('机修 · 燕尾槽',0x827d6e,.29,.742)
bluing=mat('机修 · 氧化皮',0x4e5a5d,.343,.696)
mold=mat('砧座',0x55504d,.459,.721)
stencilled=mat('旧号漆',0xdec78a,.815)
miter=mat('夹紧片',0x353435,.517,.757)
rollleather=mat('帆布带',0x755336,.812,0,2)
def fly(x,z,y,R,r,ma=coalpaint):
    cyl(iron,x,z,y,.037,.158,14,(H,0,0))
    cyl(ferrule,x,z+.088,y,.029,.041,7,(H,0,0))
    ring(ma,x,z,y,R,r,32,7,(H,0,0))
    for j in range(5):
        a=tau*j/5+.143
        rod(ma,(x,z,y),(x+R*cos(a),z,y+R*sin(a)),r*.617,9)
    cyl(wood,x+R*cos(.143),z+.061,y+R*sin(.143),r*.916,.161,14,(H,0,0))
def wheelunit(x,z,y,R,side,ma=coalpaint,n=13):
    ring(iron,x+.031*side,z,y,R-.047,.053,47,8,(0,H,0))
    ring(ma,x-.037*side,z,y,R-.089,.054,47,8,(0,H,0))
    spin(spinsteel,x,z,y,[(R-.026,-.071),(R,-.066),(R,.066),(R-.018,.073)],54,(0,H,0),cap=False)
    ring(steel,x-.063*side,z,y,R+.011,.019,51,7,(0,H,0))
    cyl(ma,x,z,y,R*.241,.217,25,(0,H,0))
    cyl(keyed,x+.119*side,z,y,R*.182,.097,19,(0,H,0))
    for j in range(n):
        t=tau*j/n
        u=(x,z+R*.197*cos(t),y+R*.197*sin(t))
        v=(x,z+(R-.071)*cos(t),y+(R-.071)*sin(t))
        batten(ma,u,v,R*.121,R*.093,.004)
        w=(x+.006*side,z+R*.794*cos(t),y+R*.794*sin(t))
        rod(ma,w,(x,z+(R-.09)*cos(t+.108),y+(R-.09)*sin(t+.108)),.026)
        rod(ma,w,(x,z+(R-.09)*cos(t-.108),y+(R-.09)*sin(t-.108)),.026)
        cyl(ferrule,x+side*.112,z+R*.191*cos(t),y+R*.191*sin(t),.015,.026,6,(0,H,0))
def sideframe(x,z,y,side):
    for a in [-1,1]:
        box(iron,x,z+a*.946,y-.131,.232,.439,.238,.01)
        box(iron,x,z+a*.946,y+.145,.239,.444,.219,.01)
        box(steel,x,z+a*.946,y,.267,.261,.214,.012)
        cyl(iron,x+side*.128,z+a*.946,y,.119,.059,18,(0,H,0))
        cyl(spinsteel,x+side*.183,z+a*.946,y,.073,.061,8,(0,H,0))
        for j in range(7):
            t=tau*j/7
            cyl(ferrule,x+.158*side,z+a*.946+.092*cos(t),y+.092*sin(t),.013,.047,7,(0,H,0))
        for q in [-1,1]:
            box(iron,x,z+.951*a+q*.261,y+.069,.202,.064,.511,.011)
        for j in range(6):
            r=.449-.038*j
            tube(coalpaint,[(x,z+.951*a+r*cos(k*pi/13),y+.343+.032*j-.113*sin(k*pi/13)) for k in range(14)],.018,6)
        batten(iron,(x,z+.98*a,y+.47),(x,z+.227*a,y-.083),.139,.137,.004)
        batten(coalpaint,(x,z+.93*a,y+.537),(x,z+.132*a,y+.631),.128,.137,.004)
        for i in range(6):cyl(steel,x+.114*side,z+.253*a,y+.03+.059*i,.068,.051,11)
        tube(iron,[(x+.092*side+.072*cos(j*.51),z+.251*a+.072*sin(j*.51),y+.025+.0071*j) for j in range(63)],.017,6)
    box(coalpaint,x,z,y+.541,.201,2.669,.139,.007)
    box(coalpaint,x,z,y+.108,.171,.508,.126,.007)
    box(iron,x,z,y+.407,.184,.18,.491,.006)
    for j in range(14):cyl(spinsteel,x+.087*side,z-1.25+.19*j,y+.542,.018,.057,7,(0,H,0))

begin('bogie28','江岸检修 · 拆下的双轴转向架')
for z in [-.946,.946]:
    cyl(mold,0,z,.472,.082,2.307,23,(0,H,0))
    for a in [-1,1]:
        wheelunit(.721*a,z,.472,.476,a,n=10)
        box(iron,.741*a,z*.551,.511,.239,.134,.331,.009)
        box(oxide,.721*a,z*.567,.489,.218,.158,.178,.007)
for a in [-1,1]:
    sideframe(a*1.011,0,.472,a)
    box(iron,0,.743*a,1.001,1.869,.117,.153,.012)
    batten(coalpaint,(.993*a,-.639,.994),(-.99*a,.639,1.049),.103,.169)
    rod(oxide,(.681*a,-1.219,.551),(.68*a,1.21,.554),.049,14)
    box(black,0,.283*a,1.022,2.341,.113,.138,.007)
box(coalpaint,0,0,1.136,2.391,.441,.146,.01)
cyl(steel,0,0,1.226,.431,.134,33)
cyl(oiled,0,0,1.292,.353,.057,31)
cyl(iron,0,0,1.354,.17,.179,24)
for j in range(15):
    a=tau*j/15
    cyl(ferrule,.393*cos(a),.393*sin(a),1.296,.023,.079,7)
finish(16)

begin('drivers28','轮对修配 · 主动轮与配重块')
for x in [-.734,.734]:
    for s in [-1,1]:
        z=s*.557
        box(oak,x,z,.076,.442,.381,.152,.008)
        box(wood,x,z,.238,.247,.124,.343,.012,(s*.425,0,0))
    wheelunit(x,0,.836,.83,x/.734,redprimer,16)
    cyl(steel,x,.322,.673,.152,.208,23,(0,H,0))
    cyl(iron,x,.322,.673,.084,.268,17,(0,H,0))
    spin(spinsteel,x,0,.836,[(.09,-.157),(.133,-.138),(.137,.14),(.099,.153)],24,(0,H,0))
    for j in range(14):
        t=pi*.538+.127*j
        rod(redprimer,(x,-.572*sin(t),.836+.572*cos(t)),(x,-.741*sin(t),.836+.741*cos(t)),.067,8)
cyl(iron,0,0,.836,.101,2.316,18,(0,H,0))
for a in [-1,1]:cyl(spinsteel,a*1.035,0,.836,.128,.267,17,(0,H,0))
finish(17)

# Radial drill, steam chest and a low toolmaker's bench.
begin('drillpress28','轮对修配 · 立式皮带钻床')
box(greeniron,0,0,.094,.956,1.212,.18,.023,seg=2)
for j in [-1,1]:
    for s in [-1,1]:
        box(coalpaint,j*.371,s*.514,.061,.222,.235,.12,.011)
        cyl(steel,j*.389,s*.503,.176,.038,.102,7)
for i in range(6):
    x=(i-2.5)*.127
    box(buttress,x,.244,.191,.112,.654,.044,.004)
    box(miter,x,.246,.216,.011,.645,.012,.001)
spin(greeniron,0,-.295,.133,[(.36,0),(.348,.083),(.225,.181),(.18,.337),(.168,.724),(.207,.745)],30)
cyl(buttress,0,-.295,1.556,.119,1.749,36)
for j in range(39):
    box(spinsteel,-.111,-.351,.714+.039*j,.058,.069,.023,.002,(0,.0,.263))
cyl(greeniron,0,-.295,1.091,.187,.292,31)
for s in [-1,1]:
    batten(greenrail,(.087*s,-.314,1.002),(.168*s,.423,1.176),.087,.08)
    box(greeniron,.131*s,.052,1.194,.061,.668,.083)
box(greeniron,0,.238,1.213,.693,.651,.083,.009)
for j in range(6):box(buttress,(j-2.5)*.111,.238,1.27,.096,.593,.036,.004)
box(iron,0,.21,1.314,.508,.277,.043,.004)
for j in [-1,1]:
    box(steel,j*.163,.211,1.369,.066,.282,.094,.004)
    cyl(ferrule,.269*j,.22,1.34,.025,.194,17,(0,H,0))
rod(iron,(.361,.107,1.386),(.361,.339,1.279),.011)
box(greeniron,0,-.073,2.178,.353,.844,.327,.053,seg=3)
box(greenrail,0,-.456,2.17,.387,.227,.421,.037,seg=2)
cyl(greeniron,0,.281,2.141,.183,.427,27)
for y in [2.267,1.976,2.024]:cyl(coalpaint,0,.281,y,.191,.039,30)
cyl(steel,0,.281,1.853,.083,.194,21)
spin(bluing,0,.281,1.622,[(.033,0),(.074,.059),(.075,.155),(.064,.173)],29)
cyl(steel,0,.281,1.522,.014,.201,15)
for i in range(2):tube(spinsteel,[(.015*cos(j*.368+i*pi),.281+.015*sin(j*.368+i*pi),1.426+.0041*j) for j in range(49)],.0031,6)
cyl(steel,.194,.153,2.168,.067,.181,19,(0,H,0))
for j in range(3):
    t=.411+j*tau/3
    rod(steel,(.287,.153,2.168),(.287,.153+.347*cos(t),2.168+.347*sin(t)),.016)
    ellipse(black,.287,.153+.347*cos(t),2.168+.347*sin(t),.047,.047,.047,n=14,steps=7)
fly(0,-.134,.711,.161,.017,redprimer)
for j in range(4):
    r=.182-.03*j
    cyl(coalpaint,0,.274,2.351+.071*j,r,.063,31)
    cyl(coalpaint,0,-.448,2.351+.071*j,.273-r,.063,31)
    ring(spinsteel,0,.274,2.342+.071*j,r,.008,31,5)
for side in [-1,1]:batten(rollleather,(.157*side,.324,2.417),(.126*side,-.449,2.417),.019,.058)
for z,w in [(.274,.158),(-.448,.127)]:
    for i in range(17):
        a=i*pi/16;b=a+pi/16
        batten(rollleather,(w*cos(a),z+math.copysign(1,z)*w*sin(a),2.417),(w*cos(b),z+math.copysign(1,z)*w*sin(b),2.417),.019,.058,.001)
finish(18)
begin('fitter28','机修间 · 老虎钳与塞尺')
desk_base(1.814,.774,.915)
box(oak,.07,-.333,1.062,1.659,.083,.327,.005)
for s in [-1,1]:
    box(iron,.816*s,0,.892,.081,.833,.121)
    for z in [-.238,0,.238]:cyl(spinsteel,.816*s,z,.969,.018,.027,7)
x=-.467;z=.143
cyl(greeniron,x,z,.955,.173,.074,25)
box(greeniron,x,z,1.052,.364,.152,.167,.027,seg=3)
for side in [-1,1]:
    box(greenrail,x+.123*side,z,1.167,.082,.188,.125,.016)
    box(buttress,x+.088*side,z,1.216,.026,.193,.067,.005)
cyl(spinsteel,x-.146,z,1.092,.026,.425,16,(0,H,0))
cyl(iron,x-.384,z,1.091,.049,.074,17,(0,H,0))
rod(buttress,(x-.387,z+.115,.941),(x-.387,z-.115,1.206),.012)
for j in range(5):
    u=.052+j*.095
    box(buttress,u,.022,.929,.029,.32,.014,.002)
    cyl(wood,u,.227,.936,.026,.142,12,(H,0,0))
    cyl(brass,u,.163,.937,.029,.017,13,(H,0,0))
for x in [-.496,-.213,.055,.251,.537]:
    ring(iron,x,-.279,1.144,.039,.01,17,5,(H,0,0))
    rod(steel,(x,-.269,1.144),(x,-.269,.97),.016)
    cyl(mold,x,-.284,1.153,.012,.06,11,(H,0,0))
    ring(steel,x,-.264,.976,.026,.008,11,5,(H,0,0))
spin(brass,.582,.017,.917,[(.093,0),(.091,.024),(.084,.082),(.026,.139)],22)
rod(steel,(.58,.016,1.046),(.653,.018,1.237),.009)
for j in range(3):
    cyl(iron,.562+.059*j,.224,.96,.022,.089,6)
    cyl(buttress,.562+.059*j,.224,1.006,.031,.027,6)
strapped_box(.263,-.016,.011,.677,.482,.279,oak)
for k in range(4):cyl(bark,-.442+k*.076,.019,.093,.037,.534,12,(H,0,0))
finish(16)

# The little nick in the lower front lip is incorporated in the surface,
# with chipped varnish and bright, compressed wood fibres. Position in m.
felt=mat('旧棉绒',0x40524c,.958,0,2)
parch=mat('制图纸',0xe3d7b9,.78)
pencil=mat('蓝图线',0x515d61,.91)
begin('ninth28','汉口 · 留在修配间的九号箱')
box(wood,0,0,.027,.731,.471,.042,.006,seg=2)
for x in [-.284,.284]:box(oak,x,0,.013,.049,.498,.026,.003)
box(wood,0,-.224,.139,.726,.039,.226,.006)
for x in [-.344,.344]:
    box(wood,x,0,.139,.044,.464,.223,.004)
    for s in [-1,1]:box(bent,x,.216*s,.156,.059,.078,.201,.007)
box(walnut,0,.22,.182,.721,.029,.136,.005)
box(wood,0,.225,.244,.738,.042,.024,.004)
U=68;V=29
v=[];f=[]
for j in range(V+1):
    y=.024+j*.113/V
    for i in range(U+1):
        x=.73*(i/U-.5)
        r=((x+.219+.316*(y-.077))/.037)**2+((y-.066)/.025)**2
        rough=.00073*cos(x*955+y*164)*math.exp(-r*.5)
        z=.239-.0186*math.exp(-r*1.45)+.0027*math.exp(-((r-.98)/.25)**2)+rough
        v.append((x,z,y))
        if j*i:
            k=len(v)-1
            f.append((k-U-2,k-1,k,k-U-1))
mesh(v,f,wood,(0,0,0),None,1,True)
for j in range(17):
    x=-.22+.038*cos(tau*j/17)
    y=.066+.024*sin(tau*j/17)
    rod(spruce,(x-.005,.241,y),(x+.006,.239,y+.0023),.0014,5)
for s in [-1,1]:
    x=s*.267
    box(bent,x,.243,.148,.053,.019,.134,.002)
    box(brass,x,.252,.187,.043,.012,.043,.002)
    for h in [.107,.179,.211]:cyl(steel,x,.265,h,.006,.009,7,(H,0,0))
    cyl(bent,x,-.244,.248,.016,.121,15,(0,H,0))
    tube(leather,[(x,.177,.263),(x,.163,.288),(x,.119,.291),(x,.114,.269)],.011)
box(felt,0,0,.203,.634,.39,.063,.017,seg=2)
# folded drawing and a brass vernier on the tool tray
for j in range(12):
    box(parch,.106,-.04,.236+j*.0013,.357,.26,.0012,.00025,(0,0,.116+sin(j*1.81)*.028))
for j in range(6):
    x=.031+.042*j
    box(pencil,x,-.061,.252,.001,.191,.0007,0)
for j in range(4):box(pencil,.11,.018*j-.049,.252,.297,.0017,.0007,0)
ring(pencil,.089,-.026,.252,.057,.0011,30,4)
ring(pencil,.089,-.026,.252,.033,.001,27,5)
for j in range(6):
    t=j*tau/6
    ring(pencil,.089+.045*cos(t),-.026+.045*sin(t),.252,.005,.0009,12,4)
for i in range(3):
    cyl(parch,-.271+.059*i,-.019,.258,.028,.322,22,(H,0,0))
    for q in [-1,1]:ring(cord,-.271+.059*i,.071*q,.259,.028,.0034,14,5,(H,0,0))
box(buttress,.028,.109,.262,.373,.029,.012,.001)
for i in range(38):
    box(ink,i*.009-.137,.109,.269,.001,.012+.009*(i%5==0),.001,0)
for x in [-.141,.043]:
    box(steel,x,.107,.269,.041,.047,.015,.004)
    batten(spinsteel,(x,.132,.271),(x,.197,.271),.014,.018)
    cyl(brass,x,.071,.273,.008,.031,12,(H,0,0))
for j in range(6):
    cyl(oak,.204+.011*j,.157,.246,.004,.083,7,(H,0,0))
box(wood,0,-.334,.451,.736,.043,.451,.006,(.489,0,0))
for x in [-.301,.301]:
    box(bent,x,-.31,.453,.041,.012,.448,.003,(.489,0,0))
box(oak,0,-.314,.451,.564,.013,.334,.003,(.489,0,0))
box(parch,0,-.302,.446,.351,.009,.184,.002,(.489,0,0))
for j in [-1,1]:
    tube(cord,[(.36*j,.066,.22),(.36*j,.043,.27),(.36*j,-.386,.55)],.006,6)
finish(18)

begin('ninthheld28','汉口 · 抬运中的九号箱')
box(wood,0,0,.027,.731,.471,.042,.006,seg=2)
for x in [-.284,.284]:box(oak,x,0,.013,.049,.498,.026,.003)
box(wood,0,-.224,.139,.726,.039,.226,.006)
for x in [-.344,.344]:
    box(wood,x,0,.139,.044,.464,.223,.004)
    for s in [-1,1]:box(bent,x,.216*s,.156,.059,.078,.201,.007)
box(walnut,0,.22,.182,.721,.029,.136,.005)
box(wood,0,.225,.244,.738,.042,.024,.004)
U=68;V=29
v=[];f=[]
for j in range(V+1):
    y=.024+j*.113/V
    for i in range(U+1):
        x=.73*(i/U-.5)
        r=((x+.219+.316*(y-.077))/.037)**2+((y-.066)/.025)**2
        rough=.00073*cos(x*955+y*164)*math.exp(-r*.5)
        z=.239-.0186*math.exp(-r*1.45)+.0027*math.exp(-((r-.98)/.25)**2)+rough
        v.append((x,z,y))
        if j*i:
            k=len(v)-1
            f.append((k-U-2,k-1,k,k-U-1))
mesh(v,f,wood,(0,0,0),None,1,True)
for j in range(17):
    x=-.22+.038*cos(tau*j/17)
    y=.066+.024*sin(tau*j/17)
    rod(spruce,(x-.005,.241,y),(x+.006,.239,y+.0023),.0014,5)
for s in [-1,1]:
    x=s*.267
    box(bent,x,.243,.148,.053,.019,.134,.002)
    box(brass,x,.252,.187,.043,.012,.043,.002)
    for h in [.107,.179,.211]:cyl(steel,x,.265,h,.006,.009,7,(H,0,0))
    cyl(bent,x,-.244,.248,.016,.121,15,(0,H,0))

box(oak,0,-.002,.256,.741,.493,.039,.004,seg=2)
for j in range(6):
    box(wood,(j-2.5)*.122,0,.28,.12,.477,.022,.0016,s=.926+.023*j)
for x in [-.285,.285]:
    box(bent,x,0,.293,.049,.506,.009,.002)
    for j in range(7):
        cyl(ferrule,x,(j-3)*.071,.299,.005,.005,8)
    box(bent,x,.248,.246,.039,.013,.084,.003)
    box(brass,x,.26,.227,.028,.014,.027,.002)
for s in [-1,1]:
    x=.374*s
    for t in [-1,1]:
        box(bent,x,.222*t,.163,.019,.058,.181)
        cyl(ferrule,.39*s,.218*t,.186,.008,.019,9,(0,H,0))
        box(leather,.396*s,.091*t,.184,.059,.028,.062,.005)
    rod(leather,(.414*s,-.104,.187),(.414*s,.104,.187),.017,13)
box(parch,0,0,.298,.359,.186,.004,.0006)
finish(18)
