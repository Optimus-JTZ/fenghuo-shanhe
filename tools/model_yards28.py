# Furniture in an autumn courtyard. The stove and the brick kang meet
# on the two sides of the same partition. Positive game Z looks into the room.
stoneware=mat('粗瓷 · 草灰',0xa3a794,.324)
maize=mat('收秋 · 金粒',0xc79032,.76)
kernel=mat('玉米 · 淡黄',0xefbc5a,.716)
raphia=mat('包米皮',0xcbb279,.954,0,2)
cotton=mat('粗布头',0xb1a37a,.938,0,2)
soil=mat('泥抹面 · 炕',0x997857,.894)
mouth=mat('灶灰',0x332b25,.961)
darkclay=mat('青土坯',0x655e51,.94)
woodsmoke=mat('桦木烟熏',0x5a3926,.899,0,1)
copperpot=mat('水壶 · 铆红铜',0x955329,.442,.711)
sheet=mat('棉衾 · 碎红',0x85463c,.944,0,2)
undyed=mat('粗边 · 本色',0xe0cea8,.968,0,2)
fabric=mat('粗蓝布',0x44566c,.979,0,2)
spoolgreen=mat('门帘 · 青灰',0x4a605b,.949,0,2)
rush=mat('芦苇席',0xc19c65,.91,0,2)
matdark=mat('芦苇旧痕',0x8f6d48,.895,0,2)
clinker=mat('炉钩',0x393532,.859,.471)
def dish(x,z,y,r,col=china):
    spin(col,x,z,y,[(r*.474,0),(r*.55,r*.107),(r*.923,r*.55),(r,.691*r),(.933*r,.682*r),(.738*r,.402*r),(.337*r,.206*r)],22)
    ring(indigo if col==china else amber,x,z,y+.689*r,r*.981,.003,22,5)
def jar(x,z,y,h,r):
    spin(ft,x,z,y,[(.624*r,0),(.659*r,.032*h),(.891*r,.346*h),(r,.707*h),(.956*r,.826*h),(.726*r,.966*h),(.771*r,h),(.644*r,h),(.633*r,h*.913)],25)
    ring(darkclay,x,z,y+h*.766,.988*r,.008,29,7)
    cyl(coal,x,z,y+h*.943,r*.636,.008,24)
def hearthkettle(x,z,y,r=.139):
    spin(copperpot,x,z,y,[(r*.826,0),(r*.863,.012),(r,.071),(r,.091),(.786*r,.163),(r*.604,.17)],28)
    ring(brass,x,z,y+.159,.091,.006,31)
    cyl(oxide,x,z,y+.174,.088,.019,21)
    ellipse(black,x,z,y+.191,.023,.029,.017,n=11,steps=6)
    tube(iron,[(x+.121*cos(j*pi/23),z,y+.14+.174*sin(j*pi/23)) for j in range(24)],.008,8)
    rod(walnut,(x-.07,z,y+.312),(x+.07,z,y+.312),.014,11)
    tube(oxide,[(x-.111,z,y+.057),(x-.168,z,y+.073),(x-.193,z,y+.117),(x-.208,z,y+.18),(x-.233,z,y+.196)],.019,10)
    ring(brass,x-.235,z,y+.196,.021,.004,12,5,(0,H-.481,0))
def stool(x,z,y,w,d,h):
    for s in [-1,1]:
        for t in [-1,1]:batten(nut,(x+s*w*.411,z+t*d*.377,y+.016),(x+s*w*.329,z+t*d*.29,y+h),.047,.056)
        box(wood,x,z+s*d*.321,y+h*.71,w*.677,.032,.058)
    for j in [-1,1]:box(wood,x,z+j*d*.247,y+h,w,d*.49,.047,.005)

begin('kang28','辽西 · 炕沿与小方桌')
box(soil,0,0,.312,2.71,1.863,.624,.021,seg=2)
for j in range(4):
    for i in range(11):
        x=(i-5)*.238+.066*(j%2)
        box(darkclay if i%4 else ash,x,.933,.066+.133*j,.237,.047,.131,.004,s=.847+.038*((j+i)%6))
