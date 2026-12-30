# Yard machinery, seasonal crops and hand tools. All dimensions in metres.
stone=mat('青石 · 石碾',0x858274,.951)
greycut=mat('碾辊琢纹',0x666255,.966)
warmrock=mat('磨损的砧石',0xa3947b,.901)
husk=mat('苇草',0xc1a264,.923,0,2)
burnish=mat('青黑釉',0x443128,.245)
darkreed=mat('干秸',0x8b6737,.942)
chaff=mat('蓑草',0xe2c786,.96)
reed=mat('芦秆',0xaa893f,.875)
stalk=mat('黍梗',0x7b6e39,.863)
cane=mat('细竹条',0xa98140,.945)
yellow=mat('秋穗',0xa47c31,.866)
olive=mat('枯青',0x85824b,.918)
sap=mat('水曲柳',0x786345,.78,0,1)
cinders=mat('灶灰',0x55453b,.989)
wirecast=mat('镔铁',0x63594e,.43,.7)
forged=mat('磨亮的刃口',0x857c6a,.38,.799)
# Dressed radial furrows on the edge-runner and twelve movable blocks
# beneath it. The pole projects towards the corner of the work yard.
begin('runner28','碾坊 · 石碾与木牵杆')
spin(greycut,0,0,0,[(.961,0),(1.073,.046),(1.113,.173),(1.096,.207),(.956,.285),(.977,.537)],50)
for i in range(22):
    t=i*tau/22
    box([warmrock,stone,greycut][i%3],.944*cos(t),.944*sin(t),.343,.296,.26,.344,.019,(.013*sin(t),0,t),.79+.221*rng.random())
spin(stone,0,0,.513,[(1.118,-.026),(1.172,.035),(1.169,.148),(1.144,.198),(.076,.201)],80)
cyl(greycut,0,0,.721,.882,.014,80)
ring(warmrock,0,0,.701,1.125,.029,80,7)
for k in range(129):
    t=k*tau/129;a=t+.013
    rod(warmrock if k%4==1 else stone,(.302*cos(t),.302*sin(t),.729),(1.083*cos(a),1.083*sin(a),.718),.0035,4)
for j in range(182):
    r=.729+(.284*rng.random()-.043)
    a=tau*rng.random()
    if cos(a)>.88:continue
    box(wheat if j%3 else rice,r*cos(a),r*sin(a),.737,.013,.006,.009,.0006,(0,.033,a*3))
spin(oak,0,0,.709,[(.056,-.034),(.075,.196),(.077,.35),(.066,.608),(.058,.736)],15)
for h in [.816,1.352]:cyl(wirecast,0,0,h,.085,.054,20)
spin(stone,.627,0,1.112,[(.281,-.361),(.343,-.325),(.354,-.249),(.395,.253),(.391,.29),(.344,.35),(.085,.355)],48,(0,H,0))
for i in range(38):
    t=tau*i/38
    rod(greycut,(.303,.348*cos(t),1.112+.348*sin(t)),(.891,.394*cos(t+.037),1.112+.394*sin(t+.037)),.0051,6)
rod(iron,(-.27,0,1.113),(1.256,0,1.113),.047,16)
for x in [.155,1.096]:
    cyl(walnut,x,0,1.112,.145,.109,20,(0,H,0))
    cyl(iron,x+.091,0,1.112,.098,.032,12,(0,H,0))
    box(oak,x,-.296,1.169,.13,.719,.133,.011,(-.104,0,0))
    cyl(steel,x,-.536,1.214,.038,.156,8)
box(wood,.733,-.556,1.221,1.641,.148,.166,.013)
batten(oak,(1.213,0,1.082),(1.748,-.871,1.109),.123,.097)
rod(oak,(1.311,-.56,1.179),(1.915,-.56,1.164),.059,15)
for i in range(6):ring(twist,1.661+i*.028,-.56,1.169,.067,.014,14,5,(0,H,0))
rope((1.654,-.56,1.176),(1.724,-.556,.066),.154,.126,.013)
sling(1.527,-.544,.015,.231,.133,3)
finish(17)

