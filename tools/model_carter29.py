# Huaibei. The wheel is modelled at the origin; the moving frame shares
# its bearing height, 447 mm above the ground.
ash=mat('杨木 · 旧车把',0xa2764a,.821,0,1)
tea=mat('槐木 · 榫眼',0x755135,.826,0,1)
rim=mat('轮缘 · 榆木',0x93613b,.778,0,1)
ironhoop=mat('铁箍',0x524b41,.661,.54)
rust=mat('锈迹',0x79503c,.847,.423)
lighter=mat('磨亮的轴颈',0xc0a477,.452,.776)
oilblack=mat('黑漆',0x2a2926,.719,.173)
twine=mat('麻绳',0xb79452,.914,0,2)
stripe=mat('半截红布 · 票签',0xbb3225,.876,0,2)
redold=mat('红布 · 旧折痕',0x86251b,.91,0,2)
indigo=mat('夜青棉被',0x3c5366,.937,0,2)
mist=mat('白布',0xe0cfab,.94,0,2)
belt=mat('黑布带',0x49433e,.819,0,2)
sack=mat('粗粮包',0xb09061,.914,0,2)
def axle(m,x,z,y,r,l,n=16):cyl(m,x,z,y,r,l,n,(0,H,0))
def spoked(x,z,y):
    # Iron tyre, six hand-cut felloes, tenons, pins, hub and keys.
    spin(ironhoop,x,z,y,[(.421,-.038),(.442,-.037),(.447,-.031),(.447,.031),(.442,.037),(.421,.038),(.421,-.038)],72,(0,H,0),cap=False)
    for j in range(8):
        arc=tau/8
        for k in range(9):
            a=arc*(j+k/9)+.002;b=arc*(j+(k+1)/9)-.002
            t=(a+b)*.5
            R=.394
            box([tea,ash,rim][(j*5)%3],x,z+R*sin(t),y+R*cos(t),.078,.0364,.067,.0019,(-t,0,0),s=.89+j*.013)
        A=(j+.68)*arc
        for h in [-1,1]:
            axle(iron,x+.039*h,z+.396*sin(A),y+.396*cos(A),.009,.014,7)
    for j in range(16):
        t=(j+.292)*tau/16
        side=1 if j%2 else -1
        v=(x+.036*side,z+.078*sin(t),y+.078*cos(t))
        w=(x+.008*side,z+.397*sin(t),y+.397*cos(t))
        batten(tea if j%3 else ash,v,w,.031,.046,.006)
        box(rim,x+.023*side,z+.129*sin(t),y+.129*cos(t),.052,.054,.069,.006,(-t,0,0))
    spin(tea,x,z,y,[(r,s) for r,s in [(.041,-.158),(.078,-.15),(.094,-.118),(.096,-.063),(.113,-.047),(.116,.044),(.094,.061),(.092,.126),(.073,.154),(.044,.159)]],32,(0,H,0))
    for side in [-1,1]:
        for t in [.079,.121]:
            axle(ironhoop,x+side*t,z,y,.098,.019,27)
            ring(lighter,x+side*(t+.011),z,y,.091,.004,24,6,(0,H,0))
        axle(oilblack,x+side*.146,z,y,.079,.03,26)
        axle(iron,x+side*.171,z,y,.054,.034,23)
        for i in range(7):
            t=tau*i/7
            axle(steel,x+side*.166,z+.062*sin(t),y+.062*cos(t),.008,.013,7)
begin('rim29','铁箍木轮 · 分榫与轴瓦')
spoked(0,0,0)
finish(17)
def twineGrip(x,z,y,a,sign):
    rod(tea,(x,z,y),(x+.076*sign,z-.463,y+.061),.0199,16)
    # Continuous helix over the shaft with a slightly polished grip.
    for j in range(3):
        tube([twine,belt,twine][j],[(x+.076*sign*i/98+.0203*cos(i*.927+2.094*j),z-.463*i/98,y+.061*i/98+.0203*sin(i*.927+2.094*j)) for i in range(99)],.0032,5)
    ellipse(ash,x+.083*sign,z-.476,y+.063,.027,.034,.027,n=15,steps=7)
