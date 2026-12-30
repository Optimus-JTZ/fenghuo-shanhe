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
cabinet=bpy.data.collections.new("烽火山河 · 传递与归还")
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
    with open(out/'assets/keeps22.mesh','wb') as f:
        f.write(struct.pack('<I',len(doc)));f.write(doc)
        for chunk in chunks:f.write(chunk)
    path=out/'烽火山河·街巷与信物-v0.22.blend'
    bpy.context.preferences.filepaths.save_version=0
    scene['mesh_22_export']='assets/keeps22.mesh'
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
begin('bell22','善后 · 铜铃与急救包')
box(wood,0,0,.037,.531,.336,.067,.011,seg=3)
box(oak,0,0,.018,.562,.36,.032,.004)
for j in [-1,1]:
    box(wood,0,j*.157,.105,.533,.02,.087,.004)
    box(edge,j*.258,0,.097,.019,.317,.062,.003)
cloth(ivory,-.082,-.003,.089,.301,.262,.099,2,.003)
for z in [-.092,-.046,.011,.077]:
    cyl(ivory,-.081,z,.201,.028,.152,32,(0,H,0))
    for s in [-1,1]:
        ring(canvas,-.081+s*.077,z,.201,.019,.003,20,5,(0,H,0))
box(burgundy,-.104,.017,.228,.021,.237,.008,.002)
brass_bell(.15,0,.074,.94)
finish(24)
begin('file22','存根 · 账簿、信封与印泥')
box(walnut,0,0,.071,.558,.432,.14,.009,seg=2)
box(wood,0,0,.143,.564,.436,.026,.004)
for s in [-1,1]:
    box(brass,s*.238,-.003,.154,.029,.433,.006,.001)
    box(oxide,s*.238,.221,.082,.029,.01,.14,.001)
    box(brass,s*.173,.224,.117,.033,.012,.064,.002)
    cyl(steel,s*.173,.231,.105,.006,.008,14,(H,0,0))
paperbook(-.09,-.07,.156,0,leaf)
paperbook(-.083,-.069,.181,.047,leaf)
pile(-.062,.088,.158,-.077)
box(red,-.013,.112,.211,.036,.037,.001,.00023)
for j in range(3):box(paper,-.022+.008*j,.112,.212,.003,.024,.001,.0002)
spin(iron,.157,.088,.158,[(.057,0),(.059,.027),(.055,.031),(.051,.031),(.053,.013)],36)
cyl(red,.157,.088,.184,.052,.009,36)
box(walnut,.117,-.071,.18,.051,.054,.044,.003)
spin(brass,.117,-.071,.201,[(.021,0),(.019,.009),(.012,.033),(.023,.063),(.027,.074),(.02,.078)],27)
rod(wood,(.208,-.126,.164),(.194,.053,.164),.006,6)
rod(ink,(.194,.053,.164),(.193,.069,.164),.002,7)
finish(26)
def field_set(x,z,y):
    box(gum,x,z,y+.109,.347,.214,.212,.018,seg=2)
    box(green,x,z,y+.214,.332,.207,.017,.006)
    for s in [-1,1]:
        box(iron,x+.147*s,z,y+.108,.023,.224,.229,.002)
        for a in [-1,1]:cyl(brass,x+.147*s,z+.116*a,y+.184,.009,.011,10,(H,0,0))
        cyl(brass,x+.117*s,z-.064,y+.258,.011,.069,13)
        cyl(black,x+.117*s,z-.064,y+.275,.017,.018,15)
        cyl(ink,x+.112*s,z+.039,y+.249,.032,.046,18)
        cyl(black,x+.112*s,z+.039,y+.296,.057,.054,27)
        cyl(iron,x+.112*s,z+.039,y+.32,.049,.014,27)
        for n in range(2):
            box(ferrule,x+.108*s,z+.043+n*.026,y+.243,.026,.011,.057,.002)
    rod(black,(x-.117,z+.04,y+.302),(x+.117,z+.04,y+.302),.018,20)
    for j in range(14):cyl(black,x-.078+.012*j,z+.04,y+.302,.019,.006,16,(0,H,0))
    ring(brass,x+.176,z+.008,y+.118,.039,.006,28,8,(0,H,0))
    rod(steel,(x+.174,z+.008,y+.118),(x+.214,z+.008,y+.118),.009)
    rod(steel,(x+.214,z+.008,y+.118),(x+.214,z+.065,y+.119),.009)
    rod(black,(x+.212,z+.065,y+.119),(x+.254,z+.065,y+.119),.013)
    tube(wire,[(x+.12,z+.074,y+.286),(x+.153,z+.114,y+.259),(x+.157,z+.154,y+.145),(x+.079,z+.156,y+.071),(x-.057,z+.149,y+.089),(x-.12,z+.138,y+.14),(x-.147,z+.1,y+.191)],.006,9)
