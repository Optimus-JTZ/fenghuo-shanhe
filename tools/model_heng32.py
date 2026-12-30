# Hengyang 1944. Distinct ground props cut around the painted walkways.
oil=mat('桐油黄绢',0xc1ae81,.79,0,2)
pale=mat('褪色棉纱',0xe2d9ba,.96,0,2)
tan=mat('竹篾',0x986735,.92,0,1)
cane=mat('新篾',0xcba766,.93,0,1)
coalpot=mat('黑砂',0x332e2b,.46)
porridge=mat('薄粥',0xd2bc91,.35)
copyblue=mat('蓝复写纸',0x2a4052,.57)
dated=mat('褪色木牌',0xa88949,.87,0,1)
def hamper32(x,z,B,R,h,lid):
    # Split bamboo ribs, alternating weft on the outside and inside.
    for i in range(24):
        a=i*tau/24
        rod(tan,(x+.84*R*cos(a),z+.84*R*sin(a),B+.012),(x+R*cos(a),z+R*sin(a),B+h),.009,7)
    k=max(12,int(h/.027))
    for j in range(k):
        tr=(j+.5)/k
        v=[];f=[]
        for i in range(49):
            a=i*tau/48
            r=R*(.838+.162*tr)+.0094*cos(12*a+pi*j)
            for t in [-.479,.479]:
                v.append((x+r*cos(a),z+r*sin(a),B+h*(tr+t/k)))
            if i:f.append((2*i-2,2*i,2*i+1,2*i-1))
        mesh(v,f,tan if j%3==0 else cane,(0,0,0),shade=.84+rng.random()*.152)
        mesh([(x+.979*(u-x),z+.979*(w-z),y) for u,w,y in v],[q[::-1] for q in f],tan,(0,0,0),shade=.684)
    cyl(tan,x,z,B+.018,.842*R,.036,24)
    for tr in [.052,.934,.998]:ring(wood,x,z,B+h*tr,R*(.841+.161*tr),.015,36,7)
    if lid:
        cyl(cane,x,z,B+h,.994*R,.024,31)
        for j in range(15):
            u=(j-7)*.124*R
            box(tan if j%2 else bamboo,x+u,z,B+h+.017,.117*R,2*sqrt((.977*R)**2-u*u),.018,.002)
def pencil32(x,z,y,r=.014,angle=0,length=.181):
    v=Vector((cos(angle),sin(angle),0))
    p=Vector((x,z,y))
    rod(red,p,p+length*v,r,6)
    rod(edge,p,p-.026*v,r*.74,7);rod(ink,p-.023*v,p-.034*v,.0031,7)
    rod(brass,p+length*v,p+length*v+.019*v,r,11)
def oldpad32(x,z,y,a=0,width=.316):
    box(copyblue,x,z,y+.002,width+.013,.231,.004,.0006,(0,0,a-.036))
    box(paper,x,z,y+.007,width,.22,.006,.001,(0,0,a))
    for i in range(10):
        for j in range(3):
            u=(i-4.5)*width*.076
            v=.058*(j-1)
            box(ink,x+u*cos(a)-v*sin(a),z+v*cos(a)+u*sin(a),y+.0103,.0024,.04-(i*j%3)*.008,.001,0,(0,0,a))
    box(red,x-.13*cos(a),z+.066-.13*sin(a),y+.011,.038,.038,.001,0,(0,0,a+.16))
def table32(w,d,h,finish=oak):
    for s in [-1,1]:
        for a in [-1,1]:
            x=s*(w*.5-.098);z=a*(d*.5-.112)
            box(finish,x,z,.5*(h-.037),.093,.104,h-.037,.005)
            box(walnut,x,z,.074,.104,.109,.077,.005)
            batten(wood,(x,z,h-.303),(x-.226*s,z,h-.062),.059)
        box(walnut,x,0,h-.113,.083,d-.066,.104,.005)
        box(wood,0,z*s,h-.111,w-.059,.073,.108,.005)
        boltline(iron,-w*.5+.121,w*.5-.121,s*(z+.039),h-.117,7,.007)
        box(finish,x,0,.21,.069,d-.088,.091)
    for j in range(5):
        box(finish if j%2 else wood,0,(j-2)*d/5,h-.029,w,d/5-.004,.058,.005,s=.92+.125*rng.random(),seg=2)
    for j in [-1,0,1]:box(finish,0,.126*j,.28,w-.163,.124,.042,.002)
