# Clay table, green brick press, fired brick barrow and a borrowed
# herbal dispensary. Dimensions correspond to in-world door widths.
mist=mat('未焙湿青泥',0x896147,.84)
dried=mat('晾砖',0xad7950,.89)
brick=mat('窑青',0x656364,.94)
imprint=mat('泥印',0x523720,.98)
roots=mat('切片',0xc89760)
verdure=mat('干叶',0x747245,.97)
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
def mark(x,z,y):
    # 宋. Each stroke is co-planar with the inset clay stamp.
    box(imprint,x,z,y,.091,.085,.001,.0004)
    box(mist,x,z,y+.0008,.084,.078,.001,.0002)
    for a,b,c,d in [(-.004,-.032,.002,-.024),(-.029,-.022,-.029,-.011),(-.029,-.022,.031,-.022),(.031,-.022,.026,-.011),(-.026,-.005,.028,-.005),(0,-.017,0,.034),(-.001,-.005,-.03,.025),(.001,-.005,.03,.026)]:
        batten(imprint,(x+a,z+b,y+.0014),(x+c,z+d,y+.0014),.004,.0045,.0002)
begin('rawbrick30','砖窑 · 制坯台与宋记木印')
table(1.934,.952,.813)
for i in range(3):
    for j in range(2):
        for l in range(2 if i<=1 else 1):
            x=.695-.318*j;z=-.254+.187*i
            box(mist if l else dried,x,z,.864+.104*l,.304,.161,.101,.009,seg=2)
            if l==int(i!=2):mark(x,z,.9147+.104*l)
for i in range(2):
    for s in [-1,1]:
        box(edge,s*.177,-.203+.18*i,.878,.021,.171,.125,.003)
        box(walnut,s*.203,-.203+.18*i,.876,.041,.116,.031,.003)
for j in range(3):box(wood,0,-.295+.18*j,.878,.38,.017,.126)
box(dried,0,-.201,.867,.327,.163,.106,.007)
for i in range(68):
    a=i*2.395;t=rng.random();r=.16*sqrt(t)
    ellipse(mist,-.575+r*1.53*cos(a),-.132+r*sin(a),.821+.178*(1-t),.067+rng.random()*.055,.075,.05,(0,0,a),8,4)
for i in range(95):
    x=rng.uniform(-.906,.832);z=rng.uniform(-.426,.425)
    ellipse(mist if i%2 else dried,x,z,.814,.016,.008,.006,(0,0,x*9),6,3)
# Bow, wire and binding ferrules
tube(oak,[(-.561+.298*cos(pi*i/28),.279-.183*sin(pi*i/28),.851) for i in range(29)],.017,11,True)
rod(steel,(-.864,.276,.851),(-.259,.276,.851),.002,7)
for s in [-1,1]:
    x=-.561+s*.294
    for j in range(7):ring(cord,x-s*j*.002,.271-.007*j,.851,.018,.0036,13,5,(H,0,0))
box(oak,-.061,.281,.824,.308,.137,.021,.005)
box(edge,-.061,.281,.857,.064,.064,.061,.007)
ring(iron,-.061,.281,.895,.034,.0058,23,7,(H,0,0))
for i in range(4):
    for j in range(3):box(dried,-.635+i*.306,.043,.335+j*.107,.299,.174,.102,.007)
finish(16)
begin('brickcart30','砖窑 · 木轮运砖车')
for s in [-1,1]:
    wheel(s*.542,-.326,.438,.411,14,wood,.947)
    x=s*.367
    box(oak,x,-.338,.528,.088,1.645,.105,.007)
    batten(wood,(x,-.138,.531),(s*.449,1.072,.732),.068,.072,.006)
    rod(walnut,(s*.449,1.065,.73),(s*.455,1.208,.753),.036,16)
    for j in range(8):ring(twist,s*(.45+j*.00035),1.09+.012*j,.737+.002*j,.036,.0056,14,6,(1.734,0,0))
    batten(walnut,(x,.404,.57),(x,.516,.018),.068,.107)
    batten(wood,(x,.506,.08),(x,.014,.51),.053,.063)
    for z in [-1.074,.375]:
        box(oak,x,z,.801,.071,.076,.526,.006)
        box(iron,x,z,1.015,.077,.084,.058)
        box(iron,x,z,.623,.079,.083,.061)
        for yy in [.632,1.016]:
            cyl(steel,x+s*.04,z,yy,.012,.017,8,(0,H,0))
    for j in range(3):box(wood,x-s*.053,-.356,.685+j*.133,.039,1.517,.113,.005)
