import * as T from '../vendor/three.module.js'
import {texture,rng} from './materials.js'
import {scans} from './props.js'
import {plant21} from './branches21.js'
import {arbor20} from './canopy20.js'

const {abs,sin,cos,pow,min,max,exp,sqrt,hypot}=Math,P=Math.PI,H=P/2,V=T.Vector3
const sat=t=>max(0,min(1,t))
function curve(x){const t=sat(x);return t*t*(3-2*t)}
function hash(i,j){
  let n=(Math.imul(i,87892011)^Math.imul(j,1499374117))>>>0
  n=Math.imul(n^(n>>>11),0x45d9f3b)
  return ((n^(n>>>15))>>>0)/4294967296
}
function fb(x,z){
  const i=Math.floor(x),j=Math.floor(z)
  const u=curve(x-i),v=curve(z-j)
  return (1-v)*((1-u)*hash(i,j)+u*hash(i+1,j))+v*((1-u)*hash(i,j+1)+u*hash(i+1,j+1))
}
function coast(id,x,z){
  if(id==='jiangqiao')return -z-33.5+(2*fb(x*.22,46.4)-1)*1.17
  if(id==='taierzhuang')return z-16.55
  // A wide bend in the levee. The beached boat lies on dry mud; the moving
  // flotilla sits out on the water. Neither overlaps an infantry channel.
  return max(z-13.8,-x-20.35-.46*max(-3.6,-z))+(2*fb(.43*x,.27*z)-1)*.58
}
export function ground16(k){
  const {id,m,root,solid,box,r,put,chip,pick,clock,shadow}=k
  const nen=id==='jiangqiao',city=id==='taierzhuang'
  const waterY=nen?-1.581:city?-1.09:-.411
  k.waterY=waterY
  const craters=city?[[-4.6,3.84,1.09],[5.42,-4.16,.82],[11.12,-14.13,1.42],[-12.63,-21.75,1.18]]:
    nen?[[5.41,4.38,.66],[1.76,-7.52,.873],[-9.79,-12.74,1.28],[11.88,-24.42,1.46]]:
    [[7.23,3.38,.839],[-5.4,-1.64,1.02],[11.31,-17.34,1.39],[-12.63,-27.54,.72]]
  const ground=new T.PlaneGeometry(118,96,236,224).rotateX(-H).translate(0,0,-7)
  const pos=ground.attributes.position,uv=ground.attributes.uv
  const tint=new Float32Array(pos.count*3),C=new T.Color()
  const shade=nen?0xb9b0a0:city?0xb9aa9d:0xe5ce9e
  const n=fb
  const mat=new T.MeshStandardMaterial({vertexColors:true,map:scans.floor_Diffuse,roughness:.91,normalMap:scans.floor_nor_gl,roughnessMap:scans.floor_Rough,normalScale:new T.Vector2(.72,.72)})
  mat.customProgramCacheKey=()=> 'front16Terrain-'+id
  mat.onBeforeCompile=shader=>{
    shader.uniforms.frontEarth={value:scans.rubble_Diffuse}
    shader.vertexShader='varying vec3 surface16;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n surface16=position;')
    shader.fragmentShader='varying vec3 surface16; uniform sampler2D frontEarth;\n'+shader.fragmentShader
      .replace('#include <map_fragment>',`#include <map_fragment>
        vec2 at16=surface16.xz;
        vec3 chips16=texture2D(frontEarth,at16*.431).rgb;
        vec3 flow16=texture2D(frontEarth,mat2(.055,.028,-.038,.052)*at16).rgb;
        float scale16=clamp(dot(flow16,vec3(.38,.47,.39))*3.,0.,1.);
        float wet16=clamp(-surface16.y*4.25,0.,1.);
        float pore16=smoothstep(.03,.23,texture2D(frontEarth,at16*.92).r);
        float grain16=dot(chips16,vec3(.25,.375,.326));
        diffuseColor.rgb*=.69+.33*pore16+clamp(.83*grain16,.01,.59);
        vec3 bay16=diffuseColor.rgb;
        ${city?`
          vec2 cells16=at16*vec2(1.22,2.131);
          cells16.x+=.5*mod(floor(cells16.y),2.);
          vec2 p16=abs(fract(cells16)-.5);
          float split16=1.-smoothstep(.464,.496,max(p16.x,p16.y*.985));
          float hash16=fract(sin(dot(floor(cells16),vec2(15.233,7.637)))*13387.);
          float road16=smoothstep(4.7,7.8,abs(at16.x)+2.35*scale16);
          diffuseColor.rgb*=mix(vec3((.43+.57*split16)*(.71+.56*hash16)),vec3(.49,.379,.285),road16);
          diffuseColor.rgb=mix(diffuseColor.rgb,chips16*vec3(.81,.718,.611),(.044+road16*.29)*scale16);
        `:nen?`
          float track16=abs(at16.x+at16.y*.134-.09);
          float bed16=1.-smoothstep(1.04,2.23,track16+.341*scale16);
          float ice16=smoothstep(.127,.526,scale16+.091*sin(at16.x*2.178)+pore16*.13)*(1.-.94*bed16);
          vec3 loam16=bay16*mix(vec3(.396,.309,.235),vec3(1.83,2.03,2.27),ice16);
          diffuseColor.rgb=mix(loam16,chips16*vec3(.66,.65,.67),bed16*(.61+.32*scale16));
          diffuseColor.rgb*=1.-.47*wet16;
          diffuseColor.rgb+=vec3(.126,.145,.179)*ice16*ice16*pore16;
        `:`
          float edge16=smoothstep(.0,7.5,-at16.y+.79*scale16);
          float rut16=abs(abs(at16.x-1.17*sin(at16.y*.163))-.828);
          float fld16=smoothstep(3.1,7.6,abs(at16.x)+2.04*scale16);
          float ripple16=sin(at16.y*27.+7.3*flow16.r+cos(at16.x*3.534)*.191);
          bay16*=1.-.145*ripple16*smoothstep(2.,10.,at16.y);
          vec3 base16=bay16*mix(vec3(1.073,.805,.571),vec3(.64,.512,.342),edge16);
          base16=mix(base16,vec3(.16,.194,.063)*(.56+scale16),edge16*fld16*.51);
          diffuseColor.rgb=mix(base16,chips16*vec3(.8,.732,.575),.06+.33*scale16*edge16);
          wet16=max(wet16,.69*smoothstep(1.8,12.,at16.y)*smoothstep(.12,.7,scale16));
          diffuseColor.rgb*=1.-.64*wet16-.27*exp(-rut16*11.);
        `}
      `)
      .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
        roughnessFactor=clamp(.18+roughnessFactor*(.97-wet16*.792),.159,.962);`)
  }
  // Shallow wheel ruts and undulating soil. Keep every required passage
  // near foot level. Larger slopes begin outside the playable rectangle.
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),z=pos.getZ(i)
    const broad=n(x*.197,z*.211),fine=n(x*2.37,z*1.964)
    const elevation=curve(max(abs(x)-(nen?34:31),z-(nen?25:22),-z-34)/19)
    const bank=coast(id,x,z)
    let y=-.014+.022*(fine-.5)+.012*(broad-.5)
    if(city)y*=.36
    if(!city&&abs(x)<19&&z> -30&&z<12){
      for(const [X,Z,w] of craters){
        const a=(x-X)/w,b=(z-Z)/w,dist=a*a+1.41*b*b
        if(dist<2.5)y+=.056*curve(1-abs(dist-.98)*3.4)-.164*curve(1-dist)
      }
    }
    if(!city)y+=elevation*(.68+5.11*broad+.44*fine)
    if(bank>0)y-=curve(bank/(city?.67:nen?3.3:1.25))*(10+elevation*4)
    pos.setY(i,y)
    C.setHex(shade).multiplyScalar((.42+.52*fine+.44*broad)*(.98-.37*curve((bank+.8)*2)))
    tint.set([C.r,C.g,C.b],3*i)
    uv.setXY(i,(x+.189*broad)*.27,(-z+.147*fine)*.27)
  }
  ground.setAttribute('color',new T.BufferAttribute(tint,3))
  ground.computeVertexNormals()
  const bed=new T.Mesh(ground,mat)
  bed.receiveShadow=true;bed.name='战地 · 地表'
  root.add(bed)
  solid(0,-8,39,46,0,-.42)
  const mud=[0x60482d,0x887361,0xbca27b,0x59483a,0x766046,0xa8906a,0x5c5642]
  const frost=[0x766956,0x9c8c71,0x998367,0x5f574a,0xa4998d,0x67564a]
  for(const [x,z,w] of craters){
    shadow(x,z,w*2.55,w*2.18,.021)
    for(let i=0;i<72;i++){
      const a=r(-P,P),d=r(.74,1.55)*w
      const s=r(.032,.139)*w
      put(chip,m.rubble,x+cos(a)*d,s*.262,z+.79*sin(a)*d,s,s*.59,s*.782,r(),a,r(),pick(mud))
    }
  }
  for(let i=0;i<937;i++){
    let x=r(-19,19),z=r(-30,13)
    const s=.009+r()**4*(city?.167:.103)
    if(i%7===0)k.tube(m.gold,x,.01,z,.007,.052,.007,H,r(0,P),0)
    else if(i%13===0)box(m.wood,x,.014,z,s+.016,.023,.17+s*5,r(-.054,.054),r(0,P),0,0x493321)
    else put(chip,m.rubble,x,s*.093,z,s,s*.334,s*.634,r(),r(-2,2),r(),pick(nen?frost:mud))
  }
  water16(k)
  hills16(k)
}
function water16({id,root,clock,waterY,night}){
  const ice=id==='jiangqiao',harbour=id==='taierzhuang'
  const mat=new T.ShaderMaterial({
    uniforms:{night16:night,normal16:{value:scans.floor_nor_gl},sky16:{value:scans.sky},pulse:{value:clock.value}},
    vertexShader:`varying vec3 uPosition;
      void main(){
        uPosition=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`varying vec3 uPosition;
      uniform sampler2D sky16,normal16;uniform float pulse,night16;
      void main(){
        vec2 p=uPosition.xz;
        vec2 wA=texture2D(normal16,p*vec2(.027,.097)+vec2(.008,-.004)*pulse).xy;
        vec2 wB=texture2D(normal16,p.yx*vec2(.149,.037)+vec2(-.012,.006)*pulse).xy;
        vec3 n=normalize(vec3((wA.x+wB.y-1.)*.49,1.,(wA.y+wB.x-1.)*.728));
        vec3 v=normalize(cameraPosition-uPosition);
        float fres=.121+.684*pow(1.-abs(dot(n,v)),4.);
        vec3 refl=reflect(-v,n);
        vec3 sky=texture2D(sky16,vec2(.514+refl.x*.435,clamp(refl.y*.77,.009,.989))).rgb;
        vec3 water=mix(${ice?'vec3(.029,.058,.084)':harbour?'vec3(.048,.069,.059)':'vec3(.108,.114,.058)'},sky,fres);
        float spec=pow(max(0.,dot(refl,normalize(vec3(.656,.45,-.76)))),184.);
        water+=vec3(2.33,1.62,.83)*spec;
        float edge=${ice?'(-p.y-33.5)':harbour?'(p.y-16.55)':'max(p.y-13.8,-p.x-20.35-.46*max(-3.6,-p.y))'};
        water*=.479+.521*smoothstep(.21,4.1,edge);
        ${ice||harbour?'':`float surf=sin(edge*7.12+2.77*wA.x-.8*pulse);
        water+=vec3(.385,.368,.311)*smoothstep(.67,.988,surf)*(1.-smoothstep(.51,2.67,edge));`}
        float d=length(cameraPosition-uPosition);
        gl_FragColor=vec4(mix(mix(water,water*vec3(.121,.142,.182),night16),mix(vec3(.379,.345,.292),vec3(.027,.052,.087),night16),smoothstep(31.,109.,d)),1.);
      }`
  })
  mat.uniforms.pulse=clock
  const size=240
  const river=new T.Mesh(new T.PlaneGeometry(size,size,2,2).rotateX(-H).translate(0,waterY,0),mat)
  river.name=ice?'嫩江 · 河面':harbour?'运河 · 河面':'长江 · 江面'
  root.add(river)
}
function hills16({id,root}){
  const nen=id==='jiangqiao',city=id==='taierzhuang'
  const position=[],colors=[],index=[]
  for(let row=0;row<3;row++){
    const radius=[100,83,61][row]
    const colour=new T.Color((nen?[0x7a8182,0x646767,0x514d42]:city?[0x856d60,0x6e665d,0x454a43]:[0x678188,0x506261,0x323c38])[row])
    for(let i=0;i<=1024;i++){
      const a=2*P*i/1024,x=sin(a)*radius,z=cos(a)*radius
      const height=fb(x*.08+row,z*.08+row)
      const valley=fb(x*.028+row,z*.027+row)
      const open=curve((z+.15*radius)/42)
      let y=.27+height*(nen?.71:1.13)+valley**2.2*((nen?4:city?8:31)-row*(nen?1.2:city?2.3:9.1))
      if(!nen&&!city)y*=1.026-.65*open
      if(row===2)y+=.37*fb(x*.557,z*.56)
      if(nen&&row===2)y-=4.882*curve((-z-28)/17)
      const begin=position.length/3
      for(const v of [-12,y]){
        position.push(x,v,z)
        const c=(v>0?.914:.51)+.27*height
        colors.push(colour.r*c,colour.g*c,colour.b*c)
      }
      if(i>0)index.push(begin-2,begin,begin+1,begin-2,begin+1,begin-1)
    }
  }
  const geom=new T.BufferGeometry()
  geom.setAttribute('position',new T.Float32BufferAttribute(position,3))
  geom.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geom.setIndex(index)
  const horizon=new T.Mesh(geom,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
  horizon.name='山岚 · 远岸';root.add(horizon)
}

// Grass and tree leaves share one indexed, double-sided surface. Wind is
// evaluated at each blade tip and follows the same gust through a grove.
export function grove16({id,root,shaft,m,r,pick,clock,shadow}){
  const grass=[],ink=[],wind=[],index=[],C=new T.Color()
  const branches=arbor20(root,clock)
  const winter=String(id).startsWith('huai')||['hai22','west22','handover22','wall22','clinic22','white22'].includes(id)
  // Each original diamond drew seven numbers from the common street
  // generator. Preserve the stream, including when no leaves remain.
  function leaves(x,y,z,w,h,d,n,type){
    if(!branches)return tuft(x,y,z,w,h,d,n)
    for(let j=0;j<7*n;j++)r()
    if(winter){
      for(let k=0;k<3;k++)branches.twig([x+.41*cos(k*2.4),y-.24,z+.497*sin(k*2.4)],[x,y,z],.51*w)
    }else branches.canopy(x,y,z,w,h,d,n,type)
  }
  const bare=id==='jiangqiao',sandy=id==='dujiang'
  function point(x,y,z,tone,u,w){
    grass.push(x,y,z);ink.push(tone.r*u,tone.g*u,tone.b*u);wind.push(w)
  }
  function blade(x,y,z,h,angle,rad,bend,w,col){
    const X=cos(angle),Z=sin(angle)
    const i=grass.length/3
    C.setHex(col)
    point(x-X*rad,y,z-Z*rad,C,.439,0)
    point(x+X*rad,y,z+Z*rad,C,.505,0)
    point(x+X*rad*.58-Z*bend*.27,y+h*.673,z+Z*rad*.58+X*bend*.27,C,.81,w*.27)
    point(x-X*rad*.58-Z*bend*.27,y+h*.674,z-Z*rad*.58+X*bend*.27,C,.81,w*.27)
    point(x-Z*bend,y+h,z+X*bend,C,1.16,w)
    index.push(i,i+1,i+2,i,i+2,i+3,i+3,i+2,i+4)
  }
  function grassPatch(x,z,width,depth,h,number,kind='green',y=0){
    const tints=kind==='reeds'?[0xa49058,0x92834a,0xb99956,0x877f51,0x7a7842]:
      kind==='spring'?[0xb6b425,0xd6c247,0xa8ac3a,0x7e912a]:bare?
      [0x9e8d64,0x96846b,0xd1ac71,0x726147]:
      [0x5b692f,0x738140,0x909644,0x69843f,0x4c622f]
    for(let j=0;j<number;j++){
      const a=r(0,2*P),d=sqrt(r())
      const X=x+cos(a)*d*width*.5,Z=z+sin(a)*d*depth*.5
      const height=h*r(.62,1.18)*(1-.37*d),col=pick(tints)
      for(let i=0;i<6;i++)blade(X+r(-.044,.044),y-.019,Z+r(-.044,.044),height*r(.57,1.14),r(-P,P),
        r(.009,.032)*(.53+height*.72),r(-.58,.62)*height,.1*height,col)
      if(kind==='reeds'&&j%3===0)blade(X,y+.64*height,Z,height*.386,a,.065,.09,.113*height,0xe2d1aa)
      if(kind==='spring'&&j%2===0)blade(X,y+.56*height,Z,height*.32,a,.041,.036,.079*height,0xf8d933)
    }
  }
  function tuft(x,y,z,w,h,d,count,pale=false){
    const tint=pale?[0x99a335,0xb3a839,0x929241,0xb2ae44]:
      [0x365222,0x53632c,0x495b2a,0x6e783c,0x737c42,0x819247,0x526e2c]
    for(let i=0;i<count;i++){
      const a=r(-P,P),u=r(-.91,.97),v=sqrt(1-u*u)*r(.32,.99)
      const X=x+w*cos(a)*v,Y=y+u*h,Z=z+d*sin(a)*v
      const side=r(-P,P),dx=cos(side),dz=sin(side)
      const R=r(.103,.291)*min(1,w)
      const H=r(.122,.291)
      const j=grass.length/3
      C.setHex(pick(tint))
      const shade=.57+.4*(u+.5)
      point(X-R*dx,Y,Z-R*dz,C,.81*shade,.106)
      point(X-.16*dz,Y+H,Z+.16*dx,C,1.19*shade,.12)
      point(X+R*dx,Y+.11,Z+R*dz,C,.91*shade,.118)
      point(X+.108*dz,Y-H,Z-.108*dx,C,.54*shade,.097)
      index.push(j,j+1,j+2,j,j+2,j+3)
    }
  }
  function tree(x,z,h,close=true,type=bare?'dry':'poplar',ground=0){
    plant21(root,x,z,h,ground)
    const bark=pick(bare?[0x605947,0x514836,0x5f5a46,0x897356]:[0x5b5039,0x392e20,0x5d4834])
    const willow=type==='willow',dry=type==='dry'||type==='broken'
    const w=h*r(.014,.026),lean=r(-.062,.065)*h
    const height=ground+h
    const branch=(a,b,radius)=>shaft(m.wood,...a,...b,radius,bark)
    const mid=[x+lean*.42,ground+h*.42,z+r(-.13,.13)],top=[x+lean,height,z+r(-.47,.47)]
    if(branches&&close)branches.trunk([x,ground,z],mid,w)
    else branch([x,ground-.41,z],mid,w)
    branch(mid,top,w*.55)
    if(close){
      shadow(x,z,w*13,w*14,.023+ground)
      for(let i=0;i<4;i++){
        const a=i*H+r(0,.338)
        branch([x+lean*.111,ground+h*.111,z],[x+w*3*cos(a),ground-.087,z+w*3*sin(a)],w*r(.24,.49))
      }
    }
    const N=close?11:5
    for(let i=0;i<N;i++){
      const fraction=r(.075,.847),a=i*2.4+r(-.41,.41)
      const y=mid[1]+fraction*(height-mid[1])
      const start=[mid[0]+fraction*(top[0]-mid[0]),y,mid[2]+fraction*(top[2]-mid[2])]
      const L=(1-.35*fraction)*h*(willow?r(.21,.372):r(.087,.191))
      const elbow=[start[0]+cos(a)*L*.65,y+L*.3,start[2]+sin(a)*L*.65]
      const end=[start[0]+cos(a)*L,y+min(height+.15-y,L*r(.59,1.48)),start[2]+sin(a)*L]
      branch(start,elbow,w*.319);branch(elbow,end,w*.173)
      if(dry&&branches)branches.twig(elbow,end,(.176+.443*Number(close))*L)
      if(close){
        for(let j=0;j<2;j++){
          const az=a+(j?-.77:.61)
          const tip=[elbow[0]+L*.632*cos(az),elbow[1]+L*r(.368,.727),elbow[2]+L*.632*sin(az)]
          branch(elbow,tip,w*.11)
          if(dry&&branches)branches.twig(elbow,tip,.307*L)
          if(dry)branch(tip,[tip[0]+L*.201*cos(az+.611),tip[1]+L*.25,tip[2]+L*.21*sin(az+.61)],w*.059)
        }
      }
      if(!dry){
        const X=end[0],Y=end[1],Z=end[2],R=h*(willow?.161:.112)
        leaves(X,Y,Z,R,R*1.14,R,close?186:61,type)
        if(willow&&close)for(let j=0;j<10;j++){
          const az=r(0,P*2),length=h*r(.129,.438)
          const c=pick([0x727e3c,0x6b7a26,0x99a63a])
          if(!branches)blade(X+R*cos(az)*.77,Y,Z+R*sin(az)*.77,-length,az,.084*R,length*.104,.24,c)
        }
      }
    }
    if(!dry)leaves(top[0],top[1],top[2],h*.146,h*.151,h*.146,close?162:58,type)
    root.userData.tree21=null
  }
  function finishTrees(){
    branches?.finish()
    if(!index.length)return
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(grass,3))
    geo.setAttribute('color',new T.Float32BufferAttribute(ink,3))
    geo.setAttribute('flutter16',new T.Float32BufferAttribute(wind,1))
    geo.setIndex(index);geo.computeVertexNormals()
    const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
    mat.customProgramCacheKey=()=> 'riverWillows16'
    mat.onBeforeCompile=s=>{
      s.uniforms.frontTime16=clock
      s.vertexShader='attribute float flutter16; uniform float frontTime16;\n'+s.vertexShader
        .replace('#include <begin_vertex>',`#include <begin_vertex>
          float breeze16=.57*sin(frontTime16*2.4+position.x*.57+position.z*.38)+.24*sin(frontTime16*5.067+position.z*1.82-position.x*.64);
          transformed.x+=flutter16*breeze16;
          transformed.z+=flutter16*.64*breeze16;`)
    }
    const foliage=new T.Mesh(geo,mat)
    foliage.name=bare?'河苇 · 枯芒':sandy?'渡口 · 风动苇岸':'城中 · 碎叶'
    foliage.castShadow=foliage.receiveShadow=true
    root.add(foliage)
  }
  return {tree,grassPatch,tuft,finishTrees}
}

