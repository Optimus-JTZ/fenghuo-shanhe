# The two sides of the river share a metal & joinery shop. Pressed faces,
# blued hands and slotted nuts keep a physical profile in close-up.
ivor=mat('旧珐琅',0xe0cf9d,.32)
copper=mat('铜胎',0x9b633d,.31,.787)
blueiron=mat('烤蓝',0x2a383b,.408,.59)
lead=mat('生铁',0x3c4444,.726,.53)
hydrant=mat('旧朱红漆',0x953c27,.746,.25)
gasket=mat('橡胶圈',0x29221f,.911)
moss=mat('斑驳墨绿漆',0x41534e,.583,.241)
book=mat('灰蓝封皮',0x35485d,.892,0,2)
point=mat('铅芯',0x363338,.594)
stock=mat('油浸木台',0x614126,.812,0,1)
def bench(w,d,h):
    desk_base(w,d,h,False)
    for j in range(6):
        box(oak if j%4 else wood,0,(j-2.5)*d/6,h-.006,w+.026,d/6-.002,.016,.003,s=.869+.164*rng.random())
    for s in [-1,1]:
        x=s*(.5*w-.072)
        box(walnut,x,0,.227,.067,d-.044,.091)
        for a in [-1,1]:
            z=a*(.5*d-.078)
            box(iron,x,z,h-.065,.089,.089,.034,.003)
            batten(wood,(x,z,h-.331),(x-s*.209,z,h-.089),.061)
            cyl(steel,x,z,h,.008,.007,8)
    for j in range(4):box(oak,0,(j-1.5)*.128,.296,w-.267,.127,.034)
def gear(x,z,y,r,n):
    cyl(brass,x,z,y,r*.893,.009,n*2)
    for j in range(n):
        a=tau*j/n
        box(brass,x+r*.922*cos(a),z+r*.922*sin(a),y,.159*r,.194*r,.009,.001,(0,0,a))
    for j in range(6):
        a=tau*j/6
        cyl(blueiron,x+r*.49*cos(a),z+r*.49*sin(a),y+.004,.146*r,.002,12)
    ring(bronzed,x,z,y+.005,r*.748,.0022,30,5)
    cyl(iron,x,z,y+.007,r*.104,.008,12)
def clock33(x,z,y,r,clock=True):
    spin(brass if clock else iron,x,z,y,[(r*.91,-.052),(r,-.037),(r,.006),(r*.944,.022),(r*.879,.022),(r*.867,.006)],44,(-H,0,0))
    cyl(ivor,x,z+.009,y,r*.878,.015,47,(H,0,0))
    ring(brass,x,z+.019,y,r*.892,r*.028,48,6,(H,0,0))
    for j in range(60):
        a=tau*j/60
        if not clock and 22<=j<=38:continue
        dr=.599 if j%5==0 else .751
        rod(hydrant if not clock and 11<j<22 else ink,(x+dr*r*sin(a),z+.018,y+dr*r*cos(a)),(x+.807*r*sin(a),z+.018,y+.807*r*cos(a)),r*(.017 if j%5==0 else .008),6)
    for j,a in enumerate([-.894,1.333,2.831] if clock else [.512]):
        L=(.514 if clock and j==0 else .696)*r
        v=z+.022+.0034*j
        rod([blueiron,ink,hydrant][j],(x-.123*r*sin(a),v,y-.123*r*cos(a)),(x+L*sin(a),v,y+L*cos(a)),(.019 if j<2 else .007)*r,7)
    cyl(brass,x,z+.031,y,.054*r,.017,11,(H,0,0))
def tools(x,z,y):
    for i in range(3):
        X=x+.081*(i-1)
        L=.151-.016*i
        box(steel,X,z,y+.008,.026,.252,.014,.004)
        for s in [-1,1]:
            box(steel,X+.018*s,z+L-.034,y+.008,.013,.063,.017,.003,(0,0,-s*.164))
        ring(steel,X,z-.132,y+.007,.022,.007,14,5)
    for i in range(7):
        X=x+.19+.034*cos(i*2.399);Z=z+.054*sin(i*2.399)
        cyl(iron,X,Z,y+.008,.017,.016,6)
        cyl(black,X,Z,y+.016,.009,.003,10)
def flange(x,z,y,r,m,axis=0):
    cyl(m,x,z,y,r,.062,32,(0,axis,0))
    for j in range(8):
        a=j*pi/4;X=x+.797*r*cos(a)*cos(axis);Y=y-.797*r*cos(a)*sin(axis)
        cyl(steel,X,z+.797*r*sin(a),Y,.011,.112,6,(0,axis,0))
        for s in [-1,1]:cyl(iron,X+s*.042*sin(axis),z+.797*r*sin(a),Y+s*.042*cos(axis),.017,.019,6,(0,axis,0))