begin('teleset22','塔山 · 背带电话机与接线端子')
strapped_box(0,0,0,.581,.405,.134)
field_set(-.037,-.011,.137)
for s in [-1,1]:
    tube(wire,[(-.037+.117*s,-.075,.411),(-.038+.166*s,-.091,.483),(-.039+.232*s,-.097,.303),(-.04+.258*s,-.188,.175),(-.01+.297*s,-.192,.077),(.004+.323*s,-.109,.009)],.0048)
finish(24)

def wheel22(x,z,y,R,N=22,thin=False):
    w=.028 if thin else .043
    ring(black if thin else iron,x,z,y,R,w,64,9,(0,H,0))
    ring(steel if thin else oak,x,z,y,R-w*.91,w*.77,56,9,(0,H,0))
    for ss in [-1,1]:
        ring(ferrule,x+ss*w*.39,z,y,R-w*1.14,.006,43,6,(0,H,0))
    cyl(iron,x,z,y,.077,.207,24,(0,H,0))
    cyl(steel,x,z,y,.045,.238,22,(0,H,0))
    for i in range(N):
        a=tau*i/N
        t=a+(.16 if i%2 else -.16)
        rod(iron if thin else wood,(x+(.035 if i%2 else -.035),z+.059*sin(t),y+.059*cos(t)),(x,z+(R-.028)*sin(a),y+(R-.028)*cos(a)),.005 if thin else .017,7)
        cyl(brass if thin else iron,x+.061*(1 if x>0 else -1),z+.064*sin(a),y+.064*cos(a),.005,.019,7,(0,H,0))
def platform(length=1.6,width=.938,h=.724):
    R=h-.176
    rod(iron,(-width*.5-.24,0,R),(width*.5+.24,0,R),.042,16)
    for s in [-1,1]:
        wheel22((width*.5+.135)*s,0,R,R-.031,18)
        box(oak,(width*.5-.091)*s,0,h-.129,.105,length+.15,.156,.009)
        for j in [-1,1]:
            box(steel,s*.234,j*.18,h-.11,.035,.029,.204,.003)
        cyl(iron,s*.267,0,h-.145,.088,.15,20,(0,H,0))
        for j in range(4):
            span=.597-.067*j
            tube(iron,[(s*.353,(i/6-1)*span,h-.194+.072*((i/6-1)**2)+j*.014) for i in range(13)],.014,7)
        rod(oak,(s*.31,-length*.5+.073,h-.13),(s*.356,-length*.5+.123,.038),.049)
        cyl(iron,s*.356,-length*.5+.123,.051,.061,.091,13)
    for i in range(7):
        box(wood if i%2 else oak,(i-3)*width/7,0,h-.033,width/7-.003,length,.063,.006,s=rng.uniform(.81,1.))
    for j in [-1,1]:box(umber,0,length*.5*j,h-.038,width+.057,.047,.083,.004)
def shafts(span=1.884):
    for s in [-1,1]:
        tube(oak,[(s*.379,-.417,.639),(s*.426,.39,.579),(s*.458,1.32,.703),(s*.349,span-.26,.799),(s*.335,span,.83)],.037,12)
        rod(gum,(s*.348,span-.218,.803),(s*.335,span,.83),.043,13)
        for a in [.02,.19,.226]:ring(iron,s*.341,span-a,.83-a*.115,.044,.007,21,7,(H+.107,0,0))
begin('haul22','木轮大车 · 行李与铺盖')
platform()
shafts(2.123)
for s in [-1,1]:
    for i in range(5):
        z=-.718+i*.356
        box(wood,s*.445,z,.879,.048,.063,.432,.005)
        box(iron,s*.445,z,.738,.052,.071,.081,.003)
    for j in range(3):box(oak,s*.421,0,.766+.122*j,.031,1.477,.111,.004)
strapped_box(-.128,-.419,.727,.491,.637,.337)
cloth(linen,.207,-.386,.762,.327,.577,.311,3)
cloth(blue,-.047,-.388,1.074,.681,.571,.149,1)
cloth(ivory,-.031,-.394,1.183,.631,.493,.127,2)
for j in range(2):ricebag(0,.298,.753+.198*j,j*.144,canvas if j else linen)
for k in range(2):
    z=-.511+k*.246
    tube(cord,[(-.481,z,.701),(-.484,z,1.135),(-.342,z,1.201),(-.211,z,1.283),(.02,z,1.297),(.238,z,1.26),(.411,z,1.123),(.476,z,.936),(.485,z,.72)],.0128,9)
