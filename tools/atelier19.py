"""Metric set dressing. Blender 4.3.2. Local +Z is up. Camera-facing side is -Y.
The .blend and the runtime stream come from identical geometry. Occlusion
is integrated on the actual assembled model, including the drawer pulls."""
import bpy, bmesh, math, struct, json, random, time, array, sys
from mathutils import Vector, Matrix, Euler
from mathutils.bvhtree import BVHTree
from pathlib import Path
out=Path(__file__).resolve().parents[1]
pi=math.pi; sin=math.sin; cos=math.cos; tau=pi*2; H=pi/2
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene;scene.unit_settings.system='METRIC'
cabinet=bpy.data.collections.new("街坊物件 · 1931—1949")
scene.collection.children.link(cabinet)
catalog={}
rng=random.Random(193809)
def rgb(c):
    def lin(v):
        return v/12.92 if v<.04 else ((v+.055)/1.055)**2.4
    return tuple(lin(((c>>n)&255)/255.) for n in [16,8,0])
def mat(name,c,r=.79,m=0,texture=0):
    a=bpy.data.materials.new(name)
    v=rgb(c)
    a.diffuse_color=(*v,1.0)
    a.use_nodes=True
    node=a.node_tree.nodes.get('Principled BSDF')
    node.inputs['Base Color'].default_value=(*v,1);node.inputs['Roughness'].default_value=r;node.inputs['Metallic'].default_value=m
    catalog[a]=(v,r,m,texture)
    return a
walnut=mat("胡桃木 · 漆",0x76432a,.54,.0,1)
wood=mat("榉木",0xa27042,.72,0,1)
edge=mat("木蜡磨损",0xbe8b59,.68,0,1)
oak=mat("褪色旧木",0x765239,.86,0,1)
coal=mat("炭灰",0x26211e,.92)
brass=mat("旧铜",0xbe934e,.39,.78)
steel=mat("磨钢",0x82796c,.42,.86)
iron=mat("发黑铁件",0x494540,.52,.73)
green=mat("旧军绿",0x525443,.75,.21)
black=mat("胶木",0x282325,.32)
wire=mat("布线",0x2a261e,.83)
paper=mat("黄麻纸",0xeace98,.8)
ivory=mat("本白棉布",0xdacfad,.9,0,2)
blue=mat("蓝印布",0x47627a,.97,0,2)
red=mat("朱红",0x9d3325,.74,0,2)
gum=mat("皮革",0x60412c,.55)
linen=mat("旧帆布",0x898166,.98,0,2)
enamel=mat("白搪瓷",0xdde0d8,.19,.07)
indigo=mat("蓝釉",0x294574,.22,.04)
glass=mat("墨绿玻璃",0x304e3f,.17,.12)
amber=mat("琥珀瓶",0x774223,.23,.04)
clay=mat("陶胎",0x90573a,.93)
ink=mat("墨",0x231d17,.45)
cord=mat("草绳",0xb59866,.97,0,2)
def begin(name,label):
    global pos,faces,materials,level,smooth,asset,key,groups
    pos=[];faces=[];materials=[];level=[];smooth=[]
    asset=label;key=name
    groups=bpy.data.collections.new('%02d · '%(len(manifest)+1)+label)
    cabinet.children.link(groups)
def mesh(verts,polys,material,offset,angle=None,shade=1.,soft=False):
    transform=Euler(angle,'XYZ').to_matrix() if angle else None
    x,y,z=offset
    if transform:
        vertices=[transform@Vector(p) for p in verts]
    else: vertices=verts
    k=len(pos)
    pos.extend((a+x,-b-y,c+z) for a,b,c in vertices)
    # build coordinates directly in the right-handed game system and
    # mirror local Y to Blender. Reverse winding once to retain normals.
    faces.extend(tuple(k+i for i in reversed(f)) for f in polys)
    materials.extend([material]*len(polys))
    level.extend([shade]*len(polys))
    smooth.extend([soft]*len(polys))
cubeCache={}
def box(m,x,z,y,w,d,h,b=.0025,rot=None,s=1.,seg=1):
    b=min(b,min(w,h,d)*.42)
    cache=(w,d,h,b,seg)
    if cache not in cubeCache:
        bm=bmesh.new()
        bmesh.ops.create_cube(bm,size=1.)
        for v in bm.verts:
            v.co.x*=w;v.co.y*=d;v.co.z*=h
        if b>0:
            bmesh.ops.bevel(bm,geom=list(bm.edges),offset=b,segments=seg,affect='EDGES',clamp_overlap=True)
        bm.verts.index_update()
        cubeCache[cache]=([tuple(v.co) for v in bm.verts],[tuple(v.index for v in f.verts) for f in bm.faces])
        bm.free()
    v,f=cubeCache[cache];mesh(v,f,m,(x,z,y),rot,s)
