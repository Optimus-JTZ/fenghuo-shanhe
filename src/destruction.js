import * as T from '../vendor/three.module.js'
import {arcades20} from './arcade20.js'
import {rng,texture} from './materials.js'
import {streetDamage} from './street08.js'
import {aftermath,propagation,brickContacts} from './demolition11.js'

const V=T.Vector3,Q=T.Quaternion,PI=Math.PI
const clamp=T.MathUtils.clamp
const block=new T.Box3(new V(-.5,-.5,-.5),new V(.5,.5,.5))

// Bevel each edge of a masonry unit. Dust catches these facets as the wall peels apart.
function tumbled(){
  const g=new T.BoxGeometry(1,1,1,3,3,3),p=g.attributes.position
  const c=[]
  for(let i=0;i<p.count;i++){
    let x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    const edge=+(Math.abs(x)>.4)+ +(Math.abs(y)>.4)+ +(Math.abs(z)>.4)
    const shrink=1-(edge-1)*(.022+.016*Math.sin(x*14+y*34+z*13))
    const d=(v,sh)=>Math.sign(v)*(Math.abs(v)>.4?.5*shrink:sh)
    p.setXYZ(i,d(x,.446),d(y,.4),d(z,.45))
    const a=edge===1?.96:1.47
    c.push(a,a*.99,a*.94)
  }
  g.setAttribute('color',new T.Float32BufferAttribute(c,3))
  g.computeVertexNormals()
  return g
}

