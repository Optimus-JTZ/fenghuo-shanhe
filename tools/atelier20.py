"""Metric set dressing. Blender 4.3.2. Local +Z is up. Camera-facing side is -Y.
The .blend and the runtime stream come from identical geometry. Occlusion
is integrated on the actual assembled model, including the drawer pulls."""
import bpy, bmesh, math, struct, json, random, time, array, sys
from mathutils import Vector, Matrix, Euler
from mathutils.bvhtree import BVHTree
from pathlib import Path
out=Path(__file__).resolve().parents[1]
sqrt=math.sqrt
pi=math.pi; sin=math.sin; cos=math.cos; tau=pi*2; H=pi/2
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene;scene.unit_settings.system='METRIC'
cabinet=bpy.data.collections.new("闸北 · 行铺与起居")
scene.collection.children.link(cabinet)
catalog={}
rng=random.Random(193710)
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
def finish(samples=16):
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
    with open(out/'assets/furnish20.mesh','wb') as f:
        f.write(struct.pack('<I',len(doc)));f.write(doc)
        for chunk in chunks:f.write(chunk)
    path=out/'闸北铺面与起居-v0.20.blend'
    bpy.context.preferences.filepaths.save_version=0
    scene['mesh_20_export']='assets/furnish20.mesh'
    bpy.ops.wm.save_as_mainfile(filepath=str(path),compress=True)
    print('EXPORTED',len(manifest),'models',triangles,'triangles',offset,'bytes',flush=True)

jade=mat("青釉瓷",0x597869,.23)
china=mat("白瓷",0xe7dfcf,.226)
ft=mat("乌金釉",0x4e3827,.39)
oxide=mat("铁箍",0x625145,.69,.63)
bamboo=mat("竹篾",0xc59e5d,.78,0,1)
bark=mat("竹皮",0x8f6c3e,.813,0,1)
burgundy=mat("花布 · 枣红",0x804437,.936,0,2)
celadon=mat("花布 · 苍绿",0x5e756a,.912,0,2)
rice=mat("糙米",0xe0cc97,.943)
shadow=mat("暗部",0x30251c,.91)
def rack(w,d,levels,high,split=True):
    for q in [-1,1]:
        for k in [-1,1]:
            box(walnut,q*(w-.057)*.5,k*(d-.057)*.5,high*.5,.057,.057,high,.005,seg=2)
            box(oak,q*(w-.057)*.5,k*(d-.057)*.5,.022,.063,.063,.044,.004)
        for j in range(4):
            box(wood,.5*q*(w-.063),-d*.5+(j+.5)*d*.25,high*.529,.033,d*.25-.006,high*.902,.003,s=.911+.025*j)
    for i in range(8):
        box(oak,(i-3.5)*w/8,-d*.5+.016,.532*high,w/8-.005,.027,high*.909,.0017,s=.91+.08*sin(i))
    for k in range(levels+1):
        box(wood,0,0,.153+k*(high-.18)/levels,w,d,.044,.004)
        box(walnut,0,.5*d,.152+k*(high-.18)/levels,w+.015,.026,.049,.0038,seg=2)
    if split:box(oak,0,0,high*.526,.038,d-.013,high*.92,.004)
def crock(x,z,y,r,h,col,seal=False,n=24):
    spin(col,x,z,y,[(.67*r,0),(.697*r,.057*h),(.734*r,.081*h),(.967*r,.418*h),(r,.761*h),(.925*r,.821*h),(.719*r,.902*h),(.72*r,.941*h),(.79*r,.954*h),(.78*r,h),(.615*r,h),(.588*r,h*.92)],n)
    for j in [0,1]:ring(oxide,x,z,y+h*(.779-.026*j),r*(.987+j*.012),.006,n,5)
    cyl(shadow,x,z,y+h*.931,r*.647,h*.012,n)
    if seal:
        spin(burgundy if x>0 else paper,x,z,y+h-.012,[(r*.899,-h*.101),(r*.794,-h*.058),(r*.841,.008),(r*.667,.032)],n)
        ring(cord,x,z,y+h*.934,r*.822,.012,n,6)
def ricebag(x,z,y,rot,material):
    cloth(material,x,z,y+.047,.801,.491,.242,rot,.017)
    for side in [-1,1]:
        for k in range(13):
            t=-.185+k*.029
            box(cord,x+.383*side,z+t,y+.055,.012,.021,.024,.001,(0,.29*side,rot*.017))