def spin(m,x,z,y,sections,n=20,rot=None,sy=1.,shade=1.,cap=True):
    v=[];f=[]
    for radius,h in sections:
        for j in range(n):
            a=tau*j/n;v.append((radius*cos(a),radius*sin(a)*sy,h))
    for j in range(len(sections)-1):
        for i in range(n):
            a=j*n+i;b=j*n+(i+1)%n
            f.append((a,b,b+n,a+n))
    k=(len(sections)-1)*n
    if cap:f.extend([tuple(reversed(range(n))),tuple(range(k,k+n))])
    mesh(v,f,m,(x,z,y),rot,shade)
def cyl(m,x,z,y,r,h,n=16,rot=None,cap=True):
    spin(m,x,z,y,[(r,-h*.5),(r,h*.5)],n,rot,cap=cap)
def ring(m,x,z,y,R,t,n=20,l=6,rot=None,sx=1.,sy=1.):
    v=[];f=[]
    for i in range(n):
        a=tau*i/n
        for j in range(l):
            b=tau*j/l
            v.append(((R+t*cos(b))*cos(a)*sx,(R+t*cos(b))*sin(a)*sy,t*sin(b)))
            r=i*l+j;q=i*l+(j+1)%l
            f.append((r,(r+l)%(n*l),(q+l)%(n*l),q))
    mesh(v,f,m,(x,z,y),rot,1.,True)
def rod(m,a,b,r,n=10):
    a=Vector(a);b=Vector(b);v=b-a
    if v.length<.00001:return
    orient=v.to_track_quat('Z','Y').to_euler()
    cyl(m,*((a+b)*.5),r,v.length,n,orient)
def tube(m,points,r=.006,n=7,closed=False):
    v=[];f=[];u=None
    for i,s in enumerate(points):
        p=Vector(s);a=Vector(points[max(0,i-1)]);b=Vector(points[min(i+1,len(points)-1)])
        tangent=(b-a).normalized()
        if u is None:u=tangent.orthogonal()
        u=(u-tangent.dot(u)*tangent).normalized();w=tangent.cross(u)
        for j in range(n):
            ang=tau*j/n;v.append(p+u*(r*cos(ang))+w*(r*sin(ang)))
            c=i*n+j;d=i*n+(j+1)%n
            if i>0:f.append((c-n,d-n,d,c))
    if closed:f.extend([tuple(reversed(range(n))),tuple(range(len(v)-n,len(v)))])
    mesh(v,f,m,(0,0,0),None,1.,True)
def ellipse(m,x,z,y,w,d,h,rot=None,n=20,steps=10):
    spin(m,x,z,y,[(max(.0001,w*cos(pi*(j/steps-.5))),h*sin(pi*(j/steps-.5))) for j in range(steps+1)],n,rot,d/w)
def cloth(m,x,z,y,w,d,h,variant=0,sag=.008):
    u=25;v=17;coords=[];polys=[]
    for layer in range(2):
        for i in range(v+1):
            for j in range(u+1):
                a=j/u;b=i/v;S=2*a-1;T=2*b-1
                chamfer=.054*abs(S*T)**7
                rise=sin(pi*a)**.39*sin(pi*b)**.46
                crease=.71*sin(a*32+b*5+variant*7)+.35*sin(a*54-b*10)+.39*sin(a*14+.52*sin(b*9))
                lift=(rise*.915+.087+crease*.059*rise)*h
                X=w*S*(.5-chamfer)
                Z=d*T*(.5-chamfer)+.004*sin(S*6)
                Y=lift*(1-layer)-.137*h*layer-sag*abs(S)**6+.003*sin(T*11)*rise
                coords.append((X,Z,Y))
                if i<v and j<u:
                    a0=layer*(u+1)*(v+1)+i*(u+1)+j
                    group=(a0,a0+1,a0+u+2,a0+u+1)
                    polys.append(group if not layer else group[::-1])
    size=(u+1)*(v+1)
    boundary=[*range(u)]+[j*(u+1)+u for j in range(v)]+[v*(u+1)+i for i in range(u,0,-1)]+[j*(u+1) for j in range(v,0,-1)]
    for i,a in enumerate(boundary):
        b=boundary[(i+1)%len(boundary)]
        polys.append((a,a+size,b+size,b))
    mesh(coords,polys,m,(x,z,y),None,1.,True)
