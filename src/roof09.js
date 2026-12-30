import * as T from '../vendor/three.module.js'
import {rng,texture,batches,palette,gradient} from './materials.js'
import {scans,details} from './props.js'
import {backdrop11} from './backdrop11.js'
import {ensign} from './roof09_flag.js'

const V=T.Vector3,PI=Math.PI,{sin,cos}=Math
const deckWidth=64,deckLength=54
const UP=new V(0,1,0),tangent=new V(),q=new T.Quaternion(),e=new T.Euler()

function stencil(words,base,ink){
  return new T.MeshLambertMaterial({transparent:true,depthWrite:false,map:texture(768,220,(g,w,h)=>{
    const r=rng(39081)
    g.fillStyle=base;g.fillRect(0,0,w,h)
    g.lineWidth=6;g.strokeStyle=ink;g.strokeRect(13,13,w-26,h-26)
    g.textBaseline='middle';g.textAlign='center';g.fillStyle=ink
    g.font='bold 148px KaiTi,SimSun,serif';g.fillText(words,w*.5,h*.527,w-50)
    g.globalCompositeOperation='destination-out'
    for(let j=0;j<6600;j++){
      g.fillStyle='rgba(255,255,255,'+(r()*.65+.04)+')'
      g.fillRect(r()*w,r()*h,.6+r()**4*18,.8+r()**6*18)
    }
  },false)})
}

