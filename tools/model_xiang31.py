# Changsha street trades. All stock rests on its own work surface.
soot=mat("熏黑的陶胎",0x342b26,.61)
copper=mat("红铜",0x9d6941,.4,.79)
umbertea=mat("姜汤",0x733414,.19)
tuber=mat("老姜皮",0xbb8043,.93)
slice31=mat("切开姜片",0xe7bc6d,.87)
tile=mat("青灰旧砖",0x696664,.954)
line=mat("灰缝",0xa39983,.94)
def bench31(w,d,h):
    for s in [-1,1]:
        x=s*(w*.5-.144)
        for a in [-1,1]:
            z=a*(d*.5-.121)
            box(oak,x,z,(h-.045)*.5,.085,.091,h-.045,.006,seg=2)
            box(wood,x,z,.054,.088,.095,.108,.006)
            batten(walnut,(x,z,h-.316),(x-s*.22,z,h-.093),.051)
        for y in [.186,h-.151]:box(walnut,x,0,y,.064,d-.11,.09,.003)
        box(wood,0,z*s,h-.112,w-.135,.067,.101,.005)
        boltline(iron,-w*.5+.152,w*.5-.152,z*s+.038*s,h-.116,6,.008)
    for i in range(4):
        box(wood if i%2 else oak,0,(i-1.5)*d/4,h-.033,w,d/4-.003,.066,.005,s=.926+.15*rng.random(),seg=2)
    for i in range(3):box(oak,0,(i-1)*.151,.252,w-.174,.149,.043,.002)
def ladle31(x,z,y):
    spin(bamboo,x,z,y,[(.022,0),(.06,.018),(.08,.038),(.088,.077),(.079,.076),(.069,.039),(.048,.022),(.011,.009)],23,sy=.824)
    batten(bamboo,(x+.071,z,y+.063),(x+.355,z-.028,y+.086),.042,.02,.006)
    rod(iron,(x+.085,z,y+.055),(x+.085,z,y+.079),.007)
begin('ginger31','白沙街 · 切姜小案与瓦灶')
bench31(1.848,.936,.731)
x=-.543;z=-.088;B=.732
for j in range(4):
    for i in range(16):
        if j in [1,2] and 2<i<6:continue
        a=i*tau/16+(.05 if j%2 else 0)
        box(rose if (i+j)%3 else redbrick,x+.204*cos(a),z+.204*sin(a),B+.047+.096*j,.079,.101,.094,.008,(0,0,a),s=.66+.26*rng.random())
cyl(soot,x,z,B+.177,.167,.342,32)
for h in [.051,.338]:ring(iron,x,z,B+h,.248,.009,41,6)
for i in range(7):
    ellipse(burnt,x+.027*(i-3),z+.175+.026*cos(i*4),B+.124,.022,.053,.023,n=8,steps=4)
    if i%2:ellipse(bronzed,x+.027*(i-3),z+.205,B+.131,.019,.027,.013,n=10,steps=4)
spin(soot,x,z,B+.364,[(.148,0),(.163,.022),(.212,.126),(.216,.194),(.194,.237),(.199,.261),(.175,.267),(.163,.233)],51)
ring(copper,x,z,B+.617,.198,.006,51,7)
cyl(umbertea,x,z,B+.588,.179,.004,39)
for s in [-1,1]:
    ring(soot,x+s*.228,z,B+.522,.068,.018,27,6,None,.879,1.24)
for j in range(15):
    a=j*2.39;r=.135*(j/15)**.5
    ellipse(slice31,x+r*cos(a),z+r*sin(a),B+.593,.026,.009,.004,(0,.062,a),13,4)
box(edge,.463,.132,B+.025,.737,.439,.053,.014,(0,0,.035),seg=3)
for j in range(4):
    X=.204+.121*j;Z=.082+.068*cos(j*1.581)
    for i in range(4):
        a=i*1.571+j
        ellipse(tuber,X+.046*cos(a),Z+.043*sin(a),B+.077+.017*i,.061,.034,.031,(.07,.071,a),16,7)
        ellipse(slice31,X+.093*cos(a),Z+.081*sin(a),B+.077+.017*i,.015,.022,.019,(0,0,a),11,5)
for j in range(9):ellipse(slice31,.258+.023*j,.283,B+.063,.031,.024,.007,(0,.22,.3),14,6)
box(steel,.68,.229,B+.065,.192,.102,.008,.002,(0,.022,-.362))
rod(walnut,(.709,.163,B+.074),(.843,.101,B+.076),.022,14)
for i in range(4):cup(.678-.143*i,-.278,B,.978)
ladle31(-.715,.295,B)
for i in range(7):rod(oak,(-.683,-.164+i*.05,.309),(.61-.04*sin(i),-.164+i*.049,.294),.027,9)
finish(15)
begin('brickwork31','旧城墙 · 城砖、灰斗和小抹子')
bench31(1.986,.927,.652)
for l in range(2):
    for i in range(4):box(tile,-.549+.351*i,-.019,.359+.171*l,.345,.316,.165,.009,(.001,.003,.028*sin(i*l)),s=.83+rng.random()*.34)