finish(18)
begin('rescue22','担架车 · 粗帆布与防雨篷')
platform(2.144,.947,.758)
shafts(2.17)
for s in [-1,1]:
    rod(wood,(s*.404,-1.123,.858),(s*.404,1.23,.857),.037,14)
    for z in [-.728,.76]:
        rod(steel,(s*.418,z,.701),(s*.418,z,1.775),.021)
        cyl(iron,s*.418,z,1.705,.027,.118,10)
    for j in range(2):
        rod(gum,(s*.402,-1.119+j*2.113,.862),(s*.402,-.97+j*2.183,.858),.041)
for j in range(3):cloth(ivory if j else canvas,0,0,.857+j*.052,.804,1.85,.109,j,.026)
cloth(linen,.049,-.658,1.037,.642,.407,.123,4)
for i in range(4):
    z=i*.561-.873
    tube(steel,[(-.516*cos(j*pi/14),z,1.613+.317*sin(j*pi/14)) for j in range(15)],.017)
verts=[];polys=[]
for i in range(32):
    for j in range(33):
        z=i/31*1.833-.947
        a=j*pi/32
        verts.append((-.53*cos(a),z,1.603+.371*sin(a)+.023*cos((z+.873)*tau/.561)+.004*sin(a*77+z*.913)))
        k=i*33+j
        if i>0 and j>0:polys.append((k-34,k-33,k,k-1))
mesh(verts,polys,canvas,(0,0,0),None,1,True)
mesh(verts,[tuple(reversed(f)) for f in polys],oiled,(0,0,-.008),None,1,True)
for s in [-1,1]:
    tube(oiled,[(.521*s,i/31*1.833-.947,1.592+.023*cos((i/31*1.833-.074)*tau/.561)) for i in range(32)],.011)
    box(ivory,.491*s,-.189,1.378,.024,.704,.426,.012)
    box(burgundy,.509*s,-.189,1.378,.009,.298,.103,.002)
    box(burgundy,.51*s,-.189,1.378,.011,.108,.296,.002)
finish(21)
begin('market22','街坊 · 早点摊与蒸笼')
platform(1.586,.92,.856)
for s in [-1,1]:
    for t in [-1,1]:
        rod(oak,(s*.415,t*.723,.802),(s*.441,t*.746,2.228),.037,12)
        for y in [.977,1.116,2.037,2.197]:ring(cord,s*(.415+.024*(y-.8)/1.423),t*(.723+.024*(y-.8)/1.423),y,.041,.008,15)
    box(walnut,.474*s,0,1.951,.081,1.741,.093,.004)
    box(walnut,0,s*.722,2.169,1.263,.051,.086)
    rod(wood,(s*.423,-.65,1.663),(s*.427,-.342,1.993),.023,8)
for j in range(5):
    z=-.941+j*.471
    tube(bamboo,[(-.801+1.602*i/20,z,2.252-.136*(i*.1-1)**2) for i in range(21)],.022)
vertices=[];polys=[]
for j in range(45):
    for i in range(37):
        z=j/44*2.079-1.04
        vertices.append(((i/18-1)*.809,z,2.282-.133*(i/18-1)**2+.016*cos(z*tau/.471)+.006*sin(z*46+i*.251)))
        k=j*37+i
        if i*j:polys.append((k-38,k-37,k,k-1))
mesh(vertices,polys,leaf,(0,0,0),None,1,True)
mesh(vertices,[tuple(reversed(f)) for f in polys],linen,(0,0,-.009),None,.83,True)
for i in range(12):
    for s in [-1,1]:
        z=-.96+.174*i
        box(leaf if i%3 else canvas,s*.806,z,2.087,.018,.171,.146,.007,s=.788+.14*sin(i))
for n in range(3):
    z=-.492+.467*n
    N=5 if n==0 else 2 if n==1 else 3
    for j in range(N):
        cyl(bamboo,-.13,z,.911+j*.108,.212,.106,36)
        for k in [-1,1]:ring(bark,-.13,z,.911+j*.108+k*.04,.213,.009,31,6)
    for j in range(13):
        X=(j-6)*.029
        box(bamboo,-.13+X,z,.871+N*.108,.027,2*sqrt(.211**2-X*X),.019,.003,s=rng.uniform(.74,1))
