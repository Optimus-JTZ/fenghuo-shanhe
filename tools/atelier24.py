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
cabinet=bpy.data.collections.new("烽火山河 · 东西两院")
scene.collection.children.link(cabinet)
catalog={}
rng=random.Random(194201)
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
    obj.location=((len(manifest)%4-2)*6.7,12*(len(manifest)//4),0)
    if key=='transport24':obj.location=(0,-26,2)
    if key=='rotor24':obj.location=(-3.31,-20,2.15)
    if key=='awning24':obj.location=(0,31,0)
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
    with open(out/'assets/fieldwork24.mesh','wb') as f:
        f.write(struct.pack('<I',len(doc)));f.write(doc)
        for chunk in chunks:f.write(chunk)
    path=out/'烽火山河·衡阳的信物与支援-v0.24.blend'
    bpy.context.preferences.filepaths.save_version=0
    scene['mesh_24_export']='assets/fieldwork24.mesh'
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


# Freestanding objects. Use the same export path as the furnished buildings.
oiled=mat("油布",0x605247,.782,0,2)
scarlet=mat("油纸灯红",0xbb4d39,.74)
leaf=mat("线装书皮蓝",0x354757,.67,0,2)
cork=mat("软木",0xb6814d,.96,0,1)
umber=mat("榉木烟色",0x55301e,.72,0,1)
canvas=mat("洗旧的帆布",0xb19d7d,.874,0,2)
iv=mat("生宣",0xe1d4ad,.93)
ferrule=mat("旧铁亮边",0x95846b,.483,.77)
def strapped_box(x,z,y,w,d,h,m=oak,closed=True):
    for j in range(5):
        box(m,x+(j-2)*w/5,z,y+.029,w/5-.002,d,.042,.003,s=.844+.032*j)
        if closed:box(m,x+(j-2)*w/5,z,y+h-.025,w/5-.002,d,.035,.002,s=.887+.022*j)
    for s in [-1,1]:
        for j in range(3):
            box(m,x+s*(w/2-.022),z,y+(j+.5)*h/3,.039,d-.055,h/3-.002,.002,s=.956+.024*j)
            box(m,x,z+s*(d/2-.021),y+(j+.5)*h/3,w,.035,h/3-.003,.003,s=.963-.026*j)
        for u in [-1,1]:
            box(iron,x+s*w*.366,z+u*(d/2+.002),y+h*.503,.046,.007,h,.001)
            box(steel,x+s*(w/2+.002),z+u*d*.33,y+h*.502,.009,.047,h,.001)
            for v in [.08,.897]:
                cyl(ferrule,x+s*w*.366,z+u*(d/2+.011),y+h*v,.007,.009,10,(H,0,0))
        box(iron,x+s*w*.366,z,y+h+.001,.046,d,.008,.001)
        box(iron,x+s*w*.366,z,y+.008,.046,d,.009,.001)
        tube(iron,[(x+s*w*.494,z-.097,y+h*.62),(x+s*(w*.5+.026),z-.091,y+h*.5),(x+s*(w*.5+.026),z+.09,y+h*.5),(x+s*w*.494,z+.094,y+h*.62)],.009,9)
def paperbook(x,z,y,rot=0,color=blue):
    for j in range(11):
        box(iv,x,z,y+.002+j*.0017,.236,.169,.00172,.00022,(0,0,rot+rng.uniform(-.04,.04)),s=rng.uniform(.74,1.06))
    box(color,x,z,y+.021,.243,.174,.007,.0005,(0,0,rot))
    box(paper,x+.072,z+.021,y+.025,.034,.108,.001,.0003,(0,0,rot))
    for k in range(5):
        box(ink,x+.071,z+.055-.018*k,y+.0257,.011,.009,.001,.0003)
        tube(iv,[(x-.095,z+.06-.03*k,y+.026),(x-.128,z+.06-.03*k,y+.025),(x-.128,z+.06-.03*k,y+.003),(x-.087,z+.06-.03*k,y+.002)],.00132)
def brass_bell(x,z,y,S=1):
    bronze=mat('铃身 · 黄铜',0xc79544,.35,.78)
    spin(bronze,x,z,y,[(.091*S,0),(.098*S,.004*S),(.098*S,.012*S),(.091*S,.017*S),(.088*S,.019*S),(.077*S,.031*S),(.063*S,.064*S),(.054*S,.109*S),(.05*S,.119*S),(.04*S,.131*S),(.026*S,.14*S),(.009*S,.143*S)],56)
    for h,R in [(.009,.098),(.025,.083),(.106,.055),(.114,.052),(.127,.044)]:
        ring(brass,x,z,y+h*S,R*S,.0023*S,42,8)
    spin(walnut,x,z,y+.143*S,[(r*S,H*S) for r,H in [(.019,0),(.022,.007),(.016,.023),(.013,.067),(.018,.105),(.022,.111),(.021,.115),(.012,.119)]],24)
    ring(brass,x,z,y+.266*S,.014*S,.0024*S,22,6,(H,0,0))
    for a in range(12):
        t=tau*a/12
        ellipse(brass,x+.068*cos(t)*S,z+.068*sin(t)*S,y+.053*S,.0043*S,.0043*S,.006*S,n=10,steps=6)


airgreen=mat("机身 · 橄榄灰",0x61644e,.62,.45)
airtrim=mat("下表面 · 暗铝",0x838783,.641,.57)
al=mat("硬铝色",0xb5b1a2,.312,.84)
pane=mat("驾驶窗",0x2f414b,.16,.29)
dark=mat("发动机 · 开口",0x161c21,.72,.37)
tyre=mat("橡胶",0x222120,.94)
sandcloth=mat("旧帆布",0xa68c63,.92,0,2)
grey=mat("风化被面",0x7b8277,.92,0,2)
faded=mat("土黄色薄布",0xb09263,.9,0,2)

# X lateral, Z longitudinal, Y up in the runtime asset.
def shell(m,stations,N=48):
    v=[];f=[]
    for i,(z,x,y,w,h) in enumerate(stations):
        for j in range(N):
            a=tau*j/N
            v.append((x+w*cos(a),z,y+h*sin(a)))
            if i:
                u=(i-1)*N+j;q=(i-1)*N+(j+1)%N
                f.append((u,u+N,q+N,q))
    mesh(v,f,m,(0,0,0),None,1.,True)
def wing(parts,side,fin=False):
    v=[];f=[]
    N=34
    for i,(wide,start,stop,height,lift) in enumerate(parts):
        for j in range(N):
            a=j*tau/N
            b=(1.-cos(a))*.5
            value=height*sin(a)*(1.37-.834*b)
            v.append((value if fin else wide*side,start+(stop-start)*b,wide+lift if fin else lift+value))
            if i:
                u=(i-1)*N+j;q=(i-1)*N+(j+1)%N
                f.append((u,u+N,q+N,q) if side>0 else (u,q,q+N,u+N))
    mesh(v,f,airgreen,(0,0,0),None,1.,True)
    for a,b in zip(parts[:-1],parts[1:]):
        if fin:continue
        rod(oxide,(side*a[0],a[2],a[4]),(side*b[0],b[2],b[4]),.018,7)
        if a[0]<6.5:continue
        rod(iron,(side*a[0],a[1]*.214+a[2]*.786,a[4]-a[3]*.58),
            (side*b[0],b[1]*.214+b[2]*.786,b[4]-b[3]*.58),.023,8)
begin('transport24','接济场 · 双发运输机')
shell(airgreen,[(z,0,y,w,h) for z,y,w,h in [
    (-9.89,-.28,.01,.01),(-9.79,-.29,.31,.33),(-9.567,-.26,.602,.52),(-9.18,-.19,.82,.714),
    (-8.77,-.157,.908,.82),(-8.248,.012,1.151,1.112),(-7.954,.046,1.211,1.25),
    (-7.212,.078,1.266,1.367),(-5.28,.067,1.309,1.423),(-2.817,.067,1.322,1.444),
    (2.928,.091,1.287,1.386),(4.41,.201,1.186,1.271),(5.994,.421,.903,1.008),
    (7.53,.664,.638,.717),(9.412,.87,.364,.481),(10.17,.912,.223,.282),(10.842,.904,.03,.03)]])
wing([(.432,4.05,10.31,.068,.601),(1.312,6.325,10.719,.267,.582),
      (2.784,7.116,10.552,.213,.489),(3.945,7.861,10.276,.116,.411),
      (4.243,8.178,10.123,.067,.413),(4.312,8.787,9.652,.01,.41)],-1,True)
for side in [-1,1]:
    wing([(.024,-3.153,2.195,.451,-.677),(2.864,-3.386,2.099,.514,-.709),
          (4.731,-3.162,1.988,.472,-.573),(6.938,-2.691,1.925,.361,-.365),
          (9.971,-1.834,1.801,.282,-.091),(13.353,-.679,1.49,.146,.262),
          (14.072,-.223,1.344,.116,.363),(14.314,.206,1.145,.041,.416),(14.373,.541,.87,.016,.436)],side)
    wing([(.143,6.556,10.053,.191,.741),(2.221,7.032,9.719,.17,.819),
          (4.824,7.856,9.427,.118,.936),(5.492,8.422,9.093,.058,.998),(5.514,8.686,8.769,.029,.996)],side)
    for j in range(7):
        z=-5.522+j*1.381;x=(1.314-max(0,z-1.81)*.018)*side
        box(al,x,z,.219,.101,.651,.683,.051,seg=3)
        box(pane,x+.063*side,z,.229,.044,.562,.598,.022,seg=3)
    box(al,1.142*side,-7.818,.563,.172,.882,.65,.072,(.019,.29*side,.095*side),seg=3)
    box(pane,1.205*side,-7.822,.574,.092,.746,.574,.037,(.019,.29*side,.095*side),seg=3)
    box(al,.548*side,-8.471,.71,1.04,.143,.677,.068,(-.655,.03,.254*side),seg=3)
    box(pane,.548*side,-8.504,.752,.981,.117,.607,.047,(-.655,.03,.254*side),seg=3)
    x=3.31*side;h=.15
    shell(airgreen,[(z,x,h+y,w,w) for z,w,y in [(-5.269,.634,0),(-5.21,.824,0),
      (-5.116,.902,0),(-4.867,.935,0),(-4.106,.918,0),(-3.673,.868,-.084),
      (-2.232,.832,-.247),(-.931,.767,-.568),(.614,.568,-.636),(1.581,.114,-.696)]],40)
    cyl(dark,x,-5.271,h,.684,.044,36,(H,0,0))
    for k in range(14):
        a=k*tau/14
        rod(steel,(x,-5.332,h),(x+.615*cos(a),-5.332,h+.615*sin(a)),.079)
    for z,r in [(-5.221,.781),(-4.29,.931),(-3.89,.901)]:ring(airtrim,x,z,h,r,.052,40,8,(H,0,0))
    rod(steel,(x,-5.197,h),(x,-5.661,h),.201,20)
    cyl(tyre,x,-2.12,-.948,.582,.392,30,(0,H,0))
    cyl(steel,x,-2.12,-.948,.309,.404,24,(0,H,0))
    for u in [-1,1]:rod(oxide,(x+u*.24,-2.12,-.942),(x+u*.22,-3.34,-.341),.084)
rod(steel,(0,-6.12,1.33),(0,-6.421,2.003),.043,8)
rod(wire,(0,-6.421,2.003),(0,8.866,4.618),.012,6)
rod(oxide,(0,7.23,.097),(0,7.96,-.387),.069)
cyl(tyre,0,7.972,-.332,.279,.204,16,(0,H,0))
finish(18)
begin('rotor24','接济场 · 三叶螺旋桨')
spin(al,0,0,0,[(.233,-.07),(.214,.163),(.089,.27),(.018,.327)],24,(H,0,0))
for j in range(3):
    a=j*tau/3
    ellipse(iron,.983*cos(a),0,.983*sin(a),.983,.069,.132,(0,-a,0),20,12)
    ellipse(brass,1.881*cos(a),0,1.881*sin(a),.121,.037,.061,(0,-a,0),14,6)
finish(14)

begin('awning24','内院 · 帐顶与晾布')
# The four uprights already exist in the district. A hanging ridge,
# diagonal guys, seamed cloth edges and vent slits tie their tops together.
X=5.353;Z=5.864
def tentpoint(a,b,i):
    t=abs(a)
    lip=.031*sin(37*a+1.1*b)+.021*cos(b*31+a*36)+.041*sin(14*b+2*a)
    return ((X+.316)*a,(Z+.207)*b,4.14-.952*t-.172*(1-b*b)-.27*(sin(t*pi)**2)+lip-(.044 if i else 0))
v=[];f=[];U=90;W=72
for i in range(2):
    for a in range(U+1):
        for b in range(W+1):
            u=a/U*2-1;t=b/W*2-1
            v.append(tentpoint(u,t,i))
            if a<U and b<W:
                k=i*(U+1)*(W+1)+a*(W+1)+b
                face=(k,k+W+1,k+W+2,k+1)
                f.append(face[::-1] if i else face)
mesh(v,f,sandcloth,(0,0,0),None,1.,True)
for j in range(-5,6):
    y=j/5
    tube(wood if abs(j)==5 else cord,[tentpoint(i/37,y,1) for i in range(-37,38)],.031 if abs(j)==5 else .018,7)
for s in [-1,1]:
    for z in [-Z,Z]:
        rod(bark,(X*s,z,2.826),(0,z,4.083),.104,11)
        rod(wood,(X*s,z,2.72),(0,z,2.72),.077)
        rod(wood,(X*s,z,2.22),(s*4.46,z,2.749),.065)
        rod(wood,(s*1.41,z,2.719),(s*2.542,z,3.407),.071)
        for u in range(4):
            ring(cord,X*s,z,2.649+u*.056,.147,.027,18)
    for dx in [0,.96]:
        tube(bamboo if dx==0 else bark,[tuple(t-.124 if j==2 else t for j,t in enumerate(tentpoint(dx*s,i/19,1))) for i in range(-19,20)],.077,10)
    for y in range(-5,6):
        X1=s*(X+.233)
        h=2.894+.089*cos(y*7.3)
        box(sandcloth,X1,y,2.849,.041,1.017,.46,.011,(.01*sin(y),.07*s,.005))
        box(wood,X1+s*.026,y,2.652,.047,1.03,.036,.006)
    for i in range(5):
        x=s*(2.451+.542*i)
        drop=.69+.26*sin(i*1.212+s)
        cloth(grey if i%3 else faded,x,-Z+.06,2.67,.432,.137,.098,i)
        for j in range(10):
           u=j*.042-.193
           box(grey if i%3 else faded,x+u,-Z+.025*sin(j*1.286),2.67-drop*.5,.051,.025,drop+.029*sin(j*3.56),.003,(-.083,.01,.094*cos(j)))
    tube(cord,[(s*X+.028*sin(i*.217),i*Z/12,2.41-.327*(1-(i/12)**2)) for i in range(-12,13)],.014)
    for j in range(7):
        x=s*X;z=(j-3)*.94
        for i in range(14):
           h=1.052+.049*cos(i*1.91+j)+.113*sin(j*1.286)
           top=2.41-.327*(1-(z/Z)**2)
           box(ivory if j%2 else grey,x+.031*sin(i*1.433+j),z+(i-7)*.041,top-.5*h,.027,.047,h,.003,(.031*sin(j),.062,.309*cos(i*1.43)))
        for u in [-1,1]:box(bamboo,x,z+.152*u,top,.046,.028,.14)
for z in [-Z,Z]:
    rod(wood,(0,z,2.731),(0,z,4.098),.093)
finish(13)
begin('wardkit24','接诊 · 敷料台与针线篓')
desk_base(1.416,.725,.831,True)
for j in range(4):bottle(-.499+j*.123,-.211,.831,.049,.187+.039*(j%2),amber if j%2 else glass)
cup(.56,.183,.83,1.26)
paperbook(.044,.21,.834,.138,indigo)
for j in range(3):
    x=-.554+j*.137
    cyl(ivory,x,.161,.898,.061,.129,22)
    cyl(coal,x,.161,.963,.018,.004,13)
    for k in range(2):ring(faded,x,.161,.852+.079*k,.061,.004,18)
for j in range(4):cloth(ivory if j%2 else grey,.35,-.103,.867+.051*j,.493,.323,.062,j)
for j in [-1,1]:
    stick=.041*j
    rod(steel,(-.14,.277+stick,.851),(-.373,.259-stick,.852),.0056)
    ring(steel,-.369,.259-stick,.854,.031,.0052)
box(wood,-.413,-.087,.29,.376,.457,.066)
for j in range(3):
    box(blue if j==0 else umber,-.413,-.03,.324+.047*j,.286,.294,.043)
finish(19)
begin('fieldbed24','后廊 · 凳子并成的临时铺位')
for d in [-1,1]:
    z=.663*d
    for a in [-1,1]:
        x=.246*a
        box(oak,x,z,.238,.072,.099,.49,.007,(.057*d,.126*a,0))
        box(wood,x,z,.04,.096,.117,.074)
    box(wood,0,z,.451,.769,.318,.091,.009,seg=2)
    box(oak,0,z,.178,.492,.061,.054)
for j in range(4):
    x=(j-1.5)*.179
    box(wood if j<2 else oak,x,0,.521,.173,1.976,.055,.006)
for side in [-1,1]:
    rod(bamboo,(side*.378,-1.118,.55),(side*.378,1.118,.55),.037,16)
    for a in [-1,1]:
        for j in range(4):ring(cord,side*.378,(.817+j*.014)*a,.551,.041,.007,13,6,(H,0,0))
cloth(ivory,0,0,.572,.797,1.915,.085)
cloth(grey,0,-.715,.666,.667,.377,.138,1)
for i in range(3):cloth(blue if i==1 else faded,-.022,.676,.648+i*.064,.635,.433,.107,i)
cup(.526,.523,0)
finish(18)
begin('aidpile24','接济场 · 归拢的降落伞')
for j in range(4):
    cloth(ivory,.03*sin(j*8),0,.049+.086*j,1.375-.12*j,1.052-.081*j,.188,j,.026)
for a in range(16):
    tube(cord,[(.466*sin(tau*j/24)+.04*cos(a*3.12)+.111,.36*cos(tau*j/24)+.113*sin(a),.41+.011*a+.038*sin(j*tau/24*4+a*.18)) for j in range(26)],.009,6)
for i in [-1,1]:
    rod(bamboo,(i*.221,.363,.424),(i*.138,-.393,.521),.034)
finish(18)
begin('net24','渡口 · 修了一半的渔网')
for i in range(8):cyl(oak,-.69+.196*i,0,.072,.092,1.77,10,(H,0,0))
for j in range(14):
    tube(cord,[(.601*cos(tau*i/27+j*.147)-.041,.58*sin(tau*i/27)+.058,.218+j*.019+.097*sin(j*.258+i*.441)) for i in range(29)],.022,7)
for i in range(-8,9):
    y=.45+.023*sin(i*.512)
    tube(bark,[(i*.074,.11+j*.068,y+.032*cos((i+j)*.871)-.23*abs(j/9)**6) for j in range(-9,10)],.0068)
    tube(bark,[(j*.068,.11+i*.074,y+.037*sin((i+j)*.871)-.24*abs(j/9)**6) for j in range(-9,10)],.0068)
for i in range(8):
    a=i*tau/8;ellipse(edge,.621*sin(a),.46*cos(a),.426,.057,.073,.052,None,12,7)
finish(13)
publish()
