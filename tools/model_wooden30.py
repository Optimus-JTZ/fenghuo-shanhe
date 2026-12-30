# Three commissions: joiner, tea boiler, hand-resist indigo dye.
def table(w,d,h):
    for s in [-1,1]:
        for t in [-1,1]:
            x=s*(.5*w-.136);z=t*(.5*d-.113)
            box(oak,x,z,.5*(h-.077),.093,.089,h-.077,.006,seg=2)
            box(walnut,x,z,.108,.099,.096,.153,.004)
            box(iron,x,z,.149,.101,.099,.027,.002)
            batten(wood,(x,z,h-.376),(x-.242*s,z,h-.113),.064,.062)
            cyl(iron,x,z+t*.049,h-.308,.012,.009,10,(H,0,0))
        box(walnut,0,z*s,h-.137,w-.146,.074,.117,.005)
        box(wood,x,0,h-.154,.127,d-.078,.113)
        box(wood,x,0,.206,.061,d-.082,.063)
        for t in [-1,1]:cyl(edge,x+.02*t,z*s+.04*s,h-.142,.008,.007,10,(H,0,0))
    for i in range(4):
        z=d*.25*(i-1.5)
        box(wood if i%3 else oak,0,z,h-.039,w,d/4-.002,.078,.004,s=.89+.14*rng.random(),seg=2)
        for s in [-1,1]:cyl(iron,s*(w/2-.135),z,h-.002,.008,.005,9)
    for j in range(3):box(oak,0,(j-1)*.142,.26,w-.214,.141,.043,.006)

def hammer(x,z,h):
    rod(nut,(x-.209,z,h+.053),(x+.17,z,h+.053),.021,17)
    cyl(walnut,x+.117,z,h+.053,.053,.224,21,(H,0,0))
    for s in [-1,1]:
        cyl(iron,x+.117,z+s*.089,h+.053,.055,.017,22,(H,0,0))
        cyl(edge,x+.117,z+s*.112,h+.053,.048,.004,21,(H,0,0))
def oar(x,z,h):
    # A narrow paddle tapering to a flattened lenticular blade.
    sections=[(-.913,.105,.011),(-.895,.123,.015),(-.717,.137,.019),(-.36,.098,.024),(-.231,.067,.029),(-.142,.037,.035),(.283,.028,.028),(.65,.026,.026),(.704,.029,.029),(.792,.023,.024),(.855,.031,.031),(.898,.036,.036),(.916,.024,.024)]
    vs=[];polys=[]
    for j,(u,l,d) in enumerate(sections):
        for i in range(20):
            a=tau*i/20
            vs.append((u,l*cos(a),d*sin(a)))
            a=j*20+i;b=j*20+(i+1)%20
            if j:polys.append((a-20,b-20,b,a))
    polys.extend([tuple(reversed(range(20))),tuple(range(len(vs)-20,len(vs)))])
    mesh(vs,polys,spruce,(x,z,h))
    for s in [-1,1]:
        for i in range(3):
            tube(walnut,[(x+u,z+s*l*(.2+i*.23),h+sqrt(1-(.2+i*.23)**2)*d)for u,l,d in sections[:6]],.0025,5)
    for i in range(13):ring(iron if i%6==0 else twist,x+.277+i*.009,z,h,.029,.005,17,6,(0,H,0))
    box(ivory,x-.596,z,h+.021,.148,.163,.002,.0004)
    for i in [-1,1]:box(ink,x-.597,z+i*.027,h+.023,.102+i*.029,.009,.002)
begin('oarbench30','陈记船作 · 编号桨与木楔')
table(1.942,.96,.754)
oar(0,-.266,.789)
oar(0,.036,.789)
hammer(.184,.322,.755)
sling(.672,.26,.776,.171,.145,6)
for i in range(7):
    x=-.74+.114*i
    box(wood,x,.291,.784,.081,.223,.049,.004,(.078,0,.11*sin(i*4)))
    cyl(oak,x,.363,.811,.018,.037,12)
for j in range(5):
    box(walnut,0,0,.304+.05*j,1.381,.237,.047,.005,(0,0,.047*cos(j*4)))
for j in [-1,1]:
    for k in range(3):ring(twist,j*.47+.014*k,0,.405,.158,.011,28,7,(0,H,0),.971,1.018)
finish(14)
begin('teahouse30','惠泉茶棚 · 提梁壶与茶渣桶')
table(1.896,.927,.782)
slip=mat('粗胎薄釉',0xbab096,.38)
lacquer=mat('煤黑铁釉',0x373835,.273,.457)
x=-.529;z=-.074;y=.782
spin(lacquer,x,z,y,[(.122,0),(.174,.026),(.191,.083),(.185,.163),(.156,.224),(.116,.238),(.119,.251),(.101,.251),(.093,.224)],43)
for h in [.054,.062,.179,.186]:ring(iron,x,z,y+h,.184 if h<.1 else .181,.004,36,6)
spin(iron,x,z,y,[(.122,.251),(.112,.263),(.089,.282),(.034,.291),(.034,.312),(.042,.317),(.043,.338),(.028,.347)],36)
tube(lacquer,[(x+.143,z,y+.092),(x+.205,z,y+.103),(x+.244,z,y+.144),(x+.274,z,y+.222),(x+.306,z,y+.249),(x+.325,z,y+.259)],.031,17)
rod(iron,(x+.321,z,y+.257),(x+.342,z,y+.268),.035,18)
rod(black,(x+.342,z,y+.268),(x+.344,z,y+.269),.024,18)
for s in [-1,1]:
    ring(iron,x,z+s*.164,y+.218,.033,.009,18,6,(H,0,0))
    box(iron,x,z+s*.168,y+.203,.068,.013,.059)
    for i in [-1,1]:cyl(steel,x+.023*i,z+.176*s,y+.203,.009,.008,9,(H,0,0))