def handle33(x,z,y,r):
    ring(hydrant,x,z,y,r,.018,32,7)
    for j in range(6):
        a=tau*j/6
        rod(hydrant,(x,z,y-.026),(x+r*cos(a),z+r*sin(a),y),.013,10)
    cyl(steel,x,z,y,.021,.101,6)
    cyl(iron,x,z,y+.041,.034,.03,6)
begin('watch33','海河 · 月台钟、怀表和修表台')
desk_base(1.817,.863,.781)
x=-.567;z=-.253;y=1.589
box(walnut,x,z,1.262,.542,.204,.981,.023,seg=3)
for s in [-1,1]:
    box(wood,x+.237*s,z+.136,1.288,.042,.062,.93,.008)
    box(oak,x+.199*s,z+.136,1.285,.036,.038,.878,.004)
for i in range(4):box(oak,x,z,1.741+.055*i,.528+.044*i,.302+.027*i,.061,.009,seg=2)
box(black,x,z+.118,1.109,.336,.017,.467,.004)
rod(brass,(x,z+.151,1.393),(x+.031,z+.151,1.014),.008,9)
cyl(copper,x+.031,z+.152,1.008,.108,.024,32,(H,0,0))
cyl(brass,x+.031,z+.171,1.008,.096,.019,31,(H,0,0))
clock33(x,z+.164,y,.224)
for j in range(3):
    X=.091+j*.254
    box(wood,X,-.176,.822,.238,.361,.066,.007)
    box(faded,X,-.176,.856,.217,.342,.009)
    for i in range(3):
        gear(X,-.279+.108*i,.868,.028+.016*sin(j*4+i*.99)**2,17)
box(celadon,-.339,.233,.785,.718,.326,.021,.017)
for i in range(2):
    X=-.469+i*.242
    cyl(copper,X,.239,.801,.113,.022,32);ring(brass,X,.239,.817,.102,.008,34,6)
    cyl(blueiron,X,.239,.815,.096,.009,30)
    if i==0:
        gear(X-.044,.218,.826,.043,21);gear(X+.035,.269,.826,.047,19)
    else:
        cyl(ivor,X,.239,.823,.091,.017,32)
        ring(brass,X,.239,.832,.087,.002,28,5)
    ring(brass,X,.111,.811,.021,.006,18,6)
for j in range(15):
    ring(brass,-.469+.017*j,.111-.033*sin(pi*j/14),.805,.011,.002,10,4,(.317*(j%2),0,0),1.2,.717)
x=.52;z=.225
box(lead,x,z,.802,.279,.221,.052,.006)
box(blueiron,x,z,.893,.126,.147,.176,.011)
for s in [-1,1]:
    box(iron,x+s*.082,z,.973,.089,.164,.124,.012)
    box(bare,x+s*.054,z,1.019,.031,.184,.043)
rod(steel,(x-.229,z,.954),(x+.197,z,.954),.019)
rod(walnut,(x-.216,z-.123,.957),(x-.216,z+.129,.957),.011)
finish(16)
begin('hydrant33','海河 · 消火栓阀座、水带与接头')
bench(1.961,.931,.747)
X=-.415;Z=-.101
spin(hydrant,X,Z,.747,[(.25,0),(.256,.038),(.162,.084),(.141,.378),(.17,.421),(.169,.586),(.21,.601),(.211,.644),(.137,.673),(.086,.736)],39)
flange(X,Z,.784,.241,hydrant)
cyl(iron,X,Z,1.495,.033,.161,7)
handle33(X,Z,1.576,.177)
for s in [-1,1]:
    cyl(hydrant,X+s*.229,Z,1.247,.113,.354,27,(0,H,0))
    cyl(copper,X+s*.367,Z,1.247,.134,.147,31,(0,H,0))
    for j in range(5):ring(brass,X+s*(.34+.021*j),Z,1.247,.136,.006,26,6,(0,H,0))
    cyl(black,X+s*.441,Z,1.247,.097,.008,27,(0,H,0))
    for j in range(9):
        t=j/8
        ring(iron,X+s*(.413-.262*t),Z+.102,1.139-.124*sin(pi*t),.022,.004,12,5,(H*j,H,0))
for i in range(12):
    r=.131+.014*i
    cyl(ivory if i%3 else linen,.459,-.088,.864,r,.227,37,None,False)
    ring(ivory,.459,-.088,.974,r,.009,34,6)
