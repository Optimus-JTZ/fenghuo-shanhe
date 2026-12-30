# Working mill at the rear of the Huaihai front. +Z faces service aisle.
granite=mat('石磨 · 细花岗',0x928975,.938)
chert=mat('麻面石沿',0xb3a797,.852)
damp=mat('石面水渍',0x60584c,.7)
split=mat('石面錾痕',0x483d35,.928)
flakes=mat('新凿的石茬',0xd3c3a9,.881)
grain=mat('麦粒',0xc9a360,.878)
husk=mat('糠麸',0xbc8f4b,.921)
powder=mat('磨下的面粉',0xe0c897,.913)
flour=mat('白面',0xe1d5b1,.977)
ash=mat('榆木曲柄',0x956942,.839,0,1)
matting=mat('芦席',0xab8550,.932,0,2)
reed=mat('竹簧',0xc7a662,.829)
cooked=mat('烙馍 · 焦斑',0xa46a33,.812)
hearth=mat('泥坯灶台',0xa68a6b,.913)
kettle=mat('生铁锅',0x403932,.672,.658)
glow=mat('柴灰',0x362820,.874)
redfire=mat('余炭',0xa33413,.821)
oil=mat('滚水',0x896747,.214,.136)
blackpot=mat('旧瓦罐',0x493624,.521)
steam=mat('蒸笼柳片',0x9e7144,.71,0,1)
blueedge=mat('搪瓷碗边',0x263849,.469,.228)
burnt=mat('粗麻包',0xb0986d,.955,0,2)
lightwood=mat('竹压条',0xcd9f6f,.748,0,1)
def winnower(x,z,y,r):
    for i in range(8):
        ring(steam if i%2 else reed,x,z,y+i*.009,r*.929+.008*i,.008,30,5)
    ring(wood,x,z,y+.084,r+.027,.014,40,6)
    cyl(matting,x,z,y,r*.941,.011,32)
    for j in range(22):
        a=j*tau/22
        batten(reed,(x+.938*r*cos(a),z+.938*r*sin(a),y-.005),(x+(r+.03)*cos(a),z+(r+.03)*sin(a),y+.083),.009,.017,.001)
def handful(x,z,y,r,n=99):
    cyl(husk,x,z,y-.007,r,.015,28)
    for j in range(n):
        q=tau*rng.random()
        d=r*sqrt(rng.random())
        X=x+d*cos(q);Z=z+d*sin(q)
        box(grain if j%4 else reed,X,Z,y+.003+.004*rng.random(),.016,.007,.006,.002,(.21,.087,q))
def porcelain(x,z,y,r=.089,h=.071,inside=True):
    spin(enamel,x,z,y,[(.423*r,0),(.48*r,.006),(.51*r,.011),(.774*r,.383*h),(.96*r,.829*h),(r,h),(.93*r,h),(.865*r,.821*h),(.478*r,.26*h),(.338*r,.176*h)],28)
    ring(blueedge,x,z,y+h,r,.003,29,6)
    if inside:cyl(powder,x,z,y+h*.742,.829*r,.009,22)
begin('grind29','磨粮 · 石磨、木斗与接粉槽')
for s in [-1,1]:
    for t in [-1,1]:
        x=.436*s;z=.426*t
        box(granite,x,z,.066,.25,.247,.132,.022)
        box(oak,x,z,.359,.167,.157,.501,.011)
        box(iron,x,z,.487,.183,.173,.045,.004)
        batten(ash,(x,z,.117),(x*-.876,z,.522),.072)
    box(wood,0,.424*s,.591,1.331,.134,.152,.013)
    box(wood,s*.452,0,.527,.148,1.272,.117,.009)
for j in range(9):
    box(ash if j%2 else oak,(j-4)*.155,0,.697,.151,1.382,.091,.004,s=.83+rng.random()*.22)
