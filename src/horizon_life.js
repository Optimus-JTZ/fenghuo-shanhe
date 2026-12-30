import * as T from '../vendor/three.module.js'
const pi=Math.PI,tau=pi*2
const V=T.Vector3,C=T.Color

// One stream of particles for all distant flues. The velocity and lifetime
// are in metres and seconds, so the plume does not depend on the frame rate.
export function vapour(parent,uniforms,sources,boat=false){
  const g=new T.BufferGeometry(),pos=[],params=[]
  for(const [x,y,z,spread] of sources)for(let i=0;i<22;i++){
    pos.push(x,y,z)
    params.push((i+.5)/22,Math.sin((i+7)*2.7013+x),spread)
  }
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('plume',new T.Float32BufferAttribute(params,3))
  const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms,
    vertexShader:`
      uniform float uClock;
      attribute vec3 plume;
      varying float fade,spin,phase;
      void main(){
        float s=plume.z;
        float a=fract(plume.x+uClock/(3.7+s*.6));
        float f=plume.y;
        vec3 p=position+s*vec3(${boat?'-3.8':'5.81'}*a*a+(f+.48*sin(5.*a+uClock))*a*.69,
          (4.32+.41*f)*(1.63*a-.63*a*a),a*(f+.65));
        vec4 mv=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*mv;
        gl_PointSize=clamp((.44+2.38*a)*s*710.*projectionMatrix[1][1]/max(.3,-mv.z),.1,186.);
        fade=smoothstep(.0,.038,a)*(1.-smoothstep(.14,1.,a))*.438;
        spin=a*2.31+f*4.38;phase=f;
      }`,
    fragmentShader:`
      uniform float uNight;
      varying float fade,spin,phase;
      float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
      float tex(vec2 q){
        vec2 a=floor(q);vec2 b=fract(q);b=b*b*(3.-2.*b);
        return mix(mix(hash(a),hash(a+vec2(1,0)),b.x),mix(hash(a+vec2(0,1)),hash(a+vec2(1)),b.x),b.y);
      }
      void main(){
        vec2 v=gl_PointCoord*2.-1.;
        float s=sin(spin),c=cos(spin);
        vec2 st=mat2(c,-s,s,c)*v;
        float m=tex(st*2.3+phase*31.)+.39*tex(st*6.2);
        float a=fade*(1.-smoothstep(.05,1.,length(v)+.31*(m-.7)))*m;
        vec3 soot=mix(vec3(.121,.114,.109),vec3(.053,.067,.091),uNight);
        gl_FragColor=vec4(soot*(.68+.56*m),a);
      }`})
  const obj=new T.Points(g,mat);obj.renderOrder=2;obj.frustumCulled=false
  obj.name='风中烟迹';parent.add(obj)
}

