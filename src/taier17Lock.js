import * as T from '../vendor/three.module.js'
import {scans} from './props.js'
import {prop19} from './set19.js'
import {shop,eaves,cart} from './northGate16.js'
const P=Math.PI,H=P/2,{abs,min,max,cos,sin,hypot}=Math
const stone=[0x886f54,0x958672,0x756955,0x9d9485,0xa99375,0xa4997c]
function canal(k){
  const {root,m,clock,night,solid}=k
  const surface=new T.ShaderMaterial({
    uniforms:{water17:{value:scans.floor_nor_gl},sky17:{value:scans.sky},tide17:clock,night17:night},
    vertexShader:`
      varying vec3 local17;uniform float tide17;
      void main(){
        vec3 p=position;
        p.y+=.019*sin(3.7*p.x+tide17*3.12+.61*p.z)+.012*sin(p.z*9.51-tide17*2.);
        local17=p;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      varying vec3 local17;uniform float tide17,night17;
      uniform sampler2D sky17,water17;
      void main(){
        vec2 p=local17.xz;
        vec2 a=texture2D(water17,p*vec2(.076,.19)+vec2(.0134,.0058)*tide17).xy;
        vec2 b=texture2D(water17,p.yx*vec2(.071,.21)+vec2(-.021,.005)*tide17).xy;
        vec3 N=normalize(vec3(.32*(a.x+b.y-1.),1.,.61*(a.y+b.x-1.)));
        vec3 dir=normalize(cameraPosition-local17);
        float edge=3.1-abs(p.y);
        float fres=.082+.77*pow(1.-abs(dot(N,dir)),3.5);
        vec3 refl=reflect(-dir,N);
        vec3 sky=texture2D(sky17,vec2(refl.x*.46+.47,clamp(refl.y*.57,.02,.97))).rgb;
        float room=1.-smoothstep(0.,1.7,min(abs(p.x-12.5),abs(p.x+12.5)));
        float band=1.-smoothstep(0.,.117,abs(sin(p.y*12.+3.*a.x+tide17*.98+p.x*.52)));
        float glint=pow(max(0.,dot(refl,normalize(vec3(.575,.524,-.64)))),154.);
        float froth=(1.-smoothstep(.015,.34,edge))*(.26+.85*band)*smoothstep(.28,.8,a.y);
        float bridge=smoothstep(.4,2.16,abs(mod(p.x+4.,8.)-4.)+.21*abs(p.y));
        vec3 water=mix(vec3(.038,.068,.043),sky,fres*(.6+.39*bridge));
        water+=vec3(1.52,1.19,.47)*glint;
        water*=.35+.65*smoothstep(.11,2.23,edge);
        water+=vec3(.12,.123,.097)*froth;
        water=mix(water,water*vec3(.172,.231,.33),night17);
        water+=vec3(.35,.11,.038)*room*band*(.21+.61*night17);
        vec3 fog=mix(vec3(.36,.294,.24),vec3(.03,.046,.08),night17);
        gl_FragColor=vec4(mix(water,fog,smoothstep(23.,69.,distance(cameraPosition,local17))),1.);
      }`
  })
  const geo=new T.PlaneGeometry(146,6.372,411,19).rotateX(-H).translate(0,-1.092,0)
  const river=new T.Mesh(geo,surface)
  river.name='運河 · 水紋與駁岸';root.add(river)
  solid(0,0,123,6.423,-1.12,-2.366,'water')
}
function sluice(k,x,big=false){
  const {m,box,put,shaft,solid,shadow,ball,cable,wood,sign,wheel,brick,lamp}=k
  // Left and right timber stanchions are rooted in stepped masonry.
  // The grating and screw meet the gate leaf below the pedestrian deck.
  const d=2.922,w=big?.437:.294,h=big?6.11:4.151
  for(const sign of [-1,1]){
    const z=d*sign
    for(let j=0;j<9;j++)box(m.wall,x,-1.742+j*.291,z,1.413-j*.056,.284,1.284-j*.06,0,0,0,brick())
    for(const side of [-1,1]){
      const X=x+side*.233
      box(m.wood,X,h*.411,z,w,h*1.24,w,0,0,0,0x58412c)
      for(let j=0;j<4;j++)box(m.iron,X,h*(.416+j*.134),z,w+.04,.084,w+.04,0,0,0,0x353027)
      shaft(m.wood,X,h*.774,z,X+side*1.248,.168,z+sign*.392,.212,0x69472b,true)
      for(let j=-1;j<=1;j++)put(ball,m.iron,X+side*w*.5,h*.84+j*.161,z,.041,.044,.043)
    }
    solid(x,z,1.33,1.034,h)
    shadow(x,z+sign*.85,3.419,3.09)
    box(m.wood,x,h+.204,z,.879,.262,.982)
    box(m.dark,x,h+.39,z,.943,.111,1.168,0,0,0,0x443927)
    lamp(x+.524,h-.921,z,.612)
  }
  box(m.wood,x,h,0,.916,.476,d*2.5,0,0,0,0x593f2b)
  box(m.iron,x,h-.406,0,.789,.174,d*2.44,0,0,0,0x463629)
  box(m.grey,x,-.71,0,.62,2.42,5.77,0,0,0,0x423524)
  for(let i=-8;i<=8;i++)box(m.wood,x,-.881,i*.321,.701,2.081,.31,0,0,0,wood())
  solid(x,0,1.277,6.08,1.03,-2.086)
  for(let j=-1;j<=1;j++){
    const z=j*1.81
    shaft(m.iron,x,.082,z,x,h-.297,z,.036,0x302f22)
    put(wheel,m.iron,x,h-.67,z,.345,.345,.345,0,H,0,0x28281f)
    for(let n=0;n<8;n++)shaft(m.iron,x,h-.67,z,x,h-.67+.342*sin(n*P/4),z+.342*cos(n*P/4),.019,0x403827)
    for(let n=0;n<16;n++)put(wheel,m.iron,x,h-.934-n*.112,z,.061,.061,.061,H+.247,0,0,0x49301f)
    shaft(m.wood,x-.464,h-.66,z,x+.466,h-.66,z,.087,0x8b6e48)
  }
  for(const side of [-1,1]){
    box(m.wood,x+side*.413,.261,0,.107,.124,d*1.91)
    box(m.wood,x+side*.413,-.436,0,.107,.124,d*1.91)
    sign('運河閘',x+side*.553,h,0,1.583,.441,side*H,'#312617','#e6bc7a')
  }
  cable(x,h+.144,-3.08,x,h+.144,3.08,.779,.025,m.jute,0xb4885c)
}
function bridge(k,x,w,main=false){
  const {m,box,tube,put,solid,cable,shaft,r,pick,wood,shadow,sign,wheel,brick}=k
  const radius=w*.5-.132
  // Anti-slip battens, plank end grain and inset iron fixing pins.
  for(let j=-14;j<=14;j++){
    const z=j*.224
    box(m.wood,x,-.063,z,w,.141,.215,0,0,r(-.002,.002),wood())
    for(let side of [-1,1]){
      tube(m.iron,x+side*(radius-.147),.005,z,.021,.028,.021)
      box(m.iron,x+side*(radius-.327),.013,z,.051,.015,.212,0,0,0,0x41342d)
    }
    if(j%4===0)box(m.wood,x,.022,z,w-.26,.048,.053,0,0,.001,0x4e3929)
  }
  solid(x,0,w,6.406,0,-.393,'timber')
  for(let side of [-1,1]){
    const X=x+side*radius
    box(m.wood,X,-.246,0,.232,.297,6.6,0,0,0,0x553618)
    box(m.wood,X,.093,0,.176,.216,6.4,0,0,0,0x513a28)
    solid(X,0,.234,6.38,main?.995:.736,0,'timber')
    for(let i=-2;i<=2;i++){
      const Z=i*1.601
      tube(m.wood,X,-.331,Z,.147,2.575,.147,0,0,0,0x53412d)
      for(let l=0;l<6;l++)tube(m.jute,X,.523+l*.033,Z,.154,.031,.154,0,0,0,l%2===0?0x8f704a:0xcaa362)
      if(i===2&&main)sign('木橋',X,.503,Z+.183,.233,.633,0,'#4f4834','#dbcca8',true)
      if(i>=2)continue
      if(main){
        for(const y of [.339,.829])box(m.wood,X,y,Z+.8,.112,.118,1.591,0,0,0,0x5d3d28)
        for(let j=0;j<2;j++)shaft(m.wood,X,.338+.494*j,Z,X,.832-.494*j,Z+1.621,.067,0x59482e,true)
      }else cable(X,.74,Z,X,.74,Z+1.6,.152,.031,m.jute,0xb6995e)
    }
  }
}
function skiff(k,x){
  const {m,box,put,solid,shaft,r,wood,ball,wheel,cable}=k
  if(abs(x)<20&&k.root.userData.site19){
    moored30(k,x)
    return
  }
  for(const s of [-1,1]){
    for(let j=-16;j<=16;j++){
      const u=j/16,w=1-.41*u*u,h=.51+.371*u**4
      box(m.wood,x+u*4.061,-1.009+h*.13,1.749+s*w,.293,h,.127,0,.217*u*s,.11*u**3,wood())
      box(m.wood,x+u*4.061,-1.009+h*.62,1.749+s*w,.288,.075,.172,0,.222*u*s,.113*u**3,0x412818)
      if(s===1)box(m.wood,x+u*4.061,-.978,1.749,.252,.097,1.954*w)
    }
    box(m.wood,x+s*4.1,-.803,1.749,.121,.727,1.151,0,0,s*.26)
    shaft(m.wood,x+s*3.7,-.816,1.759,x+s*5.981,-.546,1.817,.066,0x654929)
  }
  for(let i=-3;i<=3;i++){
    const X=x+i*.713
    box(m.wood,X,-.781,1.732,.216,.163,1.777,0,0,0,0x534630)
    for(let s of [-1,1])shaft(m.wood,X,-.832,1.735+s*.907,X,-.208,1.735+s*.747,.053,0x704d36)
    if(abs(i)<3)for(let j=0;j<9;j++){
      const a=(j+.5)*P/9
      box(m.jute,X,-.348+.84*sin(a),1.735+.846*cos(a),.731,.08,.331,a-H,0,0,0x93734d)
    }
  }
  for(let i=0;i<8;i++)put(wheel,m.jute,x-2.95,-.621+i*.022,1.736,.336,.337,.336,H,.02,.017,0xa68c5f)
  cable(x-3.861,-.552,2.021,x-2.06,.56,3.17,.289,.029,m.jute,0x95815b)
}
// The small boats and livewells are tied along the south quay. One
// instance batch per hull type, with no new collider across the canal.
function moored30(k,x){
  const s=Math.sign(x)
  if(!k.mooring30){
    const make=(key,name)=>{
      const m=prop19(key),mesh=new T.InstancedMesh(m.g,m.mat,2)
      mesh.name=name;mesh.castShadow=mesh.receiveShadow=true
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);k.root.add(mesh)
      mesh.boundingSphere=new T.Sphere(new T.Vector3(0,-1,1.61),28)
      return mesh
    }
    const boats=make('sampan27','閘口 · 繫泊的篷船'),pens=make('livewell30','閘口 · 活魚箱')
    const rows=k.mooring30=[],pose=new T.Object3D()
    k.updates.push(t=>{
      for(const {x,s}of rows){
        const j=s>0?1:0,tide=.036*sin(.94*t+x)+.012*cos(2.189*t-x)
        pose.position.set(x,-1.292+tide,1.735)
        pose.rotation.set(.013*sin(.913*t-x),H*s+.008*sin(.681*t),.014*cos(t+x),'YXZ')
        pose.scale.setScalar(.824);pose.updateMatrix()
        boats.setMatrixAt(j,pose.matrix)
        pose.position.set(23.771*s,-1.162+tide*.819,1.917)
        pose.rotation.set(.021*sin(t+s),.046*s,.026*cos(1.132*t-x),'YXZ')
        pose.scale.setScalar(.957);pose.updateMatrix()
        pens.setMatrixAt(j,pose.matrix)
      }
      boats.instanceMatrix.needsUpdate=pens.instanceMatrix.needsUpdate=true
    })
  }
  k.mooring30.push({x,s})
  for(const [X,Y,Z,U,V]of [[x-3.289*s,-.657,2.105,13.94*s,.688],[x+2.883*s,-.657,2.33,21.65*s,.426],[22.973*s,-.619,2.449,22.702*s,.647]]){
    k.cable(X,Y,Z,U,V,3.315,.177,.021,k.m.jute,0xac8757)
  }
}
export function lock17(k){
  const {m,box,r,put,trunk,shaft,night,tube,grassPatch,tree,cable,shadow,solid,sack,pick,sign,blastWall,scatter,marks,drape,wood,brick,chip,fire,pot}=k
  canal(k)
  bridge(k,0,4.28,true)
  for(const s of [-1,1]){
    bridge(k,8*s,3.48)
    sluice(k,s*4.271,s===1)
    skiff(k,s*17.03)
    for(let i=0;i<5;i++){
      const X=s*(3.971+i*7.934)
      shop(k,X,-37.817,7.76,6.46,i%2?1:2,0,i===1?'水陸貨棧':'',i===3)
      shop(k,X,18.731,7.736,7.186,1,P,i===0?'恆茂糧行':'',false)
    }
    for(let j=0;j<4;j++)shop(k,s*23.54,-30.681+j*7.321,7.227,6.93,j%2?2:1,-s*H,j===3?'永和客棧':'',j===1)
    shop(k,s*12.052,-19.72,4.197,5.86,2,0,s<0?'廣興米號':'順記油行',s>0)
    shop(k,s*3.963,-27.181,3.533,6.822,1,0,'',false)
    sack(s*4.022,-8.394,4,4)
    sack(s*4.076,-15.464,3,4,true)
    sack(s*11.969,-4.173,3,3,true)
    trunk(s*12.017,-12.122,2)
    trunk(s*4.179,-20.77,2)
    for(const z of [-12.354,-5.918,5.932,9.479]){
      const x=s*18.41
      tree(x,z,r(6.441,9.24),true,'willow')
      solid(x,z,.31,.33,4.114)
    }
    for(let j=0;j<14;j++){
      const X=s*r(20.37,48.81),Z=j%2?-r(5,17):r(6,19)
      // The near bank now has a pair of walk-through boathouses.
      tree(abs(X)<31.7?X+s*13:X,Z,r(5,9),false,'willow')
    }
    for(let i=0;i<7;i++)tree(s*r(3,17),-r(43,56),r(6.13,11.472),false,'poplar')
    blastWall(s*4.002,-12.423,3.423,1.857)
    blastWall(s*11.821,6.412,3.48,1.42)
    for(const z of [-12.44,-7.87,7.044])scatter(s*4.19,z,4.78,2.357,46)
    cart(k,s*11.837,10.327)
    for(let i=0;i<6;i++)pot(s*(10.688+i*.448),9.54,r(.82,1.114))
  }
  for(let side of [-1,1]){
    // Stone water gates step down to either side of the working lock.
    for(let j=-46;j<=46;j++){
      const x=j*1.353,z=side*3.216
      for(let l=0;l<5;l++)box(m.wall,x+(l%2?.273:0),-.163-.324*l,z,1.336,.318,.397,0,0,0,pick(stone))
      box(m.wall,x,-.042,z,1.348,.091,.611,0,0,0,0xa79a81)
      if(abs(j)>9&&abs(j)%5===1){
        tube(m.iron,x,.241,z,.081,.531,.081,0,0,0,0x292821)
        tube(m.iron,x,.513,z,.107,.056,.107,0,0,0,0x845635)
      }
    }
    // Cavities are passable to bullets, but each bank has real bollards
    // and a rope guard matching each blocked walking edge.
    for(const s of [-1,1])for(const [u,w] of [[4.17,4.16],[16.22,12.96]]){
      const x=u*s,z=side*3.349
      const n=Math.max(2,Math.round(w/2.336))
      box(m.wall,x,.153,z,w,.346,.284,0,0,0,brick())
      for(let j=0;j<=n;j++){
        const X=x-w*.5+j*w/n
        tube(m.iron,X,.371,z,.089,.781,.089,0,0,0,0x584333)
        tube(m.iron,X,.767,z,.134,.057,.134)
        if(j<n)cable(X,.693,z,X+w/n,.693,z,.212,.021,m.jute,0xb9906c)
      }
      solid(x,z,w,.286,.817)
      if(side===1)solid(x,0,w,6.476,.071,-2.48)
    }
  }
  for(const X of [14.318,-15.414]){
    const z=-3.13
    for(let j=0;j<7;j++)box(m.wall,X,-.128-j*.166,z+.294*j,2.847,.191,2.453-.256*j,0,0,0,pick(stone))
    for(let j=0;j<11;j++){
      const x=X-1.181+j*.245
      box(m.wood,x,.176,z-2,.207,.344,2.619,0,0,0,wood())
    }
    solid(X,-5.13,2.673,2.72,.327)
  }
  // Gantry cranes and beam-end pulleys above the moored scows.
  for(const s of [-1,1]){
    const X=s*15.602,Z=4.821
    for(const i of [-1,1]){
      shaft(m.wood,X-.229*i,5.31,Z,X+i*1.33,0,Z+.48,.22,wood(),true)
      solid(X+i*1.33,Z+.48,.41,.47,2.33)
    }
    shaft(m.wood,X,4.979,Z+1.827,X,4.364,Z-3.823,.224,0x63452b,true)
    shaft(m.jute,X,4.379,Z-3.89,X,1.145,Z-3.89,.044,0x937342)
    for(let j=0;j<5;j++)put(k.wheel,m.jute,X,4.432,Z-3.61+.057*j,.184,.184,.184,0,0,0,0x816742)
    put(k.wheel,m.iron,X,1.017,Z-3.89,.132,.132,.132)
    cable(X,5.26,Z,X,4.45,Z-3.738,.083,.039,m.jute,0xc49151)
    cable(X,5.256,Z,X+1.344*s,.214,Z+2.07,.227,.035,m.jute,0x8f6b40)
    cable(X,4.968,Z+1.816,X,.598,Z+2.32,.172,.046)
    shadow(X,Z+.632,3.881,3.033)
    for(let i=0;i<11;i++)grassPatch(s*r(6,18),r(-21,-6),r(.933,2.33),.753,.414,15)
    fire(s*12.394,.32,-16.481,.741)
    fire(s*22,3.624,-20,1.96)
  }
  for(const s of [-1,1])for(let j=0;j<9;j++)shop(k,s*(30.42+4.421*j),-10.74,4.36,6.22,j%4===3?2:1,0,'',false,false)
  for(let i=0;i<4;i++)skiff(k,(i%2?1:-1)*(31+17*Math.floor(i/2)))
  cable(-15.602,5.16,4.821,-4.271,4.175,-2.922,1.35)
  cable(15.602,5.16,4.821,4.271,6.14,-2.922,.824)
  cable(-4.271,4.22,-2.922,4.271,6.14,-2.922,.698)

}
