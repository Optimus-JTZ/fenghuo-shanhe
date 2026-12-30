import * as T from '../vendor/three.module.js'
import {rng,texture} from './materials.js'
import {H16 as H} from './bays16.js'

const {min,max,abs,sin,cos,ceil,PI}=Math
const V=T.Vector3,M=T.Matrix4,C=T.Color,B=T.Box3
const clamp=T.MathUtils.clamp
const matrix=new M(),position=new V(),scale=new V(),rot=new T.Euler(),quaternion=new T.Quaternion()
const scratch=new M(),tint=new C(),tmp=new V()
const unit=new B(new V(-.5,-.5,-.5),new V(.5,.5,.5))
const delta=new V(),struck=new V(),localContact=new V(),probe=new T.Ray()
function dust(scene){
  const r=rng(66223),n=190,cloud=[]
  const image=texture(192,192,ctx=>{
    for(let k=0;k<363;k++){
      const a=r()*PI*2,radius=69*r()**.78,size=4+21*r()
      const x=96+radius*cos(a),y=96+radius*sin(a)
      const col=ctx.createRadialGradient(x,y,0,x,y,size)
      col.addColorStop(0,'rgba(255,247,224,.29)')
      col.addColorStop(.6,'rgba(255,246,225,.115)')
      col.addColorStop(1,'rgba(255,243,211,0)')
      ctx.fillStyle=col;ctx.fillRect(x-size,y-size,size*2,size*2)
    }
  },false)
  const geo=new T.PlaneGeometry()
  const data=new T.InstancedBufferAttribute(new Float32Array(4*n),4).setUsage(T.DynamicDrawUsage)
  geo.setAttribute('mix16',data)
  const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{cloud:{value:image},dim:{value:1}},
    vertexShader:`attribute vec4 mix16;
      varying vec2 coord;
      varying float fade,light;
      void main(){
        coord=uv;fade=mix16.z;light=mix16.w;
        vec4 v=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
        vec2 uvOff=position.xy*mix16.x;
        float s=sin(mix16.y),c=cos(mix16.y);
        v.xy+=mat2(c,-s,s,c)*uvOff;
        gl_Position=projectionMatrix*v;
      }`,
    fragmentShader:`uniform sampler2D cloud;
      uniform float dim;
      varying vec2 coord;
      varying float fade,light;
      void main(){
        vec4 p=texture2D(cloud,coord);
        vec3 grey=mix(vec3(.073,.058,.044),vec3(.479,.351,.231),clamp(light+coord.y*.5-.25,0.,1.));
        gl_FragColor=vec4(p.rgb*grey*dim,p.a*fade);
      }`})
  const mesh=new T.InstancedMesh(geo,mat,n)
  mesh.name='落層氣浪';mesh.frustumCulled=false;mesh.renderOrder=5;mesh.count=0;mesh.visible=false
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(mesh)
  function emit(x,y,z,w,amount=4){
    for(let i=0;i<amount&&cloud.length<n;i++){
      const a=r()*PI*2
      cloud.push({x:x+(.5-r())*w*.36,y:y+.023+r()*.49,z:z+(.5-r())*w*.27,
        vx:cos(a)*w*.46,vy:.49+r()*2.71,vz:sin(a)*w*.38-w*.61,
        age:0,life:1.32+1.82*r()+.172*w,spin:r()*.52-.26,
        angle:a,size:w*(.58+.61*r()),level:.19+r()*.62})
    }
  }
  function update(dt,night){
    if(!cloud.length){mesh.visible=false;mesh.count=0;return}
    mat.uniforms.dim.value=night?.192:1
    mesh.count=0
    for(let i=cloud.length-1;i>=0;i--){
      const p=cloud[i]
      p.age+=dt
      if(p.age>p.life){cloud[i]=cloud.at(-1);cloud.pop();continue}
      p.vx+=(.696-p.vx)*dt*.83;p.vy*=1-dt*.51;p.vz*=1-dt*.91
      p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt
      p.angle+=p.spin*dt
      const age=p.age/p.life,u=Math.sqrt(age),g=p.size*(.34+u*1.83)
      mesh.setMatrixAt(mesh.count,matrix.makeTranslation(p.x,p.y,p.z))
      data.setXYZW(mesh.count++,g,p.angle,(1-age)**1.64*min(1,.2+age*13)*.53,p.level)
    }
    mesh.visible=!!mesh.count
    mesh.instanceMatrix.needsUpdate=data.needsUpdate=true
  }
  return {emit,update,reset(){cloud.length=mesh.count=0;mesh.visible=false},size:()=>cloud.length}
}