spin(granite,0,0,.726,[(.519,0),(.62,.022),(.663,.076),(.686,.126),(.684,.204),(.634,.206),(.621,.147),(.595,.127),(.001,.126)],54)
spin(chert,0,0,.844,[(.478,0),(.492,.031),(.495,.238),(.486,.254)],63)
cyl(damp,0,0,1.093,.488,.011,63)
spin(granite,0,0,1.101,[(.454,0),(.479,.012),(.481,.224),(.463,.243),(.156,.241),(.096,.192)],58)
for i in range(92):
    a=i*tau/92;X=.48*cos(a);Z=.48*sin(a)
    rod(split if i%4 else chert,(X,Z,1.171),(X+.024*sin(a),Z-.024*cos(a),1.301),.0041,4)
    rod(chert,(X*.963,Z*.963,1.341),(X*.607,Z*.607,1.341),.004,4)
    if i%2:
        u=.554+.031*cos(i*2.7)
        box(powder,u*cos(a),u*sin(a),.866,.074,.069,.034,.006,(.037,.103,a))
for y in [.912,1.062,1.137,1.319]:
    ring(damp,0,0,y,.49 if y<1.1 else .479,.008,51,6)
for i in range(250):
    q=rng.random()*tau;d=.507+.111*rng.random()
    box(flour if i%2 else powder,d*cos(q),d*sin(q),.887,.014,.022,.008,.003)
box(damp,0,.619,.89,.194,.142,.071)
for s in [-1,1]:box(ash,s*.093,.751,.879,.018,.428,.119,.003,(-.31,0,0))
box(wood,0,.741,.813,.173,.416,.018,.003,(-.31,0,0))
for x in [-.376,.376]:
    box(ash,x,-.234,1.467,.054,.058,.847)
    batten(oak,(x,-.231,1.851),(.154*x,-.039,1.359),.042)
for j in range(7):
    W=.181+j*.053
    for s in [-1,1]:
        box(wood,0,-.046+.473*W*s,1.451+j*.053,W,.024,.065,.002,(-.477*s,0,0))
        box(ash,.5*W*s,-.046,1.451+.053*j,.023,W,.061,.002,(0,.471*s,0))
handful(0,-.043,1.696,.182,147)
cyl(iron,.288,.261,1.416,.064,.214,17)
ring(iron,.288,.261,1.493,.053,.011,19,6)
batten(ash,(.272,.256,1.483),(.974,.528,1.267),.062,.069,.007)
cyl(wood,.932,.516,1.192,.039,.521,17)
for j in range(11):ring(cord,.932,.516,1.225+j*.014,.041,.007,12,5)
for j in range(4):ring(iron,.932,.516,.976+.043*j,.045,.008,15,6)
finish(15)


begin('flatbread29','灶房 · 鏊子、竹箅和摊开的面饼')
desk_base(1.766,.872,.81,False)
box(hearth,-.458,-.014,.891,.754,.758,.158,.037,seg=2)
spin(glow,-.451,0,.956,[(.271,0),(.286,.051),(.333,.066),(.326,.129),(.286,.133)],39)
ring(iron,-.451,0,1.084,.318,.021,38,7)
spin(kettle,-.451,0,1.101,[(.324,-.023),(.355,-.012),(.355,.012),(.229,.04),(.117,.05),(.001,.057)],48)
# Thin domed cake with a ragged, raised edge.
spin(flour,-.457,-.022,1.134,[(.293,-.01),(.294,.0),(.251,.006),(.193,.014),(.113,.023),(.017,.03)],43)
for j in range(110):
    a=tau*rng.random();r=.284*sqrt(rng.random())
    x=-.457+r*cos(a);z=-.022+r*sin(a)
    ellipse(cooked if j%4 else grain,x,z,1.166-.031*r/.294,.009+.007*rng.random(),.006,.002,n=8,steps=4)
winnower(.471,-.024,.85,.336)
for i in range(23):
    x=.484+.014*sin(3.39*i);z=-.019+.011*cos(1.19*i)
    y=.883+.0092*i
    cyl(powder if i%3==1 else flour,x,z,y,.246+.008*cos(.87*i),.0121,31)
    if i%4==0:ring(grain,x,z,y,.247,.005,24,4)
for j in range(94):
    a=rng.random()*tau;d=.241*sqrt(rng.random())
    ellipse(husk if j%3==1 else cooked,.482+cos(a)*d,-.023+sin(a)*d,1.095,.014,.008,.002,n=7,steps=4)
