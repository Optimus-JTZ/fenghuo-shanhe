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
name=sys.argv[sys.argv.index('--')+1]
studio={"skiff":"江北民船","hold":"渡江木船","quay":"码头器具","net":"渔行与网场","porch":"沿江作坊","rafts":"渡筏和舟楫","shore":"圩镇物件","firebox":"窑场与轮窑","mortar":"运河砖石","trades":"药堂与手艺","hall":"会馆与临街院","gate":"北门与闸口","towpath":"船闸与纤道","wooden":"江南民生器物"}
label=studio[name]
cabinet=bpy.data.collections.new('烽火山河 · '+label)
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
    global pos,faces,materials,level,smooth,asset,key,groups,cards27
    cards27=[]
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
    obj.location=((len(manifest)%4-1.5)*6.8,8*(len(manifest)//4),0)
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
            v=g.vertices[n];q=v.normal if smooth[ix] and v.normal.length_squared>.997 else normal
            if q.length_squared<.995:q=Vector((0,0,1))
            keyv=(n,tuple(round(t,4) for t in q),idx[materials[ix]],shade)
            if keyv not in found:
                nv=len(vertices)//13;found[keyv]=nv
                x,z,y=v.co
                s,t=(x,y) if abs(q.y)>.64 else ((z,y) if abs(q.x)>.64 else (x,z))
                C=[a*shade*tint[n] for a in tone]
                vertices.extend([x,y,-z,q.x,q.z,-q.y,s,t,*C,rough,metal+tex*2])
            indices.append(found[keyv])
    # Signed metric position at 1/4096 m and two packed surface channels.
    # Each set stays in local space. No lossy model simplification or LOD.
    count=len(vertices)//13
    vmax=max(max(abs(c) for c in v) for v in pos)
    units=min(8192,int(32765/max(vmax,.02)))
    encode=struct.Struct('<hhhhhhBBBBBB')
    stream=bytearray(18*count)
    for i in range(count):
        x,y,z,nx,ny,nz,u,v,R,G,B,rough,finishval=vertices[i*13:i*13+13]
        encode.pack_into(stream,i*18,round(units*x),round(units*y),round(units*z),
          round(32767*nx),round(32767*ny),round(32767*nz),
          min(255,round(247*sqrt(R))),min(255,round(247*sqrt(G))),min(255,round(247*sqrt(B))),
          round(255*rough),round(48*finishval),0)
    if len(stream)%4:stream.extend([0,0])
    va=offset;chunks.append(stream);offset+=len(chunks[-1])
    narrow=count<=65535
    ib=array.array('H' if narrow else 'I',indices).tobytes()
    if len(ib)%4:ib+=bytes(2)
    ia=offset;chunks.append(ib);offset+=len(ib)
    bounds=[[round(min(p[k] for p in pos),5),round(max(p[k] for p in pos),5)] for k in range(3)]
    manifest[key]=[va,count,ia,len(indices),bounds,units,asset,cards27]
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
    with open(out/('assets/'+name+'30.mesh'),'wb') as f:
        f.write(struct.pack('<I',len(doc)));f.write(doc)
        for chunk in chunks:f.write(chunk)
    path=out/('烽火山河·'+label+'-v0.30.blend')
    bpy.context.preferences.filepaths.save_version=0
    scene['mesh_30_export']='assets/'+name+'30.mesh'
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

nut=mat('打蜡榆木',0x8b5830,.54,0,1)
moss=mat('军绿色旧漆',0x455044,.592,.17)
bent=mat('风化黄铜',0x946839,.49,.67)
bare=mat('镍镀层',0xc0b9aa,.323,.88)
peat=mat('烟炱漆',0x303031,.59,.4)
vellum=mat('包袱布',0xa3987f,.964,0,2)
leather=mat('桐油皮革',0x532d1e,.49)
wheat=mat('稻草',0xbc9646,.89)
russet=mat('红松',0x923e28,.78,0,1)
ash=mat('灰泥',0x797164,.94)
raw=mat('泥坯',0xa66945,.946)
rose=mat('烧砖',0x804335,.937)
flour=mat('白灰',0xc9b991,.9)
burnt=mat('烧焦的木头',0x322c27,.91,0,1)
spruce=mat('桐木',0xb6895d,.62,0,1)
cerulean=mat('粗蓝布',0x344b61,.976,0,2)
straw=mat('米黄苇席',0xb6975d,.96,0,2)
twist=mat('旧麻绳',0x8b6b46,.977,0,2)
bronzed=mat('氧化红漆',0x83281e,.62,.19)
redbrick=mat('红砖断口',0xad654a,.89)
def rope(a,b,depth=.12,sag=.02,thread=.012,ma=cord,n=16,seg=6):
    va=Vector(a);vb=Vector(b)
    tube(ma,[tuple(va.lerp(vb,j/n)+Vector((sag*sin(j*pi*2/n),0,-depth*sin(j*pi/n)))) for j in range(n+1)],thread,seg)
def batten(ma,a,b,w,d=None,bv=.003):
    a=Vector(a);b=Vector(b);p=b-a
    if p.length>.0001:box(ma,*((a+b)*.5),w,d or w,p.length,bv,p.to_track_quat('Z','Y').to_euler())
def steelwheel(x,z,y,R,scale=1):
    cyl(iron,x,z,y,R,.086*scale,28,(0,H,0))
    ring(steel,x,z,y,R*.966,.039*scale,28,6,(0,H,0))
    ring(oxide,x,z,y,R*1.05,.0125*scale,28,5,(0,H,0))
    for s in [-1,1]:
        cyl(peat,x+.042*s,z,y,R*.711,.018,20,(0,H,0))
        cyl(steel,x+.05*s,z,y,R*.46,.032,20,(0,H,0))
        cyl(iron,x+.072*s,z,y,R*.22,.02,8,(0,H,0))
        for j in range(8):
            t=j*tau/8
            cyl(bare,x+.056*s,z+R*.61*cos(t),y+R*.61*sin(t),.011,.021,6,(0,H,0))
def wheel(x,z,y,R,spokes=12,ma=wood,s=1):
    ring(oxide,x,z,y,R,.027*s,48,7,(0,H,0))
    ring(ma,x,z,y,R-.03*s,.034*s,44,7,(0,H,0))
    spin(oak,x,z,y,[(.051*s,-.11*s),(.085*s,-.092*s),(.084*s,-.042*s),(.101*s,-.021*s),(.098*s,.021*s),(.084*s,.04*s),(.082*s,.09*s),(.063*s,.112*s)],16,(0,H,0))
    cyl(iron,x,z,y,.048*s,.26*s,12,(0,H,0))
    for q in [-1,1]:ring(iron,x+q*.081*s,z,y,.079*s,.009*s,12,6,(0,H,0))
    for i in range(spokes):
        t=i*tau/spokes
        batten(ma,(x,z+.081*s*cos(t),y+.081*s*sin(t)),(x,z+(R-.044*s)*cos(t),y+(R-.044*s)*sin(t)),.031*s,.045*s)
        if i%2==0:
            for side in [-1,1]:cyl(iron,x+side*.031*s,z+(R-.029*s)*cos(t),y+(R-.029*s)*sin(t),.008*s,.014*s,7,(0,H,0))
def cyclewheel(x,z,y,R,s=1):
    ring(tyre,x,z,y,R,.024*s,56,8,(0,H,0))
    ring(steel,x,z,y,R-.012*s,.013*s,56,6,(0,H,0))
    cyl(iron,x,z,y,.021*s,.131*s,14,(0,H,0))
    for i in range(32):
        a=i*tau/32;side=1 if i%2 else -1
        rod(bare,(x+side*.042*s,z+.019*cos(a-.78*side),y+.019*sin(a-.78*side)),(x,z+(R-.016*s)*cos(a),y+(R-.016*s)*sin(a)),.0025*s,4)
    for side in [-1,1]:
        cyl(bare,x+side*.041*s,z,y,.03*s,.01*s,14,(0,H,0))
        cyl(ferrule,x+side*.068*s,z,y,.012*s,.02*s,6,(0,H,0))
def banded(x,z,y,r=.28,h=.61,m=wood,full=True):
    spin(m,x,z,y,[(r*.858,.016),(r*.881,h*.089),(r*.994,h*.406),(r,h*.61),(r*.859,h),(r*.771,h),(r*.797,h*.875)],20)
    cyl(umber,x,z,y+.048,.84*r,.076)
    for i in range(20):
        a=i*tau/20
        tube(umber,[(x+r*f*cos(a),z+r*f*sin(a),y+h*g) for f,g in [(.856,.029),(.886,.086),(.994,.406),(1,.61),(.865,1)]],.0038,4)
    for f,t in [(.877,.072),(.956,.274),(.968,.696),(.872,.948)]:
        cyl(iron,x,z,y+h*t,r*f+.007,.036,20,None,False)
    if full:
        cyl(oak,x,z,y+h-.02,r*.807,.021,20)
        for j in range(7):
            xx=r*.224*(j-3)
            l=2*sqrt((r*.8)**2-xx*xx)
            box(m,x+xx,z,y+h-.012,r*.219,l,.018,.0015,s=.89+rng.random()*.17)
        cyl(bark,x-r*.323,z+.042,y+h+.01,.033,.027,10)
    else:
        cyl(black,x,z,y+h*.876,r*.801,.012,20)
def boltline(m,x1,x2,z,y,amount,rad=.012):
    for i in range(amount):
        x=x1+(x2-x1)*i/(amount-1)
        cyl(m,x,z,y,rad,.013,8,(H,0,0))
def sling(x,z,y,rx,rz,n=4):
    for i in range(n):
        tube(twist,[(x+(rx+.033*sin(i*1.1))*cos(j*tau/37+i*.11),z+rz*sin(j*tau/37),y+.031*i+.011*cos(j*tau/37*5+i)) for j in range(39)],.018,6)
exec(compile((Path(__file__).parent/('model_'+name+'30.py')).read_bytes(),'model_'+name+'30.py','exec'))
publish()
