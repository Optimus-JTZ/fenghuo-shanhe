"""1938, from Hankou's freight wharf to the dressing station.
Positive Z faces the player. Distances in metres. No external assets.
"""
def build_han32():
    rnd=random.Random(380617)
    elm=mat('旧榆木',0x95653e,.745,0,1)
    wet=mat('桐油深褐',0x533422,.618,0,1)
    split=mat('断面白茬',0xd1a260,.854,0,1)
    ash=mat('褪漆杉木',0x866343,.839,0,1)
    proof=mat('转运三联单',0xd4af78,.897)
    chalk=mat('旧印花白板',0xdcd1ad,.915)
    ledger=mat('青布封皮',0x36555c,.941,0,2)
    redrag=mat('粗布红头绳',0x9b3426,.945,0,2)
    oil=mat('机油污痕',0x423527,.432)
    tinned=mat('镀锡油壶',0xa7a497,.349,.823)
    bright=mat('磨亮铜片',0xc7964d,.381,.83)
    patina=mat('锚机锈痕',0x7d4a35,.81,.514)
    hemp=mat('过水麻芯',0x896b46,.923,0,2)
    tar=mat('沥青布线',0x312a24,.872,0,2)
    lacquer=mat('黑漆机架',0x323537,.551,.631)
    gunmetal=mat('锻钢',0x555857,.439,.765)
    kit=mat('橄榄色帆布',0x686345,.932,0,2)
    boot=mat('油浸熟皮',0x603627,.622)
    felt=mat('旧棉布',0xc1b392,.961,0,2)
    mud=mat('黄梅泥渍',0x785037,.883)
    tea=mat('黄铜油灯',0xad723b,.395,.655)
    wick=mat('灯罩缝隙',0xed9a43,.271)

    def fastener(x,z,y,r=.011):
        cyl(oxide,x,z,y,r*1.41,.008,13,(H,0,0))
        cyl(steel,x,z+.006,y,r,.016,6,(H,0,0))

    def turn(x,z,h,r,n,width,ma=hemp,axis=2,seg=14):
        path=[]
        for i in range(n*seg+1):
            a=i*tau/seg
            u=r*cos(a)
            v=r*sin(a)
            w=width*(i/(n*seg)-.5)
            path.append((x+u,z+v,h+w) if axis==2 else ((x+w,z+u,h+v) if axis==0 else (x+u,z+w,h+v)))
        tube(ma,path,.511*width/n,6,True)

    def table(w,d,h):
        for u in [-1,1]:
            x=(w/2-.116)*u
            for v in [-1,1]:
                z=(d/2-.102)*v
                box(wet,x,z,(h-.059)/2,.081,.084,h-.059,.007,seg=2)
                box(oxide,x,z,.071,.088,.092,.142,.003)
                batten(ash,(x,z,h-.38),(.616*x,z,h-.082),.056,.046)
                fastener(x,z+.046*v,.089)
            box(elm,x,0,h-.154,.058,d-.141,.174,.005)
            box(wet,x,0,.177,.069,d-.127,.061,.005)
            box(ash,0,(d*.5-.098)*u,h-.141,w-.156,.069,.158,.005)
        box(elm,0,-.119,.227,w-.109,.069,.063,.004)
        for j in range(6):
            box(wood if j%2 else elm,.004*cos(j*3.2),d*(j-2.5)/6,h-.03,w,d/6-.003,.06,.005,s=.848+.127*sin(j*1.64))
        for u in [-1,1]:
            for v in [-1,1]:
                box(iron,(w*.5-.054)*u,(d*.5-.03)*v,h-.029,.114,.066,.066,.003)
                for k in [-1,1]:
                    cyl(ferrule,(w*.5-.054)*u+.027*k,(d*.5-.033)*v,h+.005,.007,.009,8)

    def manifest32(x,z,h,w,d,n,signed=False):
        box(ledger,x,z,h+.006,w+.019,d+.021,.012,.002)
        for k in range(8):
            box(proof if k%3 else ivory,x+.0015*sin(k),z,h+.013+.002*k,w,d,.0021,.00033,(0,0,.012*cos(k*3)))
        y=h+.0283
        for j in range(n+1):
            u=x+w*.891*(j/n-.5)
            box(russet,u,z,y,.001,d*.885,.00064,0)
            if j>=n:continue
            state=(3*j+5)%7
            for k in range(6+state):
                off=z-.24*d+.014*k
                box(ink,u+.44*w/n,off,y+.00041,.008,.006,.00081,0,(0,0,.34*cos(k*3.3)))
                if k%3==0:box(ink,u+.44*w/n,off+.004,y+.00053,.014,.001,.00083,0)
            if signed and j%3!=0:
                box(redrag,u+.42*w/n,z+.354*d,y+.001,.014,.004,.001,0,(0,0,.72))
        for f in [-.441,-.32,.286,.442]:box(russet,x,z+f*d,y,.892*w,.001,.00069,0)
        for k in range(6):box(ink,x+(k-2.5)*.027,z-.383*d,y+.00046,.012,.012,.001,0)
        ring(red,x+.244*w,z+.161*d,y+.001,.025,.0014,21,5)
        box(red,x+.244*w,z+.161*d,y+.001,.017,.011,.0008,0,(0,0,.098))
        box(brass,x-.391*w,z-.057*d,y+.005,.017,d*.392,.007,.002)
        cyl(bright,x-.391*w,z-.057*d,y+.014,.007,.016,11)

    def numeral(x,z,h,s=.01,vertical=False):
        # An engraved Chinese nine, including the turn of the second stroke.
        lines=[[(1,-3),(1,0),(.4,2),(-.6,3),(-2,4)],
               [(-2.7,-.73),(2.6,-.93),(2.1,2.7),(2.67,3.31),(3.82,3.19),(4.13,1.57)]]
        for path in lines:
            tube(ink,[(x+u*s,z if vertical else z+v*s,h-v*s if vertical else h) for u,v in path],.193*s,5,True)

    begin('freight32','汉口 · 司磅员、转运凭单和第九号铜牌')
    table(1.824,.834,.802)
    # Removable brass counterweights and a small beam balance for supplies.
    x=-.543
    z=-.164
    box(black,x,z,.826,.632,.272,.047,.01,seg=2)
    spin(bent,x,z,.847,[(.064,0),(.056,.018),(.04,.024),(.021,.047),(.019,.211),(.031,.241),(.023,.269)],19)
    rod(brass,(x-.219,z,1.093),(x+.247,z,1.102),.012,14)
    cyl(oxide,x,z,1.095,.022,.079,14,(H,0,0))
    rod(steel,(x,z+.028,1.092),(x-.006,z+.027,1.151),.003,7)
    for side in [-1,1]:
        xx=x+side*.207
        h=.912+side*.004
        for j in range(3):
            a=j*tau/3
            tube(bright,[(xx,z,h+.177),(xx+.043*cos(a),z+.043*sin(a),h+.116),(xx+.104*cos(a),z+.104*sin(a),h+.022)],.0027,6)
        spin(bent,xx,z,h,[(.047,0),(.074,.007),(.107,.019),(.109,.025),(.095,.021),(.054,.009)],21)
        ring(brass,xx,z,h+.025,.106,.003,23,5)
        ring(iron,xx,z,h+.182,.012,.003,12,5,(H,0,0))
    for j in range(5):
        xx=-.774+j*.106
        r=.042-.0041*j
        spin(gunmetal,xx,.15,.802,[(r*.871,0),(r,.006),(r*.866,r*1.289),(r*.565,r*1.446),(r*.44,r*1.528),(r*.523,r*1.841)],14)
        cyl(brass,xx,.15,.805+r*1.841,r*.411,.008,15)
    # Two rows of brass tags. One empty peg, its ticket on the table.
    box(ash,.521,-.294,.973,.612,.057,.341,.011,seg=2)
    for s in [-1,1]:
        box(walnut,.521+s*.273,-.299,.845,.061,.176,.083,.005)
        fastener(.521+s*.273,-.217,.856)
    for j in range(9):
        xx=.301+(j%5)*.109
        y=1.092-.124*(j//5)
        cyl(iron,xx,-.239,y,.006,.066,8,(H,0,0))
        if j==8:continue
        ring(tar,xx,-.242,y-.021,.023,.0028,12,5,(H,0,0),.481,1)
        box(brass if j%2 else bright,xx,-.241,y-.077,.064,.006,.077,.005)
        cyl(oxide,xx,-.235,y-.045,.004,.005,10,(H,0,0))
        for k in range(1+j%4):
            box(ink,xx,-.237,y-.061-.011*k,.031,.003,.0028,0)
    manifest32(-.025,.097,.802,.448,.389,9,True)
    for i in range(3):
        box(proof,.459,.099,.805+.004*i,.289,.15,.004,.001,(0,0,.036*cos(i)))
    for k in range(6):box(red,.42,.046+k*.02,.816,.105,.002,.0012,0)
    box(bright,.539,.083,.821,.078,.087,.008,.005)
    cyl(oxide,.539,.047,.826,.004,.004,10)
    numeral(.533,.083,.827,.0083)
    tube(redrag,[(.539,.047,.827),(.569,.009,.821),(.611,.068,.807),(.667,.079,.806),(.694,.032,.806)],.004,6)
    cyl(black,.059,.353,.812,.009,.219,12,(0,H,0))
    cyl(brass,.164,.353,.812,.01,.024,13,(0,H,0))
    cup(.734,.179,.803,1.099)
    finish(17)

    def wheel32(x,z,R):
        h=R+.026
        ring(tyre,x,z,h,R,.026,37,7,(0,H,0))
        ring(gunmetal,x,z,h,R-.024,.012,37,5,(0,H,0))
        ring(steel,x+.005,z,h,R-.031,.006,31,5,(0,H,0))
        spin(lacquer,x,z,h,[(.051,-.073),(.048,-.051),(.031,-.046),(.031,.046),(.048,.051),(.051,.073)],15,(0,H,0))
        for i in range(26):
            t=i*tau/26
            side=1 if i%2 else -1
            u=t+(.653 if i%4<2 else -.653)
            rod(steel,(x+.062*side,z+.041*cos(u),h+.041*sin(u)),
                (x,z+(R-.033)*cos(t),h+(R-.033)*sin(t)),.0033,5)
        cyl(oxide,x,z,h,.022,.231,14,(0,H,0))
        for side in [-1,1]:
            cyl(ferrule,x+.111*side,z,h,.029,.017,6,(0,H,0))
            cyl(gunmetal,x+.092*side,z,h,.038,.026,13,(0,H,0))

    def wrench(x,z,h,length,r):
        box(gunmetal,x,z,h,length,.024,.012,.005)
        box(steel,x,z,h+.006,length*.762,.012,.003,.001)
        x0=x-.5*length
        for q in [-1,1]:
            batten(steel,(x0+.016,z,h),(x0-.019,z+.72*q*r,h),.014,.019,.003)
            box(steel,x0-.035,z+.71*r*q,h,.045,.014,.016,.003,(0,0,-.113*q))
        ring(steel,x+.5*length,z,h,r*.612,.008,15,6)

    begin('tricycle32','汉口 · 货场钳工的三轮工具小车')
    for u in [-1,1]:
        x=.534*u
        wheel32(x,.532,.263)
        batten(lacquer,(x-.092*u,.532,.289),(.356*u,.61,.421),.051,.054,.004)
        box(oxide,.356*u,-.016,.396,.052,1.25,.053,.005)
        box(gunmetal,.441*u,.532,.371,.061,.086,.18,.007)
    cyl(gunmetal,0,.532,.289,.027,1.195,14,(0,H,0))
    wheel32(0,-.754,.231)
    # Front swivel fork, kingpin and tie rods under the tool chest.
    for u in [-1,1]:
        batten(oxide,(.094*u,-.754,.257),(.097*u,-.647,.537),.039,.046,.003)
        batten(lacquer,(.099*u,-.65,.533),(.354*u,-.269,.391),.044,.041)
        batten(oxide,(.115*u,-.611,.377),(.391*u,.423,.293),.023)
    box(gunmetal,0,-.642,.547,.244,.109,.042,.004)
    cyl(steel,0,-.647,.586,.046,.053,14)
    box(lacquer,0,-.551,.611,.641,.259,.041,.004)
    for j in range(7):
        box(elm if j%2 else ash,(j-3)*.119,.102,.446,.116,1.172,.054,.004,s=.923+.073*sin(j*3.1))
    for side in [-1,1]:
        x=.421*side
        box(lacquer,x,.096,.481,.047,1.233,.099,.006)
        box(lacquer,0,.096+.591*side,.483,.867,.043,.104,.005)
        tube(gunmetal,[(x,.293,.424),(x,.613,.534),(x,.806,.901),(x,.914,.961),(x,1.018,.962)],.029,10,True)
        tube(boot,[(x,.829,.934),(x,.917,.962),(x,1.039,.962)],.033,11,True)
        for k in range(6):
            ring(black,x,.937+.018*k,.962,.032,.004,13,5,(H,0,0))
        for z in [-.394,.581]:
            box(oxide,x,z,.573,.061,.067,.293,.004)
            cyl(ferrule,x+.036*side,z,.673,.013,.015,7,(0,H,0))
        box(wet,x,.085,.644,.031,1.092,.057,.004)
        box(elm,0,.106+.512*side,.565,.812,.036,.191,.005)
    cyl(lacquer,0,.826,.904,.024,.845,14,(0,H,0))
    # Two shallow drawers with recessed pulls. The tray sides are lower
    # than the raised handles so a standing observer can see inside.
    box(ash,-.134,-.039,.592,.483,.694,.239,.006)
    for i in range(2):
        box(wet,-.134,.319,.536+.116*i,.461,.027,.099,.005)
        handle(-.134,.336,.536+.116*i,.134)
    for t in [-1,1]:
        box(elm,-.134+.244*t,-.039,.734,.026,.74,.073,.004)
        box(wood,-.134,-.039+.356*t,.731,.499,.027,.071,.004)
    for i in range(4):
        wrench(-.13,-.268+.129*i,.722,.291-.018*i,.048-i*.004)
    for j in range(7):
        x=-.307+.056*j
        cyl(oxide,x,.231,.727,.022,.029,6)
        cyl(iron,x,.231,.744,.012,.006,12)
    # Riveted oilcan with a narrow rolled spout and flat thumb pump.
    x=.259
    z=-.136
    spin(tinned,x,z,.472,[(.103,0),(.119,.021),(.122,.192),(.101,.233),(.059,.267),(.053,.301)],23)
    for h,r in [(.492,.115),(.671,.121),(.769,.053)]:
        ring(iron,x,z,h,r,.005,21,5)
    cyl(oxide,x,z,.791,.044,.046,16)
    spin(tinned,x,z,.791,[(.019,0),(.014,.057),(.008,.192),(.009,.228)],15,(-.578,0,0))
    cyl(iron,x,z+.127,.986,.01,.013,10,(-.578,0,0))
    tube(steel,[(x,z-.042,.758),(x,z-.173,.766),(x,z-.215,.708),(x,z-.171,.602),(x,z-.11,.547)],.015,9,True)
    for j in range(5):
        cyl(iron,x,z+.12,.507+.039*j,.006,.009,8,(H,0,0))
    rod(steel,(x,z-.047,.778),(x,z-.142,.854),.008,10)
    box(wet,x,z-.167,.855,.053,.069,.017,.005)
    cloth(kit,.258,.233,.502,.237,.414,.167,4,.003)
    for j in range(3):
        box(tar,.258,.131+j*.101,.623,.034,.077,.051,.005,(0,.44,0))
    box(iron,0,.625,.558,.314,.018,.103,.004)
    for x in [-.124,.124]:fastener(x,.64,.558)
    finish(17)

    def lamp(x,z,y):
        spin(lacquer,x,z,y,[(.098,0),(.108,.011),(.117,.036),(.116,.075),(.088,.095),(.086,.118)],23)
        ring(steel,x,z,y+.044,.115,.006,23,6)
        cyl(tea,x+.091,z,y+.09,.028,.037,12,(0,.412,0))
        cyl(oxide,x+.106,z,y+.11,.025,.017,10,(0,.412,0))
        spin(wick,x,z,y+.118,[(.052,0),(.078,.011),(.086,.041),(.081,.116),(.067,.162),(.052,.191)],22)
        for j in range(13):
            a=.12+j*.235
            box(iron,x+.099*cos(a),z-.099*sin(a),y+.214,.013,.027,.209,.002,(0,0,-a))
        for s in [-1,1]:
            box(lacquer,x+s*.091,z+.05,y+.217,.017,.111,.202,.002)
            tube(oxide,[(x+s*.073,z,y+.058),(x+s*.139,z,y+.118),(x+s*.143,z,y+.259),(x+s*.102,z,y+.339)],.013,7)
            cyl(iron,x+s*.137,z,y+.289,.017,.053,13,(0,H,0))
        for j in range(8):
            box(lacquer,x,z+.106,y+.133+j*.023,.177,.033,.016,.003,(-.224,0,0))
        for h in [.111,.319]:
            ring(iron,x,z,y+h,.104,.008,22,6)
        spin(iron,x,z,y+.307,[(.117,0),(.124,.008),(.109,.021),(.06,.045),(.057,.072),(.071,.082),(.057,.089)],22)
        for j in range(11):
            a=j*tau/11
            box(coal,x+.057*cos(a),z+.057*sin(a),y+.367,.007,.016,.022,.002,(0,0,a))
        tube(steel,[(x+.148*cos(j*pi/21),z-.019*sin(j*pi/21),y+.283+.224*sin(j*pi/21)) for j in range(22)],.006,7)
        cyl(elm,x,z-.019,y+.506,.011,.104,11,(0,H,0))

    def pennant(x,h,width,length,phase):
        # A cloth strip laid out for identification on the gangplank.
        # First follow the tabletop, then drape over the rolled edge.
        verts=[]
        faces0=[]
        for j in range(21):
            t=j/20
            for k in range(6):
                q=k/5-.5
                xx=x+q*width+.014*sin(t*8+phase)
                z=.083+.819*min(t,.398)+.022*sin(t*8+.511)*max(0,t-.4)
                y=h+.009-length*max(0,t-.395)-.02*(t**17)*sin(k*2.141+phase)
                wave=.004*cos(q*13+3*t+phase)
                verts.append((xx,z+(.024+wave*3 if t>.39 else 0),y+(wave if t<=.39 else 0)))
                if j and k:
                    i=j*6+k
                    faces0.append((i-7,i-6,i,i-1))
        mesh(verts,faces0,redrag,(0,0,0),None,.889+.138*cos(phase),True)
        mesh(verts,[p[::-1] for p in faces0],redrag,(0,0,0),None,.776,True)
        for k in [0,5]:
            tube(red,[verts[i*6+k] for i in range(21)],.002,4)

    begin('hanTally32','汉口江岸 · 登船名册、红布条与遮光灯')
    table(1.696,.81,.799)
    lamp(-.611,-.091,.799)
    # Removable token rack. Slips hang by their corner holes on iron pegs.
    box(wet,.312,-.34,.942,.936,.047,.294,.004)
    box(elm,.312,-.34,1.099,1.006,.058,.033,.005)
    for x in [-.11,.736]:
        box(iron,x,-.312,.824,.087,.079,.048,.004)
        fastener(x,-.266,.829)
    for i in range(8):
        xx=-.061+.105*i
        cyl(iron,xx,-.298,1.051,.005,.093,8,(H,0,0))
        if i in [3,5]:continue
        ring(hemp,xx,-.271,1.029,.024,.003,13,5,(H,0,0),.46,1)
        box(split,xx,-.273,.946,.067,.008,.142,.004,s=.918+.106*sin(3.74*i))
        cyl(coal,xx,-.267,1.006,.004,.003,9,(H,0,0))
        for k in range(i%4+1):
            box(ink,xx,-.267,.976-.016*k,.026,.003,.005,.001)
        if i%2:
            box(redrag,xx,-.27,.906,.069,.016,.019,.003)
    manifest32(-.077,.053,.799,.524,.413,13,True)
    for i in range(3):
        paperbook(.49,-.103,.8+.026*i,.032*sin(i),ledger if i%2 else burgundy)
    for i in range(3):
        pennant(.289+.131*i,.802,.096,.492+.138*cos(i*3.1),i)
    cyl(lacquer,-.055,.323,.808,.009,.207,13,(0,H,0))
    cyl(bright,.052,.323,.808,.008,.024,11,(0,H,0))
    spin(ink,-.34,-.207,.801,[(.041,0),(.056,.011),(.054,.076),(.034,.086),(.027,.119)],18)
    cyl(boot,-.34,-.207,.929,.026,.023,12)
    box(ash,-.578,.248,.812,.221,.144,.026,.006)
    for j in range(6):
        box(proof,-.579,.249,.826+.003*j,.189,.122,.003,.001,(0,0,.087*sin(j*8)))
    ring(red,-.571,.25,.843,.035,.002,19,5)
    for k in range(3):
        box(ink,-.543,.216+.018*k,.843,.047,.005,.001,0)
    cup(.704,.161,.799,1.066)
    finish(17)

    begin('bollard32','江岸 · 走锚绞盘、倒链与防磨缆')
    # Pier sleepers with through-bolts. The sawn cheeks carry a hand winch
    # while a separate block on the rear gallows takes the weight of the anchor.
    for u in [-1,1]:
        z=.449*u
        box(wet,0,z,.069,1.673,.181,.138,.011,seg=2)
        for q in [-1,1]:
            x=.679*q
            box(elm,x,0,.18,.159,1.224,.097,.008)
            cyl(gunmetal,x,z,.235,.027,.019,14)
            cyl(ferrule,x,z,.253,.017,.019,6)
        box(lacquer,.351,z,.171,.576,.116,.076,.004)
    for k in range(7):
        box(ash if k%2 else elm,.002,(k-3)*.117,.249,1.529,.114,.042,.004,s=.857+.103*sin(k))
    for x in [-.703,.046]:
        box(wet,x,-.19,.943,.109,.131,1.413,.01)
        batten(ash,(x,-.529,.197),(x,-.21,1.256),.077,.061)
        batten(ash,(x,.243,.213),(x,-.184,1.016),.087,.073)
        for h in [.467,1.494]:
            box(oxide,x,-.19,h,.12,.146,.051,.004)
            fastener(x,-.112,h,.012)
    box(elm,-.328,-.193,1.612,1.034,.19,.146,.012,seg=2)
    for x in [-.705,.052]:
        box(iron,x,-.196,1.608,.112,.204,.157,.006)
        fastener(x,-.092,1.607,.018)
    box(lacquer,-.329,-.165,1.611,.162,.258,.158,.006)
    ring(gunmetal,-.328,-.089,1.49,.063,.016,19,6,(H,0,0))
    cyl(patina,-.331,-.087,1.352,.124,.119,21,(H,0,0))
    cyl(lacquer,-.331,-.014,1.352,.119,.028,24,(H,0,0))
    cyl(oxide,-.331,.01,1.352,.079,.029,21,(H,0,0))
    fastener(-.331,.029,1.352,.027)
    # Interleaved links. The two returns pass in front of the shell and
    # belly out under their own weight below the geared handwheel.
    for j in range(8):
        ring(iron if j%3 else patina,-.332,-.093,1.229-j*.044,.03,.007,11,5,(H,0,H*(j%2)),.628,1)
    for j in range(23):
        if j<10:
            x=-.448
            h=1.338-j*.049
        elif j<14:
            a=pi*(j-9)/5
            x=-.331-.116*cos(a)
            h=.898-.08*sin(a)
        else:
            x=-.214
            h=.901+(j-14)*.05
        ring(gunmetal if j%3 else patina,x,-.036,h,.032,.006,11,5,(H,0,H*(j%2)),.588,1)
    # Worn stock anchor, tapered shank, twin flukes and crown.
    ring(iron,-.331,-.093,.869,.047,.012,19,6,(H,0,0))
    spin(gunmetal,-.331,-.093,.324,[(.042,0),(.051,.038),(.039,.079),(.026,.413),(.032,.486),(.025,.514)],12)
    cyl(iron,-.331,-.093,.753,.021,.44,14,(0,H,0))
    for s in [-1,1]:
        cyl(patina,-.331+.203*s,-.093,.753,.028,.052,11,(0,H,0))
        tube(gunmetal,[(-.331,-.093,.348),(-.331+.143*s,-.093,.371),(-.331+.203*s,-.093,.427),(-.331+.25*s,-.093,.528)],.027,7,True)
        v=[(-.242*s,-.052,0),(-.242*s,.052,0),(-.276*s,0,.132),(-.208*s,0,.029)]
        f=[(0,1,2),(0,3,1),(1,3,2),(2,3,0)]
        mesh(v,f if s<0 else [q[::-1] for q in f],oxide,(-.331,-.093,.482))
    # Rope winch. A pawl catches against an actual toothed ratchet.
    x=.411
    y=.672
    z=.039
    for u in [-1,1]:
        xx=x+.218*u
        for q in [-1,1]:
            batten(oxide,(xx,z+q*.264,.278),(xx,z,y),.071,.09,.004)
            box(lacquer,xx,z+q*.233,.285,.113,.196,.036,.004)
            cyl(steel,xx,z+.291*q,.313,.017,.028,6)
        cyl(iron,xx,z,y,.085,.089,15,(0,H,0))
        cyl(lacquer,x+.158*u,z,y,.213,.027,27,(0,H,0))
        ring(patina,x+.158*u,z,y,.206,.013,27,6,(0,H,0))
    cyl(steel,x,z,y,.051,.599,16,(0,H,0))
    cyl(ash,x,z,y,.121,.342,21,(0,H,0))
    turn(x,z,y,.141,8,.263,hemp,0,20)
    cyl(gunmetal,.694,z,y,.131,.036,21,(0,H,0))
    for i in range(16):
        a=i*tau/16
        box(oxide,.694,z+.13*cos(a),y+.13*sin(a),.037,.033,.028,.002,(a+.27,0,0))
    batten(steel,(.692,.264,.379),(.692,.137,.57),.047,.041)
    cyl(iron,.665,.264,.379,.021,.103,11,(0,H,0))
    batten(gunmetal,(.728,z,y),(.728,.233,.856),.032,.047,.004)
    cyl(iron,.728,z,y,.041,.056,9,(0,H,0))
    cyl(wood,.797,.233,.856,.034,.145,13,(0,H,0))
    # Short bollard and a thick hawser with a replaceable chafe sleeve.
    spin(wet,-.379,.329,.269,[(.088,0),(.095,.021),(.069,.09),(.068,.344),(.089,.392),(.082,.453)],18)
    for h,r in [(.299,.094),(.69,.089)]:cyl(iron,-.379,.329,h,r,.042,19,None,False)
    turn(-.379,.329,.495,.092,5,.21,cord,2,16)
    tube(hemp,[(-.285,.328,.591),(-.224,.219,.618),(-.054,.154,.721),(.069,.069,.779),(.221,.022,.812),(.39,.054,.816)],.021,9,True)
    tube(tar,[(-.206,.204,.626),(-.052,.158,.723),(.053,.081,.769)],.028,9,True)
    tube(hemp,[(-.288,.328,.393),(-.278,.46,.314),(-.429,.507,.284),(-.58,.476,.282),(-.694,.37,.282)],.02,8,True)
    finish(17)

    def pliers(x,z,h):
        # Lineman's pliers. The two halves cross at the riveted pivot;
        # grooves cut across the inside faces of the short jaws.
        for q in [-1,1]:
            tube(gunmetal,[(x-.191,z+q*.036,h),(x-.17,z+q*.043,h),(x-.079,z+q*.031,h),(x-.014,z+q*.019,h),(x+.031,z-q*.013,h)],.009,8,True)
            tube(boot,[(x-.192,z+q*.036,h),(x-.17,z+q*.043,h),(x-.076,z+q*.031,h)],.012,9,True)
            box(steel,x+.046,z-q*.011,h,.052,.014,.021,.003,(0,0,.056*q))
            for j in range(8):
                box(iron,x+.039+.004*j,z-q*.004,h,.0016,.003,.019,.0004)
            for t in [.131,.14,.149]:
                box(gunmetal,x-t,z+q*.039,h,.003,.024,.02,.001)
        cyl(oxide,x,z,h,.028,.022,17)
        cyl(steel,x,z,h+.011,.017,.005,17)
        cyl(brass,x,z,h+.015,.008,.006,11)

    begin('pliers32','黄梅 · 巡线员工具架、断木和钢丝钳')
    for side in [-1,1]:
        x=.638*side
        for u in [-1,1]:
            batten(wet,(x,.309*u,.011),(x,.226*u,.632),.071,.074,.005)
            box(gunmetal,x,.301*u,.031,.081,.082,.062,.005)
            box(iron,x,.224*u,.609,.094,.079,.082,.004)
        box(ash,x,0,.208,.061,.692,.071,.004)
        box(wood,0,.228*side,.596,1.462,.058,.096,.005)
    for j in range(6):
        box(elm if j%3 else ash,0,.119*(j-2.5),.661,1.568,.116,.063,.005,s=.874+.097*cos(2.27*j))
        box(wet,0,.091*(j-2.5),.269,1.401,.087,.057,.004)
    # Marks on a split sleeper. The light end splinters have individually
    # varying lengths and tips. Four tally groups continue along the edge.
    for x in [-.619,.318]:
        box(ash,x,-.279,.868,.066,.055,.516,.006)
        fastener(x,-.249,.753)
    box(elm,-.147,-.246,.983,1.073,.063,.228,.005,(0,.025,0))
    for i in range(23):
        y=.86+.0093*i
        w=rnd.uniform(.012,.143)
        v=[(0,-.031,0),(0,.031,0),(0,.031,.011),(0,-.031,.011),(w,.011*sin(i),.012*sin(i*3.23))]
        mesh(v,[(0,3,2,1),(0,1,4),(1,2,4),(2,3,4),(3,0,4)],split if i%3 else ash,(.382,-.246,y))
    for i in range(4):
        x=-.542+.229*i
        for j in range(i+1):
            u=x+.024*j
            tube(ink,[(u,-.211,1.057),(u-.008,-.211,1.019),(u-.012,-.211,.994)],.0043,5,True)
        box(split,x+.008,-.214,.934,.128,.009,.006,.001,(0,.09*sin(i),0))
        if i<3:
            tube(ink,[(x+.133,-.211,1.013),(x+.164,-.211,1.001),(x+.139,-.211,.984)],.0032,5)
    for x in [-.622,.319]:fastener(x,-.209,.963)
    # Porcelain insulators on a row of copper posts.
    for k in range(4):
        x=-.549+.215*k
        spin(enamel,x,-.108,.693,[(.033,0),(.045,.012),(.026,.028),(.029,.052),(.043,.06),(.043,.073),(.028,.08),(.026,.107)],14)
        cyl(bright,x,-.108,.813,.013,.039,8)
        ring(tea,x,-.108,.786,.031,.004,14,5)
        tube(tar,[(x,-.096,.79),(x+.011,-.092,.862),(x+.011,-.144,.92),(x+.011,-.216,.93)],.006,6)
    # Pliers are placed beside the order, not at the bottom of the bag.
    box(oil,-.162,.136,.696,.422,.193,.005,.002,(0,0,.044))
    pliers(-.092,.128,.712)
    cyl(elm,-.163,.268,.705,.013,.231,13,(0,H,0))
    spin(gunmetal,-.323,.268,.705,[(.002,-.034),(.013,.023),(.012,.061)],13,(0,H,0))
    turn(-.543,.135,.731,.106,5,.071,tar,2,19)
    tube(tar,[(-.437,.135,.767),(-.411,.246,.729),(-.468,.316,.705),(-.604,.333,.703),(-.738,.261,.703)],.009,7)
    tube(tea,[(-.729,.261,.703),(-.754,.228,.699),(-.738,.19,.699)],.003,5)
    # A worn canvas bag with a leather piped rim, flaps and side bellows.
    box(kit,.497,.047,.838,.457,.287,.289,.049,seg=3)
    cloth(kit,.497,.047,.99,.451,.292,.071,6,.003)
    for s in [-1,1]:
        x=.496+.119*s
        box(linen,x,.203,.821,.184,.062,.179,.011,seg=2)
        box(kit,x,.233,.873,.194,.034,.082,.011)
        box(boot,x,.253,.844,.034,.012,.129,.005)
        fastener(x,.261,.865,.008)
        tube(boot,[(x,-.089,.796),(x,-.093,.973),(x,-.022,1.046),(x,.104,1.044),(x,.178,.968),(x,.213,.915)],.012,6)
    tube(boot,[(.281,.061,.937),(.362,.062,1.073),(.46,.07,1.141),(.554,.075,1.144),(.691,.081,1.063),(.704,.079,.922)],.017,8,True)
    for i in range(15):
        cyl(chalk,.303+.027*i,.193,.941,.002,.007,7,(H,0,0))
    strapped_box(.247,0,.301,.601,.421,.207,ash)
    for i in range(3):
        x=-.497+.159*i
        cyl(elm,x,.027,.409,.033,.225,14)
        for h in [.316,.508]:cyl(wet,x,.027,h,.073,.022,17)
        turn(x,.027,.411,.062,11,.167,tar if i%2 else hemp)
    finish(17)

    def glove(x,z,y,hand):
        # Laid down palms-first. Individual fingers have separate tips,
        # knuckles and a mud stain that starts at the bent cuff.
        box(linen,x,z-.082,y+.016,.113,.069,.028,.011,seg=2)
        for j in range(9):
            box(felt,x+(j-4)*.012,z-.083,y+.029,.008,.064,.006,.002)
        ellipse(felt,x,z-.012,y+.021,.061,.068,.021,n=18,steps=7)
        for i in range(4):
            xx=x+.026*hand*(i-1.5)
            size=[.066,.082,.076,.058][i]
            dx=hand*(i-1.5)*.006
            path=[(xx,z+.021,y+.021),(xx+dx*.39,z+.047,y+.019),(xx+dx*.77,z+.031+size*.68,y+.016),(xx+dx,z+.031+size,y+.014)]
            tube(felt,path,.0124,8,True)
            ellipse(mud if i==3 else felt,*path[-1],.012,.014,.012,n=10,steps=5)
            rod(linen,(xx-.011,z+.052,y+.028),(xx+.011,z+.053,y+.027),.002,6)
        tube(felt,[(x-.039*hand,z-.023,y+.018),(x-.063*hand,z+.003,y+.019),(x-.081*hand,z+.033,y+.015)],.016,9,True)
        for j in range(23):
            u=.039*cos(j*2.492)
            v=.037*sin(j*2.492)
            h=y+.021+.021*math.sqrt(max(0,1-(u/.061)**2-(v/.068)**2))
            ellipse(mud if j%3 else hemp,x+u,z-.012+v,h,.007+.004*sin(j),.004,.002,(0,0,.89*j),n=6,steps=3)

    begin('rescue32','田家镇 · 包扎挑担、搪瓷盘和泥手套')
    for u in [-1,1]:
        x=u*.494
        for s in [-1,1]:
            z=s*.357
            box(wet,x,z,.056,.702,.081,.112,.006)
            for t in [-1,1]:
                box(elm,x+.301*t,z,.32,.056,.061,.526,.005)
                fastener(x+.302*t,z+.034*s,.174)
            box(wet,x,z,.487,.682,.072,.096,.006)
            box(wood,x+.312*s,0,.277,.047,.689,.29,.006)
            box(linen,x,z,.299,.544,.026,.269,.003)
            box(redrag,x,z+.016*s,.319,.161,.006,.047,.001)
            box(redrag,x,z+.016*s,.319,.047,.006,.161,.001)
            for k in range(8):
                box(hemp,x+.242,z+.019*s,.186+k*.031,.019,.005,.012,.002)
        for j in range(6):
            box(ash,x+.098*(j-2.5),0,.106,.095,.726,.042,.004,s=.894+.092*sin(j*2))
        for k in range(5):
            box(elm if k%3 else ash,x,.137*(k-2),.493,.593,.133,.042,.005)
        # Front and rear bridles rise to a mortise in the shoulder pole.
        for s in [-1,1]:
            xx=x+u*.246*s
            for q in [-1,1]:
                tube(hemp,[(xx,q*.361,.467),(xx,q*.374,.552),(x+u*s*.209,q*.342,.711),(x+u*s*.106,q*.201,.957),(x+u*s*.031,q*.063,1.12),(x+u*s*.011,0,1.172)],.01,7,True)
        turn(x,0,1.12,.053,6,.081,tar,0)
    # A shallow arch in the pole. The shape is a continuous section.
    pts=[]
    faces0=[]
    for i in range(25):
        t=i/12-1
        for u,v in [(-.045,-.02),(.045,-.02),(.045,.02),(-.045,.02)]:
            pts.append((t*.872,u,1.159-.107*t*t+v))
        if i:
            for k in range(4):
                a=(i-1)*4+k
                b=(i-1)*4+(k+1)%4
                faces0.append((a,b,b+4,a+4))
    faces0.extend([(3,2,1,0),(96,97,98,99)])
    mesh(pts,faces0,elm,(0,0,0))
    box(kit,0,0,1.161,.261,.13,.072,.031,seg=2)
    for s in [-1,1]:
        cyl(oxide,.617*s,0,1.104,.014,.101,11)
        turn(.093*s,0,1.155,.067,3,.039,hemp,0)
    # Enamel tray and rolled cotton dressings, cut ends visibly spiralled.
    x=-.492
    z=.059
    box(enamel,x,z,.535,.383,.415,.043,.017,seg=3)
    for s in [-1,1]:
        box(enamel,x,z+.194*s,.578,.378,.028,.071,.009)
        box(enamel,x+.181*s,z,.578,.024,.374,.071,.009)
        box(indigo,x,z+.194*s,.616,.377,.026,.011,.004)
        box(indigo,x+.181*s,z,.616,.026,.387,.011,.004)
    for i in range(4):
        xx=x+.078*(i-1.5)
        cyl(ivory,xx,z+.101,.612,.036,.111,17)
        tube(linen,[(xx+.034*i/44*cos(i*.52),z+.101+.034*i/44*sin(i*.52),.668) for i in range(45)],.0021,4)
    for j in range(3):
        box(felt if j%2 else ivory,x,z-.063,.569+j*.026,.269,.141,.027,.008,(0,0,.044*cos(j)))
    for j in range(3):
        bottle(-.591+.099*j,-.237,.515,.036,.145+.042*(j%2),amber if j%2 else glass)
    # Cotton gloves on a closed medical case, folded arm sling behind it.
    strapped_box(.496,.132,.511,.393,.311,.149,kit,True)
    glove(.408,.123,.658,1)
    glove(.578,.157,.658,-1)
    cloth(blue,.498,-.149,.531,.346,.206,.116,3,.002)
    for u in [-1,1]:
        tube(ivory,[(.496+.121*u,z,h) for z,h in [(-.239,.55),(-.166,.642),(-.081,.612),(-.057,.545)]],.008,6)
    # Collapsible litter poles secured on the outside of the baskets.
    for j in range(2):
        rod(wood,(-.866,-.442,.21+.079*j),(.866,-.442,.21+.079*j),.031,13)
        for u in [-1,1]:
            turn(.741*u,-.442,.21+.079*j,.034,8,.131,hemp,0)
    box(linen,0,-.447,.246,1.211,.103,.174,.029,seg=2)
    for u in [-1,1]:
        tube(tar,[(.489*u,z,h) for z,h in [(-.356,.166),(-.477,.139),(-.515,.193),(-.516,.337),(-.459,.366),(-.351,.37)]],.015,7,True)
    finish(17)

build_han32()
