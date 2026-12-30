# Original flat-bottomed inshore working boat. Frames, floors and bent
# strakes share the same station curve. The hull is not a painted surface.
pitch=mat('船底 · 桐油灰',0x483326,.704,0,1)
repair=mat('补过的红松',0x915533,.799,0,1)
oiled=mat('红松外板',0x613c2a,.69,0,1)
scuff=mat('晒白的松木',0xb09165,.77,0,1)
heart=mat('槐木 · 肋骨',0x6e4e31,.86,0,1)
lap=mat('捻缝 · 油麻',0x392a20,.936)
bluewash=mat('漆 · 靛灰',0x375260,.62,0,1)
whitewash=mat('船舷 · 粉灰',0xb9b4a0,.58,0,1)
reed=mat('鱼篓 · 套口',0x9a743f,.97,0,1)
hemp=mat('麻线 · 渔网',0x7e684f,.969,0,2)
pale=mat('蓬布 · 褪色',0xbdac89,.97,0,2)
seal=mat('船钉',0x554939,.621,.63)
redskin=mat('老船漆',0x794334,.745,0,1)
def strake(ma,spans,shade=1.):
    # Each ring looks into the next station. Recompute the winding for
    # port and starboard instead of mirroring the normals through the keel.
    verts=[v for section in spans for v in section]
    polys=[]
    k=len(spans[0])
    for j in range(len(spans)-1):
        for i in range(k):
            a=k*j+i;b=k*j+(i+1)%k
            polys.append((a,b,b+k,a+k))
    polys.extend([tuple(reversed(range(k))),tuple(range(len(verts)-k,len(verts)))])
    if (Vector(verts[1])-Vector(verts[0])).cross(Vector(verts[2])-Vector(verts[0])).dot(Vector(verts[k])-Vector(verts[0]))<0:
        polys=[tuple(reversed(p)) for p in polys]
    mesh(verts,polys,ma,(0,0,0),shade=shade)
def frames(t):
    z=5.54*(t-.5)
    stem=1-(1-min(t/.49,1))**2.22
    W=.079+.785*stem*(1-.349*max(0,(t-.494)/.506)**2.05)
    H=.177*(1-t)**5+.069*t**4
    Y=.626+.313*(1-t)**4+.115*t**3
    return z,W,H,Y
def point(t,k,s,offset=0,lift=0):
    z,w,h,Y=frames(t)
    r=(.648+.419*k-.067*k*k)
    return ((w*r+offset)*s,z-.127*k*(1-t)**4+.069*k*t**4,h+(Y-h)*k+lift)
def spar(s,t,u,d,ma,w=.039,w2=.024,n=32):
    strake(ma,[[point(j/n,k,s,d+b,l) for b,l,k in [(-w,0,t),(w,0,t),(w,.0,u),(-w,0,u)]] for j in range(n+1)])