begin('chute32','空地 · 回收的伞绸、伞绳与红布签')
X=-.439
hamper32(X,.034,0,.408,.782,True)
for s in [-1,1]:
    for r in range(2):
        off=.016*r
        tube(twist,[(X+.234*s+off,-.319,.037),(X+.236*s+off,-.344,.774),(X+.231*s+off,-.202,.822),(X+.23*s+off,.199,.822),(X+.236*s+off,.387,.777),(X+.22*s+off,.333,.029)],.013,7)
        ring(iron,X+.264*s,-.314,.764,.045,.008,18,6,(H,0,0))
    rope((X+.231*s,-.226,.811),(X+.084*s,.036,.907),.038,.018,.016,cord)
box(red,X,-.394,.636,.182,.007,.262,.003,(.17,.069,-.083))
box(ivory,X,-.404,.688,.119,.008,.018)
for j in range(3):box(ivory,X+.027*(j-1),-.417,.621,.011,.007,.078)
sling(X,.02,.841,.222,.138,5)
strapped_box(.421,-.022,.002,.779,.728,.495,wood,True)
for j in range(5):
    cloth(oil if j%2 else pale,.45+.024*sin(j),.014,.516+j*.112,.833,.741,.127,j,.021)
for i in range(16):
    u=.083+i*.042
    tube(cord,[(u,.376,.709),(u+.034,.401,.93),(u,.368,1.014),(u+.071,.19,1.08),(u+.129,.11,1.027)],.005,6)
for k in range(2):
    x=.421+(k-.5)*.44
    tube(twist,[(x,-.385,.387),(x,-.377,.988),(x,-.174,1.064),(x,.197,1.061),(x,.399,.984),(x,.409,.474)],.023,9)
    box(iron,x,.417,.842,.088,.019,.107)
    box(edge,x,.429,.84,.045,.009,.071)
finish(15)
begin('tally32','包号核对 · 复写纸、手滚和空投清册')
desk_base(1.741,.812,.809)
for j in range(3):
    strapped_box(.49-j*.47,-.256,.807,.396,.214,.264,oak,False)
    for i in range(11):
        box(iv if i%3 else paper,.5-j*.47,-.333+i*.015,1.009,.312,.012,.247,.001,(-.046+.008*i,.02*cos(i),0))
    box(brass,.49-j*.47,-.137,.987,.133,.021,.071)
    box(iv,.49-j*.47,-.122,.987,.111,.004,.048)
for j in range(4):paperbook(-.59,.172,.809+j*.026,.137*cos(j),linen if j<3 else blue)
oldpad32(-.21,.134,.812,.191)
oldpad32(.159,.164,.809,-.049)
pencil32(-.141,.314,.827,.013,-.078,.237)
x=.553;z=.196;h=.872
cyl(black,x,z,h,.064,.217,32,(0,H,0))
for s in [-1,1]:
    cyl(bare,x+.121*s,z,h,.039,.019,21,(0,H,0))
    batten(iron,(x+.133*s,z,h),(x+.133*s,z-.141,h+.027),.016)
    batten(steel,(x+.133*s,z-.141,h+.027),(x,z-.167,h+.027),.016)
rod(walnut,(x,z-.136,h+.022),(x,z-.327,h+.125),.024,17)
box(peat,-.739,-.027,.826,.152,.096,.044,.008)
bottle(-.75,-.173,.807,.046,.159,amber)
finish(15)
begin('ward32','战地医院 · 床号木牌、登记簿与收起的铃')
table32(1.882,.906,.89,walnut)
box(wood,-.319,-.321,1.228,1.063,.042,.683,.007)
for j in range(2):
    h=1.436-.283*j
    for i in range(6):
        x=-.751+i*.171
        cyl(brass,x,-.279,h,.014,.068,12,(H,0,0))
        ring(cord,x,-.253,h-.043,.049,.0035,16,5,(H,0,0),.48,1)
        if i+j*6==7:continue
        box(dated,x,-.246,h-.119,.101,.017,.151,.004,(0,.059*sin(i+j*317),0))
        n=1+i+j*6
        for m,digit in enumerate(str(n)):
            for k in [[0,1,2,4,5,6],[2,5],[0,2,3,4,6],[0,2,3,5,6],[1,2,3,5],[0,1,3,5,6],[0,1,3,4,5,6],[0,2,5],[0,1,2,3,4,5,6],[0,1,2,3,5,6]][int(digit)]:
                u,v=[(0,2),(-1,1),(1,1),(0,0),(-1,-1),(1,-1),(0,-2)][k]
                box(ink,x+.014*u+.044*(m-.5*(n>=10)),-.235,h-.126+.018*v,.028 if u==0 else .006,.004,.006 if u==0 else .033,.0004)