for s in [-1,1]:
    box(woodsmoke,0,.921*s,.59,2.811,.116,.154,.013,seg=2)
    box(nut,1.361*s,0,.596,.091,1.874,.144,.006)
    for k in range(7):
        box(darkclay,1.354*s,(k-3)*.243,.126,.074,.237,.234,.005,s=.891+.12*sin(4*k))
box(cork,0,0,.632,2.697,1.83,.023,.004)
# Raised woven texture, mat selvedges and old repairs.
for i in range(91):box(matdark if i%7==1 else rush,0,(i-45)*.0198,.661,2.655,.0188,.017,.002,s=.86+.216*rng.random())
for i in range(24):
    x=(i-11.5)*.111
    box(cord,x,0,.671,.004,1.812,.004,0)
for s in [-1,1]:
    box(nut,1.344*s,0,.677,.042,1.903,.032,.004)
    box(nut,0,.913*s,.674,2.708,.042,.047,.007)
for j in range(4):
    h=.709+j*.087
    cloth([sheet,fabric,spoolgreen,undyed][j],-.839,-.363,h,.88,.787,.111,j)
    for s in [-1,1]:
        box(undyed if j<2 else fabric,-.842+s*.338,-.351,h+.036,.023,.568,.028,.004)
cloth(cotton,-.863,-.392,1.071,.564,.329,.139,6)
for j in range(2):
    x=-.294+.684*j
    cloth(fabric if j==0 else celadon,x,-.637,.696,.631,.343,.131,j)
    cloth(undyed,x+.141,-.622,.766,.316,.322,.097,j+1)
stool(.647,.179,.679,.882,.612,.287)
for x in [.452,.591]:
    for j in range(2):dish(x,.188,.994+.039*j,.073)
hearthkettle(.881,.076,.99)
for j in [0,1]:
    box(bamboo,.581,.39+j*.016,1.001,.233,.009,.01,.001,(0,0,.146))
box(paper,.838,.326,.994,.147,.081,.004,.001,(0,0,-.217))
for a in range(4):box(shadow,.822+a*.022,.327,.9966,.003,.04,.001,0)
cyl(burnt,-.974,.503,.781,.088,.568,16,(0,H,0))
for j in range(3):cyl(walnut,-1.18+j*.211,.504,.783,.097,.036,18,(0,H,0))
finish(15)

begin('stove28','辽西 · 连炕柴灶')
box(soil,-.06,-.044,.406,1.354,.789,.795,.033,seg=2)
box(ash,-.04,-.027,.817,1.449,.908,.107,.022,seg=2)
for i in range(4):
    for j in range(7):
        if i<3 and j in (2,3):continue
        box(darkclay if i==0 else soil,-.061+(j-3)*.187,.349,.111+i*.177,.185,.061,.176,.004,s=.847+.174*rng.random())
box(mouth,-.164,.381,.279,.365,.032,.498)
box(burnt,-.171,.424,.426,.421,.072,.129,.007)
for j in range(5):
    x=-.291+.061*j
    rod(burnt if j<3 else woodsmoke,(x,.41,.142),(x+.052*sin(j*.91),.824+.163*sin(j),.027),.036,9)
for s in [-1,1]:
    box(woodsmoke,-.169+s*.227,.396,.211,.049,.076,.393)
    rod(iron,(.462,.421,.688),(.508,.581,.322),.011)
    tube(iron,[(.422,.393,.684),(.449,.414,.727),(.477,.414,.723),(.493,.409,.687)],.012)
for x in [-.277,.078]:
    cyl(iron,x,-.117,.886,.029,.108,13)
spin(clinker,-.24,-.022,.866,[(.217,-.074),(.28,-.004),(.357,.062),(.383,.098),(.393,.12),(.381,.139),(.283,.016),(.234,.002)],36)
ring(iron,-.241,-.022,.989,.392,.012,39,8)
spin(wood,-.24,-.022,.969,[(.368,.004),(.371,.043),(.29,.116),(.167,.141),(.087,.148)],31)
for i in range(7):
    z=i*.044-.133
    box(bark,-.24,z,1.114,.26-.009*abs(i-3),.042,.016,.002)