rod(iron,(-.62,-.326,.438),(.62,-.326,.438),.052)
for i in range(5):
    box(edge if i%3==1 else wood,(i-2)*.167,-.363,.606,.165,1.613,.052,.004)
for j in range(3):box(wood,0,-1.124,.701+j*.138,.879,.054,.102)
for i in range(4):
    for j in range(4):
        for k in range(5 if j<2 else 4):
            x=(i-1.5)*.143;z=-.895+.318*j
            box(brick if rng.random()>.19 else redbrick,x,z,.681+.095*k,.136,.311,.092,.008,(0,0,.021*sin(j*4+i*5+k)),s=.72+.41*rng.random())
for z in [-.94,-.538,.109]:
    y=1.124 if z<-.2 else 1.037
    for j in range(2):
        tube(twist,[(-.39,z,.491),(-.436,z,1.024),(-.294,z,y),(.28,z,y),(.431,z,1.024),(.367,z,.491),(-.39,z,.491)],.012,7)
        z+=.026
finish(16)
begin('herbs30','祠堂巷 · 药臼、戥子和切药案')
table(1.714,.821,.814)
for j in range(5):
    crock(-.662+j*.319,0,.284,.128,.314 if j!=1 else .384,celadon if j%2 else clay,True)
for j in range(4):
    bottle(.712-j*.132,-.279,.814,.055,.236-j*.017,glass if j%2 else amber)
crock(-.074,-.235,.814,.131,.311,celadon,True,32)
x=.553;z=.103
spin(grey,x,z,.814,[(.133,0),(.132,.024),(.117,.055),(.157,.106),(.17,.214),(.187,.219),(.186,.246),(.136,.246),(.105,.118),(.086,.074),(.03,.053)],38)
for h in [.027,.209]:ring(raw,x,z,.814+h,.134 if h<.03 else .171,.006,36,6)
rod(ash,(x,z,.902),(x+.146,z-.075,1.204),.036,24)
ellipse(ash,x,z,.922,.068,.053,.06,n=22)
for i in range(3):
    X=-.687+i*.201
    box(oak,X,-.191,.834,.198,.294,.036)
    for s in [-1,1]:
        box(walnut,X+.09*s,-.191,.886,.012,.291,.077)
        box(wood,X,-.191+s*.143,.886,.171,.012,.077)
    for q in range(45):
        a=q*2.39;r=.069*sqrt(rng.random())
        ellipse([roots,verdure,russet][i],X+r*cos(a),-.191+1.643*r*sin(a),.89+.033*(1-r/.069)+rng.random()*.02,.017,.009,.004,(0,.174*sin(q),a),8,4)
# Equal-mark small Chinese steelyard laid on folded linen
cloth(ivory,-.264,.187,.824,.872,.294,.016,2,.002)
spin(brass,-.533,.181,.839,[(.031,0),(.086,.022),(.103,.05),(.094,.05),(.079,.026),(.027,.009)],35)
ring(bronzed,-.533,.181,.89,.103,.004,29,6)
for j in range(3):
    a=j*tau/3
    rope((-.533+.101*cos(a),.181+.101*sin(a),.892),(-.337,.212,.865),.004,.003,.0017,cord)
rod(walnut,(-.368,.207,.861),(.135,.184,.861),.011,14)
for j in range(42):
    ring(brass if j%5==0 else paper,-.309+j*.01,.204-j*.00045,.861,.0114,.0012,11,4,(0,H,0))
spin(bronzed,-.137,.117,.837,[(.033,0),(.029,.061),(.009,.072)],18)
ring(brass,-.137,.117,.92,.014,.004,12,5,(H,0,0))
for j in range(6):paperbook(.247,.027,.814+j*.025,.06*sin(4*j),paper if j<5 else blue)
finish(16)
