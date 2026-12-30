# Near trees and ricks are observed at arm's length. Bark, cords, roots
# and budding laterals have geometry in the shadow pass as well.
outer=mat('枣树 · 老皮',0x574337,.932,0,1)
plated=mat('枣树 · 纵裂',0x695042,.961,0,1)
cut=mat('枣树 · 旧断面',0x99734b,.836,0,1)
cambium=mat('枣树 · 节疤',0x44362c,.943,0,1)
bud=mat('枣树 · 芽尖',0xb19468,.642)
rustbud=mat('枣树 · 芽衣',0x81452e,.77)
stalk=mat('麦秸 · 向阳',0xc59f57,.895,0,2)
dim=mat('麦秸 · 陈灰',0x8c713e,.96,0,2)
sheath=mat('麦秸 · 空壳',0xb88a4b,.886,0,2)
thatch=mat('麦秸 · 草根',0x806039,.946,0,2)
def mark(points,at):
    u=min(len(points)-1.00001,at*(len(points)-1))
    i=int(u);f=u-i
    a,b,c,d=[Vector(points[min(max(0,i+j),len(points)-1)]) for j in [-1,0,1,2]]
    return (2*b+(-a+c)*f+(2*a-5*b+4*c-d)*f**2+(-a+3*b-3*c+d)*f**3)*.5
def limb(points,start,end,ma=outer,rings=12,edges=12,salt=0,base=0,rough=.13):
    verts=[];cells=[];strips=[[] for i in range(edges)]
    tangent=(mark(points,.01)-mark(points,0)).normalized()
    u=tangent.orthogonal().normalized()
    for j in range(rings+1):
        t=j/rings
        at=mark(points,t)
        tangent=(mark(points,min(1,t+.003))-mark(points,max(0,t-.003))).normalized()
        u=(u-tangent*u.dot(tangent)).normalized()
        v=tangent.cross(u)
        R=(start+(end-start)*t**.835)*(1.+base*(1-t)**7+.021*sin(10*t+salt))
        for i in range(edges):
            a=tau*i/edges+.076*sin(3*t+salt)
            r=R*(1+rough*(.48*cos(a*4+salt)+.41*sin(3*a-3*t)+.527*cos(a*12+salt+.55*t)+.486*(i%2)))
            x=at+(u*cos(a)+v*sin(a))*r
            strips[i].append(x)
            verts.append(x)
            if j:
                p=(j-1)*edges+i;q=(j-1)*edges+(i+1)%edges
                cells.append((p,q,q+edges,p+edges))
    cells.append(tuple(reversed(range(edges))))
    cells.append(tuple(range(rings*edges,(rings+1)*edges)))
    mesh(verts,cells,ma,(0,0,0),None,.938+.134*cos(salt),True)
    return strips
begin('thorn27','台儿庄 · 窑场南岗歪枣树')
# world origin x=-1.92 z=3.534. Heights retained from the letter scene.
branchPath=[(-.164,.138,-.171),(-.019,.054,.358),(.054,-.036,.811),(.197,-.081,1.341),(.036,.024,1.925),(-.038,.114,2.178),(.271,.178,2.592),(.893,.142,2.887),(1.366,.182,3.327),(1.492,.225,3.864),(1.416,.282,4.382),(1.615,.322,4.73),(1.513,.317,5.129)]
traces=limb(branchPath,.213,.043,outer,76,48,2.074,.625,.169)
for j,row in enumerate(traces):
    if j%2==0:continue
    start=rng.randint(0,7)
    for i in range(3):
        n=min(73-start,rng.randint(4,23))
        if n<1:break
        tube(plated if i%2==1 else cambium,row[start:start+n+1],.0068-.000043*start,5)
        start+=n+rng.randint(1,5)
for i in range(14):
    t=tau*i/14;a=cos(t);b=sin(t)
    c=rng.uniform(.43,.94)
    limb([(0,.048,.293),(.197*a,.072+.187*b,.108),(.428*a,.062+.417*b,.028),(a*c,c*b,-.089)],.094,.012,plated if i%3==0 else outer,8,10,t)
for i in [0,1,2,3]:
    p=mark(branchPath,.16+.117*i);a=1.04+.71*i
    v=Vector((cos(a),sin(a),.64)).normalized()
    q=p+v*(.163+.086*cos(1.17*i))
    limb([p,q,q+v*.057],.083,.043,cambium,5,12,i)
    rod(cut,q+.052*v,q+.0572*v,.039,11)
    ring(outer,*q,.044,.007,16,5,v.to_track_quat('Z','Y').to_euler())
def twig(a,dir,L,colour,t):
    p=a+dir*(L*.43)+Vector((.021*cos(t),.021*sin(t),-.037))
    q=a+dir*L+Vector((.036*cos(t),.057*sin(t),.018*cos(4*t)))
    limb([a,p,q],.0089,.0023,colour,3,5,t,0,.096)
    for j in range(2):
        b=a.lerp(q,.492+j*.329)
        u=Vector((.034*cos(t+3*j),.034*sin(t+3*j),.023))
        rod(outer,b,b+u,.0037,5)
        rod(rustbud,b+u,b+u*1.41,.0071,5)
        rod(bud,b+u*1.36,b+u*1.594,.0061,5)