box(nut,-.24,-.02,1.159,.19,.058,.074,.007)
hearthkettle(.377,-.048,.872)
for i in range(6):dish(.367,.221,.877+i*.027,.099,stoneware)
box(soil,-.546,-.341,.637,.327,.312,1.274,.018)
cyl(clinker,-.556,-.34,1.917,.104,1.412,22)
for j in range(3):cyl(oxide,-.556,-.34,1.324+j*.58,.113,.048,24)
for s in [-1,1]:
    ring(bent,-.252+.324*s,.026,1.015,.047,.012,16,5,(0,H,0))
jar(.864,-.074,0,.721,.242)
box(bark,.871,-.093,.687,.421,.112,.032,.003,(0,0,.743))
spoon=mat('木勺',0xa67847,.81,0,1)
ellipse(spoon,.883,-.146,.678,.082,.073,.049,n=14,steps=7)
rod(spoon,(.883,-.146,.697),(1.016,.111,.944),.016,9)
finish(16)
begin('sewing28','辽西 · 针线筐与补鞋铺')
desk_base(1.637,.719,.799)
# Lasts, toe caps, awls and a pair of repaired cloth shoes
for x in [-.591,-.431]:
    for j in range(3):
        spin(oak if j==0 else linen,x,.081,.808+j*.014,[(.046,0),(.052,.007),(.053,.015)],17,(0,0,.132),2.193)
    spin(leather,x,.093,.851,[(.054,.001),(.053,.034),(.046,.053),(.038,.059)],19,(0,0,.132),2.012)
    spin(blue,x,.018,.873,[(.047,0),(.048,.042),(.043,.074),(.033,.083),(.029,.071),(.03,.039)],20,(0,0,.132),1.55)
    cyl(shadow,x,.015,.94,.026,.008,12)
    for j in range(12):
        a=j*tau/12
        cyl(undyed,x+.053*cos(a),.082+.112*sin(a),.849,.003,.004,6)
for x in [-.116,.181,.324]:
    rod(steel,(x,.05,.823),(x-.031,.278,.83),.0038,8)
    ellipse(nut,x-.057,.269,.833,.019,.064,.021,(0,0,.339),n=11,steps=5)
for i in range(4):
    x=-.243+i*.107;z=-.147
    for h in [.819,.91]:cyl(nut,x,z,h,.043,.014,16)
    cyl([linen,red,blue,undyed][i],x,z,.866,.036,.078,15)
    cyl(iron,x,z,.936,.014,.022,10)
for j in range(9):
    s=.012*j
    box(leather,.586,.018,.832+s,.284,.411,.021,.006,(0,0,.024*j))
cloth(fabric,.588,.044,.946,.347,.364,.048,2)
for x in [-.661,.621]:
    box(nut,x,-.277,1.246,.064,.049,.893)
for j in range(5):
    x=-.424+.206*j
    rod(steel,(x,-.268,1.427),(x,-.192,1.426),.013)
    ring(iron,x,-.201,1.357,.078,.014,25,5,(H,0,0))
    if j%2==0:
        tube(twist,[(x-.04,-.209,1.29),(x-.049,-.177,1.032),(x+.021,-.137,.877)],.009)
        ellipse(nut,x,-.147,.937,.026,.031,.129,n=11,steps=5)
box(walnut,-.03,-.284,1.428,1.431,.056,.119)
for x in [-.472,.328]:
    cloth(cotton,x,.006,.083,.548,.429,.247,4)
finish(15)

# Magneto telephone detail for a field communications detachment.
bakelite=mat('听筒 · 胶木',0x232322,.344,.15)
textile=mat('布包线',0x474039,.97,0,2)
army=mat('军绿箱皮',0x555539,.863,.12)
tagwhite=mat('布标',0xe3d8be,.93)
def drum(x,z,y,R,half):
    cyl(ink,x,z,y,.42*R,half*1.9,26,(0,H,0))
    for j in range(7):
        cyl(textile,x,z,y,R*(.482+.037*j),half*(2.111-.057*j),30,(0,H,0))
    for j in range(27):
        t=(j-13)*half*.0672
        ring(wire,x+t,z,y,R*.721,.009,19,6,(0,H,0))
    for s in [-1,1]:
        X=x+s*half
        cyl(army,X,z,y,R,.024,32,(0,H,0))
        ring(iron,X,z,y,R,.014,31,6,(0,H,0))
        cyl(oxide,X+s*.028,z,y,R*.243,.06,21,(0,H,0))
        for j in range(6):
            t=tau*j/6
            cyl(ink,X+s*.016,z+R*.727*cos(t),y+R*.727*sin(t),R*.087,.008,14,(0,H,0))
            cyl(ferrule,X+s*.023,z+R*.378*cos(t),y+R*.378*sin(t),R*.037,.012,7,(0,H,0))
    cyl(iron,x,z,y,R*.116,half*2+.251,15,(0,H,0))
    batten(iron,(x+half+.122,z,y),(x+half+.122,z+.183,y+.007),.022,.034)
    cyl(oak,x+half+.163,z+.179,y+.005,.022,.094,11,(0,H,0))