begin('rice20','米行 · 木斗与斛')
# Two joined rice hoppers, pitched plank faces, brass caps and separate rice.
w=1.606;d=.811
for q in [-1,1]:
    for s in [-1,1]:
        box(oak,q*.743,s*.364,.425,.091,.092,.85,.005,seg=2)
    box(walnut,.765*q,0,.533,.076,.717,.621,.004)
    box(wood,0,.371*q,.166,1.508,.066,.136,.004)
    box(wood,0,.401*q,.814,w+.063,.058,.073,.008)
for i in range(13):
    x=(i-6)*.116
    for s in [-1,1]:
        box(wood,x,s*.313,.509,.114,.061,.594,.003,(-.208*s,0,0),.97+.126*sin(i))
box(walnut,0,0,.51,.057,.764,.62,.004)
box(wood,0,0,.806,.081,.817,.056,.005)
for s in [-1,1]:
    x=s*.382
    ellipse(rice,x,0,.762,.361,.362,.096,n=27,steps=13)
    for j in range(124):
        a=rng.random()*tau;rho=rng.random()**.5*.346
        z=sin(a)*rho;dx=cos(a)*rho
        y=.762+sqrt(1-(rho/.361)**2)*.096
        box(rice,x+dx,z,y,.016,.006,.006,0,(0,0,a+j),.78+.279*rng.random())
    box(shadow,x,.392,.594,.361,.016,.144,.002)
    box(paper,x,.402,.594,.288,.007,.101,.001)
    for j in range(5):box(ink,x-.086+.043*j,.406,.586,.011,.003,.036+.014*(j%3),0)
    for side in [-1,1]:
        box(brass,x+side*.327,.446,.802,.053,.008,.079,.001)
spin(bamboo,-.297,.016,.831,[(.083,0),(.093,.174),(.077,.174),(.071,.015)],22,(.06,.168,0))
ring(oxide,-.269,.006,.972,.091,.006,22,6,(.06,.168,0))
rod(oak,(-.22,0,.923),(.126,0,1.01),.021)
finish()
begin('bales20','粮栈 · 封口麻袋')
for i in range(3):
    for j in range(2):
        x=(j-.5)*.809+.031*sin(i*2.8)
        if i==2 and j==1:continue
        ricebag(x,.016*cos(j*47+i),i*.226+.017,i*7+j,cord if (j+i)%3 else linen)
for i in range(4):box(oak,0,.141*(i-1.5),.03,1.69,.132,.062,.003)
finish()
begin('vat20','酱园 · 双缸木座')
for j in range(6):box(wood,0,.129*(j-2.5),.122,1.491,.127,.06,.003)
for s in [-1,1]:
    box(oak,s*.589,0,.05,.08,.725,.116,.004)
    crock(.365*s,.01,.154,.332,.772,ft if s==1 else clay,s==-1,32)
    for j in range(2):
        a=j*pi
        ring(oxide,.365*s,.01,.52+j*.23,.322+j*.008,.012,36)
rod(bamboo,(.46,-.052,.841),(.217,.014,1.431),.02)
finish()
begin('oil20','油坊 · 压榨木架')
for s in [-1,1]:
    box(oak,s*.562,0,.079,.176,.857,.149,.006)
    box(wood,s*.562,0,.846,.157,.174,1.56,.012,seg=2)
    for j in range(3):box(oxide,s*.562,0,.412+j*.546,.175,.184,.086,.006)
    for q in [-1,1]:
        rod(oak,(s*.562,q*.298,.134),(s*.562,q*.046,.65),.043,8)
    box(walnut,0,0,1.631 if s==1 else .532,1.452,.239,.192,.009,seg=2)
cyl(iron,0,0,1.488,.078,.966,20)
tube(oxide,[(.08*cos(j*.663),.08*sin(j*.663),1.151+.0047*j) for j in range(176)],.012,7)
cyl(wood,0,0,1.91,.138,.164)
rod(oak,(-.832,.144,1.931),(.829,-.137,1.931),.043,12)
for j in range(6):
    cyl(bamboo,0,0,.658+j*.059,.345,.054,29)
    ring(cord,0,0,.671+j*.059,.345,.009,31)
cyl(wood,0,0,1.089,.382,.15,29)
ring(oxide,0,0,1.056,.38,.021,33)
crock(0,.164,.0,.157,.329,clay,False)
finish()
begin('cloth20','布庄 · 布匹与木柜')
rack(1.671,.512,4,1.831,True)
for j in range(4):
    for s in [-1,1]:
        for n in range(3):
            if j==1 and n==2 and s==1:continue
            cx=s*.378;z=.021-.038*sin(j+n*3);y=.217+j*.412+n*.111
            color=[linen,ivory,burgundy,blue,green,celadon][(j+3*s+2*n)%6]
            spin(color,cx,z,y,[(.05,-.324),(.054,-.316),(.054,.321),(.051,.324)],18,(0,H,0),sy=3.47)
            # Rolled textile is pressed into an oval on the shelf.
            for t in [-1,1]:
                ring(cord,cx+t*.192,z,y,.054,.003,20,5,(0,H,0),sx=1,sy=3.52)
