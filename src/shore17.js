import {berths30} from './landing30.js'
import {footprint19} from './plots19.js'
import * as T from '../vendor/three.module.js'
import {scans} from './props.js'
import {boat16,fleetMats,farm,distantJunk} from './crossing16.js'
import {riverWater17,hills17} from './waters17.js'

const {sin,cos,abs,min,max}=Math,P=Math.PI,H=P/2
const clamp=T.MathUtils.clamp,smooth=T.MathUtils.smoothstep
const timber=[0x6f4932,0x8a6537,0x785136,0xa87c52,0x6d4836,0x583327,0x845230]
export function shore17(k){
  const {id,root,m,r,chip,put,box,shaft,solid,clock,pick}=k
  const port=id==='north17'
  const coast=(x,z)=>port?max(-z-33.44,abs(x)-20.53)+.24*sin(.534*x+.277*z)+.08*cos(x*3-z*2):
    max(-z-62,z-16.25,abs(x)-44)+.48*sin(.63*x+.16*z)
  const g=new T.PlaneGeometry(135,104,278,240).rotateX(-H).translate(0,0,-11)
  const p=g.attributes.position,uv=g.attributes.uv,c=new T.Color(),tint=[]
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i),a=coast(x,z),edge=smooth(a,-.071,3.15)
    const rise=port?max(0,z-(root.userData.site19?.place==='north17'?24.9:14))*.32:max(0,abs(x)-19,-z-32)*.15
    const path=abs(x-1.68*sin(.21*z))
    let y=-.014+r(-.011,.011)+.007*sin(x*1.17-z*2.034)
    const berm=port?.37+.28*sin(x*.54):.84+.47*cos(z*.41-x*.295)
    y+=min(3,rise)*berm-edge*8
    const fraction=.55+.16*sin(x*.41+z*.217)*cos(x*.34-z*.16)+r(.08,.42)
    const field=smooth(path,2.16,8.14)
    c.setHex(port?0xc2a47c:0x9e7951)
    c.lerp(new T.Color(0x726337),field*.471).multiplyScalar(fraction*(1-.57*smooth(a,-.86,.21)))
    tint.push(c.r,c.g,c.b)
    p.setY(i,y)
    uv.setXY(i,x*.31,-z*.31)
  }
  g.setAttribute('color',new T.Float32BufferAttribute(tint,3))
  g.computeVertexNormals()
  const mat=new T.MeshStandardMaterial({map:scans.floor_Diffuse,normalMap:scans.floor_nor_gl,
    roughnessMap:scans.floor_Rough,normalScale:new T.Vector2(.65,.65),roughness:.89,vertexColors:true})
  mat.customProgramCacheKey=()=>port?'quay-earth17':'fort-earth17'
  mat.onBeforeCompile=shader=>{
    shader.uniforms.soil17={value:scans.rubble_Diffuse}
    shader.vertexShader='varying vec3 mudPos17;\n'+shader.vertexShader
      .replace('#include <begin_vertex>','#include <begin_vertex>\n mudPos17=position;')
    shader.fragmentShader='uniform sampler2D soil17; varying vec3 mudPos17;\n'+shader.fragmentShader
      .replace('#include <map_fragment>',`#include <map_fragment>
        vec2 field17=mudPos17.xz;
        vec3 humus17=texture2D(soil17,field17*.063).rgb;
        vec3 rocks17=texture2D(soil17,field17*.464).rgb;
        vec2 wr=field17+.395*humus17.xz;
        float ed17=${port?'max(abs(wr.x)-17.15,-wr.y-28.93)':'max(wr.y-8.16,-wr.y-23.16)'};
        float mud17=smoothstep(.124,1.92,ed17+.63*rocks17.r);
        float road17=abs(abs(wr.x-1.68*sin(.21*wr.y))-.968);
        float ridges17=sin(14.*wr.y+1.24*sin(4.18*wr.x+1.19*wr.y));
        float mark17=(1.-smoothstep(.06,.17,road17))*(.66+.095*ridges17);
        vec3 compact17=mix(diffuseColor.rgb,rocks17*vec3(.67,.48,.26),
          .107+.321*clamp(humus17.g*2.1,0.,1.));
        ${port?`
        compact17*=1.-.052*ridges17-.374*mark17;
        compact17*=.772+.226*smoothstep(.103,.412,humus17.b);
        `:`
        vec2 bond17=vec2(1.42,2.86)*field17;
        bond17.x+=.5*mod(floor(bond17.y),2.);
        float street17=(1.-smoothstep(2.21,4.13,abs(wr.x)+.94*humus17.b))*smoothstep(-2.,11.,-wr.y);
        float crack17=max(abs(fract(bond17.x)-.5),abs(fract(bond17.y)-.5));
        float salt17=fract(sin(dot(floor(bond17),vec2(73.31,167.65)))*3047.281);
        vec3 paved17=diffuseColor.rgb*vec3(.878,.961,1.136)*(.82+.35*salt17)
         *(.372+.628*(1.-smoothstep(.45,.5,crack17)));
        compact17=mix(compact17*(1.-.37*mark17),paved17,street17);
        `}
        diffuseColor.rgb=compact17*(1.-.57*mud17)*(.82+.4*rocks17.r);`)
      .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
        roughnessFactor=clamp(.13+roughnessFactor*(1.091-.717*mud17-.168*mark17),.195,.98);`)
  }
  const floor=new T.Mesh(g,mat);floor.receiveShadow=true;root.add(floor)
  floor.name=port?'北岸 · 沙洲湿地':'圩镇 · 石板街与车辙'
  solid(0,-8,39.5,46,0,-.38)
  for(let i=0;i<1754;i++){
    const x=r(-19,19),z=r(-31,13),h=r(.009,.021)+r()**7*(port?.092:.177)
    if(i%17===0)box(m.wood,x,.026,z,.058,.05,h*5+.26,.012,r(0,P),.022,pick(timber))
    else if(i%11===0)k.tube(m.gold,x,.02,z,.0058,.071,.0071,H,r(-P,P),0)
    else put(chip,m.rubble,x,h*.213,z,h,r(.313,.83)*h,.78*h,r(-2,3),r(-3,1),r(-1,1),pick([0x6d563c,0xc49e61,0xae8d6c,0x916953,0x6c6446]))
  }
  k.waves=riverWater17(k,false)
  hills17(k)
}

function bollard(k,x,z,y=0){
  const {tube,m,shaft}=k
  tube(m.wood,x,y+.19,z,.126,1.34,.138,0,0,.063,0x584333)
  for(let j=0;j<8;j++)tube(m.jute,x-.022,y+.428+j*.031,z,.153,.029,.153,.038,0,.061,0x988365)
  tube(m.iron,x-.031,y+.796,z,.138,.053,.138,.01,0,.062,0x5b524d)
  shaft(m.iron,x-.232,y+.715,z,x+.207,y+.738,z,.048,0x424442)
}
function coils(k,x,z,h,qty=14){
  const {wheel,m,put}=k
  for(let j=0;j<qty;j++){
    const rad=.227+(j%5)*.034
    put(wheel,m.jute,x+.031*sin(j*3.2),h+.033*(j/5),z+.044*cos(j*1.34),rad,rad,rad,H+.043*sin(j*2),0,.04*cos(j*3),0xbd9664)
  }
}
function jetty(k,cx,cz,yaw,span,width,solid=true){
  const {box,m,shaft,shadow,sign,tube,wood,pick,r}=k
  const transform=(x,z)=>[cx+cos(yaw)*x+sin(yaw)*z,cz+cos(yaw)*z-sin(yaw)*x]
  const n=Math.floor(span/.253)
  for(let j=0;j<n;j++){
    const z=(j+.5)*span/n-span*.5,[X,Z]=transform(0,z)
    box(m.wood,X,.036+r(-.005,.005),Z,width,.086,span/n-.012,0,yaw,r(-.002,.002),pick(timber))
    for(const s of [-1,1]){
      const [A,B]=transform(s*(width*.5-.177),z)
      tube(m.iron,A,.082,B,.012,.009,.012)
    }
  }
  for(const s of [-1,1]){
    const [x,z]=transform(s*(width*.5-.29),0)
    box(m.wood,x,-.158,z,.255,.343,span+.091,0,yaw,0,0x523617)
    for(let i=0;i<6;i++){
      const [a,b]=transform(s*(width*.5-.128),(i/5-.5)*(span-.356))
      tube(m.wood,a,-.71,b,.103,2.234,.145,.03,yaw,.02,0x523d23)
      tube(m.iron,a,.29,b,.128,.093,.124,0,0,.03)
      if(i===0||i===5)bollard(k,a,b)
      if(i<5){
        const [X,Z]=transform(s*(width*.5-.128),((i+1)/5-.5)*(span-.356))
        shaft(m.wood,a,.05,b,X,-1.2,Z,.135,wood(),true)
        k.cable(a,.35,b,X,.35,Z,.128,.024,m.jute,0xb08f63)
      }
    }
  }
  if(solid)k.solid(cx,cz,yaw?span:width,yaw?width:span,.087,-.12,'timber')
  coils(k,cx,cz,.109)
}

function dryingFrame(k,x,z,scale=1){
  const {m,box,shaft,put,ring,wheel,shadow,solid,cable,r,tube,sign}=k
  for(const side of [-1,1]){
    const X=x+1.65*side
    shaft(m.wood,X-.26,.0,z-.49,X,2.7,z,.072,0x503929)
    shaft(m.wood,X+.21,0,z+.513,X,2.7,z,.064,0x776048)
    for(let j=0;j<6;j++)tube(m.jute,X,2.322+j*.036,z,.087,.027,.084,0,0,j*.024,0xb2aa81)
  }
  shaft(m.wood,x-1.86,2.488,z,x+1.86,2.488,z,.095,0x5b4632)
  const at=(i,j)=>{
    const u=i/18,t=j/11
    return [x-1.48+2.961*u+.472*t*t,2.438-1.69*t-.27*sin(P*u)-.113*t*sin(7.22*u),z+.124*t-.039*sin(9*u)]
  }
  for(let j=0;j<=11;j++)for(let i=0;i<=18;i++){
    if(j<11)shaft(m.jute,...at(i,j),...at(i,j+1),.0055,0xad9569)
    if(i<18)shaft(m.jute,...at(i,j),...at(i+1,j),.0055,0xc3b487)
    if(j===11&&i%3===0)k.put(k.ball,m.wood,...at(i,j),.047,.081,.047,0,0,0,0x6a5246)
  }
  solid(x,z,3.87,1.018,2.57,0,'timber')
  shadow(x,z,5.31,2.16)
}
function shed(k,x,z,scale=1,mark=''){
  const {m,box,tube,put,solid,r,wood,sign,ball,shadow}=k
  const w=2.51*scale,d=1.732*scale,h=2.49*scale
  return footprint19(k.root,{x,z,w:2*w,d:d*2,h:h+.06,style:'river',name:mark},()=>{
  for(const s of [-1,1]){
    for(const f of [-1,1]){
      tube(m.wood,x+s*(w-.133),h*.5,z+f*d*.918,.087,h+.185,.107,0,0,.012,0x695037)
      box(m.wood,x+s*(w-.72),h-.38,z+d*f,.122,1.33,.087,0,0,-1.01*s,wood())
    }
    box(m.wood,x,h,z+d*s,2*w+.11,.201,.16,0,0,0,wood())
    box(m.wood,x+s*w,h,z,.161,.29,2*d+.34,0,0,0,wood())
    box(m.bunting,x,h+.31,z+s*d*.57,2*w+.59,.125,d*1.2,.295*s,0,0,0xc8b57c)
    for(let i=0;i<17;i++){
      const X=x-w-.18+(w+.18)*i/8
      box(m.wood,X,h+.397,z+d*.57*s,.057,.046,d*1.26,.295*s,0,.003,0x4b3826)
      box(m.bunting,X,h-.22,z+d*1.129,(w+.29)/8,.361+r(-.06,.053),.041,.03,.02,.01,0x786147)
    }
  }
  box(m.wood,x,h+.64,z,w*2+.727,.127,.138,0,0,0,0x42342a)
  box(m.wood,x,h*.41,z-d*.899,w*2,.038+h*.84,.073,0,0,0,0x503835)
  shadow(x,z,w*3,d*4.51);solid(x,z,w*2.11,d*2.06,h+.62,0,'timber')
  if(mark)sign(mark,x,h-.01,z+d*1.136,2.153,.595,0,'#4e3924','#ead79e')
  })
}
function barrow(k,x,z){
  const {m,box,put,wheel,tube,shaft,solid,shadow,wood,trunk}=k
  for(const s of [-1,1]){
    const X=x+s*.63,Z=z
    put(wheel,m.iron,X,.464,Z,.442,.442,.442,0,H,0,0x342b25)
    tube(m.wood,X,.464,Z,.081,.123,.081,0,0,H)
    for(let j=0;j<14;j++)shaft(m.wood,X,.464,Z,X,.464+.432*sin(j*P/7),Z+.432*cos(j*P/7),.023,wood())
    box(m.wood,X,.606,Z, .091,.089,3.12,-.161,0,0,0x5c4931)
  }
  box(m.iron,x,.464,z,1.51,.084,.081)
  for(let j=-3;j<=3;j++)box(m.wood,x+j*.17,.679,z,.163,.078,1.49,-.161,0,0,wood())
  for(let i=0;i<3;i++)for(const s of [-1,1])box(m.wood,x+s*.591,.78+.133*i,z,.033,.096,1.64,-.161,0,0,wood())
  // A load of planks from the relief column. The strip tied to the last
  // board and the tag on the cart in the previous chapter share a colour.
  for(let j=0;j<5;j++)for(let i=-1;i<=1;i++){
    const dz=.061*sin(i*3.2+j*1.2)
    box(m.wood,x+i*.337,.767+j*.091+.162*dz,z+dz,.33,.088,2.48+.082*cos(i+j),-.161,0,0,
      [0x926744,0xb2845d,0x865839,0x9e7956][(j+1+i)%4])
  }
  for(const d of [-.81,.89]){
    const h=1.183+.162*d
    for(const f of [-1,1])box(m.bunting,x+.507*f,h-.229,z+d+.038,.018,.472,.124,-.161,0,0,0x992d22)
    box(m.bunting,x,h,z+d,1.036,.022,.125,-.161,0,0,0xb33121)
  }
  put(k.ball,m.bunting,x+.487,1.346,z+.888,.081,.065,.079,.2,0,.2,0xb42a17)
  const strip=new T.PlaneGeometry(.121,.58,6,26),a=strip.attributes.position
  const flag=new T.Mesh(strip,m.bunting);k.root.add(flag)
  flag.position.set(x+.49,1.36,z+.892);flag.frustumCulled=false
  k.updates.push(time=>{
    for(let j=0;j<27;j++){
      const v=j/26,s=sin(7.4*v-3.66*time),l=cos(8*v-3.66*time)
      const dx=v*(.24+.077*s)+.056*sin(v*P),y=v*(-.48+.031*l)
      for(let i=0;i<7;i++){
        const u=(i-3)*.018
        a.setXYZ(7*j+i,dx+u*.42,y+u*.31+v*v*.017*sin(i*17.23),u+.11*v*s+.012*sin(i*1.79+v*4))
      }
    }
    a.needsUpdate=true;strip.computeVertexNormals()
  })
  solid(x,z,1.46,3.12,1.39,0,'wagon');shadow(x,z,2.28,4.26)
}
export function quay17(k){
  const {m,sign,box,tube,r,shaft,waterY,updates,tree,grassPatch,sack,solid,root,trunk,pick,fire,shadow}=k
  const boats=[],mats=fleetMats()
  function launch(x,z,yaw,size,moored){
    const q=new T.Group();root.add(q)
    const sail=boat16(k,q,mats,true,moored)
    q.scale.setScalar(size);q.position.set(x,waterY,z);q.rotation.order='YXZ';q.rotation.y=yaw
    boats.push({q,sail,x,z,moored,phase:r(0,6.28)})
  }
  for(const [x,z,yaw,size] of [[-12.1,-38.76,2.209,.95],[15.99,-39.48,.83,.96],[-24.42,-15.63,.37,1.11],
    [24.14,1.26,2.893,1.067],[-2,-54,.55,.917],[20.13,-52.5,2.8,.86],[31.14,-22.1,1.2,.83],[-36,-7.1,-.86,1.13]])
      launch(x,z,yaw,size,abs(x)<27&&z> -41)
  updates.push(t=>{
    for(const {q,sail,x,z,moored,phase} of boats){
      const u=sin(t*.92+phase)
      q.position.set(x+.21*u,k.waves.water(x,z),z+.113*cos(t*.68+phase))
      q.rotation.x=.023*cos(phase+t*.78);q.rotation.z=.031*u
      if(sail)sail.rotation.z=.039*sin(t*1.31+phase)
    }
  })
  for(let j=0;j<16;j++)distantJunk(k,-59+j*7.91,r(-81,-59),r(3.43,7.41),waterY)
  for(const side of [-1,1]){
    jetty(k,side*4.51,-35.33,0,11.42,2.78)
    jetty(k,side*22.23,7.5,H,9.36,2.47)
    for(let n=0;n<10;n++)bollard(k,side*(13.21+r(-.08,.08)),-29+n*1.72)
    solid(side*13.21,-21.3,.385,16.5,.71,0,'timber')
    for(let j=0;j<14;j++)grassPatch(side*19.32,12-j*3.07,2.16,2.9,r(.97,1.85),29,'reeds')
    for(const v of [-25.39,-13.676,-5.08,6.14]){
      const z=v===6.14&&side<0?3.543:v
      const X=side*(v===6.14?(side<0?17.847:11.96):3.91)
      trunk(X,z,2);trunk(X+.89*side,z-.624)
      sack(X-(side<0&&v===6.14?-.044:.716)*side,z+1.513,2,3)
      coils(k,X+side*.36,z+.544,.038)
    }
    for(let j=0;j<6;j++){
      const x=side*(12+r(-.9,.99)),z=r(-30,-11)
      grassPatch(x,z,2,3.55,.77,16,'green')
    }
    const x=18.01*side,z=8.31
    shaft(m.wood,x,0,z,x,8.91,z,.125,0x785335)
    k.cable(x,8.83,z,x-side*2.26,0,z-1.37,.26,.029,m.jute,0x967e55)
    k.cable(x,8.83,z,x+side*1.822,0,z-4.29,.225,.023,m.jute,0x9d8763)
    solid(x,z,.298,.27,8.97)
    for(let i=1;i<34;i++)box(m.bunting,x+side*.04,8-.31*i/34+.047*sin(i*.37),z-.036*i,.019,.039*i,.056,0,.19*sin(i*.38),0,0x772e18)
    for(const z of [25.8,29.1,32.4])for(let i=0;i<9;i++)tree(side*(1.67+i*3.42),z+r(-1,1),r(6,10),false,'willow')
  }
  dryingFrame(k,11.91,.14)
  barrow(k,-5.4,-2.78)
  shed(k,-13.11,6.53,.91,'民船登記')
  shed(k,12.53,-5.63,.912,'搬運站')
  sign('北岸渡口',-4.02,3.356,-6.13,2.724,.628,0,'#473723','#f4e5c0')
  for(const s of [-1,1]){
    const X=-4.02+s*1.05
    shaft(m.wood,X,0,-6.13,X,3.51,-6.13,.074,0x69452d)
    solid(X,-6.13,.187,.19,3.47,0,'timber')
  }
  for(const z of [-24,-16,-9,-3,6])for(let i=0;i<5;i++)grassPatch(-18.55,z+i*.51,2.635,1.972,1.252,18,'reeds')
  for(let i=0;i<20;i++)farm(k,-59+i*6.4,28.2+r(-1,1),6.19,6.5,1.16,i%7===0)
  berths30(k)
  fire(-31,1.26,-78,2.1);fire(22,1.19,-77,1.4)
}
function pillbox(k,x,z,dir){
  return footprint19(k.root,{x,z,w:4.18,d:3.49,h:2.34,style:'bunker',newRoof:true},()=>{
  const {m,box,tube,put,chip,solid,shadow,sack,shaft,r,pick}=k
  const tone=0x958575
  box(m.wall,x,.496,z,4.137,.992,3.334,0,0,0,0x847361)
  box(m.wall,x,2.068,z,4.32,.472,3.62,0,.016,0,tone)
  box(m.dark,x,1.423,z-.036,3.925,.953,2.984)
  for(const s of [-1,1]){
    box(m.plaster,x+1.882*s,1.32,z,.313,1.51,3.37,0,0,.01,0x726662)
    box(m.plaster,x+1.317*s,1.426,z+1.485,1.497,.949,.383,0,.03,0,0x948b76)
    box(m.iron,x+.156*s,1.435,z+1.75,.13,.041,.639)
    for(const j of [-1,1]){
      box(m.brick,x,1.4+.316*j,z+1.522,1.682,.258,.39,0,0,0,0x907967)
      tube(m.dark,x+.144*j,1.405,z+1.86,.039,.936,.051,H)
    }
  }
  solid(x,z,4.18,3.49,2.29)
  shadow(x,z,6.52,5.89)
  for(let i=0;i<102;i++){
    const X=x+r(-2.1,2.1),Z=z+r(-1.61,1.61),h=.18+r()*.284
    put(chip,m.rubble,X,2.286,Z,h,h*.714,h*.89,r(-.4,.4),r(-1,1),.31,pick([0x948067,0xc3a785,0x887047,0x806440]))
    if(i%4===0)shaft(m.wood,X,2.421,Z,X+r(-.72,.65),2.633,Z+.343,.023,0x745434)
  }
  sack(x,z+2.11,4,3)
  })
}
function tallGate(k){
  const {m,box,tube,sign,solid,shadow,shaft}=k
  for(const s of [-1,1]){
    const x=3.848*s,z=-7.52
    box(m.wall,x,.372,z,1.09,.744,1.02,0,0,0,0x837569)
    box(m.brick,x,2.293,z,.73,3.706,.79,0,0,0,0xa59080)
    for(const y of [1.12,3.125,3.6,3.86,4.063])box(m.wall,x,y,z,.922,.138,.963,0,0,0,0x97867a)
    solid(x,z,1.074,1.081,4.56)
    for(let j=0;j<4;j++){
      box(m.wood,x,3.947+.167*j,z,.574+j*.326,.138,1.18+.179*j,0,0,0,0x57301a)
      for(const a of [-1,1])box(m.wood,x+a*(.277+j*.147),4.147+.171*j,z,.135,.237,1.22+.231*j,0,0,0,0x58351e)
    }
    shaft(m.wood,x,2.838,z,x-1.283*s,3.578,z,.183,0x6e442d,true)
    sign('堤',x,2.31,z+.441,.39,.418)
    shadow(x,z,2.347,1.81)
  }
  box(m.wood,0,3.72,-7.52,8.652,.388,.572,0,0,0,0x69432c)
  box(m.wood,0,4.327,-7.52,9.15,.284,.633,0,0,0,0x543521)
  solid(0,-7.52,8.79,1.11,5.47,3.543)
  for(let j=-32;j<=32;j++){
    const x=j*.152,v=(j/32)**4,y=4.657+.259*v
    for(let s of [-1,1]){
      tube(m.dark,x,y+.344,-7.52+s*.557,.091,1.36,.089,H+.432*s,0)
      tube(m.wood,x,y+.137,-7.52+s*.557,.062,1.35,.057,H+.432*s,0,0,0x5a3422)
      tube(m.iron,x,y+.109,-7.52+s*1.147,.043,.079,.043,H,0,0,0x542b15)
    }
    box(m.dark,x,y+.707,-7.52,.159,.219,.259)
  }
  sign('圩堤',0,4.041,-7.122,1.69,.784,0,'#292b23','#d3ae72')
}

export function levee17(k){
  const {m,box,tube,fire,put,shaft,sack,sign,tree,solid,r,grassPatch,chip,pick,trunk,cable}=k
  for(const side of [-1,1]){
    const yard=x=>side*x
    for(let i=-4;i<2;i++){
      const x=yard(22.28+r(.18,1.79)),z=1.2+7.73*i
      farm(k,x,z,6.476,7.171,r(1.05,1.59),i===-2||i===0)
      const X=x-side*3.439
      if(i===-1||i===0)sign(i?'合興米棧':'楊記茶社',X,3.116,z,1.915,.513,-side*H,'#442d1d','#eddebd')
      for(let j=0;j<3;j++){
        const Y=2.195+.21*j
        box(m.wood,X,Y,z,.328,.189,2.151,0,0,0,0x624029)
      }
    }
    for(let i=0;i<5;i++){
      const z=-31.62+i*9.94,X=yard(18.754)
      tube(m.wood,X,3.204,z,.111,6.406,.144)
      box(m.wood,X,5.914,z,1.761,.162,.174)
      for(const a of [-1,1]){
        tube(m.wall,X+.718*a,6.073,z,.065,.242,.065)
        if(i)cable(X+.718*a,6.18,z,X+.718*a,6.18,z-9.94,.317)
      }
      solid(X,z,.212,.221,6.38)
    }
    for(const z of [-24.882,-10.72,-3.941,3.451]){
      const x=yard(z===-10.72?12:z===-24.882&&side>0?12.1:4.5)
      if(z===-24.882||z===-10.72)trunk(x,z,2)
      if(z===-3.941)trunk(x,z,1)
      if(z===3.451)trunk(yard(13.4),z,2)
      sack(x-.551*side,z+1.125,3,3)
      sack(x+.917*side,z+2.253,2,4,true)
    }
    for(let i=0;i<19;i++){
      const z=13.7-i*.174
      grassPatch(yard(11.4+sin(i*.52)),z,2.71,1.37,.918,29,'reeds')
      if(i%4===1)grassPatch(yard(4.421),-27+i,3.27,3.689,.947,33,'spring')
    }
    for(let j=-3;j<=1;j++){
      const X=side*13.894,z=j*7.843-.995
      tree(X,z,r(5.61,8.621),true,j%2?'willow':'poplar')
      solid(X,z,.48,.49,3.17,0,'timber')
      grassPatch(X,z,3.16,3.46,.477,18,'green')
    }
    for(let i=0;i<11;i++){
      const x=side*(3.7+(i%2)*8),z=-36-4.51*i
      tree(x,z,r(6.2,9.66),false,'willow',.62)
    }
    for(let z=-26;z<13;z+=1.69)grassPatch(side*17.81,z,1.967,2.2,.434,21,'green')
    for(let j=0;j<11;j++){
      const X=side*12.619+sin(j*2.08)*.36,Z=-2.810+j*.547
      box(m.wall,X,.749,Z,.496,1.36+.197*sin(j*2),.579,0,r(-.174,.174),0,0xa69275)
      if(j%2===0)for(let n=0;n<3;n++)box(m.brick,X,.911+n*.166,Z,.574,.166,.482)
    }
    solid(side*12.619,.02,1.17,5.983,1.5)
  }
  tallGate(k)
  pillbox(k,-12,-19.389,1)
  pillbox(k,4.019,-24.756,-1)
  barrow(k,-10.451,7)
  shed(k,12.699,-5.62,.931,'城南米號')
  for(let j=0;j<16;j++)farm(k,-54+j*7.287,-40.312+r(-1.3,1.16),7.189,6.574,r(.847,1.76),j%3===0)
  for(let j=0;j<5;j++)farm(k,-15+j*8,21.33,7.983,6.43,1.168,j===2)
  for(let i=0;i<5;i++){
    const x=-2.943+.51*i
    for(let j=0;j<53;j++){
      const X=x+r(-.23,.64),Z=-7.81+r(-1.98,.964)
      put(chip,m.rubble,X,.047,Z,.163,.117,.12,r(-.448,.881),r(-1.42,1.3),0,pick([0x998570,0xd2ab83,0x695749]))
    }
  }
  fire(-12,2.126,-19.54,1.271)
  fire(19.87,2.982,-15.11,1.434)
  fire(11.62,1.539,-4.72,.829)
  fire(-3.771,2.26,-39.91,1.81)
}