def bareboat(stage=0):
    N=34
    for side in [-1,1]:
        for j in range(6):
            k=j/6
            if (stage and j>=2 and side>0) or (stage and j>=4):continue
            a=k+.003;b=k+1/6-.004
            pl=[pitch,pitch,repair,oiled,repair,bluewash]
            if stage:pl=[oak,oiled,repair,bark,wood,sapwood]
            spar(side,a,b,0,pl[j],.018,.014,N)
            if j>1:
                tube(lap,[point(r/N,a,side,.014) for r in range(N+1)],.0042,5)
                for r in range(13):
                    t=(r+1)/14;x,z,y=point(t,(a+b)/2,side,.023)
                    cyl(seal,x,z,y,.008,.011,7,(0,H,0))
        if not stage:
            spar(side,.728,.779,.029,whitewash,.012,.01)
            spar(side,.936,1.04,.014,oiled,.054)
            tube(scuff,[point(r/N,1.039,side,.04) for r in range(N+1)],.012,6)
        for j in range(14):
            t=(j+.8)/14.9
            strake(heart,[[tuple(Vector(point(t,k,side,-.055+b))+Vector((0,z,0))) for b,z in [(-.031,-.038),(.031,-.038),(.031,.038),(-.031,.038)]] for k in [0,.23,.56,.79,.978]])
    # Long grain runs in the direction of travel.
    for j in range(-4,5):
        strake(pitch if not j else oak,[[((j+b)*frames(i/N)[1]*.143,frames(i/N)[0],frames(i/N)[2]+h) for b,h in [(-.492,-.009),(.492,-.009),(.492,.036),(-.492,.036)]] for i in range(N+1)],rng.uniform(.837,1.06))
    for j in range(14):
        t=(j+.8)/14.9;z,w,h,y=frames(t)
        box(heart,0,z,h+.065,w*1.31,.083,.089,.004)
    strake(heart,[[tuple(Vector(point(i/N,0,1))+Vector((-frames(i/N)[1]*.648+x,0,y))) for x,y in [(-.042,-.042),(.042,-.042),(.042,.018),(-.042,.018)]] for i in range(N+1)])
    batten(oiled,(0,-2.731,.133),(0,-2.932,1.004),.123,.181,.008)
    batten(iron,(0,-2.825,.134),(0,-2.994,.968),.036,.062)
    # Slatted transom, stern cap and copper wear plate.
    for i in range(6):
        h=.118*(i+.5)+.075
        box(oiled if i%3 else heart,0,2.748+.012*i,h,.81+i*.077,.052,.118,.004,(-.091,0,0))
    box(wood,0,2.797,.788,1.294,.131,.074,.009)
    for s in [-1,1]:
        box(iron,s*.328,2.867,.617,.062,.02,.401)
        for j in range(3):cyl(seal,s*.328,2.886,.484+.127*j,.017,.019,8,(H,0,0))
    if stage:return
    for t in [.233,.489,.829]:
        z,w,h,Y=frames(t)
        for s in [-1,1]:
            box(heart,s*(w*.791),z,h+.285,.116,.431,.067,.005)
        for i in [-1,1]:
            box(wood if t<.5 else scuff,0,z+.09*i,h+.368,w*1.768,.179,.079,.004)
            for a in [-1,1]:cyl(seal,w*.788*a,z+.09*i,h+.414,.013,.011,8)
    for i in range(6):
        t=.017+i*.031;x,z,y=point(t,.856,1)
        box(heart if i%3 else oak,0,z,y-.028,2*x,.169,.046,.006,(.192,0,0))
    for i in range(8):
        x,z,y=point(i*.093+.213,.922,1,-.011)
        if i in [1,5]:
            for s in [-1,1]:
                box(oak,s*x,z,y+.05,.138,.209,.126,.011)
                rod(heart,(s*x,z,y+.023),(s*x,z,y+.268),.033,11)
                for j in range(3):ring(twist,s*x,z,y+.113+j*.017,.044,.009,12,5)
        elif i%2==0:
            for s in [-1,1]:cyl(seal,x*s,z,y+.081,.024,.015,8)
    for q in [-1,1]:
        rod(wood,(q*.124,1.71,.606),(q*.53,-1.414,.624),.026,12)
        batten(heart,(q*.124,1.71,.606),(q*.079,2.189,.606),.106,.027,.006)
        for j in range(2):ring(twist,q*.32,.269+j*.029,.624,.039,.012,14,5,(H,0,0))
    sling(-.337,-.684,.108,.197,.244,5)
    banded(.281,-.699,.112,.149,.264,bark,False)
    strapped_box(.017,.589,.111,.577,.426,.23,oak)
    for s in [-1,1]:
        for j in range(12):
            t=.531+j*.019;x,z,y=point(t,.993,s,.051)
            tube(hemp,[(x,z,y),(x+.032*s,z,y-.121),(x+.032*s,z+.114,y-.117),(x,z+.137,y)],.008,6)
            if j%2==0:ellipse(cord,x+.032*s,z+.031,y-.098,.036,.074,.039,n=10,steps=6)
        for i in range(4):
            rope((.639*s,1.134,.394),(.701*s,.362,.471),.097+.014*i,.059,.011,hemp,19,6)
sapwood=mat('槐木去皮',0xa88159,.82,0,1)
begin('skiff28','渤海岸 · 木渔船')
bareboat()
finish(16)
begin('mould28','排船铺 · 底骨与肋材')
bareboat(1)
for z in [-1.673,0,1.593]:
    box(sapwood,0,z,-.281,2.419,.193,.172,.012)
    box(burnt,0,z,-.111,.942,.19,.144,.011)
    for s in [-1,1]:
        x,z0,Y=point((z/5.54)+.5,.492,s,.022)
        batten(wood,(s*1.129,z,-.261),(x,z,Y),.116,.12,.004)
        cyl(iron,1.044*s,z+.109,-.21,.024,.071,10,(H,0,0))
        box(nut,s*1.106,z,-.169,.194,.219,.088,.004)
for t in [.131,.284,.544,.761,.913]:
    z,w,h,y=frames(t)
    batten(wood,(-w+.032,z,y-.1),(w-.032,z,y-.1),.051,.067)
    for s in [-1,1]:
        for k in range(4):
            ring(twist,s*(w-.031),z+.017*k-.026,y-.085,.061,.011,15,5,(H,0,0))
finish(16)