begin('barrowframe29','支前独轮车 · 车床与双把')
axle(iron,0,0,0,.041,.513,24)
for s in [-1,1]:
    x=s*.198
    for k in [-1,1]:
        z=k*.612
        batten(tea,(x,0,-.041),(x,z,.034),.087,.091,.006)
        batten(rim,(x,.616*k,.036),(x,.304*k,.446),.056,.064,.006)
        batten(ash,(x,.316*k,.451),(x,.182*k,.532),.053,.059,.004)
        batten(tea,(x,.35*k,.044),(s*.541,.451*k,.093),.048,.072,.004)
        for j in range(6):
            u=s*(.222+.058*j)
            box(tea,u,z,.084,.073,.078,.061)
        box(ash,s*.374,z,.152,.429,.048,.124,.006)
        box(ironhoop,s*.554,z,.151,.043,.061,.138)
        axle(lighter,s*.577,z,.144,.021,.026,9)
    box(ash,x,-.009,.533,.056,.401,.064,.007)
    box(ash,x,0,.401,.041,.627,.061,.007)
    box(ironhoop,s*.204,.003,-.011,.074,.177,.126,.011)
    axle(iron,s*.246,0,0,.059,.043,16)
    axle(lighter,s*.268,0,0,.044,.017,13)
    cyl(iron,s*.271,0,-.002,.011,.141,9,(.177,0,0))
    ring(steel,s*.271,-.013,.071,.023,.004,12,5,(0,H,0))
    for j in range(5):
        box([ash,rim,tea][j%3],s*(.229+j*.075),-.008,.114,.071,1.246,.031,.003)
    box(tea,.574*s,-.012,.162,.039,1.281,.137,.007)
    for k in [-1,0,1]:
        z=.457*k
        batten(ash,(x,0,-.047),(s*.517,z,.071),.066,.059)
        for j in range(3):axle(iron,.598*s,z+.053*j,.164,.012,.018,7)
        box(oxide,.569*s,z,.151,.065,.039,.179)
    # The forward stop, handles, thole pins and leather sling.
    batten(tea,(x,.57,.047),(.214*s,.767,.432),.063,.071)
    batten(rim,(x,-.183,-.008),(.264*s,-.84,.248),.074,.081)
    twineGrip(.264*s,-.84,.248,0,s)
    for j in range(2):
        ring(steel,.198*s,-.443-j*.044,.236,.042,.009,19,6,(H+.543,0,.194*s))
    tube(iron,[(.554*s,-.569,.221),(.583*s,-.577,.304),(.611*s,-.611,.311),(.612*s,-.646,.274)],.013,9)
    for k in [-1,1]:
        ring(iron,.583*s,.469*k,.212,.042,.006,19,6,(0,H,0))
box(ash,0,.774,.436,.482,.059,.076,.008)
for j in range(4):box(tea,0,-.166+.103*j,.568,.454,.095,.033,.003)
finish(16)
begin('stands29','独轮车 · 活支脚与铁皮包头')
for s in [-1,1]:
    batten(tea,(s*.286,-.432,.075),(s*.464,-.751,-.391),.052,.065,.005)
    box(ironhoop,s*.464,-.755,-.398,.079,.084,.097,.005)
    batten(iron,(s*.446,-.714,-.356),(s*.566,-.346,.155),.019,.026)
    axle(steel,s*.319,-.432,.069,.037,.068,10)
finish(10)


def knot(x,z,y,s):
    # Two torn lengths of red cloth sewn over a folded paper chit.
    for j in range(7):
        ring(redold if j%3==0 else stripe,x+j*.0022*s,z-.014*j,y+.0018*j,.029,.011,17,6,(H+.124,.12*s,0))
    ellipse(stripe,x+s*.021,z-.054,y-.048,.062,.057,.036,n=12,steps=8)
    for j in [-1,1]:
        X=x+.028*s+j*.034
        # Continuous two-sided selvedge. Stitch through adjacent rows.
        U=12;N=27;v=[];f=[]
        for i in range(N+1):
            t=i/N
            for k in range(U+1):
                u=2*k/U-1
                r=.0017*sin(i*1.79+k*2.28)
                hem=((k*7)%5)*.004*t**9
                d=t*(.264+j*.029)+hem
                a=.058+(t*.041)+.009*sin(t*6.06)
                v.append((X+.5*u*a+j*d*.117+.009*cos(t*4.52),z-.068+.026*sin(5.31*t+j)+.014*sin(6*u+1.47*t)+r,y-.049-d+.008*cos(3*u+4*t)))
                if k and i:
                    m=len(v)-1
                    f.append((m,m-U-1,m-U-2,m-1))
        mesh(v,f,stripe,(0,0,0),soft=True)
        mesh([(u,w+.0013,h) for u,w,h in v],[q[::-1] for q in f],redold,(0,0,0),soft=True)
        for k in [1,11]:
            tube(redold,[v[(U+1)*i+k] for i in range(N+1)],.0018,4)
    box(paper,x,z-.125,y+.008,.142,.01,.156,.003,(-.129,.083*s,0))
    for i in range(5):box(ink,x-.044+i*.018,z-.138,y+.017,.004,.005,.081-.017*(i%3))
    box(redold,x+.039,z-.141,y-.032,.023,.004,.022)
    box(stripe,x,z-.146,y+.058,.145,.008,.036)