for s in [-1,1]:
    x=-.32+s*.506
    box(walnut,x,-.293,1.254,.054,.062,.742)
oldpad32(-.242,.184,.891,.09,.509);pencil32(-.237,.337,.912,.012,.126,.123)
for i in range(3):paperbook(-.659,.111,.891+i*.026,.077*i)
strapped_box(.536,-.12,.891,.529,.426,.219,oak,False)
brass_bell(.537,-.117,.948,1.14)
for j in range(2):cloth(pale,.49,.286,.906+j*.05,.372,.199,.069,j,.008)
for j in range(2):strapped_box(-.377+.714*j,0,.302,.556,.427,.319,green)
finish(16)
begin('broth32','救护院 · 木柴灶、薄粥和扣着纱布的空碗')
table32(1.884,.941,.746)
x=-.531;B=.746;z=-.078
for j in range(4):
    for i in range(16):
        if j in [1,2] and 2<i<6:continue
        a=i*tau/16+.014*(j%2)
        box(rose if i%3 else redbrick,x+.216*cos(a),z+.216*sin(a),B+.043+.088*j,.113,.103,.087,.009,(0,0,a),s=.754+.204*rng.random())
cyl(coalpot,x,z,B+.141,.164,.28,24)
for h in [.05,.307]:ring(iron,x,z,B+h,.275,.008,44,6)
for i in range(4):
    rod(burnt,(x-.09+i*.05,z+.131,B+.14),(x-.08+i*.053,z+.446,B+.094),.021,8)
spin(coalpot,x,z,B+.339,[(.186,0),(.248,.032),(.259,.156),(.235,.241),(.244,.258),(.225,.263),(.203,.194)],53)
cyl(porridge,x,z,B+.556,.216,.009,44)
for j in range(81):
    t=j*2.39;r=.195*sqrt(j/81)
    ellipse(iv,x+r*cos(t),z+r*sin(t),B+.562,.009,.004,.002,(.11,0,t*.79),6,3)
for s in [-1,1]:
    ring(iron,x+s*.276,z,B+.501,.071,.012,22,6,None,.866,1.257)
    box(iron,x+s*.24,z,B+.503,.061,.121,.039)
rod(bamboo,(x+.071,z+.044,B+.562),(x+.327,z-.023,B+.917),.019,16)
ellipse(bamboo,x+.089,z+.042,B+.561,.077,.056,.021,(.05,.08,.46),17,7)
def bowl32(x,z,y):
    spin(china,x,z,y,[(.047,0),(.047,.009),(.071,.023),(.093,.071),(.101,.114),(.093,.114),(.083,.071),(.039,.024)],29)
    for h in [.084,.102]: ring(indigo,x,z,y+h,.096+.178*(h-.084),.0025,31,5)
for i in range(3):
    for j in range(2):
        X=.157+i*.236;Z=-.206+j*.249
        bowl32(X,Z,B)
        if i+j<2:cyl(porridge,X,Z,B+.092,.088,.004,22)
cloth(pale,.398,-.098,B+.131,.751,.474,.055,3,.026)
for j in range(3):bowl32(.616,.311,B+.041*j)
box(wood,.22,.311,B+.028,.408,.136,.054,.006)
for j in range(4):rod(bamboo,(.041,.261+.023*j,B+.057),(.385,.284+.02*j,B+.06),.008,7)
hamper32(-.51,0,.301,.194,.322,False)
for i in range(6):rod(wood,(-.221,.057*i-.157,.342),(.611+.121*cos(i),.057*i-.157,.342),.032,9)
finish(15)
begin('tickets32','江边 · 交接条、戳钳、竹箱和回程木签')
table32(1.973,.912,.799)
for j in range(4):
    x=-.761+j*.285
    box(oak,x,-.254,.859,.268,.327,.123,.003)
    box(walnut,x,-.238,.937,.238,.265,.044,.004)
    for k in range(21):
        box(iv if k%3 else paper,x,-.328+.010*k,.999,.171,.01,.214,.001,(-.19,.012*cos(j*k),.042*sin(j+k)))
    box(brass,x,-.078,.889,.143,.012,.063)
    box(iv,x,-.071,.889,.121,.005,.048)