for j in range(2):
    for i in range(3):
        for l in range(1+int(i!=2 and j==0)):
            X=-.773+i*.365;Z=-.226+j*.278
            box(tile if j==0 else ash,X,Z,.731+.153*l,.348,.244,.151,.012,(0,0,.013*sin(2*i+j)),s=.75+.323*rng.random(),seg=2)
            if l==1 or i==2 or j:
                box(line,X,Z,.807+.153*l,.259,.039,.003,.001)
                for m in range(6):
                    for u in [-1,1]:
                        box(coal,X+(m-2.5)*.037,Z+u*.005,.809+.153*l,.021,.003,.002,.0003,(0,0,.328*sin(i+j*m)))
                    box(coal,X+(m-2.5)*.037,Z,.81+.153*l,.003,.026,.002,.0002)
for s in [-1,1]:
    box(walnut,.545+s*.296,-.132,.769,.033,.436,.214,.004,(0,.261*s,0))
    box(wood,.545,-.132+s*.203,.771,.608,.037,.217,.004,(-.254*s,0,0))
box(ash,.545,-.132,.741,.526,.354,.136)
for i in range(43):
    a=i*2.4;r=.149*sqrt(rng.random())
    ellipse(line,.545+1.39*r*cos(a),-.132+r*sin(a),.808,.064,.051,.04,(.16,.34,a),8,4)
box(steel,.468,.267,.665,.323,.149,.019,.004,(0,0,.071))
batten(iron,(.399,.273,.667),(.399,.273,.744),.019)
rod(oak,(.35,.274,.747),(.627,.287,.747),.023,18)
for j in range(3):box(bamboo,-.482,.313,.666+.016*j,.74,.04,.017,.002,(0,0,-.039*j))
finish(16)
begin('buckets31','担水行 · 水桶、扁担和葫芦瓢')
for s in [-1,1]:
    X=.628*s
    spin(walnut,X,0,.014,[(.264,0),(.261,.021),(.306,.624),(.279,.625),(.237,.076)],34)
    for i in range(22):
        a=i*tau/22
        batten(oak if i%3==0 else wood,(X+.261*cos(a),.261*sin(a),.023),(X+.308*cos(a),.308*sin(a),.62),.078,.024,.002)
    for j in range(4):
        r=.274+.014*j;h=.076+.167*j
        cyl(iron,X,0,h,r+.009,.037,36,cap=False)
        for i in range(12):
            a=tau*i/12+.133*j
            rod(steel,(X+r*cos(a),r*sin(a),h),(X+(r+.014)*cos(a),(r+.014)*sin(a),h),.007,8)
    cyl(jade if s<0 else umber,X,0,.448,.276,.014,31)
    for z in [-.292,.292]:
        box(walnut,X,z,.61,.089,.059,.168,.01)
        ring(iron,X,z,.695,.039,.01,21,8,(H,0,0))
        rope((X,z,.707),(X,0,1.386),.054,.013,.015,twist,25)
    tube(bamboo,[(X,.298*cos(j*pi/24),.686+.164*sin(j*pi/24)) for j in range(25)],.018,8)
    for j in range(7):ring(twist,X-.054+.017*j,0,1.373,.059,.011,16,6,(0,H,0))
for j in range(24):
    x=(j/12-1)*1.021;A=lambda u:1.452-.168*u*u
    batten(bamboo,(x,0,A(x)),(x+.0854,0,A(x+.0854)),.089,.049,.005)
box(oak,.021,.179,.187,.499,.435,.374,.006)
box(wood,.021,.179,.397,.564,.486,.058,.009)
ladle31(-.151,.231,.428)
finish(16)

begin('umbrella31','白沙街 · 半撑的纸伞、剖篾台和竹骨')
paperOil=mat('桐油纸红',0xb94121,.86)
paperSun=mat('金桂纸',0xde9850,.82)
bench31(1.866,1.005,.784)
# The skirt is laid out gore by gore, each pair of ribs stretches the
# paper into a gently faceted panel. Different grain across the folds.
x=-.258;z=-.038;Y=1.883
cyl(walnut,x,z,1.296,.019,1.232,27)
spin(walnut,x,z,.784,[(.104,0),(.116,.035),(.09,.063),(.036,.088),(.03,.107)],23)
for h,r in [(1.012,.038),(1.131,.043),(1.853,.041)]:
    cyl(oak,x,z,h,r,.073,28)
    for j in [-1,1]:ring(twist,x,z,h+j*.022,r,.005,22,6)
