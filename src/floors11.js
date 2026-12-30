import {valve25,standpipes25,rotorScale25} from './fittings25.js'
import * as T from '../vendor/three.module.js'
import {batches,palette,rng,texture,gradient} from './materials.js'
import {details,scans} from './props.js'
import {dressStorey} from './floors11_stores.js'
import {stairTower,STAIR_HEIGHT} from './stair12.js'
import {sortie13} from './sortie13.js'

// Each storey is a separate local collision space. The shell, texture library,
// lamp pool, window defences and paired stair cores are shared by all five.
const P=Math.PI,V=T.Vector3
const names=['','收發貨場','','軍需補給','救護轉運','通訊值房','天台轉運']
const glyphs='〇一二三四五六'
function materials(){
  const m=palette()
  m.iron=new T.MeshStandardMaterial({color:0xbeb7a7,roughness:.73,metalness:.42,normalMap:scans.patina_nor_gl,roughnessMap:scans.patina_Rough})
  m.paint=new T.MeshStandardMaterial({color:0xffffff,roughness:.8})
  m.polish=new T.MeshStandardMaterial({color:0xf4e9d7,roughness:.31,metalness:.13})
  m.twill=new T.MeshStandardMaterial({color:0xefebde,roughness:.92,normalMap:scans.twill_nor_gl,roughnessMap:scans.twill_Rough})
  m.paper=new T.MeshStandardMaterial({map:scans.ledgers,roughness:.93})
  m.rubble=new T.MeshStandardMaterial({map:scans.rubble_Diffuse,roughness:.97,normalMap:scans.rubble_nor_gl})
  m.bulb=new T.MeshBasicMaterial({color:new T.Color(5.1,3.16,1.28),toneMapped:false})
  m.halo=new T.MeshBasicMaterial({map:gradient([[0,'#ffefc6be'],[.21,'#ffc36b30'],[1,'#ea9c2b00']]),depthWrite:false,transparent:true,blending:T.AdditiveBlending,side:T.DoubleSide})
  m.ash=new T.MeshBasicMaterial({map:gradient([[0,'#ffffffbf'],[.44,'#ffffff6c'],[1,'#ffffff00']]),color:0x21180d,transparent:true,depthWrite:false})
  m.glass=new T.MeshPhysicalMaterial({color:0x779598,opacity:.29,roughness:.41,transparent:true,side:T.DoubleSide,depthWrite:false})
  m.signs=new Map()
  m.day={value:1}
  // The historical warehouse shell has seven deep window bays and thick piers.
  // Use continuous metre-space wear, not the smaller combat floor's baked grid.
  for(const name of ['floor','wall','plaster','brick']){
    const surface=m[name],old=surface.onBeforeCompile
    surface.customProgramCacheKey=()=> 'annex-'+name
    surface.onBeforeCompile=shader=>{
      old(shader)
      shader.uniforms.floorDay=m.day
      shader.uniforms.aggregate={value:scans.rubble_Diffuse}
      shader.vertexShader='varying vec3 storeP;\n'+shader.vertexShader.replace('vec3 axis=abs(wn);','storeP=wp.xyz;vec3 axis=abs(wn);')
      shader.fragmentShader='uniform float floorDay;uniform sampler2D aggregate;varying vec3 storeP;\n'+shader.fragmentShader
      shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
        vec3 P11=storeP;
        float aperture=abs(mod(P11.x+4.,8.)-4.);
        float edge11=min(P11.z,54.-P11.z);
        float scatter=exp(-max(0.,edge11)*.157)*(1.-.66*smoothstep(1.72,3.89,aperture));
        vec3 dirt11=texture2D(aggregate,(P11.xz+P11.xy*vec2(.25,.33))*.23).rgb;
        float ash11=dot(dirt11,vec3(.74,1.27,.63));
        ${name==='floor'?`
          float seam=min(abs(fract(P11.x*.5+.5)-.5),abs(fract(P11.z*.5+.5)-.5));
          diffuseColor.rgb=mix(diffuseColor.rgb*2.37,dirt11*.64,.13+.16*scatter);
          diffuseColor.rgb*=mix(.51,1.,smoothstep(.001,.005,seam))*(.85+.34*ash11);
        `:`
          float drip=texture2D(aggregate,vec2((P11.x+P11.z)*.31,P11.y*.061)).r;
          float tide=1.-smoothstep(.1,.84+.94*drip,P11.y);
          diffuseColor.rgb*=mix(.54,1.08,smoothstep(.04,.74,4.16-P11.y))*(.8+.48*drip+.27*ash11)*(1.-.39*tide);
        `}
      `).replace('#include <opaque_fragment>',`
        outgoingLight+=diffuseColor.rgb*scatter*mix(vec3(.043,.093,.161),vec3(.199,.205,.214),floorDay);
        #include <opaque_fragment>`)
    }
  }
  m.sphere=new T.SphereGeometry(1,16,9)
  m.ring=new T.TorusGeometry(1,.079,6,28)
  m.chip=new T.DodecahedronGeometry(1)
  m.roll=new T.CylinderGeometry(1,1,1,26)
  m.cushion=new T.BoxGeometry(1,1,1,7,6,7)
  const a=m.cushion.attributes.position
  for(let i=0;i<a.count;i++){
    const x=a.getX(i),y=a.getY(i),z=a.getZ(i)
    const shape=(a,b,c)=>a*(1-.16*(b*b+c*c)-.021*Math.sin(11*b+6*c))
    a.setXYZ(i,shape(x,y,z),shape(y,x,z),shape(z,x,y))
  }
  m.cushion.computeVertexNormals()
  return m
}
function region(){
  const area={bounds:[-31.37,31.37,.604,53.37],boxes:[],solids:[]}
  area.block=(x,z,w,d,top,bottom=0,kind='masonry')=>{
    const b=new T.Box3(new V(x-w*.5,bottom,z-d*.5),new V(x+w*.5,top,z+d*.5))
    b.strike=kind;area.boxes.push(b)
    if(top>.1&&bottom<1.6)area.solids.push(b)
    return b
  }
  return area
}
function kit(group,m,area,level){
  const r0=rng(98755+level*213),r=(a=0,b=1)=>a+(b-a)*r0(),pick=l=>l[Math.floor(r()*l.length)]
  const b=batches(group),{box,put,flat,tube,finish}=b
  const block=area.block,lines=[],up=new V(0,1,0),v=new V(),q=new T.Quaternion(),e=new T.Euler()
  const prop=details(group,m,put)
  const shadow=(x,z,w,d,y=.006)=>flat(m.ao,x,y,z,w,d,-P/2)
  function beam(mat,A,B,radius,col=0xffffff){
    v.set(B[0]-A[0],B[1]-A[1],B[2]-A[2])
    const len=v.length()
    if(len<.0001)return
    e.setFromQuaternion(q.setFromUnitVectors(up,v.normalize()))
    tube(mat,(A[0]+B[0])*.5,(A[1]+B[1])*.5,(A[2]+B[2])*.5,radius,len,radius,e.x,e.y,e.z,col)
  }
  function wire(A,B,sag=.27,thick=0){
    let a=A
    for(let i=1;i<=14;i++){
      const u=i/14,b=A.map((n,j)=>n+(B[j]-n)*u)
      b[1]-=sag*4*u*(1-u)
      if(thick)beam(m.iron,a,b,thick,0x282520)
      else lines.push(...a,...b)
      a=b
    }
  }
  function sign(text,x,y,z,w,h,angle=0,bg='#233533',fg='#f1daa8'){
    const key=text+bg+fg
    if(!m.signs.has(key)){
      const tex=texture(512,128,(g,W,H)=>{
        const rand=rng(1848)
        g.fillStyle=bg;g.fillRect(0,0,W,H)
        g.strokeStyle=fg;g.lineWidth=2;g.strokeRect(6,6,W-12,H-12)
        g.textAlign='center';g.textBaseline='middle'
        g.font='bold 92px KaiTi, SimSun, serif';g.fillStyle=fg
        g.fillText([...text].reverse().join(' '),256,67,466)
        for(let i=0;i<1100;i++){g.fillStyle=i%2?'#eddbbb21':'#231b1547';g.fillRect(rand()*512,rand()*128,1+rand()*6,rand()*3)}
        for(const X of [13,499])for(const Y of [13,115]){g.beginPath();g.arc(X,Y,3,0,2*P);g.fillStyle='#806a4c';g.fill()}
      },false)
      m.signs.set(key,new T.MeshLambertMaterial({map:tex}))
    }
    flat(m.signs.get(key),x,y,z,w,h,0,angle)
  }
  function lamp(x,z,y=3.21,lit=true){
    tube(m.iron,x,(4.11+y)*.5,z,.017,4.11-y,.017,0,0,0,0x393029)
    tube(m.iron,x,y+.078,z,.104,.146,.104,0,0,0,0x423e32)
    put(m.sphere,m.iron,x,y,z,.308,.081,.308,0,0,0,lit?0x405246:0x5f4532)
    put(m.sphere,lit?m.bulb:m.paint,x,y-.082,z,.065,.116,.065)
    if(lit)for(const a of [0,P*.5])flat(m.halo,x,y-.134,z,1.69,1.45,0,a)
  }
  function sand(x,z,n,rows,y=.111){
    for(let j=0;j<rows;j++)for(let i=0;i<n;i++)prop.sack(x+(i+.5-n*.5)*.894+(j%2-.5)*.158,y+j*.207,z+r(-.027,.027),.98,.264,r(-.043,.043),r(-.081,.081),r(-.04,.04),pick([0xceb992,0x9c8b72,0xac9c80,0xd8cab0]))
  }
  function end(){
    finish()
    if(lines.length){
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(lines,3))
      group.add(new T.LineSegments(g,new T.LineBasicMaterial({color:0x211e18})))
    }
    prop.update(new V(0,1.6,27),'low')
    return (cam,quality)=>prop.update(cam,quality)
  }
  return {m,group,level,block,shadow,beam,wire,sign,lamp,sand,end,r,pick,prop,...b}
}
function structural(K,closed){
  const {box,put,tube,flat,block,shadow,beam,wire,lamp,sand,sign,m,r,pick}=K
  // Openings in the slab leave the down flights visible from each landing.
  for(const [x,z,w,d] of [[0,11,64,22],[0,43,64,22],[0,27,52,10]]){
    box(m.floor,x,-.134,z,w,.26,d)
    box(m.wall,x,4.305,z,w,.27,d,0,0,0,0x9e9a90)
    block(x,z,w,d,0,-.24);block(x,z,w,d,4.54,4.17)
  }
  for(const x of [-28,-20,-12,-4,4,12,20,28]){
    if(Math.abs(x)>26)for(const z of [11,43])box(m.wall,x,3.936,z,.48,.49,22,0,0,0,0xbab2a7)
    else box(m.wall,x,3.936,27,.48,.49,54,0,0,0,0xbab2a7)
    for(const z of [5,13,21,33,41,49]){
      box(m.plaster,x,2.08,z,.68,4.16,.68)
      box(m.wall,x,3.648,z,1.081,.28,1.081)
      box(m.wall,x,.474,z,.715,.95,.715,0,0,0,0x646b61)
      box(m.wall,x,.943,z,.725,.079,.725,0,0,0,0x984634)
      box(m.wall,x,.118,z,.869,.237,.869)
      for(const a of [-1,1]){
        box(m.iron,x+.331*a,.44,z,.077,.81,.746,0,0,0,0x604d38)
        for(const b of [-1,1])box(m.iron,x+.325*a,.47,z+.352*b,.101,.821,.066,0,0,0,0x5d5242)
      }
      block(x,z,.836,.836,4.13);shadow(x,z,3.1,3.1)
    }
  }
  for(const z of [5,13,21,33,41,49]){
    box(m.wall,0,3.979,z,64,.38,.46)
    for(const k of [-1,1]){
      tube(m.rust,0,3.703,z+.48*k,.049,63.77,.049,0,0,P/2,k>0?0xb88164:0x929292)
      for(let x=-30;x<=30;x+=4){
        tube(m.iron,x,3.703,z+.48*k,.069,.142,.069,0,0,P/2,0x624832)
        box(m.metal,x,3.898,z+.48*k,.036,.44,.044)
      }
    }
    for(let x=-24;x<=24;x+=8){
      if((x+z)%3===0)continue
      lamp(x,z-1.78,r(3.08,3.41),r()>.32)
      wire([x,4.118,z-1.78],[x+8,4.12,z-1.78],r(.12,.49),.009)
    }
  }
  for(const side of [-1,1]){
    const X=side*32
    for(let z=2.25;z<54;z+=4.5){
      if(z>22&&z<32)continue
      const end=z===20.25||z===33.75
      const Z=end?(z<27?20:34):z,D=end?4:4.5
      box(m.brick,X,2.11,Z,.58,4.22,D,0,0,0,0xb4a294)
      box(m.wall,X,.46,Z,.66,.92,D,0,0,0,0x6b6c64)
      if(z>19&&z<35)continue
      for(let i=0;i<7;i++)box(m.iron,X-side*.315,3.08+i*.078,z,.091,.069,2.43,0,0,.11,0x473c31)
      for(const j of [-1,1])box(m.iron,X-side*.359,3.33,z+j*1.21,.095,.68,.051)
    }
    for(const z of [11,43])block(X,z,.61,22,4.25)
    const valve=valve25()
    for(const z of standpipes25){
      const x=X-side*.47
      for(let j=0;j<21;j++)tube(m.rust,x,.1+.2*j,z,.083,.201,.083)
      for(const y of [.29,.92,1.87,3.19]){
         tube(m.iron,x,y,z,.109,.108,.109)
         tube(m.rust,x,y+.041,z,.113,.011,.113)
         tube(m.rust,x,y-.041,z,.113,.011,.113)
      }
      put(valve.geometry,valve.material,side*31.423,1.44,z,...rotorScale25,0,side<0?P:0,0,0xffffff)
    }
  }
  for(const z of [0,54]){
    const s=z? -1:1
    for(const x of [-30.73,30.73]){
      box(m.brick,x,2.08,z,2.58,4.16,.61)
      block(x,z,2.58,.61,4.16)
    }
    for(let x=-28;x<=28;x+=8){
      box(m.plaster,x,2.08,z,2.91,4.16,.61,0,0,0,pick([0xc9b9a8,0xdbd6c5,0xd2c7bd]))
      block(x,z,2.91,.61,4.16)
    }
    // A half-bay offset aligns the street-facing embrasures with the lanes.
    for(let x=-24;x<=24;x+=8){
      const {box,block,shadow,sand,r,m}=!z&&(x===0||x===-16)?closed:K
      if(z)box(m.brick,x,.351,z,5.11,.71,.573)
      else{
        box(m.brick,x,.078,z,5.11,.16,.526)
        for(const side of [-1,1]){
          box(m.brick,x+1.831*side,.358,z,1.447,.716,.561)
          box(m.wall,x+1.831*side,.757,z,1.447,.106,.673)
          block(x+1.831*side,z,1.447,.634,.93)
        }
      }
      box(m.wall,x,3.653,z,5.11,1.04,.61)
      if(z)box(m.wall,x,.742,z,5.28,.126,.78)
      else box(m.wall,x,.179,z,2.21,.044,.55)
      for(let j=-2;j<=2;j++){
        box(m.iron,x+j*.95,2.801,z,.032,.65,.059)
        if(r()>.39)box(m.glass,x+j*.95-.438,2.801,z,.851,.591,.01)
      }
      box(m.iron,x,2.493,z,5.19,.055,.069)
      for(let j of [-1,1]){
        const xx=x+2.293*j
        box(m.iron,xx,1.83,z+s*.07,.056,2.21,.081)
        for(let k=0;k<9;k++)box(m.brick,xx,1.011+k*.182,z,.367+r()*.182,.174,.57,0,0,r(-.04,.04))
      }
      block(x,z,5.11,.63,z?.92:.201);block(x,z,5.11,.61,4.17,3.1)
      if(!z){
        for(const side of [-1,1])sand(x+1.693*side,z+.058,1,1,.908)
        for(const j of [-1,1]){
          sand(x+j*1.966,z+.037,1,6,1.129)
          block(x+j*1.966,z,.91,.54,2.25)
        }
      }
      shadow(x,z,7.14,1.82)
    }
  }
  for(let i=0;i<610;i++){
    const x=r(-31.3,31.3),z=i%4===0?r(1,52.5):r(.6,6),d=.024+r()**4*.143
    if(Math.abs(x)>25.8&&z>21.8&&z<32.2)continue
    if(i%7===0)tube(m.gold,x,.019,z,.011,.063,.011,P*.5,0,r(-P,P))
    else put(m.chip,m.rubble,x,.013,z,d,d*.46,d*.91,r(-.29,.29),r(-P,P),r(-.27,.27))
  }
  for(let i=0;i<33;i++){
    const x=r(-25.9,25.9),z=r(.3,53.7)
    flat(m.ash,x,.004,z,r(1,4),r(.55,1.36),-P/2,0,r(0,P))
  }
}