import {shield23} from './shelter23.js'
export function weather16({root,id,clock,r},fires){
  const cold=id==='jiangqiao',delta=id==='dujiang'
  // One instanced stream for the ascending smoke, a second for the dry
  // leaves, wind-driven embers or windblown frost, and one for the flames.
  const soot=texture(256,256,(ctx,W,L)=>{
    const noise=rng(51228)
    for(let k=0;k<145;k++){
      const angle=noise()*2*P,R=noise()**.64*78,X=.5*W+cos(angle)*R,Y=.5*L+sin(angle)*R,radius=14+31*noise()
      const grad=ctx.createRadialGradient(X,Y,0,X,Y,radius)
      grad.addColorStop(0,'#ffffff87');grad.addColorStop(.66,'#ffffff19');grad.addColorStop(1,'#fff0')
      ctx.fillStyle=grad;ctx.fillRect(X-radius,Y-radius,2*radius,2*radius)
    }
  },false)
  for(let mode=0;mode<3;mode++){
    const hot=mode===1,mote=mode===2
    const count=mote?cold?1092:312:fires.length*(hot?6:12)
    if(!count)continue
    const geo=new T.PlaneGeometry(1,1)
    const parms=new T.InstancedBufferAttribute(new Float32Array(count*4),4)
    geo.setAttribute('p16',parms)
    const mat=new T.ShaderMaterial({
      transparent:true,depthWrite:false,toneMapped:false,
      uniforms:{atlas:{value:hot?scans.flames:soot},time16:clock},
      blending:hot||mote&&!cold?T.AdditiveBlending:T.NormalBlending,
      vertexShader:`
        attribute vec4 p16;
        uniform float time16;
        varying vec2 uv16;varying float alpha16;
        void main(){
          float t=fract(p16.x+time16*p16.y);
          vec3 anchor=instanceMatrix[3].xyz;
          vec2 quad=position.xy;
          float size=p16.z;
          float angle=p16.w;
          uv16=uv;
          ${mote?`
            anchor.x+=4.*t+1.75*sin(6.28*t+p16.w);
            anchor.y+=${cold?'6.2-8.13*t':'6.7*t'};
            anchor.z+=1.47*cos(4.78*t+p16.w);
            size*=.53+.47*cos(t*31.73+p16.x*28.);
            alpha16=.71*sin(3.14159*t);`:
          hot?`
            anchor+=size*vec3(.42*t+.073*sin(angle+13.*t),.56*t,.17*cos(angle+13.*t));
            quad.y+=.39;
            size*=1.39-.45*t;
            angle=.18*sin(24.*t+angle);
            uv16=uv*.48+.01+floor(fract(p16.x*vec2(4.,11.))*2.)*.5;
            alpha16=sin(t*3.14159);`:`
            anchor+=vec3(size*(3.53*t*t+.35*t),size*(.59+9.47*t),size*.44*sin(angle+t*3.14159));
            size*=1.46+3.84*t;
            angle+=1.23*t;
            alpha16=(.79-.55*t)*sin(t*3.14159);`}
          vec4 p=modelViewMatrix*vec4(anchor,1.);
          p.xy+=size*mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*quad;
          alpha16*=smoothstep(.384,1.46,-p.z)*(1.-smoothstep(45.,96.,-p.z));
          gl_Position=projectionMatrix*p;
        }`,
      fragmentShader:`
        varying vec2 uv16;varying float alpha16;uniform sampler2D atlas;
        void main(){
          vec4 s=texture2D(atlas,uv16);
          ${mote?`
              float fade=1.-smoothstep(.07,.45,length(uv16-.5));
              gl_FragColor=vec4(${cold?'vec3(.94,.95,1.)':'vec3(5.8,1.94,.26)'},alpha16*fade);`:
          hot?`
              float fade=1.-smoothstep(.286,.494,length(fract(uv16*2.)-.5));
              gl_FragColor=vec4(s.rgb*vec3(3.59,1.527,.643),s.a*alpha16*fade);`:`
              gl_FragColor=vec4(vec3(.036,.04,.044),alpha16*s.a);`}
        }`
    })
    if(mote)shield23(root)?.bind(mat,false)
    const mesh=new T.InstancedMesh(geo,mat,count)
    mesh.frustumCulled=false;mesh.renderOrder=hot?4:mote?5:3
    mesh.name=hot?'沿线 · 窗火':mote?'沿线 · 余烬':'沿线 · 风烟'
    const m=new T.Matrix4()
    for(let i=0;i<count;i++){
      let x,y,z,size
      if(mote){x=r(-23,21);z=r(-31,13);y=r(0,2.93);size=r(.013,.069)}
      else{
        const f=fires[i%fires.length]
        x=f.x+r(-.264,.264)*f.w;y=f.y;z=f.z+r(-.264,.264)*f.w;size=f.w*r(.842,1.32)
      }
      parms.setXYZW(i,r(),hot?r(.825,1.72):r(.055,mote?.314:.122),size,r(0,6.28))
      mesh.setMatrixAt(i,m.makeTranslation(x,y,z))
    }
    root.add(mesh)
  }
}
