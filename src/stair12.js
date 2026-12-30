import * as T from '../vendor/three.module.js'

export const STAIR_HEIGHT=4.15
const H=STAIR_HEIGHT,MID=H/2,START=26,END=29.56,N=12
const P=Math.PI,RUN=(END-START)/N,RISE=MID/N
const titles=['','收發貨場','北面守備','軍需補給','救護轉運','通訊值房','上層轉運廊','天台守備']
const tags=['','第一層','第二層','第三層','第四層','第五層','轉運廊','天台']
const ink=['','#77422a','#433c2b','#444928','#872f22','#254753','#644329','#4e493d']

// Position belongs to the current storey until a sweep crosses the middle
// of the switchback. nextY uses the new reference plane. Both give exactly
// the same absolute elevation, even when walking backwards across the seam.
export function stairSample(floor,x,z,previousZ=z){
  const X=Math.abs(x),side=x<0?-1:1
  const landing=X>=END
  let delta=0
  if(floor>=1&&floor<=7&&X>=START&&X<=32&&z>=22&&z<=32){
    if(landing){
      if(previousZ<27&&z>=27&&floor<7)delta=1
      else if(previousZ>=27&&z<27&&floor>1)delta=-1
    }
    const next=floor+delta,dir=z<27?1:-1
    if((dir>0?next<7:next>1)&&(landing||Math.abs(z-27)>=1.28)){
      const u=landing?1:(X-START)/(END-START)
      const nextY=dir*MID*u
      return {active:true,landing,side,y:nextY+delta*H,nextY,delta,next,
        progress:dir>0?u*.5:1-u*.5,lower:dir>0?next:next-1}
    }
  }
  return {active:false,landing:false,side:0,y:0,nextY:0,delta:0,next:floor,progress:0,lower:floor}
}

// Monotone sloped foot surface over 12 physical stair treads. Reserve
// normal collision for walls and guards. Including the treads in the
// cylinder sweeps would catch the player on every individual riser.
export function stairColliders(floor,zone){
  function put(x,z,w,d,y0,y1,mode='wall',kind='masonry'){
    const b=new T.Box3(new T.Vector3(x-w/2,y0,z-d/2),new T.Vector3(x+w/2,y1,z+d/2))
    b.strike=kind;b.stair=true
    if(mode==='trace')b.rayOnly=true
    if(mode!=='guard')zone.boxes.push(b)
    if(mode!=='trace')zone.solids.push(b)
  }
  for(const s of [-1,1]){
    // Walls extend above and below the active level so a jump on a landing
    // cannot bypass a divider during the instant its local height flips.
    for(const z of [22.15,31.85])put(s*29,z,6,.30,-H,H+2.45)
    put(s*31.86,27,.34,10,-H,H+2.45)
    put(s*27.78,27,3.56,2.56,-H,H+2.45)
    for(const z of [22.41,25.59,28.41,31.59])put(s*27.78,z,3.56,.12,-H,H+2.45,'guard')
    if(floor===1||floor===7)put(s*26.08,floor===1?30:24,.17,3.46,-.13,3.22)
    if(floor===1)put(s*29,27,6,10,-.23,0,'trace')
    if(floor===7)put(s*29,27,6.18,10.2,3.74,3.95,'trace')
    for(const z of [24,30])put(s*26.08,z,.24,3.47,3.16,H,'trace')
    for(const base of [-H,0]){
      if(base<0?floor===1:floor===7)continue
      put(s*30.64,27,2.16,9.45,base+MID-.225,base+MID,'trace')
      for(const z of [24,30])for(let i=0;i<N;i++){
        const x=s*(START+(i+.5)*RUN),y=base+(z===24?RISE*(i+1):H-i*RISE)
        put(x,z,RUN+.002,3.44,y-.345,y,'trace')
        if(i%2===0)for(const side of [-1,1]){
          put(x,z+1.59*side,.048,.048,y,y+.937,'trace','metal')
        }
      }
    }
  }
}