for side,flagid,desc in [(-1,'grainflag29','左把 · 粮单'),(1,'homeflag29','右把 · 转送条')]:
    begin(flagid,desc)
    knot(.271*side,-.904,.261,side)
    finish(17)

def bundle(x,z,y,w,d,h,m,n,s):
    cloth(m,x,z,y+.017,w,d,h,n,.002)
    for side in [-1,1]:
        for k in range(10):
            X=x+side*.5*w
            box(twine,X,z+(k-4.5)*d*.086,y+.026,.009,d*.054,.011,.001)
    for i in range(3):
        box(tea,x+.057*(i-1),z,y+h*1.014,.018,.123,.003,0,(0,0,.015*i))
def binding(s,Z,h):
    for j in range(3):
        X=s*.41;z=Z+.017*j
        tube(twine if j!=1 else cord,[(s*.571,z,.166),(s*.638,z,.239),(s*.648,z+.016,h*.679),(s*.605,z,h-.068),(s*.554,z,h-.013),(s*.433,z,h+.011),(s*.305,z,h+.006),(s*.224,z,h-.037),(s*.189,z,h-.115),(s*.177,z,.239),(s*.223,z,.124)],.009,7)
    ring(twine,s*.61,Z,.207,.056,.013,15,5,(0,H,0))
    rope((s*.602,Z,.189),(s*.631,Z+.157,.063),.087,.023,.009,twine,11)
begin('ricepannier29','去程 · 绑紧的粮包')
for s in [-1,1]:
    for j in range(3):
        for k in [-1,1]:
            bundle(s*(.421+.009*sin(j)),.266*k,.159+j*.161,.459,.578,.19,[sack,canvas,ivory][(j+int(k==1))%3],j+s*k,s)
    for z in [-.416,-.143,.121,.394]:binding(s,z,.661)
    for b in [-1,1]:
        rope((s*.593,-.497*b,.219),(s*.62,.493*b,.626),-.034,.009,.013,cord,23)
finish(13)
begin('quiltload29','回程 · 被褥和绑腿')
for s in [-1,1]:
    for j in range(2):
        cloth(sack if j else canvas,s*.409,0,.189+j*.123,.429,1.052,.152,j+s)
    for j in range(2):
        x=.413*s;y=.541+j*.272
        ma=[indigo,mist,oiled,canvas][j+2*int(s==1)]
        radius=.168+.006*sin(j*1.827+s)
        spin(ma,x,-.036,y,[(radius*.796,-.484),(radius,-.423),(radius*1.027,.067),(radius*.962,.417),(radius*.849,.471)],27,(-H,0,0))
        for b in [-1,1]:
            Z=-.036+.468*b
            tube(mist if j else belt,[(x+(.026+.101*t/69)*cos(t*.326),Z,y+(.026+.104*t/69)*sin(t*.326)) for t in range(70)],.011,6)
            for z in [-.157*b,.253*b]:
                ring(twine,x,z,y,.166,.017,26,6,(H,0,0))
    for z in [-.311,.253]:binding(s,z,.968)
    cloth(mist,x,-.033,.957,.369,.423,.096,1,.014)
    for j in range(4):
        box(belt,x-.047+.033*j,-.021,1.05,.022,.323,.014,.004,(.01,.019,.043*j))
finish(13)
begin('cases29','箱笼 · 药品和铺盖')
for s in [-1,1]:
    strapped_box(s*.398,.07,.151,.396,.898,.311,oak)
    cloth(canvas,s*.411,.016,.483,.428,.922,.134,2)
    strapped_box(s*.404,-.229,.573,.372,.346,.249,tea)
    cloth(oiled,s*.414,.207,.612,.399,.319,.153,3)
    for z,h in [(-.274,.816),(.188,.739)]:binding(s,z,h)
    box(ivory,s*.612,.134,.319,.009,.257,.143,.004)
    box(rust,s*.621,.127,.331,.012,.141,.016)
    for i in range(3):box(ink,s*.621,.052+i*.066,.288,.009,.031,.011)
finish(12)


