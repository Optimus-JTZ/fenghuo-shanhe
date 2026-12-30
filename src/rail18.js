import {track29} from './railBed29.js'
import {ravine29,rockForm29,geology29} from './ravine29.js'
import {burn28} from './roadstead28.js'
import {footprint19} from './plots19.js'
import * as T from '../vendor/three.module.js'
import {palette,batches,texture,gradient,rng} from './materials.js'
import {details,scans} from './props.js'
import {grove16,weather16} from './land16.js'
import {installTools17} from './taier17Props.js'

const {abs,sin,cos,pow,min,max,PI:P,hypot}=Math,H=P/2,V=T.Vector3
const locations={
  rail18:['正太路 · 站场',820],
  railVillage18:['太行 · 村学',908],
  railCut18:['太行 · 山口',825],
  railFort18:['榆辽 · 公路据点',920]
}
// Keep the five approach lanes and the full turning radius around the
// handcart free. Shoulder-height geometry always has an explicit solid.
export function buildRail18(root,place,add){
  const [name,seed]=locations[place]
  root.name=name
  const rail=place==='rail18',village=place==='railVillage18',cut=place==='railCut18',fort=place==='railFort18'
  const random=rng(19400000+seed),r=(a=0,b=1)=>a+(b-a)*random(),pick=a=>a[Math.floor(r(0,a.length))]
  const m=palette(),batch=batches(root),{box,tube,put,flat}=batch,props=details(root,m,put)
  m.iron=new T.MeshStandardMaterial({map:scans.patina_Diffuse,normalMap:scans.patina_nor_gl,roughnessMap:scans.patina_Rough,metalness:.52,roughness:.79})
  m.dark=new T.MeshStandardMaterial({roughness:.88})
  m.rubble=new T.MeshStandardMaterial({map:scans.rubble_Diffuse,normalMap:scans.rubble_nor_gl,roughness:.92})
  m.bunting=new T.MeshLambertMaterial({map:scans.twill_Diffuse,side:T.DoubleSide})
  m.lit=new T.MeshBasicMaterial({color:new T.Color(2.5,1.4,.46),toneMapped:false})
  const stone=new T.DodecahedronGeometry(1,1),chip=new T.DodecahedronGeometry(1),ball=new T.SphereGeometry(1,12,8)
  const rim=new T.TorusGeometry(1,.087,8,34),gear=new T.CylinderGeometry(1,1,1,36)
  const clock={value:0},night={value:0},fires=[]
  const fire=(x,y,z,w)=>fires.push({x,y,z,w})
  const wood=()=>pick([0x51412d,0x826641,0x8c6440,0x945f41,0x765942])
  function solid(x,z,w,d,h,base=0,material='masonry'){
    const b=add(x,z,w,d,h,base)
    if(b)b.strike=material
    return b
  }
  const shadow=(x,z,w,d,y=.019)=>flat(m.ao,x,y,z,w,d,-H)
  const v=new V(),u=new V(0,1,0),quat=new T.Quaternion(),rot=new T.Euler()
  function shaft(mat,x,y,z,X,Y,Z,w,color=0xffffff,square=false){
    v.set(X-x,Y-y,Z-z)
    const len=v.length()
    if(len<.0001)return
    rot.setFromQuaternion(quat.setFromUnitVectors(u,v.normalize()))
    ;(square?box:tube)(mat,(x+X)/2,(y+Y)/2,(z+Z)/2,w,len,w,rot.x,rot.y,rot.z,color)
  }
  function cable(x,y,z,X,Y,Z,sag=.47){
    let a=x,b=y,c=z
    for(let i=1;i<=9;i++){
      const f=i/9,A=x+(X-x)*f,B=y+(Y-y)*f-4*f*(1-f)*sag,C=z+(Z-z)*f
      shaft(m.dark,a,b,c,A,B,C,.013,0x241e18);a=A;b=B;c=C
    }
  }
  const signs=new Map()
  function sign(str,x,y,z,w,h,yaw=0,bg='#382e22',fg='#ecd8a9'){
    const id=str+bg+fg
    if(!signs.has(id)){
      const map=texture(512,132,(g,W,L)=>{
        g.fillStyle=bg;g.fillRect(0,0,W,L)
        g.fillStyle=fg;g.strokeStyle=fg;g.textAlign='center';g.textBaseline='middle'
        g.lineWidth=3;g.strokeRect(8,8,W-16,L-16)
        const chars=[...str].reverse(),size=min(95,435/chars.length)
        g.font='bold '+size+'px KaiTi, SimSun, serif'
        chars.forEach((c,i)=>g.fillText(c,26+460*(i+.5)/chars.length,68))
        const rand=rng(23+str.charCodeAt(0))
        for(let i=0;i<1800;i++){
          g.fillStyle=i%3?'#2519014c':'#e5dcbd50'
          g.fillRect(W*rand(),L*rand(),.7+rand()**7*16,.4+rand()*1.5)
        }
      },false)
      signs.set(id,new T.MeshLambertMaterial({map}))
    }
    box(m.wood,x-.059*sin(yaw),y,z-.059*cos(yaw),w+.07,h+.07,.103,0,yaw,0,0x5f4633)
    flat(signs.get(id),x,y,z,w,h,0,yaw)
  }
  function sacks(x,z,n,l){
    for(let i=0;i<n;i++)for(let j=0;j<l;j++){
      props.sack(x+(i+.5-.5*n)*.865+(j%2?.05:-.05),.118+j*.219,z+r(-.026,.026),
        .973,.243,r(-.04,.05),r(-.047,.047),r(-.04,.05),pick([0xb59d84,0xccb792,0xa09177,0x96876c]))
    }
    shadow(x,z,n*1.29,1.51)
    solid(x,z,.91*n,.56,l*.219+.023,0,'sandbag')
  }
  const k={id:place,root,m,box,put,flat,tube,shaft,solid,shadow,props,chip,ball,clock,night,r,pick,fire,wood,sign}
  const {grassPatch,tree,finishTrees}=grove16(k)
  installTools17(k)
  const {scatter,marks,pot,lamp,drape,blastWall,fence}=k
  function crate(x,z,n=1,supply=false,base=0){
    for(let i=0;i<n;i++){
      const y=i*.487+.246+base
      box(m.wood,x,y,z,1.12,.472,.728,0,0,0,supply?0x747968:wood())
      for(const a of [-1,1]){
        box(m.wood,x,y+a*.193,z,1.17,.078,.778,0,0,0,wood())
        box(m.iron,x+a*.4,y,z,.066,.495,.788,0,0,0,0x726e64)
        box(m.metal,x+a*.569,y,z,.054,.087,.257)
        for(const b of [-1,1])box(m.iron,x,y,z+b*.378,.08,.167,.021)
      }
    }
    shadow(x,z,2.27,1.76,.019+base);solid(x,z,1.185,.8,.487*n+base,base,'timber')
  }
  // A single lantern batch lights its own pool. No unbounded point lights
  // and no glow visible through masonry.
  const halo=gradient([[0,'#fff6d2ff'],[.18,'#ffb257a3'],[1,'#f7962600']])
  const gleam=new T.MeshBasicMaterial({map:halo,blending:T.AdditiveBlending,transparent:true,depthWrite:false,opacity:.54})
  function lantern(x,y,z,s=.64){
    lamp(x,y,z,s)
    flat(gleam,x,.034,z,s*6,s*5,-H)
  }
  function basin(){
    const terrain=new T.PlaneGeometry(142,126,394,320).rotateX(-H).translate(0,0,-7)
    const {position:pts,uv}=terrain.attributes,tint=new Float32Array(3*pts.count),C=new T.Color()
    const mat=new T.MeshStandardMaterial({map:scans.floor_Diffuse,normalMap:scans.floor_nor_gl,roughnessMap:scans.floor_Rough,roughness:.94,vertexColors:true})
    mat.customProgramCacheKey=()=> 'railBed18'
    mat.onBeforeCompile=s=>{
      s.uniforms.chips18={value:scans.rubble_Diffuse}
      s.vertexShader='varying vec3 railway18;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n railway18=position;')
      s.fragmentShader='varying vec3 railway18;uniform sampler2D chips18;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
        vec2 mark18=railway18.xz;
        vec3 flake18=texture2D(chips18,mark18*.69).rgb;
        float alum18=texture2D(chips18,mat2(.04,.054,-.035,.023)*mark18).g;
        float wet18=clamp(-railway18.y*9.+.22*alum18,.0,.82);
        diffuseColor.rgb*=.74+flake18*1.21+.63*alum18;
        diffuseColor.rgb*=1.-wet18*.42;`).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
          roughnessFactor=clamp(.15+roughnessFactor*(1.-wet18*.88),.172,.957);`)
    }
    for(let i=0;i<pts.count;i++){
      const x=pts.getX(i),z=pts.getZ(i),j=sin(x*.77+z*.084)*cos(z*.39-x*.14),f=r()
      const slope=rail&&abs(x)<3.544?0:max(0,abs(x)-(cut?20.2:27.28),z-25.52,-z-39.33)
      const rut=abs(abs(x-.57*sin(z*.28))-.91)
      let y=-.021+.022*f+.009*j
      if(!rail)y-=.032*max(0,1-rut/.26)
      y+=min(1,slope/14)**1.74*(3.66+1.43*sin(z*.16+x*.1)+1.23*cos(x*.35)+.281*f)
      const track=rail&&min(abs(x),abs(abs(x)-12))<1.52+.24*j
      const shoulder=min(abs(abs(x)-4),abs(abs(x)-12))
      C.setHex(track?0x7b7366:shoulder<1.59+j*.46?0x98865e:0xc7b291)
      C.multiplyScalar((.626+.53*f+.128*j)*(rut<.16?.68:1))
      pts.setY(i,y);uv.setXY(i,.32*x+.028*j,-.32*z+.031*f);C.toArray(tint,i*3)
    }
    terrain.setAttribute('color',new T.BufferAttribute(tint,3));terrain.computeVertexNormals()
    const land=new T.Mesh(terrain,mat);land.receiveShadow=true;land.name='太行 · 车辙与碎石';root.add(land)
    ravine29(k,land,seed)
    for(let i=0;i<1370;i++){
      const x=r(-19,19),z=r(-30,12),s=.013+.093*r()**4
      if(i%15===0)tube(m.gold,x,.009,z,.006,.056,.006,H,r(-P,P),0)
      else {
        const size=rail&&min(abs(x),abs(abs(x)-12))<1.49?s*.29:s
        put(chip,m.rubble,x,size*.093,z,size*1.3,size*.5,size,r(),r(-P,P),r(),pick([0x897566,0x82634a,0xc9b29d]))
      }
    }
    for(let sign of [-1,1]){
      for(let j=0;j<44;j++){
        const x=sign*r(cut?21.872:28.838,cut?25.911:32.147),z=r(-36,18),h=r(3.8,10)
        if(j%4===0)tree(x,z,h,false,j%8?'poplar':'dry')
        grassPatch(x,z,4,3,r(.4,1.2),19)
        if(!village)put(rockForm29(j%4),geology29(),x,-.116,z,r(1.2,3),r(.62,cut?4:1.92),r(.79,2.44),r(-.22,.22),r(-P,P),r(-.07,.07),0xbd9e84)
      }
    }
    for(let i=0;i<74;i++){
      const x=pick([-12,-4,4,12])+r(-.93,.94),z=r(-28,12)
      if(rail&&abs(x)>8)continue
      grassPatch(x,z,r(.48,1.73),r(.38,2.37),r(.14,.61),r(5,18)|0)
    }
  }
  function train(x,z,engine=false){
    const w=engine?2.92:2.85,L=engine?10.34:8.16
    const soot=0x767470,ore=0xb17148
    shadow(x,z,w+2.19,L+3.5)
    const body=solid(x,z,w,L,engine?3.48:3.74,0,'metal')
    const site=root.userData.site19
    if(site&&body){
      ;(site.train29??=[]).push({x,z,body,engine})
      // Keep all original die rolls, so the terrain, cover and wall
      // impacts stored by earlier releases still refer to the same parts.
      if(!engine)for(let i=0;i<44;i++)wood()
      return
    }
    box(m.iron,x,1.15,z,w,.29,L,0,0,0,soot)
    for(const side of [-1,1]){
      box(m.iron,x,1.15,z+side*L*.5,w,.342,.18,0,0,0,ore)
      box(m.iron,x,.99,z+side*(L*.5+.18),.17,.2,.64,0,0,0,soot)
      for(let j=0;j<6;j++)tube(m.metal,x+.43*j-1.07,1.21,z+side*(L*.5+.08),.041,.08,.041,H)
      const wheels=engine?[-4.1,-3.03,-1.5,.14,1.78,3.32,4.28]:[-3.09,-2,2,3.09]
      for(const q of wheels){
        const large=engine&&abs(q)<2.2,R=large?.769:.46,Y=R+.13,X=x+side*.729,Z=z+q
        put(rim,m.iron,X,Y,Z,R,R,R,0,H,0,0x858584)
        tube(m.iron,X,Y,Z,.142,.36,.142,0,0,H,soot)
        for(let i=0;i<7;i++)box(m.iron,X,Y,Z,.072,R*1.87,.071,i*P/7,0,0,0x624739)
        tube(m.iron,x,Y,Z,.088,1.54,.088,0,0,H,soot)
      }
      if(engine){
        const a=x+side*.939
        for(let j=0;j<3;j++)tube(m.iron,a,.72,z-1.51+j*1.64,.124,.163,.124,0,0,H)
        box(m.iron,a,.72,z+.368,.122,.141,4.49,0,0,0,0xaaa699)
        tube(m.iron,x+side*.97,.821,z+2.99,.312,1.11,.312,H,0,0,soot)
      }
    }
    if(engine){
      const y=2.414
      put(gear,m.iron,x,y,z+1.1,1.089,7.57,1.089,H,0,0,soot)
      for(let i=0;i<8;i++)put(gear,m.iron,x,y,z-2.14+.98*i,1.119,.078,1.119,H,0,0,0x737067)
      for(let i=0;i<3;i++){
        const Z=z+3.8-i*2.03,R=i?.37:.29
        tube(m.iron,x,3.72,Z,R,i?.62:1.34,R,0,0,0,soot)
        if(!i)tube(m.iron,x,4.237,Z,.424,.26,.424,0,0,0,soot)
        else put(ball,m.iron,x,4.011,Z,R,.21,R,0,0,0,soot)
      }
      const Z=z+4.936
      put(gear,m.iron,x,y,Z,.872,.151,.872,H,0,0,soot)
      for(let i=0;i<16;i++)tube(m.iron,x+.789*cos(i*P/8),y+.789*sin(i*P/8),Z+.086,.039,.099,.039,H)
      put(rim,m.iron,x,y,Z+.174,.241,.241,.241)
      for(let i=0;i<4;i++)box(m.iron,x,y,Z+.159,.041,.49,.031,0,0,i*P/4)
      tube(m.iron,x,3.522,Z-.16,.19,.4,.19,H)
      tube(m.lit,x,3.522,Z+.051,.14,.037,.14,H)
      flat(gleam,x,3.522,Z+.112,1.31,1.31)
      for(const a of [-1,1]){
        tube(m.iron,x+a*1.113,1.16,Z+.381,.123,.524,.123,H)
        tube(m.iron,x+a*1.113,1.16,Z+.628,.208,.084,.208,H)
        tube(m.metal,x+a*1.149,1.66,Z+.192,.031,.641,.031)
        tube(m.iron,x+a*1.149,1.945,Z+.192,.113,.2,.113,H)
        tube(m.dark,x+a*1.149,1.945,Z+.309,.091,.027,.091,H,0,0,0x903817)
      }
      box(m.iron,x,2.194,z-3.78,2.76,1.77,2.4,0,0,0,soot)
      box(m.iron,x,4.031,z-3.78,3.03,.19,2.79,0,0,0,0x4c4136)
      for(const a of [-1,1]){
        for(const b of [-1,1]){
          box(m.iron,x+a*1.287,3.46,z-3.78+b*1.112,.14,1.04,.15,0,0,0,soot)
          tube(m.iron,x+a*1.22,1.875,z+b*1.93,.039,3.68,.039,H)
        }
        tube(m.iron,x+a*1.263,2.482,z+.962,.041,7.766,.041,H)
        for(let j=0;j<8;j++)tube(m.iron,x+a*1.107,2.482,z-2.451+j,.032,.32,.032,0,0,H)
        sign('二七',x+a*1.391,2.263,z-3.742,.79,.337,a*H,'#591c13')
      }
    }else{
      box(m.wood,x,3.83,z,3.253,.189,L+.21,0,0,0,0x48362d)
      for(let j=0;j<11;j++)for(const d of [-1,1]){
        const y=1.409+.224*j
        box(m.wood,x+d*1.37,y,z,.124,.216,L,0,0,0,wood())
        box(m.wood,x,y,z+d*4,2.622,.216,.14,0,0,0,wood())
      }
      for(const d of [-1,1]){
        for(let j=0;j<7;j++)box(m.iron,x+d*1.452,2.475,z-3.97+1.325*j,.089,2.48,.118,0,0,0,soot)
        for(let j=0;j<2;j++)shaft(m.iron,x+d*1.465,1.327,z-3.86+j*5.32,x+d*1.465,3.62,z-1.46+j*5.32,.104,soot,true)
        for(let j=0;j<6;j++)tube(m.iron,x+d*1.519,1.53+j*.369,z-3.31,.019,.512,.019,H)
      }
    }
  }
  function hut(x,z,w,depth,school=false){
    const h=school?3.56:r(2.89,3.34),front=z+depth/2
    return footprint19(root,{x,z,w,d:depth,h,style:school?'school':'hut',school,name:school?'初級小學':''},()=>{
    const c=pick([0x837365,0x9b896d,0xa39074,0x7c7471,0xbdab8f])
    shadow(x,z,w+3.77,depth+3.63)
    solid(x,z,w,depth,h+.31)
    box(school?m.grey:m.plaster,x,h/2,z,w,h,depth,0,0,0,c)
    box(m.grey,x,.39,z,w+.17,.78,depth+.14,0,0,0,0x978572)
    for(let j=0;j<2;j++){
      const d=j*2-1
      box(m.grey,x,h+.41,z+d*depth*.244,w+.73,.211,depth*.58,.315*d,0,0,0x665d55)
      for(let t=-w/2-.18;t<w/2+.31;t+=.267)tube(m.grey,x+t,h+.533,z+d*depth*.244,.071,depth*.58,.071,H+.315*d,0,0,0x786f66)
      box(m.wood,x,h-.19,z+d*(depth/2+.041),w+.58,.31,.2,0,0,0,0x4c3023)
      box(m.wood,x+.291*d,1.13,front+.14,.579,2.24,.11,0,0,0,wood())
      put(rim,m.iron,x+.116*d,1.27,front+.236,.074,.085,.083)
      const X=x+w*.321*d
      box(m.dark,X,1.617,front+.123,.79,1.148,.024,0,0,0,0x161419)
      for(let i=0;i<5;i++)box(m.wood,X+(i-2)*.211,1.61,front+.15,.043,1.247,.06,0,0,0,0x533421)
      for(let i=0;i<4;i++)box(m.wood,X,1.04+i*.384,front+.154,.932,.054,.075,0,0,0,0x472e22)
      for(let i=0;i<2;i++)box(m.wood,x+d*(i?w*.48:.65),1.4,front+.099,.17,h-.32,.163,0,0,0,0x50331f)
      box(m.dark,x+d*(w*.5+.017),1.538,z,1.11,1.21,.038,0,H,0,0x181617)
      for(let t=-2;t<=2;t++)box(m.wood,x+d*(w*.5+.061),1.54,z+.27*t,.061,1.353,.052,0,0,0,wood())
    }
    tube(m.grey,x,h+.89,z,.132,w+.95,.132,0,0,H,0x574b41)
    marks(x,1.785,front+.089,w*.92,2.074,0,8)
    if(school){
      sign('初級小學',x,h-.65,front+.402,w*.62,.69,0,'#292a25')
      for(let d of [-1,1])lantern(x+d*1.38,h-.84,front+.452,.46)
    }
    })
  }
  function poles(x){
    for(let j=0;j<5;j++){
      const z=-34+11.46*j
      tube(m.wood,x,3.39,z,.13,6.78,.13,0,0,0,0x4f3826)
      shadow(x,z,.99,1.32)
      solid(x,z,.26,.26,6.81,0,'timber')
      for(let a of [5.86,6.52]){
        box(m.wood,x,a,z,2.04,.138,.126,0,0,0,wood())
        for(let b of [-.91,-.51,.51,.91]){
          tube(m.iron,x+b,a+.197,z,.032,.32,.032)
          tube(m.dark,x+b,a+.284,z,.073,.137,.073,0,0,0,0xa7a9a1)
          if(j<4&&abs(b)>.56)cable(x+b,a+.285,z,x+b,a+.285,z+11.46,.46+.26*sin(a+b))
        }
      }
    }
  }
  function station(){
    for(const x of [-12,0,12])track29(k,x)
    train(-12,-10.34,true);train(-12,-20.07);train(-12,-28.77)
    train(12,-18);train(12,-27.03);train(12,-3.77)
    poles(-4)
    // Mechanical semaphore and ticket office clock.
    const x=4,z=-9.43
    tube(m.iron,x,3.68,z,.113,7.36,.113);solid(x,z,.27,.27,7.39)
    for(let i=0;i<19;i++)tube(m.iron,x,1.11+i*.31,z+.221,.017,.57,.017,0,0,H)
    for(const a of [-1,1])tube(m.iron,x+a*.272,3.89,z+.221,.027,6.88,.027)
    box(m.dark,x-1.276,6.77,z+.172,2.86,.32,.088,0,0,.073,0xa5311c)
    box(m.dark,x-2.174,6.707,z+.228,.421,.335,.024,0,0,.073,0xe0d2bf)
    tube(m.lit,x,6.842,z+.292,.162,.142,.162,H)
    tube(m.iron,x,4.994,z+.172,.886,.132,.886,H)
    tube(m.dark,x,4.994,z+.251,.784,.134,.784,H,0,0,0xd4caad)
    for(let i=0;i<12;i++)box(m.metal,x+.652*sin(i*P/6),4.994+.652*cos(i*P/6),z+.334,.031,.157,.031,0,0,-i*P/6)
    box(m.metal,x,5.25,z+.336,.043,.55,.028)
    box(m.metal,x-.168,4.896,z+.337,.397,.046,.03,0,0,.526)
    for(const d of [-1,1]){
      hut(4*d,-29,4.09,5)
      for(let j=0;j<4;j++)hut(22*d,8-10*j,5,6)
      blastWall(d*4,-19,3.6,1.17)
      for(let i=0;i<4;i++)crate(d*17.687+(i%2===0?.64:-.64),5.28+1.114*(i>>1),i<2?1:2,false,.414)
    }
    sign('石太鐵路',4,3.345,-9.017,3.14,.716,0,'#cab996','#221c18')
    sign('候車處',4,2.42,-26.223,2.72,.548)
    sacks(-4,-9.3,3,3);sacks(4,-4.7,3,2)
    fire(-13.45,1.28,-29,1.47);fire(20.22,2,-9,1.69)
  }
  function schoolyard(){
    hut(-4,-15.4,4.246,5.18,true)
    hut(12,-21.11,4.26,5.92)
    hut(4,-26.38,4.23,6.15)
    hut(-12,-24.7,4.376,5.6)
    for(const d of [-1,1]){
      for(let j=0;j<5;j++)hut(d*22,11-j*9.4,5.42,7.15)
      for(let j=0;j<4;j++)hut(d*(3.4+7*j),-36,5.84,5.33)
      for(let j=0;j<3;j++)hut(d*(3.6+7.16*j),19,6.11,5.48)
      for(let j=0;j<3;j++){
        const X=d*(j===2?14.8:12),Z=1.32-j*12.06
        tree(X,Z,r(5.42,7.69),true,j===1?'dry':'poplar')
        solid(X,Z,.379,.379,4.23,0,'timber')
        grassPatch(X,Z,3.46,3.57,.549,51)
      }
      if(d===-1)fence(-14.577,4.586,3.41,1.31,H,false)
      else fence(12,6.07,3.41,1.31,0,true)
      blastWall(4*d,-18.8,3.54,1.437)
      sacks(4*d,-8,3,3)
      for(let i=0;i<4;i++)pot(d*4+(i-1.53)*.54,-11.76,r(.65,1.035))
      // Crops left hanging on the south-facing eaves.
      if(d>0)for(let j=0;j<27;j++){
        const x=10.27+j*.134,h=2.26+.062*cos(.61*j)
        shaft(m.wood,x,h,-17.933,x,3.01,-18.206,.008,0x53442d)
        for(let a=0;a<3;a++)put(ball,m.dark,x+r(-.056,.062),h-.087*a,-17.933,.036,.131,.057,.194,.1,r(-.72,.41),pick([0xb35a1e,0x8b301a,0xcb8729]))
      }
    }
    for(let j=0;j<2;j++){
      const x=-5.38+2.79*j
      tube(m.wood,x,1.372,4.28,.067,2.82,.067)
      solid(x,4.28,.146,.146,2.8,0,'timber')
      drape(x+.669-(j*1.29),2.394,4.289,1.184,1.679,0,j?0x857d65:0xd3c8b5,j===1)
    }
    cable(-5.38,2.499,4.28,-2.59,2.499,4.28,.127)
    // Millstone, grind wheel, lowered wooden handle and flour tray.
    const X=4,Z=-.343
    put(gear,m.grey,X,.21,Z,.827,.44,.827)
    put(gear,m.rubble,X,.528,Z,1.24,.231,1.24)
    put(gear,m.rubble,X,.877,Z,.825,.454,.825)
    put(rim,m.wood,X,.788,Z,.817,.817,.865,H,0,0,0x47301c)
    tube(m.wood,X,1.067,Z,.067,.47,.067)
    shaft(m.wood,X+.468,.931,Z,X+1.52,1.33,Z+.292,.058,0x826546)
    shadow(X,Z,3.71,3.76);solid(X,Z,2.39,2.39,1.129)
    // Well with a double timber trestle and hand-crank to the right.
    for(const a of [-1,1]){
      box(m.wood,10.942+a*.519,1.066,9.86,.11,2.19,.126,0,0,0,wood())
      box(m.grey,10.942+a*.603,.34,9.86,.158,.68,1.25,0,0,0,0x968a72)
      box(m.grey,10.942,.34,9.86+.589*a,1.166,.68,.158,0,0,0,0x9e947d)
    }
    tube(m.wood,10.942,1.643,9.86,.113,1.46,.113,0,0,H,wood())
    for(let j=0;j<11;j++)put(rim,m.jute,10.79+j*.023,1.643,9.86,.121,.121,.121,0,H)
    tube(m.jute,10.912,.885,9.985,.012,1.54,.012)
    box(m.iron,10.219,1.496,9.86,.055,.36,.056)
    box(m.wood,10.107,1.338,9.86,.237,.052,.054,0,0,0,wood())
    solid(10.942,9.86,1.52,1.34,1.73)
    // Wall slate near the collection point, with the messenger's first character.
    for(const x of [-5.052,-2.947])box(m.wood,x,.946,9.86,.064,1.82,.066,0,0,0,wood())
    sign('山',-4,1.403,9.935,2.19,.935,0,'#292722','#f4e7d6')
    solid(-4,9.86,2.31,.11,1.918,0,'timber')
    drape(12,2.517,-17.948,1.24,2.237,0,0x67412e,true)
    fire(19.512,3.28,-16.91,1.06);fire(-19.44,.31,-25,1.81)
  }
  function tent(x,z){
    return footprint19(root,{x,z,w:3.43,d:4.472,h:2.47,newRoof:true,style:'tent'},()=>{
    for(const d of [-1,1]){
      box(m.jute,x+.942*d,1.215,z,.087,2.798,4.72,0,0,d*.695,0x898067)
      for(const side of [-1,1])shaft(m.wood,x,2.32,z+side*2.28,x+1.862*d,.049,z+side*2.28,.059,0x554027)
    }
    shaft(m.wood,x,2.34,z-2.49,x,2.34,z+2.49,.058,0x453222)
    if(!root.userData.site19)drape(x-1.198,2.396,z+2.317,.78,2.17,0,0x8b7558)
    if(!root.userData.site19)drape(x+1.179,2.394,z+2.317,.792,2.179,0,0x766756)
    shadow(x,z,5.81,6.85);solid(x,z,3.43,4.472,1.685,0,'timber')
    pot(x+1.21,z+2.53,.824)
    props.place('lantern',x-.169,.015,z+2.449,.75)
    })
  }
  function mountain(){
    tent(-12,5.51);tent(12,-6.446);tent(4,-21.65)
    if(!root.userData.site19)sign('臨時救護',-12,2.386,7.879,1.36,.309)
    for(const d of [-1,1]){
      for(let j=0;j<7;j++){
        const X=d*(j%2?4:12),Z=-28+j*5.41
        if(X===4&&abs(Z+21)<5||X===12&&abs(Z+6)<4||X===-12&&Z>2)continue
        const h=r(1.11,2.52)
        for(let i=0;i<7;i++){
          const q=i/7
          put(rockForm29(i%4),geology29(),X+r(-.48,.48),h*q*.72,Z+r(-.35,.35),
            r(1.09,1.77)*(1-q*.61),r(.54,.89),r(1.03,1.91)*(1-q*.69),r(-.26,.44),r(-P,P),r(-.41,.41),pick([0x95725d,0xc6a88a,0xb4987e,0x857463]))
        }
        solid(X,Z,3.34,2.845,h+.17)
        scatter(X,Z,4.12,3.38,50)
        if(j%3!==1)tree(X-.91,Z+.64,h*1.37+2.79,true,j%2?'broken':'poplar')
        grassPatch(X,Z+1.42,3.71,1.25,.63,41)
      }
      // Repeated bedding planes along the steep sides of the defile.
      for(let j=0;j<11;j++){
        const X=d*23.32,Z=15-j*4.94,h=r(6.15,13.77)
        for(let i=0;i<9;i++)put(rockForm29((i+j)%4),geology29(),X+d*i*.863,h*i/9,Z+r(-.53,.43),3.448,1.376,3.866,r(-.041,.131),r(-P,P),r(-.082,.082),pick([0x8b7765,0x9e8269,0xb79e8a]))
        tree(X-d*1.334,Z,h*.461,false,j%2?'dry':'poplar',2.43)
      }
      sacks(4*d,-4.13,4,3);sacks(12*d,-12.72,3,3)
    }
    // The carrying line follows a dry gully below a high stone arch.
    if(root.userData.site19){
      for(let i=0;i<56;i++)wood()
    }else for(let i=-3;i<=3;i++){
      const X=9.38*i,Z=-36.14
      box(m.grey,X-4.69,2.538,Z,2.059,5.34,3.86,0,0,0,0x82746a)
      for(let a=0;a<18;a++){
        const A=P*(a+.5)/18
        box(m.grey,X+4.101*cos(A),4.349+4.101*sin(A),Z,1.013,.715,3.884,0,0,A,0x887e74)
        const height=4.2*sin(A)
        box(m.grey,X+4.256*cos(A),6.769+height*.5,Z,.828,4.82-height,3.56,0,0,0,0x867666)
      }
      box(m.grey,X,9.314,Z,9.38,.514,4.31,0,0,0,0x5d5145)
      box(m.wood,X,10.338,Z+2,9.38,.12,.144,0,0,0,wood())
      for(let j=0;j<7;j++)box(m.wood,X-4.68+j*1.34,10,Z+2,.099,.961,.116,0,0,0,wood())
    }
    burn28(k,-12.49,-26.329,1.12);burn28(k,18.82,-9.34,1.248)
  }
  function tower(x,z,radius,height){
    const n=28
    for(let j=0;j<n;j++){
      const a=P*2*j/n,X=x+radius*sin(a),Z=z+radius*cos(a)
      const stoneWall=(y,h)=>box(m.grey,X,y,Z,radius*.245,h,.426,0,a,0,j%3?0xaa9883:0x958471)
      stoneWall((height-1.36)/2,height-1.36)
      if(j%4!==0)stoneWall(height-.986,.816)
      else box(m.dark,X-.14*sin(a),height-.983,Z-.14*cos(a),.576,.766,.044,0,a,0,0x1e1a14)
      stoneWall(height-.31,.651)
      if(j%4<2)stoneWall(height+.528,.691)
    }
    for(let j=1;j<4;j++)put(gear,m.wall,x,(height-1.37)*j/4,z,radius+.249,.134,radius+.249,0,0,0,0x746451)
    put(gear,m.grey,x,height+.124,z,radius+.342,.241,radius+.342,0,0,0,0x6a6058)
    solid(x,z,(radius+.163)*2,(radius+.163)*2,height+.46)
    shadow(x,z,radius*4.4,radius*4.05)
    marks(x,height*.56,z+radius+.228,1.04,2.19)
  }
  function road(){
    poles(-12)
    if(root.userData.site19){
      // Two 14-mark batches were sampled here. Keep the original random
      // stream for the surrounding fence, houses and combat obstructions.
      for(let i=0;i<116;i++)r()
    }else{tower(12,-16.74,1.885,8.96);tower(-4,-25.8,1.736,6.67)}
    tower(-23,-1.31,2.61,9.01);tower(17.1,-35.8,2.48,11.41)
    hut(-4,-12.768,4.116,4.317)
    hut(12,3.25,4.024,5.417)
    for(const d of [-1,1]){
      for(let j=0;j<6;j++){
        blastWall(d*20,-29+7*j,5.7,r(1.74,3.01),H)
        tree(d*r(22,27),-32+j*7,r(4.91,8.32),false,j%2?'dry':'poplar')
      }
      fence(4*d,-1.3,3.49,1.47,0,true)
      sacks(d*4,-6.728,3,4)
      blastWall(4*d,-18.643,3.53,1.831)
      for(let j=0;j<6;j++){
        const x=d*2.38,z=d<0&&j===4?-29.739:8-j*8.82
        box(m.plaster,x,.514,z,.256,1.048,.241,0,0,0,0xd3b88d)
        box(m.metal,x,.728,z,.264,.243,.262)
        solid(x,z,.264,.262,1.042)
      }
      for(let j=0;j<4;j++)hut(d*(5+8*j),-41,5.42,6.167)
    }
    // The clearance beneath the road checkpoint spans all three aisles.
    for(const x of [-4,4]){
      tube(m.wood,x,2.71,-8.75,.142,5.434,.142,0,0,0,wood())
      solid(x,-8.75,.29,.29,5.41,0,'timber')
      shaft(m.wood,x,3.19,-8.75,x*.581,4.89,-8.75,.124,wood(),true)
    }
    box(m.wood,0,4.98,-8.75,9.124,.237,.175,0,0,0,0x483728)
    sign('檢查所',0,4.551,-8.578,2.683,.661,0,'#e2cfa4','#201814')
    drape(-3.473,4.835,-8.654,.764,1.907,0,0x754b2f,true)
    burn28(k,-19.42,-10.611,1.38);burn28(k,15.27,-20.866,1.034)
  }
  basin()
  if(village)schoolyard()
  else if(rail)station()
  else if(cut)mountain()
  else if(fort)road()
  crate(4,9,2,true)
  props.place('case',4.156,.984,8.89,.762);props.place('lantern',3.55,.984,9.16,.711)
  sign('彈藥補給',4,.746,9.422,1.003,.273,0,'#434233')
  if(!village)crate(rail?10.238:11.26,9.45,1)
  for(let i=0;i<6;i++){
    const x=pick([-12,-4,4,12]),z=r(-23,6)
    scatter(x,z,3.32,3.616,62,i%2)
  }
  finishTrees();weather16(k,fires);batch.finish()
  const home=new V(0,1.62,10)
  props.update(home,'steady')
  return (t,cam=home,event)=>{
    clock.value=t;night.value=event?.night?1:0
    gleam.opacity=event?.night?.63:.146
    props.update(cam,'steady')
  }
}