for i in range(28):
    a0=tau*i/28;a1=tau*(i+1)/28
    def gore(t,a):
        u=a0*(1-a)+a1*a
        r=.479*t-.023*sin(a*pi)*t
        return x+r*cos(u),z+.963*r*sin(u),Y-.611*t**1.286-.018*t*sin(a*pi)
    tube(bamboo,[gore(j/13,0)for j in range(14)],.0053,7)
    rod(nut,(x,z,1.114),gore(.59,0),.005,7)
    if i in [5,6,7,8,9]:continue
    for l in range(4):
        t0,t1=[(.036,.411),(.411,.816),(.816,.848),(.848,1)][l]
        v=[];f=[]
        for j in range(4):
            t=t0+(t1-t0)*j/3
            for k in range(4):
                P=Vector(gore(t,k/3));P.z+=.004
                v.append(tuple(P))
                n=j*4+k
                if j*k:f.append((n-5,n-1,n,n-4))
        ma=ivory if l==2 else paperSun if i%7 in [0,1] else paperOil
        mesh(v,f,ma,(0,0,0),shade=.847+.143*rng.random())
        mesh([(a,b,c-.0023)for a,b,c in v],[q[::-1] for q in f],ma,(0,0,0),shade=.726)
    if i%7 in [2,3,4,5,6]:
        for j in [0,1,2]:
            u,v,h=gore(.643,.5)
            ang=a0+tau/56
            ellipse(ivory,u+.011*sin(j*2.094),v+.011*cos(j*2.094),h+.006,.007,.009,.004,(0,.71,ang),8,4)
for s in [-1,1]:
    for i in range(9):
        box(bamboo,.587+.013*i,.076*s,.808+.014*i,.022,.745,.012,.002,(0,0,.12*s+i*.013))
for i in range(2):
    X=.317+i*.501
    cyl(oak,X,.288,.847,.043,.137,16)
    for j in range(12):ring(red if i==0 else ivory,X,.288,.799+.009*j,.047,.0051,16,5)
for i in range(3):
    box(spruce,-.058,.144*(i-1),.308,.965,.125,.042,.005)
    box(bamboo,-.023,.144*(i-1),.361,1.061,.126,.055,.006)
for j in range(6):
    box(bamboo,-.46,.237,.798+j*.019,.707,.024,.012,.001,(0,.004,.097*sin(j)))
finish(15)
begin('schoolAid31','侨校 · 课桌上的纱布、铜铃与分诊夹')
desk_base(1.739,.821,.804)
a=0
for s in [-1,1]:
    box(walnut,.562+s*.218,-.326,1.101,.031,.031,.593)
box(oak,.562,-.343,1.116,.558,.042,.638,.008)
for i in range(3):
    x=.381+.172*i
    box(paper,x,-.315,1.128,.16,.009,.443,.002,(0,.009*sin(i),0))
    box(brass,x,-.304,1.353,.067,.026,.053,.005)
    ring(brass,x,-.296,1.391,.021,.004,17,5,(H,0,0))
    for j in range(9):box(ink,x,-.309,.956+.04*j,.118,.002,.002,0)
    for j in range(4):box(ink,x+.039*(j-1.5),-.309,1.118,.002,.002,.331,0)
    box(red,x-.036,-.306,1.119+i*.081,.026,.003,.026,0,(0,.241,0))
x=-.357;z=.123
box(enamel,x,z,.821,.676,.354,.031,.014,seg=2)
for s in [-1,1]:
    box(enamel,x+.326*s,z,.859,.022,.352,.074,.006)
    box(enamel,x,z+.166*s,.859,.641,.022,.074,.006)
    box(indigo,x+.325*s,z,.892,.022,.352,.012,.004)
    box(indigo,x,z+.165*s,.892,.644,.022,.012,.004)
for j in range(4):
    X=x-.209+.129*j
    cyl(ivory,X,z,.902,.061,.261,19,(H,0,0))
    for s in [-1,1]:
        for i in range(5):ring(vellum,X,z+.131*s,.902,.017+i*.009,.0025,17,5,(H,0,0))
    for i in range(3):ring(cord,X,z+.01*(i-1),.902,.062,.004,21,6,(H,0,0))
for i in range(4):bottle(-.697+.157*i,-.215,.806,.058,.199+.076*sin(i),amber if i%2 else glass)
for i in range(3):paperbook(.598,-.004,.805+i*.026,.128*i)
cup(.671,.273,.804,1.169)
spin(brass,.239,.193,.804,[(.086,0),(.087,.009),(.065,.036),(.059,.065),(.051,.103),(.029,.127),(.023,.144)],37)
for j in range(3):ring(bent,.239,.193,.824+.007*j,.078-.005*j,.003,29,7)
spin(walnut,.239,.193,.939,[(.023,0),(.029,.021),(.02,.052),(.021,.134),(.037,.181),(.034,.208),(.019,.219)],23)
ring(brass,.239,.193,1.085,.031,.005,27,6)
box(oak,-.079,-.36,1.104,.498,.034,.449,.009)
box(iv,-.079,-.337,1.117,.437,.016,.397)
for i in range(2):box(red,-.079,-.319,1.12,.094,.022,.312,.002,(0,i*H,0))
finish(14)