begin('reelcart28','塔山 · 背架线盘与修线包')
drum(0,.056,.427,.321,.189)
for s in [-1,1]:
    x=.264*s
    for j in [-1,1]:
        batten(iron,(x,j*.262,.054),(x,.06,.436),.057)
    box(woodsmoke,x,.011,.041,.094,.631,.081)
    batten(army,(x,-.269,.044),(x,-.362,.874),.041,.058)
    box(iron,x,.056,.433,.089,.119,.094)
    box(army,x,-.366,.842,.073,.084,.129)
    tube(leather,[(x,-.387,.832),(x*.627,-.466,.728),(x*.732,-.561,.521),(x*.94,-.549,.317),(x,-.313,.105)],.027,7)
for h in [.143,.681,.817]:box(nut,0,-.251-h*.108,h,.574,.059,.084)
tube(iron,[(-.267,-.349,.827),(-.226,-.37,.934),(.223,-.37,.934),(.269,-.349,.825)],.025)
box(leather,-.116,-.399,.179,.354,.166,.231,.033,seg=2)
box(gum,-.116,-.431,.237,.369,.133,.146,.014,seg=2)
for x in [-.224,.023]:
    box(bent,x,-.497,.216,.051,.017,.068)
    box(umber,x,-.508,.213,.023,.011,.047)
finish(19)

def telephone(x,z,y):
    box(army,x,z,y+.128,.406,.23,.256,.012,seg=2)
    box(iron,x,z,y+.242,.409,.244,.029,.006)
    box(army,x,z-.129,y+.361,.406,.033,.209,.008,(-.169,0,0))
    box(shadow,x,z-.111,y+.362,.333,.018,.14,.004,(-.169,0,0))
    box(paper,x,z-.096,y+.364,.308,.012,.126,.002,(-.169,0,0))
    for i in range(5):
        box(ink,x,z-.083-i*.0031,y+.322+.019*i,.166+.044*(i%2),.001,.003,0)
    for a in [-1,1]:
        X=x+a*.167
        for h in [.027,.218]:box(iron,X,z+.115,y+h,.062,.017,.036,.003)
        box(iron,X,z+.119,y+.123,.015,.012,.192)
        cyl(brass,X,z+.138,y+.161,.011,.027,8,(H,0,0))
        cyl(steel,X,z+.044,y+.283,.029,.08,13)
        cyl(bronzed,X,z-.03,y+.288,.022,.069,11)
    box(iron,x,z+.139,y+.164,.153,.009,.081,.003)
    box(brass,x,z+.146,y+.165,.129,.007,.063,.005)
    for j in range(4):box(ink,x,z+.151,y+.143+.012*j,.098-j*.012,.002,.003,0)
    for i in range(8):box(ink,x-.059+i*.017,z+.119,y+.084,.008,.008,.016)
    cyl(iron,x+.229,z+.033,y+.119,.027,.079,14,(0,H,0))
    rod(steel,(x+.261,z+.033,y+.122),(x+.261,z+.098,y+.15),.008)
    cyl(walnut,x+.285,z+.098,y+.152,.012,.068,12,(0,H,0))
def receiver(x,z,y):
    tube(bakelite,[(x-.158,z,y-.016),(x-.12,z,y+.021),(x-.072,z,y+.039),(x+.074,z,y+.039),(x+.118,z,y+.021),(x+.164,z,y-.016)],.023,16,True)
    for s in [-1,1]:
        X=x+s*.158
        spin(bakelite,X,z,y-.038,[(.059,0),(.06,.018),(.049,.031),(.043,.076),(.037,.094)],20,(0,-.179*s,0))
        ring(iron,X,z,y-.026,.057,.004,22,6)
        for j in range(8):
            t=tau*j/8
            cyl(coal,X+.034*cos(t),z+.034*sin(t),y-.039,.004,.004,6)
