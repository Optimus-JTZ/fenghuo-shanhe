import * as T from '../vendor/three.module.js'

const V=T.Vector3,Q=T.Quaternion,M=T.Matrix4
const {PI,sin,cos,abs,max,min,sqrt}=Math
const UP=new V(0,1,0)
const waves=['first','second','west','press','blockade','stand','sortie','roofhold','raiders']
const clamp=t=>max(0,min(1,t))
const smooth=t=>clamp(t)**2*(3-2*clamp(t))

// Original late-thirties radial monoplane. The mesh is in metres, nose
// along -Z. Bake static details into one indexed surface so that panel
// lines, bracing, wheel spats and cylinders are not separate draw calls.
function airframe(){
  const body=new T.Group(),rotor=new T.Group()
  body.name='北市上空 · 單座戰鬥機'
  const alloy=0x9ea194,shade=0x666b60,edge=0x484a40,coal=0x252522,red=0x9d241e
  const matte=new T.MeshStandardMaterial({vertexColors:true,metalness:.28,roughness:.46,side:T.DoubleSide})
  const pos=[],norm=[],pigment=[],indices=[],tint=new T.Color()
  const m=new M(),v=new V(),q=new Q(),nmat=new T.Matrix3(),tmp=new V()
  const sphere=new T.SphereGeometry(1,16,10),rod=new T.CylinderGeometry(1,1,1,9)
  const panel=new T.BoxGeometry(1,1,1),ring=new T.TorusGeometry(1,.025,5,40)
  const disk=new T.CircleGeometry(1,40)
  function place(g,col,x=0,y=0,z=0,w=1,h=1,d=1,rx=0,ry=0,rz=0){
    if(rx?.isQuaternion)q.copy(rx)
    else q.setFromEuler(new T.Euler(rx,ry,rz))
    m.compose(tmp.set(x,y,z),q,v.set(w,h,d));nmat.getNormalMatrix(m)
    const p=g.attributes.position,n=g.attributes.normal,ix=g.index,start=pos.length/3
    tint.set(col)
    for(let i=0;i<p.count;i++){
      v.fromBufferAttribute(p,i).applyMatrix4(m);pos.push(v.x,v.y,v.z)
      v.fromBufferAttribute(n,i).applyNormalMatrix(nmat);norm.push(v.x,v.y,v.z)
      const light=.895+.105*max(0,v.y)+.027*sin(11.2*p.getX(i)+9.34*p.getZ(i))
      pigment.push(tint.r*light,tint.g*light,tint.b*light)
    }
    if(ix)for(let i=0;i<ix.count;i++)indices.push(start+ix.array[i])
    else for(let i=0;i<p.count;i++)indices.push(start+i)
  }
  function beam(a,b,r,col=edge){
    const A=new V(...a),B=new V(...b),mid=A.clone().lerp(B,.5),dir=B.sub(A)
    const len=dir.length()
    place(rod,col,...mid.toArray(),r,len,r,new Q().setFromUnitVectors(UP,dir.normalize()))
  }
  function shell(rows,count,fn,col){
    const p=[],idx=[]
    for(let j=0;j<rows.length;j++)for(let k=0;k<count;k++){
      const a=2*PI*k/count,i=j*count+k,b=j*count+(k+1)%count
      p.push(...fn(rows[j],cos(a),sin(a)))
      if(j)idx.push(i-count,b-count,i,i,b-count,b)
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(idx)
    g.computeVertexNormals();place(g,col)
  }
  function finish(group){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    g.setAttribute('normal',new T.Float32BufferAttribute(norm,3))
    g.setAttribute('color',new T.Float32BufferAttribute(pigment,3))
    g.setIndex(indices)
    const mesh=new T.Mesh(g,matte)
    mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh)
    pos.length=norm.length=pigment.length=indices.length=0
  }
  const hull=([z,w,h,y],a,b)=>[w*a,h*b+y,z]
  const sections=[[-2.49,.56,.58,.03],[-2.16,.616,.631,.033],[-1.35,.598,.678,.071],
    [-.76,.58,.669,.063],[.08,.544,.623,.073],[.96,.459,.522,.106],
    [1.83,.355,.422,.137],[2.82,.243,.316,.191],[3.71,.151,.239,.247],
    [4.365,.087,.149,.292],[4.58,.008,.041,.31]]
  shell(sections,40,hull,alloy)
  for(const [z,w,h,y] of sections.slice(2,-1))place(ring,shade,0,y,z,w,h,.466)
  shell([[-3.348,.493,.507,.037],[-3.294,.624,.637,.037],[-3.19,.688,.692,.041],
    [-2.7,.694,.698,.04],[-2.36,.681,.688,.04],[-2.31,.652,.66,.04]],48,hull,0x30312c)
  place(ring,shade,0,.04,-3.302,.603,.616,.964)
  place(disk,coal,0,.04,-3.116,.652,.652,1,0,PI)
  for(let j=0;j<9;j++){
    const a=j*PI*2/9,x=sin(a),y=cos(a)
    beam([x*.176,.039+y*.176,-3.18],[x*.541,.039+y*.541,-3.18],.093,shade)
    for(const r of [.316,.375,.431,.485])beam([x*r,.039+y*r,-3.18],[x*(r+.026),.039+y*(r+.026),-3.18],.108,0x383832)
    place(panel,edge,x*.684,.04+y*.684,-2.42,.261,.036,.183,0,0,-a)
  }
  place(sphere,alloy,0,.039,-3.37,.223,.223,.462)
  // Chord, thickness and dihedral all vary along the span. The thinner
  // outer sections end in a rounded tip instead of a scaled flat plate.
  for(const s of [-1,1]){
    const wing=[[.152,-.22,-1.937,.705,.187],[.93,-.226,-1.911,.691,.176],[1.42,-.29,-1.886,.67,.171],
      [2.22,-.218,-1.841,.58,.151],[3.71,-.092,-1.706,.411,.114],[4.58,-.018,-1.572,.237,.082],
      [5.047,.028,-1.437,.08,.064],[5.36,.063,-1.27,-.078,.049],[5.581,.097,-1.022,-.302,.039],[5.683,.111,-.711,-.613,.016]]
    const foil=([x,h,a,b,t],c,d)=>[s*x,h+d*t*(1-.377*c)+.021*(1-c*c),a+(b-a)*(.5+.5*c)]
    shell(wing,32,foil,alloy)
    const tail=[[.03,.274,2.74,4.229,.086],[1.15,.341,3.039,4.251,.066],[1.77,.378,3.34,4.113,.046],[1.983,.396,3.693,3.84,.017]]
    shell(tail,20,foil,0xa7a899)
    beam([s*.174,.242,3.84],[s*1.817,.368,3.912],.015,edge)
    for(let j=1;j<wing.length;j++){
      const point=([x,h,a,b,t],dy)=>[s*x,h+t*dy,a+.799*(b-a)]
      for(const side of [1,-1])beam(point(wing[j-1],side*.672),point(wing[j],side*.672),.012,edge)
      if(j===3||j===5){
        const row=wing[j]
        for(let k=0;k<20;k++){
          const a=k*PI/10,b=(k+1)*PI/10
          beam(foil(row,cos(a),sin(a)),foil(row,cos(b),sin(b)),.009,shade)
        }
      }
    }
    for(const side of [-1,1]){
      const y=-.044+side*.121
      place(disk,red,s*4.108,y,-.789,.621,.618,1,-side*PI/2,0,.078*s)
    }
    place(disk,red,s*.373,.127,1.807,.33,.33,1,0,s*PI/2-.112*s)
    // Fixed faired undercarriage, struts and a thin exposed tyre.
    const x=s*1.299
    place(sphere,shade,x,-.932,-1.04,.132,.684,.279,.053,.018,-s*.091)
    place(sphere,alloy,s*1.353,-1.522,-.996,.215,.297,.618,-.097)
    place(rod,coal,s*1.354,-1.648,-1.109,.249,.194,.249,0,0,PI/2)
    beam([s*.417,-.372,-.418],[x,-1.383,-.985],.041)
    beam([s*.493,-.281,-1.666],[x,-1.319,-.956],.038)
    beam([s*.554,-.041,-2.268],[s*.686,-.184,-1.94],.068,0x43372d)
    beam([s*1.87,-.255,-1.781],[s*1.87,-.244,-2.16],.042,coal)
    for(let j=0;j<6;j++)place(panel,shade,s*.578,.16,-1.968+j*.137,.05,.234,.055,-.24)
    for(let j=0;j<8;j++)beam([s*.39,.514,-1.806+j*.198],[s*.469,.418,-1.838+j*.198],.011,edge)
  }
  // Vertical stabiliser and rudder.
  shell([[.231,3.126,4.435,.095],[.81,3.319,4.554,.086],[1.298,3.518,4.51,.057],
    [1.582,3.671,4.414,.04],[1.746,3.922,4.204,.015],[1.77,4,4.1,.005]],28,
    ([y,a,b,r],c,d)=>[d*r,y,a+(b-a)*(.5+.5*c)],0x8a9083)
  beam([0,.082,3.693],[0,-.206,3.846],.048)
  place(rod,coal,0,-.224,3.846,.142,.097,.142,0,0,PI/2)
  for(const s of [-1,1]){
    beam([s*.09,.488,4.105],[s*.037,1.658,4.161],.018,edge)
    beam([s*.071,1.19,3.62],[s*.063,1.151,4.45],.048,red)
  }
  // Windshield, pilot, coaming, sight post and antenna.
  place(sphere,0x282618,0,.62,-.164,.431,.184,.841)
  place(sphere,0x544332,0,.728,-.084,.231,.22,.173)
  place(sphere,0x423529,0,.98,-.133,.137,.157,.14)
  place(sphere,0x292a24,0,1.038,-.224,.158,.051,.075)
  for(const sign of [-1,1]){
    beam([sign*.371,.597,-.801],[sign*.218,1.1,-.547],.031)
    beam([sign*.218,1.1,-.547],[sign*.193,1.046,.167],.028)
    beam([sign*.193,1.046,.167],[sign*.328,.614,.604],.031)
  }
  beam([-.222,1.108,-.553],[.222,1.108,-.553],.031)
  beam([0,.571,.712],[0,1.573,.775],.023)
  beam([0,1.572,.775],[0,1.671,3.936],.008,coal)
  finish(body)
  const canopy=new T.Mesh(new T.SphereGeometry(1,28,12),new T.MeshStandardMaterial({color:0x547282,roughness:.18,metalness:.36,transparent:true,opacity:.41,depthWrite:false}))
  canopy.position.set(0,.634,-.144);canopy.scale.set(.387,.516,.783)
  body.add(canopy)
  for(let i=0;i<3;i++){
    const a=i*2*PI/3
    place(sphere,coal,-.803*sin(a),.803*cos(a),0,.119,.756,.043,0,.172,a)
    place(sphere,0xc19a4d,-1.496*sin(a),1.496*cos(a),0,.053,.062,.031,0,0,a)
  }
  finish(rotor)
  const blur=new T.Mesh(new T.CircleGeometry(1.55,48),new T.MeshBasicMaterial({color:0x413729,transparent:true,opacity:.088,side:T.DoubleSide,depthWrite:false}))
  rotor.add(blur);rotor.position.set(0,.039,-3.482);body.add(rotor)
  return {body,rotor}
}