// All stair parts are authored in metres. The north flight leaves the
// lower hall; the south flight deposits the player in the upper hall.
function span(k,s){
  const {m,box,beam,tube,put,flat}=k
  const rail=0x5d4934,steel=0x3a3830
  for(const z of [24,30]){
    const up=z===24
    const top=i=>up?RISE*(i+1):H-i*RISE
    const line=(u,h,d)=>[s*(START+u*(END-START)),(up?u*MID:H-u*MID)+h,z+d]
    for(let i=0;i<N;i++){
      const x=s*(START+(i+.5)*RUN),y=top(i)
      box(m.wall,x,y-.173,z,RUN+.003,.346,3.44,0,0,0,i%2?0xb5aa98:0xc9bca7)
      const toe=x-(up?1:-1)*s*(RUN/2-.018)
      box(m.iron,toe,y+.003,z,.046,.012,3.428,0,0,0,0x594733)
      box(m.iron,toe,y+.01,z,.02,.004,3.381,0,0,0,0xc9ac74)
      for(const d of [-1,1]){
        if(i%2===0){
          tube(m.iron,x,y+.443,z+1.59*d,.028,.892,.028,0,0,0,steel)
          tube(m.iron,x,y+.027,z+1.59*d,.057,.055,.057,0,0,0,steel)
        }
        // Small raised screw heads and grime where the tread meets the
        // skirting. Leave the high-traffic strip slightly cleaner.
        tube(m.iron,toe,y+.015,z+.77*d,.012,.006,.012,0,0,0,steel)
        flat(m.ash,x,y+.003,z+1.461*d,.297,.52,-P/2)
        box(m.wall,x,y+.033,z+1.661*d,RUN+.006,.091,.121,0,0,0,0x514d40)
      }
    }
    // The continuous underside is visible to a player walking up from
    // the level below. A thin sloping slab covers the exposed risers.
    const angle=Math.atan2(MID,END-START)*s*(up?1:-1)
    box(m.wall,27.78*s,(up?.5:1.5)*MID-.245,z,Math.hypot(MID,END-START),.139,3.426,0,0,angle,0x998c72)
    for(const d of [-1,1]){
      for(const h of [.472,.961]){
        const a=line(.017,h,d*1.59),b=line(.986,h,d*1.59)
        beam(m.iron,a,b,h>.6?.046:.019,h>.6?rail:steel)
        if(h>.6)for(const p of [a,b])put(m.sphere,m.iron,...p,.048,.048,.048,0,0,0,rail)
      }
      box(m.iron,s*26.018,1.556,z+d*1.697,.12,3.112,.088,0,0,0,steel)
    }
    box(m.wall,s*26.11,3.655,z,.32,.99,3.48,0,0,0,0xada490)
    box(m.iron,s*25.962,3.161,z,.156,.121,3.52,0,0,0,steel)
  }
  box(m.wall,s*30.64,MID-.122,27,2.164,.239,9.451,0,0,0,0xb3a991)
  box(m.floor,s*30.64,MID-.024,27,2.166,.048,9.447)
  for(const z of [22.4,31.6]){
    beam(m.iron,[s*29.51,MID+.945,z],[s*31.57,MID+.945,z],.043,rail)
    for(const x of [29.64,30.47,31.46])tube(m.iron,s*x,MID+.464,z,.026,.954,.026,0,0,0,steel)
  }
  for(const z of [22.63,26.95,31.39])tube(m.iron,s*31.531,MID+.452,z,.026,.951,.026,0,0,0,steel)
  beam(m.iron,[s*31.53,MID+.944,22.4],[s*31.53,MID+.944,31.6],.045,rail)
  for(const z of [22.62,26.96,31.37])for(let j=0;j<2;j++){
    const x=31.182+.091*j
    flat(m.ash,x*s,MID+.005,z,1.144,.812,-P/2)
  }
}