begin('exchange28','通信班 · 交换机和线路札记')
desk_base(1.894,.841,.878)
telephone(.497,-.033,.878)
receiver(.437,.271,.931)
tube(wire,[(.618,.259,.954),(.704,.288,.918),(.732,.27,.913),(.755,.17,.888),(.689,.148,.881),(.599,.114,.889),(.57,.078,1.169)],.008)
box(oak,-.328,-.196,1.208,.833,.301,.657,.012)
box(army,-.328,-.039,1.235,.761,.029,.516,.007)
for i in range(8):
    x=-.641+i*.089
    box(tagwhite,x,-.017,1.421,.076,.007,.078,.002)
    box(gum,x,-.012,1.421,.049,.004,.005)
    for j in [0,1,2]:
        y=1.334-.112*j
        cyl(black,x,-.006,y,.025,.045,15,(H,0,0))
        ring(brass,x,.019,y,.025,.003,17,5,(H,0,0))
    box(black,x,.008,1.039,.027,.034,.037)
    rod(bare,(x,.037,1.041),(x,.092,1.072),.006)
    ellipse(red if i%2 else black,x,.091,1.073,.01,.012,.012,n=9,steps=5)
for j in range(3):
    x=-.641+.178*j;X=x+.267
    y=1.331-(j%2)*.113
    for a in [x,X]:cyl(leather,a,.067,y,.017,.103,14,(H,0,0))
    tube([wire,oiled,cord][j],[(x,.117,y),(x-.02,.127,y-.084),(x+.04,.149,.945+j*.039),(X,.176,.944+j*.038),(X+.015,.124,1.157),(X,.118,y)],.009,7)
for j in range(2):paperbook(.033+.036*j,.277,.88+.025*j,.066*j,blue if j else celadon)
cup(-.741,.261,.882,1.23)
strapped_box(-.34,0,.02,.789,.512,.349)
for x in [.13,.49]:cloth(army,x,.046,.084,.377,.342,.248)
finish(15)

# Courtyard drying structures. Several ears share a single twist of their
# own husks. Kernel rings and split leaves are actual occluding surfaces.
def ear(x,z,y,S=1.,phase=0.,detail=0):
    sections=[(.008,0),(.026,.029),(.031,.062),(.031,.163),(.029,.197),(.018,.228),(.009,.246)]
    spin(maize,x,z,y,[(R*S,Y*S) for R,Y in sections],9)
    if detail:
        for i in range(8):
            h=.033+.023*i
            ring(kernel if (i+phase)%2 else maize,x,z,y+S*h,S*(.026+.003*sin(i*.424)),S*.0047,10,4)
    for i in range(3):
        t=i*2.094+phase
        p=[]
        for j in range(5):
            w=j*.25;r=.016+.033*math.sin(w*pi)
            u=.012*math.sin(w*pi)+.001
            h=.168+.127*w+.009*cos(t*3)
            for side in [-1,1]:
                p.append((S*(r*cos(t)+side*u*sin(t)),S*(r*sin(t)-side*u*cos(t)),S*h))
        mesh(p,[(2*j,2*j+1,2*j+3,2*j+2) for j in range(4)],raphia,(x,z,y))
begin('gold28','屯垛 · 串起来的秋苞米')
rod(bark,(-.861,0,0),(.861,0,0),.023)
for i in range(12):
    x=(i-5.5)*.134
    for j in range(2+i%2):
        Z=.007+.027*sin(i*1.677)
        v=-.267-j*.251+.016*sin(2*i)
        for t in [-1,1]:ear(x+.031*t,Z+.014*t,v,rng.uniform(.884,1.033),i*.82+t,.0 if j%2 else t==1 and i%3==0)
        rod(twist,(x,Z,v+.212),(x,Z*1.03,v+.291),.009,7)
    rod(woodsmoke,(x,.006,0),(x,.01,v+.187),.009,7)
    ring(cord,x,.005,0,.03,.006,12,4,(0,H,0))