for s in [-1,1]:
    box(oak,.02,.391*s,.829,.803,.037,.031)
rod(ash,(-.034,-.317,.87),(.063,.311,.872),.029,18)
rod(wood,(-.046,-.401,.871),(.078,.414,.871),.019,12)
porcelain(.677,.339,.83,.089,.076)
porcelain(.311,.348,.825,.075,.064)
batten(ash,(.131,-.068,.868),(.061,.346,1.013),.025,.043)
box(lightwood,.145,-.143,.849,.096,.174,.015,.004,(-.271,0,0))
for j in range(8):
    box(steam,.116+.008*j,-.156,.859,.002,.135,.003,.001,(-.271,0,0))
finish(12)
begin('rushbin29','晒谷 · 芦苇囤和装粮簸箕')
for j in range(3):
    y=.093+j*.364
    spin(matting,0,0,y,[(.595,0),(.616,.032),(.641,.187),(.648,.364),(.584,.378),(.557,.317)],41)
    for i in range(7):
        ring(husk if i%3 else steam,0,0,y+.052*i,.603+i*.007,.008,36,5)
for i in range(40):
    a=i*tau/40
    x=.665*cos(a);z=.665*sin(a)
    batten(reed,(x*.911,z*.911,.067),(x,z,1.243+.036*sin(6*a)),.019,.034,.002)
for h in [.137,.396,.757,1.143]:
    ring(cord,0,0,h,.661,.017,37,6)
    ring(wood,0,0,h-.022,.659,.011,37,7)
cyl(wood,0,0,.073,.598,.112,36)
handful(0,0,1.126,.589,291)
box(wood,.236,.281,1.174,.164,.114,.061,.016,(.07,.211,.273))
batten(ash,(.228,.311,1.187),(.426,.539,1.479),.034)
finish(12)


begin('ration29','民站 · 封口粮袋')
cloth(burnt,0,0,.061,.772,.499,.252,6,.019)
for s in [-1,1]:
    tube(cord,[(.371*s,-.216+j*.027,.047+.009*sin(3.581*j)) for j in range(17)],.006,7)
    for j in range(14):box(cord,.372*s,(j-6.5)*.029,.071,.017,.006,.032,.001)
for s in [-1,1]:
    x=.237*s
    tube(cord,[(x,-.226,.054),(x,-.178,.206),(x,-.089,.269),(x,.011,.275),(x,.106,.249),(x,.218,.157),(x,.233,.047)],.006)
box(ivory,0,0,.312,.255,.163,.006,.001,(.003,0,.074))
for j in range(7):box(ink,-.084+j*.027,0,.316,.009,.049+.011*(j%4),.002,.001,(0,0,.057))
box(scarlet,.073,.044,.316,.035,.031,.002)
finish(13)
begin('shavings29','谷场 · 散粮与余绳')
for i in range(107):
    a=rng.random()*tau;d=rng.random()**.661
    x=.48*d*cos(a);z=.34*d*sin(a)
    box([husk,powder,grain][i%3],x,z,.004,.014+rng.random()*.009,.008,.007,.002,(.012,.147,a))
tube(cord,[(.127+.097*cos(j*.251)+.0008*j,-.109+.09*sin(j*.251),.013+.008*sin(j*.734)) for j in range(81)],.007,7)
rope((.213,-.024,.012),(.277,.27,.009),-.013,.034,.007,cord,14)
finish(8)
begin('tooljack29','修轮 · 垫木与铁销')
for s in [-1,1]:
    box(wood,s*.319,.181,.116,.208,.353,.226,.006,(0,0,.017*s))
    box(oak,s*.327,.177,.239,.219,.361,.061,.004)
    box(ash,s*.329,.137,.288,.144,.293,.053,.006)
    for z in [.041,.21]:cyl(iron,s*.327,z,.33,.036,.064,12)
box(ash,0,-.367,.072,1.072,.187,.128,.011)
for x in [-.368,-.093,.148,.368]:
    cyl(iron,x,-.351,.141,.028,.032,14)
finish(13)