export function floors11(scene,outsideBoxes=[]){
  const root=new T.Group(),shared=new T.Group(),upper=new T.Group(),areas={},layers={},m=materials()
  root.name='货栈 · 分层交通';root.visible=false;scene.add(root);root.add(shared,upper)
  const area=region(),a=kit(shared,m,area,0),upperArea=region(),closed=kit(upper,m,upperArea,0)
  structural(a,closed)
  const upperLOD=closed.end()
  const sharedLOD=a.end()
  const stairs=stairTower(root,kit,m,shared)
  const lights=Array.from({length:6},()=>{
    const lamp=new T.PointLight(0xffb164,9,9.6,1.82)
    root.add(lamp)
    return lamp
  })
  for(const n of [1,3,4,5,6]){
    const areaN=areas[n]=region(),group=new T.Group()
    areaN.boxes.push(...area.boxes);areaN.solids.push(...area.solids)
    if(n!==1){areaN.boxes.push(...upperArea.boxes);areaN.solids.push(...upperArea.solids)}
    group.name=glyphs[n]+'層 · '+names[n];group.visible=false;root.add(group)
    const k=kit(group,m,areaN,n)
    const accent=[0,0xb37546,0,0x72863e,0xb73e31,0x416b78,0x866343][n]
    const number=n===6?'上層轉運廊':'第'+glyphs[n]+'層'
    for(const s of [-1,1]){
      for(const x of [-20,-4,12,20])for(const z of [5,21,33,49]){
        k.box(m.paint,x,1.31,z,.692,.126,.692,0,0,0,accent)
        k.sign(number,x,2.169,z+.347*s,.611,.218,s===1?0:P)
      }
    }
    for(const x of [-23,-8,0,8,23])k.lamp(x,27.034,3.189)
    const revise=dressStorey(k)
    const lod=k.end()
    layers[n]={group,lod,revise}
    stairs.attach(n,areaN,group)
  }
  const forecourt=sortie13(scene,layers[1].group,areas[1],outsideBoxes,m,kit)
  let current=0
  function set(index){
    if(current===index)return
    if(layers[current])layers[current].group.visible=false
    current=index>=1&&index<=7?index:0
    root.visible=!!current
    shared.visible=!!layers[current]
    upper.visible=shared.visible&&current!==1
    if(current===1)forecourt.refresh()
    if(layers[current])layers[current].group.visible=true
    for(const light of lights)light.visible=!!layers[current]
    stairs.set(current)
  }
  function update(dt,time,night,cam,event){
    if(!current)return
    m.day.value=night?0:1
    stairs.update(cam)
    if(!layers[current])return
    layers[current].revise?.(event,time)
    if(cam){
      sharedLOD(cam,'low');layers[current].lod(cam,'low')
      if(current===1)forecourt.update(cam,time,night)
      else upperLOD(cam,'low')
      const key=current===4||current===6?16:-16
      const points=[[key+(current===4?1.01:-1.239),1.31,25.51],[23,2.79,27],[-23,2.79,27],[0,2.91,27],
        [current===1?0:-key,current===1?1.35:1.38,current===1?50.6:25.64],[cam.x,2.89,cam.z]]
      const landing=Math.abs(cam.x)>19&&Math.abs(cam.z-27)<9
      if(landing){
        const s=cam.x<0?-1:1
        const dz=(cam.z<27&&current<7)||current===1?0:-STAIR_HEIGHT
        points[4]=[23*s,2.78+(dz?dz:STAIR_HEIGHT),27]
        points[5][1]=cam.y+1.22
      }
      for(let i=0;i<lights.length;i++){
        const l=lights[i]
        l.position.fromArray(points[i])
        l.color.set(i===5?0x9cb7c9:current===4&&i===0?0xffdfa0:0xffb66a)
        l.intensity=(night?1.17:1)*(i===5?1.43:i===0?4.77:i===4?5.05:11.82)*(.99+.023*Math.sin(14*time+i))
      }
    }
  }
  return {set,update,areas,lights,attach:stairs.attach,skin15:{shared,upper,layers,forecourt,m}}
}
