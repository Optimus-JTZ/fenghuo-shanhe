import * as T from '../vendor/three.module.js'
import {palette,gradient,texture,rng} from './materials.js'
import {wash21} from './plaster21.js'
import {scans} from './props.js'
const V=T.Vector3
let bank
export function fabric19(){
  if(bank)return bank
  const m=palette()
  const coating=(base,map,rough,metal=0)=>{
    const q=new T.MeshStandardMaterial({color:base,roughness:rough,metalness:metal})
    if(map&&scans[map+'_Diffuse']){
      q.map=scans[map+'_Diffuse'];q.normalMap=scans[map+'_nor_gl'];q.roughnessMap=scans[map+'_Rough']
      q.normalScale.set(.33,.33)
    }
    return q
  }
  m.zinc=coating(0x979493,'patina',.76,.48)
  m.dust=coating(0xcacabf,'rubble',.93)
  m.linen=coating(0xc4beb2,'twill',.96)
  m.slate=coating(0x6e7272,'wall',.96)
  m.ceramic=coating(0xe9e2d1,null,.24)
  m.wire=coating(0x514c42,'patina',.41,.69)
  m.steel=coating(0x6f736d,null,.36,.75)
  m.shine=new T.MeshBasicMaterial({color:new T.Color(5.84,3.17,.94),toneMapped:false})
  m.paper=coating(0xfff9dd,null,.765)
  m.paper.side=T.DoubleSide
  m.glass=new T.MeshStandardMaterial({color:0xc1d7cc,metalness:.21,roughness:.21,transparent:true,
    opacity:.186,depthWrite:false,side:T.DoubleSide})
  m.smudge=new T.MeshBasicMaterial({color:0x261d16,transparent:true,opacity:.73,depthWrite:false,map:gradient([
    [0,'#fff'],[.36,'#ffffffad'],[.77,'#ffffff32'],[1,'#ffffff00']
  ])})
  const shapes={box:new T.BoxGeometry(),tube:new T.CylinderGeometry(1,1,1,14),conic:new T.CylinderGeometry(.75,1,1,12),
    plane:new T.PlaneGeometry(),round:new T.SphereGeometry(1,16,10),rim:new T.TorusGeometry(1,.083,7,28),
    chip:new T.DodecahedronGeometry(1,0)}
  // Give painted boards and long joists metric UVs including their end grain.
  m.oak=coating(0xe7dbbd,'wood',.88)
  if(m.oak.normalMap&&m.oak.roughnessMap){
    m.oak.customProgramCacheKey=()=> 'rough-cut-board-19'
    m.oak.onBeforeCompile=shader=>{
      shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`
        #include <uv_vertex>
        #ifdef USE_INSTANCING
          vec3 s19=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
          vec3 ab19=abs(normal);
          vec3 xyz19=position*s19;
          vec2 fibre19=(ab19.z>.65?xyz19.xy:ab19.y>.65?xyz19.xz:xyz19.zy);
          vec2 span19=ab19.z>.65?s19.xy:ab19.y>.65?s19.xz:s19.zy;
          if(span19.y>span19.x)fibre19=fibre19.yx;
          fibre19=fibre19*vec2(.54,1.17)+fract(instanceMatrix[3].xz*.2397);
          vMapUv=fibre19;vNormalMapUv=fibre19;vRoughnessMapUv=fibre19;
        #endif
      `)
    }
  }
  m.oak.color.multiplyScalar(1.97)
  m.plaster.color.multiplyScalar(1.24)
  if(m.plaster.normalMap)wash21(m.plaster)
  m.brick.color.multiplyScalar(1.46)
  m.floor.color.multiplyScalar(1.93)
  m.slate.color.multiplyScalar(1.28)
  bank={m,shapes}
  return bank
}
export function placard19(root){
  // The district owns one atlas. Raised, dark timber behind the lettering
  // blocks direct sunlight, including when seen from an oblique angle.
  const w=1536,h=2048,cols=3,rows=16,keyed=new Map()
  let context=null
  const atlas=texture(w,h,(p)=>{context=p;p.fillStyle='#201f1a';p.fillRect(0,0,w,h)},false)
  atlas.anisotropy=8
  const lettering=new T.MeshStandardMaterial({map:atlas,roughness:.88})
  const entries=[]
  function label(name,base=0,small=false){
    if(keyed.has(name))return keyed.get(name)
    const i=keyed.size,col=i%cols,row=Math.floor(i/cols)
    if(row>=rows)return 0
    const p=context,letters=Array.from(name).reverse(),W=w/cols,H=h/rows
    const r=rng(8306+i*47)
    p.save();p.translate(col*W,row*H)
    p.fillStyle=['#292822','#36221b','#213331','#17252d','#494234'][base%5];p.fillRect(0,0,W,H)
    p.strokeStyle='#cba364';p.lineWidth=2
    p.strokeRect(9,8,W-18,H-16);p.lineWidth=1;p.strokeRect(14,13,W-28,H-26)
    p.font='700 '+Math.min(87,Math.floor(425/letters.length))+'px "KaiTi","STKaiti","SimSun",serif'
    p.textAlign='center';p.textBaseline='middle'
    for(let j=0;j<letters.length;j++){
      const x=36+(j+.5)*(W-72)/letters.length
      p.fillStyle='#150f08';p.fillText(letters[j],x+1,H*.537+2)
      p.fillStyle=['#efd599','#dcc390','#f6ebc3','#e7d69d'][base%4]
      p.fillText(letters[j],x,H*.537)
    }
    p.lineWidth=.9
    for(let j=0;j<350;j++){
      const x=r()*W,y=r()*H
      p.fillStyle=j%3?'rgba(2,1,0,.32)':'rgba(255,245,215,.08)'
      p.fillRect(x,y,.33+r()*r()*10,.28+r()*2.4)
    }
    p.restore();keyed.set(name,i)
    return i
  }
  lettering.customProgramCacheKey=()=> 'incised19'
  lettering.onBeforeCompile=shader=>{
    shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`
      #include <uv_vertex>
      #ifdef USE_INSTANCING_COLOR
        float tile19=floor(instanceColor.x+.5);
        vMapUv=(uv*.952+.024+vec2(mod(tile19,3.),15.-floor(tile19/3.)))/vec2(3.,16.);
      #endif
    `).replace('#include <color_vertex>',`
      #include <color_vertex>
      #ifdef USE_INSTANCING_COLOR
        vColor.rgb=vec3(1.);
      #endif
    `)
  }
  return {label,mat:lettering,atlas}
}