function roofSkin(m){
  const r=rng(9925)
  const stains=texture(1536,1296,(g,w,h)=>{
    g.fillStyle='#f0f0f0';g.fillRect(0,0,w,h)
    for(let i=0;i<1140;i++){
      const x=r()*w,y=r()*h,k=2+r()**3*112
      const fog=g.createRadialGradient(x,y,0,x,y,k)
      fog.addColorStop(0,r()<.6?'#12101848':'#7164487d');fog.addColorStop(1,'#47403300')
      g.fillStyle=fog;g.fillRect(x-k,y-k,k*2,k*2)
    }
    for(let i=0;i<219;i++){
      let x=r()*w,y=r()*h,a=r()*6.28
      g.strokeStyle='#271e18ac';g.lineWidth=.45+r()*.97;g.beginPath();g.moveTo(x,y)
      for(let k=0;k<16;k++){
        a+=r()-.5;x+=cos(a)*(6+r()*8);y+=sin(a)*(6+r()*8)
        g.lineTo(x,y)
        if(r()<.22){g.lineTo(x+7,y+5);g.lineTo(x+10,y+11);g.moveTo(x,y)}
      }
      g.stroke()
    }
    // Heel and half-sole marks on the principal routes.
    for(const [sx,sz,ex,ez] of [[-25.8,30,1.6,50.3],[25.8,30,1.6,50.3],[25.8,30,5.7,25],[-25.8,30,-1.1,26.6],[-1,26.6,.04,1.3],[6.74,52.6,7.3,1.09],[-15.8,1.2,-21.4,24],[9.3,17.6,21.9,29.7]]){
      let n=Math.floor(Math.hypot(ex-sx,ez-sz)/.69)
      for(let j=0;j<n;j++){
        g.save();g.translate((32+sx+(ex-sx)*j/n)*24,(sz+(ez-sz)*j/n)*24)
        g.rotate(Math.atan2(ez-sz,ex-sx)+.11*sin(8*j));g.scale(.51,.51);g.translate(0,j%2?5:-5)
        g.fillStyle='rgba(38,32,15,'+(.11+r()*.39)+')'
        g.fillRect(-7,-2,4,4);g.fillRect(-1,-2,5.9,4)
        g.fillRect(3,-1,3,2);g.restore()
      }
    }
  },false)
  stains.flipY=false;stains.colorSpace=T.NoColorSpace;stains.needsUpdate=true
  const apply=m.floor.onBeforeCompile
  m.floor.customProgramCacheKey=()=> 'sh-rf09-tar'
  m.floor.onBeforeCompile=s=>{
    apply(s)
    s.uniforms.tar={value:stains};s.uniforms.grit={value:scans.rubble_Diffuse}
    s.vertexShader='varying vec3 roofPt;\n'+s.vertexShader.replace('vec3 axis=abs(wn);','roofPt=wp.xyz;vec3 axis=abs(wn);')
    s.fragmentShader='uniform sampler2D tar,grit;varying vec3 roofPt;\n'+s.fragmentShader
      .replace('#include <map_fragment>',`#include <map_fragment>
      vec2 rf=roofPt.xz;
      vec3 soiled=texture2D(tar,rf/vec2(64.,54.)+vec2(.5,0.)).rgb;
      vec3 grains=texture2D(grit,rf*.118).rgb;
      float distToEdge=min(min(32.-abs(rf.x),54.-rf.y),rf.y);
      float dirt=smoothstep(.33,.93,1.-soiled.g+.43*grains.g);
      float wet=smoothstep(.33,.46,.17*sin(rf.x*.51)+.18*cos(rf.y*.84)+.67*grains.r);
      float stairWet=length(max(abs(vec2(abs(rf.x)-29.,rf.y-27.))-vec2(3.,5.),vec2(0.)));
      distToEdge=min(distToEdge,stairWet);
      float join=min(abs(fract(rf.x/4.+.5)-.5),abs(fract(rf.y/4.+.5)-.5));
      diffuseColor.rgb=mix(diffuseColor.rgb*1.62,grains*.56,dirt);
      diffuseColor.rgb*=soiled*(1.-wet*.44)*(.29+.71*smoothstep(.04,.99,distToEdge));
      diffuseColor.rgb*=.45+.55*smoothstep(.001,.004,join);`)
      .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
      roughnessFactor=mix(clamp(roughnessFactor,.735,.96),.385+.15*grains.r,wet);`)
  }
}

export function roof09(group,block){
  group.name='四行仓库 · 天台'
  const rand=rng(19371029),r=(a,b)=>a+(b-a)*rand(),pick=a=>a[Math.floor(rand()*a.length)]
  const m=palette(),{box,put,flat,tube,finish}=batches(group),props=details(group,m,put)
  const {wall,plaster,wood,brick,metal,rust,gold}=m
  roofSkin(m)
  const iron=new T.MeshStandardMaterial({normalMap:scans.patina_nor_gl,roughnessMap:scans.patina_Rough,
    map:scans.patina_Diffuse,metalness:.46,color:0x878f91,roughness:.85})
  iron.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
      vec3 oxide=diffuseColor.rgb;
      diffuseColor.rgb=vec3(.027,.031,.031)+oxide*1.5;`)
  }
  iron.customProgramCacheKey=()=> 'roof09 oxide'
  const black=new T.MeshStandardMaterial({color:0x25282a,roughness:.5,metalness:.52})
  const rope=new T.MeshStandardMaterial({map:scans.jute_Diffuse,roughness:1,color:0xf1d2a3})
  const green=new T.MeshStandardMaterial({map:scans.wood_Diffuse,color:0x75826a,roughness:.94})
  const band=new T.TorusGeometry(1,.12,6,32)
  const hoop=new T.TorusGeometry(1,.055,7,64)
  const sphere=new T.SphereGeometry(1,14,8)
  const rag=new T.DodecahedronGeometry(1,0)
  const lightOccl=new T.MeshBasicMaterial({map:gradient([[0,'#ffffffd8'],[.52,'#ffffff61'],[1,'#ffffff00']]),
    color:0x1c1813,transparent:true,opacity:.82,depthWrite:false})
  const scar=new T.MeshLambertMaterial({map:texture(256,256,(g)=>{
    const r=rng(9981)
    for(let i=0;i<510;i++){
      const a=r()*PI*2,d=r()**2*118,s=(1-d/118)*(3+r()*42)
      g.fillStyle=d>32&&r()>.7?'#a98e6a72':'#18161690'
      g.beginPath();g.arc(128+d*cos(a),128+d*sin(a),s*.56,0,PI*2);g.fill()
    }
    for(let i=0;i<18;i++){
      const a=r()*6.28
      g.strokeStyle=i%2?'#27201b6e':'#efd0a246';g.beginPath()
      g.moveTo(128,128);g.lineTo(128+69*cos(a),128+61*sin(a));g.lineTo(128+110*cos(a+.1),128+117*sin(a+.16));g.stroke()
    }
  },false),transparent:true,depthWrite:false,opacity:.86})
  const label=stencil('藥 彈', '#00000000','#c8bb8c')
  const warning=stencil('燭 火 心 當','#782c21','#e0cc9b')

  const tint=()=>pick([0xa99b8c,0xcab395,0xf6e2c2,0xb9b7ac,0xc6c0af,0xe2d6c2])
  const ao=(x,z,w,d,y=.007)=>flat(lightOccl,x,y,z,w,d,-PI/2)
  const rod=(m,a,b,r,c=0xffffff)=>{
    tangent.set(b[0]-a[0],b[1]-a[1],b[2]-a[2])
    const len=tangent.length()
    q.setFromUnitVectors(UP,tangent.normalize());e.setFromQuaternion(q)
    tube(m,(a[0]+b[0])*.5,(a[1]+b[1])*.5,(a[2]+b[2])*.5,r,len,r,e.x,e.y,e.z,c)
  }
  const line=(m,knots,r,n=knots.length*4,c)=>{
    const path=new T.CatmullRomCurve3(knots.map(p=>new V(...p))).getPoints(n)
    for(let i=1;i<=n;i++)rod(m,path[i-1].toArray(),path[i].toArray(),r,c)
  }
  const bag=(x,y,z,angle=0,w=1)=>{
    props.sack(x,y,z,w,.247,r(-.063,.063),angle+r(-.074,.074),r(-.04,.04),tint())
    if(y<.18)ao(x,z,1.6,.8)
  }
  function bags(x,z,n,layers){
    for(let k=0;k<layers;k++)for(let j=0;j<n;j++)
      bag(x+(j-n*.5+.5)*.92+(k%2?.1:-.1),.125+k*.216,z+r(-.029,.029))
    block(x,z,n*.93+.18,.54,.218*layers)
    ao(x,z,n*1.65,1.22)
  }
  function chest(x,z,base=0){
    const y=base+.224
    box(green,x,y,z,.955,.433,.485)
    box(wood,x,y+.208,z,.97,.047,.499,0,0,0,0x9e9879)
    for(const a of [-1,1]){
      box(green,x+a*.36,y+.246,z,.087,.035,.51)
      for(const b of [-1,1]){
        box(iron,x+a*.372,y,z+b*.248,.049,.43,.024)
        box(metal,x+a*.372,y+.1,z+b*.27,.077,.089,.014)
        box(green,x+a*.49,y-.038,z+b*.192,.025,.387,.072)
        box(iron,x+a*.503,y+.069,z+b*.102,.016,.05,.043)
      }
      line(rope,[[x+a*.514,y+.071,z-.103],[x+a*.552,y-.053,z-.067],[x+a*.55,y-.067,z+.067],[x+a*.514,y+.071,z+.103]],.011,8)
      flat(label,x,y-.006,z+a*.246,.422,.137,0,a<0?PI:0)
    }
    if(!base)ao(x,z,1.84,1.16)
  }
  function crates(x,z,num=1){
    block(x,z,1.03,.55,.496*num)
    for(let j=0;j<num;j++)chest(x,z,j*.496)
  }
  // Three joined slabs leave both 6 x 10 m wells open. Their floors,
  // walls and landings come from the common stair system.
  for(const [w,z,d] of [[deckWidth,11,22],[52,27,10],[deckWidth,43,22]]){
    box(m.floor,0,-.28,z,w,.56,d)
    block(0,z,w,d,0,-.56)
  }
  const marks=[-24,-16,-8,0,8,16,24]
  for(let side of [-1,1]){
    const z=side<0?.074:deckLength-.08
    for(let j=0;j<deckWidth;j++){
      const x=j-31.5,port=marks.some(p=>Math.abs(p-x)<1.8)
      const damaged=side<0&&!port&&rand()<.33
      const overlook=side>0&&x>=5&&x<10
      const h=side>0?(overlook?.481:.826):port?.096:damaged?.688:.952
      const w=side<0&&port?.226:.324
      box(damaged?brick:wall,x,h*.5,z,1.001,h,w,0,0,0,tint())
      if(!damaged)box(wall,x,h+.045,z,.997,.089,w+(port&&side<0?.013:.083),0,0,0,tint())
      else{
        for(let e=0;e<4;e++)box(brick,x-.372+e*.248,h+.048,z,.245,.128,.299,r(-.13,.1),r(-.1,.1),r(-.27,.32),tint())
        for(let e=0;e<3;e++)rod(rust,[x-.33+.28*e,h,z],[x-.33+.28*e+r(-.18,.24),h+r(.19,.42),z+r(-.11,.14)],.009)
      }
      if(j%2){
        const scale=.16+rand()*.24
        flat(scar,x+.18,.16+rand()*(h-.25),z-side*(w/2+.003),scale,scale,0,side>0?PI:0,rand()*PI)
      }
      block(x,z,1,w+(side<0&&port?.013:.083),h+.089)
    }
    for(let j=0;j<deckLength;j++){
      if(j>=22&&j<32)continue
      const x=31.927*side,zz=j+.5
      box(j%4?wall:brick,x,.442,zz,.329,.885,1.003,0,0,0,tint())
      box(wall,x,.931,zz,.389,.091,.996,0,0,0,tint())
    }
    for(let zz of [11,43])block(31.927*side,zz,.37,22,.977)
    for(const x of [-31.66,-28,-20,-12,-4,4,12,20,28,31.66]){
      box(plaster,x,.537,z,.46,1.08,.487,0,0,0,tint())
      box(wall,x,1.136,z,.55,.114,.556,0,0,0,tint())
      block(x,z,.49,.49,1.17)
    }
  }
  for(let x=-30;x<32;x+=4){
    for(let j=0;j<11;j++)box(iron,x+j*.039,.012,52.94,.017,.016,.245)
    for(let k of [-1,1])box(iron,x+.2,.015,52.94+k*.124,.472,.019,.027)
    box(black,x+.2,.003,52.94,.435,.005,.236)
  }
  guardTower()
  pumpRoom()
  upperWorks()
  lookout()
  fieldworks()
  const flag=mast()
  dressing()
  // Keep each batched mesh's initial full bounds. Repack only the near
  // copy of tiny fixtures when the observer changes zones, never per frame.
  const first=group.children.length
  finish()
  const detail=[]
  for(const mesh of group.children.slice(first)){
    if(!mesh.isInstancedMesh||mesh.count<24||!mesh.instanceColor)continue
    // Structural pieces retain stable instance addresses for fracture.
    if(mesh.geometry.type==='BoxGeometry'&&[m.floor,wall,plaster,brick].includes(mesh.material))continue
    if([scar,rust].includes(mesh.material))continue
    const src=mesh.instanceMatrix.array.slice(),colors=mesh.instanceColor.array.slice()
    const ranges=new Float32Array(mesh.count)
    let small=0
    for(let i=0;i<mesh.count;i++){
      const a=i*16
      const x=Math.hypot(src[a],src[a+1],src[a+2])
      const y=Math.hypot(src[a+4],src[a+5],src[a+6])
      const z=Math.hypot(src[a+8],src[a+9],src[a+10])
      const size=Math.max(x,y,z)
      ranges[i]=size<.062?12:size<.21?23:size<.5?44:145
      if(size<.5)small++
    }
    if(small<mesh.count*.16)continue
    mesh.userData.packedRoof15=true
    mesh.computeBoundingSphere()
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.instanceColor.setUsage(T.DynamicDrawUsage)
    detail.push({mesh,src,colors,ranges})
  }
  const city=backdrop11(group)
  const lodCenter=new V(0,1.6,27),last=new V(1e3,0,1e3),towards=new V(),look=new V(),mastTop=new V(0,3.64,50.4)
  let lastQuality=''
  props.update(lodCenter,'auto')
  function update(dt,t,progress=0,cam=lodCenter,quality='auto',night=false,camera=null){
    city(t,night,cam,quality)
    const dist=towards.subVectors(mastTop,cam).length()
    const show=!camera||dist<8||towards.dot(camera.getWorldDirection(look))>dist*.116
    if(show||progress>0&&progress<1)flag.update(dt,t,progress,dist>24||quality==='low')
    props.update(cam||lodCenter,quality,camera)
    if(lastQuality===quality&&last.distanceToSquared(cam)<1.26)return
    const level=quality==='low'?.74:quality==='auto'?1:1.45
    for(const {mesh,src,colors,ranges} of detail){
      const matrices=mesh.instanceMatrix.array,shade=mesh.instanceColor.array
      let count=0
      for(let i=0;i<ranges.length;i++){
        const k=i*16,r=ranges[i]*level
        if((src[k+12]-cam.x)**2+(src[k+14]-cam.z)**2>r*r)continue
        for(let j=0;j<16;j++)matrices[16*count+j]=src[k+j]
        for(let j=0;j<3;j++)shade[3*count+j]=colors[i*3+j]
        count++
      }
      mesh.visible=count>0;mesh.count=count
      mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true
    }
    last.copy(cam);lastQuality=quality
  }
  return {update,flag:flag.flag}

  function mast(){
    const x=1.8,z=50.4
    const bamboo=new T.MeshStandardMaterial({color:0xe1bf78,roughness:.65,map:scans.wood_Diffuse,
      normalMap:scans.wood_nor_gl,normalScale:new T.Vector2(.16,.22)})
    block(x,z,.57,.52,6.47)
    box(wall,x,.124,z,.56,.248,.482,0,0,0,0xa79685)
    box(metal,x,.275,z,.354,.055,.35)
    ao(x,z,1.42,1.02)
    for(let a of [-1,1])for(let b of [-1,1])tube(iron,x+.14*a,.311,z+.14*b,.017,.033,.017)
    for(const [dx,lo,hi,d] of [[.024,.32,3.88,.058],[-.037,3.14,6.42,.046]]){
      tube(bamboo,x+dx,(hi+lo)/2,z,d,hi-lo,d)
      for(let h=lo+.147;h<hi-.03;h+=r(.265,.4)){
        tube(bamboo,x+dx,h,z,d+.005,.032,d+.005,0,0,0,0x947141)
        tube(bamboo,x+dx,h+.016,z,d+.005,.009,d+.005)
      }
    }
    for(const [h,dx,radius] of [[.45,.024,.063],[1.13,.024,.063],[3.23,0,.099],[3.74,0,.099],[6.28,-.037,.054]]){
      for(let j=-3;j<=3;j++)tube(rope,x+dx,h+.014*j,z,radius,.014,radius*.9,.05,0,.013,j%2?0xc5b493:0x90785b)
      rod(rope,[x+dx-.04,h-.044,z-radius],[x+dx+.031,h+.043,z-radius],.007,0x876744)
    }
    for(const [dx,dz] of [[-2.31,2.82],[3.29,2.84],[2.83,-1.38]]){
      box(metal,x+dx,.046,z+dz,.126,.092,.127)
      put(band,rust,x+dx,.12,z+dz,.046,.046,.046)
      rod(rope,[x-.01,3.74,z],[x+dx,.12,z+dz],.007)
    }
    // Two-cheek block, wheel, hook, cleat, free end and return strand.
    box(wood,x-.115,6.331,z,.278,.069,.098)
    const wheelX=x-.114
    tube(gold,wheelX,6.26,z,.06,.049,.06,PI/2)
    for(let s of [-1,1]){
      box(iron,wheelX,6.295,z+.029*s,.076,.168,.011,0,0,-.28)
      tube(black,wheelX,6.268,z+.038*s,.014,.019,.014,PI/2)
    }
    rod(rope,[x-.165,.45,z-.01],[x-.165,6.28,z-.01],.006)
    rod(rope,[x-.051,6.28,z],[x-.126,1.137,z-.12],.006)
    rod(iron,[x+.016,1.087,z-.04],[x-.147,1.1,z-.149],.015)
    rod(iron,[x-.18,.988,z-.152],[x-.141,1.235,z-.148],.012)
    line(rope,[[x-.129,1.183,z-.151],[x-.225,1.18,z-.193],[x-.217,1,z-.22],[x-.091,.98,z-.174],[x-.17,1.12,z-.153],[x-.249,.92,z-.184],[x-.225,.39,z-.259],[x-.385,.04,z-.322]],.007,30)
    for(let j=0;j<9;j++){
      const w=.093+j*.008
      put(hoop,rope,x-.407,.021+j*.011,z-.245,w,w*.88,w,PI/2+r(-.08,.07))
    }
    return ensign(group)
  }
  function guardTower(){
    // A timber storage tank on a riveted steel trestle with a repair ladder.
    const x=27.52,z=42.74
    block(x,z,3.25,3.24,6.34)
    ao(x,z,7.8,6.8)
    const feet=[[-1.24,-1.24],[1.24,-1.24],[1.24,1.24],[-1.24,1.24]]
    for(let i=0;i<4;i++){
      const [a,b]=feet[i],[c,d]=feet[(i+1)%4]
      box(wall,x+a,.17,z+b,.515,.34,.515)
      box(iron,x+a,.362,z+b,.383,.044,.383)
      box(iron,x+a,1.67,z+b,.117,2.572,.117)
      for(const sx of [-1,1])for(const sz of [-1,1])tube(black,x+a+sx*.139,.396,z+b+sz*.139,.024,.038,.024)
      const theta=i%2?PI/2:0
      box(metal,x+(a+c)*.5,2.912,z+(b+d)*.5,2.94,.177,.169,0,theta)
      for(let j of [0,1])rod(rust,[x+a,.53+2.22*j,z+b],[x+c,2.75-2.22*j,z+d],.04)
      for(let t of [.51,2.78]){
        box(rust,x+a,t,z+b,.23,.227,.23)
        for(let e of [-1,1])tube(black,x+a,t+e*.066,z+b+Math.sign(b)*.114,.021,.041,.021,PI/2)
      }
    }
    for(let j=-10;j<=10;j++){
      box(wood,x+j*.162,3.043,z,.157,.086,3.52,0,0,0,tint())
    }
    tube(wood,x,4.36,z,1.218,2.564,1.218)
    for(let i=0;i<60;i++){
      const a=i*PI/30
      box(wood,x+sin(a)*1.272,4.332,z+cos(a)*1.272,.131,2.433+r(-.018,.041),.08,0,a,0,tint())
    }
    for(const h of [3.172,3.514,3.97,4.57,5.071,5.434]){
      tube(black,x,h,z,1.326,.062,1.326)
      for(let j=0;j<60;j++){
        const a=j*PI/30
        box(iron,x+sin(a)*1.327,h,z+cos(a)*1.327,.144,.064,.015,0,a)
        if(j%3===0)put(sphere,rust,x+sin(a)*1.34,h,z+cos(a)*1.34,.019,.018,.019)
      }
    }
    put(new T.ConeGeometry(1.592,.62,64),iron,x,5.833,z,1,1,1)
    tube(rust,x,6.16,z,.174,.199,.174)
    tube(black,x,6.275,z,.231,.036,.231)
    for(let i=0;i<16;i++){
      const a=i*PI/8
      rod(metal,[x,6.16,z],[x+sin(a)*1.58,5.53,z+cos(a)*1.58],.014)
    }
    for(const k of [-1,1])tube(iron,x+k*.273,2.176,z-1.695,.022,4.35,.022)
    for(let j=0;j<13;j++)tube(rust,x,j*.28+.26,z-1.695,.017,.568,.017,0,0,PI/2)
    line(iron,[[x+.74,3.13,z],[x+.74,1,z],[x+.74,.45,z],[x+1,.31,z],[31.44,.31,z],[31.57,.31,z+.12],[31.57,.31,53.65]],.077,43)
    block(30.36,z,2.48,.226,.39)
    for(let j=0;j<4;j++){
      const x0=x+1.75+j*.85
      if(x0>31.6)break
      box(wall,x0,.113,z,.18,.226,.37)
      tube(rust,x0,.31,z,.09,.078,.09,0,0,PI/2)
    }
    tube(iron,x,.68,z,1.1,1.32,1.1)
    for(let h of [.23,.78,1.11])tube(black,x,h,z,1.115,.064,1.115)
    const face=x-1.16
    tube(iron,face,.742,z,.06,.227,.06,0,0,PI/2)
    put(hoop,rust,face-.107,.742,z,.27,.27,.27,0,PI/2)
    for(let i=0;i<5;i++){
      const a=i*PI*.4
      rod(rust,[face-.107,.742,z],[face-.107,.742+.263*cos(a),z+sin(a)*.263],.011)
    }
    crates(25.23,43.39)
    crates(27.04,45.17,2)
    crates(28.19,45.17)
  }
  function pumpRoom(){
    // A bolted intake with louvres, distinct from the open stair entrances.
    const x=-18.5,z=42.23
    block(x,z,4.44,3.79,3.69)
    ao(x,z,8.36,7.64)
    for(const s of [-1,1]){
      box(brick,x+2.088*s,1.675,z,.267,3.35,3.79)
      box(brick,x+1.395*s,1.67,z+1.75,1.39,3.34,.272)
      box(wall,x+1.397*s,.26,z+1.873,1.38,.52,.128,0,0,0,0x8c877b)
      box(wall,x+2.186*s,.26,z,.151,.52,3.87,0,0,0,0x908575)
      box(wood,x+.68*s,1.227,z+1.778,.117,2.454,.321)
      box(metal,x+.639*s,1.202,z+1.792,.047,2.4,.254)
      box(plaster,x+2.08*s,1.63,z-1.846,.393,3.266,.303)
      box(plaster,x+2.095*s,1.69,z+1.798,.318,3.378,.326)
      box(wood,x+s*.665,1.151,z+.739,.086,2.276,1.768,0,0,0,0x453322)
    }
    box(wall,x,1.67,z-1.754,4.188,3.34,.27)
    box(wall,x,2.893,z+1.751,2.027,.891,.271)
    box(iron,x,2.43,z+1.82,1.54,.128,.245)
    box(black,x,1.171,z+1.746,1.31,2.337,.149)
    for(let i=0;i<16;i++)box(iron,x,.163+i*.139,z+1.89,1.23,.054,.207,-.517)
    for(let i=-2;i<=2;i++)box(metal,x+.23*i,1.236,z+2.013,.026,2.276,.028)
    box(wall,x,.128,z+1.844,1.43,.256,.34)
    box(iron,x,2.447,z+2.037,1.631,.094,.43,-.282)
    box(wood,x+1.383,1.199,z+1.997,1.212,2.389,.094)
    block(x+1.383,z+1.968,1.286,.176,2.399)
    for(let i=0;i<9;i++){
      box(green,x+.858+i*.131,1.202,z+2.06,.126,2.369,.042,0,0,0,tint())
    }
    for(let h of [.26,1.18,2.168]){
      box(rust,x+1.388,h,z+2.092,1.25,.089,.037)
      tube(iron,x+.74,h,z+2.074,.028,.181,.028)
      for(let j=0;j<6;j++)tube(black,x+.839+j*.209,h,z+2.115,.01,.022,.01,PI/2)
    }
    box(iron,x+1.87,.99,z+2.111,.134,.24,.049)
    put(band,iron,x+1.87,.986,z+2.158,.061,.072,.061)

    box(wall,x,3.335,z,4.88,.198,4.219)
    box(wall,x,3.486,z,4.627,.166,4.018)
    box(metal,x,3.598,z,4.673,.057,4.067)
    box(wood,x,2.91,z+1.922,1.314,.46,.073)
    flat(warning,x,2.914,z+1.961,1.244,.373)
    for(let j=0;j<35;j++){
      const xx=x+r(-1.86,-.87),h=r(.46,2.866),size=r(.115,.46)
      flat(scar,xx,h,z+1.893+r(0,.002),size,size,0,0,r(0,PI))
    }
    // Galvanised exhaust hood, slatted lintel, conduits, glass insulators.
    for(let j=0;j<2;j++){
      const zz=z-.94+j*1.89
      box(black,x+2.244,2.352,zz,.065,.89,1.252)
      for(let i=0;i<7;i++)box(iron,x+2.29,2.018+.11*i,zz,.113,.049,1.26,0,0,-.537)
      box(metal,x+2.409,2.867,zz,.427,.04,1.54,0,0,-.252)
    }
    tube(rust,x+2.326,1.825,z,.054,3.465,.054)
    for(let h=.41;h<3.46;h+=1.22)tube(iron,x+2.326,h,z,.068,.086,.068)
    for(const h of [1.9,3.21])box(black,x-1.46,h,z+1.98,.38,.062,.169)
    for(const dx of [-1.58,-1.35]){
      tube(metal,x+dx,2.47,z+1.986,.012,2.247,.012)
      tube(plaster,x+dx,3.299,z+2.017,.046,.11,.046)
    }
    box(iron,x-1.47,1.35,z+1.982,.489,.622,.187)
    box(black,x-1.47,1.411,z+2.077,.348,.187,.057)
    for(const d of [-1.54,-1.4])tube(gold,x+d,1.41,z+2.125,.024,.069,.024,PI/2)
    line(black,[[x-1.58,3.297,z+2.037],[x-3.24,3.157,z+3.75],[-23.43,3.857,50.98]],.009,19)
    for(let h of [1.157,1.413,1.6])flat(scar,x+2.223,h,z-.35,.395,.317,0,PI/2)
    // Access ladder.
    for(const dx of [-.38,.38])tube(iron,x-2.47,2.213,z+dx,.027,4.293,.027)
    for(let j=0;j<14;j++)tube(rust,x-2.47,.292+.279*j,z,.019,.813,.019,PI/2)
    block(x-2.333,z,.344,.846,4.274)
    crates(-21.58,43.12,2)
    crates(-21.61,43.81)
  }
  function upperWorks(){
    // The ridge monitors sit clear of the diagonal routes from the stairheads
    // to the flag and outside the north-south lanes leading to both gun ports.
    const glazing=new T.MeshStandardMaterial({color:0x486066,metalness:.54,roughness:.337,
      roughnessMap:scans.patina_Rough,normalMap:scans.patina_nor_gl,normalScale:new T.Vector2(.097,.097)})
    const pane=(x,z,span,n,hit)=>{
      const rise=.68,run=1.195,angle=Math.atan2(rise,run),slope=Math.hypot(run,rise)
      const top=.69
      box(wall,x,.298,z,span+.372,.596,2.812,0,0,0,0xb4a890)
      box(rust,x,.623,z,span+.26,.098,2.648)
      box(black,x,.666,z,span,.041,2.47)
      block(x,z,span+.376,2.799,top+rise+.052)
      ao(x,z,span*1.63,4.859)
      const bay=span/n
      for(const s of [-1,1]){
        for(let j=0;j<=n;j++){
          const u=x-span*.5+bay*j
          box(iron,u,top+rise*.5,z+s*run*.5,.071,.089,slope+.11,s*angle)
          if(j===n)continue
          const hole=hit&&s===-1&&j===n-2
          box(wood,u+bay*.5,.637,z+s*run,bay,.13,.17)
          if(!hole)box(glazing,u+bay*.5,top+rise*.5,z+s*run*.5,bay-.057,.037,slope,s*angle,0,0,
            pick([0xc1c3b6,0xa0998d,0x889598,0x9d9b94,0x7c8a92]))
          else {
            for(let k=0;k<9;k++){
              const d=r(.1,.4)
              box(glazing,u+.106+k*.098,top+rise-d*.237,z+s*d*.424,.09,.032,d,s*angle,0,r(-.17,.17))
            }
            for(let k=0;k<6;k++)box(glazing,u+r(.14,.8),.711,z+r(-1,-.1),.15,.019,r(.07,.194),.077,k*.813)
          }
          if(j%2)box(metal,u+bay*.5,top+.046,z+s*(run+.024),.245,.057,.119)
        }
        box(iron,x,top+rise*.552,z+s*run*.52,span+.138,.039,.044,s*angle)
        const u=x+s*span*.5
        for(let i=-6;i<=6;i++){
          const h=rise*(1-Math.abs(i)/6.63)
          box(i%3?green:iron,u,top+h*.5,z+i*.184,.092,h,.191)
        }
        box(black,x,.407,z+1.412*s,span-.14,.119,.041)
      }
      box(iron,x,top+rise+.053,z,span+.341,.116,.168)
      for(let i=0;i<=n;i++){
        const xx=x-span*.5+bay*i
        tube(metal,xx,top+rise+.127,z,.018,.041,.018)
      }
    }
    pane(-11.51,22.63,7.62,8,true)
    pane(15.41,21.13,5.81,6,false)
    pane(-9.674,35.42,5.614,6,false)
    pane(12.26,36.072,6.631,7,true)
    // Vented service plinths and lagged pipe unions. No supply points on
    // their outer edges, so the marking over the ammunition chest stays clear.
    for(const [x,z,h] of [[-27.34,11.21,1.047],[25.91,9.76,1.288],[-28.96,38.21,1.041],[17.27,48.39,1.064]]){
      box(plaster,x,h*.5,z,2.638,h,1.354,0,0,0,0xa49c8c)
      box(wall,x,h+.076,z,2.761,.144,1.494,0,0,0,0xb7ab92)
      block(x,z,2.713,1.42,h+.711)
      ao(x,z,4.442,2.876)
      for(let s of [-1,1]){
        box(black,x,h*.558,z+.684*s,2.288,.506,.044)
        for(let i=0;i<5;i++)box(iron,x,h*.558-.18+.09*i,z+.722*s,2.328,.037,.094,-.43*s)
        const X=x+s*.768
        tube(metal,X,h+.279,z,.196,.317,.196)
        tube(iron,X,h+.473,z,.243,.071,.243)
        for(let j=0;j<4;j++)box(rust,X+.19*sin(j*PI*.5),h+.55,z+.19*cos(j*PI*.5),.021,.16,.027)
        tube(black,X,h+.674,z,.344,.157,.344)
        tube(iron,X,h+.754,z,.26,.066,.26)
      }
    }
    // Service lines cross traversable areas below the height of a boot.
    for(const [ax,az,bx,bz] of [[-26.03,10.74,-30.29,6.81],[16.23,48.39,22.61,51.12],[-21.49,43.17,-27.42,38.24],[24.65,9.72,20.15,13.63]]){
      for(let n=0;n<2;n++){
        const z=az+n*.064
        line(n?black:rust,[[ax,.144,z],[ax-.44,.069,z],[ax-.9,.024,z+.081],[(ax+bx)*.5,.021,z+.487],[bx-.63,.027,bz+.15*n],[bx,.031,bz-.096+n*.095]],n?.014:.02,19)
      }
      for(let k=0;k<5;k++)put(hoop,black,bx,.019+k*.016,bz,.24+.014*k,.226+.019*k,.118,PI/2)
    }
    // Recessed stair surrounds stop short of the open mouth of each stair.
    for(const side of [-1,1]){
      ao(25.981*side,27,1.38,12.774)
      for(const z of [21.75,32.25]){
        ao(28.624*side,z,8.32,1.611)
        for(let j=0;j<11;j++){
          const x=side*(26.562+j*.469)
          box(iron,x,.012,z,.466,.024,.187)
          for(let i=-1;i<=1;i++)box(black,x+.1*i,.027,z,.036,.008,.118)
        }
      }
      for(let k=0;k<3;k++){
        const x=24.348*side,z=23.497+k*1.122
        bag(x,.109,z,PI/2)
        if(k<2)bag(x,.329,z+.493,PI/2)
      }
      block(24.348*side,24.613,.54,3.23,.446)
      bags(23.014*side,17.821,4,3)
      bags(22.128*side,34.176,3,3)
      bags(side*25.117,4.061,3,3)
      crates(22.72*side,15.51,2);crates(23.871*side,15.472)
      for(let j=0;j<5;j++)bag(side*(12.683+j*.892),.127,51.71,.025)
      block(14.45*side,51.71,4.527,.55,.254)
    }
    // A collapsed timber clothes rack marks the west-facing shell scar.
    const x=-27.728,z=46.312
    for(let j=0;j<24;j++){
      const u=x+r(-1.3,1.3),v=z+r(-.83,.83)
      box(wood,u,.108+j*.012,v,r(.71,2.274),r(.038,.071),r(.069,.203),r(-.09,.13),r(-.514,.947),r(-.176,.117),tint())
      if(j%4===0)rod(rust,[u,.092,v],[u-.12,r(.42,.94),v+.231],.018)
    }
    block(x,z,3.37,2.247,.537)
    flat(scar,x,.012,z,5.715,4.582,-PI*.5,.023,.48)
  }
  function lookout(){
    // Low canvas over the telephone relay. The two narrow benches and the
    // reel are to the west of the through route, not in the flag corridor.
    const x=-5.78,z=26.18
    const canvas=new T.MeshStandardMaterial({
      color:0x817453,map:scans.jute_Diffuse,normalMap:scans.jute_nor_gl,roughness:.94,
      normalScale:new T.Vector2(.22,.22),side:T.DoubleSide
    })
    const cloth=new T.PlaneGeometry(1,1,28,18)
    const p=cloth.attributes.position
    for(let i=0;i<p.count;i++){
      const u=p.getX(i)+.5,v=p.getY(i)+.5
      const sag=-.314*sin(PI*u)-.197*sin(PI*v)
      const hem=.11*sin(PI*v)*sin(u*21)+.049*sin(v*16)*sin(u*PI)
      p.setXYZ(i,4.227*(u-.5),2.53+.38*v+sag+hem,2.683*(.5-v))
      cloth.attributes.uv.setXY(i,u*4.84,v*3.14)
    }
    cloth.computeVertexNormals()
    put(cloth,canvas,x,0,z,1,1,1)
    ao(x,z,7.71,4.376)
    block(x,z,4.371,2.791,2.864)
    for(const side of [-1,1]){
      const a=x+2.112*side
      for(const end of [-1,1]){
        const b=z+1.337*end,h=end>0?2.53:2.91
        tube(wood,a,h*.5,b,.059,h+.235,.059)
        for(const t of [h-.15,h+.048])tube(rope,a,t,b,.075,.064,.075)
        box(wood,a,.118,b,.396,.236,.391)
        rod(wood,[a,h-.78,b],[a-.559*side,h-.126,b],.042)
        rod(wood,[a,h-.758,b],[a,h-.12,b-.597*end],.044)
      }
      line(rope,[[a,2.53,z+1.34],[a,2.516,z],[a,2.91,z-1.34]],.018,14)
      const b=z+1.338*side,h=side>0?2.53:2.91
      line(rope,[[x-2.11,h,b],[x,h-.316,b],[x+2.11,h,b]],.021,14)
    }
    for(let i=0;i<6;i++)box(wood,x,.859,z+.693+i*.114,3.739,.071,.111,0,0,0,tint())
    for(const side of [-1,1])for(const dir of [-1,1]){
      const a=x+side*1.663
      box(wood,a,.427,z+.976+dir*.242,.092,.853,.093)
      box(metal,a,.749,z+.982,.064,.032,.677)
    }
    for(let j=0;j<2;j++){
      const a=x-.927+j*1.493,b=z+.927
      box(green,a,1.075,b,.623,.367,.461)
      box(wood,a,1.27,b,.646,.047,.485)
      box(black,a,1.104,b+.245,.516,.204,.038)
      for(let i=0;i<3;i++){
        tube(metal,a-.167+i*.167,1.112,b+.277,.049,.053,.049,PI*.5)
        tube(gold,a-.167+i*.167,1.112,b+.313,.017,.031,.017,PI*.5)
      }
      line(black,[[a-.19,1.307,b],[a-.153,1.404,b],[a+.167,1.404,b],[a+.194,1.31,b]],.033,9)
      line(black,[[a-.24,1.09,b+.24],[a-.36,.96,b+.451],[a-.37,.443,b+.461],[a-.217,.15,b+.407],[a-.13,.24,b+.322]],.014,17)
    }
    for(let j=0;j<3;j++)crates(x-1.22+j*1.094,z-.817,1+(j===0))
    // A pair of ceramic-topped poles carries field lines above head height.
    const previous=[-23.45,3.872,51.06]
    const relay=[x-2.346,4.059,z-.97],east=[16.62,4.389,26.79]
    for(const [a,h,b] of [relay,east]){
      box(wall,a,.19,b,.521,.38,.513)
      block(a,b,.529,.526,h+.16)
      ao(a,b,1.721,1.52)
      tube(wood,a,h*.5,b,.086,h,.086)
      box(wood,a,h-.223,b,.126,.093,1.116)
      for(let j=-1;j<=1;j++){
        tube(iron,a,h-.127,b+.482*j,.018,.173,.018)
        for(let k=0;k<3;k++)tube(plaster,a,h-.079+k*.046,b+.482*j,.055,.026,.055)
      }
      for(let j=0;j<3;j++)tube(rust,a,1.688+j*.347,b,.094,.063,.094)
    }
    for(let j=-1;j<=1;j++){
      const d=.482*j
      line(black,[[relay[0],relay[1],relay[2]+d],[2.9,3.422+.181*j,26.04+d],[east[0],east[1],east[2]+d]],.013,36)
    }
    line(black,[previous,[-15.84,3.821,38.11],relay],.013,37)
    for(const [a,b] of [[-9.92,32.14],[17.63,26.51],[4.06,21.09]]){
      ao(a,b,2.464,2.13)
      block(a,b,1.08,.81,1.07)
      for(const side of [-1,1]){
        tube(wood,a,.532,b+.312*side,.522,.083,.522,PI*.5,0,0,0xb4a079)
        tube(iron,a,.532,b+.376*side,.071,.15,.071,PI*.5)
        for(let k=0;k<6;k++){
          const angle=k*PI/3
          tube(rust,a+.386*sin(angle),.532+.386*cos(angle),b+.354*side,.023,.039,.023,PI*.5)
        }
      }
      tube(black,a,.532,b,.368,.573,.368,PI*.5)
      for(let j=0;j<11;j++)tube(iron,a,.532,b-.26+j*.05,.385,.029,.385,PI*.5)
      for(const k of [-1,1])box(wood,a+k*.428,.068,b,.147,.132,.831)
      line(black,[[a+.384,.566,b-.021],[a+.581,.087,b+.384],[a+.881,.028,b+1.132],[a+.087,.021,b+1.641],[a-1.181,.023,b+1.224],[a-1.484,.024,b+1.959]],.012,24)
    }
    // Folded observation tripod and empty field-glass case, south parapet.
    const a=-4.648,b=46.711
    ao(a,b,2.615,2.167)
    block(a,b,1.314,1.293,1.608)
    for(let j=0;j<3;j++){
      const t=.34+j*PI*2/3,u=sin(t)*.649,v=cos(t)*.649
      rod(wood,[a+u*.51,.712,b+v*.51],[a,1.347,b],.041)
      rod(metal,[a+u,.02,b+v],[a+u*.43,.803,b+v*.43],.029)
      box(black,a+u,.039,b+v,.127,.078,.138)
    }
    tube(iron,a,1.354,b,.122,.141,.122)
    for(let j of [-1,1]){
      tube(black,a+j*.08,1.476,b,.069,.367,.069,PI*.5)
      tube(iron,a+j*.08,1.476,b+.147,.078,.071,.078,PI*.5)
      tube(gold,a+j*.08,1.476,b-.121,.071,.023,.071,PI*.5)
    }
    crates(a-1.334,b-.243)
  }
  function fieldworks(){
    for(const x of [-28.14,-20.11,-12.42,-3.82,4.1,11.96,20.03,28.18]){
      const count=Math.abs(x)>17?2:3
      bags(x,.544,count,4)
      for(let j=0;j<count-1;j++)bag(x+(j-(count-2)/2)*.89,1.002,.469,.02)
      if(x!==-3.82&&!((x+12.42)**2<.01)){
        for(const s of [-1,1]){
          const xx=x+s*(count===3?1.13:.82)
          for(let k=0;k<3;k++)bag(xx,.131+k*.222,1.225,PI*.481)
          block(xx,1.235,.53,1,.717)
        }
      }
    }
    // A belt-fed emplacement recessed to the left of the central position.
    // The barrel and shield stay outside all five standing firing lanes.
    const x=-2.32,z=1.6
    block(x,1.525,1.08,1.87,1.31)
    ao(x,z,2.3,2.68)
    tube(iron,x,.659,z,.089,.236,.089)
    tube(black,x,.816,z,.05,.232,.05)
    for(const [dx,dz] of [[-.411,.552],[.411,.552],[0,-.82]]){
      rod(iron,[x+dx,.084,z+dz],[x,.752,z],.038)
      rod(black,[x+dx*.91,.159,z+dz*.91],[x+dx*.53,.413,z+dz*.53],.046)
      rod(iron,[x+dx*.74,.238,z+dz*.74],[x,.556,z-.081],.016)
      box(metal,x+dx,.036,z+dz,.17,.072,.214)
      tube(black,x+dx,.122,z+dz,.018,.17,.018)
    }
    tube(metal,x,.923,z,.124,.038,.124)
    box(black,x,1.076,z-.013,.175,.255,.572)
    box(iron,x,1.198,z-.012,.182,.041,.605)
    box(metal,x,1.114,z-.352,.17,.09,.268)
    tube(iron,x,1.085,z-.746,.081,.826,.081,PI/2)
    tube(black,x,1.085,z-1.207,.029,.149,.029,PI/2)
    tube(iron,x,1.085,z-1.275,.038,.084,.038,PI/2)
    for(const off of [.343,.377,1.107,1.145])tube(black,x,1.085,z-off,.087,.023,.087,PI/2)
    box(iron,x,1.194,z-1.134,.012,.078,.025)
    for(let j=0;j<10;j++){
      const a=j*PI*.2
      tube(black,x+.082*sin(a),1.085+.082*cos(a),z-.735,.003,.673,.003,PI/2)
    }
    for(const s of [-1,1]){
      box(iron,x+s*.09,1.061,z,.029,.112,.548)
      for(let j=0;j<6;j++)tube(black,x+s*.109,1.069,z+.219-j*.088,.011,.013,.011,0,0,PI/2)
      box(iron,x+s*.066,1.098,z+.336,.051,.059,.199)
      tube(wood,x+s*.077,1.036,z+.406,.031,.189,.031,.145,0,0,0xb28468)
      for(const h of [.946,1.114])tube(black,x+s*.077,h,z+.406,.035,.023,.035)
      box(black,x+s*.026,1.247,z+.202,.012,.063,.032)
    }
    box(iron,x-.239,.926,z-.173,.224,.278,.133)
    for(let j=0;j<13;j++){
      const u=j/13,a=u*1.31
      const bx=x-.09-.205*sin(a),by=1.106-.16*(1-cos(a))
      tube(gold,bx,by,z-.182,.009,.089,.009,PI/2)
      tube(metal,bx,by,z-.186,.011,.03,.011,PI/2)
    }
    line(black,[[x-.06,1.124,z-.97],[x-.093,.74,z-.944],[x-.27,.23,z-.78],[x-.417,.027,z-.56],[x-.71,.024,z+.181],[x-.85,.437,z+.52]],.012)
    box(iron,x-.902,.257,z+.581,.301,.486,.491)
    block(x-.902,z+.581,.319,.501,.51)
    for(const k of [-.159,.159])box(metal,x-.902,.514,z+.581+k,.304,.036,.052)
    for(let j=0;j<105;j++){
      const a=j*.191,d=.13+rand()**1.86*1.89
      const cx=x+Math.cos(a)*d,cz=z+.693+Math.sin(a)*d*.622
      const theta=rand()*PI
      tube(gold,cx,.01,cz,.006,.061,.006,PI/2,0,theta)
      tube(metal,cx,.01,cz+.031,.004,.004,.004,PI/2)
    }
    crates(3.23,2.334,2)
    crates(4.32,2.334)
    crates(11.85,2.622,2)
    crates(12.93,2.438)
    crates(-5.196,2.284)
    crates(-4.176,2.284,2)
    // Secondary line and sandbag revetments sheltering the relay posts.
    bags(4.9,5.61,4,4)
    bags(12.9,6.61,3,2)
    bags(11.3,12,3,3)
    bags(-5.6,5.09,2,3)
    bags(-10.45,15.17,4,4)
    bags(-15.9,18.76,3,2)
    crates(-11.45,14.425,2)
    crates(-10.33,14.425)
    crates(11.22,12.74)
    crates(-7.83,18.65,2)
    crates(-6.76,18.65)
    for(let k=0;k<3;k++)bag(-6.64,.616+k*.216,18.654,.026)
    // Supply bundles by the temporary halyard.
    for(let s of [-1,1]){
      for(let j=0;j<2;j++)bag(1.802+.423*s,.124+.214*j,50.649,.38*s,.779)
      block(1.802+.423*s,50.655,.653,.59,.427)
    }
    // Vent pipes and a lightning post, away from the through aisle.
    for(const [x,z,h] of [[-23.45,51.061,3.69],[-21.66,50.763,1.05],[17.73,6.18,2.08],[16.82,6.06,1.62],[-4.1,52.31,.92]]){
      const post=h>3,w=post?.069:.192
      ao(x,z,1.932,1.53)
      block(x,z,.632,.632,h+.184)
      box(wall,x,.192,z,.62,.384,.62,0,0,0,0x827564)
      tube(rust,x,.488,z,w*1.31,.209,w*1.31)
      tube(iron,x,(h+.51)/2,z,w,h-.495,w)
      for(let j=0;j<(h-.62)/.81;j++)tube(metal,x,.615+j*.818,z,w*1.16,.061,w*1.16)
      if(post){
        box(wood,x,h+.109,z,1.431,.099,.095)
        for(let j=-1;j<=1;j++){
          tube(black,x+j*.53,h+.229,z,.027,.166,.027)
          for(let k=0;k<3;k++)tube(plaster,x+j*.53,h+.209+k*.049,z,.06,.038,.06)
        }
        tube(black,x,h+.523,z,.012,.741,.012)
        line(black,[[x-.48,h+.276,z],[x-.413,2.25,z+.178],[x-.573,1.36,z-.428],[x-.492,.039,z-.634],[x-.231,.028,z-1.283],[x+1.215,.033,z-1.625]],.0075,24)
      }else{
        tube(black,x,h,z,w,.034,w)
        for(let j of [-1,1])box(rust,x+j*w*.86,h+.073,z,.015,.169,.06)
        put(new T.ConeGeometry(1,.53,24),metal,x,h+.21,z,w*1.67,w*1.67,w*1.67)
      }
    }
    // Splintered timber and exposed reinforcement on the abandoned lee side.
    for(let i=0;i<14;i++){
      const x=17.4+r(-1.37,1.37),z=4.26+r(-1.06,1.06)
      box(i%4?wood:rust,x,.084+i*.013,z,r(.591,1.981),.065,r(.083,.244),r(-.12,.12),rand()*PI,r(-.094,.068),tint())
    }
    block(17.431,4.245,3.12,2.15,.35)
  }
  function dressing(){
    // Rubble is scattered in groups near parapet breaches. Keep all loose
    // objects below ankle height along the supply and flag routes.
    for(const [x,z,w,h] of [[-16,1.27,6.4,2],[-10,2.435,2.6,3.8],[3,1.6,4.6,2.1],[13,2.3,6.4,2.8],
      [16,11.53,5.4,4.33],[2,10,8,4.1],[-12.36,8.24,4.32,3.54],[-16,15,4.8,5.6],[9.23,17.4,3.81,3.67],[-20,37,5.3,8.61],[12.83,34.53,4.38,8.01],[28.1,6.25,5.1,11.32],[-26.44,9.25,4.71,14.9],[1.8,50.4,8.2,3.71],[21.6,44.2,12.1,4.183]]){
      for(let j=0;j<54;j++){
        const px=x+r(-w*.5,w*.5),pz=z+r(-h*.5,h*.5)
        const s=.018+.144*rand()**3
        const a=rand()*PI
        if(j%4)put(rag,j%3?wall:brick,px,s*.177,pz,s,s*.46,s*.793,.22,a,.18,tint())
        else box(brick,px,s*.18,pz,s*1.633,s*.586,s*.83,.164,a,-.23,tint())
        if(s>.063)ao(px,pz,s*2.53,s*2.1)
      }
    }
    for(const [x,z] of [[-18.06,2.356],[3.954,4.359],[15.661,10.412],[-17.113,15.862]]){
      flat(scar,x,.01,z,3.253,3.173,-PI*.5,0,rand()*PI)
      for(let i=0;i<39;i++){
        const a=rand()*PI*2,d=r(.34,1.28),px=x+cos(a)*d,pz=z+sin(a)*d,s=r(.032,.181)
        put(rag,wall,px,s*.173,pz,s,s*.52,s*.741,.338,a,.271,0x665345)
      }
    }
    for(const [x,z] of [[1.8,50.4],[27.39,42.3],[-17,44.224],[-2.35,1.97]]){
      for(let j=0;j<19;j++){
        flat(scar,x+r(-.723,.723),.009,z+r(-.708,.72),.152,.151,-PI/2,0,PI*rand())
      }
    }
  }
}