hamper32(.578,-.129,.799,.267,.432,True)
for s in [-1,1]:
    X=.578+s*.176
    tube(twist,[(X,-.329,.964),(X,-.329,1.245),(X,-.122,1.281),(X,.062,1.247),(X,.063,.864)],.012,6)
for j in range(2):oldpad32(-.684+.346*j,.209,.8,.107-.136*j)
pencil32(-.566,.362,.817,.011,.071,.187)
box(walnut,.03,.201,.834,.214,.142,.061,.005)
box(red,.03,.201,.866,.186,.118,.007)
for i in range(3):
    x=.257+.136*i
    box(oak,x,.269,.819,.123,.132,.041,.007)
    spin(walnut,x,.269,.839,[(.051,0),(.032,.039),(.019,.064),(.04,.113),(.033,.144),(.024,.147)],18)
x=.771;z=.264
for s in [-1,1]:
    batten(steel,(x-.082,z-.093,.823),(x+.067,z+.035*s,.817),.023)
    batten(iron,(x-.092,z-.011*s,.82),(x+.083,z+.066*s,.824),.029)
    ring(iron,x+.098,z+.062*s,.821,.049,.009,22,6,None,.87,.641)
cyl(brass,x-.037,z,.836,.023,.032,19)
strapped_box(.263,.023,.303,.662,.434,.351,walnut,False)
for i in range(3):paperbook(-.421,0,.303+.025*i,.077*j,blue)
finish(15)
begin('sole32','山头 · 针锥、木鞋楦与缝到一半的鞋底')
table32(1.674,.878,.731,oak)
def shoe32(x,z,y,threaded):
    # A stacked canvas sole with an instep, toe box, welt and individual jute stitches.
    rim=[]
    for i in range(40):
        a=i*tau/40
        rim.append((x+.173*cos(a),z+.064*sin(a)*(1+.231*cos(a)-.19*cos(2*a+.151)),y+.023))
    for j in range(4):
        tube(pale if j%2 else grey,[(u,v,h+j*.011-.012)for u,v,h in rim+[rim[0]]],.009,6)
    v=[(u,w,h-.018)for u,w,h in rim]+[(u,w,h+.016)for u,w,h in rim]
    mesh(v,[tuple(reversed(range(40))),tuple(range(40,80))]+[(j,(j+1)%40,(j+1)%40+40,40+j)for j in range(40)],linen,(0,0,0))
    if threaded:
        for j,(u,w,h) in enumerate(rim):
            if j>26:break
            tube(twist,[(u*.913+x*.087,w*.913+z*.087,h+.019),(u,w,h+.021),(u,w,h-.019),(u*.913+x*.087,w*.913+z*.087,h-.019)],.0023,5)
    else:
        ellipse(wood,x+.026,z,y+.088,.135,.067,.058,(0,.046,0),26,12)
        ellipse(oak,x-.064,z,y+.118,.093,.06,.084,(0,-.37,0),25,11)
        spin(wood,x-.096,z,y+.094,[(.058,0),(.049,.057),(.047,.138),(.042,.151)],21,sy=.93)
        cyl(iron,x-.096,z,y+.247,.022,.012,16)
for i in range(2):shoe32(-.497,-.205+i*.217,.729,False)
for i in range(2):shoe32(.034,-.108+i*.219,.729,True)
for i in range(4):
    cloth([linen,blue,grey,ivory][i],.495,-.091,.742+i*.052,.497,.536,.066,i,.01)
for j in range(6):rod(walnut,(-.676,.261+.024*j,.749),(-.413,.262+.024*j,.749),.011,10)
for j in range(3):
    x=-.206+j*.173
    cyl(oak,x,.323,.805,.034,.15,12)
    for k in range(10):ring(cord if j<2 else twist,x,.323,.759+.009*k,.041,.006,13,5)
rod(walnut,(.522,.235,.753),(.682,.281,.754),.021,17)
rod(steel,(.524,.235,.753),(.361,.191,.753),.004,11)
rope((.1,.143,.791),(-.064,.323,.858),.028,.058,.002,twist)
hamper32(-.418,0,.301,.219,.296,False)
for j in range(5):cloth(grey,.237,0,.317+.049*j,.487,.29,.069,j,.011)
finish(16)