manifest={};chunks=[];offset=0;triangles=0
def finish(samples=10):
    global offset,triangles
    started=time.time()
    g=bpy.data.meshes.new(asset)
    g.from_pydata(pos,[],faces);g.update()
    obj=bpy.data.objects.new(asset,g);groups.objects.link(obj)
    obj.location=((len(manifest)%5-2)*3.24,(len(manifest)//5)*3.28,0)
    unique=list(dict.fromkeys(materials))
    for ma in unique:g.materials.append(ma)
    idx={m:i for i,m in enumerate(unique)}
    for i,p in enumerate(g.polygons):
        p.material_index=idx[materials[i]];p.use_smooth=smooth[i]
    g.calc_loop_triangles()
    g.update()
    # An occlusion term per actual vertex, separate from moving scene lighting.
    bvh=BVHTree.FromPolygons(pos,faces)
    attrs=g.color_attributes.new('局部遮蔽','FLOAT_COLOR','POINT')
    tint=[]
    for i,v in enumerate(g.vertices):
        normal=v.normal.normalized();u=normal.orthogonal().normalized();w=normal.cross(u)
        base=v.co+normal*.0013
        acc=0.
        baseAngle=(i*2.777)%tau
        for j in range(samples):
            t=(j+.55)/samples;angle=baseAngle+j*2.399963
            ray=(u*cos(angle)+w*sin(angle))*math.sqrt(t)+normal*math.sqrt(1-t)
            hit=bvh.ray_cast(base,ray,.176)
            if hit[0] is not None:acc+=1-hit[3]/.205
        occlusion=1.-min(.69,acc/max(1,samples)*.82)
        tint.append(occlusion);attrs.data[i].color=(occlusion,occlusion,occlusion,1.)
    vertices=array.array('f');indices=array.array('I');found={}
    for tri in g.loop_triangles:
        ix=tri.polygon_index
        normal=tri.normal
        if tri.area<1.e-11:continue
        tone,rough,metal,tex=catalog[materials[ix]]
        shade=level[ix]
        for n in tri.vertices:
            v=g.vertices[n];q=v.normal if smooth[ix] else normal
            keyv=(n,tuple(round(t,4) for t in q),ix if not smooth[ix] else -1)
            if keyv not in found:
                nv=len(vertices)//13;found[keyv]=nv
                x,z,y=v.co
                s,t=(x,y) if abs(q.y)>.64 else ((z,y) if abs(q.x)>.64 else (x,z))
                C=[a*shade*tint[n] for a in tone]
                vertices.extend([x,y,-z,q.x,q.z,-q.y,s,t,*C,rough,metal+tex*2])
            indices.append(found[keyv])
    # All offsets in bytes, naturally aligned to a float.
    va=offset;chunks.append(vertices.tobytes());offset+=len(chunks[-1])
    ia=offset;chunks.append(indices.tobytes());offset+=len(chunks[-1])
    bounds=[[round(min(p[k] for p in pos),5),round(max(p[k] for p in pos),5)] for k in range(3)]
    manifest[key]=[va,len(vertices)//13,ia,len(indices),bounds]
    triangles+=len(indices)//3
    obj['game_name']=key
    print(key,len(vertices)//13,len(indices)//3,round(time.time()-started,2),'seconds',flush=True)
def handle(x,z,y,width=.103):
    for side in [-1,1]:
        cyl(brass,x+side*width/2,z,y,.011,.02,12,(H,0,0))
    tube(brass,[(x+width*.5*cos(pi*i/9),z+.02*sin(pi*i/9)+.008,y-.016*sin(pi*i/9)) for i in range(10)],.004)
def desk_base(w=1.12,d=.562,h=.828,drawers=True):
    box(walnut,0,0,h-.042,w+.038,d+.024,.077,.011,seg=3)
    for a in [-1,1]:
        for b in [-1,1]:
            x=a*(w/2-.063);z=b*(d/2-.064)
            box(oak,x,z,(h-.067)/2,.076,.084,h-.067,.006,seg=2)
            box(walnut,x,z,.049,.084,.094,.091,.005)
            box(wood,x,z,.129,.081,.09,.012)
        box(oak,a*(w*.5-.071),0,h-.147,.057,d-.109,.158,.004)
        box(oak,a*(w*.5-.071),0,.239,.047,d-.122,.053,.004)
        box(oak,0,a*(d*.5-.069),h-.168,w-.093,.072,.17,.003)
    box(oak,0,-.14,.28,w-.073,.062,.073,.004)
    if drawers:
        for x in [-w*.243,w*.243]:
            box(wood,x,d*.5-.019,h-.159,w*.444,.046,.143,.007)
            box(walnut,x,d*.5+.005,h-.159,w*.399,.009,.113,.002)
            handle(x,d*.5+.019,h-.148)
def pile(x,z,h,a=0):
    for j in range(7):
        size=.303+rng.uniform(-.008,.016)
        box(paper if j%3 else ivory,x+j*.003,z,h+.004+.007*j,size,.204,.007,.0008,(0,0,a+rng.uniform(-.077,.077)),s=.92+.011*j)
    for j in range(7):
        box(oak,x+.12-j*.017,z-.02,h+.0501,.004,.12-.027*(j%3),.001,0)
def bottle(x,z,y,r=.04,h=.16,color=glass):
    spin(color,x,z,y,[(r*.79,0),(r,.019*h),(r,.72*h),(r*.894,.78*h),(r*.44,.851*h),(r*.42,.945*h),(r*.53,.957*h),(r*.53,h),(r*.354,h),(r*.354,h*.89)],20)
    cyl(paper,x,z,y+.39*h,r*1.018,h*.314,20)
    cyl(wood,x,z,y+1.018*h,r*.37,h*.095,14)
def cup(x,z,y,scale=1):
    r=.044*scale;h=.09*scale
    spin(enamel,x,z,y,[(.86*r,0),(r,.061*h),(r,h),(.941*r,h),(.923*r,.143*h)],24)
    ring(indigo,x,z,y+h,r,.0027*scale,24)
    tube(enamel,[(x+r*(.934+.58*sin(i*pi/16)),z,y+h*(.54+.327*cos(i*pi/16))) for i in range(17)],.0045*scale)
    cyl(coal,x,z,y+h*.72,r*.918,.003,22)

def publish():
    doc=json.dumps(manifest,separators=(',',':')).encode()
    doc+=b' '*((4-len(doc)%4)%4)
    with open(out/'assets/interiors19.mesh','wb') as f:
        f.write(struct.pack('<I',len(doc)));f.write(doc)
        for chunk in chunks:f.write(chunk)
    path=out/'街坊与军用陈设-v0.19.blend'
    bpy.context.preferences.filepaths.save_version=0
    scene['mesh_19_export']='assets/interiors19.mesh'
    bpy.ops.wm.save_as_mainfile(filepath=str(path),compress=True)
    print('EXPORTED',len(manifest),'models',triangles,'triangles',offset,'bytes',flush=True)
begin('desk','柜台 · 账房桌')
desk_base()
finish()
begin('telephone','接线 · 磁石电话')
box(green,0,0,.105,.303,.164,.204,.011,seg=3)
box(coal,0,0,.19,.304,.167,.009)
box(green,0,0,.224,.311,.173,.056,.006,seg=2)
for s in [-1,1]:
    box(brass,s*.116,.089,.192,.034,.007,.061,.001)
    box(iron,s*.116,.098,.189,.027,.01,.017,.001)
    box(brass,s*.133,.084,.029,.039,.009,.038,.002)
    for j in range(2):cyl(brass,s*.121,.101,.179+j*.027,.0028,.008,8,(H,0,0))
    for j in [-1,1]:box(black,.091*s,.012+j*.04,.267,.021,.015,.052,.004,(s*.08,0,0))
    # Bakelite earpiece, mouthpiece and needle holes
    spin(black,.108*s,.011,.296,[(.023,-.027),(.024,.016),(.038,.037),(.05,.051),(.053,.063),(.049,.068),(.038,.071),(.036,.069),(.031,.067)],32,rot=(0,.196*s,0))
    for j in range(9):
        a=j*tau/9;xx=.019*cos(a)
        cyl(coal,s*.121+xx,.011+.019*sin(a),.363-xx*s*.196,.00265,.0027,8,(0,.196*s,0))
    ring(iron,s*.105,.011,.296,.024,.003,20,6,(0,.196*s,0))
tube(black,[(-.11+.22*i/24,.011,.298-.016*sin(pi*i/24)) for i in range(25)],.019,16,True)
box(iron,0,.09,.108,.107,.012,.063,.004)
box(paper,0,.098,.108,.086,.003,.045,.001)
for j in range(4):box(coal,0,.101,.091+.009*j,.059-.007*(j%2),.002,.002,0)
cyl(iron,.167,0,.138,.017,.064,16,(0,H,0))
box(brass,.194,0,.102,.009,.014,.087)
cyl(black,.222,0,.066,.011,.052,22,(0,H,0))
tube(gum,[(-.15-.039*sin(i*pi/20),.018+.063*i/20,.298-.245*i/20) for i in range(21)],.004)
tube(wire,[(-.144+.289*i/130+.012*sin(i*.72),.118+.014*cos(i*.72),.022+.01*sin(i*.72)) for i in range(131)],.0038,6)
for x in [-.07,-.02,.03,.08]:
    cyl(brass,x,-.056,.268,.007,.029,14)
    ring(black,x,-.056,.259,.011,.0048,16)
finish()
begin('abacus','珠算 · 旧算盘')
for a in [-1,1]:
    box(walnut,.196*a,0,.019,.023,.201,.036,.003)
    box(walnut,0,.09*a,.019,.386,.02,.036,.003)
box(walnut,0,-.022,.017,.381,.011,.029,.002)
for j in range(13):
    X=(j-6)*.028
    rod(wood,(X,-.09,.016),(X,.09,.016),.002,8)
    for k in range(7):
        Z=-.067+k*.014 if k<2 else -.006+(k-2)*.014
        if k>=(j%5)+2:Z+=.017
        spin(black if j%3 else gum,X,Z,.017,[(.007,-.006),(.0117,-.002),(.0117,.002),(.007,.006)],11,(H,0,0))
finish(7)
begin('supply','书写 · 毛笔与信封')
pile(-.075,-.01,.004)
spin(clay,.123,-.044,0,[(.037,0),(.053,.011),(.055,.115),(.05,.124),(.045,.12),(.045,.026)])
for j in range(7):
    X=.123+.032*sin(j*2.4);Z=-.044+.033*cos(j*2.4)
    rod(wood,(X,Z,.057),(.123+(X-.123)*1.72,-.044+(Z+.044)*1.27,.223+.026*sin(j)),.004,9)
box(ink,.154,.077,.008,.097,.09,.014,.003)
ellipse(black,.15,.076,.021,.043,.036,.018,None,15,6)
finish()
if '--quick' in sys.argv:
    publish()
    sys.exit(0)
begin('dispensary','药房 · 百子柜')
box(oak,0,-.04,1.01,1.46,.342,1.954,.008,seg=2)
box(coal,0,.139,1.055,1.42,.036,1.781)
for s in [-1,1]:
    box(walnut,s*.707,0,1.007,.063,.463,1.958,.007)
    for q in [-1,1]:box(oak,s*.662,.174*q,.078,.098,.111,.145,.009)
for y in [.178,1.898,1.948]:
    box(wood,0,.019,y,1.497,.489,.045,.005)
    box(walnut,0,.031,y+.028,1.541,.514,.021)
# Staggered open drawers and brass pulls.
for j in range(7):
    y=.339+j*.232
    for i in range(6):
        x=(i-2.5)*.221
        extra=.095 if (i,j)==(1,3) else .156 if (i,j)==(4,1) else rng.uniform(0,.012)
        front=.195+extra
        box(walnut if (i+j)%3 else oak,x,front,y,.211,.047,.218,.007,s=.84+rng.random()*.3)
        if extra>.04:
            box(wood,x,front-.13,y-.087,.209,.256,.022)
            for s in [-1,1]:box(wood,x+s*.092,front-.134,y,.022,.235,.169)
            box(coal,x,front-.123,y-.025,.165,.168,.101)
        box(paper,x,front+.025,y+.041,.121,.003,.065,.001,s=.74+.21*rng.random())
        for n in [-1,1]:
            # Handwritten index slips have their own ink strokes.
            for e in range(3):box(ink,x+.025*n,front+.027,y+.052-e*.011,.026 if e<2 else .019,.0014,.0026,0)
            box(ink,x+.028*n,front+.0274,y+.041,.003,.0016,.042,0)
        cyl(brass,x,front+.035,y-.024,.016,.019,10,(H,0,0))
        ring(brass,x,front+.052,y-.046,.023,.0044,14,5,(H+.15,0,0))
finish()
begin('medicine','药房 · 盖罐、药杵及药包')
for j in range(4):
    x=(j-1.5)*.158;z=-.09
    spin(enamel if j%2 else clay,x,z,0,[(.043,0),(.053,.006),(.066,.051),(.066,.134),(.053,.145),(.043,.147),(.043,.162)],22)
    cyl(indigo,x,z,.029,.064,.008,20)
    spin(indigo,x,z,.166,[(.058,-.007),(.054,.005),(.017,.013),(.014,.027),(.006,.03)],22)
    box(paper,x,z+.064,.092,.052,.004,.082)
    for i in range(3):box(walnut,x,z+.067,.115-.017*i,.024,.001,.006,0)
spin(enamel,-.206,.07,0,[(.038,0),(.054,.016),(.066,.068),(.069,.074),(.058,.081),(.051,.073),(.031,.02)],26)
rod(wood,(-.218,.055,.032),(-.098,.12,.188),.013,16)
for j in range(5):
    box(paper,.121+j*.006,.092,.015+j*.026,.214,.131,.024,.006,(0,0,.087*sin(j)),seg=2)
for x in [.088,.169]:box(cord,x,.09,.133,.006,.124,.004,.001)
finish()
begin('cot','军医站 · 帆布折床')
for s in [-1,1]:
    box(oak,.345*s,0,.491,.046,2.047,.055,.006)
    for j in [-1,1]:
        box(wood,s*.018,.741*j,.25,.871,.051,.052,.003,(0,.604*s,0))
        cyl(steel,0,.773*j,.246,.021,.093,16,(H,0,0))
        box(gum,.337*s,.946*j,.496,.074,.105,.067,.008)
    rod(oak,(-.345,.91*s,.473),(.345,.91*s,.473),.021)
box(linen,0,0,.497,.673,1.849,.035,.014)
cloth(ivory,0,0,.528,.69,1.832,.047,0,.003)
cloth(blue,-.012,.223,.561,.688,1.294,.083,7,.076)
cloth(linen,.008,.31,.595,.749,.965,.081,4,.049)
cloth(ivory,0,-.672,.568,.528,.344,.133,8,.04)
for i in range(9):box(gum,-.349,-.8+i*.197,.492,.063,.03,.066,.005)
finish()
begin('bandage','急救箱 · 绷带架')
box(green,-.087,-.036,.111,.388,.216,.213,.012,seg=2)
box(iron,-.087,-.036,.186,.397,.223,.024)
box(green,-.087,-.036,.224,.388,.22,.057,.009)
for i in [-1,1]:
    box(steel,-.087+i*.121,.078,.188,.04,.009,.087)
    box(iron,-.087+i*.121,.088,.196,.033,.016,.021)
    box(red,-.087,.076,.099,.084 if i>0 else .023,.005,.023 if i>0 else .084,.001)
tube(gum,[(-.087-.077*cos(i*pi/16),-.036,.257+.049*sin(i*pi/16)) for i in range(17)],.009)
bottle(.186,-.053,0,.043,.175,amber)
bottle(.249,.032,0,.036,.126)
for j in range(3):
    z=.12 if j!=2 else .123;x=.081+.063*j
    cyl(ivory,x,z,.042,.041,.081,18)
    ring(ivory,x,z,.081,.029,.011,18)
    cyl(oak,x,z,.083,.017,.003,16)
finish()
begin('basin','救护 · 洗涤架')
for i in range(3):
    a=tau*i/3
    rod(iron,(.211*cos(a),.211*sin(a),.001),(.185*cos(a+.15),.185*sin(a+.15),.711),.011)
for y in [.211,.651,.68]:ring(iron,0,0,y,.19,.012,32)
spin(enamel,0,0,.622,[(.119,0),(.144,.028),(.178,.089),(.202,.137),(.231,.146),(.232,.15),(.223,.157),(.199,.152),(.191,.146),(.122,.034)],44)
ring(indigo,0,0,.775,.227,.007,40)
cyl(steel,0,0,.72,.154,.004,36)
cloth(ivory,.18,.091,.75,.177,.166,.027,3,.059)
finish()
begin('chair','民居 · 直背椅')
for s in [-1,1]:
    x=.171*s
    box(oak,x,-.156,.462,.049,.059,.921,.005,(.072,0,0))
    box(oak,x,.154,.219,.061,.056,.436,.005)
    for y in [.128,.419]:
        box(oak,x,0,y,.048,.349,.047)
        box(oak,0,.156*s,y-.022,.36,.045,.051)
for j in [-1,0,1]:
    box(wood,j*.132,0,.463,.13,.39,.042,.005)
    box(walnut,.073*j,-.182,.709,.031,.032,.355,.004,(.071,0,0))
box(walnut,0,-.188,.887,.398,.057,.072,.008)
box(wood,0,-.167,.563,.309,.04,.044,.004)
finish()
begin('shelf','学堂 · 线装书架')
for s in [-1,1]:
    box(oak,s*.504,0,.825,.047,.351,1.65,.003)
    box(oak,s*.502,.178,.827,.063,.046,1.651,.002)
for i in range(4):box(walnut,(i-1.5)*.25,-.169,.822,.246,.021,1.55,.002)
for j in range(6):
    y=.09+.301*j
    box(walnut,0,0,y,.99,.368,.04,.005)
    if j==5:continue
    for i in [-1,0,1]:
        n=3+(j+i+3)%5
        for k in range(n):
            x=i*.308+.011*sin(j+k);z=.012+.021*sin(k*23+i)
            Y=y+.04+.033*k
            box(paper,x,z,Y,.264,.262,.03,.002,s=.78+.23*rng.random())
            t=blue if (k+i)%3 else gum
            box(t,x,z,Y+.015,.272,.261,.003,0)
            box(t,x,z+.13,Y,.276,.011,.032,.001)
            box(paper,x+.036,z+.138,Y,.122,.002,.019,0)
finish()
begin('workbench','工务 · 老虎钳与套筒')
desk_base(1.397,.63,.89,False)
for s in [-1,1]:
    box(iron,-.472+s*.086,.139,.997,.111,.199,.162,.014,seg=2)
    box(steel,-.472+s*.069,.149,1.103,.042,.196,.051,.003)
    for z in [.153,.204]:cyl(iron,-.472+s*.096,z,1.098,.011,.092,12,(0,H,0))
cyl(black,-.486,.136,.961,.044,.399,22,(0,H,0))
rod(steel,(-.684,.067,.869),(-.684,.204,1.087),.008)
for j in range(8):
    x=-.19+j*.074
    cyl(steel,x,-.164,.919,.027,.058,20)
    cyl(coal,x,-.164,.949,.019,.003,6)
for j in range(3):
    x=.07+.177*j
    rod(iron,(x-.065,.162,.906),(x,.004,.906),.011,8)
    ring(steel,x+.012,-.02,.908,.03,.009,14)
    for side in [-1,1]:box(steel,x-.063+.018*side,.174,.906,.022,.07,.019,.003,(0,0,.381))
box(wood,.545,-.08,.891,.035,.379,.039,.006,(0,0,.324))
box(iron,.593,-.218,.921,.182,.059,.076,.009,(0,0,.324))
finish()
begin('rolls','布号 · 棉布卷')
desk_base(1.406,.521,.803,False)
for row in range(3):
    for j in range(3-row):
        x=(j-(2-row)*.5)*.367
        y=.919+row*.218
        m=[blue,ivory,red,linen][(j+row)%4]
        cyl(m,x,0,y,.118,.511,24,(H,0,0))
        for k in range(3):ring(m,x,.256,y,.118-.015*k,.006,24,6,(H,0,0))
        cyl(oak,x,.262,y,.025,.031,14,(H,0,0))
        box(paper,x,.269,y+.059,.11,.008,.037,.002,(0,.11*sin(j),0))
finish()

begin('teaset','茶馆 · 铜壶和盖碗')
# Dent along the foot, flared lip and an arched, slightly asymmetric handle.
spin(brass,-.091,0,.003,[(.076,0),(.103,.018),(.111,.055),(.112,.093),(.096,.148),(.075,.172),(.076,.181)],32)
cyl(iron,-.091,0,.183,.077,.014,30)
spin(brass,-.091,0,.184,[(.083,0),(.069,.014),(.021,.025),(.023,.029),(.016,.036)],24)
tube(brass,[(-.182-.129*i/17,.012,.071+.128*(i/17)**1.68) for i in range(18)],.016,12)
tube(iron,[(-.091,.104*cos(pi*i/22),.122+.191*sin(pi*i/22)) for i in range(23)],.0067,10)
rod(gum,(-.091,-.036,.307),(-.091,.039,.307),.011)
cup(.094,.089,0,.92);cup(.193,-.01,0);cup(.127,-.115,0,.89)
finish()
begin('stove','土灶 · 铸铁炉')
spin(iron,0,0,0,[(.178,.031),(.207,.05),(.179,.089),(.156,.126),(.147,.533),(.193,.584),(.204,.611),(.121,.619),(.118,.538)],27)
for z in [.142,.319,.395,.526]:ring(black,0,0,z,.156,.014,23)
for s in [-1,1]:
    for c in [-1,1]:box(black,.126*s,c*.126,.052,.059,.054,.101,.004)
box(coal,0,.151,.287,.19,.041,.183,.012)
for j in range(6):box(iron,(j-2.5)*.027,.18,.262,.011,.017,.091,.003)
rod(steel,(-.142,.172,.344),(.049,.172,.344),.012)
cyl(iron,-.052,-.093,.823,.05,.444,21)
ring(steel,-.052,-.093,.972,.051,.007,19)
finish()
begin('scale','粮站 · 天平')
box(walnut,0,0,.034,.519,.231,.063,.009,seg=2)
box(wood,0,0,.07,.507,.22,.015,.003)
spin(brass,0,0,.078,[(.057,0),(.05,.012),(.018,.021),(.018,.046),(.012,.055),(.012,.379),(.017,.38),(.014,.397),(.005,.419)],21)
rod(brass,(-.201,0,.433),(.201,0,.461),.009)
for s in [-1,1]:
    x=s*.178;y=.158+s*.014
    spin(brass,x,0,y,[(.023,0),(.091,.02),(.111,.035),(.11,.04),(.086,.025),(.021,.006)],26)
    for i in range(3):
        a=tau*i/3
        rod(brass,(x,0,.449+s*.014),(x+.094*cos(a),.094*sin(a),y+.031),.002,7)
for j in range(4):cyl(iron,.074+j*.035,.076,.103,.013,.033+j*.003,14)
finish()
begin('chest','转运 · 包铁木箱')
for j in range(4):
    box(wood,0,0,.063+.121*j,.787,.445,.12,.003,s=.93+.052*j)
    for s in [-1,1]:box(oak,.344*s,0,.068+.12*j,.093,.461,.119,.002)
for j in [-1,1]:
    x=.249*j
    box(iron,x,0,.239,.036,.472,.478)
    for k in range(7):
        cyl(steel,x,.241,.042+.064*k,.005,.008,8,(H,0,0))
box(oak,0,0,.486,.794,.449,.049,.007)
box(iron,0,.239,.316,.071,.022,.144,.003)
box(brass,0,.26,.346,.042,.02,.046,.003)
for s in [-1,1]:
    for t in [-1,1]:
        box(iron,s*.371,.198*t,.43,.072,.084,.069,.004)
        box(iron,s*.371,.198*t,.049,.074,.084,.082,.004)
    handle(.141*s,.236,.231,.096)
box(paper,-.123,.227,.34,.15,.004,.085,.001,(0,.035,0))
finish()
begin('canteen','哨所 · 水壶与挎包')
spin(green,-.115,0,0,[(.072,0),(.087,.013),(.093,.142),(.081,.182),(.057,.201),(.026,.208),(.026,.242)],17,sy=.56)
cyl(iron,-.115,0,.244,.031,.019,17)
for a in [-1,1]:box(gum,-.115+a*.033,.002,.094,.012,.106,.184,.004)
box(linen,.093,0,.111,.221,.131,.22,.029,seg=4)
box(gum,.093,.061,.157,.209,.029,.111,.012,seg=2)
box(gum,.098,.073,.117,.036,.022,.124,.004)
box(brass,.098,.09,.101,.043,.011,.034,.002)
tube(gum,[(.094+.096*cos(pi*j/20),-.023,.194+.125*sin(pi*j/20)) for j in range(21)],.009)
finish()
begin('sewing','缝纫 · 脚踏机头')
box(oak,0,0,.024,.583,.263,.046,.012,seg=2)
box(black,0,0,.054,.511,.223,.033,.009,seg=2)
spin(black,.167,0,.071,[(.078,0),(.079,.014),(.061,.051),(.042,.088),(.044,.172),(.054,.241)],22,sy=.79)
rod(black,(-.211,0,.262),(.198,0,.262),.042,23)
rod(brass,(-.192,.042,.254),(.168,.042,.254),.003,10)
for i in range(3):rod(brass,(-.144+.023*i,.043,.269),(-.126+.023*i,.043,.273),.002,8)
ellipse(black,-.202,0,.236,.051,.046,.083)
box(steel,-.201,.01,.145,.012,.014,.132)
box(steel,-.202,0,.078,.122,.13,.004)
ring(black,.253,0,.264,.105,.015,36,8,(0,H,0))
for j in range(6):
    a=tau*j/6;rod(black,(.25,0,.264),(.25,.102*cos(a),.264+.102*sin(a)),.008)
cyl(steel,.225,0,.264,.015,.124,18,(0,H,0))
cyl(red,.058,0,.339,.021,.074,17)
for j in [0,1]:cyl(wood,.058,0,.3+j*.077,.027,.01,19)
rod(ivory,(.058,.021,.363),(-.201,.021,.293),.0012,6)
finish()
begin('lamp','油灯 · 护笼与灯芯')
spin(iron,0,0,0,[(.089,0),(.094,.018),(.082,.029),(.078,.069),(.057,.081),(.05,.103)],26)
spin(paper,0,0,.089,[(.063,0),(.077,.023),(.078,.07),(.064,.109),(.057,.169)],24)
spin(iron,0,0,.248,[(.078,0),(.083,.015),(.048,.031),(.05,.058),(.067,.073),(.011,.081)],26)
for j in [-1,1]:
    tube(green,[(j*.069,0,.059),(j*.108,0,.087),(j*.112,0,.196),(j*.098,0,.26),(j*.046,0,.288)],.011,9)
for j in range(4):
    a=j*H;rod(steel,(.071*cos(a),.071*sin(a),.089),(.079*cos(a+.83),.079*sin(a+.83),.267),.0026,7)
tube(iron,[(.111*cos(j*pi/24),-.021,.219+.202*sin(j*pi/24)**.66) for j in range(25)],.003,8)
finish()
begin('stool','铺面 · 长凳')
box(oak,0,0,.418,.947,.247,.06,.006)
for s in [-1,1]:
    box(wood,.354*s,0,.212,.056,.192,.414,.005,(0,-.106*s,0))
box(wood,0,0,.156,.735,.047,.049,.003)
for j in [-1,1]:box(walnut,0,.1*j,.367,.902,.027,.052)
finish()
begin('rollbed','寝具 · 褥垫')
cloth(blue,0,0,.041,.533,.354,.083,2,.022)
cloth(linen,.01,.017,.103,.479,.362,.084,4,.031)
for s in [-1,1]:
    ring(cord,s*.155,.01,.081,.136,.006,20,6,(0,H,0),.771,1.367)
finish()
publish()