finish()


begin('tool20','木器铺 · 刨案与手锯')
desk_base(1.743,.761,.824,False)
for side in [-1,1]:
    box(oak,.821*side,-.341,1.243,.057,.059,.878,.004)
for i in range(5):
    box(wood,0,-.348,.91+i*.164,1.76,.062,.147,.002,s=.89+.16*cos(i*1.71))
for j in range(9):
    x=-.71+j*.091
    box(steel,x,-.28,1.237,.019+(j%3)*.006,.011,.214,.001)
    cyl(brass,x,-.28,1.35,.021,.022,10)
    spin(oak,x,-.28,1.352,[(.021,0),(.024,.046),(.02,.077),(.028,.122),(.024,.142)],12)
box(oak,-.341,-.259,1.271,.875,.03,.056,.002)
for i in range(3):
    x=.071+i*.212
    rod(walnut,(x,-.254,1.02),(x+.023,-.25,1.461),.019)
    box(iron,x+.023,-.25,1.451,.157,.054,.053,.004,seg=2)
    rod(oxide,(x,-.249,1.502),(x,-.3,1.502),.013)
box(wood,-.347,.091,.848,.904,.186,.049,.005,(0,0,.044))
box(oak,-.41,.089,.913,.31,.098,.078,.008,seg=2)
box(steel,-.452,.093,.971,.052,.072,.156,.002,(0,-.517,0))
rod(walnut,(-.37,-.077,.936),(-.37,.263,.936),.017)
for i in range(6):
    x=.27+i*.071
    box(wood,x,.129,.866+i*.007,.056,.465,.083+i*.014,.002,(0,0,.025*i))
for j in range(8):
    x=-.78+j*.124
    tube(bamboo,[(x+.038*cos(i*.523),.234+i*.0031,.861+.028*sin(i*.523)) for i in range(17)],.004,5)
finish()
begin('tea20','茶栈 · 八仙桌与盖碗')
desk_base(.975,.924,.785,False)
for j in range(4):
    a=j*H+.192;x=.346*cos(a);z=.339*sin(a)
    spin(china,x,z,.785,[(.032,0),(.054,.008),(.072,.016),(.077,.023),(.075,.028),(.058,.021),(.032,.016)],24)
    spin(jade,x,z,.801,[(.028,0),(.031,.014),(.043,.027),(.056,.062),(.054,.067),(.043,.048)],23)
    ring(china,x,z,.866,.054,.003,21)
    spin(china,x,z,.856,[(.05,.001),(.048,.01),(.026,.021),(.016,.025),(.019,.04),(.016,.042)],23)
cyl(wood,0,.044,.8,.212,.025,32)
spin(clay,0,.044,.815,[(.053,0),(.089,.031),(.094,.095),(.061,.126),(.06,.146),(.062,.153),(.043,.161),(.016,.166)],32)
tube(clay,[(.076,.044,.896),(.116,.049,.927),(.147,.044,.966),(.167,.044,.967)],.018,12)
tube(clay,[(-.071-.085*sin(i*pi/13),.043,.892+.054*cos(i*pi/13)) for i in range(14)],.009,10)
ellipse(clay,0,.044,.991,.018,.018,.019)
finish()
begin('bench20','茶栈 · 双人长板凳')
for s in (-1,1):
    for d in (-1,1):box(wood,.516*s,.093*d,.204,.069,.062,.392,.005,(.08*d,.111*s,0))
    box(oak,0,.09*s,.323,1.17,.058,.099)
    box(oak,0,.126*s,.414,1.339,.056,.078,.01,seg=3)
box(wood,0,0,.416,1.33,.228,.073,.009)
box(walnut,0,0,.185,1.154,.042,.066)
finish()
begin('grocery20','南货行 · 糖罐瓶架')
rack(1.674,.478,4,1.754,False)
for j in range(4):
    y=.176+j*.3935
    for i in range(6):
        x=(i-2.5)*.242
        if i+j==4:continue
        if j==1 or i==4:
            box(paper if j==1 else burgundy,x,0,y+.118,.22,.331,.236,.004)
            box(cord,x,0,y+.118,.027,.338,.241,.002)
            box(red,x,.174,y+.152,.071,.01,.087,.001)
        elif j==0:
            crock(x,0,y,.107,.215,ft,False,13)
        else:bottle(x,.051,y,.074,.239+.041*cos(j+18*i),amber if i%3 else glass)