for i in range(19):
    t=i*2.39996+.291*sin(i*2)
    f=.359+.587*(i/19)
    p=mark(branchPath,f)
    L=(1.391+.776*rng.random())*(1.-.27*(f-.35))
    v=Vector((cos(t),sin(t),rng.uniform(.31,.972))).normalized()
    w=Vector((-sin(t),cos(t),.071))
    k=1 if i%2 else -1
    a=p+v*(.26*L)+w*.061*k
    b=p+v*(.57*L)+w*.144*k+Vector((0,0,.113))
    c=p+v*(.81*L)-w*.141*k+Vector((0,0,.169))
    d=p+v*L+w*.047*k+Vector((0,0,.49))
    path=[p,a,b,c,d]
    limb(path,.062-.021*f,.013,outer,11,9,t,.286)
    for j in range(5):
        b0=mark(path,.236+j*.176)
        s=(1 if (j+i)%2 else -1)
        a0=t+.887*s+.37*sin(1.781*j)
        dir=Vector((cos(a0),sin(a0),rng.uniform(.519,1.449))).normalized()
        l=L*(.351+.062*sin(j))
        b1=b0+dir*(.57*l)+v*.101
        b2=b0+dir*l+Vector((.064*cos(4*t),.029*sin(t),.123))
        secondary=[b0,b1,b2]
        limb(secondary,.019-.0016*j,.0059,cambium if j%2 else outer,5,6,a0)
        for e in range(3):
            a=mark(secondary,.368+.299*e)
            alpha=t+e*1.211+.813*s
            twig(a,Vector((cos(alpha),sin(alpha),rng.uniform(.671,1.721))).normalized(),.207+.28*rng.random(),outer,alpha)
finish(15)
def rick27(name,label,salt,B):
    begin(name,label)
    phase=.934*salt
    def silhouette(t):
        x=max(0.,min(1.,t))
        return (.891+.073*sin(x*pi*2.7+.12))*(1-min(.978,(max(0.,x-B)/(1.03-B))**.964))+.028
    def P(t,y,dr=0):
        r=silhouette(y)+dr
        R=r*(1+.068*sin(3*t+5*y)+.036*cos(7*t-2*y)+.039*cos(12*t+phase))
        return (R*cos(t)+.119*sin(3*y+phase)*y,R*sin(t)*(.953+.057*sin(salt))+.051*sin(y*2)*y,2.455*y)
    # Brush thatch has actual depth and a ragged, curling margin.
    n=46;N=16
    pts=[P(tau*(i+.221*sin(.973*j))/n,j/N,-.025) for j in range(N+1) for i in range(n)]
    mesh(pts,[(i+j*n,(i+1)%n+j*n,(i+1)%n+(j+1)*n,i+(j+1)*n) for j in range(N) for i in range(n)],thatch,(0,0,0))
    for layer in range(8):
        for i in range(39):
            t=tau*(i+.406*(layer%2)+.23*rng.random())/39+phase
            h=.008+layer*.118+.016*sin(5*t+layer)+rng.uniform(-.038,.031)
            ratio=1.-max(0,h-.63)
            a=[P(t-.041,h,.086),P(t+.023,h+.097,.037),P(t,h+.194,-.031)]
            ma=[dim,sheath,thatch,wheat,straw][rng.randint(0,4)]
            p0,p1,p2=[Vector(pt) for pt in a];side=Vector((-sin(t),cos(t),0))
            across=Vector((cos(t),sin(t),.1))
            profile=[p0-.064*across,p0+across*.014,p1+across*.012,p2]
            pts=[]
            for k,point in enumerate(profile):
                for j in range(7):
                    f=j/3-1
                    S=.092*ratio*(1-.119*k)
                    pts.append(point+S*f*side+.032*across*(1-f*f)+Vector((0,0,rng.uniform(-.038,.019) if k<2 else 0)))
            mesh(pts,[(q,q+1,q+8,q+7) for q in range(21) if q%7!=6],ma,(0,0,0),None,.821+.161*rng.random(),True)
            for j in range(14):
                o=t+(j-6.5)*.0128+.026*sin(31*i)
                y=h+.025*rng.random()
                u=.048*rng.random()
                p=P(o-.041+u,y-(.023+.046*rng.random()),.142+.088*rng.random())
                q=P(o+.034,y+.123,.084)
                v=Vector((.0064*cos(o+H),.0064*sin(o+H),0))
                b=Vector(p);e=Vector(q)
                mesh([b+v,b-v,e-v*.6,e+v*.6],[(0,1,2,3),(3,2,1,0)],[sheath,straw,stalk,dim][j%4],(0,0,0))
    cyl(oak,.113*sin(3+phase),.038,1.324,.049,2.648,12)
    for y in [.245,.515,.784,.91]:
        tube(twist,[P(i*tau/54,y+.004*cos(i*4+salt),.21) for i in range(55)],.024,7)
    for i in range(9):
        t=tau*i/9+phase
        tube(cord,[P(t-.073*y/16,y*.886/16+.116,.138) for y in range(17)],.012,6)
    for i in range(36):
        a=tau*i/36
        p=Vector(P(a,.017,.096))
        rod(straw,p,p+Vector((.189*cos(a),.189*sin(a),-.014)),.009,4)
    finish(11)
rick27('rick027','淮海 · 压梢麦垛',41,.325)
rick27('rick127','淮海 · 新扎谷垛',29,.561)