for j in range(3):
    cyl(brass,.17+j*.164,.301,.835,.071,.158,24)
    ring(iron,.17+j*.164,.301,.912,.065,.011,21,6)
    cyl(gasket,.17+j*.164,.301,.913,.053,.007,21)
tools(-.541,.263,.75)
strapped_box(.121,0,.316,.816,.431,.302,green,False)
finish(16)
begin('badge33','西郊 · 缺角工牌与交接柜')
desk_base(1.871,.889,.802)
box(wood,-.288,-.331,1.195,1.161,.094,.784,.007)
for s in [-1,1]:box(walnut,-.288+s*.557,-.282,1.221,.058,.081,.851,.006)
for j in range(3):
    for i in range(8):
        x=-.774+.139*i;y=1.488-.219*j
        cyl(iron,x,-.242,y,.013,.095,14,(H,0,0))
        if [j,i] in [[1,4],[0,1],[2,2]]:continue
        ring(brass,x,-.203,y-.037,.044,.003,16,6,(H,0,0),.533,1)
        style=brass if j!=1 else copper
        box(style,x,-.198,y-.121,.091,.011,.115,.005,(0,.037*sin(j*13+i*2),0))
        for s in [-1,1]:box(ink,x+s*.017,-.189,y-.126,.013,.002,.034)
        cyl(lead,x,-.189,y-.082,.007,.003,9,(H,0,0))
for i in range(3):paperbook(.645,.083,.804+i*.026,.07*sin(i),book)
pile(-.218,.105,.806,.062)
for j in range(3):
    x=.074+j*.116
    box(blueiron,x,-.289,.839,.083,.112,.074)
    cyl(oak,x,-.289,.921,.034,.101,14)
    ring(brass,x,-.289,.946,.036,.004,16,6)
rod(red,(-.383,.326,.812),(-.063,.303,.812),.009,6)
for i in range(2):
    x=-.744+i*.171
    box(copper,x,.099,.812,.121,.141,.016,.002)
    ring(twist,x,.001,.82,.028,.004,15,6)
    for j in [-1,1]:box(ink,x+.016*j,.109,.821,.013,.049,.002)
# Single clipped corner and a hole for threading the returned token
v=[(-.079,-.08),(.079,-.08),(.079,.036),(.035,.081),(-.079,.081)]
mesh([(x,z,y)for y in [0,.014]for x,z in v],[(4,3,2,1,0),(5,6,7,8,9)]+[(j,(j+1)%5,(j+1)%5+5,j+5) for j in range(5)],brass,(.213,.217,.806))
cyl(ink,.213,.171,.821,.009,.005,14)
for s in [-1,1]:box(ink,.213+s*.021,.224,.822,.016,.048,.002)
finish(16)
begin('pump33','西郊 · 旧给水机修案、填料函和压力表')
bench(1.932,.961,.832)
X=-.014;Z=-.094;B=.836
box(lead,X,Z,B+.055,1.102,.533,.111,.013)
for s in [-1,1]:
    box(moss,X+s*.34,Z,B+.17,.101,.335,.19,.007)
    for t in [-1,1]:cyl(steel,X+s*.39,Z+t*.201,B+.117,.021,.032,7)
cyl(moss,X,Z,B+.324,.162,1.045,31,(0,H,0))
for s in [-1,1]:
    flange(X+s*.436,Z,B+.324,.215,moss,H)
    cyl(black,X+s*.528,Z,B+.324,.111,.011,26,(0,H,0))
spin(moss,X,Z,B+.296,[(.202,0),(.226,.089),(.198,.211),(.138,.294),(.134,.413),(.076,.471)],35)
flange(X,Z,B+.611,.182,moss)
cyl(copper,X,Z,B+.747,.09,.102,31)
cyl(brass,X,Z,B+.857,.041,.211,24)
for j in range(7):ring(iron,X,Z,B+.782+j*.017,.042,.005,21,7)
handle33(X,Z,B+.998,.192)
tube(copper,[(X-.279,Z,B+.463),(X-.279,Z,B+.577),(X-.283,Z,B+.63),(X-.325,Z,B+.68),(X-.498,Z,B+.689),(X-.527,Z,B+.744),(X-.527,Z,B+.817)],.019,13)
clock33(X-.527,Z,B+.981,.176,False)
for j in range(4):ring(brass,X-.529,Z,B+.752+j*.015,.024,.005,17,5)
for j in range(5):ring(twist,.686,.031,B+.022+.031*j,.147-.004*j,.019,25,6)
for i in range(5):
    x=-.738+.021*sin(1.54*i)
    cyl(iron,x,-.172,B+.026+.047*i,.132,.04,24)
    cyl(black,x,-.172,B+.046+.047*i,.095,.005,22)