function shell(k,s,roof){
  const {m,box,tube,put,flat,beam}=k
  const h=roof?3.75:H
  const a=-s*P/2
  for(const z of [22.15,31.85]){
    const d=z<27?1:-1
    box(m.plaster,s*29,h*.5,z,6,h,.30)
    box(m.iron,s*26,.98,z,.066,1.96,.316,0,0,0,0x484336)
    for(const y of [1.42,3.1]){
      box(m.wall,s*29,y,z-d*.151,6,.09,.039,0,0,0,0x857660)
    }
  }
  box(m.brick,s*31.86,h*.5,27,.34,h,9.41,0,0,0,0xbba387)
  box(m.plaster,s*27.78,h*.5,27,3.56,h,2.56)
  box(m.wall,s*27.78,.552,27,3.58,1.104,2.596,0,0,0,0x73644c)
  box(m.iron,s*27.78,1.159,27,3.586,.071,2.596,0,0,0,0x4d4437)
  box(m.iron,s*25.972,1.558,27,.064,3.116,2.52,0,0,0,0x524739)
  for(const z of [22.91,30.98]){
    tube(m.iron,s*31.557,h*.5,z,.082,h,.082,0,0,0,0x4f463a)
    for(let j=0;j<3;j++)tube(m.iron,s*31.557,h*(.04+j*.434),z,.106,.09,.106,0,0,0,0x625343)
  }
  for(const z of [24,30]){
    // Flush frames in the upper storey admit the last flight from below.
    if(roof){
      box(m.wall,s*26.11,3.455,z,.32,.59,3.48)
      box(m.iron,s*25.962,3.161,z,.156,.121,3.52,0,0,0,0x373228)
      for(const d of [-1,1])box(m.iron,s*26.018,1.556,z+d*1.697,.12,3.112,.088,0,0,0,0x373228)
    }
    for(const d of [-1,1])box(m.iron,s*26.02,.964,z+1.692*d,.112,.089,.153,0,0,0,0xcaa97b)
  }
  if(!roof){
    // The bulkhead lamp and its conduit stay on the half-level, out of
    // the player's eye line when the local vertical origin changes.
    box(m.iron,s*31.611,3.743,27,.138,.547,.354,0,0,0,0x453722)
    put(m.sphere,m.bulb,s*31.494,3.739,27,.102,.173,.113)
    for(const z of [26.919,27,27.081])tube(m.iron,s*31.396,3.739,z,.009,.408,.009,0,0,0,0x382719)
    for(const y of [3.65,3.825])beam(m.iron,[s*31.393,y,26.85],[s*31.393,y,27.15],.009,0x382719)
    flat(m.halo,31.31*s,3.739,27,2.63,2.63,0,a)
    for(const z of [24.94,29.06])tube(m.iron,s*31.645,3.79,z,.024,3.87,.024,P/2,0,0,0x302c24)
  }else{
    box(m.wall,s*29,3.851,27,6.34,.22,10.32,0,0,0,0xada698)
    box(m.iron,s*29,3.996,27,6.37,.084,10.36,0,0,0,0x53534a)
    for(let j=0;j<7;j++)box(m.iron,s*(26+j),4.06,27,.049,.086,10.31,0,0,0,0x433f38)
    for(const z of [22.3,31.7])box(m.wall,s*29,3.452,z,6,.65,.28)
    tube(m.iron,s*30.504,3.449,27,.023,.6,.023)
    put(m.sphere,m.bulb,s*30.504,3.157,27,.084,.138,.084)
  }
}

function placards(k,n,s){
  const {m,box,sign}=k,a=-s*P/2
  sign(tags[n],s*25.93,2.271,27,2,.63,a,ink[n])
  sign(titles[n],s*25.93,1.66,27,1.82,.449,a)
  sign(s<0?'西梯':'東梯',s*25.917,3.522,27,2.36,.566,a)
  for(const z of [24,30]){
    const up=z===24,other=n+(up?1:-1),closed=other<1||other>7
    sign(closed?'封閉':(up?'上行':'下行')+tags[other],s*25.919,3.503,z,2.314,.456,a,up?'#294632':'#693b28')
    if(closed){
      box(m.wood,26.08*s,1.59,z,.161,3.207,3.443)
      for(const j of [-1,1])box(m.wood,25.97*s,1.57,z,.084,.155,4.18,j*.717,0,0,0xbd9368)
    }
  }
  if(n<7){
    // Directions seen from the two runs, on opposite sides of the turn.
    sign('上行'+tags[n+1],s*31.662,MID+1.388,24,1.953,.44,a,'#294632')
    sign('下行'+tags[n],s*31.662,MID+1.388,30,1.953,.44,a,'#693b28')
    sign(tags[n+1],s*29.597,3.611,27,1.648,.481,-a,ink[n+1])
    for(const z of [24,30]){
      const forward=z<27,dir=forward?1:-1
      for(const i of [-1,1])box(m.paint,s*31.672,MID+1.087+i*.076,z,.019,.044,.353,i*dir*.488,0,0,0xc9b68a)
    }
  }
}

// Keep real instanced parts from the nearest bays, with their original
// geometry, pigments and transforms. Never duplicate characters, lights,
// physics objects or the full neighbouring floor in a stairwell preview.
function nearby(source,side){
  const out=new T.Group(),matrix=new T.Matrix4(),world=new T.Matrix4()
  const b=new T.Box3(),col=new T.Color()
  source.updateWorldMatrix(true,true)
  const inv=source.matrixWorld.clone().invert()
  source.traverse(o=>{
    if(!o.isInstancedMesh||!o.visible||o.isSkinnedMesh||Array.isArray(o.material))return
    const geo=o.geometry
    if(!geo.attributes.position||geo.attributes.position.count>2100)return
    if(!geo.boundingBox)geo.computeBoundingBox()
    world.multiplyMatrices(inv,o.matrixWorld)
    const kept=[]
    for(let i=0;i<o.count;i++){
      o.getMatrixAt(i,matrix)
      matrix.premultiply(world)
      const p=matrix.elements
      if(Math.abs(p[0])+Math.abs(p[5])+Math.abs(p[10])<.122)continue
      b.copy(geo.boundingBox).applyMatrix4(matrix)
      if((side===1?b.max.x:-b.min.x)<12.8||b.max.z<12||b.min.z>42||b.max.y<-.4||b.min.y>4.2)continue
      // Slabs above the neighbouring hall touch the active floor. Do not
      // let their *top* faces bleed into a lobby when we look downstairs.
      if(b.min.y>4.08&&b.max.y>4.2)continue
      if(b.max.x-b.min.x+b.max.y-b.min.y+b.max.z-b.min.z<.26)continue
      kept.push(i)
    }
    if(!kept.length)return
    const part=new T.InstancedMesh(geo,o.material,kept.length)
    for(let i=0;i<kept.length;i++){
      o.getMatrixAt(kept[i],matrix)
      part.setMatrixAt(i,matrix.premultiply(world))
      if(o.instanceColor){o.getColorAt(kept[i],col);part.setColorAt(i,col)}
    }
    part.castShadow=false;part.receiveShadow=o.receiveShadow
    out.add(part)
  })
  return out
}

