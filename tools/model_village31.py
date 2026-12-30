"""Village school and transfer courtyard. Local X-Z ground, height last.
The chalk names and split tickets are physical strokes and cuts.
"""
def build_village31():
    rnd=random.Random(19400820)
    larch=mat('风化落叶松',0x846346,.817,0,1)
    elm=mat('榆木新削面',0xbb8853,.846,0,1)
    blackwood=mat('烟炱浸木',0x543924,.761,0,1)
    chalk=mat('粉笔灰',0xe0d9b6,.926)
    chalkdust=mat('板擦痕',0x4a5650,.866)
    slate=mat('漆板',0x263632,.852)
    greyfelt=mat('灰毡',0x79716a,.934,0,2)
    inkblue=mat('旧墨蓝',0x36475c,.893,0,2)
    duffel=mat('行李布',0x95734b,.918,0,2)
    buff=mat('车票硬纸',0xd6b278,.892)
    printred=mat('红铅',0x9c4830,.759)
    brassedge=mat('铜片套角',0x9c773d,.519,.753)
    hemp=mat('麻线头',0x9a7a52,.963,0,2)
    stone=mat('山石',0x837361,.937)
    dry=mat('抹黄泥',0xab845e,.976)
    mud=mat('老泥皮',0x835a39,.938)
    cobs=mat('黍穗',0xc18b3d,.899)
    stalk=mat('谷草',0xc5ab71,.953,0,2)
    twill=mat('蓝布衫',0x566577,.978,0,2)
    woven=mat('红棕毡毯',0x84493d,.932,0,2)
    tar=mat('生皮绳',0x5b4129,.735,0,2)

    def tie(x,z,y,r,count,thick=.005,ma=hemp,axis=2):
        path=[]
        for i in range(count*13+1):
            a=i*tau/13
            u=r*cos(a)
            v=r*sin(a)
            d=thick*2.04*(i/13-count*.5)
            path.append((x+u,z+v,y+d) if axis==2 else ((x+d,z+u,y+v) if axis==0 else (x+u,z+d,y+v)))
        tube(ma,path,thick,5,True)

    def peg(x,z,y,r=.009):
        cyl(oxide,x,z,y,r*1.614,.009,12,(H,0,0))
        cyl(ferrule,x,z+.005,y,r,.017,7,(H,0,0))

    def ticket(x,z,y,a):
        # A crescent cut in the near side of a little cardboard ticket.
        f=[(-.046,-.023),(.046,-.023),(.046,.023)]
        for i in range(11):
            f.append((.023+.007*cos(i*pi/10),.023-.007*sin(i*pi/10)))
        f.append((-.046,.023))
        n=len(f)
        pts=[(u,v,h) for h in [0,.0017] for u,v in f]
        polys=[tuple(reversed(range(n))),tuple(range(n,n+n))]
        polys.extend([(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)])
        mesh(pts,polys,buff,(x,z,y),(0,0,a))
        def paint(u,v,w,d,m):
            box(m,x+u*cos(a)-v*sin(a),z+u*sin(a)+v*cos(a),y+.00199,w,d,.00046,0,(0,0,a))
        for t in [-1,1]:
            paint(.036*t,0,.0016,.044,printred)
            for j in range(4):
                paint(.019*t,-.014+j*.008,.007,.004,ink)
        paint(0,0,.001,.039,ink)
        paint(-.006,.013,.006,.003,printred)

    begin('ticketdesk31','山村 · 交接台、硬纸车票与月牙口票钳')
    for s in [-1,1]:
        x=s*.671
        for q in [-1,1]:
            z=.286*q
            box(blackwood,x,z,.393,.073,.077,.786,.005)
            box(oxide,x,z,.052,.084,.089,.104,.004)
            batten(larch,(x,z,.487),(x*.614,z,.751),.051,.06,.005)
        box(wood,x,0,.283,.084,.683,.069,.004)
        box(walnut,0,.286*s,.728,1.438,.053,.116,.005)
        for u in [-1,1]:peg(.663*u,.314*s,.725)
    for i in range(6):
        box(elm if i%3 else wood,0,.123*(i-2.5),.811,1.548,.121,.054,.004,s=.893+.088*cos(2*i))
        box(larch,0,.084*(i-2.5),.336,1.394,.082,.039,.004)
    # Letter pigeonholes. A vacant slot and a letter left half out.
    x=-.193
    for j in range(4):
        box(blackwood,x,-.21,.851+.146*j,.997,.267,.024,.003)
    box(oak,x,-.332,1.067,.986,.025,.435,.002)
    for i in range(6):
        box(nut,x+.193*(i-2.5),-.217,1.064,.018,.249,.444,.002)
    for i in range(5):
        xx=x+.193*(i-2)
        for j in range(3):
            h=.863+.146*j
            box(brassedge,xx,-.076,h-.011,.09,.005,.021,.001)
            box(iv,xx,-.072,h-.012,.069,.004,.015,.001)
            for k in range(3):box(ink,xx+.016*(k-1),-.069,h-.012,.007,.002,.008,0)
            for k in range((i*8+j*5+2)%6):
                box(ivory if k%2 else paper,xx,-.165+.012*sin(i+j+k),h+.006+.012*k,.151,.186,.012,.001,(0,0,.037*sin(8*k)))
                if k==3:box(printred,xx,-.173,h+.047,.017,.18,.004,.001)
    for i in range(5):
        box(walnut,.241+.09*i,.246,.857,.067,.127,.031,.003)
        for k in range(3+i):
            box(buff,.241+.09*i,.24,.875+k*.003,.055,.101,.0029,.0005,(0,0,.044*sin(i+k)))
        box(tar,.241+.09*i,.235,.883+i*.003,.059,.018,.004,.001)
    for i in range(8):
        ticket(-.52+.161*(i%4),.071+.123*(i//4),.838,.113*sin(i*2.3))
    # Long handled ticket nippers, pivot washer, jaw and rounded die.
    for s in [-1,1]:
        ring(oxide,-.546,.297+s*.035,.849,.027,.007,17,6,None,1.461,.896)
        batten(iron,(-.511,.297+.033*s,.849),(-.387,.297-.016*s,.849),.012,.013,.001)
        box(steel,-.374,.297-.014*s,.851,.049,.012,.017,.003)
    cyl(brass,-.428,.297,.859,.011,.012,12)
    cyl(iron,-.362,.295,.848,.009,.027,14,(H,0,0))
    cyl(steel,-.362,.279,.848,.006,.011,12,(H,0,0))
    paperbook(-.065,.243,.838,.027,inkblue)
    cloth(duffel,.514,-.099,.86,.377,.424,.135,6,.004)
    for u in [-1,1]:
        tube(tar,[(.514+u*.079,z,h) for z,h in [(-.291,.878),(-.224,.967),(-.076,.995),(.028,.963),(.097,.875)]],.012,6)
    strapped_box(-.349,0,.354,.544,.394,.219,larch)
    cloth(inkblue,.298,-.029,.377,.544,.391,.167,2,.002)
    finish(16)

    begin('copyboard31','识字板 · 孟二喜和車站')
    # The grain appears through rubbed paint. Keep the teacher's name
    # for the last ticket in the story. The lower exercise reads 車站.
    for u in [-1,1]:
        x=.615*u
        box(blackwood,x,0,.05,.116,.728,.1,.007)
        box(larch,x,0,.872,.079,.077,1.684,.006)
        for s in [-1,1]:batten(oak,(x,s*.301,.093),(x,s*.039,.661),.059,.059)
        tie(x,0,.688,.057,6,.0053)
        box(nut,x,.038,1.137,.068,.084,.981,.004)
        for h in [.735,1.536]:peg(x,.087,h)
    for j in range(6):
        box(larch,0,-.016,.78+.141*j,1.212,.047,.14,.003,s=.886+.069*sin(j))
    box(slate,0,.019,1.14,1.184,.029,.879,.005)
    for s in [-1,1]:box(nut,0,.044,1.14+.452*s,1.349,.092,.064,.004)
    for i in range(39):
        length=rnd.uniform(.037,.322)
        x=rnd.uniform(-.519+length/2,.52-length/2)
        h=rnd.uniform(.762,1.513)
        box(chalkdust,x,.0338,h,length,.001,.002+rnd.random()*.003,0,(0,.056*sin(i),0),s=.714)
    glyphs=[
      [[(2,1),(8,1),(5,3),(5,4),(4,4)],[(1,3),(9,3)],[(2,9),(2,5.6),(8,5.6),(8,9)],[(4,5.6),(4,9)],[(6.2,5.6),(6.2,9)],[(.5,9.4),(9.5,9.4)]],
      [[(2,2.4),(8,2.3)],[(.7,8.5),(9.2,8.4)]],
      [[(1,1.5),(9,1.5)],[(5,.3),(5,2.5)],[(2,2.5),(8,2.5)],[(2.4,3.6),(7.6,3.6),(7.6,5.1),(2.4,5.1),(2.4,3.6)],[(3.3,5.1),(3.9,6.8)],[(6.5,5.1),(6,6.8)],[(.6,6.8),(9.5,6.8)],[(2.1,7.9),(7.9,7.9),(7.9,9.8),(2.1,9.8),(2.1,7.9)]],
      [[(.9,1.4),(9.1,1.4)],[(1.8,2.8),(8.2,2.8),(8.2,6.7),(1.8,6.7),(1.8,2.8)],[(1.9,4.7),(8.2,4.7)],[(.55,8.1),(9.4,8.1)],[(5,.3),(5,9.9)]],
      [[(1.6,.5),(2.6,1.9)],[(.25,2.6),(4.2,2.6)],[(.9,3.8),(1.7,7)],[(3.8,3.7),(2.6,7.7)],[(.25,8.8),(4.2,7.7)],[(6.7,.3),(6.7,5.3)],[(6.7,2.7),(9.8,2.7)],[(4.9,5.3),(9.5,5.3),(9.5,9.4),(4.9,9.4),(4.9,5.3)]]
    ]
    for i,paths in enumerate(glyphs):
        x=-.463+.285*(i%3)
        h=1.466-.367*(i//3)
        for path in paths:
            tube(chalk,[(x+.022*u+.0015*sin(v),.036,h-.023*v) for u,v in path],.0051,5,True)
    for h in [.831,1.197]:
        box(chalkdust,-.071,.034,h,.859,.001,.004,0)
    for j in range(4):
        box(chalkdust,.382+j*.047,.034,1.143,.003,.001,.718,0)
    box(wood,0,.116,.65,1.316,.172,.039,.004)
    box(oak,0,.19,.68,1.31,.022,.049,.004)
    box(greyfelt,-.236,.119,.684,.146,.064,.029,.006)
    box(wood,-.236,.119,.705,.144,.064,.018,.004)
    for i in range(6):
        cyl(chalk if i%3 else printred,-.024+i*.088,.119+.031*sin(i),.677,.008,.067,10,(0,H,.214*cos(i)))
    box(blackwood,0,0,.302,1.312,.077,.059,.004)
    x=.476
    spin(oxide,x,.117,.67,[(.047,0),(.048,.008),(.051,.094),(.046,.096),(.044,.016)],22)
    for h in [.681,.744,.767]:ring(steel,x,.117,h,.049,.003,20,5)
    for i in range(9):
        a=i*2.399
        u=.028*cos(a)
        v=.028*sin(a)
        rod(chalk if i%4 else printred,(x+u*.49,.117+v*.39,.685),(x+u,.117+v,.811+.019*cos(i*3.9)),.0068,8)
    for u in [-1,1]:
        tie(.616*u,0,.302,.058,5,.006,tar)
    finish(16)

    begin('millet31','打谷场 · 麻绳束谷、笸箩与连枷')
    # Three sheaves. The stems spread where they hit the ground, pinch
    # under the binding, then bow out again under the weight of the heads.
    for n,(x,z,h) in enumerate([(-.487,-.137,1.108),(.067,-.211,.942),(.549,-.168,1.226)]):
        spin(stalk,x,z,0,[(.165,.008),(.184,.053),(.082,h*.432),(.15,h*.733),(.143,h*.786)],16)
        for j in range(34):
            a=tau*j/34+.087*n
            b=a+.107*sin(j*2.83)
            height=rnd.uniform(.857,1.092)*h
            dx,dz=cos(a),sin(a)
            r=.166+.043*rnd.random()
            end=(x+r*cos(b),z+r*sin(b),height)
            tube(hemp if j%3==0 else stalk,[(x+.201*dx,z+.201*dz,.007),(x+.143*dx,z+.143*dz,h*.196),(x+.084*dx,z+.084*dz,h*.437),(x+.152*dx,z+.152*dz,h*.757),end],.007,5,True)
            if j%2:continue
            ex,ez,ey=end
            tube(cobs,[(ex,ez,ey),(ex+.026*dx,ez+.026*dz,ey+.016),(ex+.062*dx,ez+.062*dz,ey+.002),(ex+.071*dx,ez+.071*dz,ey-.047),(ex+.082*dx,ez+.082*dz,ey-.098)],.018,6,True)
            for k in range(3):
                ellipse(cobs if k%2 else wheat,ex+(.075+k*.004)*dx,ez+(.075+k*.004)*dz,ey-.031*k,.019,.019,.022,n=6,steps=3)
        tie(x,z,h*.448,.103,6,.009,tar)
        tube(hemp,[(x,z+.103,h*.443),(x-.043,z+.138,h*.394),(x-.017,z+.153,h*.312),(x+.046,z+.134,h*.363),(x,z+.101,h*.431)],.008,5)
    x=-.402
    z=.359
    cyl(bamboo,x,z,.016,.239,.032,26)
    for j in range(9):
        ring(bark if j%3 else bamboo,x,z,.023+.013*j,.239+j*.009,.008,26,5)
    ring(bamboo,x,z,.141,.314,.017,27,6)
    for j in range(22):
        a=tau*j/22
        rod(bamboo,(x+.22*cos(a),z+.22*sin(a),.008),(x+.312*cos(a),z+.312*sin(a),.152),.006,5)
    cyl(hemp,x,z,.065,.25,.092,24)
    for j in range(86):
        a=tau*rnd.random()
        r=.252*math.sqrt(rnd.random())
        box(wheat if j%3 else cobs,x+r*cos(a),z+r*sin(a),.115,.017,.009,.008,.001,(.084,.071,a))
    # A flail lying folded, its short beater retained by a rawhide swivel.
    rod(wood,(-.811,.491,.184),(.789,.299,.034),.023,14)
    rod(oak,(.759,.361,.045),(-.046,.567,.054),.036,14)
    tie(.692,.311,.043,.027,5,.005,tar,0)
    tie(.653,.388,.049,.041,6,.006,hemp,0)
    tube(tar,[(.72,.31,.032),(.748,.328,.081),(.717,.378,.062),(.668,.388,.03)],.009,6)
    finish(16)

    begin('packstall31','驮运 · 驮鞍、草料槽与缰绳')
    for u in [-1,1]:
        x=.659*u
        for s in [-1,1]:
            batten(oak,(x,-.121+.298*s,.015),(x,-.118-.18*s,1.152),.072,.071,.005)
        box(blackwood,x,-.119,.052,.104,.717,.104,.008)
        box(larch,x,-.119,.332,.065,.474,.059,.005)
        peg(x,.055,.316,.014)
    box(wood,0,-.118,1.051,1.719,.083,.089,.008)
    box(nut,0,-.117,.431,1.495,.069,.068,.005)
    for u in [-1,1]:
        tie(.674*u,-.118,1.054,.059,6,.007,tar,0)
    # Two carved wooden saddle arches and a folded felt blanket.
    for u in [-1,1]:
        x=.318*u
        tube(blackwood,[(x,-.119+.319*cos(t*pi/14),.819+.405*sin(t*pi/14)) for t in range(15)],.036,8,True)
        rod(walnut,(x,-.123,1.182),(x+.039*u,-.118,1.32),.026,12)
        for side in [-1,1]:
            box(wood,x,-.119+.251*side,.958,.064,.076,.344,.007,(.481*side,0,0))
            ring(brassedge,x,-.119+.312*side,.823,.037,.007,15,6,(H,0,0))
    for side in [-1,1]:
        box(nut,0,-.119+.177*side,1.117,.711,.134,.063,.008,(.63*side,0,0))
        box(larch,0,-.119+.294*side,.907,.826,.071,.099,.009)
        for j in range(4):
            box(greyfelt if j%2 else woven,0,-.119+side*(.282+.014*j),.886,.51,.023,.316,.009,(side*.123,0,0))
        for u in [-1,1]:
            x=.176*u
            tube(gum,[(x,-.119+.249*side,1.146),(x,-.119+.318*side,1.067),(x,-.119+.358*side,.973),(x,-.119+.371*side,.791),(x,-.119+.289*side,.72),(x,-.119+.252*side,.796)],.016,6)
            box(brassedge,x,-.119+.375*side,.847,.067,.012,.054,.004)
            box(blackwood,x,-.119+.387*side,.846,.044,.015,.032,.002)
    cloth(woven,0,-.126,1.149,.58,.411,.096,7,.007)
    # Unhitched headstall hangs from the free right peg.
    for j in range(5):
        tube(twist,[(.724+.017*j+.013*sin(a*.53),-.119+.157*cos(a*tau/31),.693+.413*sin(a*tau/31)) for a in range(32)],.01,6,True)
    ring(brass,.709,.063,.444,.057,.009,17,6,(H,0,0))
    tube(gum,[(.72,.009,.539),(.714,.076,.496),(.725,.092,.424),(.738,.012,.379)],.012,6)
    # A pegged feed trough in front, straw cut to different lengths.
    for u in [-1,1]:
        box(blackwood,u*.444,.387,.049,.071,.343,.098,.007)
        box(larch,0,.387+u*.117,.182,1.234,.034,.213,.004,(-u*.349,0,0))
        box(oak,u*.591,.387,.171,.041,.326,.219,.005)
        for k in [-1,1]:
            peg(.596*u,.503,.126+.046*k)
    box(nut,0,.386,.087,1.191,.199,.042,.003)
    box(hemp,0,.387,.169,1.139,.185,.121,.023)
    for i in range(102):
        x=rnd.uniform(-.526,.526)
        z=rnd.uniform(.317,.457)
        h=rnd.uniform(.228,.267)
        rod(stalk if i%3 else wheat,(x-.043,z,.227),(x+.04,z+.037*sin(i*3.2),h+.031*cos(i)),.0043,5)
    finish(16)

    begin('kang31','老屋 · 石砌炕台、卷铺盖与熏黑的灶口')
    box(mud,0,0,.28,2.176,1.161,.56,.024,seg=2)
    for u in [-1,1]:
        for j in range(3):
            for k in range(9):
                x=(k-4)*.238
                if u==1 and j<2 and abs(k-6)<2:continue
                box(stone if (j+k)%3 else dry,x,.573*u,.087+j*.172,.233,.063,.167,.011,(0,.029*sin(k*2),0),s=.871+.124*sin(j*5.1+k))
            for k in range(5):
                box(stone,1.077*u,.222*(k-2),.087+j*.172,.047,.217,.167,.009,s=.892+.135*cos(j+k*1.7))
    box(coal,.48,.602,.157,.591,.043,.299,.016)
    box(burnt,.481,.619,.161,.468,.03,.267,.029)
    for s in [-1,1]:
        box(mud,.481+.306*s,.618,.169,.121,.086,.335,.009)
        box(stone,.481,.63,.18+.134*s,.557,.089,.081,.011)
    for j in range(6):
        cyl(blackwood,.294+.071*j,.667,.12+.016*sin(j),.037,.126,12,(H,0,0))
    box(dry,0,0,.543,2.228,1.21,.126,.024,seg=2)
    box(straw,0,0,.611,2.094,1.131,.018,.008)
    for j in range(54):
        box(bamboo if j%3==0 else hemp,0,.02*(j-26.5),.621,2.058,.016,.008,.002,s=.88+.146*sin(j))
    for x in [-.944,-.651,-.433,.433,.651,.944]:
        box(tar,x,0,.624,.009,1.114,.007,.002)
    cloth(twill,-.474,-.08,.672,.881,.839,.194,8,.017)
    cloth(greyfelt,-.486,-.103,.847,.784,.735,.14,2,.019)
    for x in [-.702,-.279]:
        tube(twist,[(x,z,h) for z,h in [(-.432,.679),(-.466,.876),(-.303,.956),(-.081,.991),(.126,.947),(.222,.863),(.291,.699)]],.009,6,True)
    cyl(woven,.521,-.281,.794,.168,.729,23,(0,H,0))
    for u in [-1,1]:
        tie(.521+.174*u,-.281,.794,.172,4,.007,hemp,0)
        for j in range(6):
            ring(twill if j%2 else ivory,.521+.365*u,-.281,.794,.023+j*.026,.009,21,5,(0,H,0))
    box(wood,.587,.275,.704,.586,.307,.032,.006)
    for x in [.331,.852]:
        box(blackwood,x,.275,.661,.039,.258,.072,.005)
    cup(.697,.249,.721,1.108)
    paperbook(.473,.26,.72,.019,inkblue)
    finish(16)

build_village31()