tools(-.763,.263,B)
for i in range(7):
    box(walnut,.124+.008*i,-.006,.341+.052*i,.963,.334,.042,.003)
finish(14)
begin('school33','北平 · 发书桌、布挎包和油纸伞')
desk_base(1.918,.918,.81)
B=.81
for i in range(4):
    x=-.716+i*.276
    paperbook(x,-.134,B,.013*sin(i),[book,leaf,blue,linen][i])
    for j in range(3):box(ink,x+.072,-.134+.028*j,B+.026,.016,.015,.002)
for j in range(5):pile(-.441,.217,B+.054*j,.071*sin(j))
pile(.122,.227,B,.027)
rod(wood,(.148,.077,B+.012),(.219,.357,B+.013),.011)
X=.551;Z=-.111
for i in range(4):cloth(sandcloth,X,Z,B+.021+.069*i,.571,.373,.091,i,.011)
for s in [-1,1]:
    x=X+.197*s
    box(gum,x,Z,B+.313,.047,.309,.021)
    box(gum,x,Z+.162,B+.192,.046,.032,.226,.004,(-.032,0,0))
    box(brass,x,Z+.186,B+.171,.059,.021,.072,.004)
    box(gum,x,Z+.201,B+.171,.038,.004,.044)
tube(gum,[(X+.262*cos(pi*i/23),Z-.072,B+.173+.432*sin(pi*i/23))for i in range(24)],.019,9)
for j in range(3):box(wood,-.793+.09*j,.268,B+.019,.074,.13,.039,.003)
# Closed bamboo umbrella laid along the back edge.
rod(bamboo,(-.861,-.36,B+.063),(.345,-.36,B+.063),.013,12)
for i in range(18):
    a=tau*i/18
    poly=[(-.831,-.36,B+.063),(-.779,-.36+.021*cos(a),B+.063+.021*sin(a)),(-.357,-.36+.037*cos(a),B+.063+.037*sin(a)),(-.048,-.36+.06*cos(a),B+.063+.06*sin(a))]
    tube(rose if i%2 else red,poly,.014,7)
    rod(bamboo,poly[2],poly[3],.004,6)
for i in range(5):ring(twist,-.41+.011*i,-.36,B+.063,.055,.007,18,6,(0,H,0))
tube(wood,[(.347+.049*sin(pi*i/15),-.31-.05*cos(pi*i/15),B+.063)for i in range(16)],.019,11)
finish(14)
begin('mail33','北平 · 暂存信函的分格木柜')
bench(1.844,.873,.786)
B=.787
for j in range(4):
    box(walnut,0,-.173,B+.02+j*.248,1.743,.432,.037,.004)
for i in range(6):
    x=-.844+i*.338
    box(oak,x,-.178,B+.393,.034,.424,.771,.004)
    if i<5:
        for j in range(3):
            X=x+.17;Y=B+.037+.248*j
            box(brass,X,.053,Y-.017,.107,.009,.031,.002)
            box(iv,X,.061,Y-.017,.092,.008,.022)
            if [j,i] in [[0,1],[2,3]]:continue
            n=1+int((i*3+j*5)%3)
            for k in range(n):
                box(iv if k%2 else paper,X,-.119,Y+.021+k*.043,.276,.202,.036,.003,(0,0,.046*cos(j*5+i+k)))
                box(blueiron,X,-.008,Y+.021+k*.043,.018,.011,.041,.001)
            for m in range(2):box(twist,X+.008*m,-.119,Y+n*.043,.009,.209,.009)
box(wood,0,-.382,B+.4,1.742,.039,.767)
for s in [-1,1]:
    box(walnut,s*.874,-.165,B+.399,.054,.453,.818,.004)
    handle(s*.879,.079,B+.505,.025)
for j in range(3):
    pile(-.583+.347*j,.229,B,.055*cos(j))
    box(red,-.462+.347*j,.19,B+.055,.044,.052,.003)
x=.676;z=.239
box(blueiron,x,z,B+.024,.248,.182,.048,.009)
box(red,x,z,B+.051,.219,.155,.011,.007)
for x in [.334,.454]:
    box(wood,x,.251,B+.037,.102,.102,.073,.005)
    spin(walnut,x,.251,B+.073,[(.047,0),(.027,.023),(.026,.086),(.034,.142),(.017,.156)],19)
    ring(brass,x,.251,B+.09,.032,.006,15,6)
strapped_box(-.132,0,.316,.719,.454,.338,wood)
finish(14)