# Two fragment-free pottery surfaces and wooden cabbage press lids.
def lid(x,z,y,r):
    cyl(oak,x,z,y,r,.039,23)
    for i in range(7):
        s=r*.271*(i-3)
        d=sqrt(r*r-s*s)*2
        box(wood if i%3 else bark,x+s,z,y+.023,r*.26,d,.019,.0016,s=.746+.292*rng.random())
    box(oak,x,z,y+.043,r*1.813,.071,.035,.003)
    ellipse(stone,x+.016,z,y+.122,.124,.084,.069,(.136,.04,.52),n=9,steps=5)
begin('pickles28','渍菜 · 木压板和菜缸')
for x,z,r,h in [(-.498,-.066,.441,.886),(.376,.036,.343,.72)]:
    spin(burnish,x,z,0,[(r*.692,.007),(r*.741,.049),(r*.791,.123),(r,.84*h),(r*.983,.916*h),(r*1.019,.96*h),(r*.997,h),(.874*r,h),(.878*r,h*.851)],36)
    for i in range(4):ring(ft,x,z,h*(.827+.022*i),r*.994,.007,33,6)
    ring(ft,x,z,h-.016,r*1.008,.014,32,6)
    cyl(shadow,x,z,h-.051,.882*r,.011,28)
    lid(x,z,h+.02,r*.968)
crock(.918,-.129,0,.179,.394,amber,True)
for k in range(2):rod(spruce,(-.26+.05*k,-.423,.012),(-.089+.029*k,-.401,1.244),.015)
finish(14)
# Split-cane hurdle, warped end posts and two woven bamboo rails.
begin('wattle28','菜园 · 柴篱')
for i in range(9):
    x=(i-4)*.291
    y=.944+.166*rng.random()
    rod(oak if i%3 else sap,(x,.03*sin(i),.0),(x+.032*sin(i*6.11),-.039*cos(i),y),.038 if i not in (0,8) else .052,9)
    if i%2==0:
        for j in range(3):ring(twist,x+.018*sin(i*6.11),.006*sin(i),.768+j*.032,.066,.014,11,4)
for i in range(21):
    Y=.081+.038*i
    if i in (7,13):continue
    pts=[]
    for j in range(36):
        x=-1.214+j*.06943
        z=.051*cos(pi*x/.291+i*pi)-.024*cos(x*5)
        pts.append((x,z,Y+.041*sin(3*x+.31)))
    tube([cane,reed,darkreed,sap][(i*7)%4],pts,.014+.004*rng.random(),5)
for i in range(9):
    x=.262*i-1.034
    rod(twist,(x-.092,-.081,.731),(x+.081,.033,.32),.011,5)
finish(13)
# Tied millet shocks. The outer leaves are swept ribbon meshes, with
# flared tips, varying bending, midrib folds and a dark underside.
def leaf(m,x,z,y,h,w,a,bend,n=6,roll=.08):
    points=[]
    for k in range(n+1):
        t=k/n; r=t*t*bend; a0=a+t*.41
        width=w*(.064+.936*sin(t*pi)**.68)
        for s in [-1,0,1]:
            points.append((r*cos(a0)-s*width*sin(a0),r*sin(a0)+s*width*cos(a0),h*(t-.814*t*t*t)+s*roll*width+.008*(s==0)))
    strips=[]
    for i in range(n):
        for j in range(2):
            q=3*i+j
            strips.append((q,q+1,q+4,q+3))
    mesh(points,strips+[tuple(reversed(f)) for f in strips],m,(x,z,y),shade=.827+.277*rng.random())