# Crabbing pots, sled-mounted craft bench, caulking irons and a bowsaw.
begin('traps28','海货行 · 竹笼与网梭')
def creel(x,z,y,r,h,N=29):
    for i in range(N):
        a=tau*i/N
        tube(reed,[(x+cos(a)*w*r,z+sin(a)*w*r,y+b*h) for w,b in [(.716,0),(.943,.281),(1,.513),(.901,.775),(.46,1),(.309,.712)]],.008,4)
    for j in range(17):
        t=j/16
        W=.728+.26*sin(t*pi)-.267*t**4
        ring(cane if j%2 else reed,x,z,y+h*t,r*W,.008 if j%4 else .013,N,4)
    for t,w in [(.013,.739),(.986,.47),(.726,.306)]:
        ring(twist,x,z,y+h*t,r*w,.017,N,5)
    for i in range(3):
        a=i*tau/3
        tube(oiled,[(x+cos(a)*w*r,z+sin(a)*w*r,y+b*h) for w,b in [(.711,0),(.932,.281),(.975,.493),(.879,.768),(.43,1)]],.018,5)
    ring(twist,x,z,y+h*.514,r*1.014,.018,N,6)
    for s in [-1,1]:ring(hemp,x+r*1.022*s,z,y+h*.503,.071,.013,14,6,(0,H,0))
cane=mat('编条 · 褪色',0xc19554,.794,0,1)
creel(-.386,-.26,.01,.409,.726)
creel(.433,-.197,.01,.357,.607,23)
sling(-.249,.426,.027,.381,.201,4)
for j in range(4):
    a=j*.013
    box(wood,.492,.341,.028+.021*j,.542,.087,.016,.004,(0,0,a+sin(j)*.3))
    box(walnut,.483,.341,.034+.021*j,.151,.023,.013,.002)
finish(12)
begin('caulk28','船匠 · 木作台与捻缝工具')
for x in [-.965,.954]:
    for s in [-1,1]:
        batten(heart,(x,s*.371,.038),(x,s*.252,.781),.093,.102,.009)
        cyl(iron,x,s*.287,.624,.014,.063,9,(H,0,0))
    box(heart,x,0,.24,.064,.754,.086,.006)
    box(heart,x,0,.748,.194,.853,.11,.005)
for z in [-.297,.297]:
    box(oiled,0,z,.523,2.073,.076,.154,.004)
for j in range(6):
    box([sapwood,wood,wood,scuff,heart,wood][j],0,(j-2.5)*.137,.846,2.39,.136,.091,.005)
for s in [-1,1]:
    for z in [-.316,0,.316]:cyl(iron,.956*s,z,.896,.011,.014,9)
    box(sapwood,s*1.131,.086,1.195,.064,.082,.622)
    box(heart,s*.988,-.337,1.222,.069,.069,.726)
box(oak,0,-.362,1.479,2.137,.117,.141,.007)
for i in range(6):
    x=-.812+.194*i
    rod(seal,(x,-.306,1.48),(x,-.227,1.48),.011)
    ring(seal,x,-.251,1.446,.036,.008,18,5,(H,0,0))
    cyl(heart,x,-.242,1.342,.023,.173,12)
    cyl(steel,x,-.242,1.265,.028,.034,10)
    if i%2==0:
        box(seal,x,-.242,1.127,.013,.018,.267)
        box(steel,x,-.242,1.015,.068-.017*i,.018,.067,.0038)
    else:
        cyl(steel,x,-.242,1.156,.011,.199,10)
        box(steel,x,-.242,1.048,.039,.013,.046,.004)
for s in [-1,1]:
    x=.64+s*.256
    box(oak,x,-.23,1.306,.039,.052,.384,.007,(0,-s*.243,0))
    cyl(iron,x-s*.031,-.207,1.207,.011,.043,7,(H,0,0))
    rod(iron,(x+s*.014,-.362,1.455),(x+s*.014,-.19,1.455),.011)
box(wood,.64,-.22,1.307,.527,.051,.055)
rod(twist,(.33,-.221,1.47),(.942,-.221,1.47),.012)
box(steel,.64,-.242,1.146,.482,.014,.042)
for j in range(31):box(seal,.431+.014*j,-.243,1.123,.01,.012,.012,.001,(0,pi/4,0))
box(wood,-.695,.171,.926,.436,.147,.076,.012)
box(iron,-.657,.171,1,.063,.136,.153,.004,(0,.439,0))
rod(wood,(-.87,.171,.939),(-.87,.171,1.114),.029,12)
ellipse(heart,-.862,.17,1.123,.041,.041,.032,n=14,steps=7)
for j in range(3):
    x=-.401+.211*j
    rod(heart,(x,.324,.932),(x+.066,-.069,.959),.021)
    cyl(wood if j else steel,x+.066,-.069,.967,.059,.151,16,(0,H,0))
    for s in [-1,1]:cyl(seal,x+.066+s*.056,-.069,.967,.06,.016,15,(0,H,0))