// A brief pair of fading wakes, shed behind the tips as the aircraft
// pulls up. Their sampled positions stay in street space as it turns.
function wake(parent){
  const count=26,vertices=new Float32Array(count*4*3),uv=[],index=[]
  for(let wing=0;wing<2;wing++){
    for(let i=0;i<count;i++){
      const a=2*(wing*count+i)
      uv.push(i/(count-1),0,i/(count-1),1)
      if(i)index.push(a-2,a-1,a,a,a-1,a+1)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.BufferAttribute(vertices,3).setUsage(T.DynamicDrawUsage))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(index)
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{amount:{value:0}},
    vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec2 v;uniform float amount;void main(){
        float plume=(1.-v.x)*(1.-smoothstep(.03,.49,abs(v.y-.5)))*smoothstep(0.,.09,v.x);
        gl_FragColor=vec4(.64,.67,.69,plume*amount);
        #include <colorspace_fragment>
    }`
  })
  const mesh=new T.Mesh(geo,material);mesh.frustumCulled=false;parent.add(mesh)
  const point=new V(),last=new V(),perp=new V(),forward=new V(),origin=new V(),rot=new Q()
  return (sample,t,eye,factor)=>{
    mesh.visible=factor>.009
    if(!mesh.visible)return
    material.uniforms.amount.value=factor
    for(let i=0;i<count;i++){
      const life=i/(count-1)
      sample(t-life*1.281,origin,rot)
      forward.set(0,0,-1).applyQuaternion(rot)
      for(let j=0;j<2;j++){
        const s=j?1:-1
        point.set(s*5.518,.074,-.523).applyQuaternion(rot).add(origin)
        point.y+=life*(.183*sin(11*life+3.6*t+s)-.694)
        point.x+=.17*life*cos(8*life+t)
        perp.subVectors(eye,point).cross(forward).normalize().multiplyScalar(.065+life*.564)
        for(let k=0;k<2;k++)last.copy(point).addScaledVector(perp,k?1:-1).toArray(vertices,6*(j*count+i)+3*k)
      }
    }
    geo.attributes.position.needsUpdate=true
  }
}

function gunfire(parent){
  const paint=new T.MeshBasicMaterial({color:0xffffff,depthWrite:false,transparent:true,blending:T.AdditiveBlending,toneMapped:false})
  const streaks=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,5),paint,40)
  const lights=new T.InstancedMesh(new T.SphereGeometry(1,8,5),paint,36)
  for(const mesh of [streaks,lights]){
    mesh.count=0;mesh.frustumCulled=false
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    parent.add(mesh)
  }
  const loop=Array.from({length:7},()=>({t:-40,a:new V(),b:new V(),dir:new V(),len:0}))
  const m=new M(),rot=new Q(),scale=new V(),start=new V(),end=new V(),delta=new V(),col=new T.Color()
  function add(pool,a,b,r,color,gain){
    if(pool.count===pool.instanceMatrix.count)return
    delta.subVectors(b,a)
    const len=delta.length()
    if(len<.001)return
    rot.setFromUnitVectors(UP,delta.normalize())
    m.compose(start.lerpVectors(a,b,.5),rot,scale.set(r,len,r))
    pool.setMatrixAt(pool.count,m)
    pool.setColorAt(pool.count++,col.set(color).multiplyScalar(gain))
  }
  function flare(p,size,brightness){
    if(lights.count===lights.instanceMatrix.count)return
    lights.setMatrixAt(lights.count,m.makeScale(size,size,size).setPosition(p))
    lights.setColorAt(lights.count++,col.set(0xffa33f).multiplyScalar(brightness))
  }
  function emit(i,t,a,b){
    const s=loop[i%loop.length]
    s.a.copy(a);s.b.copy(b);s.t=t
    s.dir.subVectors(s.b,s.a);s.len=s.dir.length()
    s.dir.normalize()
  }
  function render(t){
    lights.count=streaks.count=0
    for(let i=0;i<loop.length;i++){
      const s=loop[i],age=t-s.t
      if(age<0||age>.226||s.len<.02)continue
      const travel=s.len/635
      if(age<.048){
        flare(s.a,.143,4.2*(1-age/.048))
        end.copy(s.a).addScaledVector(s.dir,.588)
        add(streaks,s.a,end,.061,0xffb747,3.9)
      }
      if(age<travel+.034){
        const lo=max(0,(age-.034)*635),hi=min(s.len,(age+.009)*635)
        if(hi>lo){
          const a=start.copy(s.a).addScaledVector(s.dir,lo)
          end.copy(s.a).addScaledVector(s.dir,hi)
          add(streaks,a,end,.029,0xffae5d,3.23)
        }
      }
      const hit=age-travel
      if(hit>0&&hit<.133){
        const power=1-hit/.133
        flare(s.b,.096*power,2.68*power)
        for(let j=0;j<4;j++){
          const angle=i*1.19+j*2.32
          const f=hit*2.91
          end.set(s.b.x+cos(angle)*f,s.b.y+hit*(2.441+j*.96-8.5*hit),s.b.z+sin(angle)*f)
          const a=start.lerpVectors(s.b,end,.62)
          add(streaks,a,end,.016,0xff9842,2.59*power)
        }
      }
    }
    for(const g of [lights,streaks]){
      g.visible=g.count>0
      if(!g.count)continue
      g.instanceMatrix.needsUpdate=true;g.instanceColor.needsUpdate=true
    }
  }
  return {emit,render,reset(){for(const s of loop)s.t=-40;lights.count=streaks.count=0}}
}

const phase=[3.7,4.371,5.032]
const bulletTime=i=>phase[Math.floor(i/6)]+i%6*.072
export function strafe13(scene){
  const root=new T.Group(),{body,rotor}=airframe()
  root.name='北市 · 低空掠襲';root.visible=false;root.add(body);scene.add(root)
  const vapor=wake(root),guns=gunfire(root)
  const position=body.position
  const data=scene.userData.plane13={position,pos:position,x:0,y:0,z:0,t:0,elapsed:0,active:false,firing:false,side:-1,pass:0,burst:0,ground:-3.75}
  const ahead=new V(),basis=new M(),gunPos=new V(),rotation=new Q()
  let stage='',patrol=-1,round=-1,ordinal=0,last=-1,nReleased=0,passes=0,shots=0,variation=0
  function stop(){
    root.visible=data.active=data.firing=false
    data.burst=0
    guns.reset()
  }
  function reset(){
    stage='';last=-1;patrol=round=-1;shots=passes=nReleased=0
    data.pass=data.t=data.elapsed=0;stop()
  }
  function sample(t,out,turn){
    const d=t-4.5,side=data.side
    const a=Math.tanh(.933*d),taper=sqrt(1+4.31*d*d)
    // Clear the roofline of the near shops, passing south of the tall
    // industrial stacks, then roll away without crossing the warehouse.
    const lane=-38.39+.51*variation
    const street=data.ground===0
    out.set(-side*((d-.591)*31.87+1.62*d*d*d*.134),
      data.ground+21.86+3.37*(taper-1)+.536*d*d+.264*variation,
      lane+6.18*a)
    if(street)out.z-=6.21*(1-smooth((abs(out.x)-17)/15))
    if(side===1&&d<0){
      const arc=smooth((-d-.06)/.48)
      out.z+=3.441*arc
    }
    ahead.set(-side*(31.87+.65124*d*d),14.5247*d/taper+1.072*d,5.76594*(1-a*a)).add(out)
    basis.lookAt(out,ahead,UP)
    turn.setFromRotationMatrix(basis)
    const roll=side*(-.312+.606*smooth((d+1.36)/1.7)+.221*sin(1.247*d+.441*variation))
    const w=turn.w,x=turn.x,y=turn.y,z=turn.z,u=sin(roll*.5),v=cos(roll*.5)
    turn.set(x*v+y*u,y*v-x*u,z*v+w*u,w*v-z*u)
  }
  function fire(i,t){
    const hand=i%2?1:-1,burst=Math.floor(i/6),dir=-data.side
    sample(t,gunPos,rotation)
    const from=new V(hand*1.87,-.244,-2.182).applyQuaternion(rotation).add(gunPos)
    const n=i%6,shifting=[-1.52,.06,1.34][(ordinal+round)%3]
    const lane=dir*([-12.52,-.64,11.77][burst]+n*1.204+shifting)
    const z=[-23.33,-15.441,-7.846][burst]+n*.712+variation
    const target=new V(lane+.35*sin(i*4.36+round),data.ground+.04,z+.369*cos(5.19*i+ordinal))
    const collision=scene.userData.strafeHit?.(from,target,i)
    const actual=collision?.isVector3?collision:collision?.point?.isVector3?collision.point:target
    guns.emit(i,t,from,actual);shots++
  }
  function update(dt,time,night,camera,state,draw=true){
    const duty=state?.duty,air=duty?.on&&duty.kind==='air'
    const name=air?'roofhold':state?.stage,id=waves.indexOf(name),wave=air?100+duty.leg:state?.patrol||0
    if(id<0||state.done||state.travel||state.sortieReady||state.cleared||state.visiting&&!state.field){
      if(data.active)stop()
      if(id<0){stage='';last=-1;round=-1}
      return
    }
    const clock=air?duty.time:Number.isFinite(state.elapsed)?state.elapsed:time
    if(stage!==name||clock+.003<last||patrol!==wave){
      stage=name;patrol=wave;ordinal=id+wave;round=-1;stop()
    }
    last=clock
    const delay=1.8+(id%3)*.173,period=14.176+1.147*(id%4)
    if(clock<delay)return
    const pass=Math.floor((clock-delay)/period),t=clock-delay-pass*period
    if(t>9.5){if(data.active)stop();return}
    data.ground=state.floor===1?0:state.floor===7||state.place==='roof'?-24.5:-3.75
    const enter=round!==pass
    if(enter){
      round=pass;nReleased=0;data.divert15=false;passes++;data.pass=pass
      data.side=(ordinal+pass)%2===0?-1:1
      variation=[-.82,.61,-1.147,1.181,0][(ordinal+pass*3)%5]
      guns.reset()
      // Restoring mid-stage must not replay an entire burst in one tick.
      while(nReleased<18&&bulletTime(nReleased)<t-max(.131,dt))nReleased++
    }
    data.t=data.elapsed=t;data.active=root.visible=true
    sample(t,position,body.quaternion)
    if(air&&data.divert15){const pull=smooth((t-data.turn15)/1.52);position.y+=10.6*pull;body.rotateZ(.53*pull)}
    data.x=position.x;data.y=position.y;data.z=position.z
    data.burst=phase.findIndex(v=>t>=v&&t<=v+.446)+1
    data.firing=data.burst>0
    if(enter)scene.userData.flyBy?.(data.side)
    while(nReleased<18&&bulletTime(nReleased)<=t+.00001){
      if(!air||!data.divert15)fire(nReleased,bulletTime(nReleased));nReleased++
    }
    rotor.rotation.z=-t*128.19
    if(!draw)return
    vapor(sample,t,camera?.position||UP,(night?.06:.206)*smooth((t-2.4)/1.6)*(1-smooth((t-6.19)/1.8)))
    guns.render(t)
  }
  function snapshot(){
    return {stage,active:data.active,pass:data.pass,passes,shots,burst:data.burst,firing:data.firing,side:data.side,
      t:data.t,position:position.toArray(),ground:data.ground,triangles:body.children[0].geometry.index.count/3}
  }
  return {update,reset,snapshot}
}
