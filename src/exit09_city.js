import * as T from '../vendor/three.module.js'
import {gradient,texture} from './materials.js'
import {scans} from './props.js'

const PI=Math.PI
export function city(a){
  const {m,b:{box,flat,put,tube},lantern,block,beam,cable,shadow,crate,sign,lamp,sandbags,stone,sphere,R,pick,rand}=a
  // The rubble strip is kept clear down the centre of each escorted lane.
  const road=new T.MeshStandardMaterial({map:scans.floor_Diffuse,normalMap:scans.floor_nor_gl,roughnessMap:scans.floor_Rough,roughness:.64,
    color:0x9b968a,normalScale:new T.Vector2(1.13,1.13)})
  road.customProgramCacheKey=()=> 'qufu-paving09'
  road.onBeforeCompile=shader=>{
    shader.uniforms.bed={value:scans.rubble_Diffuse}
    shader.vertexShader='varying vec3 xx;\n'+shader.vertexShader.replace('#include <uv_vertex>',`
      #include <uv_vertex>
      xx=(instanceMatrix*vec4(position,1.)).xyz;
      vMapUv=xx.xz*.217;
      vNormalMapUv=vMapUv;
      vRoughnessMapUv=vMapUv;
    `)
    shader.fragmentShader='varying vec3 xx;uniform sampler2D bed;\n'+shader.fragmentShader
      .replace('#include <map_fragment>',`#include <map_fragment>
        vec2 q=xx.xz;
        vec3 aggregate=texture2D(bed,q*.193).rgb;
        float puddle=smoothstep(.046,.168,texture2D(bed,q*.041).r+.54*aggregate.g);
        float lip=1.-smoothstep(.0,.028,abs(mod(q.x+1.74,3.5)-1.75));
        float rail=(1.-smoothstep(.013,.04,abs(abs(q.x-6.08)-.725)))*step(q.y,-6.);
        diffuseColor.rgb=mix(diffuseColor.rgb*1.61,aggregate*.78,.37)*(1.-.52*puddle)*(1.-.39*lip);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.15,.149,.134),rail);
      `)
      .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
        roughnessFactor=mix(.88,.146,puddle*.92+rail*.07);
      `)
      .replace('#include <opaque_fragment>',`
        vec3 v=normalize(xx-cameraPosition),N=inverseTransformDirection(normal,viewMatrix);
        vec3 ref=reflect(v,normalize(mix(vec3(0.,1.,0.),N,.41)));
        vec3 spec=vec3(0.);
        for(int i=0;i<5;i++){
          vec3 p=i==0?vec3(-10.,2.8,-9.3):i==1?vec3(-1.85,1.1,-9.28):i==2?vec3(14.,2.55,-15.02):i==3?vec3(18.88,2.98,2.56):vec3(23.,3.5,12.);
          vec3 dv=p-xx;float r=length(dv);
          float a=pow(max(0.,dot(ref,dv/r)),64.);
          spec+=vec3(1.,.46,.144)*a*1.85/(1.+r*.65);
        }
        float edge=1.-smoothstep(.1,1.4,abs(q.x-6.7));
        float gloss=pow(1.-clamp(-v.y,0.,1.),2.7);
        outgoingLight+=(vec3(.026,.046,.073)+spec+vec3(.089,.024,.006)*edge*.71)*(gloss*.76+.09)*puddle;
        #include <opaque_fragment>`)
  }
  box(road,9,-.162,-10,118,.32,114)
  block(9,-8,118,114,0,-.31)
  // Recessed tram rails, their chairs set into the road at an exposed junction.
  for(const x of [5.355,6.805]){
    box(m.steel,x,.0035,-24,.073,.014,43)
    for(let z=-32;z< -5;z+=1.03){
      box(m.dark,x+.049,.004,z,.026,.01,1.02)
      for(let s of [-1,1])box(m.steel,x+s*.075,.012,z,.054,.018,.146)
    }
  }
  // Rotated shop modules use local +Z as the street-facing normal.
  function facade(x,z,w,floors,angle,title,tint,shutter=true){
    const ca=Math.cos(angle),sa=Math.sin(angle),h=floors*3.2+.53
    const at=(u,y,d)=>[x+ca*u+sa*d,y,z-sa*u+ca*d]
    const B=(mat,c,u,y,d,sx,sy,sz,rz=0)=>box(mat,...at(u,y,d),sx,sy,sz,0,angle,rz,c)
    const front=pick([0xc2ae93,0xc8beb2,0xad9f91,0xbfae99])
    B(m.brick,tint,0,h/2,-2.81,w,h,5.62)
    B(m.wall,front,0,.245,.082,w,.49,.16)
    B(m.wall,front,0,h,.142,w+.05,.24,.51)
    B(m.plaster,front,0,h+.26,.049,w+.03,.331,.19)
    B(m.wall,0x77746c,0,h+.491,.086,w+.122,.111,.327)
    B(m.plaster,tint,-w*.5+1.6,h+.41,-1.28,1.79,.867,1.55)
    B(m.wall,front,-w*.5+1.6,h+.91,-1.28,1.97,.18,1.7)
    for(const side of [-1,1]){
      const u=side*(w*.5-.166)
      B(m.plaster,front,u,h*.5,.085,.312,h,.206)
      B(m.wall,front,u,h+.36,.105,.41,.913,.29)
      for(let j=1;j<=floors;j++){
        B(m.wall,front,u,3.2*j,.163,.465,.27,.32)
        B(m.wall,front,u,3.2*j+.12,.18,.476,.065,.374)
      }
    }
    const count=Math.max(2,Math.round((w-.59)/1.84)),span=(w-.7)/count
    for(let f=0;f<floors;f++){
      const y=3.2*f
      B(m.wall,front,0,y+3.11,.171,w,.16,.356)
      for(let j=0;j<count;j++){
        const u=(j+.5-count*.5)*span,wi=f?span*.61:span*.918
        const base=f?.725:.213,hh=f?1.91:1.974
        const lit=f>0&&rand()<.269
        B(m.dark,0x99897e,u,y+base+hh*.5,.038,wi+.101,hh+.088,.099)
        if(!f&&shutter){
          for(let sl=0;sl<9;sl++)B(m.wood,pick([0x6b6e54,0x82715c,0x806a52,0x585c55]),u+(sl-4)*wi/9,y+1.2,.113,wi/9-.009,1.96,.065)
          B(m.wood,0x665341,u,y+1.2,.164,wi-.04,.095,.069)
          B(m.steel,0xeee5d6,u+wi*.23,y+1.2,.212,.146,.047,.059)
          continue
        }
        B(lit?m.glow:m.glass,lit?pick([0x816145,0x5e4935,0x765444,0x513f2d]):0x898b85,u,y+base+hh*.5,.112,wi,hh,.032)
        if(lit)B(m.wood,0x473721,u+wi*R(-.34,.34),y+base+hh*.5,.137,wi*R(.13,.29),hh,.031)
        for(const side of [-1,1])B(m.wood,0x614c38,u+side*wi*.5,y+base+hh*.5,.146,.069,hh+.059,.082)
        B(m.wood,0x77604c,u,y+base+hh*.5,.146,.049,hh,.083)
        for(let r=0;r<=3;r++)B(m.wood,0x886856,u,y+base+r*hh/3,.15,wi,.035,.062)
        B(m.wall,front,u,y+base-.064,.164,wi+.163,.131,.271)
        B(m.wall,front,u,y+base+hh+.07,.154,wi+.177,.133,.223)
        if(f===1&&j%2===0){
          B(m.steel,0xe9cfaa,u,y+base-.04,.336,wi+.16,.05,.62)
          B(m.steel,0xe9cfaa,u,y+base+.74,.636,wi+.24,.041,.054)
          for(let k=0;k<8;k++)B(m.steel,0xd2beaf,u+(k-3.5)*(wi+.16)/7,y+base+.36,.61,.027,.73,.027)
        }
      }
    }
    if(title)sign(title,...at(0,2.615,.28),Math.min(w-.86,5.26),.771,angle,pick(['#4a2921','#173333','#453a21','#343532']),'#edc385')
    B(m.wood,0x686050,0,2.24,.476,w-.3,.079,.886)
    for(let j=0;j<7;j++)B(m.steel,0x9c8a72,(j-3)*(w-.68)/7,2.188,.81,.051,.129,.195)
    return h
  }
  const walls=[[0xcfbea8,0x8e8981],[0xb9a38b,0xbe9678],[0xbfb5ab,0xd4c7aa]]
  const shade=()=>pick(walls)[Math.floor(rand()*2)]
  const front=[
    [-6,-17.71,10,3,0,'恆豐棉紗行'],[-5.5,-6.66,10.3,4,PI,'吉昌布莊'],
    [3.9,-6.66,8.4,3,PI,'申江茶棧'],[10.75,-6.66,5.35,2,PI,'乾元號'],
    [17.26,-17.7,8.65,4,0,'德興五金行'],[21.38,-13.16,8.88,3,-PI/2,'永泰藥房'],
    [21.38,-5,7.42,4,-PI/2,'大東印務局'],[21.38,2.52,7.63,3,-PI/2,'復興棧房'],
    [12.66,-1.75,9.81,3,PI/2,'南華書局'],[12.66,7.5,8.7,4,PI/2,'華興號'],
    [12.66,15.42,7.05,3,PI/2,'申江商棧'],
    [17.45,19.08,9.57,4,PI,'祥順貨棧']
  ]
  for(const [x,z,w,n,a,title] of front)facade(x,z,w,n,a,title,shade())
  // The far mouth is deliberately staggered so the flash is framed by
  // dark party walls down the flash lane, not by a flat blocking plane.
  for(const s of [-1,1])for(let j=0;j<4;j++){
    const x=s<0?-1.04:12.97,z=-22-j*8
    facade(x,z,7.97,2+Math.floor(rand()*3),-s*PI/2,j>0?'':s<0?'天昌米行':'瑞昌車行',shade())
  }
  for(let i=0;i<30;i++){
    const x=R(-49,62),z=pick([-59,-67,45]),w=R(5,10),h=R(14,31)
    box(m.wall,x,h/2,z,w,h,w,0,0,0,0x7f837c)
    box(m.wall,x,h-.3,z,w+.23,.34,w+.23)
    box(m.wall,x,h+1,z,w*.71,2.6,w*.65)
    if(i%2)tube(m.steel,x,h+3,z,.91,3.5,1.1)
    for(let y=3;y<h-1;y+=3.2)for(let u=-2;u<=2;u++){
      box(rand()>.91?m.glow:m.glass,x+u*w*.163,y,z+(z<0?1:-1)*(w*.5+.01),.77,1.48,.06,0,0,0,0x544538)
    }
  }
  for(const x of [-38,51])for(let i=-24;i<17;i+=7){
    const h=R(9,19)
    box(m.brick,x,h/2,i,8,h,8)
    tube(m.wall,x,h,i,.61,6,.61)
  }
  // Work lights and cabling.
  for(const [x,z] of [[-8.3,-16.39],[-1.37,-16.6],[13.15,-16.43],[20.44,-9.03],[13.84,2.2],[20.31,6.47],[13.78,16.26]]){
    tube(m.wood,x,3.94,z,.112,7.88,.112)
    tube(m.steel,x,.61,z,.139,1.22,.139)
    for(const y of [6.82,7.39]){
      box(m.wood,x,y,z,1.91,.097,.106)
      for(let j=-2;j<=2;j++)tube(m.wall,x+j*.41,y+.114,z,.043,.178,.043)
    }
    block(x,z,.248,.248,7.88)
  }
  for(let k=-2;k<=2;k++){
    cable([-8.3+k*.41,7.5,-16.39],[-1.37+k*.41,7.5,-16.6],.44)
    cable([-1.37+k*.41,7.5,-16.6],[13.15+k*.41,7.5,-16.43],.76+.082*k)
    cable([13.15+k*.41,7.5,-16.43],[13.84+k*.41,7.5,2.2],.85+.113*k)
    cable([13.84+k*.41,7.5,2.2],[13.78+k*.41,7.5,16.26],.61+.11*k)
  }
  for(const z of [-24.4,-12.45,-6.5])cable([-2.1,7.3,z],[15,7.2,z],.8,.014)
  const curbs=[
    [-11,-16,25,-16],[-11,-8,14,-8],[14,-7,14,20],[20,-17,20,20]
  ]
  for(const [x,z,X,Z] of curbs){
    const d=Math.hypot(X-x,Z-z),n=Math.ceil(d/.89)
    for(let j=0;j<n;j++){
      const k=(j+.5)/n,xx=x+(X-x)*k,zz=z+(Z-z)*k
      if(z===-16&&xx>=-.85&&xx<12.9||x===20&&zz>9&&zz<15)continue
      box(m.wall,xx,.04,zz,x===X?.213:d/n-.008,.102,z===Z?.21:d/n-.007,0,0,0,0x97917d)
    }
  }
  // Static structural collision envelopes, open through the checkpoints.
  block(-5.78,-18.48,10.68,2.23,10)
  block(1.13,-5.67,24.94,2.88,13)
  block(17.24,-18.56,8.85,2.4,13)
  block(21.77,-5.57,1.73,24.11,12)
  block(11.45,5.95,3.25,26.2,12)
  block(17.12,19.42,10.52,1.62,12)
  for(let i=0;i<650;i++){
    const x=R(-10.8,20.44),z=R(-16.2,-7.7)
    const edge=z< -14.01||z> -10.07
    const size=.018+rand()**3*(edge?.225:.066)
    if(i%5===0)box(m.brick,x,size*.28,z,size*1.7,size*.58,size*.76,.08,R(-3,3),.05,0x9c785e)
    else put(stone,m.ash,x,size*.172,z,size,.54*size,.82*size,.21,R(0,PI),.36)
    if(size>.067)shadow(x,z,size*2.84,size*2.11,.019)
  }
  for(let i=0;i<31;i++){
    const x=R(-8,19.6),z=R(-15.75,-8.22)
    flat(m.ledgers,x,.023,z,R(.21,.39),R(.18,.32),-PI*.5,0,rand()*PI,0xc4af97)
  }
  // A pillbox well across the junction. The closed side facing the player
  // is split by its firing port, so the muzzle is recessed in shadow.
  box(m.wall,5.8,.476,-32.79,4.9,.956,3.1,0,0,0,0x988875)
  for(let s of [-1,1])box(m.wall,5.8+1.967*s,1.285,-32.79,.94,.72,3.13)
  box(m.wall,5.8,1.948,-32.79,5.37,.63,3.42)
  box(m.dark,5.8,1.27,-32.54,4.6,.64,.16)
  beam(m.steel,[5.8,1.315,-32.42],[5.8,1.315,-30.65],.046)
  sandbags(5.8,-32.69,5,2,0,false)
  sandbags(1,-27.61,4,4,0,false);sandbags(10.81,-27.61,3,4,0,false)
  for(let j=0;j<14;j++)crate(R(-.86,3.06),R(-38,-33),.8,R(.5,2.1),.93,0,false)
  for(let i=0;i<23;i++){
    const x=R(1,11),z=R(-24,-18.21),size=R(.18,.78)
    put(stone,m.ash,x,size*.225,z,size,.54*size,.82*size,.21,R(0,PI),.36)
  }
  // Cover on the two sides of the exposed crossing.
  sandbags(-5.27,-14.52,6,6);sandbags(-1.81,-14.67,2,5)
  sandbags(15.26,-14.57,5,6);sandbags(19.03,-14.54,3,4)
  crate(-7.97,-9.05,.97,.83,.96);crate(-9.08,-8.96,1.04,.81,.9)
  crate(14.26,-8.79,1.11,.88,.911)
  sign('曲阜路',13.031,3.02,-16.43,1.46,.421,-PI*.5,'#173236','#f3ede3')
  sign('西藏北路',13.153,2.52,-16.208,1.76,.431,0,'#183635','#fff1cf')
  // Hoods direct light onto the sheltered sides of the road.
  for(const [x,z] of [[-9.93,-8.16],[14.27,-15.48],[13.87,-1.25],[20.1,10.13],[15.21,17.3],[13.81,8.49]]){
    tube(m.steel,x,1.55,z,.068,3.1,.068);tube(m.steel,x,.43,z,.11,.86,.11)
    tube(m.steel,x,.17,z,.189,.34,.189);tube(m.steel,x,3.09,z,.20,.13,.20)
    tube(m.steel,x,3.616,z,.219,.118,.219);tube(m.steel,x,3.78,z,.044,.234,.044)
    for(let j=0;j<4;j++)tube(m.steel,x+(j%2?.141:-.141),3.332,z+(j<2?.141:-.141),.016,.512,.016)
    lamp(x,3.335,z,0,0xffc383,10,1.15)
    block(x,z,.28,.28,3.88)
  }
}