// Street profiles are in metres. A shorter step is paired with a higher
// cadence, and coat length, hat shape and the arm carrying a parcel are
// independent of shoulder width. The entire quay still uses two draws.
export function walkers(bank,shore,watchers=[]){
  // Route ends, depth, travel rate, height, build, stride, arm swing,
  // forward lean, coat, headwear, accessory and pigment.
  const routes=[
    [-68,-47,74.56,.071,1.69,.99,1.17,.83,.13,.16,1,0,0x4b4f55],
    [-52,-32,75.17,.083,1.58,.83,1.01,.69,.07,.35,3,1,0x79463a],
    [-44,-33,75.81,.139,1.78,1.08,1.35,.88,.08,.12,0,2,0x48443c],
    [-32,-20,74.56,.162,1.63,1.01,1.12,.74,.06,.29,2,3,0x2e3537],
    [-15,-2,75.15,.127,1.84,.95,1.45,1.01,.05,.14,1,0,0x7c7260],
    [-7,14,75.77,.095,1.52,.89,.93,.54,.16,.44,4,1,0x494651],
    [-14,1,74.57,.121,1.72,1.17,1.24,.78,.12,.19,2,3,0x8b7863],
    [4,20,74.56,.10,1.61,.86,1.08,.89,.07,.32,3,2,0x5a6054],
    [6,16,75.15,.141,1.77,.92,1.30,.55,.18,.45,0,4,0x69382e],
    [42,61,75.91,.13,1.70,1.26,1.13,.68,.09,.09,2,0,0x6a6560],
    [40,51,74.68,.151,1.57,.91,.98,1.06,.08,.24,4,1,0x394b50],
    [51,79,75.28,.074,1.75,1.03,1.27,.93,.04,.31,1,3,0x483a46]
  ]
  const {sin,cos,sqrt,max,min}=Math
  const frac=x=>x-Math.floor(x)
  const h=(k,s)=>frac(sin(k*6.13+s*39.41)*19371.71)
  const trousers=[0x312e2c,0x373433,0x34343c,0x464034,0x242832]
  const hair=[0x332b27,0x47372b,0x39312c,0x302728,0x534f47]
  const cloth=[0x8b795f,0x744536,0x5b584f,0x3e494a,0x625448]
  const count=routes.length+watchers.length
  if(!count)throw Error('Empty waterfront')
  const mat=new T.MeshBasicMaterial({color:0xffffff,fog:false})
  const limbs=new T.InstancedMesh(new T.CylinderGeometry(.84,1,1,5),mat,count*17)
  const heads=new T.InstancedMesh(new T.SphereGeometry(1,7,5),mat,count*5)
  for(const m of [limbs,heads]){
    m.frustumCulled=false;m.name='沿河行人';bank.add(m)
    m.instanceMatrix.setUsage(T.DynamicDrawUsage)
    m.userData.walking=routes.length;m.userData.watching=watchers.length
  }
  const tmp=new T.Object3D(),dir=new V(),up=new V(0,1,0),dye=new C()
  let index=0,spheres=0,first=true
  function limb(c,x,y,z,X,Y,Z,r){
    dir.set(X-x,Y-y,Z-z)
    tmp.position.set((x+X)/2,(y+Y)/2,(z+Z)/2);tmp.scale.set(r,dir.length(),r)
    tmp.quaternion.setFromUnitVectors(up,dir.normalize())
    tmp.updateMatrix();limbs.setMatrixAt(index,tmp.matrix)
    if(first)limbs.setColorAt(index,dye.set(c))
    index++
  }
  function ball(c,x,y,z,w,h,d){
    tmp.position.set(x,y,z);tmp.scale.set(w,h,d);tmp.quaternion.identity()
    tmp.updateMatrix();heads.setMatrixAt(spheres,tmp.matrix)
    if(first)heads.setColorAt(spheres,dye.set(c))
    spheres++
  }
  function head(x,y,z,k,w,cap,face){
    const c=hair[k%hair.length],s=w*.34+.66
    ball(0xb68d6a,x,y,z,.106*s,.143,.107*s)
    ball(c,x-.026*face,y+.088,z+.015,.12*s,.081,.122*s)
    if(cap===1||cap===2)ball(c,x+.024*face,y+.064,z-.008,cap===1?.153:.188,.025,cap===1?.146:.174)
    if(cap===3)ball(c,x-.094*face,y+.047,z+.073,.069,.071,.065)
    if(cap===4)ball(cloth[k%5],x-.021*face,y+.061,z+.022,.139,.128,.131)
  }
  // Propagation time and individual delay are evaluated in campaign time,
  // so a paused game, a checkpoint restart and a hidden water pass agree.
  let last=-1,bang=-100,power=0,X=0,Z=0
  const smooth=(a,b,t)=>{const x=min(1,max(0,(t-a)/(b-a)));return x*x*(3-2*x)}
  function startle(t,x,z,k){
    const d=sqrt((x-X)**2+(z-Z)**2)
    const dt=t-bang-d/342-.065-.59*h(k,7)
    return min(1,power*(.078+1.04*h(k,5))*min(1,105/d))*
      smooth(0,.115+.16*h(k,8),dt)*(1-smooth(.35+.27*h(k,4),1.22+1.16*h(k,6),dt))
  }
  const profiles=watchers.map(({x,z,k,n,height,c})=>{
    const width=.81+.38*h(k,1),tall=height+.13*h(k,15)-.06
    return {x,z,k:k+15,n,tall,c,width,cap:Math.floor(5*h(k,4)),step:.086+.053*h(k,10),
      side:h(k,3)<.5?1:-1,phase:tau*h(k,5),hem:.11+h(k,14)*.33,offset:h(k,12)-.5,
      shade:new C(c).multiplyScalar(.82+h(k,9)*.39),reach:.82+.34*h(k,2)}
  })
  const update=(t,night)=>{
    if(night)mat.color.setRGB(.21,.168,.149)
    else mat.color.setRGB(.661,.59,.491)
    if(t>=last&&t-last<.041)return
    last=t;index=spheres=0
    for(let j=0;j<routes.length;j++){
      const [a,b,z,rate,tall,width,stride,swing,lean,hem,hat,load,coat]=routes[j]
      const center=(a+b)*.5,R=(b-a)*.5,phase=t*rate+j*4.2
      const x=center+sin(phase)*R,speed=cos(phase),face=Math.tanh(12*speed)
      const fright=startle(t,x,z,j),step=x*2/stride,mask=min(1,Math.abs(speed)*3.4)
      const y=shore+tall*(.475-.132*fright)+(.016+.019*swing)*mask*cos(step*tau+.07*j)
      const h=tall*(.341-.048*fright),u=x+face*(mask*lean+.16*fright)
      const neck=y+h,depth=z-.115*fright
      limb(coat,x,y-hem,z,u,neck,depth,.187*width)
      head(u+face*(.037+fright*.061),neck+.138-.061*fright,depth,j,width,hat,face)
      for(let s of [-1,1]){
        const k=(step+(s+1)*.5+256)%2
        const rise=k>1?sin(pi*(k-1)):0
        const ankle=x+mask*stride*.5*(k<1?.5-k:-.5+(k-1)-.247*sin((k-1)*tau))
        const height=shore+.052+(.069+.049*swing)*rise*mask
        const knee=x+(ankle-x)*.5+face*(.048+.124*mask*rise+.15*fright),zz=z+s*.085*width
        const kp=(height+y)*.5+.044*rise
        limb(trousers[j%5],x,y,zz,knee,kp,zz,.081*width)
        limb(trousers[j%5],knee,kp,zz,ankle,height,zz,.071*width)
        limb(0x221d18,ankle-.046*face,height,zz,ankle+.153*face,height,zz,.055)
        const carry=load!==0&&s===(load%2?-1:1)
        const q=carry?.15:swing,reverse=ankle-x
        const elbow=x-.43*reverse*q+.084*face*fright
        const hand=x-.93*reverse*q+face*(.076+.11*fright)
        const arm=carry?0:fright,uz=depth+s*.216*width
        limb(coat,u,neck-.054,depth+s*.149*width,elbow,y+.22+.11*arm,uz,.067*width)
        limb(coat,elbow,y+.22+.11*arm,uz,hand,y+.018+.53*arm,uz,.056*width)
        if(carry&&load===1)limb(0x805337,hand,y,uz,hand,y-.263,uz,.13)
        if(carry&&load===2)limb(0x796652,u,neck-.047,uz,x,y-.034,uz,.042)
        if(carry&&load===3)ball(0x8d6e50,hand,y-.11,uz,.135,.119,.11)
        if(carry&&load===4)limb(0x744f30,hand,y,uz,x+.24*face,shore+.025,uz,.024)
      }
      if(load===2)ball(0x776046,x,y-.065,z+.197*width,.122,.152,.094)
      if(j%4===0)limb(cloth[j%5],u,neck-.018,depth,u,neck+.054,depth,.15*width)
    }
    // Small gestures remain in silhouette at the far bank. Keep feet planted
    // while the knees buckle, backs bend and a few spectators cover their ears.
    for(const {x,z,k,n,tall,c,width,cap,step,side,phase,hem,offset,shade,reach} of profiles){
      const fear=startle(t,x,z,k),look=sin(phase+t*(.58+.24*offset))
      const weight=side*(.028+.024*look),f=shore+.042
      const hip=shore+tall*(.472-.126*fear)
      const neck=hip+tall*(.35-.055*fear)+.008*sin(t*2.2+phase)
      const u=x+weight,v=u+.031*look+.057*offset,w=z-.034-.165*fear
      limb(shade,u,hip-hem,z,v,neck,w,.196*width)
      head(v+.041*look+.069*offset,neck+.142-.068*fear,w-.032-.092*fear,k,width,cap,look)
      for(const s of [-1,1]){
        const foot=x+s*step,zz=z+s*offset*.24,knee=(f+hip)*.5
        limb(trousers[k%5],foot,f,zz,foot,knee,zz-.04-.16*fear,.065*width)
        limb(trousers[k%5],foot,knee,zz-.04-.16*fear,u+s*.08,hip,z,.077*width)
        const active=side===s,raised=active&&n<.165
        const flag=raised?(1-fear)*(.97+.06*sin(t*3+phase)):0
        const cover=active&&n>.27?fear:0
        const elbowX=v+s*(.225*width+.093*flag+.071*fear)
        const handX=v+s*(.227*width+.135*flag-.106*cover)
        const elbowY=neck-.294*reach+.352*flag+.193*cover
        const handY=neck-.516*reach+.917*flag+.614*cover+(active&&n>.72?.172:0)
        limb(c,v+s*.138*width,neck-.048,w,elbowX,elbowY,w-.069,.058*width)
        limb(shade,elbowX,elbowY,w-.069,handX,handY,w-.126,.053*width)
        if(raised)limb(0xb6a590,handX-.129,handY+.047,w-.129,handX+.13,handY+.047,w-.129,.087)
      }
    }
    first=false;limbs.count=index;heads.count=spheres
    limbs.instanceMatrix.needsUpdate=heads.instanceMatrix.needsUpdate=true
  }
  update.shock=(t,p,strength)=>{bang=t;X=p.x;Z=p.z;power=strength;last=-1}
  update.reset=()=>{bang=-100;last=-1;power=0}
  return update
}