tube(iron,[(x,z+.167*cos(pi*j/36),y+.243+.231*sin(pi*j/36)) for j in range(37)],.012,11)
for j in range(26):
    a=pi*(.337+j*.013)
    ring(bamboo,x,z+.167*cos(a),y+.243+.231*sin(a),.013,.005,11,5,(a,0,0))
for i in range(2):
    X=-.019+.236*i;Z=.123-.07*i
    spin(slip,X,Z,y,[(.093,0),(.093,.01),(.079,.041),(.038,.07),(.034,.075),(.035,.084),(.028,.084),(.027,.077)],34)
    for h in [.009,.015,.071]:ring(indigo,X,Z,y+h,.038 if h>.02 else .093-(h-.009)*.21,.0027,24,5)
for j in range(4):cup(.286-j*.129,-.282,y,.972)
banded(.651,-.039,y,.212,.383,oak,False)
tube(bamboo,[(.651+.212*cos(pi*j/23),-.039+.198*sin(pi*j/23),y+.319+.224*sin(pi*j/23))for j in range(24)],.017,11)
for i in range(102):
    a=i*2.39;t=sqrt(rng.random())
    ellipse(leaf if i%4 else wheat,.651+.146*t*cos(a),-.039+.146*t*sin(a),y+.344+.032*(1-t),.019,.008,.006,(0,.21*cos(a),a),7,3)
for i in range(3):
    crock(-.434+i*.451,.036,.284,.172,.398,slip if i==1 else clay,True)
cloth(faded,-.524,.296,y+.018,.591,.195,.021,1,.003)
finish(16)
begin('dyevat30','三和染坊 · 扎花布和靛池')
cobalt=mat('浸染',0x162e47,.68,0,2)
color=mat('靛蓝染液',0x0d1e2c,.19)
glaze=mat('酱色釉缸',0x533124,.283)
X=-.487
spin(glaze,X,0,0,[(.241,0),(.245,.033),(.281,.054),(.363,.314),(.423,.567),(.418,.698),(.382,.813),(.394,.827),(.382,.859),(.337,.861),(.331,.827),(.363,.723),(.373,.632)],61)
for w,h in [(.365,.32),(.422,.673),(.421,.693),(.396,.832),(.388,.852)]:ring(umber,X,0,h,w,.009,54,7)
cyl(color,X,0,.73,.368,.011,51)
for j in range(4):
    ring(indigo,X,0,.735,.096+.059*j,.0024,43,5,None,1,.756)
# Cloth enters the liquid, follows the curved inner lip, folds over the edge.
def drape(t,v):
    k=t-.5;u=k*.406
    theta=min(1.,max(0.,(v-.254)/.217))*pi
    r=.259+.092*(1-cos(theta))+.021*sin(t*28+.4*v)
    y=.869-.17*max(0.,1-v/.254)**2+.051*sin(theta)-.562*max(0.,(v-.471)/.529)
    r+=.087*max(0,v-.471)-u*u*1.24
    return (X+u,r,y+.008*cos(23*t)+.006*cos(v*11+t*6))
verts=[];faces0=[]
for j in range(55):
    for i in range(33):
        verts.append(drape(i/32,j/54))
        n=j*33+i
        if i*j:faces0.append((n-34,n-33,n,n-1))
mesh(verts,faces0,cobalt,(0,0,0),soft=True)
for i in [.036,.064,.936,.964]:tube(ivory,[drape(i,j/54) for j in range(55)],.0026,5)
for j in range(4):
    for i in range(4):
        p=.178+.216*i;u=.547+.124*j
        tube(ivory,[drape(p+.069*cos(a*pi/2),u+.041*sin(a*pi/2)) for a in range(5)],.004,6)
        ellipse(ivory,*drape(p,u),.008,.007,.008,n=9,steps=4)
for s in [-1,1]:
    for t in [-1,1]:
        box(walnut,.487+s*.329,.316*t,.354,.093,.086,.708,.005)
        box(wood,.487,.321*t,.667,.886,.076,.085)
    box(oak,.487+s*.328,0,.176,.091,.782,.109)
for j in range(5):box(wood,.487,.179*(j-2),.748,.94,.176,.083,.004)
for j in range(5):
    cloth(blue if j%2 else ivory,.492,-.161,.81+j*.041,.733,.414,.041,j,.005)
for i in range(15):
    a=i*.043+.197
    for j in range(2):
        z=-.282+j*.245
        box(cobalt,a,z,1.006,.026,.026,.004,.0006,(0,0,.7854))
        cyl(ivory,a,z,1.009,.007,.003,8)
hammer(.587,.249,.791)
finish(15)
