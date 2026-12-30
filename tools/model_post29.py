# The station and the school. Worn enamel, cut timber, brass and steel.
charcoal=mat('老榆木',0x493425,.859,0,1)
blue=mat('旧信号蓝漆',0x294b52,.524,.356)
brown=mat('棕皮',0x85502c,.64)
pine=mat('刨过的桐木',0xab7654,.772,0,1)
frame=mat('灰青漆铁架',0x495456,.61,.491)
iv=mat('白瓷面',0xdfd3b6,.426)
red=mat('剥落朱漆',0x8c2a1e,.651,.281)
weld=mat('锉痕',0xb9a588,.423,.749)
lampblack=mat('黑搪漆',0x211f1e,.418,.271)
raw=mat('铸铁件',0x353c3d,.738,.519)
thread=mat('麻线',0xb9976b,.941,0,2)
canvas=mat('土布提袋',0x5b787a,.911,0,2)
chalktone=mat('粉笔',0xc9c8bf,.867)
leather=mat('牛皮包角',0x6c3e29,.69)
def stud(x,z,y,r=.013,m=steel):cyl(m,x,z,y,r,.017,7,(H,0,0))
def dial(x,z,y,R=.201,scale=28,angle=.73):
    cyl(frame,x,z,y,R+.024,.115,39,(H,0,0))
    cyl(iv,x,z+.066,y,R,.031,40,(H,0,0))
    ring(brass,x,z+.078,y,R+.004,.009,39,8,(H,0,0))
    for i in range(scale):
        q=(i/scale-.5)*tau*.927
        r=R*(.692 if i%4==0 else .811)
        rod(ink,(x+R*.93*sin(q),z+.083,y+R*.93*cos(q)),(x+r*sin(q),z+.083,y+r*cos(q)),.0022,5)
    rod(red,(x-R*.211*sin(angle),z+.09,y-R*.214*cos(angle)),(x+R*.81*sin(angle),z+.09,y+R*.813*cos(angle)),.005,6)
    stud(x,z+.093,y,.017,lampblack)
    for k in range(2):box(ink,x,z+.084,y+(.288-k*.553)*R,.082,.003,.006)
begin('lever29','扳道房 · 机械联锁杆排')
box(raw,0,0,.064,2.278,.883,.127,.011)
for i in range(12):
    x=(i-5.5)*.181
    box(iron,x,0,.146,.177,.866,.047,.003)
    for z in [-.373,.364]:cyl(steel,x,z,.17,.017,.029,7)
    box(ink,x,.028,.174,.085,.58,.021,.004)
    box(raw,x,-.173,.238,.127,.188,.161,.004)
    cyl(steel,x,.016,.23,.078,.153,16,(0,H,0))
    for s in [-1,1]:
        X=x+s*.051
        tube(steel,[(X,.411*sin(j*.038),.231+.371*cos(j*.038)) for j in range(-21,22)],.027,6)
        batten(iron,(X,.288,.186),(X,.294,.539),.046,.061)
        batten(iron,(X,-.276,.187),(X,-.283,.539),.049,.062)
        cyl(weld,X+.017*s,.176,.483,.012,.035,7,(0,H,0))
    a=[-.651,-.119,.492,-.124,-.565,-.515,.433,-.147,.435,-.646,-.17,.422][i]
    def c(r,dx=0,v=0):return(x+dx,r*sin(a)+v,.224+r*cos(a))
    paint=[blue,blue,red,iv,red,lampblack,red,blue,iv,red,lampblack,blue][i]
    batten(paint,c(.084),c(.944),.071,.047,.007)
    rod(weld,c(.81),c(1.211),.024,12)
    rod(lampblack,c(1.016),c(1.249),.032,14)
    rod(brass,c(1.227),c(1.266),.036,12)
    batten(iron,c(.268,.04),c(.93,.04),.012)
    batten(brass,c(.931,.028),c(1.032,.016,.081),.017)
    rod(iron,c(1.03,.016,.081),c(1.149,.016,.061),.012,7)
    box(steel,x,.446,.273,.133,.024,.087)
    box(iv,x,.462,.274,.103,.008,.067)
    for j in range(1+i%3):box(ink,x+.017*(j-i%3*.5),.469,.274,.007,.008,.035)