for s in [-1,1]:
    box(walnut,s*.383,.157,1.82,.558,.047,.151,.003)
    box(paper,s*.383,.184,1.82,.481,.005,.097,.001)
    for i in range(6):box(ink,s*.383+(i-2.5)*.043,.187,1.82,.021,.001,.049,.0003)
finish()
begin('jar20','南货行 · 箩筐与坛子')
for j in [-1,1]:crock(j*.229,0,0,.218,.464,jade if j>0 else ft,True)
finish()
begin('loom20','布庄 · 缠纱架')
for s in [-1,1]:
    box(oak,.571*s,0,.046,.104,.792,.092)
    box(wood,.571*s,0,.791,.089,.098,1.557,.007)
    for j in [-1,1]:rod(walnut,(.571*s,.279*j,.059),(.571*s,.028*j,.56),.041,8)
for y in [.512,1.34]:
    rod(wood,(-.701,0,y),(.701,0,y),.064)
    for i in [-1,1]:ring(iron,.632*i,0,y,.069,.012,16,6,(0,H,0))
    for i in range(8):cyl([burgundy,blue,celadon,cord][i//2],(i-3.5)*.11,0,y,.122+rng.random()*.014,.109,18,(0,H,0))
for j in range(47):
    x=(j-23)*.018
    rod([burgundy,blue,celadon,cord][j//12],(x,.124,.508),(x,.139,1.378),.0026,6)
for j in range(4):box(wood,0,.062,.793+.081*j,1.167,.06,.028)
ring(walnut,.676,0,.519,.274,.024,29,6,(0,H,0))
for j in range(8):
    a=j*pi/4
    rod(wood,(.676,0,.519),(.676,.278*cos(a),.519+.278*sin(a)),.017,6)
finish()


begin('bed20','阁楼 · 架子床与叠被')
for side in [-1,1]:
    for b in [-1,1]:
        x=.978*side;z=.477*b
        box(walnut,x,z,.922,.061,.058,1.844,.005,seg=2)
        box(wood,x,z,1.807,.093,.094,.084,.009,seg=2)
        box(brass,x,z,.073,.063,.062,.063,.005)
    for y in [.363,1.728]:
        box(oak,.977*side,0,y,.056,.936,.102,.005)
        box(oak,0,.477*side,y,1.954,.058,.097,.004)
    for i in range(8):box(wood,.978*side,(i-3.5)*.111,.694,.056,.043,.53,.004)
    box(walnut,.978*side,0,.937,.064,.983,.064,.006)
    box(oak,0,-.464,.576,1.934,.063,.087)
for i in range(10):box(wood,0,(i-4.5)*.092,.418,1.98,.09,.043)
cloth(linen,0,0,.462,1.89,.939,.115,8,.014)
cloth(ivory,-.659,-.016,.585,.454,.641,.147,5,.027)
for k in range(2):cloth(blue,.56,-.064,.59+k*.119,.591,.707,.146,5+k,.015)
for side in [-1,1]:
    t=.738*side
    for k in range(5):
        x=t+.019*k;z=.471+.027*sin(k*2)
        box(ivory,x,z,1.078,.043,.049,1.372,.017,(0,(k-2)*.046,0),s=.92+.061*cos(k),seg=3)
    box(blue,t+.037,.477,1.047,.167,.107,.048,.009)
finish()
begin('case20','阁楼 · 包角皮箱与搭扣')
for i in range(2):
    x=.028*i;z=-.024*i;y=.263*i
    box(gum if i==0 else walnut,x,z,y+.106,.831,.473,.209,.035,seg=4)
    box(gum,x,z,y+.224,.833,.478,.071,.024,seg=3)
    for side in [-1,1]:
        for t in [-1,1]:
            box(brass,x+side*.388,z+.215*t,y+.061,.059,.054,.096,.011,seg=2)
            box(brass,x+side*.388,z+.215*t,y+.213,.063,.053,.067,.009)
        box(oxide,x+side*.236,z,y+.131,.044,.485,.271,.009,seg=2)
        box(brass,x+side*.241,z+.251,y+.17,.057,.008,.069,.002)
    handle(x,z+.239,y+.116,.187)
finish()
begin('screen20','阁楼 · 素绢屏风')
for k in range(3):
    x=(k-1)*.566
    box(ivory if k==1 else celadon,x,0,.934,.521,.012,1.443)
    for s in [-1,1]:
        box(walnut,x+s*.259,0,.856,.049,.057,1.709,.005)
        box(oak,x,0,.945+s*.738,.531,.054,.086,.007)
        box(oak,x,.03,.939+s*.671,.469,.017,.018)
        box(oak,x+s*.224,.023,.933,.016,.018,1.346)
    for j in range(4):
        for s in [-1,1]:box(bark,x+(-1.5+j)*.11,.039,.93+s*.581,.013,.028,.198)
    if k<2:
        for yy in [.39,1.487]:cyl(brass,x+.281,.019,yy,.018,.083,9)
for s in [-1,1]:box(wood,.753*s,0,.041,.163,.389,.081,.009)
finish()
begin('crock20','阁楼 · 洗脸架')
for side in [-1,1]:
    for t in [-1,1]:box(wood,.316*side,.22*t,.421,.052,.048,.838,.003)
    box(walnut,.312*side,-.223,1.064,.047,.044,.815)
    box(wood,.314*side,0,.248,.042,.468,.052)
box(walnut,0,-.219,1.445,.684,.048,.055)
for k in range(7):box(wood,(k-3)*.092,0,.263,.087,.468,.038)
box(wood,0,0,.821,.699,.525,.051,.007)
spin(enamel,0,.041,.853,[(.136,0),(.177,.036),(.199,.142),(.22,.146),(.223,.158),(.19,.162),(.162,.053),(.147,.027)],34)
ring(indigo,0,.041,1.008,.212,.009,34)
cyl(jade,0,.041,.887,.142,.005,26)
for k in range(7):
    box(linen,-.183+k*.034,-.201+.024*sin(k*1.649),1.243,.039,.053,.465+.041*sin(k*2),.013,(0,0,.021*k),seg=2)
cup(.162,-.041,.284)
finish()
begin('wicker20','店前 · 挑筐')
for s in [-1,1]:
    x=.282*s
    spin(bark,x,0,0,[(.209,0),(.259,.342),(.253,.359),(.248,.346),(.185,.016)],24)
    for k in range(14):
        y=.017+.0247*k
        ring(bamboo,x,0,y,.216+.044*(y/.348),.007,26,5)
    for j in range(12):
        a=j*pi/6
        rod(bark,(x+.213*cos(a),.213*sin(a),.018),(x+.264*cos(a),.264*sin(a),.361),.01,6)
    for q in [-1,1]:
        tube(cord,[(x+.095*cos(k*pi/10),q*.236,.354+.136*sin(k*pi/10)) for k in range(11)],.008,6)
finish()
begin('books20','阁楼 · 账簿与文书匣')
rack(1.293,.349,4,1.749,False)
for j in range(4):
    y=.176+j*.392
    x=-.525
    while x<.501:
        width=rng.uniform(.033,.105)
        h=rng.uniform(.152,.303)
        z=rng.uniform(-.022,.021)
        col=rng.choice([blue,celadon,green,walnut,burgundy,oak,bark])
        box(col,x,z,y+h*.5,width,.272,h,.003)
        box(paper,x,z+.139,y+h*.67,width*.72,.006,h*.297,.001)
        for t in [.196,.913]:box(brass,x,z+.139,y+h*t,width*.921,.007,.008,.001)
        x+=width+.027
finish()
begin('writing20','阁楼 · 笔洗书桌')
desk_base(1.43,.714,.804,True)
pile(-.33,.064,.806,.117)
for j in range(9):box(ink,.1+.013*j,.086,.81,.006,.179,.003,.001)
spin(jade,.498,-.147,.807,[(.069,0),(.074,.027),(.069,.172),(.082,.189),(.081,.203),(.055,.202),(.051,.044)],21)
for j in range(7):
    a=j*1.877
    rod(bamboo,(.498,-.147,.894),(.498+.123*cos(a),-.147+.096*sin(a),1.221+sin(a)*.068),.007)
cup(-.54,-.21,.803,.935)
box(coal,.343,.143,.834,.171,.105,.041,.011,seg=3)
pile(-.084,-.128,.813,.06)
finish()
begin('pail20','油坊 · 桐油木桶')
for k in [-1,1]:
    x=.235*k
    spin(oak,x,0,0,[(.149,0),(.189,.439),(.171,.443),(.13,.056)],20)
    for y in [.061,.363,.408]:ring(oxide,x,0,y,.158+.041*y/.442,.01,20,6)
    tube(iron,[(x+.183*cos(i*pi/18),0,.393+.214*sin(i*pi/18)) for i in range(19)],.007)
    cyl(ft,x,0,.332,.16,.014,20)
finish()
publish()