// Batch unbroken panels and furniture into shared draw calls. Detaching an
// item swaps its slot with the final live instance. Collision and the visual
// descriptor keep the same stable ID for save games and structural checks.
export function kit19(parent){
  const groups=new Map(),queue=[],transform=new T.Object3D()
  const {m,shapes}=fabric19()
  function add(geo,mat,matrix,color,piece){
    if(typeof mat==='string')mat=m[mat]
    if(typeof geo==='string')geo=shapes[geo]
    if(!mat?.isMaterial||!geo?.isBufferGeometry)throw Error('Invalid district material or geometry '+String(mat)+' / '+String(geo)+' for '+(piece?.model||piece?.kind||'prop'))
    const key=geo.id+'-'+mat.id
    let batch=groups.get(key)
    if(!batch){batch={geo,mat,items:[],mesh:null,size:0,dirty:false,serial27:0};groups.set(key,batch)}
    const rec={batch,part19:piece,index:batch.items.length,matrix:matrix.clone(),color:color?.isColor?color.clone():new T.Color(color??0xffffff)}
    batch.items.push(rec)
    if(piece)(piece.records??=[]).push(rec)
    return rec
  }
  function emit(p,shape,mat,a,y,b,W,Y,L,color,part,rx=0,ry=0,rz=0){
    const d=transform
    d.position.set(p.x+a*p.c+b*p.s,y,p.z+b*p.c-a*p.s)
    d.rotation.set(rx,p.angle+ry,rz,'YXZ')
    d.scale.set(W,Y,L);d.updateMatrix()
    return add(shape,mat,d.matrix,color,part)
  }
  function dirty(g){
    if(!g.dirty){g.dirty=true;queue.push(g)}
  }
  function write(rec,mat=rec.matrix){
    const g=rec.batch
    if(rec.index>=g.size)return
    // A later hole may swap the tail into this slot. Retain its displaced
    // pose as well as the original bind pose, even after the body has slept.
    if(mat!==rec.matrix){
      (rec.live19??=new T.Matrix4()).copy(mat)
    }else rec.live19=null
    rec.pose27=++g.serial27
    g.mesh.setMatrixAt(rec.index,mat)
    g.mesh.setColorAt(rec.index,rec.color)
    dirty(g)
  }
  function finish(){
    for(const g of groups.values()){
      const mesh=g.mesh=new T.InstancedMesh(g.geo,g.mat,g.items.length)
      mesh.name='街区构件 '+(g.mat.name||g.mat.map?.name||g.geo.type)
      mesh.castShadow=!g.mat.transparent&&!g.mat.isMeshBasicMaterial
      mesh.receiveShadow=!g.mat.isMeshBasicMaterial
      g.size=mesh.count=g.items.length
      for(const r of g.items)write(r)
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
      mesh.instanceColor.setUsage(T.DynamicDrawUsage)
      mesh.computeBoundingSphere()
      parent.add(mesh)
    }
    flush()
  }
  function toggle(rec,enable){
    const g=rec.batch,i=rec.index
    if((i<g.size)===enable)return
    const n=enable?g.size++:--g.size
    if(n!==i){
      const other=g.items[n]
      g.items[n]=rec;rec.index=n
      g.items[i]=other;other.index=i
      write(other,other.live19||other.matrix)
    }
    if(enable)write(rec)
    g.mesh.count=g.size
    dirty(g)
  }
  function flush(){
    for(const g of queue){
      g.dirty=false;g.mesh.visible=!!g.size
      g.mesh.instanceMatrix.needsUpdate=g.mesh.instanceColor.needsUpdate=true
    }
    queue.length=0
  }
  function restore(){
    for(const g of groups.values()){
      g.mesh.count=g.size=g.items.length
      for(const rec of g.items)write(rec)
    }
    flush()
  }
  return {m,shapes,groups,add,emit,finish,write,flush,restore,toggle}
}