finish(13)
begin('corncrib28','屯垛 · 架空苞米楼')
for x in [-1.216,-.416,.416,1.216]:
    for s in [-1,1]:
        z=.503*s
        box(oak,x,z,.491,.132,.138,.991,.009)
        box(ash,x,z,.132,.361,.343,.264,.024)
        spin(oxide,x,z,.473,[(.187,.008),(.171,.047),(.077,.084)],15)
        batten(nut,(x,z,.701),(x,z+.154*s,2.683),.102)
        box(oak,x,.017,.864,.086,1.481,.132,.009)
        box(woodsmoke,x,.018,2.569,.096,1.659,.113)
        for j in range(3):cyl(iron,x,z+s*(.114+j*.047),.879+j*.778,.014,.064,7,(H,0,0))
        batten(oak,(x,0,3.071),(x,s*.873,2.596),.087,.109)
    for j in [-1,1]:
        batten(bark,(x,.104*j,2.649),(x,.431*j,2.819),.034)
for s in [-1,1]:
    box(woodsmoke,0,.568*s,.861,2.849,.111,.149)
    for i in range(16):
        z=s*(i+.5)*.058
        box(oak,0,z,3.146-abs(z)*.511,2.918,.069,.058,.004,(-s*.459,0,0),s=.83+.229*rng.random())
    for j in range(5):
        h=.995+.368*j
        box(oak,0,(.581+.038*j)*s,h,2.654,.076,.046)
    for j in range(51):
        x=(j-25)*.05
        batten([bamboo,bark,wood][j%3],(x,.538*s,.916),(x,.719*s,2.587),.019,.021,.001)
    for j in range(21):box(bark,s*1.242,(j-10)*.054,1.798,.041,.022,1.648,.002)
    batten(wood,(-1.216,s*.586,1.063),(-.419,s*.711,2.377),.057)
    batten(wood,(1.215,s*.575,1.023),(.451,s*.701,2.417),.053)
for j in range(15):box(nut,0,(j-7)*.077,.925,2.54,.073,.074,.003)
box(woodsmoke,0,0,3.176,2.976,.161,.094,.006)
box(matdark,0,0,1.64,2.356,.888,1.323,.079)
for k in range(2):
    for j in range(12):
        for i in range(13):
            x=(i-6)*.175+.023*sin(i+j*3)
            z=(.441+.009*j)*(1 if k else -1)
            y=1.011+.107*j+rng.uniform(-.021,.029)
            if j>10 and i%4==0:continue
            a=.233*sin(i*3.1+j*.919)
            rod([maize,kernel,wheat][(i+j+k)%3],(x-.079,z,y-.087*a),(x+.081,z+.004,y+.078*a),.051,7)
for s in [-1,1]:
    batten(woodsmoke,(.163*s,1.562,.027),(.163*s,.548,1.579),.054,.077)
for j in range(5):
    box(wood,0,1.477-j*.191,.207+.291*j,.437,.081,.063,.004,(-.513,0,0))
finish(14)
begin('fuel28','灶房 · 劈柴堆')
for s in [-1,1]:
    for t in [-1,1]:cyl(woodsmoke,s*.859,t*.267,.682,.047,1.367,10)
    box(oak,0,s*.241,.095,1.822,.131,.113)
for j in range(7):
    for i in range(10-(j>4)):
        x=(i-4.5)*.156+.041*(j%2)+rng.uniform(-.014,.014)
        y=.224+.143*j+rng.uniform(-.018,.018)
        z=rng.uniform(-.059,.038)
        r=.074+rng.random()*.016
        length=rng.uniform(.513,.671)
        cyl([woodsmoke,oak,umber,bark][(i+3*j)%4],x,z,y,r,length,8,(H,0,0))
        for s in [-1,1]:
            cyl(spruce,x,z+length*.501*s,y,r*.897,.011,8,(H,0,0))
            rod(woodsmoke,(x,z+length*.511*s,y),(x+.032,z+length*.511*s,y+.041),.003,4)
for i in range(11):
    z=(i-5)*.062
    box(bark,0,z,1.267,1.877,.061,.074,.004,(-.174,0,0))
finish(14)
