import * as T from '../vendor/three.module.js'
import {batches,rng,texture,gradient} from './materials.js'
import {scans} from './props.js'
const PI=Math.PI, {sin,cos}=Math,H=PI/2, smooth=T.MathUtils.smoothstep
const V=T.Vector3

function bucketLabel(){
  const map=texture(896,448,(c,w,h)=>{
    const r=rng(5478)
    c.fillStyle='#852815';c.fillRect(0,0,w,h)
    c.font='bold 117px KaiTi,serif';c.fillStyle='#ebdbc4';c.textAlign='center'
    for(let u of [w*.25,w*.75])c.fillText('火防',u,274)
    for(let i=0;i<10837;i++){
      c.fillStyle=r()>.5?'#37170590':'#432a1773'
      c.fillRect(r()*w,r()*h,r()**10*17+1,r()**11*13+.5)
    }
    for(let i=0;i<810;i++){
      c.fillStyle=r()>.46?'#af765db0':'#381909af'
      c.fillRect(r()*w,(i%2===0?h:0)+(i%2===0?-1:1)*r()**2*43,1+r()*15,1+r()*7)
    }
  })
  return new T.MeshStandardMaterial({map,normalMap:scans.patina_nor_gl,roughness:.81,metalness:.2,side:T.DoubleSide})
}

function meshDust(){
  const map=texture(320,320,(c,w,h)=>{
    const r=rng(519)
    for(let i=0;i<1117;i++){
      const a=r()*2*PI,d=r()**.72*112
      const x=w*.5+d*sin(a),y=h*.5+d*cos(a),size=8+r()*31
      const g=c.createRadialGradient(x,y,0,x,y,size)
      g.addColorStop(0,'#ffecd641');g.addColorStop(1,'#ffeece00')
      c.fillStyle=g;c.fillRect(x-size,y-size,size*2,size*2)
    }
  },false)
  return map
}