begin('wheelsmith29','车木作坊 · 辋圈量规和上箍台')
# Mortised trestle with a turned wheel hanging in its wooden cradle.
for s in [-1,1]:
    x=.677*s
    for a in [-1,1]:
        lo=(x,.486*a,.048);hi=(x,.194*a,1.081)
        batten(tea,lo,hi,.104,.112,.007)
        box(ironhoop,*lo,.126,.131,.094,.007)
        box(ash,x,.313*a,.476,.131,.107,.096,.008)
        box(ironhoop,x,.315*a,.465,.156,.114,.044,.004)
    box(ash,x,0,.733,.154,.711,.143,.008)
    box(rim,x,0,.355,.061,.931,.079)
    for k in [-1,1]:axle(steel,x+s*.083,.275*k,.735,.019,.023,8)
    box(tea,0,.326*s,.732,1.667,.121,.136,.004)
    box(tea,0,.211*s,1.068,1.662,.167,.123,.007)
    box(ironhoop,0,.203*s,1.134,.483,.181,.014,.004)
    for j in [-1,1]:
        cyl(lighter,j*.183,.231*s,1.145,.019,.019,7)
    for j in range(3):batten(ash,(s*.446,-.478+.047*j,.714),(s*.803,-.374+.047*j,.788),.047,.039)
axle(iron,0,0,.993,.041,1.713,24)
for x in [-.72,.72]:
    box(ash,x,0,.987,.214,.218,.194,.011)
    axle(ironhoop,x,0,.993,.084,.251,18)
    axle(lighter,x,0,.996,.036,.283,16)
spoked(0,0,.993)
for j in range(3):ring(ironhoop,.381,-.306+j*.032,.362,.316,.021,47,7,(H,0,0))
for x in [-.313,.336,.522]:cyl(iron,x,.24,1.207,.022,.211,14)
finish(11)
begin('stockwheels29','车队 · 备用辋与轴销')
for s in [-1,1]:
    z=.347*s
    box(tea,0,z,.076,1.081,.113,.156,.004)
    for a in [-1,1]:
        box(ash,.396*a,z,.452,.086,.102,.911,.004)
        box(ironhoop,.396*a,z,.837,.093,.118,.058)
    box(ash,0,z,.264,1.012,.081,.074)
for j in range(3):
    x=.272*(j-1)
    wheel(x,0,.591,.438,14,[rim,tea,ash][j],.951)
    for s in [-1,1]:
        ring(twine,x+.012*s,.323,.315,.068,.009,23,6,(0,H,0))
for s in [-1,1]:
    box(tea,s*.411,0,.131,.103,1.091,.116,.006)
    for j in range(3):
        cyl(iron,s*.397,.525,.206+.037*j,.017,.113,8,(0,H,0))
    rope((s*.394,-.313,.91),(s*.391,.343,.871),.186,.029,.013,twine,14)
finish(13)
begin('planes29','轮匠 · 斧凿刨台与木屑')
desk_base(1.876,.816,.754,True)
for i in range(6):
    x=-.631+.091*i
    for k in range(5):
        box(tea if k%2 else ash,x,.036,.81+.047*k,.073,.631,.045,.005,(0,.012*k,-.16+.048*i))
    for z in [-.216,.24]:
        tube(twine,[(x-.041,z,.764),(x-.043,z,.999),(x-.032,z,1.031),(x+.041,z,1.033),(x+.047,z,.984),(x+.038,z,.767)],.007,6)
for i in range(3):
    z=.222*i-.231
    box(tea,.229,z,.811,.445,.147,.103,.011,seg=2)
    box(iron,.209,z,.862,.071,.123,.137,.003,(0,-.411,0))
    box(lighter,.194,z,.914,.008,.115,.026,.001,(0,-.431,0))
    cyl(wood,.358,z,.89,.031,.116,15)
    ellipse(ash,.354,z,.953,.054,.053,.042,n=14,steps=6)
    cyl(ash,.069,z,.916,.019,.348,12,(H,0,0))
for j in range(64):
    a=rng.random()*tau
    x=.599+.201*cos(a*j)*rng.random()
    z=.344*sin(a)
    tube(ash if j%2 else edge,[(x+.043*cos(a+i*.591),z+.037*sin(a+i*.591),.769+.006*i+.006*cos(a+i)) for i in range(14)],.006,4)
for j in range(8):
    x=-.774+j*.057
    rod(iron,(x,-.31,.835),(x-.113,-.286,1.171),.014,8)
    rod(tea,(x-.096,-.291,1.112),(x-.139,-.28,1.245),.028,12)
box(tea,-.572,-.332,.795,.566,.126,.121,.003)
finish(12)
