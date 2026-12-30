# Fittings for hand-steered riverboats. Deck reference is metres above
# the average water line. Local +Y in the game is vertical.
teak=mat('皖江 · 桨杆',0x98633f,.651,0,1)
pale=mat('露木',0xd3a274,.732,0,1)
split=mat('木缝',0x493324,.817,0,1)
fresh=mat('新刨榆木',0xb37f4e,.781,0,1)
dull=mat('铁箍 · 灰',0x645241,.629,.74)
plank=mat('桐油板',0x76503c,.769,0,1)
hemp=mat('棕麻',0xa3835c,.932,0,2)
grey=mat('垫布',0x777365,.936,0,2)
dye=mat('标记色',0x893528,.844)
wash=mat('水痕',0x5c4534,.334,0,1)
begin('scull30','江心 · 渐薄木桨与桨拐')
spin(teak,0,0,0,[(.009,-1.279),(.028,-1.267),(.03,-1.244),(.023,-1.201),(.022,-1.144),(.024,-.678),(.031,-.631),(.036,-.297),(.041,-.075),(.04,.076),(.034,.19),(.033,1.316),(.041,1.919),(.042,2.031),(.027,2.561)],32)
for x in [-1.184,-1.039,-.782,-.628]:
    ring(steel,0,0,x,.024,.0036,23,6)
for y in [-1.107,-.702]:
    cyl(wood,0,0,y,.024,.147,25)
    for i in range(3):
        tube([hemp,cord,hemp][i],[(.0247*cos(.741*j+2.094*i),.0247*sin(.741*j+2.094*i),y-.071+j*.00146) for j in range(98)],.0027,5)
for i in range(3):
    tube([cord,hemp,hemp][i],[(.043*cos(.519*j+2.094*i),.043*sin(.519*j+2.094*i),-.159+j*.00155) for j in range(199)],.004,6)
for y in [.159,-.181,1.958,2.007]:
    ring(iron,0,0,y,.042,.006,23,6)
for s in [-1,1]:
    for j in range(13):
        t=j/12
        box([teak,fresh,plank][j%3],.033*s,-.002,.259+t*1.641,.002,.004,.022+.057*cos(t*1.071),.0007,(0,.008*s,.012))
for j in range(3):ring(dye,0,0,1.558+j*.047,.036,.007,24,6)
# Each broad face is split into three sprung sections. A raised central rib
# fades to the feather edge in the last 110 mm of the blade.
profile=[(1.966,.024,.029),(2.144,.087,.034),(2.336,.116,.031),(2.721,.134,.022),(2.974,.132,.013),(3.047,.107,.009)]
def table(y):
    for (a,b,c),(A,B,C) in zip(profile,profile[1:]):
        if a<=y<=A:
            t=(y-a)/(A-a)
            return b*(1-t)+B*t,c*(1-t)+C*t
    return profile[-1][1:]
def xyz(t,u,s):
    y=1.966+1.081*t
    W,R=table(y)
    edge=(.003+.046*abs(u)**2.8)*t**19
    X=.004*sin(5*t)+s*(.0046+R*(1.-abs(u)**.724))
    return(X,W*u,y-edge)
for s in [-1,1]:
    for k in range(3):
        for m,j0,j1 in [(fresh if k==1 else plank,0,24),(wash,24,38)]:
            nv=[];nf=[]
            for j in range(j0,j1+1):
                for i in range(8):
                    t=j/38;u=(k+(i/7))*(2/3)-1
                    nv.append(xyz(t,u,s))
                    if j>j0 and i:
                        a=len(nv)-1;f=(a-9,a-8,a,a-1)
                        nf.append(f if s>0 else f[::-1])
            mesh(nv,nf,m,(0,0,0),soft=True)
    for e in [-1,1]:
        tube(split,[xyz(i/41,.335*e,s) for i in range(42)],.0017,5)
        tube(pale,[xyz(i/41,.976*e,s) for i in range(42)],.0024,6)
    for j in range(7):
        m=pale if j%2 else teak
        t=.792+.0219*j
        u=.48+.253*cos(j*1.2)
        rod(m,xyz(t,u,s),xyz(t+.053,u+.033,s),.0014,5)
for s in [-1,1]:
    tube(teak,[xyz(i/38,s,.0) for i in range(39)],.0058,7)
tube(dull,[xyz(1,j/20,.0) for j in range(-20,21)],.006,7)
for u in [-.69,-.482,.0,.481,.693]:
    cyl(dull,0,u*.122,2.942,.0058,.034,8,(0,H,0))
finish(14)