export function fire09(root,kit){
  const {sub,wood,material,iron,shade,jute}=kit
  const r=rng(84765)
  const parent=sub(root,3.96,0,5.971,'近窗火点 · 消防砂')
  const b=batches(parent)
  const scorch=new T.MeshBasicMaterial({map:gradient([[0,'#ffffff'],[.4,'#ffffffc9'],[1,'#ffffff00']]),color:0x150f0a,transparent:true,opacity:.85,depthWrite:false})
  b.flat(scorch,0,.007,.06,2.14,1.88,-H)
  b.flat(scorch,.049,1.59,-.629,.778,1.59)
  b.flat(shade,.92,.011,-.076,.939,.877,-H)
  for(let i=0;i<12;i++){
    const a=r()*PI,d=r()*.57,x=cos(a)*d,z=sin(a)*d
    b.box(wood,x,.034+i*.016,z,.16+r()*.55,.043,.081,.14*r(),a,.24*r(),i%3?0x38281c:0x6c3b17)
    if(i%3===1)b.box(jute,x,.05,z,.258,.062,.29,.09*r(),a,.23,0x554132)
  }
  for(let i=0;i<68;i++){
    const x=r()*1.58-.79,z=r()*.944-.104,k=.017+r()*.03
    b.box(wood,x,k*.5,z,k,k*.54,k*.5,.4*r(),r()*PI,r()*.32,0x281911)
  }
  b.finish()
  const bucket=sub(parent,.94,.02,-.06,'旧朱漆沙桶')
  const p=batches(bucket)
  const profile=[[.149,.022],[.187,.331],[.188,.35],[.186,.354],[.178,.354],[.172,.312],[.141,.023]]
  p.put(new T.LatheGeometry(profile.map(v=>new T.Vector2(...v)),48),bucketLabel(),0,0,0,1,1,1,0,H,0)
  p.tube(iron,0,.021,0,.156,.021,.156,0,0,0,0x504535)
  for(const [y,a] of [[.025,.153],[.075,.159],[.333,.188],[.355,.188]]){
    p.put(new T.TorusGeometry(a,.005,8,48),iron,0,y,0,1,1,1,H,0,0,0x715b40)
  }
  const handle=new T.TorusGeometry(.194,.0041,7,46,PI)
  p.put(handle,iron,0,.305,.001,1,1,1,.541,0,0,0x5f563e)
  for(let s of [-1,1]){
    p.tube(iron,s*.187,.305,0,.014,.018,.014,0,0,H,0xa88b62)
    p.box(iron,s*.184,.304,0,.009,.074,.034,0,0,.119*s,0x574337)
  }
  p.finish()
  const sandMat=new T.MeshStandardMaterial({color:0xa68454,roughness:.97,normalMap:scans.rubble_nor_gl,normalScale:new T.Vector2(.93,.93)})
  const fill=new T.Mesh(new T.CylinderGeometry(.171,.137,.31,42),sandMat)
  fill.position.set(0,.169,0);bucket.add(fill)
  // The extinguishing mound rises from the debris. One geometry stores
  // individual granules travelling on ballistic arcs out of the tilting pail.
  const dune=new T.SphereGeometry(1,61,33)
  const pos=dune.attributes.position
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
    const waviness=.102*sin(z*8+x*4)+.052*sin(z*21-x*7)+.023*cos(x*30-z*28)
    const h=Math.max(0,y)
    pos.setXYZ(i,x*(1+waviness)+.17*h,y*h*h+.27*waviness-.012,z*(1+waviness)+.14*x)
  }
  pos.needsUpdate=true;dune.computeVertexNormals()
  const mound=new T.Mesh(dune,sandMat)
  mound.position.set(.114,-.017,.14);mound.receiveShadow=mound.castShadow=true;parent.add(mound)
  const dust=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),sandMat,290)
  dust.count=0;dust.frustumCulled=false;parent.add(dust)
  const grains=Array.from({length:290},()=>({birth:.19+r()*.565,x:r()*.76-.293,y:r()*.061+.114,z:r()*.612-.143,w:.004+r()*.008,seed:r()*2*PI}))
  const d=new T.Object3D(),tip=new V()
  const size0=11,sprites=[],smokeMap=meshDust()
  const halo=gradient([[0,'#ffe299'],[.16,'#fc8f36bf'],[.45,'#c4441233'],[1,'#ffd58200']])
  const flare=new T.Sprite(new T.SpriteMaterial({map:halo,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:.57}))
  flare.position.set(.01,.55,.104);flare.scale.setScalar(2.73);parent.add(flare)
  const film=Array.from({length:4},(_,i)=>{
    const map=scans.flames.clone()
    map.repeat.set(.49,.49);map.offset.set(i%2*.5+.005,Math.floor(i*.5)*.5+.005);map.needsUpdate=true
    return map
  })
  for(let i=0;i<size0+12;i++){
    const hot=i<size0,map=hot?film[i%4]:smokeMap
    const flame=new T.Sprite(new T.SpriteMaterial({
      map,transparent:true,opacity:.42,depthWrite:false,
      blending:hot?T.AdditiveBlending:T.NormalBlending,
      color:hot?new T.Color(2.8,1.52,.701):new T.Color(.093,.08,.07)
    }))
    flame.renderOrder=hot?3:4;parent.add(flame)
    sprites.push({flame,hot,x:r()-.5,y:r()*.18,z:r()*.57-.11,offset:r(),speed:.62+r()*.51,width:.72+r()*.4})
  }
  const sparks=new T.BufferGeometry(),points=new T.Float32BufferAttribute(new Float32Array(124*3),3)
  sparks.setAttribute('position',points)
  const flecks=new T.Points(sparks,new T.PointsMaterial({size:.027,transparent:true,blending:T.AdditiveBlending,map:halo,color:new T.Color(4.2,2.1,.28),depthWrite:false}))
  flecks.frustumCulled=false;parent.add(flecks)
  const particleSeeds=Array.from({length:points.count},()=>[r(),r()*.92-.46,r()*.5,r()*.8+.57])
  const remains=['siege','blockade','orders','rearguard','stand','collect','finishPost']
  return (s,t,x,lamp)=>{
    parent.visible=s==='fire'||remains.includes(s)
    if(!parent.visible)return
    const progress=s==='fire'?x:1
    const blaze=1-smooth(progress,.29,.943)
    const sand=smooth(progress,.296,.913)
    const lift=smooth(progress,.039,.219)-smooth(progress,.732,.963)
    const tipAngle=1.953*smooth(progress,.089,.398)-.335*smooth(progress,.69,.935)
    bucket.rotation.z=tipAngle
    bucket.position.set(.94-.38*lift,.019+.591*lift+.183*smooth(progress,.06,.847),-.06+.211*lift)
    fill.scale.y=1-smooth(progress,.23,.689)
    fill.position.y=.016+.155*fill.scale.y;fill.visible=fill.scale.y>.004
    mound.visible=sand>.005;mound.scale.set(.774*sand,.314*sand,.684*sand)
    let n=0
    if(progress>0&&progress<1){
      bucket.updateMatrix()
      tip.set(-.167,.335,0).applyMatrix4(bucket.matrix)
      for(const a of grains){
        const f=(progress-a.birth)/.214
        if(f<=0||f>=1)continue
        const w=a.w
        d.position.set(tip.x*(1-f)+a.x*f,tip.y*(1-f)+a.y*f+.48*f*(1-f),tip.z*(1-f)+a.z*f)
        d.rotation.set(a.seed+f*7,a.seed+f*2,a.seed)
        d.scale.set(w,w*1.5,w);d.updateMatrix();dust.setMatrixAt(n++,d.matrix)
      }
    }
    dust.count=n;if(n)dust.instanceMatrix.needsUpdate=true
    const pulse=.97+.15*sin(t*15)+.09*sin(t*28.4)
    flare.material.opacity=blaze*.47*pulse
    flare.visible=blaze>.02
    if(s==='fire'){
      lamp.position.set(3.94+.095*sin(t*5),.86+.12*sin(t*11),6.14)
      lamp.color.setHex(0xff7528);lamp.intensity=blaze*16*pulse;lamp.distance=5.9
    }
    for(const {flame,hot,x,y,z,offset,speed,width} of sprites){
      const k=((hot?1.58:.311)*t*speed+offset)%1
      const f=sin(PI*k)
      flame.visible=hot?blaze>0:s==='fire'||s==='siege'&&t<6
      if(!flame.visible)continue
      if(hot){
        const spread=blaze*width
        flame.position.set(x*(1-.3*k)+.073*sin(6*k+2*t),y+.235+.477*k*spread,z)
        flame.scale.set(.853*spread*f,1.452*spread*(.52+.66*f)*pulse,1)
        flame.material.opacity=.91*f*blaze
        flame.material.rotation=.083*sin(offset*6+t*3)
      }else{
        const steam=smooth(progress,.27,.96)
        flame.position.set(x*.76+.45*k*k+.11*sin(5*k+t),.31+y+3.33*k,z+.32*k*k)
        flame.scale.setScalar((.67+1.2*k)*width)
        flame.material.color.setScalar(.056+.27*steam)
        flame.material.rotation=offset*6+t*.267
        flame.material.opacity=f*(.45-.17*steam)*(s==='siege'?1-t/6:1)
      }
    }
    flecks.visible=blaze>.005;flecks.material.opacity=blaze
    if(flecks.visible){
      particleSeeds.forEach(([phase,x,z,v],i)=>{
        const a=(phase+t*.7*v)%1
        points.setXYZ(i,x*(1-a*.27)+.11*sin(a*12+i),.28+2.55*v*a*blaze,z+sin(i*5+t)*a*.17)
      })
      points.needsUpdate=true
    }
  }
}