// The exterior pressure test uses the actual floor-one and street facade
// primitives, including their original transforms, materials and colours.
// Split long bands at masonry joints, attach the pieces to the corresponding
// floor, and let the same support solver used in play drive their movement.
export function bayDisplay16(scene,frame,extra,roof,zone){
  const {m,shared,forecourt}=extra.skin15,building=shared.parent
  const group=new T.Group(),cube=new T.BoxGeometry(),bar=new T.CylinderGeometry(1,1,1,8)
  const powder=dust(scene)
  const rubble=new T.MeshStandardMaterial({roughness:.93,vertexColors:true})
  const grit=new T.DodecahedronGeometry(.535,0)
  const cols=[]
  for(let i=0;i<grit.attributes.position.count;i++){
    const v=.76+.171*sin(i*113.91)
    cols.push(v,v*.964,v*.897)
  }
  grit.setAttribute('color',new T.Float32BufferAttribute(cols,3))
  const ties=new T.MeshStandardMaterial({color:0x854e35,metalness:.46,roughness:.78})
  group.name='全庫承重網 · 連續失穩';group.visible=false;scene.add(group)
  const byCell=frame.bays.map(()=>[]),byMaterial=new Map(),streams=[],rigids=[],ignored=[]
  const dark=new T.MeshLambertMaterial({color:0x2a2520})
  const proxy=new B()
  proxy.rayOnly=true;proxy.strike='masonry';proxy.disabled=true
  zone.boxes.push(proxy)
  proxy.surfaceTrace=(ray,hit)=>{
    let shortest=Infinity
    for(const q of rigids){
      if(!ray.intersectBox(q.bound,tmp))continue
      probe.copy(ray).applyMatrix4(q.inverse)
      if(!probe.intersectBox(unit,localContact))continue
      localContact.applyMatrix4(q.matrix)
      const d=ray.origin.distanceToSquared(localContact)
      if(d<shortest){shortest=d;hit.copy(localContact)}
    }
    return shortest<Infinity
  }
  const r=rng(360184)
  let prepared=false,active=false,total=0
  function bucket(geo,mat){
    let byGeo=byMaterial.get(mat)
    if(!byGeo){byGeo=new Map();byMaterial.set(mat,byGeo)}
    if(!byGeo.has(geo)){
      const b={mat,geo,rows:[],first:Infinity,last:-1}
      byGeo.set(geo,b);streams.push(b)
    }
    return byGeo.get(geo)
  }
  function piece(c,geo,mat,transform,col,kind=0){
    const e=transform.elements,x=e[12],y=e[13],z=e[14],b=bucket(geo,mat)
    if(!Number.isFinite(x+y+z))return
    const q={b,i:b.rows.length,kind,x,y,z,home:transform.clone(),color:col.clone(),
      angle:r()*6.28,variation:.15+.8*r(),yaw:r()-.5,delay:r()*.165,
      side:z<1.76?-1:z>51?1:0}
    b.rows.push(q);total++
    if(!c)return
    byCell[c.id].push(q)
    if((kind===1||kind===2||kind===3)&&geo.type==='BoxGeometry'&&z<7&&
       max(abs(e[0]),abs(e[5]),abs(e[10]))>.39){
      q.bound=unit.clone().applyMatrix4(transform)
      q.matrix=transform.clone();q.inverse=transform.clone().invert()
      rigids.push(q)
    }
  }
  const box=(c,mat,x,y,z,w,h,d,col,kind=0,geo=cube)=>{
    matrix.makeScale(w,h,d).setPosition(x,y,z)
    piece(c,geo,mat,matrix,tint.setHex(col),kind)
  }
  function harvest(root,scope){
    const a=new M(),colour=new C()
    for(const o of root.children){
      if(!o.isInstancedMesh||o.count===0||o.geometry.attributes.ash||o.geometry.attributes.mix16)continue
      if(scope==='roof'&&o.geometry.type!=='BoxGeometry'&&o.geometry.type!=='CylinderGeometry')continue
      if(scope==='roof'&&o.material.transparent)continue
      for(let j=0;j<o.count;j++){
        o.getMatrixAt(j,a)
        const e=a.elements,x=e[12],z=e[14]
        if(scope==='shared'&&(z<-.83||z>.77||e[13]<.04))continue
        if(scope==='roof'){
          if(z<.4||z>53.7||abs(x)>32.09||e[13]<.18||e[13]>4.1)continue
          if(e[13]<.76&&z>3.77&&abs(x)<30)continue
          e[13]+=6*H
        }
        const y=e[13]
        const w=abs(e[0]),h=abs(e[5]),d=abs(e[10])
        if(w+h+d<.00006)continue
        if(o.instanceColor)o.getColorAt(j,colour);else colour.setHex(0xffffff)
        if(scope==='gate'&&z<-.96){piece(null,o.geometry,o.material,a,colour);continue}
        if(scope==='gate'&&z>1.59)continue
        if(scope==='upper'&&z>3.51&&w>51&&h>3.9)continue
        const f=clamp(Math.floor((y+.025)/H)+1,1,6)
        const wall=o.geometry.type==='BoxGeometry'&&z<.4&&w>.13&&h>.113
        const segments=scope==='upper'&&h>7&&w<.35?6:w>7.43?Math.ceil(w/4):wall&&w>1.213?Math.ceil(w/1.23):1
        const vertical=h>7&&w<.35
        if(segments===1){
          const c=frame.address(x,z,f)
          piece(c,o.geometry,o.material,a,colour,wall?2:scope==='roof'?4:0)
        }else{
          for(let u=0;u<segments;u++){
            const t=(u+.5)/segments-.5
            scratch.copy(a)
            if(vertical){
              scratch.elements[5]/=segments;scratch.elements[13]+=h*t
            }else{
              scratch.elements[0]/=segments;scratch.elements[12]+=w*t
            }
            const X=scratch.elements[12],Y=scratch.elements[13],level=clamp(Math.floor((Y+.025)/H)+1,1,6)
            piece(frame.address(X,z,level),o.geometry,o.material,scratch,colour,wall?2:y>level*H-.43?1:0)
          }
        }
      }
    }
  }
  function skeleton(){
    // Floor panels, columns, longitudinal and transverse girders are
    // separate rigid pieces. The ribs break at bay joints. Open window
    // recesses reveal the next frame back rather than a black wall.
    for(const c of frame.bays){
      const {x,z,w,d,top:y,f,i,j}=c
      for(let ix=0;ix<2;ix++)for(let iz=0;iz<2;iz++){
        const cx=x+w*(ix-.5)*.5,cz=z+d*(iz-.5)*.5
        if(j===0&&iz===0&&f<6)continue
        box(c,m.wall,cx,y-.125,cz,w*.502,.252,d*.501,0x998a7a,1)
      }
      const X=x+w*.5,Z=z+d*.5
      if(j<6)box(c,m.wall,x,y-.36,Z,w+.073,.282,.429,0x94857a,1)
      if(i<8)box(c,m.wall,X,y-.35,z,.438,.35,d+.084,0xb2a395,1)
      if(i<8&&j<6){
        box(c,m.plaster,X,y-H*.5,Z,.674,H,.674,0xb6aba0,3)
        box(c,m.wall,X,y-.572,Z,1.092,.286,1.092,0x99938a,3)
        box(c,m.wall,X,y-H+.386,Z,.699,.772,.699,0x564e45,3)
      }
      if(i===0||i===8){
        const side=i===0?-1:1
        for(let t=-1;t<=1;t++)box(c,m.brick,side*32,y-H*.5,z+t*d/3,.462,H,d/3+.014,0xa69985,2)
      }
      if(j===6){
        box(c,m.wall,x,y-H*.5,53.86,w+.01,H,.336,0x6b5b4b,2)
      }
      if(j===2&&i%2===0)box(c,dark,x,y-H*.5,17.1,w*.87,H,.25,0x655346,2)
      if(j<2){
        for(let t=0;t<4;t++){
          const u=x+(r()-.5)*w
          box(c,ties,u,y-.276,z-.24,.019,2.81,.019,0xb0886c,5,bar)
        }
      }
    }
    box(null,m.floor,0,-.156,27,64,.301,54,0x7a6a5c)
  }
  function prepare(){
    if(prepared)return
    prepared=true
    harvest(shared,'shared')
    harvest(forecourt.lower,'gate')
    harvest(forecourt.upper,'upper')
    harvest(roof,'roof')
    skeleton()
    for(const b of streams){
      const mesh=b.mesh=new T.InstancedMesh(b.geo,b.mat,b.rows.length)
      mesh.name='分區斷面';mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
      mesh.frustumCulled=false
      mesh.castShadow=mesh.receiveShadow=!b.mat.transparent&&!b.mat.isMeshBasicMaterial
      for(const q of b.rows){
        mesh.setMatrixAt(q.i,q.home)
        mesh.setColorAt(q.i,q.color)
      }
      group.add(mesh)
    }
    scene.userData.indirect?.bind(group)
  }
  function rewind(){
    for(const c of frame.collapsed)for(const q of byCell[c.id]){
      q.b.mesh.setMatrixAt(q.i,q.home);q.b.mesh.instanceMatrix.needsUpdate=true
      if(q.bound){q.matrix.copy(q.home);q.inverse.copy(q.home).invert();q.bound.copy(unit).applyMatrix4(q.home)}
    }
  }
  function turn(on){
    if(on===active)return
    active=on
    if(on){
      prepare()
      // Suppress only the original warehouse on the independent test map.
      // The market, opposite bank, streets and their collisions remain.
      for(const b of zone.boxes){
        if(b===proxy||b.disabled||b.isEmpty()||b.max.z< -1||b.min.y<-.91||b.max.y<=0)continue
        if(b.min.z>54.5||b.max.x< -33||b.min.x>33)continue
        ignored.push([b,b.disabled]);b.disabled=true
      }
      proxy.min.set(-37,-.5,-7);proxy.max.set(37,30,11);proxy.disabled=false
      building.visible=false;group.visible=true
      scene.userData.traceGeometry.version++
    }else{
      rewind()
      for(const b of streams)b.mesh.instanceMatrix.clearUpdateRanges()
      powder.reset()
      proxy.disabled=true;proxy.makeEmpty()
      for(const [b,value] of ignored)b.disabled=value
      ignored.length=0
      group.visible=false;building.visible=true
      scene.userData.traceGeometry.version++
    }
  }
  function transform(c,q){
    const drop=max(0,-c.y),air=clamp((c.age-q.delay)*1.6,0,1),crush=clamp(drop/3.48,0,1)
    const u=max(.18*air,crush),v=q.variation,t=q.yaw
    const wall=q.kind===2,slab=q.kind===1,post=q.kind===3
    const facing=q.side||1
    const initial=q.y+c.y
    const depth=c.top+c.y
    const slide=(wall?1.24:slab?.44:post?.68:1.57)*v
    const y=initial+(depth-initial-.064)*u
    position.set(q.x+c.dx+u*(slide*cos(q.angle)+t),max(.06,y+u*(v*.71-.21)),
      q.z+c.dz+u*(slide*sin(q.angle)+facing*(q.side?1+2.6*v:.39)))
    const angle=(wall||post?facing*(1.24+v*.35):slab?.113*t:(1.12+v)*sin(q.angle))
    rot.set(c.rx+angle*u,c.rz+.67*u*t,c.rz+(slab?.15*t:post?.47*t:v*cos(q.angle))*u)
    matrix.makeRotationFromEuler(rot).multiply(q.home).setPosition(position)
    q.b.mesh.setMatrixAt(q.i,matrix)
    q.b.first=min(q.b.first,q.i);q.b.last=max(q.b.last,q.i)
    if(q.bound){
      q.matrix.copy(matrix);q.inverse.copy(matrix).invert();q.bound.copy(unit).applyMatrix4(matrix)
    }
  }
  function transfer(dt,night){
    powder.update(dt,night)
    if(!active)return
    if(!frame.demo||!frame.changedCells.size)return
    // Separate the dirty set from sleeping dynamics. Between substeps, a
    // single bay can receive several contacts and only its last transform
    // is uploaded. No walk of the other 9,972 members per frame.
    for(const c of frame.changedCells)for(const q of byCell[c.id])transform(c,q)
    frame.changedCells.clear()
    for(const b of streams)if(b.last>=b.first){
      const a=b.mesh.instanceMatrix
      // Multiple physics ticks may precede one draw (e.g. loading and
      // replay). Keep the union of dirty intervals until the renderer
      // consumes them. Clearing a previous pending interval strands a
      // settled upper slab at the last height seen by the GPU.
      const first=b.first*16,last=(b.last+1)*16
      const pending=a.updateRanges[0]
      if(pending){
        const hi=max(last,pending.start+pending.count)
        pending.start=min(first,pending.start);pending.count=hi-pending.start
      }else a.addUpdateRange(first,last-first)
      a.needsUpdate=true
      b.last=-1;b.first=Infinity
    }
  }
  function reset(){
    turn(false)
    powder.reset()
  }
  return {turn,reset,transfer,powder,prepare,get active(){return active},
    snapshot:()=>({members:total,panelColliders:rigids.length,plumes:powder.size()})}
}
