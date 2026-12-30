// The camera is attached to the steerer's boat. Relatives keep their
// actual pitch, altered draft, staggered thwarts and small changes of trim.
import * as T from '../vendor/three.module.js'
import {rng} from './materials.js'
import {scans} from './props.js'
import {prop19} from './set19.js'
const {PI,sin,cos,min,max,abs,sqrt}=Math,H=PI/2
const V=T.Vector3, M=T.Matrix4
function item(root,key,x,y,z,angle=0,s=1){
  const obj=prop19(key+'27')
  const mesh=new T.Mesh(obj.g,obj.mat)
  mesh.name=obj.label;mesh.castShadow=mesh.receiveShadow=true
  mesh.position.set(x,y,z);mesh.rotation.y=angle;mesh.scale.setScalar(s)
  root.add(mesh);return mesh
}
export function deck27(k,deck){
  const {m}=k
  item(deck,'shutterlamp',-.782,.016,-.772,.448,1.048)
  item(deck,'hamper',1.086,.013,-.74,-1.11,.856)
  for(const sign of [-1,1]){
    item(deck,'marline',sign*.911,.017,.034,.491*sign,1.043)
    item(deck,'deckbags',sign*.421,.017,3.449,sign*.056,.801)
  }
  const tint=new T.MeshBasicMaterial({color:new T.Color(2.21,1.318,.303),toneMapped:false,transparent:true,opacity:.735,depthWrite:false})
  const wick=new T.Mesh(new T.SphereGeometry(.074,23,17),tint)
  wick.scale.set(.958,1.318,.94);wick.position.set(-.774,.231,-.756)
  wick.name='遮光灯 · 灯芯';deck.add(wick)
  const lamp=new T.PointLight(0xffae51,.964,3.672,1.9)
  lamp.position.set(-.641,.736,-1.126)
  deck.add(lamp)
  return t=>{const flicker=.925+.063*sin(t*6.93)+.025*cos(t*4.142)
    lamp.intensity=(k.night.value?2.546:1.191)*flicker;tint.opacity=(.26+.491*k.night.value)*flicker}
}
function batch(root,geo,mat,n,title,shadow=true){
  const g=new T.InstancedMesh(geo,mat,n)
  g.instanceMatrix.setUsage(T.DynamicDrawUsage);g.name=title;g.frustumCulled=false
  g.castShadow=shadow;g.receiveShadow=true
  root.add(g)
  return g
}
function catalogue(root,key,n,shadow=true){
  const m=prop19(key+'27')
  return batch(root,m.g,m.mat,n,m.label,shadow)
}
// Continuous sheer and flared strakes even for silhouettes at the limits
// of the fog. No cardboard outlines on the quartering view.
function distantHull(){
  const pos=[],col=[],uv=[],ix=[]
  function vertex(x,y,z,u,v,c,light){
    pos.push(x,y,z);uv.push(u,v)
    const hue=new T.Color(c)
    col.push(light*hue.r,light*hue.g,light*hue.b)
  }
  const hull=t=>.884*(1-.844*t*t)
  for(const s of [-1,1])for(let i=0;i<=18;i++){
    const t=i/9-1,y=.57+.429*t*t-.113*t
    for(let j=0;j<5;j++){
      const u=j/4
      const a=pos.length/3
      vertex(s*hull(t)*(.319+.835*sqrt(u)),y-1.049*(1-u),4.578*t,t*6,u*2,j===4?0xab8053:0x694a31,.56+.446*u)
      if(i&&j)ix.push(a-6,a-1,a,a,a-5,a-6)
    }
  }
  for(let i=0;i<=18;i++){
    const t=i/9-1,y=.572+.429*t*t-.113*t,a=pos.length/3
    for(const sign of [-1,1])vertex(sign*hull(t)*1.138,y,4.578*t,sign*.777,t*4.96,0x553e25,.871)
    if(i)ix.push(a-2,a,a+1,a+1,a-1,a-2)
  }
  const beam=(a,b,r,c,n=6)=>{
    const u=new V(...b).sub(new V(...a)).normalize(),w=new V().crossVectors(u,new V(.217,.863,.031)).normalize(),v=new V().crossVectors(u,w)
    const start=pos.length/3
    for(let j=0;j<=n;j++){
      const theta=j*2*PI/n
      const delta=w.clone().multiplyScalar(r*cos(theta)).addScaledVector(v,r*sin(theta))
      for(const p of [a,b]){
        vertex(p[0]+delta.x,p[1]+delta.y,p[2]+delta.z,j/n,p===a?0:1,c,.851+.147*sin(theta))
      }
      if(j){const n=start+j*2;ix.push(n-2,n,n-1,n-1,n,n+1)}
    }
  }
  beam([0,.411,-.904],[0,6.794,-.904],.066,0x725231)
  for(const s of [-1,1]){
    beam([.014,6.69,-.905],[.04,.934,4.256*s],.016,0x654d32,4)
    for(let j=0;j<5;j++){
      const z=-2.898+1.12*j,x=s*(.314+.049*sin(j*3.17))
      const h=1.304+.091*cos(j*2.847+s)
      beam([x,.629,z],[x,h-.14,z-.063],.162,0x7b6c41,8)
      beam([x,h-.24,z-.068],[x,h,z-.047],.093,0x916a49,8)
      beam([x,h-.04,z-.047],[x,h+.033,z-.047],.112,0xa29463,8)
      if(j%2===0)beam([x+s*.073,.772,z+.18],[x+s*.176,h+.197,z-.069],.018,0x4e3727)
    }
    beam([s*.062,.84,1.777],[s*2.73,.083,.151],.035,0x805d3a)
  }
  function sail(u,v){return [(u-.234)*(3.61-v*.738),1.38+4.634*v-.146*u+.286*v*u,-.897+.314*sin(PI*u)+.056*sin(10*PI*v)]}
  for(let j=0;j<=20;j++)for(let i=0;i<=12;i++){
    const u=i/12,v=j/20
    const p=sail(u,v),a=pos.length/3
    vertex(...p,2.12*u,2.913*v,j%4?0xe3c28d:0xba935d,.763+.197*v+.047*sin(47*u))
    if(i&&j)ix.push(a-14,a-1,a,a,a-13,a-14)
  }
  for(let i=0;i<6;i++)for(let j=0;j<4;j++)beam(sail(j/4,i/5),sail((j+1)/4,i/5),.031,0x936239,5)
  const g=new T.BufferGeometry()
  for(const [key,arr,size] of [['position',pos,3],['color',col,3],['uv',uv,2]])g.setAttribute(key,new T.Float32BufferAttribute(arr,size))
  g.setIndex(ix);g.computeVertexNormals()
  return g
}
function shade27(k,limit){
  const surface=new T.PlaneGeometry(5.087,13.42,10,21).rotateX(-H)
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{current:{value:new T.Vector2()},clock:k.clock,night:k.night,grain:{value:scans.floor_nor_gl}},
    vertexShader:`uniform vec2 current;uniform float clock;varying vec2 delta;varying float fade;
    void main(){
      vec4 wp=instanceMatrix*vec4(position,1.);
      vec2 river=wp.xz+current;
      vec4 a=river.x*vec4(.471,1.16,1.913,-1.302)+river.y*vec4(.821,-.338,1.518,3.13)+clock*vec4(2.35,2.77,-3.09,3.75);
      wp.y=-.449+dot(sin(a),vec4(.064,.046,.023,.014));
      delta=2.*(uv-.5);fade=1.-smoothstep(55.,107.,length(wp.xyz-cameraPosition));
      gl_Position=projectionMatrix*modelViewMatrix*wp;
    }`,
    fragmentShader:`uniform sampler2D grain;uniform float clock,night;varying vec2 delta;varying float fade;
    void main(){
      float s=texture2D(grain,delta*vec2(.6,2.21)+vec2(.08,-.24)*clock).r-.5;
      float r=length(delta*vec2(1.,.921))+.144*s;
      gl_FragColor=vec4(vec3(.031,.039,.037)*(1.-.831*night),(.644-.16*night)*fade*(1.-smoothstep(.331,.913,r)));
    }`})
  const mesh=batch(k.root,surface,m,limit,'船底 · 水面遮光',false)
  mesh.renderOrder=0
  return {mesh,init(x,d){m.uniforms.current.value.set(x,-d)}}
}