def shock(x,z,W,h,N=41):
    for j in range(N):
        a=j*2.39991
        w=W*(.297+.743*sqrt((j+1)/N));Y=h*(.89+.128*rng.random())
        t=a+.162;k=a-.31;v=w*.334
        m=[husk,reed,stalk,darkreed,chaff][j%5]
        u=.677*w*cos(t);b=.677*w*sin(t)
        tube(m,[(x+w*cos(a),z+w*sin(a),0),(x+v*cos(t),z+v*sin(t),.527*h),(x+.543*w*cos(a),z+.543*w*sin(a),.79*h),(x+u,z+b,Y)],.012+.007*rng.random(),5)
        if j%3==0:
            for g in range(5):
                xx=x+u+.019*g*cos(k);zz=z+b+.019*g*sin(k)
                ellipse(yellow if g%2 else darkreed,xx,zz,Y+.034*g,.026,.023,.045,(.031,g*.084,k),n=6,steps=3)
        if j>4:
            leaf(m,x+v*cos(k),z+v*sin(k),h*(.27+.56*rng.random()),.524,.026+.023*rng.random(),a,.327+.157*rng.random(),5,.26)
    for i in range(5):ring(twist,x,z,.499*h+i*.029,W*.393+.013*sin(.81*i),.016,22,5)
    rope((x+.05,z+W*.41,.52*h),(x+.26,z+W*.54,.298*h),.162,.069,.016)
begin('shock28','秋收 · 高粱秸和穗子')
shock(-.439,.0,.459,1.928,59)
shock(.327,-.179,.402,1.751,46)
shock(.286,.432,.281,1.131,36)
finish(14)
begin('rush28','收过的田 · 稻茬')
for j in range(13):
    x=(j%4-1.5)*.274+.062*rng.random()
    z=(j//4-1.31)*.31+.094*rng.random()
    for f in range(6):
        a=f*tau/6+rng.random()*.413
        r=.031+.032*rng.random()
        rod([chaff,reed,darkreed][(j+f)%3],(x+.014*cos(a),z+.014*sin(a),-.017),(x+r*cos(a),z+r*sin(a),.081+.173*rng.random()),.0064,4)
        if not f%4:leaf(olive,x,z,.016,.263,.017,a,.161,3,.442)
finish(10)

# Long-handled implements are racked as one seven-piece set. Forks,
# spade lugs and axe edges are made from swept, tapered solids.
begin('rakes28','碾棚 · 耙犁和镰刀')
for s in [-1,1]:
    box(oak,.884*s,-.061,.775,.082,.081,1.541,.005)
    box(oak,.884*s,.014,.049,.112,.698,.091)
    batten(wood,(.884*s,.304,.061),(.884*s,-.071,.44),.047)
for h in [.237,1.221,1.472]:box(wood,0,0,h,1.926,.084,.096,.004)
for j in range(5):
    x=-.713+.342*j
    rod(bark if j%2 else spruce,(x,.24,.067),(x+.058,.067,1.723),.024,12)
    for k in range(3):ring(twist,x+.04,.085,1.244+k*.011,.041,.006,15,5)
    if j in (0,3):
        box(oak,x+.046,.079,1.717,.321,.066,.088)
        for a in range(7):rod(iron,(x+.046+.041*(a-3),.107,1.702),(x+.034+.041*(a-3),.252,1.701),.01,7)
    if j==1:
        rod(iron,(x+.062,.075,1.673),(x+.071,.071,1.841),.036,11)
        box(wirecast,x+.061,.094,1.883,.183,.038,.221,.017,(.267,0,0),seg=2)
        box(forged,x+.063,.061,1.988,.179,.03,.024,.003)
    if j==2:
        box(wirecast,x+.054,.089,1.739,.19,.078,.063)
        for k in [-1,0,1]:tube(iron,[(x+.054+.08*k,.089,1.736),(x+.054+.08*k,.111,1.882),(x+.054+.08*k,.148,2.016)],.009)
    if j==4:
        batten(iron,(x+.056,.076,1.704),(x+.047,.151,1.816),.046)
        box(forged,x+.042,.226,1.808,.186,.171,.03,.008,(-.194,0,0))
for x in [-.426,-.106]:
    tube(forged,[(x+.119*cos(j*.138),.099,1.46+.179*sin(j*.138)) for j in range(18)],.012)
    rod(walnut,(x+.114,.099,1.446),(x+.158,.119,1.239),.019)
finish(16)