for x in [-1.069,1.069]:
    box(frame,x,-.398,.979,.097,.071,1.834)
    for z in [-.197,.011,.209]:
        batten(iron,(x,z,.153),(x,-.396,.723),.049)
box(charcoal,0,-.426,1.791,2.313,.142,.722,.014)
box(ink,0,-.346,1.794,2.196,.021,.624)
for i in range(5):
    y=1.537+.117*i
    box(iv,0,-.333,y,2.01,.013,.012)
    for j in range(3):
        x=(j-1)*.66+i*.07-.204
        s=(-1)**(j+i)
        batten(steel,(x,-.319,y),(x+.194*s,-.319,y+(.116 if i<4 else -.117)),.015)
        stud(x-.112,-.301,y,.02,red if j==i else green)
    for j in [-1,1]:box(weld,j*.954,-.316,y+.041,.078,.013,.011)
finish(13)
begin('balance29','货站 · 铸铁磅秤与砝码')
for x in [-.423,.423]:
    box(raw,x,0,.116,.068,1.136,.134)
    for z in [-.471,.471]:
        cyl(iron,x,z,.092,.094,.069,16,(0,H,0))
        cyl(steel,x,z,.092,.032,.093,11,(0,H,0))
box(frame,0,0,.21,1.027,1.21,.068,.014)
for j in range(13):
    z=(j-6)*.088
    box(wood if j%2 else pine,0,z,.262,.937,.084,.055)
    for x in [-.408,.408]:cyl(iron,x,z,.293,.009,.014,6)
for s in [-1,1]:
    batten(frame,(s*.436,-.446,.235),(s*.101,-.593,1.183),.076)
    box(frame,.081*s,-.586,.971,.103,.194,1.54,.014)
    for j in range(9):stud(s*.099,-.48,.336+j*.149,.016)
    box(iron,.137*s,-.597,1.549,.073,.249,.176,.011)
dial(0,-.432,1.746,.321,48,-.811)
box(frame,0,-.402,1.249,1.168,.26,.072)
box(weld,0,-.364,1.331,1.077,.047,.071)
for i in range(83):
    box(ink,(i-41)*.01231,-.337,1.354,.003,.007,.038 if i%5==1 else .021,0)
box(raw,.129,-.348,1.341,.164,.142,.167,.009)
box(steel,.13,-.263,1.343,.107,.027,.117)
for j in range(4):
    x=-.364+j*.149
    spin(raw,x,-.421,.298,[(.067,.0),(.067,.103),(.047,.131),(.027,.134),(.026,.164),(.039,.174),(.039,.192)],18)
    cyl(steel,x,-.421,.376,.068,.023,18)
finish(13)


def brush(x,z,y,a=.213):
    dx=.167*cos(a);dz=.167*sin(a)
    rod(wood,(x-dx,z-dz,y),(x+.72*dx,z+.72*dz,y),.008,8)
    rod(brass,(x+.71*dx,z+.71*dz,y),(x+.817*dx,z+.817*dz,y),.012,9)
    rod(ink,(x+.817*dx,z+.817*dz,y),(x+.977*dx,z+.977*dz,y),.012,9)
    rod(ink,(x+.975*dx,z+.975*dz,y),(x+dx,z+dz,y),.005,7)

begin('printing29','村塾 · 木版、墨滚和晾纸架')
desk_base(1.841,.873,.82,True)
for s in [-1,1]:
    box(charcoal,s*.843,-.371,1.187,.046,.051,1.583)
    for y in [1.214,1.818]:
        box(oak,s*.843,-.368,y,.063,.073,.11)
        ring(thread,s*.843,-.368,y,.049,.003,14,5)
        for j in range(5):
            tube(thread,[(-.831+k*.08317,-.376,.012*j+y-.068*sin(k*pi/20)+.004*cos(j+k)) for k in range(21)],.004,5)