function fines(parent,r){
  const max=204,clouds=[]
  const puff=texture(256,256,(p,w,h)=>{
    for(let i=0;i<384;i++){
      const a=r(0,6.28),d=94*Math.pow(r(0,1),.71)
      const x=w*.5+d*Math.sin(a),y=h*.5+d*Math.cos(a)
      const s=r(10,35),g=p.createRadialGradient(x,y,0,x,y,s)
      g.addColorStop(0,'rgba(248,238,217,.32)');g.addColorStop(.57,'rgba(255,251,231,.13)');g.addColorStop(1,'rgba(255,255,247,0)')
      p.fillStyle=g;p.fillRect(x-s,y-s,2*s,2*s)
    }
  },false)
  const geo=new T.PlaneGeometry()
  const attr=new T.InstancedBufferAttribute(new Float32Array(max*4),4)
  geo.setAttribute('ash',attr)
  const mat=new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    uniforms:{puff:{value:puff},dim:{value:1}},
    vertexShader:`
      attribute vec4 ash;
      varying vec2 coord;
      varying float fade,light;
      void main(){
        coord=uv;fade=ash.z;light=ash.w;
        vec4 eye=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
        vec2 pt=position.xy*ash.x;
        float s=sin(ash.y),c=cos(ash.y);
        eye.xy+=mat2(c,-s,s,c)*pt;
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader:`
      uniform sampler2D puff;
      uniform float dim;
      varying vec2 coord;
      varying float fade,light;
      void main(){
        vec4 p=texture2D(puff,coord);
        vec3 dust=mix(vec3(.124,.086,.059),vec3(.57,.446,.29),clamp(light+.41*(coord.y-.45),.01,.99));
        gl_FragColor=vec4(p.rgb*dust*dim,p.a*fade);
      }`
  })
  const bank=new T.InstancedMesh(geo,mat,max),matrix=new T.Matrix4()
  bank.count=0;bank.frustumCulled=false;bank.renderOrder=3
  bank.name='碎砖烟尘';parent.add(bank)
  function emit(p,size,vx=0,vz=0,kind=0){
    if(clouds.length>=max||!kind&&clouds.length>=max-48)return
    clouds.push({p:p.clone(),vx:vx+r(-.5,.65),vy:r(.23,1.37),vz:vz+r(-.75,.73),
      size,kind,angle:r(0,6.28),spin:r(-.59,.59),age:0,
      life:r(1.03,2.17)*Math.sqrt(size)*(kind===2?1.5:kind===3?1.21:1),light:r(.11,.89)})
  }
  function update(dt,night){
    if(!clouds.length)return
    mat.uniforms.dim.value=night?.21:1
    for(let i=clouds.length-1;i>=0;i--){
      const c=clouds[i]
      c.age+=dt
      if(c.age>=c.life){clouds.splice(i,1);continue}
      c.vx+=(.5-c.vx)*dt;c.vy*=Math.exp(-dt*.59);c.vz*=Math.exp(-dt*1.35)
      c.p.x+=c.vx*dt;c.p.y+=c.vy*dt*(c.kind===3?.27:c.kind===2?.72:1);c.p.z+=c.vz*dt;c.angle+=c.spin*dt
    }
    clouds.sort((a,b)=>a.p.z-b.p.z)
    let count=0
    for(const c of clouds){
      const u=c.age/c.life
      bank.setMatrixAt(count,matrix.makeTranslation(c.p.x,c.p.y,c.p.z))
      const density=c.kind===1?.68:c.kind===2?.39:c.kind===3?.49:.41
      attr.setXYZW(count++,c.size*(.29+1.61*Math.sqrt(u)),c.angle,density*(1-u)**1.64*Math.min(1,u*23+.24),c.light)
    }
    bank.count=count;attr.needsUpdate=true;bank.instanceMatrix.needsUpdate=true
  }
  return {emit,update,reset(){clouds.length=bank.count=0},count:()=>clouds.length}
}

// All simulation positions are in the district's coordinates. Ray blockers
// alone live in world space, shared with combat and grenade collision tests.
export function destruction(scene,exterior,boxes,ground){
  const {looseStructures,sample,stone,wood,heat}=exterior.userData.fractureSource
  const random=rng(765541),r=(a,b)=>a+random()*(b-a),pick=a=>a[Math.floor(random()*a.length)]
  const group=new T.Group();group.name='闸北 · 受损建筑';exterior.add(group)
  const dust=fines(group,r),sites=[],bodies=[],batches=[],active=[]
  const matrix=new T.Matrix4(),tmp=new V(),color=new T.Color(),euler=new T.Euler()
  const impact=new V(),delta=new Q()
  const localRay=new T.Ray(),entry=new V(),pt=new V()
  const rough=tumbled(),brickTones=[0x764c37,0x916b58,0x85674f,0x87624b,0x7d4f41,0x684639,0x685449]
  const beamTones=[0x715544,0x644a38,0x473629,0x594536],tileTones=[0x514c42,0x595651,0x3a3c3a,0x423f3e]
  function batch(g,m,name){
    const b={g,m,units:[],name}
    batches.push(b);return b
  }
  const brick=batch(rough,stone,'墙砖')
  const beam=batch(rough,wood,'木构')
  const chips=batch(new T.DodecahedronGeometry(.5),new T.MeshLambertMaterial({color:0xa39179}),'落地碎石')
  const chipPool=[]
  let chipAt=0,now=0,contacts=0
  const pile=new Map()
  const bed=(x,z)=>sample(clamp(x,-25.8,25.8),clamp(z,-43.5,-.1))
  const cell=(x,z)=>Math.floor(x*4)+Math.floor(z*4)*512
  const contact=brickContacts()
  const dressing=aftermath(scene,group,ground,bed,dust,scatter,rough,stone,wood,boxes)
  function newSite(type,x,z){
    const obj={type,x,z,parts:[],sections:[],broken:false,damage:0,start:-1,loose:null}
    // Fallen masonry still intercepts street-level rounds. Loose fragments
    // outside the main heap are visual only, keeping the five routes clear.
    if(type==='wall')obj.heap=section(obj,true)
    sites.push(obj);return obj
  }
  function section(s,heap=false){
    const box=new T.Box3(),a={s,box,heap,units:[],touched:false}
    // Broad phase is the same Box3 used for all other obstacles. Resolve a
    // ray that entered the proxy against the actual oriented brick or beam.
    // A broken shutter or a missing brick should leave a real sight line.
    box.surfaceTrace=(ray,hit)=>{
      let nearest=Infinity
      for(const u of a.units){
        if(u.state>=2||!ray.intersectBox(u.box,entry))continue
        localRay.copy(ray).applyMatrix4(u.inv)
        if(!localRay.intersectBox(block,pt))continue
        pt.applyMatrix4(u.world)
        const d=ray.origin.distanceToSquared(pt)
        if(d<nearest){nearest=d;hit.copy(pt)}
      }
      return nearest<Infinity
    }
    boxes.push(box);s.sections.push(a);return a
  }
  function part(a,b,p,q,w,h,d,c){
    const dims=new V(w,h,d)
    const u={a,b,id:b?.units.length,p,q,w,h,d,dims,init:p.clone(),base:q.clone(),color:c,
      vel:new V(),spin:new V(),state:0,start:0,age:0,hits:0}
    if(a){
      a.units.push(u);a.s.parts.push(u)
      u.world=new T.Matrix4().compose(p,q,dims)
      u.world.elements[13]+=ground
      u.inv=u.world.clone().invert()
      u.box=block.clone().applyMatrix4(u.world)
      a.box.union(u.box)
    }
    b?.units.push(u);bodies.push(u)
    return u
  }
  function panel(name,red){
    const tex=texture(768,164,(ctx,w,h)=>{
      ctx.fillStyle=red?'#633d29':'#293734';ctx.fillRect(0,0,w,h)
      ctx.lineWidth=5;ctx.strokeStyle='#d5ad6b';ctx.strokeRect(10,10,w-20,h-20)
      ctx.lineWidth=1;ctx.strokeRect(20,20,w-40,h-40)
      ctx.fillStyle='#edc783';ctx.font='bold 110px KaiTi, SimSun, serif'
      ctx.textAlign='center';ctx.textBaseline='middle'
      ;[...name].reverse().forEach((ch,i)=>ctx.fillText(ch,w*(i+.5)/name.length,h*.55))
      for(let i=0;i<2200;i++){
        ctx.fillStyle=i%3?'#241d1547':'#f0d8ac38'
        ctx.fillRect(r(0,w),r(0,h),r(1,5),r(1,10))
      }
    },false)
    return batch(new T.BoxGeometry(), new T.MeshLambertMaterial({map:tex}),name)
  }
  for(const m of looseStructures){
    if(m.type!=='wall'){
      const p=m.group.position.clone(),dims=m.bounds.getSize(new V()),s=newSite(m.type,p.x,p.z)
      const u=part(section(s),null,p,new Q(),dims.x,dims.y,dims.z,0xffffff)
      u.node=m.group;s.loose=u
      if(m.type==='awning'){
        const yaw=new Q().setFromAxisAngle(new V(0,1,0),m.yaw)
        function strut(a,x,y,z,w,h,d,rx=0,rz=0){
          const p=new V(x,y,z).applyQuaternion(yaw);p.x+=m.x;p.z+=m.z
          part(a,beam,p,new Q().setFromEuler(euler.set(rx,0,rz)).premultiply(yaw),w,h,d,0x796347)
        }
        for(const side of [-1,1]){
          const a=section(s)
          for(const dir of [-1,1]){
            const h=dir>0?2.39:2.94
            strut(a,side*1.33,(h+.82)/2,dir*.8,.079,h-.82,.079)
          }
          strut(u.a,0,side>0?2.34:2.9,side*.8,3.12,.08,.09)
          strut(a,side*1.33,2.61,0,.079,.087,1.91,.336)
          strut(a,side*1.036,1.97,.792,.096,.86,.093,0,-side*.831)
        }
      }
      continue
    }
    const {x,z,w,angle}=m,s=newSite('wall',x,z),large=Math.abs(x)<10
    const yaw=new Q().setFromAxisAngle(new V(0,1,0),angle)
    const place=(a,b,c,i,j,k,width,height,depth,rx=0,ry=0,rz=0)=>{
      const p=new V(i,j,k).applyQuaternion(yaw);p.x+=x;p.z+=z
      const q=new Q().setFromEuler(euler.set(rx,ry,rz,'YXZ')).premultiply(yaw)
      return part(a,b,p,q,width,height,depth,c)
    }
    const H=.145,pier=large&&x<0?.573:.856,opening=w-2*pier
    // Reverse the corner return on the second house so the exposed rooms
    // have distinct silhouettes. The top courses step back at the torn edge.
    const side=x>0?1:-1,steps=large?(x>0?17:15):Math.abs(z)<9?10:13
    const left=section(s),right=section(s),sill=section(s),crown=section(s)
    const base=.237,lintel=base+steps*H
    function course(a,j,l,span,k=0,rot=0){
      let rem=span,start=l
      while(rem>.035){
        let d=rem<.459?rem:j%2&&start===l?.18:r(.281,.352)
        if(rem-d<.12)d=rem
        const offset=start+.5*d
        place(a,brick,pick(brickTones),offset*Math.cos(rot),base+H*(j+.5),k-offset*Math.sin(rot),
          d-.005,H-.005,r(.353,.384),0,r(-.027,.027)+rot,r(-.019,.019))
        rem-=d;start+=d
      }
    }
    for(let j=0;j<steps;j++){
      course(left,j,-w/2,pier)
      course(right,j,w/2-pier,pier)
      if(j<(large?(x>0?5:1):2))course(sill,j,-opening*.5,opening)
    }
    place(crown,beam,0x524239,0,lintel+.092,0,w+.036,.184,.406)
    if(large){
      const rear=section(s),floor=section(s),tiles=section(s),posts=section(s)
      const joists=section(s),returns=section(s),wing=section(s)
      const lightStone=[0xc6ad86,0xb7ac90,0xab9980,0x847565]
      const soot=[0x3b322a,0x312923,0x282322]
      const deck=lintel+1.143
      for(let j=0;j<steps+6;j++){
        const depth=r(1.87,2.91)-Math.max(0,j-10)*.106
        let k=-.19
        while(-k<.19+depth-.08){
          const d=Math.min(.19+depth+k,r(.277,.39))
          place(rear,brick,pick(brickTones),side*(w/2-.19),base+(j+.5)*H,k-d*.5,.354,H-.006,d-.006)
          k-=d
        }
        if(j<13){
          // Jagged upright at the opposite return reveals the interior
          // of the collapsed bay. Alternate pieces of lime render and brick.
          const length=Math.ceil((13-j)*.44+random())
          for(let i=0;i<length;i++)
            place(returns,brick,pick(brickTones),-side*(w/2-.15),base+(j+.5)*H,-.34-i*.316,
              .312,H-.005,.308,r(-.031,.031),r(-.046,.046))
        }
      }
      for(let j=0;j<6;j++)course(crown,steps+j+1,-w*.5,w)
      place(floor,beam,0x4e392b,0,deck,-.096,w+.16,.168,.571)
      for(let i=0;i<9;i++){
        const xx=(i-4)*w/9
        const len=r(1.28,3.15),out=r(.31,.68)
        place(floor,beam,pick(beamTones),xx,deck-.011,-len*.5+out,.119,.157,len,.015,.036*r(-1,1),0)
        for(let j=0;j<(i===0||i===7?1:3);j++){
          place(tiles,brick,pick(tileTones),xx,deck+.13+j*.078,out-j*.337,w/9-.006,.068,.419,.22,0,r(-.095,.095))
        }
      }
      // A half-storey above the shop, with a returning party wall, broken
      // parapet, exposed lintels and the remains of a slumped timber truss.
      const upper=x>0?13:6
      for(let j=0;j<upper;j++){
        const width=(w-.11)*Math.max(.14,.942-j*(.88/upper)+r(-.09,.078))
        course(floor,steps+9+j,side===1?w*.5-width:-w*.5,width,-.172)
        const length=Math.ceil((upper-j)*.37)
        for(let k=0;k<length;k++)
          place(returns,brick,pick(brickTones),side*(w/2-.16),base+(steps+9+j+.5)*H,-.54-k*.31,.315,H-.006,.306)
      }
      // A broken outer pilaster with stepped stone cap, not a flat jamb.
      for(let j=0;j<8;j++){
        const he=.283+(j%2)*.091
        place(posts,brick,pick(lightStone),side*(w*.5-.154),.434+j*.35,.174,.319,he,.17,0,r(-.056,.056))
      }
      for(const j of [.38,lintel-.06,deck+.071])
        place(posts,brick,pick(lightStone),side*(w*.5-.154),j,.232,.48,.152,.294,0,0,r(-.077,.077))
      place(joists,beam,pick(soot),side*(w*.5-.195),deck+upper*H*.5,-.344,.162,upper*H+.59,.173,0,0,-side*.103)
      place(joists,beam,pick(soot),side*.66,deck+upper*H*.74,-.12,2.67,.177,.197,.076,.21,side*.39)
      place(joists,beam,pick(soot),side*.715,deck+upper*H*.58,-.41,.11,1.52,.107,.24,.07,side*.816)
      for(let k=0;k<5;k++){
        const xx=side*(.059+.384*k)
        place(joists,beam,pick(soot),xx,deck+upper*H*.74+.39*(side*xx-.66),-.45,
          .108,.14,r(1.19,2.66),r(-.14,.52),r(-.22,.21),side*.388)
      }
      // Leaning floor planks and a collapsed lattice wall fill the torn side.
      for(let j=0;j<6;j++){
        const xx=-side*(w*.5-.111+j*.041),len=r(1.83,3.16)
        place(wing,beam,pick(beamTones),xx,.49+len*.354,-1.65+j*.334,.174,len,.274,
          r(-.189,.159),r(-.16,.16),-side*.59)
      }
      place(wing,beam,pick(soot),-side*(w*.5+.021),1.534,-.71,.134,.148,2.78,-.211,.23,.73)
      place(wing,beam,pick(soot),-side*(w*.5+.089),.973,.13,.097,2.194,.111,.383,.063,-side*.504)
      for(let j=0;j<7;j++){
        const xx=side*(.86+j*.128)
        place(wing,beam,pick(soot),xx,.323+r(-.069,.16),-.874,.092,.094,r(1.63,3.29),r(-.37,.212),r(-.23,.19))
      }
      for(const q of [-1,1]){
        place(q===1?right:left,beam,0x3f3025,q*(opening/2-.053),lintel-.856,.035,.093,1.766,.211)
        place(q===1?right:left,beam,0x4c3e33,q*(w*.5-.38),lintel-.184,.252,.154,1.49,.161,0,0,-q*.52)
      }
      const planks=section(s)
      place(sill,beam,0x594739,0,base+(x>0?.775:.18),.017,opening+.13,.143,.53)
      for(let j=0;j<(x>0?4:7);j++)place(planks,beam,pick(beamTones),side*(-opening*.44+j*.145),x>0?1.758:1.36,.091,.132,
        x>0?r(1.27,1.59):r(1.72,2.26),.077,r(-.131,.21),r(-.33,.26),r(-.08,.08))
      place(planks,beam,pick(soot),-side*opening*.258,1.452,.182,.918,.087,.082,0,.09,side*.245)
      const sign=panel(x>0?'順記米行':'永泰五金',x<0)
      const listing=x>0?-.047:.19
      place(crown,sign,0xffffff,0,lintel+.62,.272,w-.29,.681,.122,0,0,listing)
      for(let q of [-1,1])place(crown,beam,0x563923,-q*.35*Math.sin(listing),lintel+.62+q*.35,.275,w-.17,.04,.158,0,0,listing)
    }else{
      // Side-lane walls with missing upper courses.
      for(let j=0;j<5;j++){
        const width=w*(1-j*.18)
        course(crown,steps+1+j,side>0?w*.5-width:-w*.5,width)
      }
      for(let i=-2;i<=2;i++){
        const h=lintel-(base+H*2)
        place(sill,beam,pick(beamTones),i*.167,base+H*2+h*.5,.018,.07,h,.078,0,0,r(-.039,.039))
      }
    }
  }
  for(let i=0;i<215;i++){
    const size=r(.03,.122)
    chipPool.push(part(null,chips,new V(0,-2,0),new Q(),size*1.4,size*.69,size,pick(brickTones)))
  }
  for(const b of batches){
    b.mesh=new T.InstancedMesh(b.g,b.m,b.units.length)
    b.mesh.name=b.name
    b.mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    b.mesh.castShadow=b!==chips;b.mesh.receiveShadow=true
    b.mesh.frustumCulled=false
    group.add(b.mesh)
  }
  function write(u){
    if(u.node){
      u.node.position.copy(u.p)
      u.node.quaternion.copy(u.q)
      return
    }
    const b=u.b
    b.mesh.setMatrixAt(u.id,matrix.compose(u.p,u.q,u.dims))
    color.set(u.color)
    // Warm bounce from pre-existing street fires follows moving brickwork.
    if(b===brick||b===beam){
      const {x,y,z}=u.p
      for(const [fx,fy,fz,falloff] of heat){
        const w=1-((x-fx)**2+(y-fy)**2+(z-fz)**2)/falloff
        if(w<=0)continue
        const k=w*w
        color.r+=k*.277;color.g+=k*.055;color.b+=k*.006
      }
    }
    b.mesh.setColorAt(u.id,color)
    b.dirty=true
  }
  function upload(){
    for(const b of batches)if(b.dirty){
      b.mesh.instanceMatrix.needsUpdate=b.mesh.instanceColor.needsUpdate=true
      b.dirty=false
    }
  }
  function refresh(a){
    // One ray volume for each load-bearing section. An exhausted section is
    // parked below the street so a bullet can pass through the new opening.
    a.box.makeEmpty()
    for(const u of a.units)if(u.state<2)a.box.union(u.box)
    if(a.box.isEmpty()){
      a.box.min.set(a.s.x,ground-4,a.s.z)
      a.box.max.copy(a.box.min)
    }
    a.touched=false
  }
  function reset(){
    district.reset()
    arcade.damage.restore()
    contact.reset();dressing.reset()
    now=chipAt=contacts=0
    dust.reset();active.length=0;pile.clear()
    for(const u of bodies){
      u.p.copy(u.init);u.q.copy(u.base);u.vel.set(0,0,0);u.spin.set(0,0,0)
      u.state=u.start=u.age=u.hits=0;u.rest=null
      write(u)
    }
    for(const s of sites){
      s.broken=false;s.damage=0;s.start=-1
      if(s.heap)s.heap.units.length=0
      for(const a of s.sections)refresh(a)
    }
    upload()
  }
  function scatter(p,n,energy){
    for(let i=0;i<n;i++){
      const b=chipPool[chipAt++%chipPool.length]
      if(b.state===2)continue
      b.p.copy(p);b.state=2;b.age=0;b.hits=0
      b.vel.set(r(-1,1),r(.41,1.1),r(-1,1)).multiplyScalar(r(1.61,3.91)*energy)
      b.spin.set(r(-15,15),r(-15,15),r(-15,15))
      active.push(b)
    }
  }
  // States: attached, unsupported but delayed, falling, settled.
  function free(u,where,delay,power){
    if(u.state)return
    u.start=now+delay;u.state=1
    const dist=u.p.distanceTo(where),burst=power/(.62+dist*.7)
    u.vel.copy(u.p).sub(where).normalize().multiplyScalar(burst*1.16)
    u.vel.x+=r(-.74,.74)
    u.vel.y+=r(-.53,.97)
    u.vel.z+=r(-1.38,1.46)+u.p.y*.31
    const beamLength=Math.max(u.h,u.w,u.d)
    const turn=clamp(2.48/beamLength,.86,7)
    u.spin.set(r(-.76,1)*turn,r(-1,1)*turn,r(-1,1)*turn)
    if(u.node){
      if(u.a.s.type==='press'){
        u.vel.set(-.69,-.05,2.68)
        u.spin.set(1.06,.068,-.18)
      }else{
        u.vel.set(.13,1.11,3.41)
        u.spin.set(-.51,.41,-.22)
      }
    }
    active.push(u)
  }
  function fail(s,where,strength){
    s.broken=true;s.start=now;s.damage=1
    const schedule=s.type==='wall'?propagation(s,where):null
    if(schedule)dressing.strike(s,where,.43+strength*.31)
    const wing=where.x>s.x? -1:1
    for(const u of s.parts){
      const d=u.init.distanceTo(where)
      const front=schedule?.(u)
      // A distant wedge of the return wall stays tied into the foundation.
      // Keep original units and exact hits for the broken brick profile.
      if(front&&!u.state&&u.b===brick&&d>1.12&&u.init.y<.26+Math.max(0,wing*(u.init.x-s.x)-.41)*1.23+.16*r(0,1))continue
      const delay=(front?front.delay:Math.min(.57,.042*d+.086*u.init.y))+r(0,.07)
      if(!u.state){
        free(u,where,delay,strength*(front?.impulse??1))
        if(front){
          if(!front.direct&&u.b===brick){
            // Adjacent courses peel in short groups after the initial shock.
            const bond=Math.sin(13.6*u.init.y+1.88*u.init.x+u.init.z)
            u.start+=.094+.086*bond
            u.vel.z+=.42*bond
          }
          u.vel.x+=front.lean*.58;u.vel.z+=front.phase*.66
          if(front.slab){u.spin.multiplyScalar(.43);u.spin.z+=front.roll}
        }
      }
    }
    if(schedule)dressing.collapse(s.x+wing*.52,Math.max(.32,Math.min(3.1,where.y)),s.z-.47,wing,0,.79)
    const p=new V(s.x,Math.max(.28,Math.min(5,where.y)),s.z)
    for(let i=0;i<12;i++){
      tmp.copy(p);tmp.x+=r(-1.5,1.5);tmp.y+=r(.12,1.62);tmp.z+=r(-.68,.51)
      dust.emit(tmp,r(.91,2.42),r(-.73,.73),r(.31,1.64))
    }
    scatter(p,34,1.47)
    return 1
  }
  function blast(pos,power=1){
    if(pos.z>1)return 0
    impact.copy(pos);impact.y-=ground
    let failed=0
    for(const s of sites){
      if(s.broken)continue
      let dist=Infinity
      for(const a of s.sections)dist=Math.min(dist,a.box.distanceToPoint(pos))
      const ratio=dist/(power*4.82)
      if(ratio>1.32)continue
      s.damage+=clamp(1.93-ratio,0,1)
      if(s.damage>=1){
        failed+=fail(s,impact,power*2.84)
      }else{
        if(s.type==='wall')dressing.strike(s,impact,.66*power)
        for(const u of s.parts)if(!u.node&&u.box.distanceToPoint(pos)<dist+.73)free(u,impact,r(.01,.32),1.86)
        dust.emit(tmp.set(s.x,1.56,s.z),1.85)
      }
    }
    const struck=arcade.blast(pos,power)
    return failed+district.blast(pos,power)+Number(struck)
  }
  function shot(pos,dir){
    if(pos.z>-.117)return 0
    if(arcade.shot(pos,dir))return 0
    if(pos.z>-3.6)return 0
    impact.copy(pos);impact.y-=ground
    for(const s of sites){
      if(s.broken)continue
      for(const a of s.sections){
        if(a.heap||a.box.distanceToPoint(pos)>.045)continue
        if(!a.units.some(u=>!u.state&&u.box.distanceToPoint(pos)<.045))continue
        s.damage+=s.type==='wall'?.34:.53
        dust.emit(impact,.81,-dir.x*.62,-dir.z*.72)
        scatter(impact,9,.66)
        if(s.damage>=1)return fail(s,impact,.75)
        if(s.type==='wall')dressing.strike(s,impact,.34)
        let closest=Infinity
        for(const u of a.units)if(!u.state&&!u.node)closest=Math.min(closest,u.box.distanceToPoint(pos))
        for(const u of a.units){
          if(u.node||u.state||u.box.distanceToPoint(pos)>closest+.14+s.damage*.22)continue
          free(u,impact,r(0,.13),.91)
          u.vel.addScaledVector(dir,1.5)
        }
        return 0
      }
    }
    return district.shot(pos,dir)
  }
  function settle(u){
    const s=u.a?.s
    if(!s?.heap||Math.abs(u.p.z-s.z)>1.07||Math.abs(u.p.x-s.x)>1.73)return
    const world=new T.Matrix4().compose(u.p,u.q,u.dims)
    world.elements[13]+=ground
    const box=block.clone().applyMatrix4(world)
    if(box.max.y>ground+.96)return
    for(let lane=-16;lane<=16;lane+=8)if(lane>=box.min.x-1.22&&lane<=box.max.x+1.22)return
    if(!s.heap.units.length)s.heap.box.makeEmpty()
    s.heap.box.union(box)
    s.heap.units.push({state:0,world,box,inv:world.clone().invert()})
  }
  function halfY(u){
    const {x,y,z,w}=u.q
    const sx=Math.abs(2*(x*y+w*z)),sy=Math.abs(1-2*(x*x+z*z)),sz=Math.abs(2*(y*z-w*x))
    return .5*(sx*u.w+sy*u.h+sz*u.d)
  }
  function advance(u,dt){
    const {p,q,vel:v,spin}=u
    const sign=u.node&&u.a.s.type==='press',awning=u.node&&u.a.s.type==='awning'
    if(u.state===1){
      if(now<u.start)return false
      u.state=2;u.a.touched=true
      if(u.b===brick && random()<.059)dust.emit(p,.94)
    }
    u.age+=dt
    v.y-=9.81*dt;p.addScaledVector(v,dt)
    delta.setFromEuler(euler.set(spin.x*dt,spin.y*dt,spin.z*dt,'XYZ'))
    q.premultiply(delta).normalize()
    const h=halfY(u),key=cell(p.x,p.z)
    // Quantized resting heights approximate stacking without the O(n²)
    // contact cost of pairing hundreds of tumbling bricks in a single blast.
    let floor=bed(p.x,p.z)+(pile.get(key)||0)
    const s=u.a?.s
    if(s&&!u.node&&Math.abs(p.z-s.z)<.29&&Math.abs(p.x-s.x)<1.73)
      floor=Math.max(floor,s.type==='awning'?.84:.25)
    if(p.y-h<floor){
      p.y=floor+h
      if(v.y<0){
        if(!u.hits){
          contacts++
          if(sign||awning||u.b!==chips&&random()<.074){
            dust.emit(p,u.node?2.45:r(.48,1.39),.21,v.z*.12)
            scatter(p,u.node?17:3,.53)
          }
        }
        u.hits++
        v.y*=-.19;v.x*=.67;v.z*=.64;spin.multiplyScalar(.64)
      }
    }
    if((u.hits>=2&&p.y-h<floor+.024&&Math.abs(v.y)<.61)||u.age>2.8){
      if(!u.rest){
        // Keep the current yaw. Tip each piece onto its nearest broad face.
        const flat=new Q()
        const azimuth=Math.atan2(2*(q.x*q.z+q.w*q.y),1-2*(q.x*q.x+q.y*q.y))
        const angle=sign?1.48:awning?-.32:u.h>u.d?Math.sign(spin.x||1)*1.57:0
        flat.setFromEuler(euler.set(angle+r(-.17,.17),azimuth,r(-.146,.146),'YXZ'))
        u.rest=flat
      }
      q.slerp(u.rest,1-Math.exp(-dt*12))
      p.y=floor+halfY(u)
      v.y=0;v.x*=.78;v.z*=.78
      if(u.hits>13||u.age>3.1){
        u.state=3;u.rest=null
        settle(u)
        if(u.b===brick){
          const pad=pile.get(key)||0
          pile.set(key,Math.min(.58,pad+Math.min(.128,u.h*.62)))
        }
      }
    }
    return u.state===3
  }
  function update(dt,t,night){
    if(dt>0)dressing.update(dt,night)
    district.update(dt)
    arcade.damage.update(dt,night)
    if(dt<=0||!active.length&&!dust.count())return
    let left=Math.min(dt,.14)
    while(left>.000001){
      const step=Math.min(left,1/90);left-=step;now+=step
      if(active.length>1)contact.solve(active)
      for(let i=active.length-1;i>=0;i--){
        const u=active[i],done=advance(u,step)
        // Physics may step several times before one image. Write the final
        // transform and heat tint only once, including the last resting pose.
        if(done||left<=.000001&&u.state===2)write(u)
        if(done){
          active[i]=active[active.length-1]
          active.pop()
        }
      }
    }
    for(const s of sites)for(const a of s.sections)if(a.touched)refresh(a)
    dust.update(dt,night);upload()
  }
  function snapshot(){
    const more=district.snapshot()
    return {...dressing.stats(),active:active.length+more.active,dust:dust.count(),contacts:contacts+more.contacts,brickContacts:contact.count(),
      scars:dressing.count(),ash:dressing.ash(),solidDebris:sites.reduce((n,s)=>n+(s.heap?.units.length||0),0),
      parts:bodies.length-chipPool.length+more.parts,streetRanges:more.ranges,wireSpans:more.wireSpans,rigidParts:more.props,activeRigid:more.rigids,rigidContacts:more.impulses,
      settled:bodies.filter(u=>u.state===3).length+more.settled,
      sites:sites.map(s=>({x:s.x,z:s.z,type:s.type,damage:s.damage,broken:s.broken,
        boxes:s.sections.map(a=>[...a.box.min.toArray(),...a.box.max.toArray()])})).concat(more.sites)}
  }
  // Checkpoints carry the actual settled transforms, including the gaps
  // through individual bricks. Loose chips and transient dust expire.
  function save(){
    const moved=[],flight={}
    bodies.forEach((u,i)=>{
      if(!u.a||!u.state)return
      const row=[i,...u.p.toArray(),...u.q.toArray()].map((v,k)=>k?Math.round(v*10000):v)
      if(u.state<3){
        row.push(...[...u.vel.toArray(),...u.spin.toArray()].map(v=>Math.round(v*1000)))
        flight[i]=[u.state,Math.max(0,u.start-now),u.age,u.hits]
      }
      moved.push(row)
    })
    return {layout:bodies.length,damage:sites.map(s=>s.damage),moved,district:district.save(),rooms20:arcade.damage.snapshot(),flight,scars:dressing.save()}
  }
  function restore(data){
    if(!data||data.layout!==bodies.length||!Array.isArray(data.damage)||!Array.isArray(data.moved))return
    sites.forEach((s,i)=>{
      s.damage=Number.isFinite(data.damage[i])?clamp(data.damage[i],0,1):0
      s.broken=s.damage>=1
    })
    for(const row of data.moved){
      if(!Array.isArray(row)||(row.length!==8&&row.length!==14)||!row.every(Number.isFinite))continue
      const u=bodies[row[0]]
      if(!u?.a||u.state)continue
      u.p.fromArray(row,1).multiplyScalar(.0001)
      u.q.fromArray(row,4).normalize()
      if(row.length===14){
        u.vel.fromArray(row,8).multiplyScalar(.001)
        u.spin.fromArray(row,11).multiplyScalar(.001)
        const phase=data.flight?.[row[0]]
        u.state=2
        if(Array.isArray(phase)&&phase.length===4&&phase.every(Number.isFinite)){
          u.state=phase[0]===1?1:2;u.start=clamp(phase[1],0,2);u.age=clamp(phase[2],0,3.2);u.hits=phase[3]
        }
        active.push(u)
      }else{
        u.state=3;settle(u)
        if(u.b===brick){
          const k=cell(u.p.x,u.p.z)
          pile.set(k,Math.min(.58,(pile.get(k)||0)+Math.min(.128,u.h*.62)))
        }
      }
      write(u)
    }
    for(const s of sites)for(const a of s.sections)refresh(a)
    arcade.damage.restore(data.rooms20)
    district.restore(data.district)
    if(!data.rooms20)district.inherit20()
    if(Array.isArray(data.scars))dressing.restore(data.scars)
    upload()
  }
  const plan=exterior.userData.fractureSource.street
  const arcade=scene.userData.arcades20=plan.street20=arcades20(exterior,plan)
  const offset20=new V()
  arcade.onGlass19=p=>scene.userData.onGlass19?.(offset20.copy(p).setY(p.y+exterior.position.y))
  arcade.onDebris19=(p,gain,wood)=>scene.userData.onDebris19?.(offset20.copy(p).setY(p.y+exterior.position.y),gain,wood)
  const district=streetDamage(plan,boxes,ground,bed,dust,scatter,()=>{
    const s=sites.find(x=>x.type==='press')
    if(s&&!s.broken)return fail(s,s.loose.init,1.7)
    return 0
  },dressing)
  reset()
  return {update,reset,blast,shot,snapshot,save,restore,arcade}
}
