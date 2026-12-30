// Warehouse address space: a vertical stack of six structural bays between
// seven walking surfaces. Units are metres and seconds. Tuned game model,
// not structural engineering data. The stress exercise changes only the
// imposed load; both modes use the same failure, impact and contact solver.
const {abs,min,max,sin,cos,round,hypot}=Math
export const H16=4.15
export const gridX16=[-32,-28,-20,-12,-4,4,12,20,28,32]
export const gridZ16=[0,5,13,21,33,41,49,54]
const nx=9,nz=7,count=nx*nz,levels=6,H=H16
const clamp=(x,a,b)=>max(a,min(b,x))
const key=(i,j,f)=>i+j*nx+count*(f-1)
const fix=t=>Math.round(t*1e5)/1e5
const noise=i=>.5+.5*sin(i*771.513+.817)
const X=gridX16,Z=gridZ16
const find=(a,x)=>{let i=0;while(i<a.length-2&&x>=a[i+1])i++;return i}
const joint=(x,z,f)=>round(x*10)+1024*(round(z*10)+1024*f)

export function bays16(protect,onFail,onLand){
  let running=false,demo=false,clock=0,cycle=0,falling=0,settled=0,contacts=0,carry=0,stress=0
  let releaseClock=0,maxEnergy=0,lastCrash=-2,changed=false
  const bays=[],joints=new Map(),moving=new Set(),changedCells=new Set(),opening=[],collapsed=[],floors=new Uint16Array(7)
  const at=(i,j,f)=>i<0||i>=nx||j<0||j>=nz||f<=0||f>levels?null:bays[key(i,j,f)]
  const address=(x,z,f)=>at(find(X,x),find(Z,z),f)
  function column(x,z,f){
    const id=joint(x,z,f)
    let c=joints.get(id)
    if(!c){c={x,z,f,id,loss:0,bays:[]};joints.set(id,c)}
    return c
  }
  for(let f=1;f<=levels;f++)for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
    const id=key(i,j,f),x=(X[i]+X[i+1])*.5,z=(Z[j]+Z[j+1])*.5,w=X[i+1]-X[i],d=Z[j+1]-Z[j]
    const corners=[column(X[i],Z[j],f),column(X[i+1],Z[j],f),column(X[i],Z[j+1],f),column(X[i+1],Z[j+1],f)]
    const c={id,i,j,f,x,z,w,d,top:f*H,corners,weight:w*d/64,
      capacity:.926+.18*noise(id+19),depth:.43+.269*noise(id+617),phase:noise(id+329)*6.28,
      dx:0,dz:0,rx:0,rz:0,offX:0,offZ:0,vx:0,vz:0,wx:0,wz:0,y:0,vy:0,age:0,fatigue:0,strain:0,state:0}
    bays.push(c)
    for(const b of corners)b.bays.push(c)
  }
  for(const c of bays){
    const {i,j,f}=c
    c.down=at(i,j,f-1);c.up=at(i,j,f+1)
    c.adj=[at(i-1,j,f),at(i+1,j,f),at(i,j-1,f),at(i,j+1,f)].filter(Boolean)
    // A fire stair and the rear wards retain a narrow load path. These
    // exceptions apply only to the playable story and never to the model test.
    c.protected=protect(f,c.x,c.z)||protect(f+1,c.x,c.z)||
      (Math.abs(c.x)>=24&&c.j===3)||(c.f<=2&&c.i===2&&c.j===2)
  }
  // Accumulate the first moment of a local loss of support. A hit on
  // the east edge creates a different pivot from one on the west edge.
  function moment(c,x,z,k){
    if(c.state||!demo&&c.protected)return
    c.offX=clamp(c.offX+clamp((x-c.x)*2/c.w,-1,1)*k,-1.36,1.36)
    c.offZ=clamp(c.offZ+clamp((z-c.z)*2/c.d,-1,1)*k,-1.36,1.36)
  }
  function damage(f,x,z,power=1){
    if(f<1||f>6||!Number.isFinite(x+z+power))return
    let nearest=null,best=Infinity
    const cell=address(x,z,f)
    for(const c of cell.corners){
      const v=hypot(x-c.x,z-c.z)
      if(v<best){best=v;nearest=c}
    }
    if(best>3.97||!nearest)return
    const old=nearest.loss
    nearest.loss=clamp(nearest.loss+power,0,1)
    for(const c of nearest.bays){
       moment(c,x,z,.287*(nearest.loss-old))
       c.strain=max(c.strain,.03*power)
    }
    running=true;releaseClock=clock
  }
  function pulse(f,x,z,power){
    if(f<1||f>6||!Number.isFinite(x+z+power)||power<=0)return
    const c=address(x,z,f)
    if(!c||c.state||!demo&&c.protected)return
    moment(c,x,z,power*1.543)
    c.fatigue=min(1.25,c.fatigue+power)
    running=true;releaseClock=clock
  }
  function fail(c){
    if(c.state||!demo&&c.protected)return
    const [sw,se,nw,ne]=c.corners.map(q=>q.loss)
    c.gx=.65*(se+ne-sw-nw)+.23*cos(c.phase)
    c.gz=.65*(sw+se-nw-ne)+.24*sin(c.phase)+(c.j===0?.34:0)
    c.state=1;c.age=0;c.vy=-.14-.35*noise(c.id);c.y=0
    const inv=1/max(.73,Math.sqrt(c.weight))
    c.vx=(c.gx*.29+.17*c.offX)*inv
    c.vz=(-c.gz*.312+.18*c.offZ)*inv
    c.wx=(-.16*c.gz+.451*c.offZ+.06*sin(c.phase))*inv
    c.wz=(-.169*c.gx-.469*c.offX+.051*cos(c.phase))*inv
    moving.add(c);collapsed.push(c);falling++
    if(demo)changedCells.add(c)
    floors[c.f]++
    changed=true;releaseClock=clock
    if(!demo)opening.push({kind:'span',floor:c.f+1,x:c.x,z:c.z,y:0,rx:c.w*.44,rz:c.d*.435,r:1.3,seed:9351+c.id})
    onFail(c,demo,clock)
  }
  function fatigue(h){
    let idle=true
    const load=demo?clamp((clock-.54)*.076,.0,1.32):0
    stress=load
    for(const c of bays){
      if(c.state||!demo&&c.protected)continue
      const a=c.corners
      const b0=a[0].loss,b1=a[1].loss,b2=a[2].loss,b3=a[3].loss
      const gone=b0+b1+b2+b3
      const paired=max(min(b0,b1),min(b2,b3),min(b0,b2),min(b1,b3))
      const below=c.down
      const undermined=below?.state?clamp((below.age-.018)*2.62,0,1.23):0
      let damaged=0
      for(const q of c.adj)if(q.state)damaged+=min(1,q.age*2)
      // Shearing one column leaves a cantilever. Two adjacent bearings cut
      // the tensile load path. A broken bay transfers part of its load to its
      // neighbours and progressively removes support from the floors above.
      const concentration=demo?.59/(1+.0021*c.x*c.x+.0034*c.z*c.z):0
      const pressure=demo?load*(.96+concentration+.054*(7-c.f)):0
      const share=damaged*(demo?.145:.095)
      const strain=.29*gone+.664*paired+undermined+c.fatigue+share+pressure
      if(strain>c.capacity){
        idle=false
        c.strain+=h*(1.72+5.94*(strain-c.capacity))
        if(c.strain>=1)fail(c)
      }else if(c.strain>0)c.strain=max(0,c.strain-h*.12)
    }
    if(idle&&!moving.size&&(!demo||settled===bays.length)&&clock-releaseClock>.75)running=false
  }
  function fall(h){
    // The surface directly below each bay is mobile too. Collisions transfer
    // momentum to that floor; it may survive an isolated hit, but a second
    // falling level striking an already overloaded span can punch through.
    for(const c of moving){
      if(demo)changedCells.add(c)
      c.age+=h
      c.vy-=9.81*h
      c.y+=c.vy*h
      const low=c.down,base=low?low.top+low.y:0
      // Lateral and angular momentum persist through free fall. Use the
      // earliest of the four tilted corner contacts with the moving bay
      // below. A first edge strike brakes the spin before the slab seats.
      c.dx=clamp(c.dx+h*c.vx,-c.w*.192,c.w*.192)
      c.dz=clamp(c.dz+h*c.vz,-c.d*.199,c.d*.199)
      c.rx=clamp(c.rx+h*c.wx,-.347,.347)
      c.rz=clamp(c.rz+h*c.wz,-.328,.328)
      const ex=sin(c.rz)*c.w*.383,ez=sin(c.rx)*c.d*.387
      const tilt=min(.81,abs(ex)+abs(ez))
      const clear=c.top+c.y-base-c.depth-tilt
      if(clear>.001)continue
      const prev=low?.vy||0,speed=max(0,prev-c.vy)
      const damping=clamp(.811-.0514*speed,.294,.781)
      c.rx*=damping;c.rz*=damping
      c.wx=-.144*c.wx-.782*c.rx
      c.wz=-.144*c.wz-.782*c.rz
      c.vx*=.396;c.vz*=.396
      c.y=min(0,base+c.depth+tilt*damping-c.top)
      if(speed>1.23){
        contacts++
        maxEnergy=max(maxEnergy,speed*speed*.5*c.weight)
        if(low&&!low.state&&(demo||!low.protected)){
          const impulse=speed*speed*.0136*clamp(c.weight,.59,1.32)
          moment(low,c.x+c.dx-clamp(ex*3,-1,1)*c.w*.274,c.z+c.dz+clamp(ez*3,-1,1)*c.d*.271,impulse*.799)
          low.fatigue+=impulse
          if(low.fatigue>low.capacity)fail(low)
        }
        if(low?.state===1){
           const mix=.245*c.weight/(low.weight+c.weight)
           low.vy-=min(3.26,speed*.29)
           low.vx+=(c.vx-low.vx)*mix;low.vz+=(c.vz-low.vz)*mix
        }
        onLand(c,demo,clock,speed)
      }
      const stop=low?.vy||0
      c.vy=stop+speed*.081
      if(low?.state===1||speed>2.07)continue
      c.vy=c.wx=c.wz=c.vx=c.vz=0
      c.rx=clamp(c.rx,-.128/c.d,.128/c.d)
      c.rz=clamp(c.rz,-.128/c.w,.128/c.w)
      c.y=min(0,base+c.depth-c.top)
      c.state=2
      moving.delete(c);falling--;settled++
    }
    // If the substrate gives way after its fragments had come to rest,
    // wake the stack above it. The original height cannot be retained.
    for(let i=0;i<collapsed.length;i++){
      const c=collapsed[i]
      if(c.state!==2||c.down?.state!==1)continue
      c.state=1;moving.add(c);falling++;settled--
    }
  }
  function begin(){
    reset();demo=true;running=true
    damage(1,-4,5);damage(1,4,5)
    return true
  }
  function update(dt){
    if(!running||dt<=0)return false
    changed=false
    carry+=min(.125,dt)
    const h=1/90
    while(carry>=h-1e-10){
      carry-=h;clock+=h
      if((cycle++%3)===0)fatigue(h*3)
      if(moving.size)fall(h)
      // Settled pieces no longer require physics, but their post failures
      // and crushed elevations stay in the model until a checkpoint reset.
      if(demo&&settled===bays.length){running=false;break}
    }
    return changed
  }
  function reset(){
    for(const c of bays)c.dx=c.dz=c.rx=c.rz=c.offX=c.offZ=c.vx=c.vz=c.wx=c.wz=c.y=c.vy=c.age=c.fatigue=c.strain=c.state=c.gx=c.gz=0
    for(const q of joints.values())q.loss=0
    demo=running=false;opening.length=collapsed.length=0;moving.clear();changedCells.clear();floors.fill(0)
    clock=carry=cycle=settled=falling=contacts=maxEnergy=releaseClock=stress=0
  }
  function save(){
    if(demo)return null
    const fatigue=[],damage=[]
    for(const c of bays)if(c.state||c.fatigue||c.strain)fatigue.push([c.id,c.state,c.fatigue,c.strain,c.age,c.y,c.vy,c.gx,c.gz].map(fix))
    for(const q of joints.values())if(q.loss)damage.push([q.id,fix(q.loss)])
    const motion25=[]
    for(const c of bays)if(c.state||c.offX||c.offZ)motion25.push([c.id,c.offX,c.offZ,c.dx,c.dz,c.rx,c.rz,c.vx,c.vz,c.wx,c.wz])
    return {fatigue,damage,motion25,carry25:carry,time:clock%1,cycle:cycle%3,contacts}
  }
  function restore(data){
    reset()
    if(!Array.isArray(data?.fatigue)||!Array.isArray(data?.damage))return
    const valid=(r,n)=>Array.isArray(r)&&r.length===n&&r.every(Number.isFinite)
    for(const r of data.damage.slice(0,joints.size))if(valid(r,2)&&joints.has(r[0]))joints.get(r[0]).loss=clamp(r[1],0,1)
    for(const row of data.fatigue.slice(0,bays.length)){
      if(!valid(row,9))continue
      const [id,state,fatigue,strain,age,y,vy,gx,gz]=row,c=bays[id]
      if(!c||c.protected||c.state||![0,1,2].includes(state)||age<0||y>0||y< -c.top||abs(vy)>80||abs(gx)>4||abs(gz)>4)continue
      Object.assign(c,{state,fatigue:clamp(fatigue,0,12),strain:clamp(strain,0,2),age,y,vy,gx,gz})
      if(!state)continue
      const bend=min(1,abs(c.y)*.51)
      c.dx=bend*c.gx*.38;c.dz=-bend*c.gz*.59
      c.rx=bend*(.081*sin(c.phase)+c.gz*.059)
      c.rz=bend*(.062*cos(c.phase)-c.gx*.075)
      if(state===1){moving.add(c);falling++}else settled++
      collapsed.push(c);floors[c.f]++
      opening.push({kind:'span',floor:c.f+1,x:c.x,z:c.z,y:0,rx:c.w*.44,rz:c.d*.435,r:1.3,seed:9351+c.id})
    }
    if(Array.isArray(data.motion25)){
      for(const m of data.motion25.slice(0,bays.length)){
        if(!valid(m,11))continue
        const [id,offX,offZ,dx,dz,rx,rz,vx,vz,wx,wz]=m,c=bays[id]
        if(!c||c.protected||abs(offX)>1.37||abs(offZ)>1.37||abs(rx)>.37||abs(rz)>.37||
           abs(dx)>c.w*.21||abs(dz)>c.d*.21||Math.max(abs(vx),abs(vz),abs(wx),abs(wz))>8)continue
        Object.assign(c,{offX,offZ,dx,dz,rx,rz,vx,vz,wx,wz})
      }
    }
    if(Number.isFinite(data.carry25))carry=clamp(data.carry25,0,1/90)
    cycle=Number.isInteger(data.cycle)?data.cycle%3:0
    contacts=Number.isSafeInteger(data.contacts)?data.contacts:0
    running=!!(data.damage.length||data.fatigue.length)
  }
  function snapshot(){return {demo,active:running,progress:settled/bays.length,failed:collapsed.length,bays:bays.length,
    floors:Array.from(floors.slice(1)),settled,falling,contacts,maxEnergy:fix(maxEnergy),time:fix(clock),stress:fix(stress)}}
  reset()
  return {begin,reset,damage,pulse,update,save,restore,snapshot,bays,changedCells,opening,collapsed,floors,at,address,
    get demo(){return demo},get active(){return running},get time(){return clock}}
}
