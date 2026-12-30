import * as T from '../vendor/three.module.js'
import {scans} from './props.js'
import {createRoad} from './zhabei_road.js'
import {createRuin} from './zhabei_ruins.js'
import {blastDistrict} from './zhabei_press.js'
import {marketWings} from './zhabei_wings.js'

// The stalls, shops and damaged houses are an interpretation of the northern
// market district. Keep a 2.4 m clear path at each multiple of 8 for the AI.
export function buildZhabei(scene, block, burn) {
  let seed = 0x19371027
  const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296)
  const r = (min, max) => min + (max - min) * random()
  const pick = list => list[Math.floor(random() * list.length)]
  const PI = Math.PI, V = T.Vector3, M = T.Matrix4
  const district = new T.Group()
  district.name = '閘北 · 北市'
  scene.add(district)

  // Weathering is baked into tiling canvas maps once, with an additional
  // large-scale dirt/ambient contact layer over the street.
  function paper(w, h, base) {
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext('2d')
    if (base) {
      ctx.fillStyle = base
      ctx.fillRect(0, 0, w, h)
    }
    return ctx
  }
  function dapple(ctx, strength = 1) {
    const { width: w, height: h } = ctx.canvas
    const img = ctx.getImageData(0, 0, w, h), pixels = img.data
    for (let n = 0; n < pixels.length; n += 4) {
      const a = r(-21, 21) * strength
      pixels[n] += a
      pixels[n + 1] += a
      pixels[n + 2] += a
    }
    ctx.putImageData(img, 0, 0)
    ctx.save()
    ctx.globalCompositeOperation = 'multiply'
    for (const size of [8, 28, 95, 241]) {
      const small = paper(size + 1, size + 1)
      const texels = small.createImageData(size, size)
      const px = texels.data
      for (let i = 0; i < px.length; i += 4) {
        px[i] = px[i+1] = px[i+2] = r(0, 255)
        px[i+3] = r(56, 255)
      }
      small.putImageData(texels, 0, 0)
      // Wrap the first sample around both edges before interpolation.
      small.drawImage(small.canvas,0,0,1,size,size,0,1,size)
      small.drawImage(small.canvas,0,0,size+1,1,0,size,size+1,1)
      ctx.globalAlpha = strength * 0.222
      ctx.drawImage(small.canvas, -w/(2*size), -h/(2*size), w+w/size, h+h/size)
    }
    ctx.restore()
  }
  function mapOf(ctx, tiled = true) {
    const m = new T.CanvasTexture(ctx.canvas)
    m.colorSpace = T.SRGBColorSpace
    if (tiled) m.wrapS = m.wrapT = T.RepeatWrapping
    m.anisotropy = 4
    return m
  }
  function material(ctx, scale, params = {}) {
    const mat = new T.MeshLambertMaterial({ vertexColors: true, map: ctx ? mapOf(ctx) : null, ...params })
    mat.userData.tileSize = scale
    return mat
  }
  const dust = paper(512, 512, '#eceae7')
  for (let i=0; i<650; i++) {
    dust.fillStyle = 'rgba(61,54,50,' + r(.01,.13) + ')'
    dust.fillRect(r(0,512),r(0,512),r(1,4),r(2,80))
  }
  dapple(dust, 1.45)
  const timber = paper(512, 512, '#f3ece1')
  for (let i=0; i<2000; i++) {
    timber.fillStyle = 'rgba(73,47,30,' + r(.015,.33) + ')'
    timber.fillRect(r(-30,512),r(0,512),r(5,210),r(.35,2))
  }
  dapple(timber)
  const bricks = paper(512,512,'#afa79b')
  for (let i=0; i<32; i++) for (let j=-1; j<10; j++) {
    const x = (j+(i%2)*.5)*51.2, y=i*16, n=Math.round(r(160,242))
    bricks.fillStyle = 'rgb(' + n + ',' + (n-8) + ',' + (n-14) + ')'
    bricks.fillRect(x+1,y+1,49.6,14.2)
    bricks.fillStyle='rgba(27,14,8,.28)'
    bricks.fillRect(x,y+14,50,2.2)
    bricks.fillStyle='rgba(255,255,250,.31)'
    bricks.fillRect(x+1,y+1,49.4,1.3)
  }
  dapple(bricks,1.15)
  const street = paper(1024,1024,'#aaa599')
  for (let n=0;n<7500;n++) {
    const x=r(0,1024), y=r(0,1024), s=r(.4,3.8)
    street.fillStyle = 'rgba(20,17,14,'+r(.12,.6)+')'
    street.fillRect(x,y,s*1.7,s)
    street.fillStyle = 'rgba(238,233,212,'+r(.14,.62)+')'
    street.fillRect(x-.2,y+s*.71,s,s)
  }
  for (let i=0;i<19;i++) {
    let x=r(0,1024),y=r(0,1024),a=r(0,PI*2)
    street.lineWidth = r(.4,1.7)
    street.strokeStyle = 'rgba(37,25,20,.52)'
    street.beginPath()
    street.moveTo(x,y)
    for (let j=0;j<13;j++) {
      a+=r(-.93,.93)
      x+=Math.cos(a)*r(4,23)
      y+=Math.sin(a)*r(4,23)
      street.lineTo(x,y)
      if (j===7) { street.lineTo(x+19,y-13); street.moveTo(x,y) }
    }
    street.stroke()
  }
  dapple(street,1.26)
  const solid=material(null), stone=material(dust,2), wood=material(timber,1.7)
  // Keep the scan and procedural fallbacks in the same world-space scale.
  function worn(name,scale,fallback,gain,normal,roughness=.94){
    if(!scans[name+'_Diffuse'])return fallback
    const m=new T.MeshStandardMaterial({vertexColors:true,map:scans[name+'_Diffuse'],
      normalMap:scans[name+'_nor_gl'],roughnessMap:scans[name+'_Rough'],
      normalScale:new T.Vector2(normal,normal),roughness})
    m.color.setRGB(gain,gain,gain)
    m.userData.tileSize=scale
    return m
  }
  const brick=worn('brick',1.79,material(bricks,2.55),1.54,1.06)
  const plaster=worn('plaster',3.7,stone,1.86,.89)
  const earth=worn('rubble',2.86,material(street,5.2),.64,1.08,.96)
  // Share the warehouse's preloaded scan maps. No extra texture fetches or
  // changes to their wrap, colour space or scale are made by the street.
  const jute=scans.jute_Diffuse?new T.MeshStandardMaterial({vertexColors:true,map:scans.jute_Diffuse,
    normalMap:scans.jute_nor_gl,roughnessMap:scans.jute_Rough,roughness:1}):stone
  if(scans.wood_nor_gl){
    wood.normalMap=scans.wood_nor_gl
    wood.normalScale.set(.37,.37)
  }
  if (!brick.normalMap){brick.bumpMap=brick.map;brick.bumpScale=.026}
  if (!earth.normalMap){earth.bumpMap=earth.map;earth.bumpScale=.029}
  const glow = new T.MeshBasicMaterial({vertexColors:true})
  const heat=[]

  // Collapse the static district into indexed batches, one per material.
  let batches=new Map()
  const cube=new T.BoxGeometry(), square=new T.PlaneGeometry()
  // A brick generally breaks across one end and sheds fragments, it does not
  // leave the stack as a perfectly regular little cube.
  const fractures=Array.from({length:9},(_,k)=>{
    const g=new T.DodecahedronGeometry(.5,0),p=g.attributes.position
    for(let i=0;i<p.count;i++){
      const a=p.getX(i),b=p.getY(i),c=p.getZ(i)
      const s=v=>Math.sign(v)*Math.pow(Math.abs(v),.49)
      const ratio=.72+.066*Math.cos(8.31*a+3.82*b+6*c+k)
      p.setXYZ(i,s(a)*ratio*(a<0?.64+.24*Math.sin(b*9+k):1),s(b)*ratio,s(c)*ratio)
    }
    g.computeVertexNormals()
    return g
  })
  const contacts=[]
  // Keep the baked vertex/index ranges of each building. Individual ranges
  // can move without splitting the static district into thousands of draws.
  const spans=[],clothPins=[]
  const records={zone:'',wire:null,spans,clothPins,arcades20:new Map(),virtual20:false}
  const plots=[
    [-19.55,-35.53,'south'],[-12.05,-35.72,'westRear'],[-5.47,-35.31,'rice'],
    [0,-34.63,'gate'],[6.19,-35.94,'eastRear'],[13.58,-35.5,'trade'],[20.42,-35.78,'oil'],
    [-23.24,-4.18,'wood'],[-23.49,-11.59,'westRuin'],[-23.31,-19.65,'sauce'],[-23.15,-27.93,'textile'],
    [23.1,-4.2,'grain'],[23.32,-11.75,'tea'],[23.45,-19.14,'eastRuin'],[23.4,-27,'grocery'],
    [12.64,-36.02,'print'],[-6.811,-38.3,'loft'],[4.18,-4.10,'crane']
  ]
  let nesting=0
  const post=new T.CylinderGeometry(1,1,1,8)
  const stack=new M(), tx=new M(), nrm=new T.Matrix3(), pos=new V(), normal=new V()
  const quat=new T.Quaternion(), size=new V(), euler=new T.Euler(), tint=new T.Color()
  function local(x,y,z,angle,fn,rx=0,rz=0) {
    const previous=records.zone
    if(!nesting&&!previous){
      const entry=plots.find(a=>Math.abs(a[0]-x)<.064&&Math.abs(a[1]-z)<.064)
      if(entry)records.zone=entry[2]
    }
    nesting++
    const saved=stack.clone()
    stack.multiply(tx.compose(pos.set(x,y,z),quat.setFromEuler(euler.set(rx,angle,rz,'YXZ')),size.set(1,1,1)))
    fn()
    stack.copy(saved)
    records.zone=previous
    nesting--
  }
  function push(g,m,c,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0,rotation=null) {
    if (!batches.has(m)) batches.set(m,{v:[],n:[],t:[],c:[],i:[],loose:[]})
    const b=batches.get(m)
    const offset=b.v.length/3
    const small=(g===cube||g===rubbleGeo||g.type==='IcosahedronGeometry'||g===square)&&Math.abs(y)<.28&&sy<.286&&sx<1.021
    if(small&&g===cube&&m===stone&&sx<.53&&sz<.44&&offset%5!==1)
      g=fractures[(offset+Math.floor(Math.abs(z*341)))%fractures.length]
    let bottom=Infinity,minX=Infinity,maxX=-Infinity,minZ=Infinity,maxZ=-Infinity
    const {position:p,normal:no,uv}=g.attributes
    const q=rotation||quat.setFromEuler(euler.set(rx,ry,rz,'YXZ'))
    tx.compose(pos.set(x,y,z),q,size.set(sx,sy,sz)).premultiply(stack)
    nrm.getNormalMatrix(tx)
    tint.set(c)
    const repeat=m.userData.tileSize
    const u0=repeat?r(0,1):0, v0=repeat?r(0,1):0
    for(let i=0;i<p.count;i++) {
      pos.fromBufferAttribute(p,i).applyMatrix4(tx)
      if(small){
        bottom=Math.min(bottom,pos.y)
        minX=Math.min(minX,pos.x);maxX=Math.max(maxX,pos.x)
        minZ=Math.min(minZ,pos.z);maxZ=Math.max(maxZ,pos.z)
      }
      normal.fromBufferAttribute(no,i).applyNormalMatrix(nrm)
      b.v.push(pos.x,pos.y,pos.z)
      b.n.push(normal.x,normal.y,normal.z)
      const shaded = m===glow ? 1 : Math.min(1,.82+Math.max(0,pos.y)*.076)
      b.c.push(tint.r*shaded,tint.g*shaded,tint.b*shaded)
      let su=1,sv=1
      if (repeat) {
        su=(Math.abs(no.getX(i))>.9 ? sz : sx)/repeat
        sv=(Math.abs(no.getY(i))>.9 ? sz : sy)/repeat
      }
      b.t.push(u0+uv.getX(i)*su,v0+uv.getY(i)*sv)
    }
    if(small && bottom<.086 && bottom>-.192 && minX>-21 && maxX<21 && maxZ<-.5 && minZ>-33)
      b.loose.push([offset,p.count,(minX+maxX)/2,(minZ+maxZ)/2,bottom])
    const owner20=records.arcades20.get(records.zone)
    if(owner20&&records.mount20){
      ;(owner20.decals??=[]).push({m,x,y,w:sx,h:sy,rz,c,kind:records.mount20,g})
    }
    if(records.zone||records.wire){
      const n=g.index?g.index.count:p.count
      const range={zone:records.zone,virtual20:!!(records.virtual20||owner20&&records.mount20),wire:records.wire,bag:records.bag,first:offset,count:p.count,start:b.i.length,n,thin:g===square,mat:m}
      ;(b.ranges??=[]).push(range)
    }
    if(g.index) for(const i of g.index.array) b.i.push(i+offset)
    else for(let i=0;i<p.count;i++) b.i.push(i+offset)
  }
  const box=(m,c,x,y,z,w,h,d,rx,ry,rz)=>push(cube,m,c,x,y,z,w,h,d,rx,ry,rz)
  const rod=(m,c,x,y,z,r,h,rx=0,ry=0,rz=0)=>push(post,m,c,x,y,z,r,h,r,rx,ry,rz)
  const up=new V(0,1,0), dir=new V()
  function beam(c,a,b,radius,m=solid,round=false) {
    dir.set(b[0]-a[0],b[1]-a[1],b[2]-a[2])
    const length=dir.length()
    const q=quat.setFromUnitVectors(up,dir.normalize())
    push(round?post:cube,m,c,(a[0]+b[0])*.5,(a[1]+b[1])*.5,(a[2]+b[2])*.5,
      radius,length,radius,0,0,0,q)
  }
  function finish() {
    for (const [mat,b] of batches) {
      // Bake the warm bounce from the six fire pits onto the nearest surfaces.
      // The fire sprites themselves are driven by the main scene's FX system.
      if(mat!==earth && mat!==glow){
        for(let i=0;i<b.v.length;i+=3){
          const x=b.v[i],y=b.v[i+1],z=b.v[i+2]
          if(y>5 || z< -40 || Math.abs(x)>26) continue
          for(const f of heat){
            const dx=f[0]-x,dy=f[1]-y,dz=f[2]-z
            const dist2=dx*dx+dy*dy+dz*dz
            const a=1-dist2/f[3]
            if (a<=0) continue
            const dot=(dx*b.n[i]+dy*b.n[i+1]+dz*b.n[i+2])/Math.sqrt(.02+dist2)
            const tint=(.09+Math.max(0,dot))*a*a
            b.c[i]+=tint*1.44
            b.c[i+1]+=tint*.258
            b.c[i+2]+=tint*.024
          }
        }
      }
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(b.v,3))
      g.setAttribute('normal',new T.Float32BufferAttribute(b.n,3))
      g.setAttribute('color',new T.Float32BufferAttribute(b.c,3))
      g.setAttribute('uv',new T.Float32BufferAttribute(b.t,2))
      g.setIndex(b.i)
      if(b.ranges){
        for(const f of b.ranges){
          f.geo=g;spans.push(f)
          // Preserve the historical destruction key stream. Only these
          // superseded spans are replaced by the walkable assemblies.
          if(f.virtual20)g.index.array.fill(0,f.start,f.start+f.n)
        }
      }
      if(b.loose.length)contacts.push([g,b.loose])
      const batch=new T.Mesh(g,mat)
      batch.castShadow= !mat.transparent && mat !== glow && mat !== earth
      batch.receiveShadow=true
      district.add(batch)
    }
    batches.clear()
  }

  // Keep the original materials, UVs and baked transforms of detachable
  // components. Do not bake these into a mesh that can never leave the facade.
  const looseStructures=[]
  function detachable(type,build){
    const zone=records.zone
    records.zone=''
    const saved=batches,start=district.children.length
    batches=new Map()
    build()
    finish()
    batches=saved
    records.zone=zone
    const group=new T.Group(), bounds=new T.Box3()
    for(const mesh of district.children.slice(start)){
      mesh.geometry.computeBoundingBox()
      bounds.union(mesh.geometry.boundingBox)
      group.add(mesh)
    }
    bounds.getCenter(group.position)
    for(const mesh of group.children)mesh.position.copy(group.position).negate()
    group.name=type;district.add(group)
    const item={type,group,bounds}
    looseStructures.push(item)
    return item
  }
  const dirt=paper(2048,2048)
  dirt.scale(2,2)
  const shadow=(x,z,w,d,a=.69,color='24,16,13')=>{
    dirt.save()
    dirt.translate((x+32)*16,-z*16)
    dirt.scale(w*16,d*16)
    const fade=dirt.createRadialGradient(0,0,0,0,0,1)
    fade.addColorStop(0,'rgba('+color+','+a+')')
    fade.addColorStop(.43,'rgba('+color+','+(a*.71)+')')
    fade.addColorStop(1,'rgba('+color+',0)')
    dirt.fillStyle=fade
    dirt.fillRect(-1,-1,2,2)
    dirt.restore()
  }
  function streetBed(){
    box(stone,0x38332a,0,-.97,-40,132,.09,80)
    for(let i=0;i<135;i++) shadow(r(-23,23),r(-37,0),r(.4,7),r(.5,4),r(.04,.34))
    // Pair of shallow cart ruts that cross the market forecourt.
    for (const z of [6.4,7.9,23.2,24.7]) {
      dirt.lineWidth=r(2.5,4.4)
      dirt.strokeStyle='rgba(40,32,21,.31)'
      dirt.beginPath()
      dirt.moveTo(20,z*16+70)
      dirt.bezierCurveTo(450,z*16+8,750,z*16-9,1008,z*16+3)
      dirt.stroke()
    }
    for(let i=0;i<21;i++){
      const x=r(-21,21),z=r(-29,-3),w=r(.38,1.92),d=r(.12,.87)
      shadow(x,z,w*1.4,d*1.6,.48)
    }
    shadow(0,0,39,3,.65)
    shadow(0,-36.5,43,7,.85)
    for(const side of [-1,1])shadow(23*side,-15,7,34,.84)
  }

  // Shop plaques use period right-to-left horizontal lettering. The fictional
  // names describe the rice and produce businesses once found in 北市.
  function plaque(label,x,y,z,w,h,vertical=false,tilt=0,red=false) {
    const bg=red?'#951f1a':pick(['#342b21','#3d433d','#2a3131'])
    const fg=red?'#ffe5b9':'#fbd696'
    const cx=vertical?160:640,cy=vertical?672:144
    const art=paper(cx,cy,bg)
    art.strokeStyle=fg
    art.lineWidth=3
    art.strokeRect(7,7,cx-14,cy-14)
    art.lineWidth=1
    art.strokeRect(13,13,cx-26,cy-26)
    art.font='bold 106px KaiTi, STKaiti, "Noto Serif SC", serif'
    art.textAlign='center'
    art.textBaseline='middle'
    art.fillStyle=fg
    const text=vertical?[...label]:[...label].reverse()
    for(let i=0;i<text.length;i++) {
      const u=(i+.5)/text.length
      art.fillText(text[i],vertical?cx*.5:cx*u,vertical?cy*u:cy*.55)
    }
    for(let i=0;i<410;i++){
      art.fillStyle='rgba(36,30,21,' + r(.1,.7) + ')'
      art.fillRect(r(0,cx),r(0,cy),r(1,6),r(2,10))
    }
    dapple(art,.73)
    const paint=material(art)
    local(x,y,z,0,()=>{
      box(wood,0x604c38,0,0,0,w+.08,h+.08,.135)
      push(square,paint,0xffffff,0,0,.069,w,h,1)
    },0,tilt)
  }
  function casement(x,y,z,w,h,broken) {
    const old20=records.virtual20
    if(records.front20)records.virtual20=true
    box(solid,0x272522,x,y,z,w+.14,h+.12,.12)
    const middle=broken?0x211f1e:pick([0x545454,0x646969,0x414648])
    box(solid,middle,x,y,z+.072,w,h,.025)
    records.virtual20=old20
    const frame=pick([0x665848,0x766453,0x50483d])
    for(const k of [-1,0,1])box(wood,frame,x+k*w*.5,y,z+.102,.066,h,.073)
    for(const k of [-.5,-.08,.23,.5])box(wood,frame,x,y+h*k,z+.105,w,.052,.073)
    box(stone,0xada598,x,y-h*.5-.07,z+.07,w+.32,.125,.28)
    box(stone,0xc9b9a5,x,y+h*.5+.094,z+.04,w+.44,.18,.22)
    if (broken) {
      for (let k=0;k<3;k++)box(wood,0x605143,x+r(-.1,.1),y+r(-.38,.34),z+.16,w*r(.69,1.2),.135,.047,0,0,r(-.28,.51))
    } else if (random()<.56) {
      for(const k of [-1,1]){
        const t=r(.2,1.15)*k
        const u=x+k*(w*.5+.26*Math.cos(t)),v=z+.14+.26*Math.abs(Math.sin(t))
        box(wood,0x514f45,u,y,v,.53,h,.07,0,-t)
        for(const j of [-1,1])box(wood,0x644f40,u,y+j*h*.31,v+.045,.52,.098,.045,0,-t)
      }
    }
  }
  function roof(width,base,depth) {
    const tile=pick([0x514f50,0x494845,0x524b47,0x674b40])
    const slope=.315
    const span=depth*.5+.54
    for(const side of [1,-1]){
      const before=seed
      const run=width+.27,n=Math.ceil(run/1.12)
      for(let j=0;j<n;j++)for(let k=0;k<2;k++)
        box(stone,tile,((j+.5)/n-.5)*run,base+(.75-.5*k)*span*Math.tan(slope),-depth*.5+span*(.25+.5*k)*side,
          run/n,.177,span*.5/Math.cos(slope),slope*side)
      seed=before;random();random()
      for(let i=0;i<10;i++){
        const d=span*(1-i/10)
        box(stone,0x514b46,0,base+.09+(span-d)*Math.tan(slope),-depth*.5+d*side,width+.38,.075,.16)
      }
    }
    box(stone,0x645d55,0,base+.24+span*Math.tan(slope),-depth*.5,width+.76,.29,.23)
    for(let x=-width*.5;x<=width*.5;x+=.43)box(wood,0x513c2c,x,base-.18,.12,.114,.14,.97,.265)
    for(const k of [-1,1]){
      const x=k*width*.5
      for(let i=0;i<6;i++)box(brick,0xa89886,x,base+.025+i*.17,-depth*.5,.18,.35,(6-i)*depth/6)
      box(stone,0xae9d8b,x,base+.63,-depth*.25,.245,.16,depth*.56,.33)
      box(stone,0xae9d8b,x,base+.63,-depth*.75,.245,.16,depth*.56,-.33)
    }
  }
  function terrace(w,h) {
    box(stone,0xaba093,0,h,.49,w,.22,1.2)
    box(wood,0x524438,0,h+1,1.035,w,.095,.1)
    box(wood,0x524438,0,h+.28,1.035,w,.084,.1)
    for(let u=-w/2;u<=w/2;u+=.175)box(solid,0x322d28,u,h+.64,1.035,.028,.72,.025)
    for(const s of [-1,1]){
      box(wood,0x514339,s*w*.5,h+.55,1.03,.1,1,.1)
      box(wood,0x514339,s*w*.5,h+.98,.5,.11,.096,1.02)
      box(wood,0x463a30,s*w*.37,h-.49,.46,.116,1.22,.112,.79)
    }
  }
  const facades=[]
  const rearBlocks=[]
  function house(x,z,yaw,w,floors,label,banner,balcony=false) {
    if(yaw===0&&(x===13.58||x===-19.55)){
      facades.push({x,z,yaw,w,floors,balcony,ruined:true})
      return
    }
    facades.push({x,z,yaw,w,floors,balcony})
    local(x,0,z,yaw,()=>{
      const h=3.65+(floors-1)*3.15
      const wall=pick([0xc3b8a7,0x917c6b,0xb69783,0x95908b,0x9d6754,0xaf9081])
      // Open interiors. Break the former single opaque volume into masonry
      // bays, party walls, floor decks and joists around actual window voids.
      // The seed is restored to keep the authored plots and gameplay stable.
      const before=seed,skin=(x>19||z> -13)?plaster:brick
      const colCount=Math.max(2,Math.round(w/2.6)),bay=w/colCount
      const address=records.zone
      if(!address)throw Error('店铺缺少门牌 '+label)
      records.arcades20.set(address,{x,z,yaw,w,floors,label,wall,h,balcony,address})
      records.virtual20=true
      for(let level=0;level<floors;level++){
        const y0=level===0?0:3.65+(level-1)*3.15
        const hh=level===0?3.65:3.15
        for(let k=0;k<colCount;k++){
          const xx=-w*.5+(k+.5)*bay
          for(let sy=0;sy<3;sy++)
            box(brick,0x4c3931,xx,y0+hh*(sy+.5)/3,-7.28,bay,hh/3,.345)
          if(level){
            const sill=5.24+(level-1)*3.15
            box(skin,wall,xx,y0+(sill-.94-y0)*.5,-.155,bay,sill-.94-y0,.31)
            box(skin,wall,xx,sill+(y0+hh-sill+.94)*.5,-.155,bay,y0+hh-sill-.94,.31)
            for(const dir of [-1,1])box(skin,wall,xx+dir*(bay+1.26)*.25,sill,-.156,(bay-1.26)*.5,1.89,.312)
          }else box(skin,wall,xx,3.19,-.155,bay,.92,.31)
          for(let j=0;j<3;j++){
            if(level)box(wood,0x45352c,xx,y0-.106,-1.4-2.33*j,bay,.189,2.329)
            for(const side of [-1,1]){
              const u=xx+side*bay*.42
              box(wood,0x47372e,u,y0+hh-.267,-1.4-2.33*j,.13,.175,2.362)
            }
          }
        }
        for(const side of [-1,1]){
          for(let j=0;j<5;j++)
            box(skin,wall,side*(w*.5-.149),y0+hh*.50,-.744-j*1.479,.296,hh,1.48)
          if(!level)box(skin,wall,side*(w*.5-.259),1.415,-.186,.519,2.83,.382)
        }
      }
      records.virtual20=false
      seed=before;random();random()
      for(const k of [-1,1]){
        box(stone,0xa69a87,k*(w*.5-.184),h*.5,.066,.35,h,.2)
        box(stone,0xb3a592,k*(w*.5-.184),.39,.1,.54,.78,.38)
        for(let j=0;j<5;j++)box(brick,0x967566,k*(w*.5-.47),.46+j*.38,.041,.25,.192,.14)
      }
      const shop=w-1.13
      records.virtual20=true
      box(solid,0x1c1715,0,1.38,.072,shop+.15,2.76,.19)
      const n=Math.round(shop/.36)
      for(let j=0;j<n;j++){
        if (random()<.08) continue
        const lean=random()<.06
        const c=pick([0x685642,0x5d4c40,0x745f4c,0x4c4339,0x6c594b])
        box(wood,c,shop*((j+.5)/n-.5),1.34,.18+(lean?.29:0),shop/n-.032,2.68,.09,lean?-.21:0)
      }
      for (const y of [.62,1.88])box(wood,0x4e3b31,0,y,.255,shop,.16,.092,0,0,r(-.083,.04))
      box(stone,0xb8ac9e,0,.11,.4,w-.6,.22,1.05)
      records.virtual20=false
      box(stone,0x847567,0,2.79,.159,w-.26,.15,.3)
      box(stone,0xc6b49f,0,3.71,.035,w+.17,.18,.43)
      if(label)plaque(label,0,3.24,.234,Math.min(4.8,w-.87),.72,false,r(-.04,.04))
      if(banner){
        const u=w*.5-.43
        box(wood,0x514030,u,6.37,.72,.14,.14,1.6)
        box(wood,0x514030,u,3,.72,.14,.14,1.6)
        plaque(banner,u+.27,4.686,1.41,.73,3.25,true,-.03,true)
      }
      for(let j=1;j<floors;j++){
        const n=Math.max(2,Math.round(w/2.6))
        records.front20=true
        for(let i=0;i<n;i++)casement(w*((i+.5)/n-.5),5.24+(j-1)*3.15,.03,1.29,1.9,random()<.43)
        records.front20=false
        if(balcony&&j===1)terrace(w*.79,3.88)
        if(j>1)box(brick,0x988672,0,3.56+(j-1)*3.15,.063,w,.21,.28)
      }
      if(!balcony&&random()<.78){
        const c=pick([0x715241,0x84755e,0x51594f])
        // These two awnings have their own torn canvas and broken framing.
        // Keep the district random stream identical for the neighbouring plots.
        const lost=Math.abs(x)>22&&z> -8
        if(!lost)box(stone,c,0,2.46,.89,w-.39,.065,1.61,.33)
        else {random();random()}
        for (let u=-w*.5+.36;u<w*.5-.24;u+=.42){
          if(random()>.2){
            const height=r(.22,.35)
            if(!lost)box(stone,c,u,2.08,1.635,.43,height,.055)
            else {random();random()}
          }
        }
        for (const k of [-1,1]){
          if(!lost)box(wood,0x523f2f,k*(w*.5-.41),1.99,.88,.085,.094,1.71,-.22)
          else {random();random()}
        }
      }
      rod(solid,0x464037,-w*.5+.08,h*.5,.296,.061,h)
      roof(w,h,7.46)
      if(random()<.7){
        const u=r(-w*.39,w*.4)
        box(brick,0x835f4e,u,h+1.3,-2.6,.5,2.4,.62)
        box(stone,0x827567,u,h+2.47,-2.6,.64,.19,.72)
      }
    })
  }

  const debris=[0x876853,0x7d4c3c,0xa4927a,0x83796b,0x62574b,0xa56d53,0x706052,0x51463c]
  const sooted=[0x342a21,0x453930,0x2c251f,0x42332a]
  const rubbleGeo=new T.IcosahedronGeometry(1,0)
  function rubble(x,z,w,d,h,num,scorch=false) {
    shadow(x,z,w*1.45,d*1.56,.81)
    const colors=scorch?sooted:debris
    push(rubbleGeo,stone,scorch?0x524439:0x756456,x,-h*.15,z,w*.89,h*1.08,d*.86)
    for(let i=0;i<num;i++){
      const a=r(0,PI*2), t=Math.sqrt(random())
      const px=x+w*t*Math.cos(a), pz=z+d*t*Math.sin(a)
      const k=(1-t*t)*h, s=r(.078,.22)*(1+k*.54), y=k*r(.35,.87)+s*.15
      if (random()<.42){
        box(stone,pick(colors),px,y,pz,s*1.52,s*r(.44,.69),s*r(.6,.95),r(-.75,.61),r(0,PI),r(-.48,.45))
      } else {
        push(rubbleGeo,stone,pick(colors),px,y,pz,s,s*r(.44,.69),s*r(.52,.91),r(-.33,.36),r(0,PI),r(-.49,.48))
      }
      if(i%5===0)shadow(px,pz,s*1.6,s*1.09,.55)
    }
  }
  function ruin(x,z,yaw,w) {
    // Expose the party walls, splintered floorboards, and partial roof truss.
    local(x,0,z,yaw,()=>{
      box(brick,0x5b4c42,0,2.7,-6.6,w,5.4,.46)
      box(brick,0x7a6857,0,.31,-.19,w,.62,.42)
      const c=pick([0x674e40,0x7d6755,0x766452])
      const n=Math.round(w/.39)
      for (let i=0;i<n;i++){
        const u=(i+.5)/n-.5
        const h=Math.min(7.5,.25+Math.abs(u)**2.7*37+r(-.3,.9))
        box(brick,c,u*w,h*.5,0,w/n+.008,h,.385)
        for(let j=0;j<2;j++){
          box(brick,pick(debris),u*w+r(-.04,.04),h+.08+j*.145,r(-.03,.03),r(.29,.38),.158,.41,0,r(-.1,.2),r(-.17,.14))
        }
      }
      for(const s of [-1,1]){
        const u=s*(w*.5-.12)
        box(brick,c,u,3.29,-3.12,.41,6.58,6.24)
        box(stone,0x797068,u,3.43,-3.12,.58,.28,6.42)
        for(let j=0;j<9;j++){
          box(brick,c,u,6.72,-.33-.69*j,.41,r(.36,1.22),.72)
        }
        rod(solid,0x36312c,u,3.4,.31,.061,7.2,0,0,r(-.1,.2))
      }
      for(let j=0;j<5;j++){
        const u=r(-w*.43,w*.43)
        box(wood,pick(sooted),u,2.14,-r(.65,5),.18,r(4.2,5.4),.21,r(-.05,.15),0,r(-.41,.18))
      }
      for(const y of [3.35,6.45]){
        box(wood,pick(sooted),0,y,-4.16,w+.22,.21,.23,0,0,r(-.18,.09))
        box(wood,pick(sooted),-w*.24,y-.64,-.56,w*.63,.22,.25,0,0,-.37)
        box(wood,pick(sooted),w*.22,y-1.32,-.48,w*.56,.26,.21,0,0,.68)
        for(let j=0;j<12;j++){
          const u=w*((j+.5)/12-.5)
          box(wood,pick(sooted),u,y-.25,-3.56,.13,.16,r(4,8),r(-.16,.61),r(-.12,.16))
        }
      }
      for(let j=0;j<14;j++){
        box(wood,pick(sooted),r(-w*.47,w*.47),r(.2,.8),r(-.91,1.31),r(1,3.1),.13,.18,r(-.32,.36),r(-.6,.62),r(-.47,.39))
      }
    })
    rubble(x+Math.sin(yaw)*1.16,z+Math.cos(yaw)*1.16,w*.49,1.93,.94,131,true)
  }

  function distantCity(){
    for(let i=-6;i<=6;i++){
      const x=i*8.5,z=r(-63,-54),w=r(7.5,11),h=r(5,14)
      const c=pick([0x755d4f,0x66584d,0x756b5e,0x70645a])
      box(brick,c,x,h/2,z,w,h,9)
      if (i%3)roofDistant(x,h,z,w)
      else box(stone,0x675f58,x,h,z,w+.51,.44,9.42)
      for(let y=h-1.9;y>2;y-=3.2)for(let j=-1;j<=1;j++){
        box(solid,0x342c27,x+w*.295*j,y,z+4.51,1.34,1.95,.09)
        box(stone,0x908276,x+w*.295*j,y-1,z+4.61,1.53,.14,.22)
      }
    }
    for(const [x,h,z] of [[-32,23,-54],[-10,17,-46],[18,24,-58],[24,17,-56],[39,21,-49]]) {
      const chimney=new T.CylinderGeometry(.6,1.4,h,32)
      const uv=chimney.attributes.uv
      for(let j=0;j<uv.count;j++)uv.setXY(j,uv.getX(j)*6.21,uv.getY(j)*h)
      push(chimney,brick,0x86604e,x,h/2,z,1,1,1)
      rod(stone,0x594238,x,h-.37,z,.73,.32)
      rod(stone,0x68554b,x,h-1.01,z,.85,.29)
      for(let j=0;j<4;j++)rod(solid,0x35322f,x,h-1.8-j*2.28,z,.77+.09*j,.09)
    }
    // Roof tank and riveted support frame.
    for(const [x,z,h] of [[6,-48,12.4],[-38,-45,13.4]]){
      for(const s of [-1,1]){
        for(const t of [-1,1])box(solid,0x433c35,x+s*1.02,h*.5,z+t*1.02,.123,h,.123)
        box(solid,0x433c35,x,h-2.5,z+1.04,.12,5.38,.13,0,0,s*.389)
      }
      rod(wood,0x554b43,x,h+1.31,z,1.64,2.6)
      for(const y of [.17,.54,2.12,2.42])rod(solid,0x353432,x,h+y,z,1.69,.09)
      push(new T.ConeGeometry(1.81,.74,12),solid,0x47453f,x,h+2.96,z,1,1,1)
    }
    for(const s of [-1,1])for(let i=0;i<6;i++) {
      const h=r(6,15),x=s*r(33,43),z=-i*8.8
      rearBlocks.push([s,x,z,h,i])
      random();random()
    }
  }
  function roofDistant(x,h,z,w){
    for(const side of [-1,1])box(stone,0x4e4841,x,h+.51,z+side*2.26,w+.33,.28,5.2,side*.31)
    box(stone,0x55504b,x,h+1.26,z,w+.61,.27,.21)
  }
  function shops(){
    distantCity()
    house(-19.55,-35.5,0,7.82,3,'永順南貨店',null,true)
    ruin(-12.05,-35.72,0,7.14)
    house(-5.47,-35.31,0,6.03,2,'德昌米行','白米雜糧')
    ruin(6.19,-35.94,0,7.6)
    house(13.58,-35.48,0,7.12,3,'同興地貨行','同興地貨',true)
    house(20.42,-35.78,0,6.55,2,'祥記油坊')
    // Receding narrow central lilong with street-facing stone gate surround.
    records.zone='gate'
    for(const side of [-1,1]){
      box(brick,0x886d59,side*2.63,2.58,-42,.65,5.16,13.2)
      box(stone,0xd2bfa5,side*2.35,2.01,-35.05,.43,4.02,.38)
      box(stone,0xc6b69e,side*2.35,.33,-35.01,.63,.66,.49)
      box(stone,0xc6b69e,side*2.35,3.77,-35.02,.61,.25,.52)
      box(stone,0xb2a795,side*1.25,5.57,-35.1,2.79,.22,.59,0,0,-side*.25)
    }
    box(brick,0x907664,0,4.64,-35.36,5,.94,.66)
    box(stone,0xbca993,0,4.04,-35.09,5.33,.37,.64)
    box(stone,0xc0b299,0,5.17,-35.05,5.84,.18,.73)
    box(wood,0x4e4132,0,5.3,-35.12,6.26,.16,.83)
    plaque('安和里',0,4.68,-34.976,2.44,.64)
    records.zone=''
    house(-23.24,-4.18,PI/2,7.55,2,'恆記木器')
    ruin(-23.49,-11.59,PI/2,7.4)
    house(-23.31,-19.65,PI/2,8.74,2,'太和醬園','太和醬園')
    house(-23.15,-27.93,PI/2,7.82,3,'同泰布莊',null,true)
    house(23.1,-4.2,-PI/2,7.82,3,'大成糧行')
    house(23.32,-11.75,-PI/2,7.2,2,'茂源茶棧','茂源茶棧')
    ruin(23.45,-19.14,-PI/2,7.39)
    house(23.4,-27,-PI/2,8.34,3,'和泰南貨',null,true)
    for (const side of [-1,1]){
      box(stone,0x857d70,22.69*side,.044,-16.1,2.78,.12,32.16)
      for(let j=0;j<31;j++)box(stone,0x938777,21.31*side,.08,-.53-j*1.034,.29,.21,1.02,0,0,r(-.021,.022))
    }
  }

  function lines(){
    // Porcelain insulators and slack lines. All wires are opaque so their
    // silhouette remains stable against smoke and distant buildings.
    const poles=[[-20,-3,7.94],[-19.55,-21.26,8.06],[-10.53,-30.87,7.89],[9.98,-31.58,7.28],[19.37,-23.71,7.41],[20.06,-4.7,8.32]]
    const wireColor=0x272423
    for(let i=0;i<poles.length;i++){
      const [x,z,h]=poles[i],lean=r(-.39,.39)
      records.zone='pole'+i
      shadow(x,z,.56,.54,.84)
      const axis=i===2||i===3?PI/2:0
      local(x,0,z,axis,()=>{
        rod(wood,0x564737,0,h*.5,0,.112,h+.42,0,0,lean/h)
        for (let y of [h-.066,h-.7]){
          box(wood,0x4f4335,-lean*.47,y,0,2.18,.117,.125)
          for(const s of [-.96,-.49,.49,.96]){
            rod(solid,0x262320,-lean*.47+s,y+.12,0,.029,.22)
            rod(stone,0xd1d7c5,-lean*.47+s,y+.205,0,.079,.101)
            rod(stone,0xc1c5bc,-lean*.47+s,y+.267,0,.059,.04)
          }
          for(const s of [-1,1])box(solid,0x353332,-lean*.47+s*.33,y-.31,.01,.048,.84,.048,0,0,-s*.93)
        }
        if(i%2===1){
          beam(0x463e35,[0,h-1.1,0],[1.36,h-.97,0],.041,solid,true)
          rod(solid,0x413b33,1.36,h-1.16,0,.038,.42)
          push(new T.CylinderGeometry(.07,.27,.17,9),solid,0x504c42,1.36,h-1.41,0,1,1,1)
          rod(stone,0xdad3be,1.36,h-1.55,0,.099,.14)
        }
      })
      records.zone=''
      if(i>0) {
        const prev=poles[i-1]
        const offset1=(i-1===2||i-1===3)?PI/2:0
        for(let q=0;q<5;q++){
          const k=[-.95,-.5,.5,.95,-.52][q]
          const y=q===4?-.49:.19
          const droop=r(.8,1.62)
          let last
          for(let n=0;n<=16;n++){
            const t=n/16
            const a=(prev[0]+Math.cos(offset1)*k)*(1-t)+(x+Math.cos(axis)*k)*t
            const b=(prev[1]-Math.sin(offset1)*k)*(1-t)+(z-Math.sin(axis)*k)*t
            const p=[a,prev[2]*(1-t)+h*t-4*t*(1-t)*droop+y,b]
            if(last){
              records.wire={a:'pole'+(i-1),b:'pole'+i,t0:(n-1)/16,t1:n/16,head:last,tail:p}
              beam(wireColor,last,p,.022)
              records.wire=null
            }
            last=p
          }
        }
      }
    }
  }

  const hoop=new T.TorusGeometry(1,.051,5,24)
  const woodTones=[0x9c7954,0x7a6043,0x715439,0x8c6747,0x685238]
  function wheel(x,y,z,radius) {
    local(x,y,z,0,()=>{
      push(hoop,wood,0x6c4e34,0,0,0,radius,radius,radius*1.3)
      push(hoop,solid,0x38322d,0,0,0,radius*1.045,radius*1.045,radius*.8)
      rod(solid,0x443a31,0,0,0,radius*.155,.24,PI/2)
      for(let i=0;i<8;i++)box(wood,0x785839,0,0,0,.028,radius*1.97,.043,0,0,PI*i/8)
    })
  }
  function handcart(x,z,angle,fallen){
    records.zone='cart:'+x
    const y=fallen?.71:.48
    local(x,y,z,angle,()=>{
      rod(solid,0x332b22,0,0,0,.061,1.75,PI/2)
      for(const s of [-1,1]){
        wheel(0,0,s*.74,.46)
        box(wood,0x765636,.71,.08,.47*s,3.64,.106,.095,0,0,.053)
        box(wood,0x60482d,2.42,.186,.47*s,.41,.095,.094)
        for(const t of [-1,1])box(wood,0x4d3828,t*.88,.41,s*.54,.08,.55,.08)
        for(let i=0;i<2;i++)box(wood,0x8e6d50,0,.35+i*.18,s*.55,1.96,.149,.059)
      }
      for(let i=0;i<10;i++)box(wood,pick(woodTones),-.9+.2*i,.181,0,.185,.082,1.18)
      box(wood,0x745336,-.97,.33,0,.085,.29,1.16)
    },fallen?1.27:.075,fallen?-.12:-.067)
    shadow(x,z,2.18,1.37,.85)
    records.zone=''
  }
  function crate(x,y,z,angle,w=.93) {
    records.zone='crate:'+x
    local(x,y,z,angle,()=>{
      box(wood,0x55422c,0,w*.38,0,w*.99,w*.74,w*.78)
      for(const k of [-1,1]){
        for(let j=0;j<4;j++)box(wood,pick(woodTones),0,w*(.11+j*.18),k*w*.4,w,w*.16,.064)
        for(const t of [-1,1])box(wood,0x745438,w*.42*t,w*.394,k*w*.45,.105,w*.76,.053)
        box(wood,0x876645,0,w*.39,k*w*.455,w*.9,.09,.05,0,0,k*.62)
      }
      for(let i=0;i<4;i++)box(wood,pick(woodTones),0,w*.754,w*(i*.2-.3),w,.05,w*.19)
    })
    shadow(x,z,w*1.04,w*.86,.8)
    records.zone=''
  }
  function drum(x,z,fallen=false) {
    records.zone=(fallen?'barrel:':'drum:')+x
    local(x,fallen?.37:.47,z,r(-.42,.49),()=>{
      rod(stone,0x674739,0,0,0,.341,.932)
      for(const y of [-.463,-.163,.163,.463])rod(solid,0x3c322d,0,y,0,.353,.039)
      rod(solid,0x4a4640,.19,.49,0,.06,.04)
    },0,fallen?PI/2:0)
    shadow(x,z,.76,.63,.87)
    records.zone=''
  }
  function remnant(x,z,w,h,angle) {
    looseStructures.push({type:'wall',x,z,w,h,angle})
    local(x,0,z,angle,()=>{
      // Uneven broken ends and exposed bricks on the top course.
      const n=Math.ceil(w/.45)
      for (let i=0;i<n;i++){
        const u=(i+.5)/n-.5
        const t=.139*r(.87,1.08)
        box(brick,0x966852,u*w,t*.5,0,w/n+.001,t,.42)
        box(brick,pick(debris),u*w,t+.057,r(-.07,.07),w/n-.02,.145,.448,0,r(-.23,.23),r(-.15,.22))
      }
    })
    shadow(x,z,w*.79,.87,.84)
    block(x,z,w,.46+Math.abs(Math.sin(angle))*w,.277)
    rubble(x,z,w*.65,1.03,.23,42)
  }
  function wireHorse(x,z,yaw){
    records.zone='wire:'+x
    local(x,0,z,yaw,()=>{
      for(const side of [-1,1]) {
        for(const s of [-1,1]){
          box(wood,0x6b5039,side*.86,.49,0,.091,1.38,.105,s*.67)
          box(solid,0x352e28,side*.86,.49,s*.04,.138,.156,.14)
        }
        box(wood,0x8b6b48,0,.85,side*.329,2.78,.118,.103)
      }
      box(wood,0x604731,0,.5,0,2.63,.113,.127)
      for(let i=0;i<10;i++){
        push(hoop,solid,0x423b30,-1.33+.286*i,.64,.36,.325,.364,.119,-.11,1.41,.27)
      }
    })
    shadow(x,z,1.71,.89,.65)
    records.zone=''
  }
  function crater(x,z,w){
    shadow(x,z,w*1.97,w*1.59,.67)
    shadow(x,z,w,w*.73,.87)
    // Keep the centre at street level for AI foot placement. A low raised
    // broken rim shades the centre and gives it depth from upstairs.
    const ring=new T.RingGeometry(.27,1.23,30,3)
    const p=ring.attributes.position
    for (let i=0;i<=30;i++){
      const rough=.93+.07*Math.cos(i*PI*.6)+.082*Math.sin(i*PI/3*2)
      for(let j=0;j<=3;j++){
        const index=i+j*31
        const h=[.018,.093,.12,-.025][j]*rough*(1+.45*Math.sin(i*PI*.8))
        p.setXYZ(index,p.getX(index)*rough,p.getY(index)*rough,h)
      }
    }
    ring.computeVertexNormals()
    push(ring,stone,0x514239,x,0,z,w,w*.73,1,-PI/2)
    for(let j=0;j<31;j++){
      const a=j*2*PI/31
      const d=w*r(.74,1.25),s=r(.055,.2)
      push(rubbleGeo,stone,pick(debris),x+d*Math.cos(a),.034,z+d*Math.sin(a)*.73,s*.91,s*.61,s*1.25,0,a)
    }
  }
  function burning(x,y,z,size){
    heat.push([x,y+size*.74,z,(size*3.18)**2])
    shadow(x,z,size*2.5,size*2.2,.91)
    shadow(x,z,size*2.13,size*1.92,.68,'223,89,15')
    burn(x,y,z,size)
  }

  function paving(){
    // Broken courses of paving show through the ash at the market edges.
    const pavers=paper(1024,512)
    for(let i=0;i<24;i++)for(let j=-1;j<25;j++){
      const v=i/24,u=(j+(i%2)*.5)/24
      const x=u*1024,y=v*512
      const n=Math.round(r(104,154))
      pavers.fillStyle='rgb('+n+','+(n-2)+','+(n-6)+')'
      pavers.fillRect(x+.5,y+.5,41.55,20.35)
      pavers.fillStyle='rgba(23,18,13,.39)'
      pavers.fillRect(x,y+19.4,42.66,2.1)
      pavers.fillStyle='rgba(249,241,223,.57)'
      pavers.fillRect(x+.8,y+1.3,40.5,1.4)
    }
    dapple(pavers,.91)
    // Blend the pavers into the terrain shading. A flat secondary surface
    // caused flicker across exposed road cuts at shallow aiming angles.
    earth.userData.paving=mapOf(pavers)
    const place=(x,z,w,d)=>{
      random();random()
      for(const side of [-1,1]){
        const count=Math.ceil(w/1.3)
        for(let j=0;j<count;j++){
          const u=x+w*((j+.5)/count-.5),v=z+side*(d*.5+.061)
          if(random()<.31)continue
          box(stone,0x9b8f7e,u,.022,v,w/count-.027,r(.045,.112),.17,0,r(-.031,.031),r(-.04,.04))
          shadow(u,v,w/count,.57,.6)
        }
      }
      for(let i=0;i<94;i++) {
        const u=x+w*r(-.5,.5),v=z+d*r(-.53,.53)
        shadow(u,v,r(.3,1.7),r(.1,.65),r(.15,.53))
      }
    }
    place(0,-30.59,42.74,4.67)
    place(0,-3.2,42.74,3.5)
    // Layer a darker pair of tracks where carts crossed the street.
    for(const z of [5.89,7.27,20.55,21.87]){
      dirt.lineCap='round'
      for(const w of [1.8,3.2,8.1]){
        dirt.strokeStyle='rgba(46,35,27,.17)'
        dirt.lineWidth=w
        dirt.beginPath()
        dirt.moveTo(146,(z+1.15)*16)
        dirt.bezierCurveTo(338,(z-1)*16,618,(z+.65)*16,922,(z-.11)*16)
        dirt.stroke()
      }
    }
  }

  function ruinsDetail(){
    // A boarded gate at the back of the lilong gives the alley a visible
    // endpoint beyond the entrance and leaves both sidewalks in shadow.
    box(brick,0x7c6b5c,0,2.56,-47,6.25,5.13,.73)
    box(wood,0x302921,0,1.87,-46.44,2.84,3.74,.51)
    for(let i=0;i<8;i++)box(wood,pick(woodTones),-1.18+i*.334,1.83,-46.14,.321,3.64,.121)
    for(const s of [-1,1]){
      box(wood,0x514438,0,1.78,-46.02,3.5,.181,.094,0,0,s*.68)
      box(stone,0x827365,s*1.55,1.96,-46.03,.34,3.92,.43)
    }
    box(stone,0x978876,0,4.06,-46.03,4.07,.36,.55)
    // Salvaged timber, leaning shutters, and fallen rafters around the two
    // collapsed houses. Keep them behind the spawn line.
    for(const [x,z,k] of [[-12.21,-35.3,-1],[6.22,-35.36,1]]){
      records.zone=k<0?'westRear':'eastRear'
      for(let j=0;j<7;j++){
        const side=pick([-1,1])
        const x0=x+side*r(1.9,3.1), y0=r(2.25,5.71),x1=x0-side*r(.7,3.6)
        beam(pick(sooted),[x0,y0,z-r(.22,2.5)],[x1,.075,z+r(1,2.4)],r(.105,.262),wood)
      }
      for(let i=0;i<5;i++)box(wood,pick(woodTones),x+k*(2.1+.16*i),1.54,z+.42,.155,3.2,.09,-.43,0,-k*.22)
      for(const y of [.71,2.24])box(wood,0x61513f,x+k*(2.38+.22*(y-1.5)),y,z+.48-.45*(y-1.5),.91,.094,.081,-.43,0,-k*.22)
      for(const side of [-1,1]){
        for(let j=0;j<9;j++){
          box(brick,0x685445,x+side*r(2.8,3.45),r(1.3,3.1),z+r(.1,.44),.21,.14,.28,r(-.14,.03),r(-.16,.21),r(-.33,.29))
        }
      }
    }
    records.zone=''
    // Torn, oil-stained fabric hanging from two damaged market booths.
    const linen=material(dust,1.35,{side:T.DoubleSide})
    function booth(x,z,yaw,damage){
      local(x,0,z,yaw,()=>{
        const roof=detachable('awning',()=>{
          // The ten timber supports are now separate falling bodies. Retain
          // their UV offsets so detailing elsewhere keeps the district seed.
          for(let j=0;j<20;j++)random()
          const geo=new T.PlaneGeometry(3.23,2.02,32,9)
          const p=geo.attributes.position
          for(let j=0;j<p.count;j++){
            const u=p.getX(j),v=p.getY(j)
            const ripple=Math.sin(u*11)*.047+Math.sin(u*4.2+.9*v)*.038
            const tear=v<-.99?r(0,.22)+(u<-.29&&u>-.69?r(.12,.51):0):0
            const drop=(1-v)*damage*(.5-u*.31)
            p.setXYZ(j,u,2.61+v*.35+ripple-tear-drop,-v*.946-tear*.18)
          }
          geo.computeVertexNormals()
          push(geo,linen,damage>.1?0x7c4433:0xaca07c,0,0,0,1,1,1)
        })
        Object.assign(roof,{x,z,yaw})
        for(let j=0;j<5;j++)box(wood,pick(woodTones),0,.78,(j-2)*.258,2.72,.091,.24)
        for(const s of [-1,1])box(wood,0x654733,s*1.13,.385,0,.168,.77,1.16)
      })
      shadow(x,z,2.31,1.78,.77)
      block(x,z,2.76,1.39,.827)
    }
    booth(-19.84,-26.31,.069,.16)
    booth(19.74,-13.95,-.126,.011)
  }

  // Broken masonry exposes the darker core of the brick and throws sharp
  // chips outwards. A shared cutout map keeps these marks at one draw call.
  function impactDamage(){
    const hit=paper(256,256)
    hit.translate(128,128)
    const circle=(radius,tint,noise)=>{
      hit.fillStyle=tint
      hit.beginPath()
      for(let j=0;j<32;j++){
        const a=j*PI/16,d=radius*r(1-noise,1+noise)
        hit.lineTo(Math.cos(a)*d,Math.sin(a)*d)
      }
      hit.closePath()
      hit.fill()
    }
    for(let j=0;j<13;j++){
      hit.save()
      hit.rotate(r(0,PI*2))
      hit.strokeStyle='#231d19'
      hit.lineWidth=r(1.8,4)
      hit.beginPath()
      hit.moveTo(0,0)
      for(let x=19;x<=r(70,125);x+=12)hit.lineTo(x,r(-8,7))
      hit.stroke()
      hit.restore()
    }
    circle(68,'#473831',.58)
    circle(54,'#d3b492',.48)
    circle(48,'#332b27',.35)
    circle(37,'#171515',.37)
    for(let i=0;i<125;i++){
      const a=r(0,PI*2),d=r(42,114)
      hit.fillStyle=pick(['#15110e','#e6d5bd','#68503d'])
      hit.fillRect(d*Math.cos(a),d*Math.sin(a),r(2,11),r(1.5,7))
    }
    const mark=material(hit,null,{alphaTest:.45})
    for(const [x,z,a,w] of [
      [-19.55,-35.5,0,7.82],[-5.47,-35.31,0,6.03],[13.58,-35.48,0,7.12],[20.42,-35.78,0,6.55],
      [-23.24,-4.18,PI/2,7.55],[-23.31,-19.65,PI/2,8.74],[-23.15,-27.93,PI/2,7.82],
      [23.1,-4.2,-PI/2,7.82],[23.32,-11.75,-PI/2,7.2],[23.4,-27,-PI/2,8.34]
    ]){
      records.mount20='chip'
      local(x,0,z,a,()=>{
        const y=r(.68,1.26),s=pick([-1,1])
        for(let i=0;i<12;i++){
          const u=(i/12-.5)*(w-1.64)*s
          const scale=r(.11,.39)
          push(square,mark,0xffffff,u,y+i*.067+r(-.27,.24),.228,scale,scale,1,0,0,r(-PI,PI))
        }
        if (random()>.59) return
        const center=s*(w>7 ? w/6 : 0),cy=r(4.58,5.91),extent=r(.62,1.52)
        push(square,mark,0xb79e88,center,cy,.015,extent,extent*1.38,1,0,0,r(-.93,.79))
        for(let i=0;i<7;i++){
          const d=r(.11,.36)
          push(square,mark,0xb79e88,center+r(-.69,.69),r(4.12,6.52),.017+i*.0004,d,d,1,0,0,r(-PI,PI))
        }
      })
      records.mount20=null
    }
    // Smouldering splinters around the fires, lit independently of the sun.
    for(const [x,,z,size2] of heat){
      const s=Math.sqrt(size2)/3.18
      for(let j=0;j<31;j++){
        const u=x+r(-s,s),v=z+r(-s*.71,s*.71)
        const h=r(-.044,.023)
        const yaw=r(0,PI)
        box(wood,pick(sooted),u,h+.03,v,r(.09,.42),.097,.105,0,yaw)
        box(glow,pick([0xf64312,0xf88619,0xd83709]),u,h+.079,v,r(.037,.13),.018,.048,0,yaw)
      }
    }
  }

  // Worn sheet metal, black enamel and glass for light commercial vehicles.
  // The cargo truck is a generic pre-war type, not a named military vehicle.
  const enamel=new T.MeshStandardMaterial({map:stone.map,vertexColors:true,metalness:.09,roughness:.64,emissive:0x11130f})
  const rolled=new T.MeshStandardMaterial({map:wood.map,vertexColors:true,metalness:.37,roughness:.55,emissive:0x0e0d0c})
  const lens=new T.MeshStandardMaterial({vertexColors:true,metalness:.04,roughness:.24,emissive:0x222629})
  const rimPost=new T.CylinderGeometry(1,1,1,26)
  const orb=new T.SphereGeometry(1,14,10)
  function roundBox(m,c,x,y,z,w,h,d,radius,rx=0,ry=0,rz=0){
    // Construct a rounded panel with flat central faces, four samples per
    // edge, and independent radii on all eight corners.
    const g=new T.BoxGeometry(1,1,1,5,5,5)
    const p=g.attributes.position
    const rad=Math.min(w*.45,h*.45,d*.45,radius)
    for(let i=0;i<p.count;i++){
      const a=pos.fromBufferAttribute(p,i)
      const dx=Math.max(-1,Math.min(1,a.x*10)),dy=Math.max(-1,Math.min(1,a.y*10)),dz=Math.max(-1,Math.min(1,a.z*10))
      normal.set(a.x-dx*.1,a.y-dy*.1,a.z-dz*.1).normalize()
      p.setXYZ(i,dx*(w*.5-rad)+normal.x*rad,dy*(h*.5-rad)+normal.y*rad,dz*(d*.5-rad)+normal.z*rad)
      g.attributes.normal.setXYZ(i,normal.x,normal.y,normal.z)
    }
    push(g,m,c,x,y,z,1,1,1,rx,ry,rz)
  }
  function lorry(){
    const body=0x899883,rust=0x804a35,trim=0xc0ab86,metal=0x544f46
    const rubber=new T.TorusGeometry(.312,.103,11,31)
    const hubRing=new T.TorusGeometry(.2,.026,6,26)
    const surround=new T.TorusGeometry(.118,.017,7,24)
    const wing=new T.CylinderGeometry(.527,.527,.39,24,1,true,-1.32,2.64)
    wing.applyMatrix4(new M().makeBasis(new V(0,0,1),new V(1,0,0),new V(0,1,0)))
    const fender=new T.TorusGeometry(.526,.028,6,26,2.64)
    function axle(x,z,side){
      // Wheels, inner steel rims, dust caps, lug nuts and transverse treads.
      local(x,.418,z,side*PI/2,()=>{
        push(rubber,stone,0x282927,0,0,0,1,1,1.28)
        for(let j=0;j<34;j++){
          const a=j*PI/17
          box(solid,0x2a2824,.411*Math.cos(a),.411*Math.sin(a),0,.015,.043,.128,.17,0,a)
        }
        push(hubRing,rolled,0xa59273,0,0,.065,1,1,1)
        push(rimPost,enamel,body,0,0,0,.224,.163,.224,PI/2)
        push(orb,rolled,0x938773,0,0,.101,.077,.077,.049)
        for(let j=0;j<6;j++){
          const a=j*PI/3
          rod(solid,0x191c19,.147*Math.cos(a),.147*Math.sin(a),.081,.03,.008,PI/2)
          rod(rolled,0xbaa27c,.096*Math.cos(a),.096*Math.sin(a),.093,.016,.032,PI/2)
        }
      })
      if(z>0){
        push(wing,enamel,metal,x,.419,z,1,1,1)
        push(fender,rolled,0x4a4945,x+side*.19,.419,z,1,1,1,0,PI/2,.25)
      }
    }
    local(-4.07,-.055,-19.33,-1.067,()=>{
      for(const z of [-1.32,1.31])rod(rolled,0x39362f,0,.418,z,.062,1.68,0,0,PI/2)
      box(solid,0x292824,0,.496,-.03,1.16,.22,4.09)
      for(const s of [-1,1]){
        box(rolled,0x483c32,.59*s,.57,-.03,.11,.19,4.19)
        for(const z of [-1.32,1.31])axle(s*.762,z,s)
        box(rolled,0x4e4b44,s*.84,.53,.086,.273,.076,1.52)
        for(let j=0;j<6;j++)box(rolled,0x716453,s*.84,.575,-.51+j*.21,.25,.018,.039)
      }
      roundBox(enamel,body,0,.946,.18,1.54,.721,1.23,.118)
      roundBox(enamel,body,0,1.063,1.32,1.21,.648,1.18,.131)
      box(rolled,0x847e6b,0,1.389,1.36,.032,.02,1.02)
      roundBox(rolled,0x776d59,0,1.064,1.915,1.184,.727,.113,.071)
      roundBox(solid,0x141611,0,1.055,1.977,1.064,.609,.021,.009)
      for(let i=-17;i<=17;i++)box(rolled,trim,.029*i,1.06,1.993,.011,.578-.003*Math.abs(i),.023)
      rod(rolled,trim,0,1.439,1.876,.048,.071)
      push(orb,enamel,0x753a29,0,1.22,2.015,.073,.05,.029)
      roundBox(rolled,metal,0,.526,2.087,1.99,.167,.127,.04,0,.023,-.036)
      for(const s of [-1,1]){
        const u=s*.694
        box(rolled,0x47473f,u,.505,1.994,.088,.092,.31)
        for(let j=0;j<11;j++)box(rolled,0x352e22,s*.611,1.17,.963+j*.067,.028,.239,.022,-.19)
        push(orb,enamel,0x534437,u,1.127,1.751,.144,.144,.142)
        push(surround,rolled,trim,u,1.127,1.842,1,1,1)
        push(orb,lens,s<0?0xb9a883:0x615e50,u,1.127,1.846,.115,.115,.035)
        rod(rolled,0x47453d,u,1.014,1.757,.025,.207)
        // Window uprights, dented door skin, grab handles and wing mirrors.
        box(enamel,body,.735*s,1.576,.676,.087,.751,.094,-.177)
        box(enamel,body,.737*s,1.561,-.337,.091,.81,.107)
        box(enamel,0x465142,.78*s,.956,.178,.042,.674,.86)
        box(enamel,body,.804*s,.95,.178,.047,.641,.831)
        box(rolled,trim,.826*s,1.192,-.117,.032,.027,.166)
        box(rolled,0x433f35,.781*s,1.327,.162,.037,.042,.963)
        box(rolled,0x3c3c33,.764*s,1.574,.47,.056,.525,.024)
        box(lens,s>0?0x292927:0x434848,.746*s,1.577,.026,.014,.501,.826)
        box(lens,0x595b56,.746*s,1.59,.551,.016,.536,.131)
        beam(0x393731,[s*.792,1.322,.588],[s*.981,1.622,.655],.014,rolled,true)
        push(orb,rolled,trim,s*.988,1.642,.666,.067,.088,.034)
        for(let j=0;j<20;j++)box(stone,pick([rust,0x534231,0x817461]),s*.833,r(.67,.83),r(-.21,.55),.012,r(.015,.08),r(.014,.065))
      }
      box(lens,0x53585b,0,1.57,.683,1.389,.542,.016,-.179)
      box(lens,0x202526,0,1.56,-.362,1.393,.538,.026)
      box(rolled,0x45443f,0,1.577,.71,.034,.604,.037,-.179)
      for(const s of [-1,1])box(rolled,0x282c25,s*.352,1.61,.729,.019,.328,.015,-.179,0,.561)
      roundBox(enamel,0x515648,0,1.929,.138,1.684,.191,1.314,.092,.021)
      box(enamel,metal,0,1.869,.799,1.678,.074,.296,.096)
      // Timber-sided cargo bed, lashing rails and loose sacks of rice.
      box(wood,0x6c513a,0,.896,-1.296,1.91,.112,1.821)
      for(let j=0;j<11;j++)box(wood,pick(woodTones),-.852+j*.169,.974,-1.29,.155,.052,1.807)
      for(const s of [-1,1]){
        for(let j=0;j<4;j++){
          box(wood,pick(woodTones),s*.936,1.099+j*.132,-1.29,.062,.113,1.818)
          box(wood,pick(woodTones),0,1.099+j*.132,-1.309+s*.86,1.786,.113,.055)
        }
        for(let j=0;j<4;j++){
          const z=-2.119+j*.547
          box(rolled,metal,s*.97,1.239,z,.059,.735,.073)
          for(let k=0;k<3;k++)rod(rolled,trim,s*1.002,1.095+k*.191,z,.015,.015,0,0,PI*.5)
        }
        for(const z of [-2.137,-.48])rod(wood,0xbaa27a,s*.891,1.553,z,.027,.263)
        for(let j=0;j<2;j++)sack(s*.417,1.17,-1.65+j*.71,.8,.363,.61,r(-.1,.1))
      }
      sack(.16,1.51,-1.13,.89,.399,.54,.52)
      sack(-.44,1.48,-1.81,.89,.371,.54,-.31)
      local(1.01,1.29,-1.31,PI/2,()=>plaque('德昌米行',0,0,0,1.21,.306,false,.018))
    })
    shadow(-4.06,-19.29,3.59,2.21,.89)
    shadow(-3.94,-19.29,2.91,1.68,.91)
    block(-5.34,-18.63,2.33,2.03,1.39)
    block(-4.09,-19.35,1.62,1.92,1.98)
    block(-2.83,-19.95,2.09,2.31,1.55)
  }

  const bag=new T.SphereGeometry(1,14,9)
  const bp=bag.attributes.position
  for(let i=0;i<bp.count;i++){
    const u=bp.getX(i),v=bp.getY(i),w=bp.getZ(i)
    const n=(x,e)=>Math.sign(x)*Math.pow(Math.abs(x),e)
    bp.setXYZ(i,.52*n(u,.6),n(v,.63)*(.53-u*u*.25)+Math.cos(11*u+w*3)*.035,n(w,.58)*(.52-u*u*.044))
  }
  bag.computeVertexNormals()
  function sack(x,y,z,w,h,d,angle=0){
    const c=pick([0xb8a57f,0x877861,0x9c8b71,0xb9aa92,0xaea188])
    if(jute!==stone){
      // The old fallback material consumes two UV random offsets per item.
      // Keep all subsequent geometry identical with or without loaded maps.
      const pale=new T.Color(c).multiply(new T.Color(0xc7daeb))
      push(bag,jute,pale,x,y,z,w,h,d,r(-.13,.13),angle,r(-.092,.092))
      random();random()
    }else push(bag,stone,c,x,y,z,w,h,d,r(-.13,.13),angle,r(-.092,.092))
  }

  const granite=0xc5baa4,sandstone=0xada18b,slate=0x626460,iron=0x434440
  const moulding=new T.TorusGeometry(1,.108,6,22)
  function arch(x,y,z,rx,ry,depth,c=granite,wide=.12){
    let last
    for(let j=0;j<=22;j++){
      const a=j*PI/22,u=rx*Math.cos(a),v=ry*Math.sin(a)
      if(last){
        const len=Math.hypot(u-last[0],v-last[1])
        box(stone,c,x+(u+last[0])/2,y+(v+last[1])/2,z,len+.035,wide,depth,0,0,Math.atan2(v-last[1],u-last[0]))
      }
      last=[u,v]
    }
  }
  function rosette(x,y,z,s){
    push(moulding,stone,granite,x,y,z,s,s,s)
    for(let j=0;j<8;j++){
      const a=j*PI/4
      push(orb,stone,sandstone,x+.47*s*Math.cos(a),y+.47*s*Math.sin(a),z,s*.35,s*.164,s*.18,0,0,a)
    }
    push(orb,stone,granite,x,y,z,s*.267,s*.267,s*.234)
  }
  function gate(){
    // Relief on the central lane gate. Stacked architraves, fluted jambs,
    // stepped red-brick shoulders and a radiating stone fan above the name.
    local(0,0,-34.63,0,()=>{
      const cutStone=0xd0c9b5,brickRed=0xa65d48
      for(const s of [-1,1]){
        const x=s*2.378
        box(brick,brickRed,x,2.63,-.3,.84,5.26,.56)
        box(stone,granite,x,2.03,.036,.67,4.02,.306)
        for(const u of [-.216,.216]){
          rod(stone,cutStone,x+u,2.06,.188,.087,3.22)
          for(const v of [.524,3.619])rod(stone,granite,x+u,v,.189,.119,.141)
        }
        box(stone,sandstone,x,2.09,.191,.201,2.19,.034)
        box(stone,cutStone,x,2.09,.214,.124,2.034,.037)
        for(const y of [.41,3.72,3.85,4.06,5.13])box(stone,granite,x,y,.076,.87,.106,.559)
        box(stone,granite,x,.214,.063,.85,.398,.586)
        box(stone,sandstone,x,4.59,-.018,.747,1.056,.392)
        box(stone,granite,x,4.52,.196,.567,.682,.074)
        rosette(x,4.562,.263,.226)
        box(stone,sandstone,x,5.254,.076,.649,.315,.544)
        push(orb,stone,cutStone,x,5.626,.084,.221,.255,.221)
        for(let j=0;j<6;j++){
          const w=1.1-j*.16
          box(brick,brickRed,s*(2.1-w*.5),5.27+j*.137,-.303,w,.16,.328)
          box(stone,granite,s*(2.1-w*.5),5.356+j*.137,-.291,w+.042,.047,.408)
        }
        for(let j=0;j<5;j++){
          const a=j*.276+.083
          beam(cutStone,[s*.36*Math.cos(a),5.42+.31*Math.sin(a),.032],
            [s*1.355*Math.cos(a),5.42+.985*Math.sin(a),.032],.059,stone)
        }
        box(stone,sandstone,s*1.617,4.594,-.067,.544,.883,.225)
        box(stone,granite,s*1.617,4.63,.096,.431,.578,.155)
        rosette(s*1.617,4.632,.185,.167)
        for(let j=0;j<10;j++)box(stone,granite,s*(j+.5)*.194,3.814,.058,.104,.163,.203)
        // Pressed iron double doors held open just inside the gate.
        local(s*1.914,0,-.63,-s*.128,()=>{
          box(wood,0x39372f,0,1.761,-1.02,.126,3.52,2.051)
          for(const y of [.34,1.58,3.17])box(rolled,0x635843,-.079*s,y,-1.01,.081,.088,1.95)
          for(let n=0;n<5;n++)for(let j=0;j<4;j++)rod(rolled,0xb3935c,-s*.093,.45+n*.64,-.23-j*.51,.035,.052,0,0,PI/2)
        })
      }
      box(stone,cutStone,0,3.931,.032,4.899,.188,.384)
      box(stone,granite,0,4.108,.046,4.899,.131,.476)
      box(stone,sandstone,0,5.109,.046,4.899,.104,.476)
      box(stone,granite,0,5.204,.029,4.971,.088,.542)
      box(stone,sandstone,0,5.331,.106,3.771,.207,.497)
      // Solid fan tympanum with individually capped voussoirs.
      for(let i=0;i<=22;i++){
        const u=i/11-1,h=Math.sqrt(1-u*u)*1.17
        box(brick,0x874f40,1.53*u,5.392+h*.5,-.199,.153,h+.073,.315)
      }
      arch(0,5.422,-.069,1.628,1.223,.532,cutStone,.197)
      arch(0,5.422,.139,1.383,1.039,.174,granite,.095)
      box(stone,granite,0,6.622,.127,.31,.411,.309)
      box(stone,sandstone,0,6.844,.113,.416,.075,.414)
      rosette(0,5.423,.176,.365)
      box(wood,0x2e302e,0,4.631,-.312,2.565,.836,.039)
      box(stone,cutStone,0,5.008,-.195,2.834,.072,.214)
      for(let i=0;i<10;i++)box(stone,granite,0,3.234,-1.8-i*1.08,4.622,.209,.199)
    })
    records.zone='gate'
    // Masonry strips behind the gates to break up the deep sightline.
    for(const s of [-1,1])for(let i=0;i<5;i++){
      box(brick,0x946d52,s*2.117,2.32,-37.11-i*2.11,.34,4.641,.453)
      box(stone,granite,s*2.117,3.822,-37.11-i*2.11,.43,.098,.588)
      box(stone,granite,s*2.117,.42,-37.11-i*2.11,.44,.828,.511)
    }
    records.zone=''
  }

  function shopDetails(){
    const soot=paper(512,256)
    const fade=soot.createLinearGradient(0,0,0,256)
    fade.addColorStop(0,'rgba(22,20,19,.76)')
    fade.addColorStop(.12,'rgba(25,21,17,.43)')
    fade.addColorStop(.6,'rgba(41,35,26,.1)')
    fade.addColorStop(1,'rgba(53,39,25,0)')
    soot.fillStyle=fade
    soot.fillRect(0,0,512,256)
    for(let i=0;i<129;i++){
      soot.fillStyle='rgba(20,18,16,'+r(.03,.26)+')'
      soot.fillRect(r(0,512),0,r(.4,3.3),r(13,201))
    }
    const streaks=material(soot,null,{transparent:true,depthWrite:false})
    const fluted=new T.CylinderGeometry(.062,.062,1,5,1,true,0,PI)
    const medallion=new T.CylinderGeometry(.083,.083,.064,10)
    const bands=[0x9a5a45,0xa05e45,0x946554,0x795b50,0x995442]
    for(const [id,{x,z,yaw,w,floors,balcony,ruined}] of facades.entries()){
      if(ruined)continue
      const h=3.65+(floors-1)*3.15, slope=.315, mortar=0x9b9488
      local(x,0,z,yaw,()=>{
        const section=Math.max(2,Math.round(w/2.6))
        // Hand-laid baked clay barrel tiles, drip edges and rolled ridge.
        const count=Math.ceil(w/.188)
        for(let j=0;j<=count;j++){
          const u=(j/count-.5)*w
          const c=pick([0x555753,0x504c44,0x6c6963,0x5b5a56,0x615d59])
          push(fluted,stone,c,u,h+.851,-1.624,1.34,4.6,1.34,PI/2+slope,0,0)
          push(medallion,stone,slate,u,h+.091,.614,1,1,1,PI/2+slope)
          if(j%2)box(wood,0x594030,u,h-.154,.101,.115,.091,1.13,slope)
        }
        for(let j=0;j<21;j++){
          rod(stone,slate,-w*.5+j*w/20,h+1.719,-3.725,.149,w/20+.026,0,0,PI/2)
        }
        for(const s of [-1,1]){
          const u=s*(w*.5-.169)
          box(brick,0x805445,u,h-.022,.226,.396,.612,.407)
          box(stone,granite,u,h+.298,.196,.481,.114,.573)
          for(const y of [1.16,2.611,3.831,h-.521])box(stone,granite,u,y,.155,.473,.106,.284)
          for(let j=0;j<Math.floor(h/.319);j++) {
            const v=j*.319+.143
            box(brick,pick(bands),u-s*.202,v,.075,j%2?.341:.529,.171,.091)
          }
          box(stone,granite,u,.907,.168,.485,.153,.232)
          box(stone,granite,u,3.171,.126,.442,.843,.203)
          rosette(u,3.231,.269,.144)
        }
        for(let j=0;j<floors-1;j++){
          const v=5.24+j*3.15
          records.virtual20=true
          push(square,streaks,0xffffff,0,v+.583,.019,w-.472,1.811,1)
          records.virtual20=false
          for(let i=0;i<section;i++){
            const u=w*((i+.5)/section-.5)
            // Arched brick lintel with keystone, sill brackets and mouldings.
            for(let k=-6;k<=6;k++){
              const a=k*.102
              const px=u+1.376*Math.sin(a),py=v+1.174+.207*(Math.cos(a*2.25))
              box(stone,k===0?granite:pick(bands),px,py,.079,.153,k===0?.301:.172,.195,0,0,-a*.563)
            }
            for(const s of [-1,1]){
              box(stone,granite,u+s*.771,v,.063,.086,1.989,.14)
              box(stone,mortar,u+s*.488,v-1.132,.132,.193,.213,.177,.105)
              box(wood,0x4a443c,u+s*.311,v,.129,.029,1.857,.038)
            }
            box(stone,granite,u,v-.989,.096,1.782,.057,.309)
            if (j>0||!balcony)box(brick,0x985b48,u,v-1.36,.019,1.412,.137,.09)
          }
        }
        box(wood,0x554630,0,h-.209,.451,w+.171,.131,.159)
        box(stone,granite,0,h-.451,.075,w+.14,.071,.322)
        box(stone,granite,0,3.522,.16,w-.329,.088,.398)
        box(stone,sandstone,0,2.761,.278,w-.517,.089,.441)
        for(let j=0;j<Math.floor(w/.254);j++)box(stone,granite,-w*.5+.223+j*.254,h-.36,.173,.126,.137,.188)
        for(let i=0;i<Math.floor(w/.53);i++){
          const u=-w/2+.35+i*.53
          for(const v of [2.397,2.632])box(wood,0x4b3a2e,u,v,.249,.536,.046,.075)
          box(wood,0x514435,u,2.518,.259,.057,.276,.056)
        }
        records.virtual20=true
        push(square,streaks,0xdacaad,0,2.243,.221,w-.91,1.041,1)
        records.virtual20=false
        const awning=id===0||id===2||id===5||id===7
        if(awning){
          const depth=1.044,span=w-.756
          for(let j=0;j<18;j++){
            const u=span*((j+.5)/18-.5),stripe=pick([0x814f43,0x7d4136,0x755343])
            const c=(id%2)?(j%3===1?0xada085:0x5b675b):(j%4===0?0x9d8765:stripe)
            const tilt=.308+r(-.026,.012)
            if(id===7){random();random()}
            else box(stone,c,u,2.558,.725,span/18+.01,.041,depth+.452,tilt)
            if (random()>.079){
              const hh=r(.178,.32)
              if(id===7){random();random()}
              else box(stone,c,u,2.236,1.395,span/18+.008,hh,.033,.073)
            }
          }
          for(const s of [-1,1])box(wood,0x48382d,s*(span*.5-.23),2.11,.764,.068,.062,1.394,-.283)
        }
        // Brass gas lamps beneath the lintel, switched off in the deserted market.
        for(const s of [-1,1]){
          const u=s*(w*.5-.596)
          rod(rolled,iron,u,3.372,.434,.029,.641,PI/2)
          push(new T.ConeGeometry(.189,.147,10),rolled,iron,u,3.219,.736,1,1,1)
          push(orb,lens,0x97876c,u,3.056,.736,.092,.132,.092)
          rod(rolled,iron,u,2.941,.736,.092,.041)
        }
      })
    }
  }

  // A damaged passenger rickshaw with a folded fabric hood, sprung frame,
  // padded two-colour seat and wooden shafts resting on the street.
  function rickshaw(){
    const x=11.59,z=-15.36
    records.zone='chair:'+x
    const rim=new T.TorusGeometry(.511,.024,7,34)
    const tire=new T.TorusGeometry(.546,.036,8,38)
    const black=0x242521,umber=0x5b3727,red=0x892d21
    const canvas=material(dust,1.01,{side:T.DoubleSide})
    local(x,0,z,-.91,()=>{
      rod(rolled,0x372f25,0,.581,0,.038,1.62,0,0,PI/2)
      for(const s of [-1,1]){
        local(.716*s,.581,0,PI/2,()=>{
          push(tire,stone,black,0,0,0,1,1,1)
          push(rim,rolled,0xb3916f,0,0,0,1,1,1)
          rod(rolled,0x4c4033,0,0,0,.062,.241,PI/2)
          for(let j=0;j<36;j++){
            const a=j*PI/18
            beam(0x9d8c77,[0,0,j%2?.074:-.074],[.51*Math.cos(a),.51*Math.sin(a),0],.009,rolled)
          }
          for(let i=0;i<14;i++){
            const a=(i-6.5)*.154
            box(enamel,black,.618*Math.sin(a),.618*Math.cos(a),-.047*s,.101,.025,.164,0,0,-a)
          }
        })
        // Flat leaf spring and brass handle ferrules.
        for(let j=0;j<6;j++){
          const a=j/5-.5
          box(rolled,0x413a32,s*.542,.631+.45*a*a,a*.97,.061,.048,.235,-.83*a)
        }
        beam(umber,[s*.517,.614,-.471],[s*.394,.047,2.393],.036,wood,true)
        beam(0x43322a,[s*.394,.047,2.397],[s*.394,.078,2.668],.044,wood,true)
        beam(0xb3945d,[s*.396,.055,2.359],[s*.394,.047,2.409],.053,rolled,true)
        box(enamel,red,s*.496,.916,-.096,.078,.361,.675)
        roundBox(wood,umber,s*.508,1.096,-.062,.094,.083,.772,.034)
        box(wood,umber,s*.392,.543,.594,.069,.411,.083,.315)
        for(let j=0;j<4;j++){
          const q=j/3
          beam(0xaa8767,[s*.539,.978,.023],[s*.541,1.298+.652*q,-.84+.36*q],.016,rolled,true)
        }
      }
      box(wood,black,0,.758,-.039,1.033,.233,.909)
      roundBox(enamel,red,0,.911,-.019,.901,.171,.581,.072)
      roundBox(enamel,red,0,1.172,-.421,.975,.697,.159,.059,-.182)
      roundBox(wood,black,0,1.142,-.514,1.069,.768,.101,.047,-.191)
      box(wood,0x492d20,0,.46,.417,.81,.44,.063,-.17)
      box(wood,0x49382c,0,.304,.637,.991,.071,.453,.043)
      for(let i=0;i<7;i++)box(wood,0x7c6046,(i-3)*.131,.349,.645,.048,.019,.411)
      // Torn roof canvas with a bent right edge.
      const g=new T.PlaneGeometry(1.14,1.43,22,19)
      const p=g.attributes.position
      for(let i=0;i<p.count;i++){
        const u=p.getX(i),a=(p.getY(i)/1.43+.5)*2.09
        const ridge=.019*Math.sin(a*15)+.022*Math.cos(u*19)
        const droop=Math.max(0,u+.16)*.54
        p.setXYZ(i,u,1.343+(.668+ridge)*Math.sin(a)-droop*(a*.39),-.156-(.668+ridge)*Math.cos(a)-droop*.423)
      }
      g.computeVertexNormals()
      push(g,canvas,0x443831,0,0,0,1,1,1)
      box(wood,0x504331,0,1.326,-.816,1.108,.052,.053)
    })
    shadow(x,z,1.76,1.26,.87)
    records.zone=''
  }

  function battlefield(){
    const grout=[0x958877,0x9c8b73,0x767364,0x7b6b5b,0x938571]
    function sandbagLine(x,z,yaw,n,levels){
      const w=.827*n
      records.zone='bags:'+x
      records.bag=0
      local(x,0,z,yaw,()=>{
        for(let j=0;j<levels;j++){
          const count=n-j%2
          for(let i=0;i<count;i++){
            if(i===count-1&&j===levels-1&&n>3)continue
            const u=(i-(count-1)*.5)*.824
            const h=.137+.234*j
            const v=.086*Math.sin(i+j*.93)-.033*j
            records.bag++
            sack(u,h,v,.888,.282,.592,r(-.142,.158))
            box(stone,pick(grout),u,h,v+.282,.632,.016,.027,0,0,r(-.069,.041))
          }
        }
        for(let i=0;i<3;i++){
          const u=w*.442-i*.308
          records.bag++
          sack(u,.129,.54+i*.307,.86,.273,.492,r(-.3,1.1))
        }
        if(n>3){
          for(const v of [-.45,.268]){
            records.bag++;sack(-w*.389,.144,v-.6,.86,.279,.53,1.24)
          }
          records.bag++
          sack(-w*.39,.371,-.716,.894,.282,.576,1.36)
        }
      })
      shadow(x,z,w*.805,1.64,.9)
      records.zone='';records.bag=0
    }
    sandbagLine(-11.97,-15.36,-.37,4,3)
    sandbagLine(3.86,-23.16,.18,5,4)
    sandbagLine(19.27,-29.58,-.24,4,3)
    sandbagLine(-19.37,-4.06,-.08,3,2)
    // Loose lengths of the stockade and makeshift field wire. Each part
    // sags toward the ground instead of following a straight perfect line.
    function barrier(x,z,yaw,w){
      records.zone='barricade:'+x
      local(x,0,z,yaw,()=>{
        for(const s of [-1,1]){
          for(const u of [-1,1]){
            box(wood,0x59422e,w*.462*s,.541,.01,.119,1.332,.109,u*.487,.028,s*.071)
            box(rolled,0x474039,w*.462*s,.527,.001,.151,.104,.175)
          }
          box(wood,0x63492f,0,.157+s*.12,.155,w,.111,.106,0,0,s*.02)
        }
        box(wood,0x6a543b,0,.52,-.048,w+.36,.135,.16)
        for(let row=0;row<3;row++){
          let last
          for(let i=0;i<=20;i++){
            const a=i/20, u=w*.924*(a-.5)
            const v=.349+row*.311-.46*a*(1-a)
            const pos=[u,v,.19+row*.047]
            if(last)beam(0x554c41,last,pos,.014,rolled)
            if(i%2){
              for(const s of [-1,1])box(rolled,0x554d44,u,v,.195+row*.047,.019,.128,.019,0,0,s*.83)
            }
            last=pos
          }
        }
      })
      shadow(x,z,w*.644,.879,.54)
      records.zone=''
    }
    barrier(-11.44,-7.37,.21,3.32)
    barrier(4.19,-10.14,-.521,3.07)
    barrier(11.52,-27.17,.37,3.6)
    // Damaged slab with the steel bars exposed. These small broken masonry
    // assemblies also give the fighting positions a non-rectangular silhouette.
    for(const [x,z,yaw,diam] of [[-4.09,-6.18,.337,1.19],[12.43,-6.067,-.62,1.337],[-12.14,-20.82,-.985,1.48],[4.49,-28.87,.126,1.16]]){
      local(x,0,z,yaw,()=>{
        const ang=r(-.48,-.19)
        box(stone,0x857767,0,.279,.103,diam*1.739,.191,.842,0,0,ang)
        for(let j=0;j<6;j++){
          const u=-diam*.831
          const v=.287-u*Math.sin(-ang),t=.34-j*.147
          const offset=r(.082,.387)
          beam(0x604132,[u,v,t],[u-.228,v+offset,t],.013,rolled,true)
          beam(0x604132,[u-.228,v+offset,t],[u-.538,v+offset-r(.021,.181),t+r(-.13,.12)],.013,rolled,true)
        }
        for(let i=0;i<12;i++){
          const u=diam*r(-1.07,1.11)
          push(rubbleGeo,stone,pick(grout),u,.165,.54+r(-.106,.114),r(.105,.227),r(.09,.221),r(.105,.29),.01,r(-PI,PI))
        }
      })
      shadow(x,z,diam*1.46,.92,.75)
      block(x,z,diam*1.722,.849,.69)
    }
    // Broken slatted fencing near a stalled rice delivery.
    for(const [x,z,yaw] of [[-5.11,-22.19,.023],[3.728,-20.42,-.394],[18.82,-17.62,.744]]){
      local(x,0,z,yaw,()=>{
        for(let j=0;j<11;j++){
          const len=r(.71,1.62)
          box(wood,pick(woodTones),j*.206-1.096,.079,r(-.123,.037),.164,.089,len,r(-.14,.027),r(-.088,.066))
        }
        for(const s of [-1,1])box(wood,0x4c3729,0,.169,s*.381,2.695,.094,.097,0,.073,.02)
      },.056,.092)
      shadow(x,z,1.881,1.084,.587)
    }
  }

  function distressRoad(){
    // Draw stains in the street's 64 m world-space map instead of repeating
    // decals. Dirt, splash, tire prints and splinter trails follow the props.
    function stamp(x,z,angle,fn){
      dirt.save()
      dirt.translate(512+x*16,-z*16)
      dirt.rotate(angle)
      dirt.scale(16,16)
      fn(dirt)
      dirt.restore()
    }
    function smear(w,d,rgba,n=26){
      dirt.beginPath()
      for(let j=0;j<n;j++){
        const a=j*2*PI/n,k=r(.43,1.23)
        dirt.lineTo(Math.cos(a)*w*k,Math.sin(a)*d*k)
      }
      dirt.closePath()
      dirt.fillStyle=rgba
      dirt.fill()
    }
    // Trampled wet mud and chalky dry patches at different scales.
    for(let i=0;i<278;i++){
      const x=r(-21,21),z=r(-32,-1)
      const shade=pick(['44,38,33','84,63,49','56,53,43','118,106,89','121,116,104'])
      stamp(x,z,r(-PI,PI),()=>{
        const w=r(.48,2.13),d=r(.18,1.76)
        smear(w,d,'rgba('+shade+','+r(.068,.203)+')')
        smear(w*.74,d*.65,'rgba('+shade+',.075)')
      })
    }
    for(let i=0;i<121;i++){
      stamp(r(-20,20),r(-31,-3),r(-.6,.6),()=>{
        for(let j=0;j<9;j++){
          dirt.fillStyle='rgba(31,28,26,'+r(.07,.29)+')'
          dirt.fillRect(r(-.92,.82),r(-.69,.75),r(.09,.98),r(.014,.061))
        }
      })
    }
    for(const [x,z,w,d] of [[-4,-19.5,2.91,1.98],[-12,-11,3.5,2.21],[4.35,-16.63,2.51,1.61],
        [12,-21,2.37,1.82],[-11.86,-15.32,3.3,.78],[4.02,-23.22,3.8,1.221],[-4,-12.73,2.1,.44],
        [-11.89,-25.71,2.81,.55],[4.33,-10.16,2.62,.57],[11.9,-10.21,2.1,.6],[11.62,-15.65,1.9,1.39]]){
      stamp(x,z,r(-.44,.44),()=>{
        smear(w,d,'rgba(22,20,20,.29)')
        smear(w*.84,d*.8,'rgba(28,20,14,.41)')
        for(let i=0;i<420;i++){
          const a=r(0,PI*2),rad=r(.29,1.42)
          dirt.fillStyle=pick(['#372c21a6','#b0906c8a','#16130f97','#cbaf8aae'])
          dirt.fillRect(w*Math.cos(a)*rad,d*Math.sin(a)*rad,r(.025,.097),r(.018,.075))
        }
      })
    }
    // Two unequal tracks curve away from the stranded truck.
    for(const side of [-1,1]){
      for(let j=0;j<137;j++){
        const u=j*.137,x=-3.76+u,z=-19.47-u*.515+.022*u*u+side*.733
        stamp(x,z,.46-u*.042,()=>{
          dirt.fillStyle='rgba(32,25,21,'+r(.14,.37)+')'
          dirt.fillRect(-.078,-.111,.156,.222)
          for(const s of [-1,1]) {
            dirt.save()
            dirt.rotate(.34*s)
            dirt.fillStyle='rgba(21,19,16,'+r(.09,.49)+')'
            dirt.fillRect(-.014,s*.051-.055,.038,.117)
            dirt.restore()
          }
          if(j%5===0)smear(.28,.224,'rgba(41,30,21,.18)')
        })
      }
    }
    // Wavy fractures, with shallow branches beside the impact hollows.
    for(const [x,z,w] of [[-7.3,-17.34,1.29],[5.02,-7.46,.83],[15.04,-27.13,1.04],[-2.18,-4.88,.84],[-17.22,-21.13,.77],[2.16,-24.71,1.06]]){
      for(let j=0;j<11;j++){
        stamp(x,z,j*PI/5.5,()=>{
          let u=w*.689,v=r(-.2,.2)
          dirt.beginPath()
          dirt.moveTo(u,v)
          for(let n=0;n<8;n++){
            u+=r(.029,.225)
            v+=r(-.13,.13)
            dirt.lineTo(u,v)
            if(n===3){
              dirt.lineTo(u+.19,v+.137)
              dirt.lineTo(u+.29,v+.112)
              dirt.moveTo(u,v)
            }
          }
          dirt.strokeStyle='rgba(31,23,19,.73)'
          dirt.lineWidth=r(.016,.053)
          dirt.stroke()
        })
      }
      stamp(x,z,0,()=>{
        smear(w*1.79,w*1.31,'rgba(29,22,17,.41)')
        smear(w*1.38,w*1.07,'rgba(29,22,17,.77)')
      })
    }
    // Mill dust, small stones and field litter gather around the edges of
    // structures rather than forming an even, repeated scatter across lanes.
    const brokenTile=new T.CylinderGeometry(.095,.09,.218,5,1,true,-1.04,2.08)
    for(const [x,z,w,d,n] of [[-11.6,-10,2.77,1.81,91],[-18.39,-13.2,2.99,4.1,115],[-4,-6.8,2.82,1.91,97],
      [11.9,-6.6,2.87,1.55,79],[3.72,-16.91,2.32,2.1,129],[10.8,-23.33,2.14,3.37,89],
      [4.25,-24.16,3.13,1.0,57],[-4.45,-23.99,2.31,3.02,89],[-12,-19.82,2.98,3.2,137],
      [-11.52,-31.99,5.5,3.84,174],[7.13,-31.4,4.54,3.65,161],[18.72,-20.35,4.91,3.23,134],
      [-3.56,-13.06,1.98,.97,39],[10.48,-14.96,1.99,1.72,71],[-10.11,-15.46,2.52,1.18,74],
      [-18.9,-25.83,2.63,3.92,109],[18.99,-4.66,3.41,3.42,115],[19.04,-13.16,2.12,3.15,93]]) {
      shadow(x,z,w*1.11,d*1.16,.38)
      stamp(x,z,0,()=>{
        smear(w,d,'rgba(50,33,22,.27)')
        smear(w*.75,d*.75,'rgba(47,31,23,.26)')
      })
      for(let j=0;j<n;j++){
        const a=r(0,2*PI),rad=Math.pow(random(),.671)
        const u=x+w*Math.cos(a)*rad,v=z+d*Math.sin(a)*rad
        const s=r(.039,.174)*(1.28-rad*.51)
        if(j%13===0){
          push(brokenTile,stone,0x665a54,u,.017,v,s*6.1,s*5.9,s*6.3,PI/2,r(-PI,PI),r(-.74,.77))
        }else if(j%16===0){
          box(wood,pick(sooted),u,s*.298,v,s*5.29,s*.566,s*.936,r(-.54,.45),r(-PI,PI),r(-.15,.198))
        }else if(j%4===0){
          box(brick,pick([0x9b6455,0x945443,0xae9281,0x8a4636]),u,s*.44,v,s*1.735,s*.899,s*1.04,r(-.45,.41),r(0,PI),r(-.243,.19))
        }else{
          push(rubbleGeo,stone,pick(debris),u,s*.239,v,s,s*.677,s*.66,r(-.574,.41),r(0,PI),r(-.251,.22))
        }
        shadow(u,v,s*2,s*1.64,.784)
      }
    }
    // Broken cast-iron utility covers with concentric ribbing and lifting eyes.
    for(const [x,z] of [[2.33,-13.26],[-14.31,-22.67],[15.48,-4.82]]){
      rod(rolled,0x433b34,x,.016,z,.442,.041)
      for(const rad of [.112,.32,.388])push(moulding,rolled,0x847060,x,.047,z,rad,rad,.118,PI/2)
      for(let i=0;i<18;i++){
        const a=i*PI/9
        box(rolled,0x6a594e,x+.219*Math.sin(a),.043,z+.219*Math.cos(a),.027,.021,.196,0,a)
      }
      shadow(x,z,1.034,.947,.548)
    }
    for(const s of [-1,1]){
      for(let i=0;i<84;i++){
        const v=-.224-.38*i
        if(random()<.17)continue
        box(stone,pick([0x807d77,0x6e695f,0x938a7c]),s*21.037,.013,v,.331,.05,.357,.028,.041,r(-.17,.21))
      }
      for(let j=0;j<4;j++){
        const x=s*20.547,z=-5.6-j*7.14
        box(solid,0x2b2623,x,.009,z,.769,.049,1.211)
        for(let i=0;i<13;i++)box(rolled,0x887668,x,.048,z-.562+i*.093,.765,.043,.048)
        for(const side of [-1,1])box(rolled,0x746150,x+side*.336,.051,z,.066,.043,1.263)
      }
    }
  }

  function industrial(){
    // A small mill behind the lane. Saw-tooth glazing and roof ventilators
    // break up the skyline without suggesting a modern tower block.
    local(-1.83,-3.92,-48.84,-.13,()=>{
      box(brick,0x967669,0,5.85,-1.74,19.8,11.7,3.5)
      for(let j=-3;j<=3;j++){
        const u=j*2.77
        box(wood,0x272c2d,u,9.79,.039,2.041,2.209,.125)
        for(let i=0;i<4;i++)for(let k=0;k<4;k++){
          box(solid,pick([0x453d37,0x514943,0x756560,0x4c4e50]),u+(i-1.5)*.478,9.79+(k-1.5)*.521,.103,.45,.486,.049)
        }
        box(brick,0xa2856f,u+1.375,5.83,.142,.32,11.65,.325)
        box(stone,0xafa794,u,8.621,.185,2.327,.197,.312)
      }
      box(stone,0x9f9184,0,11.644,.163,20.1,.274,.398)
      for(let i=0;i<5;i++){
        const u=-8.01+4*i
        for(let j=0;j<12;j++){
          const h=.17+j*.104
          box(brick,0x83614f,u-1.832+j*.333,11.706+h*.5,.004,.343,h,.162)
        }
        box(rolled,0x554d44,u,12.447,-1.439,4.399,.188,3.494,0,0,.303)
        box(wood,0x3d3832,u-1.959,12.379,-1.476,.153,1.392,3.092)
      }
    })
    // Rope hoist and a lattice braced rooftop mast beside the stack.
    for(const [x,z,h,yaw] of [[-21.69,-49.33,14.9,-.194],[30.98,-46.821,11.08,.316]]){
      local(x,0,z,yaw,()=>{
        for(const s of [-1,1]){
          beam(0x443c30,[s*1.1,4,0],[s*.137,h,0],.137,rolled)
          beam(0x43392c,[s*.137,h,0],[s*5.9,h-2.3,-1.7],.026,solid)
          beam(0x313030,[s*.137,h,0],[s*7.64,h-4.8,1.9],.032,solid)
          for(let i=0;i<9;i++){
            const y=h-1.17*i
            beam(0x3b332b,[s*(.137+i*.109),y,0],[-s*(.241+i*.109),y-1.171,0],.046,solid)
          }
        }
        rod(rolled,0x493d2f,0,h+.398,0,.056,1.25)
        for(let i=0;i<3;i++)box(wood,0x493925,0,h+.714-i*.633,0,1.126+.574*i,.063,.093)
      })
    }
    for(const [x,z,h] of [[6,-48,12.4],[-38,-45,13.4]]){
      local(x,0,z,0,()=>{
        for(let i=0;i<24;i++){
          const a=i*PI/12
          box(wood,pick([0x65513e,0x544837,0x56483d]),1.629*Math.sin(a),h+1.304,1.629*Math.cos(a),.105,2.52,.047,0,a)
        }
        for(const y of [h-2.7,h-.19,h+.39,h+1.7,h+2.31]){
          push(moulding,rolled,iron,0,y,0,1.691,1.691,.56,PI/2)
        }
        box(wood,0x443c34,0,h-.152,0,3.98,.242,3.99)
        for(const s of [-1,1]){
          for(const q of [-1,1]){
            box(rolled,iron,1.933*s,h+.324,q*1.926,.057,.955,.057)
            box(rolled,iron,q*.214,h-1.97,1.968,.041,5.521,.047)
          }
          box(rolled,iron,0,h+.777,1.926*s,3.898,.061,.057)
          box(rolled,iron,1.926*s,h+.777,0,.061,.057,3.898)
          beam(iron,[s*1.314,h-4.21,0],[s*1.314,h-.15,0],.092,rolled,true)
        }
        for(let j=0;j<16;j++)box(rolled,iron,0,h+.691-j*.339,1.976,.44,.048,.057)
        rod(rolled,iron,0,h+3.55,0,.052,.611)
        push(new T.ConeGeometry(.213,.275,9),rolled,iron,0,h+3.863,0,1,1,1)
      })
    }
    for(const [x,z,h] of [[-32,-54,23],[-10,-46,17],[18,-58,24],[24,-56,17],[39,-49,21]]){
      for(let i=0;i<19;i++){
        const y=h-1.26-i*.372
        const rad=.63+(h-y)*.84/h
        box(rolled,iron,x+.39,y,z+rad*.874,.526,.044,.095,0,.501)
      }
      for(const side of [-1,1])box(rolled,iron,x+.39+side*.201,h-4.582,z+.691-side*.096,.043,7.309,.051,-.042,.501)
      rod(stone,0x735449,x,h-.078,z,.69,.189)
      rod(solid,0x342c29,x,h+.048,z,.55,.088)
    }
    // Broken party walls block the light leak at both side alleys.
    for(const s of [-1,1]){
      box(brick,0x897668,27.64*s,3.43,-36,7.33,6.862,6.21)
      box(stone,0x958774,27.64*s,6.902,-36,7.61,.167,6.57)
      box(wood,0x302921,25.982*s,1.756,-32.862,3.645,3.516,.137)
      for(let j=0;j<4;j++)casement((24.92+j*1.88)*s,5.004,-32.87,1.192,1.65,j%2)
    }
  }

  function planeTrees(){
    // Branch thickness tapers recursively towards the ends. Torn limbs and
    // bare crowns frame the side streets, leaving all five sightlines clear.
    const branch=new T.CylinderGeometry(.57,1,1,6)
    function twig(start,dx,dy,dz,rad,d){
      const dir=new V(dx,dy,dz)
      const mid=start.clone().addScaledVector(dir,.5)
      const end=start.clone().add(dir)
      const len=dir.length()
      const q=new T.Quaternion().setFromUnitVectors(up,dir.normalize())
      push(branch,stone,pick([0x5a5149,0x554b40,0x413d37,0x65584c]),mid.x,mid.y,mid.z,rad,len,rad,0,0,0,q)
      if(!d)return
      for(let k=0;k<(d===4?4:2);k++){
        const u=k%2===0?-1:1
        twig(end,dx*r(.38,.71)+u*r(.11,.31)*len,dy*r(.231,.637)+r(.058,.249)*len,dz*.582+r(-.4,.4)*len,rad*r(.46,.616),d-1)
      }
    }
    for(const [x,z,h] of [[-19.37,-17.7,3.46],[19.45,-10.76,2.732],[18.1,-31.83,3.174],[-9.56,-33.61,1.793]]){
      records.zone='tree'+x
      const dx=r(-.266,.284),dz=r(-.281,.25)
      twig(new V(x,0,z),dx,h,dz,.187,4)
      twig(new V(x+dx*.47,h*.47,z+dz*.47),r(-1.51,1.51),r(.67,1.47),r(-1.13,1.096),.111,3)
      shadow(x,z,1.22,1.01,.901)
      records.zone=''
    }
  }

  function shopSigns(){
    // Small enamel street numbers, faded sale sheets and surviving cotton
    // pennants. All names and addresses are fictional set dressing.
    const atlas=paper(512,512,'#30424e')
    atlas.font='bold 72px Georgia, serif'
    atlas.fillStyle='#f5eed6'
    atlas.strokeStyle='#f2eedc'
    atlas.lineWidth=3
    atlas.textAlign='center'
    const leaf=paper(512,768,'#e7d3a2')
    leaf.font='bold 95px KaiTi, serif'
    leaf.fillStyle='#7f2c23'
    leaf.textAlign='center'
    leaf.fillText('貨 國 倡 提',256,115)
    leaf.beginPath()
    leaf.arc(256,326,147,0,2*PI)
    leaf.strokeStyle='#ad6047'
    leaf.lineWidth=9
    leaf.stroke()
    leaf.fillStyle='#4d4637'
    leaf.fillText('滬',256,365)
    leaf.lineWidth=4
    leaf.strokeRect(13,13,486,742)
    leaf.strokeRect(23,23,466,722)
    leaf.fillRect(35,139,442,6)
    for(let j=0;j<15;j++){
      const u=51+j*29
      for(let i=0;i<8;i++){
        leaf.fillStyle='rgba(43,36,31,'+r(.1,.78)+')'
        leaf.fillRect(u,518+i*24,14,r(4,19))
      }
    }
    for(let i=0;i<12;i++){
      const x=i%3,y=Math.floor(i/3)
      atlas.strokeRect(x*170+5,y*128+7,160,114)
      atlas.fillText(String(103+i*2),x*170+85,y*128+87)
    }
    dapple(atlas,.729)
    dapple(leaf,.976)
    leaf.globalCompositeOperation='destination-out'
    for(let i=0;i<178;i++){
      leaf.fillRect(r(0,512),r(0,768),r(2,41),r(2,18))
    }
    const plates=material(atlas),poster=material(leaf,null,{alphaTest:.5})
    function doorNo(i,x,y,z,w=.386){
      const g=new T.PlaneGeometry(w,w*.701)
      const uv=g.attributes.uv
      for(let n=0;n<uv.count;n++)uv.setXY(n,(uv.getX(n)+i%3)/3,1-(Math.floor(i/3)+1-uv.getY(n))/4)
      push(g,plates,0xffffff,x,y,z,1,1,1)
    }
    for(const [i,{x,z,yaw,w,ruined}] of facades.entries()){
      if(ruined)continue
      local(x,0,z,yaw,()=>{
        const s=i%2?1:-1
        doorNo(i,s*(w*.5-.194),2.177,.245)
        if([1,3,5,8].includes(i)){
          records.mount20='poster'
          push(square,poster,0xffead0,s*(w*.5-1.235),1.21,.239,.65,1.167,1,0,0,r(-.093,.03))
          records.mount20=null
          box(wood,0x826443,s*(w*.5-1.287),.61,.271,.899,.148,.06,0,0,r(-.11,.09))
        }
      })
    }
    records.zone='gate'
    for(const s of [-1,1]){
      doorNo(s>0?10:11,s*2.378,2.702,-34.302,.493)
      push(square,poster,0xd3b692,s*2.373,1.464,-34.301,.425,.765,1,0,0,-.067*s)
    }
    records.zone=''
    const cloth=[]
    function pennant(x,y,z,yaw,words,base,ink,w,h){
      const fabric=paper(256,1024,base)
      fabric.fillStyle=ink
      fabric.font='bold 164px KaiTi, STKaiti, serif'
      fabric.textAlign='center'
      for(let j=0;j<words.length;j++)fabric.fillText(words[j],128,218+j*201)
      fabric.lineWidth=9
      fabric.strokeStyle=ink
      fabric.strokeRect(18,31,220,889)
      dapple(fabric,1.22)
      fabric.globalCompositeOperation='destination-out'
      for(let i=0;i<520;i++)fabric.fillRect(r(0,256),r(56,1024),r(1,6),r(2,18))
      const g=new T.PlaneGeometry(w,h,11,23)
      const p=g.attributes.position
      for(let j=0;j<p.count;j++){
        const u=p.getX(j),v=p.getY(j)-h*.5
        p.setXYZ(j,u,v+(v<-.995*h?r(.012,.286):0),.036*Math.cos(32*u))
      }
      const obj=new T.Mesh(g,new T.MeshLambertMaterial({map:mapOf(fabric,false),side:T.DoubleSide,alphaTest:.41}))
      obj.position.set(x,y,z)
      obj.rotation.y=yaw
      obj.receiveShadow=true
      district.add(obj)
      clothPins.push({zone:x< -20?'textile':x>0?'oil':'south',obj})
      cloth.push({p,g,h,rest:p.array.slice(),phase:r(0,PI*2)})
      records.zone=clothPins.at(-1).zone
      local(x,y,z,yaw,()=>{
        rod(wood,0x695141,0,.051,0,.047,w+.267,0,0,PI/2)
        for(const s of [-1,1]){
          box(wood,0x574534,s*.389*w,.066,-.738,.074,.086,1.512)
          beam(0x534632,[s*.389*w,-.764,-1.463],[s*.389*w,.058,-.14],.044,wood)
        }
      })
      records.zone=''
    }
    pennant(-16.37,6.182,-34.092,.122,'提倡國貨','#ccaa77','#672220',.864,3.621)
    pennant(22.976,6.12,-34.013,-.19,'油鹽雜貨','#34463f','#eec78a',.788,3.481)
    pennant(-21.904,6.271,-25.254,1.308,'棉紗布匹','#b6a485','#822922',.813,3.044)
    // A 24 Hz cloth update is enough at this distance. No dynamic shadows.
    let last=-1
    return t=>{
      const frame=Math.floor(t*24)
      if(frame===last)return
      last=frame
      for(const {p,g,h,rest,phase} of cloth){
        for(let i=0;i<p.count;i++){
          const x=rest[i*3],y=rest[i*3+1],v=-y/h
          const a=t*2.76+phase-5*v
          p.setXYZ(i,x+v*v*(.149+.214*Math.sin(a)),y+v*.064*Math.cos(a+x*3),
            rest[i*3+2]+v*(.219+.261*Math.sin(a+x*2.6)+.078*Math.sin(t*4-v*6)))
        }
        p.needsUpdate=true
        g.computeVertexNormals()
      }
    }
  }

  function baskets(){
    const wicker=new T.CylinderGeometry(.321,.218,.435,17,1,true)
    const reed=new T.TorusGeometry(.318,.021,5,17)
    const reedMat=material(timber,.638,{side:T.DoubleSide})
    function basket(x,z,fallen=false){
      local(x,fallen?.297:.221,z,r(-1.631,1.817),()=>{
        push(wicker,reedMat,0x85623f,0,0,0,1,1,1)
        for(let j=0;j<9;j++){
          const t=j/8
          const size=.686+.319*t
          push(reed,wood,j%2?0x826039:0xa38255,0,-.201+.414*t,0,size,size,.72,PI/2)
        }
        for(let j=0;j<12;j++){
          const a=j*PI/6,c=Math.cos(a),s=Math.sin(a)
          beam(0xb3996e,[.221*c,-.218,.221*s],[.318*c,.218,.318*s],.026,wood)
        }
        rod(wood,0x776141,0,-.211,0,.219,.029)
      },0,fallen?1.334:0)
      shadow(x,z,.633,.639,.72)
    }
    for(const [x,z] of [[-19.453,-24.398],[18.571,-12.313],[11.691,-19.863],[-2.8,-17.371],[-3.931,-33.34]]){
      basket(x,z)
      basket(x+.726,z+.316,true)
      for(let i=0;i<14;i++){
        const u=x+r(.21,1.674),v=z+r(.411,1.47)
        push(rubbleGeo,stone,pick([0xb19251,0x7f6843,0x907f55]),u,.064,v,.069,.077,.112,r(.1,.84),r(0,3.14))
        shadow(u,v,.18,.136,.657)
      }
    }
  }

  function damagedCab(){
    // A cracked, soot-clouded side window. The reflected lintel, roof line
    // and traces of the old door livery are painted into small local maps.
    const art=paper(512,320)
    const g=art.createLinearGradient(0,0,0,320)
    g.addColorStop(0,'#948c7e');g.addColorStop(.36,'#656966')
    g.addColorStop(.632,'#403f39');g.addColorStop(1,'#252622')
    art.fillStyle=g;art.fillRect(0,0,512,320)
    art.save()
    art.transform(1,-.1,.24,1,-72,76)
    art.fillStyle='#36342e'
    art.fillRect(0,36,602,245)
    for(let j=0;j<6;j++){
      art.fillStyle='#494943'
      art.fillRect(j*94,14,76,117)
      art.fillRect(j*94,168,76,76)
      art.fillStyle='#2b2826'
      art.fillRect(j*94+5,27,61,92)
    }
    art.fillStyle='rgba(170,160,143,.49)'
    art.fillRect(0,1,623,11)
    art.restore()
    const u=312,v=124
    for(let j=0;j<22;j++){
      const a=j*PI/11,rad=r(39,220)
      art.beginPath()
      art.moveTo(u,v)
      for(let i=0;i<=6;i++){
        const x=u+Math.cos(a)*rad*i/6+r(-7,7)
        const y=v+Math.sin(a)*rad*i/6+r(-7,7)
        art.lineTo(x,y)
      }
      art.lineWidth=r(1.3,3.6)
      art.strokeStyle='rgba(210,208,192,'+r(.36,.89)+')'
      art.stroke()
    }
    art.beginPath()
    for(let j=0;j<=43;j++){
      const a=j*2*PI/43,rad=r(10,41)
      art.lineTo(u+Math.cos(a)*rad,v+Math.sin(a)*rad)
    }
    art.closePath();art.fillStyle='#171716';art.fill()
    dapple(art,.74)
    const glass=material(art)
    const roundel=paper(256,256)
    roundel.fillStyle='#b99b6b'
    roundel.strokeStyle='#c8b57e'
    roundel.lineWidth=8
    roundel.beginPath();roundel.arc(128,128,109,0,2*PI);roundel.stroke()
    roundel.font='bold 160px KaiTi,serif';roundel.textAlign='center'
    roundel.fillText('德',128,179)
    dapple(roundel,.81)
    roundel.globalCompositeOperation='destination-out'
    for(let i=0;i<442;i++)roundel.fillRect(r(0,256),r(0,256),r(2,11),r(1,12))
    const seal=material(roundel,null,{alphaTest:.5})
    local(-4.07,-.055,-19.33,-1.067,()=>{
      push(square,glass,0xffffff,.758,1.58,.028,.829,.497,1,0,PI/2)
      push(square,glass,0xffffff,0,1.57,.698,1.383,.523,1,-.179)
      push(square,seal,0xffffff,.833,.951,.209,.421,.421,1,0,PI/2)
      for(const s of [-1,1]){
        // Thin blade seals and the exposed hinges beneath the louvres.
        for(const v of [.684,1.248])box(rolled,0x91836c,.828*s,v,.174,.019,.021,.809)
        for(const v of [.743,1.128]){
          rod(rolled,0x969481,.832*s,v,.543,.016,.092)
          box(rolled,0x78675b,.826*s,v,.512,.018,.043,.086)
        }
      }
      // The flat fender and hood have accumulated chips and wind-blown ash.
      for(let i=0;i<87;i++){
        const u=r(-.419,.419)
        box(enamel,pick([0x706455,0x60543a,0x7d5d42]),u,1.389,r(.949,1.813),r(.005,.06),.004,r(.007,.025),0,r(-PI,PI))
      }
      for(let i=0;i<3;i++){
        const p=[1.04,.979,-1.818+i*.161]
        beam(0x886e4e,p,[.129,1.744,-1.844+i*.631],.012,wood,true)
        beam(0x886e4e,[.129,1.744,-1.844+i*.631],[-1.02,1,-1.748+i*.538],.012,wood,true)
      }
    })
  }
  function debrisField(){
    // Remains of stalls and carts have been pulled into improvised cover.
    handcart(-11.92,-10.58,.41,true)
    rubble(-11.53,-10.5,1.83,1.24,.37,64,true)
    burning(-12.38,.33,-10.95,.91)
    handcart(11.63,-22.2,-.33,false)
    crate(10.73,0,-20.94,-.09)
    crate(11.75,0,-21.02,.14)
    crate(11.57,.71,-21.08,-.12,.67)
    drum(-13.63,-24.82)
    drum(-12.82,-24.1,true)
    drum(3.13,-16.1,true)
    drum(4.15,-15.84)
    remnant(4.4,-16.89,3.63,.87,-.115)
    burning(4.45,.29,-15.32,.83)
    remnant(-4.29,-25.27,3.52,.91,.17)
    remnant(-19.92,-15.71,2.87,1.04,-.05)
    remnant(19.95,-7.95,2.87,.74,.25)
    wireHorse(-3.71,-12.81,.52)
    wireHorse(11.71,-9.93,-.37)
    wireHorse(-12.18,-25.97,-.33)
    crate(19.84,0,-25.74,.29,1.15)
    crate(18.94,0,-26.59,-.13,.87)
    crate(-19.34,0,-7.25,.13,.94)
    wheel(-19,.47,-6.86,.44)
    for(const [x,z,w] of [[-7.3,-17.34,1.29],[5.02,-7.46,.83],[15.04,-27.13,1.04],[-2.18,-4.88,.84],[-17.22,-21.13,.77],[2.16,-24.71,1.06]])crater(x,z,w)
    for(const [x,z,w] of [[-18.84,-11.26,1.28],[4.21,-29.59,1.45],[-3.91,-7.06,1.19],[12.51,-5.42,1.4],[-11.31,-20.68,1.93],[20.34,-19.89,2.46]]) {
      rubble(x,z,w,1.46,.57,68)
      for(let i=0;i<6;i++)box(wood,pick(sooted),x+r(-.35,.35),.29,z+r(-1,1),r(.85,2.36),.11,.156,r(-.53,.52),r(-1.33,1.38),r(-.24,.27))
      block(x,z,w*1.32,1.76,.45)
    }
    burning(20.68,.25,-19.21,1.36)
    burning(-21.9,.53,-11.89,1.38)
    burning(6,.84,-34.63,2.06)
    burning(-13.68,.72,-34.95,1.58)
    // Flat shards, loose boards, discarded paper and ceramic roof tiles.
    for(let i=0;i<686;i++){
      const x=r(-21.1,21.11), z=r(-33,-1.12), s=r(.031,.142)
      if (i%31===0) {
        box(wood,pick(sooted),x,s*.26,z,s*10.7,.062,s*1.21,.04,r(-PI,PI),.04)
      } else if (i%13===0) {
        push(square,stone,pick([0xe5ddd1,0xc4bdac,0xd6cba7]),x,.014,z,s*2,s*1.49,1,-PI*.46,r(0,PI*2),0)
      } else if(i%4===0){
        push(rubbleGeo,stone,pick(debris),x,s*.22,z,s,s*.55,s*.79,r(-.2,.1),r(0,PI))
      } else{
        box(stone,pick(debris),x,s*.18,z,s*1.68,s*.59,s*.94,r(-.29,.36),r(0,PI),r(-.31,.33))
      }
      shadow(x,z,s*1.61,s*1.33,.77)
    }
  }

  streetBed()
  shops()
  lines()
  debrisField()
  paving()
  ruinsDetail()
  impactDamage()
  finish()
  lorry()
  gate()
  shopDetails()
  finish()
  rickshaw()
  battlefield()
  distressRoad()
  industrial()
  planeTrees()
  baskets()
  const animate=shopSigns()
  damagedCab()
  finish()
  createRuin({street:records,paper,material,mapOf,dapple,push,box,beam,rod,local,shadow,block,plaque,rubble,sack,pick,r,random,
    brick,plaster,earth,stone,wood,rolled,solid,jute,lens,glow,iron,granite,slate,sooted,debris,woodTones,
    rubbleGeo,square,orb,casement,arch,post,hoop,roundBox,wheel,rosette,finish})
  blastDistrict({street:records,paper,material,mapOf,dapple,push,box,beam,rod,local,shadow,block,plaque,rubble,sack,pick,r,random,
    brick,plaster,earth,stone,wood,rolled,solid,jute,lens,glow,iron,granite,slate,sooted,debris,woodTones,
    rubbleGeo,square,orb,casement,arch,post,hoop,roundBox,wheel,rosette,finish,district,detachable})
  const wingUpdate=marketWings({street:records,paper,material,mapOf,dapple,push,box,beam,rod,local,shadow,block,plaque,sack,pick,r,random,dirt,
    brick,plaster,earth,stone,wood,rolled,solid,jute,lens,glow,iron,granite,slate,sooted,debris,woodTones,
    rubbleGeo,square,orb,post,hoop,roundBox,wheel,rosette,finish,district,rearBlocks})
  const updateRoad=createRoad(district,{earth,heat,dirt,mapOf})
  scene.userData.fractureSource={looseStructures,sample:updateRoad.sample,wood,stone,plaster,heat,street:records}
  for(const [g,items] of contacts){
    const p=g.attributes.position
    for(const [offset,n,x,z,minY] of items){
      const bed=updateRoad.sample(x,z)
      const delta=Math.min(0,bed-minY+.001)
      for(let i=offset;i<offset+n;i++)p.setY(i,p.getY(i)+delta)
    }
  }
  contacts.length=0
  return (t,dark=false)=>{animate(t);updateRoad(t,dark);wingUpdate(t,dark)}
}