cup(.287,.161,.86);cup(.274,.347,.86);bottle(.269,-.035,.862,.061,.228,amber)
finish(22)
begin('counter22','接收点 · 值班台与火盆')
desk_base(1.433,.772,.847,True)
for j in range(4):paperbook(-.43,-.168,.852+.029*j,.02*j,leaf if j%2 else burgundy)
pile(.153,-.07,.851,.076)
pile(.033,.208,.852,-.031)
cup(.514,.16,.851)
for i in range(4):rod(cork,(-.321+.024*i,.093,.862),(-.341+.028*i,.274,.862),.0048,8)
field_set(.411,-.216,.859)
finish(18)
begin('postbox22','站前 · 四面通信柜')
strapped_box(0,0,.02,.736,.529,.979,green)
box(green,0,0,1.055,.828,.636,.124,.027,seg=3)
box(steel,0,.33,1.052,.471,.029,.062,.001)
box(black,0,.349,1.053,.392,.023,.032,.002)
box(wood,0,.302,1.105,.503,.142,.017,.002,(-.15,0,0))
for j in range(3):
    box(iron,0,.273,.239+j*.241,.413,.023,.217,.005)
    box(green,0,.291,.239+j*.241,.396,.013,.199,.005)
    box(paper,.01,.302,.247+j*.241,.194,.012,.076,.002)
    for i in range(3):box(ink,-.038+.046*i,.309,.247+j*.241,.027,.006,.039,.001)
    cyl(brass,.154,.316,.217+j*.241,.027,.044,18,(H,0,0))
finish(23)
begin('railcart22','养路 · 轨道平车与工具')
for s in [-1,1]:
    for j in [-1,1]:
        cyl(iron,s*.77,.724*j,.266,.244,.141,34,(0,H,0))
        cyl(ferrule,s*.73,.724*j,.266,.262,.024,39,(0,H,0))
        ring(steel,s*.846,j*.724,.266,.169,.016,26,6,(0,H,0))
    box(iron,s*.786,0,.396,.108,2.27,.118)
    rod(iron,(-.891,s*.724,.266),(.891,s*.724,.266),.041)
    box(iron,0,s*1.116,.461,1.869,.112,.115)
    box(wood,0,s*.932,.526,1.743,.136,.084)
for i in range(10):box(wood,(i-4.5)*.182,0,.543,.177,2.183,.092,.008,s=rng.uniform(.682,.974))
strapped_box(-.32,-.321,.598,.889,1.163,.463)
for d in [-1,1]:
    for i in range(2):
        z=.669+.231*i
        cyl(iron,.453*d,z,.654,.072,.722,17,(0,H,0))
        rod(wood,(d*.528,.242,.629),(d*.475,-.641,.628),.026,10)
        rod(iron,(d*.554,-.64,.703),(d*.312,-.64,.703),.047,10)
for i in range(3):ricebag(-.294,-.447,1.06+.208*i,i,linen if i%2 else blue)
finish(19)
begin('water22','避雨棚 · 水桶与壶')
for s in [-1,1]:
    x=s*.236
    spin(oak,x,.031,0,[(.177,0),(.21,.433),(.193,.433),(.161,.049)],29)
    for j in range(18):
        a=j*pi/9
        rod(umber,(x+.178*cos(a),.031+.178*sin(a),.018),(x+.211*cos(a),.031+.211*sin(a),.43),.004,6)
    for y in [.032,.316,.4]:ring(ferrule,x,.031,y,.181+y*.076,.011,30)
    tube(iron,[(x+.214*cos(j*pi/20),.031+.119*sin(j*pi/20),.409+.196*sin(j*pi/20)) for j in range(21)],.009,9)
    cyl(ft,x,.031,.307,.192,.011,25)
rod(bamboo,(-.362,-.251,.029),(.608,-.251,.027),.023)
cyl(iron,.472,.129,.073,.056,.153,16)
finish(18)
begin('slats22','窗前 · 芦席风障')
for i in range(107):
    x=(i-53)*.0192
    h=1.37+rng.uniform(-.053,.097)+.077*sin(i*.624)
    rod(bark if i%3 else bamboo,(x,-.011,.016),(x+.041*sin(i*.079),.02*sin(i*.412),h),.0112,6)
for s in [-1,1]:
    for i in range(6):
        y=.091+.226*i
        tube(cord,[((j-53)*.0192,s*.017+.014*sin(j*3.04),y+.008*sin(j*.241)) for j in range(107)],.0053,5)
    rod(oak,(.924*s,.039,0),(.951*s,-.029,1.666),.039)
    rod(wood,(.941*s,.02,1.131),(.824*s,-.396,.014),.031)
    box(oak,0,-.077,.763+s*.514,2.162,.076,.072)
finish(14)
publish()