// Use actual cross benches with a varying number of people. All roots are
// tied to the vessel's local coordinates, never to a fixed world puddle.
export function bindFleet27(k,original){
  const {root}=k,r=rng(192049)
  const steps=Array.from({length:6},(_,i)=>catalogue(root,'deck'+i,56))
  const boats=catalogue(root,'sampan',8),sails=catalogue(root,'lugsail',8)
  const far=batch(root,distantHull(),new T.MeshLambertMaterial({
    map:scans.twill_Diffuse,side:T.DoubleSide,vertexColors:true,color:new T.Color(1.918,1.838,1.712)
  }),86,'船队 · 三列后续船只',true)
  const reflection=shade27(k,112)
  const all=[...steps,boats,sails,far,reflection.mesh]
  const motions=[],mat=new M(),pose=new T.Object3D(),world=new M(),hue=new T.Color()
  const groups=new Map()
  function seat(q,x,y,z,kind,no){
    const freq=.664+r()*.524,phase=r()*PI*2,w=.892+r()*.154,h=.883+r()*.187
    const a=PI+(no%3===1?.19:-.121)+(r()-.5)*.31
    const mesh=steps[kind],i=mesh.count++
    mesh.setColorAt(i,hue.setRGB(.716+.398*r(),.731+.215*r(),.652+.281*r()))
    q.riders.push({x,y,z,mesh,i,freq,phase,w,h,a})
  }
  for(const g of all)g.count=0
  function add(q,lane,z,type){
    const track=q.side*(type==='far'?lane+2:lane)
    q.lane=track;q.startZ=z;q.type=type;q.riders=[]
    q.rest=r()*PI*2;q.bob=.49+.51*r()
    q.hull??=new T.Object3D()
    if(type==='reed'){
      q.mesh=boats;q.i=boats.count++
      q.hull.scale.setScalar(.89+.129*r())
      boats.setColorAt(q.i,hue.setRGB(.81+.27*r(),.76+.273*r(),.7+.27*r()))
      q.sail=sails.count++
      sails.setColorAt(q.sail,hue.setRGB(.72+.319*r(),.747+.297*r(),.679+.243*r()))
      for(let j=0;j<6;j++){
        const sign=j%2?1:-1,bench=j>>1
        seat(q,sign*(bench?.372:.33),bench?.671:.716,[-3.01,-2.032,-.971][bench],(j+q.i+2)%6,j)
      }
    }
    if(type==='plain'){
      for(let j=0;j<8+q.index%3;j++){
        const row=j>>1,t=-1+(row+1)*6/22
        const height=.82+.384*t*t-.083*t-.162+.045
        seat(q,(j%2?1:-1)*(.31+.123*(1-t*t)),height,t*5.41,(j+q.index*3+(q.side===1?1:0))%6,j)
      }
    }
    if(type==='far'){
      q.mesh=far;q.i=far.count++
      const s=.736+.394*r()
      q.hull.scale.set(s*(.854+.28*r()),s*(.841+.326*r()),s)
      far.setColorAt(q.i,hue.setRGB(.634+.591*r(),.569+.48*r(),.503+.396*r()))
    }
    if(!groups.has(track))groups.set(track,[])
    groups.get(track).push(q)
    motions.push(q)
  }
  for(const q of original)add(q,[2,4,5,6,8,9][q.index],q.z,'plain')
  for(const side of [-1,1]){
    // Stagger departure to preserve the open approach to each rescue buoy.
    for(const [lane,z]of [[1,-26],[3,-40],[5,-18],[7,-7]]){
      add({side,yaw:(r()-.5)*.374,phase:r()*6.28},lane,z+side*2.576+1.846*r(),'reed')
    }
    for(let i=0;i<9;i++)for(let j=0;j<3;j++){
      const z=-50-j*17.4-(i%3)*2.63+4.1*r()-(i===2||i===3?9.26:1.35)
      add({side,yaw:(r()-.5)*.589,phase:r()*6.28},i+1,z,'far')
    }
    for(let j=0;j<3;j++)for(let r1=0;r1<5;r1++){
      const z=6-r1*16.62-5.17*r()
      add({side,yaw:(r()-.5)*.656,phase:r()*6.28},10+j,z,'far')
    }
  }
  for(const v of groups.values()){
    v.sort((a,b)=>a.startZ-b.startZ)
    for(let j=0;j<v.length;j++)v[j].row=j
  }
  const shadow=reflection.mesh
  function leadX(at,marks){
    if(!marks?.length)return 1.386*sin(at*.028)
    let x=0,d=0
    for(const mark of marks){
      if(at<mark.z){
        const u=min(1,max(0,(at-d-7.7)/max(.1,mark.z-d-15.4)))
        return x+(mark.x-x)*u*u*(3-2*u)
      }
      x=mark.x;d=mark.z
    }
    return x
  }
  // Neighbouring craft cross the same waypoints before the player. They
  // peel away between the final two gates, never at the rescue float.
  function ride(t,x,d,left,speed,float,wakes,marks){
    reflection.init(x,d)
    let n=0
    for(const group of groups.values()){
      let last=-1e6
      for(const q of group){
        const a=q.phase+t*.217
        const wave=.39*sin(q.rest+t*.128)+.413*cos(a*1.214)
        const lane=abs(q.lane)
        const hull=q.hull
        let Z=min(d+6.15,max(-left-.512,q.startZ+sin(a*.529)*2.31))
        let X=q.side*(30.56+(lane-2)*7.36)-x+.706*wave,yaw=q.yaw+.039*sin(a)
        if(q.type==='far'){
          // The rear ranks stay outside the close-approach envelope. They
          // follow successively shorter paths as the crossing fans out.
          // A smaller heading variation stops adjacent fore and aft posts
          // from swinging through each other as the wind turns on the river.
          yaw=.144*sin(q.rest+.061*t)+.087*sin(a+q.phase)
        }else if(lane===1){
          const shore=T.MathUtils.smoothstep(57.8-left,0,30.42)
          Z=max(Z,-left+13.77)
          const u=d-Z,track=leadX(u,marks)
          const diverge=shore*(1-shore)*4
          X=track*(1-shore)+q.side*(3.772+17.853*shore)+.313*wave-x
          yaw=-Math.atan((leadX(u+1.3,marks)-leadX(u-1.3,marks))/2.6)*(1-shore)-q.side*diverge*.462+.027*sin(a)
        }else{
          Z=max(Z,-left-1.433)
        }
        Z=max(Z,last+13.21);last=Z
        float(hull,X,Z,yaw,(.023+q.bob*.031)*cos(t*1.15+q.rest))
        hull.updateMatrix()
        shadow.setMatrixAt(n++,hull.matrix)
        if(q.mesh)q.mesh.setMatrixAt(q.i,hull.matrix)
        if(q.rig)q.rig.rotation.z=.028*sin(t*2.73+q.phase)+.021*sin(t*1.673)
        if(q.sail!=null){
          pose.position.set(0,0,-.479)
          pose.rotation.set(.006*sin(q.rest+t),.127*sin(q.rest)+.026*cos(a),.029*sin(t*1.39+q.phase))
          pose.scale.setScalar(1);pose.updateMatrix()
          sails.setMatrixAt(q.sail,mat.multiplyMatrices(hull.matrix,pose.matrix))
        }
        if(q.type!=='far')wakes.put(hull,n,max(0,speed+.49*cos(a))*T.MathUtils.smoothstep(left+Z,-.22,4.42))
        for(const s of q.riders){
          const beat=s.freq*t+s.phase
          pose.position.set(s.x,s.y,s.z)
          pose.rotation.set(.058*sin(beat)+.074*cos(t*1.2+q.phase),s.a+.081*sin(beat*.42),.051*cos(beat*1.216),'YXZ')
          pose.scale.set(s.w,s.h,s.w);pose.updateMatrix()
          s.mesh.setMatrixAt(s.i,world.multiplyMatrices(hull.matrix,pose.matrix))
        }
      }
    }
    shadow.count=n
    for(const o of all)o.instanceMatrix.needsUpdate=true
  }
  return {ride,count:motions.length,points:motions,passengers:steps.reduce((n,m)=>n+m.count,0)}
}