export function stairTower(root,kit,m,shared){
  const tower=new T.Group(),slots=[],links={},views={}
  tower.name='東西梯間 · 折返平台';root.add(tower)
  const obscure=new T.MeshBasicMaterial({color:0x171919})
  function build(name,draw){
    const g=new T.Group(),k=kit(g,m,{block(){}},0)
    g.name=name;draw(k);k.finish()
    return g
  }
  for(const s of [-1,1]){
    const flight=build('承重梯段',k=>{shell(k,s,false);span(k,s)})
    const terminal=build('天台梯房',k=>shell(k,s,true))
    const first=build('首層地坪',k=>k.box(m.floor,s*29,-.134,27,6,.26,10))
    const spanCopies=[flight,flight.clone(),flight.clone()]
    const signs=Array.from({length:7},(_,i)=>build('梯間標識',k=>placards(k,i+1,s)))
    tower.add(...spanCopies,terminal,first,...signs)
    const bay=nearby(shared,s)
    const back=build('鄰層遠景遮擋',k=>{
      k.box(obscure,s*10.96,1.98,27,.06,4.17,33)
      for(const z of [10.54,43.46])k.box(obscure,s*21.52,1.98,z,21.17,4.17,.08)
    })
    tower.add(bay,back)
    slots.push({s,bay,back,spanCopies,signs,first,terminal})
  }
  function attach(n,zone,group){
    if(!zone||!group||links[n]===zone)return
    links[n]=zone
    stairColliders(n,zone)
    views[n]={}
    for(const {s} of slots){
      const g=nearby(group,s)
      g.name='鄰層 · '+tags[n];g.visible=false;tower.add(g);views[n][s]=g
    }
  }
  let level=0,shown=null
  function resetView(){
    if(shown)shown.visible=false
    shown=null
    for(const {bay,back} of slots)bay.visible=back.visible=false
  }
  function set(n){
    level=n;resetView()
    tower.visible=n>0&&n<=7
    if(!tower.visible)return
    for(const {spanCopies,signs,first,terminal} of slots){
      for(let i=0;i<3;i++){
        const l=n-1+i,g=spanCopies[i]
        g.position.y=(l-n)*H;g.visible=l>0&&l<7&&i!==2
      }
      first.visible=n===1
      terminal.position.y=(7-n)*H;terminal.visible=n===7
      for(let j=0;j<7;j++){
        const l=j+1,g=signs[j]
        g.position.y=(l-n)*H;g.visible=l===n||l===n-1
      }
    }
  }
  function update(cam){
    if(!cam||!level)return
    const X=Math.abs(cam.x),s=cam.x<0?-1:1
    // The return wall occludes the other hall until the player reaches
    // the half-landing. Keep expensive lobby props culled on straight runs.
    const near=X>=END-.34&&Math.abs(cam.z-27)<2.97
    const target=near?level+(cam.z<27?1:-1):0
    const preview=views[target]?.[s]||null
    if(shown!==preview){
      resetView()
      if(preview){
        shown=preview
        const {bay,back}=slots[s<0?0:1]
        shown.position.y=bay.position.y=back.position.y=(target-level)*H
        shown.visible=true
        bay.visible=target!==2&&target!==7
        back.visible=target!==7
      }
    }
    for(const slot of slots){
      // A long sightline through the transom can see the soffit of the
      // flight above before entering the stair tower. Keep it in range.
      const upper=X>12&&cam.z>15&&cam.z<39&&slot.s===s
      slot.spanCopies[2].visible=upper&&level<6
      slot.terminal.visible=level===7||(upper&&level===6)
      if(level<7)slot.signs[level].visible=upper
    }
  }
  return {set,attach,update}
}
