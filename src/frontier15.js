import * as T from '../vendor/three.module.js'
import {palette,batches,texture,rng,gradient} from './materials.js'
import {details,scans} from './props.js'
import {fringe16,gutted16} from './luo16.js'
import {shield23} from './shelter23.js'
import {town15} from './town15.js'

const P=Math.PI,H=P/2,V=T.Vector3
const {abs,sin,cos,max,min}=Math
const TIMBER=[0x966849,0x6f5039,0x916546,0x79523b,0x574d44]
const IRON=0x5a5850
const chalk=[0xd4c5a8,0xf3dfbc,0xb69a77,0xa39983,0xc9bfa7]
const soil=[0x76442b,0xa16445,0x4e413b,0x564337,0x785d47,0xa8997c]

// Original encounters. The short concrete span is flanked by temporary
// timber crossings for the two squad lanes. Each approach remains open.
export function buildFrontier15(root,id,block){
  const bridge=id==='bridge'
  root.name=bridge?'八字橋 · 北岸':'羅店 · 古鎮巷戰'
  const random=rng(bridge?19370813:19370823)
  const r=(lo=0,hi=1)=>lo+(hi-lo)*random()
  const pick=a=>a[Math.floor(random()*a.length)]
  const m=palette(),{box,put,tube,flat,finish}=batches(root)
  const props=details(root,m,put)
  const sphere=new T.SphereGeometry(1,12,8),chip=new T.DodecahedronGeometry(1),ring=new T.TorusGeometry(1,.064,7,32)
  const rough=new T.MeshStandardMaterial({map:scans.rubble_Diffuse,normalMap:scans.rubble_nor_gl,roughness:.94})
  const black=new T.MeshStandardMaterial({color:0x242221,roughness:.87})
  const iron=new T.MeshStandardMaterial({color:0x998f7d,roughness:.72,metalness:.54,normalMap:scans.patina_nor_gl,roughnessMap:scans.patina_Rough})
  const glow=new T.MeshBasicMaterial({color:new T.Color(3.62,1.041,.184)})
  const axis=new V(),up=new V(0,1,0),euler=new T.Euler(),quat=new T.Quaternion()
  function bar(mat,x,y,z,X,Y,Z,w,col=0xffffff,square=false){
    axis.set(X-x,Y-y,Z-z);const length=axis.length()
    if(length<.003)return
    euler.setFromQuaternion(quat.setFromUnitVectors(up,axis.normalize()))
    const {x:a,y:b,z:c}=euler
    if(square)box(mat,(x+X)/2,(y+Y)/2,(z+Z)/2,w,length,w,a,b,c,col)
    else tube(mat,(x+X)/2,(y+Y)/2,(z+Z)/2,w,length,w,a,b,c,col)
  }
  function cable(x,y,z,X,Y,Z,sag=.39,radius=.014){
    let a=x,b=y,c=z
    for(let i=1;i<=12;i++){
      const t=i/12,A=x+(X-x)*t,B=y+(Y-y)*t-4*t*(1-t)*sag,C=z+(Z-z)*t
      bar(iron,a,b,c,A,B,C,radius,0x282527)
      a=A;b=B;c=C
    }
  }
  function shadow(x,z,w,d,y=.012){
    flat(m.ao,x,y,z,w,d,-H)
  }
  function solid(x,z,w,d,h,low=0,kind='masonry'){
    const b=block(x,z,w,d,h,low)
    if(b)b.strike=kind
    return b
  }
  const labels=new Map()
  function text(word,x,y,z,w,h,yaw=0,bg='#1c312d',fg='#e3c17c',vertical=false,roll=0){
    const key=[word,bg,fg].join(':')
    let mat=labels.get(key)
    if(!mat){
      const map=texture(vertical?144:640,vertical?576:160,(g,W,L)=>{
        g.fillStyle=bg;g.fillRect(0,0,W,L)
        g.strokeStyle=fg
        for(const [i,d] of [[6,3],[13,1]]){g.lineWidth=d;g.strokeRect(i,i,W-i*2,L-i*2)}
        const chars=[...word],unit=(vertical?L-68:W-72)/chars.length
        if(!vertical)chars.reverse()
        const size=Math.round(Math.min(unit*1.13,vertical?98:112))
        g.textAlign='center';g.textBaseline='middle'
        g.font='900 '+size+'px KaiTi,SimSun,serif'
        for(let i=0;i<chars.length;i++){
          const X=vertical?W/2:36+(i+.5)*unit,Y=vertical?34+(i+.5)*unit:L*.506
          g.fillStyle='#180f07';g.fillText(chars[i],X+2,Y+3)
          g.fillStyle=fg;g.fillText(chars[i],X,Y)
        }
        const q=rng(word.charCodeAt(0))
        for(let j=0;j<2321;j++){
          g.fillStyle=j%2?'#f3ebc02e':'#1f201e48';g.fillRect(q()*W,q()*L,1+q()*q()*13,.74+q()*2)
        }
      },false)
      mat=new T.MeshLambertMaterial({map})
      labels.set(key,mat)
    }
    flat(mat,x,y,z,w,h,0,yaw,roll)
  }
  function sack(x,z,n,rows,side=false,base=0){
    for(let j=0;j<rows;j++)for(let i=0;i<n;i++){
      const d=(i-.5*n+.5)*.894+(j%2?.058:-.052)
      props.sack(x+(side?r(-.04,.04):d),base+.12+j*.219,z+(side?d:r(-.04,.04)),1,.249,
        r(-.041,.041),(side?H:0)+r(-.056,.056),r(-.039,.039),pick(chalk))
    }
    solid(x,z,side?.555:n*.9,side?n*.9:.555,base+.219*rows+.023,base,'sandbag')
    shadow(x,z,side?1.59:n*1.45,side?n*1.45:1.59,base+.014)
  }
  function chest(x,z,n=1,supply=false){
    const tone=supply?0x849168:pick(TIMBER),mat=supply?m.green:m.wood
    for(let k=0;k<n;k++){
      const y=.245+k*.489
      box(mat,x,y,z,1.12,.464,.649,0,0,0,tone)
      for(const s of [-1,1]){
        box(mat,x,y+s*.222,z,1.168,.071,.695,0,0,0,tone)
        box(iron,x+s*.392,y,z,.057,.529,.71,0,0,0,IRON)
        box(iron,x,y+.147,z+s*.355,.066,.141,.034)
        for(const p of [-1,1])box(iron,x+s*.384,y,z+p*.359,.031,.077,.019)
        box(m.wood,x+s*.588,y,z,.039,.128,.276,0,0,0,0x5d4e36)
        if(supply)text('步槍子彈',x,y-.019,z+.329,.648,.153,0,'#343c2c','#ddd4a0')
      }
    }
    shadow(x,z,2.29,1.47);solid(x,z,1.2,.725,n*.489+.015,0,'timber')
  }
  function supply(){
    chest(4,9,2,true)
    props.place('case',4.14,1.012,8.951,.79)
    props.place('lantern',3.59,1.011,8.9,.81)
    for(let i=0;i<6;i++){
      tube(m.gold,3.71+i*.019,1.009,9.21,.008,.071,.008,H)
      tube(iron,3.71+i*.019,1.009,9.165,.007,.02,.007,H)
    }
    chest(5.16,8.72,1)
    for(const s of [-1,1])box(m.wood,4.44+s*.62,.591,8.523,.059,1.182,.053)
    box(m.wood,4.44,1.38,8.523,1.47,.429,.05)
    text('彈藥補給',4.44,1.38,8.552,1.4,.371)
  }
  m.floor.userData.street27=true
  const prev=m.floor.onBeforeCompile
  m.floor.customProgramCacheKey=()=>bridge?'bridge15-concrete':'luodian15-lanes'
  m.floor.onBeforeCompile=shader=>{
    prev(shader)
    shader.uniforms.st13={value:scans.rubble_Diffuse}
    shader.vertexShader='varying vec3 laneP;\n'+shader.vertexShader.replace('vec3 axis=abs(wn);','laneP=wp.xyz;vec3 axis=abs(wn);')
    shader.fragmentShader='varying vec3 laneP;uniform sampler2D st13;\n'+shader.fragmentShader
      .replace('#include <map_fragment>',`#include <map_fragment>
        vec2 cell=laneP.xz*vec2(${bridge?'0.468,0.433':'1.147,2.455'});
        cell.x+=.5*mod(floor(cell.y),2.);
        vec2 local=fract(cell);
        vec2 edge=min(local,1.-local);
        vec3 rock=texture2D(st13,laneP.xz*.337).rgb;
        float dirt=texture2D(st13,laneP.xz*.065).r;
        float mortar=smoothstep(.0011,.013,min(edge.x,edge.y*.81));
        float stain=smoothstep(.094,.23,dirt+.46*rock.r);
        float seed=fract(sin(dot(floor(cell),vec2(12.581,72.83)))*3748.);
        diffuseColor.rgb=mix(diffuseColor.rgb*(.76+seed*.453),rock*vec3(.75,.72,.62),stain*.35)*mix(.28,1.0,mortar);
        float track=abs(abs(laneP.x+.00193*laneP.z*laneP.z)-.82);
        diffuseColor.rgb*=.85+.34*stain-.236*exp(-track*10.);
      `)
      .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
        roughnessFactor=clamp(roughnessFactor*(.356+.726*stain),.19,.94);`)
  }
  const point=(x,y,z)=>[x,y,z]
  const fires=[]
  function flame(x,y,z,w){fires.push({x,y,z,w})}
  const context={location27:id,clock:{value:0},root,bridge,random,r,pick,m,rough,black,iron,glow,box,put,tube,flat,sphere,chip,ring,bar,cable,
    text,shadow,solid,sack,chest,flame,props}
  const canal=id==='canal',pasture=id==='fields'
  const tide=bridge||canal?river({...context,canal}):()=>{}
  if(!bridge&&!canal){
    box(m.floor,0,-.223,-9.4,95,.443,87.5,0,0,0,0xb4aba0)
    solid(0,-8,77,58,0,-.48)
  }
  if(canal||pasture)fringe16(context,id)
  else{
    town15(context)
    patina15(context)
    if(id==='ruins')gutted16(context)
  }
  const dispatch=dispatch15(context)
  supply()
  // Discrete packets of cover. Preserve all five spawn lanes and the four
  // sentry positions; avoid making a straight chest-high trench across a view.
  for(const s of [-1,1]){
    if(!canal)sack(s*6.19,6.42,3,s<0?4:3)
    sack(s*11.33,7.72,3,4,true)
    sack(s*2.62,-6.192,3,s<0?3:4)
    sack(s*9.76,-8.2,2,4)
    if(!bridge&&!canal)sack(s*9.42,.97,2,4,true)
    chest(s*12.47,-6.28,2);chest(s*11.24,-6.19)
    chest(s*4.16,-16.4,2)
    sack(s*12,-23.9,3,4)
    for(const [x,z] of [[3.6,5.09],[10.44,10.68],[17.41,-7.13],[3.79,-7.8],[12.2,-23.9]]){
      if(abs(s*x-4)<1&&z>8)continue
      for(let i=0;i<25;i++){
        const a=r(0,2*P),rad=r(.2,1.36),w=r(.036,.247)
        put(chip,rough,s*x+rad*cos(a),w*.329,z+rad*sin(a),w,w*.469,w*.721,r(0,3),a,r(0,3),pick(soil))
      }
    }
  }
  for(let j=0;j<739;j++){
    const x=r(-19,19),z=r(-31,13)
    if((bridge||canal)&&abs(z)<4.28&&abs(x)>4)continue
    const size=.02+r()**5*.153
    if(j%6===0)tube(m.gold,x,.014,z,.007,.059,.007,H,r(-P,P),0)
    else if(j%4===0)box(m.brick,x,size*.174,z,size,.391*size,.67*size,r(-.2,.2),r(-P,P),r(-.2,.2),pick(soil))
    else put(chip,rough,x,size*.112,z,size,size*.311,size*.661,r(-.2,.2),r(-P,P),r(-.2,.2),pick(soil))
  }
  const ambient=smoke(context,fires)
  finish()
  const home=new V(0,1.6,10)
  props.update(home,'steady')
  return (t,camera=home,state)=>{
    context.clock.value=t
    if(state)dispatch.visible=!!(bridge&&state.frontRun?.step===2&&!state.frontRun?.item?.slot33||id==='luodian'&&state.frontRun?.item?.item==='medicine')
    props.update(camera,'steady')
    tide(t,state?.night);ambient(t,camera)
  }
}

// Single 8.3 by 9.5 metre concrete span, loading wharves and two timber
// footways. Side lanes remain traversable at the grade of the bridge.
function river(k){
  const {root,m,r,pick,iron,rough,box,tube,flat,bar,solid,sack,shadow,text,put,ring}=k
  for(const sign of [-1,1]){
    const z=sign*4.15
    box(m.floor,0,-.231,z+sign*25,112,.458,50)
    box(m.brick,0,-1.41,z+sign*.143,103,2.83,.337,0,0,0,0x85715d)
    for(let j=-23;j<=23;j++){
      const x=j*1.77
      box(m.wall,x,-.159,z+sign*.124,1.76,.334,.495,0,0,0,pick(chalk))
      if(j%3===0)box(m.wall,x,-1.49,z-sign*.076,.538,2.95,.51,0,0,0,0x88765e)
    }
    solid(0,z+sign*19,77,38,0,-2.75)
  }
  box(m.floor,0,-.245,0,9.5,.49,8.3,0,0,0,0x938875)
  solid(0,0,9.5,8.3,0,-.5)
  for(const s of [-1,1]){
    const X=4.473*s
    // Chamfered concrete posts with collars, engraved name at both ends.
    box(m.wall,X,-.329,0,.681,.762,8.344)
    box(m.plaster,X,.082,0,.407,.168,8.344,0,0,0,0x898174)
    for(let j=-3;j<=3;j++){
      const z=j*1.354,h=j%3?.931:1.25
      box(m.wall,X,h/2,z,.36,h,.36,0,0,0,0xc6baa2)
      for(const y of [.177,h-.119,h])box(m.plaster,X,y,z,.433,.073,.435,0,0,0,0x9e967f)
      box(m.wall,X,h+.085,z,.37,.109,.37,0,0,0,0xcbbaa1)
      if(abs(j)===3){
        box(m.wall,X,h+.172,z,.284,.085,.284)
        put(k.sphere,iron,X,h+.293,z,.121,.191,.121)
        text(k.canal?'西河浜':'八字橋',X,.661,z+Math.sign(j)*.184,.259,.744,j<0?P:0,'#4c473a','#d5cab0',true)
      }
    }
    for(let j=-3;j<3;j++){
      const z=(j+.5)*1.354
      for(const y of [.28,.816])box(m.wall,X,y,z,.218,.136,1.129,0,0,0,0xbcad94)
      for(let j=-2;j<=2;j++)box(m.plaster,X,.536,z+j*.199,.126,.528,.079,0,0,0,0x91816f)
      shadow(X,z,.89,2.04)
    }
    solid(X,0,.414,8.426,1.012)
    // Two low timber quays per side. Wall and mooring line form the true
    // collision boundary of every stretch of water.
    for(const [x,w] of [[s*8,3.7],[s*16.65,5.52]]){
      for(let j=-14;j<=14;j++){
        const z=j*.286
        box(m.wood,x,-.081,z,w,.16,.276,0,0,r(-.002,.002),pick(TIMBER))
        for(const edge of [-1,1])tube(iron,x+(w*.5-.441)*edge,.006,z,.019,.009,.019)
      }
      solid(x,0,w,8.32,0,-.35)
      for(const b of [-1,1]){
        const xx=x+b*(w*.5-.155)
        box(m.wood,xx,-.303,0,.28,.42,8.4,0,0,0,0x483e2b)
        for(let j=-2;j<=2;j++){
          tube(m.wood,xx,-.911,j*2.043,.146,3.434,.146,0,0,0,0x60442d)
          for(let i=0;i<3;i++)tube(iron,xx,.561+i*.046,j*2.043,.154,.038,.154)
          if(j<2)bar(m.wood,xx,.634,j*2.043,xx,.634,(j+1)*2.043,.081,0x74624b,true)
        }
        solid(xx,0,.275,8.37,.84)
      }
    }
    for(const [x,w] of [[s*5.45,1.404],[s*11.864,4.07],[s*21.52,4.34]]){
      solid(x,0,w,8.326,.345,-2.41)
      for(const z of [-4.29,4.29]){
        box(m.wall,x,.172,z,w,.36,.278,0,0,0,0x8b8070)
        for(const b of [-1,1]){
          const xx=x+b*(w/2-.168)
          tube(iron,xx,.326,z,.147,.667,.147)
          tube(iron,xx,.682,z,.176,.076,.176)
        }
        if(w>1.7)k.cable(x-w/2,.611,z,x+w/2,.611,z,.209,.027)
      }
    }
    // Moored workboat with curved chine, ribs, benches and cedar oars.
    {
    const X=11.85*s
    for(let i=-9;i<=9;i++){
      const t=i/9,x=X+3.066*t
      const d=1.58-.93*t*t,y=-1.554+.363*t*t
      box(m.wood,x,y-.415,.22,.366,.109,d,0,0,0,0x644628)
      for(const z of [-1,1]){
        box(m.wood,x,y-.081,.22+d*z*.5,.359,.598,.102,-z*.121,0,0,0x644832)
        box(m.wood,x,y+.206,.22+d*z*.5,.359,.046,.193,0,0,0,0x987251)
      }
      if(i%5===0)box(m.wood,x,y+.09,.22,.391,.055,d,0,0,0,0x836346)
    }
    bar(m.wood,X-1.47,-1.251,-.66,X+1.58,-1.199,.97,.042)
    bar(m.wood,X-1.01,-1.218,-.65,X+1.81,-1.237,.966,.033)
    }
    for(const b of [-1,1])for(let i=0;i<8;i++){
      const x=(22.14+i*2.71)*s,z=b*3.559
      tube(m.wood,x,-1.21,z,.162,2.31,.162,.035,.027,.087,0x544731)
      put(ring,iron,x,-.565,z,.34,.34,.34,H,0,0,0x302b27)
    }
  }
  const material=new T.ShaderMaterial({uniforms:{clock:{value:0},ripple:{value:scans.floor_nor_gl},evening31:{value:0},cloud31:{value:scans.sky},stars31:{value:scans.nightsky||scans.sky}},
    vertexShader:`varying vec3 point;void main(){point=(modelMatrix*vec4(position,1.)).xyz;
    gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);}`,
    fragmentShader:`varying vec3 point;uniform float clock,evening31;uniform sampler2D ripple,cloud31,stars31;
      void main(){
        vec2 uv=point.xz;
        vec2 a=texture2D(ripple,uv*vec2(.038,.14)+clock*vec2(-.008,.004)).rg;
        vec2 b=texture2D(ripple,uv.yx*vec2(.322,.107)-clock*vec2(-.007,.019)).rg;
        vec3 n=normalize(vec3((a.x+b.y-1.)*.516,.995,(a.y+b.x-1.)*.382));
        vec3 v=normalize(cameraPosition-point);
        float f=pow(1.-abs(dot(n,v)),3.);
        float s=pow(max(0.,dot(reflect(-v,n),normalize(vec3(-.57,.43,-.77)))),92.);
        vec3 dir=reflect(-v,n);
        vec2 proj=vec2(.491+dir.x*.462,clamp(dir.y*.713,.021,.982));
        float night=evening31;
        vec3 canopy=mix(texture2D(cloud31,proj).rgb,texture2D(stars31,proj).rgb*.57,night);
        vec3 sky=mix(vec3(.257,.329,.331),vec3(.025,.061,.103),night);
        sky=mix(sky,canopy,.428);
        // Intersect the reflected ray with the two stone embankments,
        // then limit the visible sky behind the timber roadways and hulls.
        float reach=(4.127-sign(dir.z)*uv.y)/max(.0001,abs(dir.z));
        float top=dir.y*reach;
        float portal=smoothstep(1.648,2.777,top);
        vec2 port=abs(point.xz);
        float noise=(a.r+b.g-1.)*.18;
        float arch=min(port.x-4.703,min(abs(port.x-8.)-1.863,abs(port.x-16.65)-2.732))+noise;
        float light=.163+.837*smoothstep(-.272,2.39,arch);
        float hull=min(abs(port.x-21.315),abs(port.x-25.941));
        float boat=min(length(vec2(hull,uv.y*.267))-.617,length(vec2((port.x-11.85)*.24,uv.y-.22))-.849);
        float moored=.218+.782*smoothstep(-.115,.726,boat+noise);
        float near=.53+.47*smoothstep(.18,1.774,4.22-port.y);
        vec3 tint=mix(vec3(.039,.069,.059),vec3(.003,.012,.022),night);
        vec3 glint=mix(vec3(1.411,.988,.612),vec3(.221,.391,.623),night);
        vec3 color=mix(tint,sky,(.142+.766*f)*(.161+.839*portal));
        color+=glint*s*portal;
        color*=light*near*moored*(.814+.186*a.g);
        float spark=max(0.,sin(14.661*uv.y+noise*8.-clock*1.6));
        float ironwork=.16+.84*smoothstep(.24,2.83,abs(port.x-(uv.x>0.?35.86:38.28))-1.787);
        color*=ironwork*(.81+.182*a.x+.113*spark);
        color+=vec3(.079,.092,.11)*smoothstep(.114,.298,abs(a.r+b.g-1.))*near*light*ironwork*moored;
        float haze=smoothstep(24.,64.,length(cameraPosition-point));
        color=mix(color,mix(vec3(.274,.282,.232),vec3(.024,.052,.085),night),haze);
        gl_FragColor=vec4(color,1.);
      }`})
  const water=new T.Mesh(new T.PlaneGeometry(110,8.33).rotateX(-H),material)
  water.position.y=-1.883;root.add(water)
  solid(0,0,94,8.3,-1.87,-2.5)
  return (t,dark)=>{material.uniforms.clock.value=t;material.uniforms.evening31.value=dark?1:0}
}

function smoke(k,sites){
  const {root,r}=k
  const shield=shield23(root)
  const cloud=texture(192,192,(g,w,h)=>{
    const t=rng(6537)
    for(let i=0;i<170;i++){
      const a=t()*P*2,d=t()**.74*65,R=12+21*t(),x=w/2+d*cos(a),y=h/2+d*sin(a)
      const grad=g.createRadialGradient(x,y,0,x,y,R)
      grad.addColorStop(0,'#fff8');grad.addColorStop(1,'#fff0')
      g.fillStyle=grad;g.fillRect(x-R,y-R,2*R,2*R)
    }
  },false)
  // A feathered perimeter avoids showing rectangular atlas borders over
  // the sky and above the shophouse windows.
  const flare=texture(384,384,(ctx,W,L)=>{
    ctx.drawImage(scans.flames.image,0,0,scans.flames.image.width/2,scans.flames.image.height/2,0,0,W,L)
    const mask=ctx.createRadialGradient(W/2,L/2,0,W/2,L/2,W*.49)
    mask.addColorStop(0,'#fff');mask.addColorStop(.57,'#fff');mask.addColorStop(1,'#fff0')
    ctx.globalCompositeOperation='destination-in';ctx.fillStyle=mask;ctx.fillRect(0,0,W,L)
  },false)
  const fumes=[]
  for(const {x,y,z,w} of sites){
    for(let j=0;j<10;j++){
      const hot=j<3
      const mat=new T.SpriteMaterial({map:hot?flare:cloud,depthWrite:false,transparent:true,
        color:hot?new T.Color(3.7,1.61,.42):new T.Color(.069,.064,.066),
        blending:hot?T.AdditiveBlending:T.NormalBlending})
      const sprite=new T.Sprite(mat);root.add(sprite)
      fumes.push({x,y,z,w,hot,mat,sprite,seed:r(),speed:r(.72,1.29)})
    }
  }
  return (t)=>{
    for(const {x,y,z,w,hot,mat,sprite,seed,speed} of fumes){
      const u=(seed+t*(hot?.91:.12)*speed)%1
      mat.opacity=sin(u*P)*(hot?.99:.557)
      const wind=hot?.21:.83
      sprite.position.set(x+w*wind*(.17*sin(11*seed+u*4)+u*u*4),y+w*(hot?.48+u:1.03+7*u),z+.4*seed)
      if(!hot&&shield){
        // The visible plume rises to the eaves before spreading above
        // the street. An open roof passes smoke lower over its broken lip.
        const ceiling=shield.height(sprite.position.x,sprite.position.z)
        if(ceiling>y+.28){
          const high=ceiling+.263+w*(.46+6.1*u)
          sprite.position.y=max(sprite.position.y,high)
          mat.opacity*=.758
        }
      }
      mat.rotation=(hot?.43:1.4)*sin(seed*P*2+u)
      const a=w*(hot?1.611:2.32+u*3)
      sprite.scale.set(a,a*(hot?1.56:.82),1)
    }
  }
}

function dispatch15(k){
  const {root,bridge,m,shadow,iron}=k
  const g=new T.Group(),{box,finish}=batches(g)
  g.name=bridge?'西哨 · 路口手繪圖':'東哨 · 救護箱'
  root.add(g)
  g.position.set(bridge?-8:8,0,-6)
  if(bridge){
    box(m.wood,0,.034,0,.61,.053,.481)
    const paper=new T.MeshLambertMaterial({map:scans.ledgers,color:0xf9e5b0})
    box(paper,0,.068,0,.406,.015,.326,0,-.14)
    box(iron,.23,.085,.039,.018,.018,.238,0,.36)
    box(m.rust,-.034,.083,-.186,.154,.033,.052)
  }else{
    box(m.green,0,.23,0,.668,.441,.363,0,0,0,0x96a16e)
    box(m.green,0,.412,0,.693,.082,.37,0,0,0,0x77815b)
    const paper=new T.MeshStandardMaterial({color:0xf9f1d9,roughness:.812})
    const red=new T.MeshStandardMaterial({color:0xa11e10,roughness:.887})
    for(const side of [-1,1]){
      box(iron,side*.243,.228,0,.04,.462,.389)
      box(m.rust,side*.241,.346,side*.199,.071,.074,.027)
      box(paper,0,.218,.193*side,.225,.228,.014)
      for(const [w,h] of [[.167,.049],[.049,.171]])box(red,0,.218,.204*side,w,h,.014)
      box(m.wood,side*.078,.496,0,.027,.105,.042)
    }
    box(m.wood,0,.543,0,.187,.029,.042)
    box(paper,0,.459,0,.223,.012,.27)
    for(const [w,d] of [[.171,.046],[.046,.175]])box(red,0,.469,0,w,.014,d)
  }
  finish()
  return g
}

function patina15(k){
  const {bridge,box,flat,tube,bar,put,chip,rough,m,pick,r,iron,shadow,sphere,ring}=k
  const soot=texture(256,256,(g,W,L)=>{
    const rand=rng(47)
    for(let i=0;i<131;i++){
      const a=rand()*P*2,d=rand()*82,x=128+d*cos(a),y=128+d*sin(a),s=11+rand()*28
      const grad=g.createRadialGradient(x,y,0,x,y,s)
      grad.addColorStop(0,'#1f16137d');grad.addColorStop(1,'#45332500')
      g.fillStyle=grad;g.fillRect(x-s,y-s,2*s,2*s)
    }
    for(let i=0;i<16;i++){
      g.translate(128,128);g.rotate(.387);g.translate(-128,-128)
      let x=128,y=128
      for(let j=0;j<8;j++){
        const X=x+8+rand()*7,Y=y+16*rand()-8
        g.strokeStyle='#1f180dce';g.beginPath();g.moveTo(x,y);g.lineWidth=(8-j)*.391;g.lineTo(X,Y);g.stroke()
        x=X;y=Y
      }
    }
  },false)
  const dust=new T.MeshBasicMaterial({map:soot,depthWrite:false,opacity:.72,transparent:true})
  const marks=bridge?[[2.54,2.27,1.66],[-2.16,4.65,.959],[-2.77,-1.94,1.49],[2.03,-6.84,1.75],[1.13,-19,1.93],[8.29,-13,1.24]]:
    [[-1.76,4.31,1.45],[2.191,1.29,.97],[-5.47,-6.43,1.56],[10.71,3.25,1.713],[-9.54,-16.33,1.33],[-13,7.19,1.37]]
  for(const [x,z,w] of marks){
    flat(dust,x,.018,z,2.561*w,2.563*w,-H,0,r(0,6))
    for(let i=0;i<71;i++){
      const a=r(-P,P),R=r(.14,1.41)*w,s=r(.011,.124)
      put(chip,rough,x+cos(a)*R,.017,z+sin(a)*R,s,s*.496,s*.771,r(-.23,.23),a,r(-.18,.18),pick(soil))
    }
  }
  for(const [x,z] of (bridge?[[-3.77,2.45],[3.97,-2.54],[-1.73,6.26]]:[[5.31,1.127],[-10.55,4.214],[-4.26,-3.57]])){
    const h=.623
    for(let j=0;j<12;j++){
      const a=j*P/6
      box(m.wood,x+.29*cos(a),h*.5,z+.29*sin(a),.048,h,.158,0,-a,0,pick(TIMBER))
    }
    for(const y of [.081,.224,.505,.571])tube(iron,x,y,z,.325,.033,.325,0,0,0,0x4f473d)
    tube(m.wood,x,h-.026,z,.311,.041,.311,0,0,0,0x735e45)
    shadow(x,z,1.26,1.31)
    k.solid(x,z,.625,.625,h,0,'timber')
  }
  if(bridge){
    for(const x of [-2.86,2.874]){
      for(let j=0;j<17;j++){
        const z=-3.975+j*.5
        for(const b of [-1,1]){
          box(m.wall,x+.084*b,.004,z,.078,.011,.49,0,0,0,0x514b3f)
        }
        for(let i=-2;i<=2;i++)box(iron,x,.009,z+i*.094,.184,.013,.032,0,0,0,0x544a3b)
      }
    }
    for(const x of [-4.449,4.448])for(const z of [-3.53,3.59]){
      const side=Math.sign(x)
      for(let i=0;i<14;i++){
        const y=r(.18,.884),Z=z+r(-.431,.431)
        put(chip,m.wall,x-side*.102,y,Z,.036,.067,.078,0,0,0,0x443327)
      }
      if(side>0&&z<0||side<0&&z>0)continue
      bar(m.wood,x,.705,z,x-side*1.036,.049,z+.87,.077,0x805338,true)
      for(let i=0;i<6;i++){
        const Y=.51+i*.033
        put(ring,m.jute,x,Y,z,.266,.267,.267,H,0,r(-.127,.127),0xb19b74)
      }
    }
    k.sack(-3.92,-2.96,2,2,true)
    k.sack(3.953,3.11,2,2,true)
  }else{
    const spool=texture(118,478,(g,W,L)=>{
      g.fillStyle='#652017';g.fillRect(0,0,W,L)
      g.strokeStyle='#dac28e';g.lineWidth=3;g.strokeRect(6,6,W-12,L-12)
      g.textAlign='center';g.fillStyle='#e2ce95';g.font='900 86px KaiTi,SimSun,serif'
      for(const [i,c] of [...'南北果品'].entries())g.fillText(c,W*.5,101+i*109)
    },false)
    flat(new T.MeshLambertMaterial({map:spool,side:T.DoubleSide}),-2.426,1.67,.46,.425,1.818,0,0,-.04)
    for(let i=0;i<61;i++){
      const x=3.652+r(-1.65,1.64),z=.534+r(.124,1.7)
      put(sphere,m.wall,x,.053,z,.061,.061,.063,r(0,2),r(0,2),0,i%3?0xb9742e:0xb18e43)
    }
    for(const [x,z,y] of [[2.47,.678,.598],[-5.51,.863,.382],[10.98,6.668,.414]]){
      const mat=pick(TIMBER)
      tube(m.wood,x,y*.47,z,.428,y*.94,.31,0,0,0,mat)
      for(let i=0;i<5;i++)tube(m.jute,x,y*(.151+.195*i),z,.34+i*.025,.036,.34+i*.025)
      shadow(x,z,1.59,1.61)
    }
  }
}