box(walnut,0,-.371,1.942,1.806,.059,.075)
for j in range(13):
    x=(j%7)*.236-.706
    z=-.364+.027*cos(j)
    y=1.245+.603*(j//7)-.057*sin(pi*(j%7)/6)-.143
    a=.073*sin(41.1*j)
    box(iv if j%3 else paper,x,z,y,.184,.006,.291,.0006,(0,a,.012),s=.82+.184*rng.random())
    for i in range(5):
        box(brown,x-.052+.026*i,z+.006,y,.006,.004,.091+.059*((j+i)%3),0,(0,a,0))
    box(red,x+.049,z+.009,y-.094,.023,.004,.022)
    box(wood,x+.067,z+.01,y+.144,.017,.043,.079,.001,(.084,0,0))
    box(oak,x-.067,z+.01,y+.144,.017,.043,.079,.001,(-.084,0,0))
# Ink slab and pearwood block used for a hand print.
box(oak,-.061,.074,.862,.712,.414,.069,.006)
box(charcoal,-.061,.074,.905,.643,.372,.029,.004)
box(lampblack,-.061,.074,.925,.62,.357,.011,.004)
for a in [-1,1]:
    box(raw,-.061+a*.29,.074,.937,.007,.33,.016,.001)
    box(raw,-.061,.074+a*.162,.937,.582,.007,.016,.001)
for k in range(10):
    for j in range(3):
        x=-.312+k*.053;z=.162-.084*j
        for n in range(3):box(raw,x+.018*(n-1),z,.939,.006,.022+.024*((k+j+n)%2),.016,.001)
cyl(lampblack,.188,.09,.973,.036,.375,18,(H,0,0))
cyl(steel,.188,.09,.973,.009,.453,11,(H,0,0))
for s in [-1,1]:
    batten(brass,(.188,.09+s*.213,.973),(.327,.09+s*.091,.978),.014)
    batten(brass,(.327,.09+s*.091,.978),(.331,.09,.978),.014)
rod(walnut,(.33,.09,.978),(.513,.09,.985),.031)
spin(ink,-.673,-.182,.823,[(.108,0),(.146,.039),(.149,.084),(.119,.086),(.096,.027)],25)
cyl(lampblack,-.673,-.182,.881,.124,.006,22)
for k in range(3):brush(-.65,.143+k*.039,.831,.198*k)
pile(.649,.267,.824,.003)
pile(.618,-.033,.824,-.112)
bottle(.767,-.287,.82,.044,.155,amber)
cup(.487,-.265,.821)
finish(13)
begin('shiftbook29','机车交班簿 · 黄铜夹板与铅笔')
box(brown,0,0,.014,.369,.258,.029,.009,seg=2)
for x in [-.087,.087]:
    box(leather,x,0,.032,.178,.243,.014,.003)
    for i in range(4):box(iv if i%2 else paper,x,0,.044+i*.006,.168,.238-.001*i,.0055,.0008,(0,.019*(-1)**i,.002*i))
    for i in range(9):
        box(charcoal,x,.011*i+.011,.069,.133,.001,.001,0)
    for i in range(6):
        box(ink,x-.059+i*.024,-.038,.069,.004,.059+.019*(i%2),.002,0)
for j in range(8):
    cyl(brass,0,(j-3.5)*.027,.051,.009,.018,9,(H,0,0))
    ring(brass,0,(j-3.5)*.027,.059,.013,.002,9,4,(H,0,0))
for i in range(3):box(red,-.126+i*.032,-.093,.071,.014 if i<2 else .038,.006,.003)
rod(wood,(.034,.096,.079),(.16,-.08,.079),.006,8)
rod(ink,(.16,-.08,.079),(.168,-.092,.079),.003,6)
finish(17)