crock(.891,.021,.892,.132,.203,ft)
sling(.475,.133,.905,.18,.114,3)
for j in range(25):
    x=.596+.26*rng.random()-.117;z=.308+.082*rng.random()
    ring(scuff,x,z,.904+.02*rng.random(),.014+.011*rng.random(),.003,12,4,(1.02,j*.1,j*.32))
for j in range(5):
    for i in range(3):
        box(oak if j%2 else heart,.063,(i-1)*.164,.317+j*.039,1.83,.144,.036,.003,s=.923+rng.random()*.135)
finish(16)

# Tall mast and patched, partially shortened lug. The sail has alternating
# camber between bamboo battens. Small holes break the leech silhouette.
begin('jack28','近岸 · 斜桁帆和缭绳')
rod(heart,(0,-.643,.143),(-.085,-.763,4.327),.058,15)
for h in [.844,1.748,3.207,4.188]:
    x=-.087*h/4.327;z=-.643-.13*h/4.327
    for j in range(3):ring(twist,x,z,h+.023*j,.074,.013,16,6)
def sail(u,v):
    z=-1.499+v*.153+u*(3.426-.5*v)
    y=1.013+v*2.441+u*(.429+.373*v)
    x=.079+.289*sin(pi*u)*(.693+.24*sin(pi*v*6)**2)+.055*sin(20*u)*v**12-.061*v
    return (x,z,y)
points=[];clothfaces=[]
for i in range(37):
    for j in range(25):
        points.append(sail(i/36,j/24))
        if i<36 and j<24 and not (i>33 and j in [3,4,18]):
            q=i*25+j
            clothfaces.append((q,q+1,q+26,q+25))
mesh(points,clothfaces+[tuple(reversed(f)) for f in clothfaces],pale,(0,0,0))
for j in range(7):
    R=.031 if j in [0,6] else .017
    tube(sapwood,[sail(i/24,j/6) for i in range(-1,26)],R,7)
    if j in [0,2,4,6]:
        a=sail(1,j/6)
        rope(a,(0,2.591,.812),.193+j*.023,.024,.008,hemp)
for i in [0,9,18,27,36]:tube(twist,[sail(i/36,j/24) for j in range(25)],.009,5)
for i,j,a,b in [(12,7,4,3),(2,3,3,2),(24,16,5,2),(26,3,2,3)]:
    for s in [-1,1]:
        ps=[];fs=[]
        for u in range(a+1):
            for v in range(b+1):
                x,z,y=sail((i+u)/36,(j+v)/24)
                ps.append((x+s*.007,z,y))
                if u<a and v<b:
                    l=u*(b+1)+v
                    fs.append((l,l+1,l+b+2,l+b+1))
        mesh(ps,fs+[tuple(reversed(f)) for f in fs],linen if i%3==0 else faded,(0,0,0))
for x,z,h in [(-.53,-.598,.64),(.53,-.594,.64),(0,-2.798,.901),(0,2.666,.748)]:rope((x,z,h),(-.086,-.747,4.261),.162,.082,.012,hemp)
finish(11)


# The shore boat is laid up: a furled, lashed sail, no standing canvas.
begin('reef28','搁滩 · 收帆与系索')
rod(heart,(0,-.643,.143),(-.085,-.763,4.327),.058,15)
for h in [.844,1.748,3.207,4.188]:
    x=-.087*h/4.327;z=-.643-.13*h/4.327
    for j in range(3):ring(twist,x,z,h+.023*j,.074,.013,16,6)
rod(oak,(.049,-1.81,.931),(.061,1.942,1.217),.049,13)
for k in range(7):
    r=.044+.037*cos(k*1.11)
    p=[]
    for j in range(41):
        u=j/40;z=-1.72+u*3.452
        x=.096+.064*cos(.899*k)+.022*sin(j*1.461+.791*k)
        y=1.046+u*.28+.059*sin(.899*k)+.019*sin(.921*k+.748*j)
        p.append((x,z,y))
    tube(pale if k%3 else faded,p,.049+.018*sin(.511*k),9)
for i in range(6):
    y=1.016+i*.049;z=-1.59+.612*i
    for j in range(3):ring(twist,.082,z+.02*j,y,.145,.011,19,5,(H+.076,0,0))
    if i in (2,4):rope((-.074,-.738,4.167),(.081,z,y+.147),.066,.071,.012,hemp)
for x,z,h in [(-.53,-.598,.64),(.53,-.594,.64),(0,-2.798,.901),(0,2.666,.748)]:rope((x,z,h),(-.086,-.747,4.261),.172,.136,.012,hemp)
ring(iron,-.077,-.761,4.262,.097,.014,16,6,(H,0,0))
rope((-.083,-.774,4.239),(-.38,-.762,.561),.273,.148,.011,twist)
finish(12)
