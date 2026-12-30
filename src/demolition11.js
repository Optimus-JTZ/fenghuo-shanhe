import * as T from '../vendor/three.module.js'
import {rng} from './materials.js'
import {rubbleTrace,stressWave} from './fracture12.js'

const V=T.Vector3,{sin,cos,sqrt,PI,min,max,abs,floor}=Math
const clamp=T.MathUtils.clamp

// Timing is carried by seats at the ends of the floor joists. Impact travels
// around a window via the lintel. Losing both supports drops the next storey;
// losing just one tilts a bay toward that side first. No changes to the fort.
export function propagation(s,point,base=0){
  const side=!!s.side,along=side?'z':'x',across=side?'x':'z'
  const units=s.units||s.parts,first=new V(Infinity,Infinity,Infinity),last=new V(-Infinity,-Infinity,-Infinity)
  for(const u of units){const p=u.pivot||u.init;first.min(p);last.max(p)}
  const width=max(1,last[along]-first[along]),height=max(1,last.y-first.y)
  const n=clamp(Math.ceil(width/1.62),2,9),floors=clamp(Math.ceil(height/2.72),1,7)
  const span=width/n,step=height/floors
  const strike=clamp(floor((point[along]-first[along])/span),0,n-1)
  const level=clamp(floor((point.y-first.y)/step),0,floors-1)
  const seats=new Float32Array(n*floors).fill(1e6)
  // Earliest failure path through the wall grid. Crushed lower seats pass
  // their load upward sooner than the lateral spread through a whole floor.
  seats[level*n+strike]=.021
  for(let pass=0;pass<floors+n;pass++){
    for(let i=0;i<seats.length;i++){
      const bay=i%n,slow=.99+.17*sin(3.72*i+(s.x??s.center.x)*.87)
      if(i>=n)seats[i]=min(seats[i],seats[i-n]+.164*slow)
      if(i+n<seats.length)seats[i]=min(seats[i],seats[i+n]+.198*slow)
      if(bay)seats[i]=min(seats[i],seats[i-1]+.118*slow)
      if(bay<n-1)seats[i]=min(seats[i],seats[i+1]+.135*slow)
    }
  }
  return u=>{
    const p=u.pivot||u.init,sz=u.size||u.dims
    const d=p.distanceTo(point),f=clamp(floor((p.y-first.y)/step),0,floors-1)
    const i=clamp(floor((p[along]-first[along])/span),0,n-1)
    const j=f*n+i
    const reach=min(2,Math.round(sz[along]*.5/span))
    const a=seats[j-min(i,reach)],b=seats[j+min(n-1-i,reach)]
    const slab=sz[along]>1.28&&sz.y<.64
    const mass=slab?.24:sz.y>1.2?.15:.025
    const tripped=min(a,b)*.63+max(a,b)*.37
    const depth=abs(p[across]-point[across])
    const phase=clamp((p.y-first.y)/height,0,1)
    const lean=clamp((p[along]-point[along])/width,-1,1)
    const direct=d<1.27
    const wait=direct?.014*d:tripped+mass+.157*phase+.044*min(depth,3)+.024*sin(9.7*p[along]+p.y)
    return {delay:base+clamp(wait,0,1.52),slab,lean,phase,direct,
      impulse:direct?1.64:(.89-.32*phase),roll:(a-b)*3.8+lean*.43}
  }
}

// Finite-volume contact pairs for the near masonry. Cap density per cell:
// a newly fractured brick can begin already touching two neighbouring rows.
export function brickContacts(){
  const cell=.40,capacity=8192,mask=capacity-1
  const bins=new Array(capacity),keys=new Int32Array(capacity),stamp=new Uint32Array(capacity)
  let total=0,epoch=0
  const id=(x,y,z)=>x+512*y+32768*z
  function slot(k){
    let j=Math.imul(k,0x9e3779b1)>>>19
    while(stamp[j]===epoch&&keys[j]!==k)j=(j+1)&mask
    return j
  }
  function solve(active){
    // At most one entry per active brick. Keep the table warm for every
    // substep; a generation stamp clears it without reallocating a Map.
    if(++epoch===0xffffffff){stamp.fill(0);epoch=1}
    let stored=0
    for(const u of active){
      if(u.state!==2||!u.a||u.node||u.age<.067||u.age>2.4)continue
      const p=u.p
      const x=floor(p.x/cell),y=floor(p.y/cell),z=floor(p.z/cell)
      const ru=u.rad??(u.rad=clamp(.49*Math.cbrt(u.w*u.h*u.d),.05,.195))
      let n=0
      for(let dx=x-1;dx<=x+1&&n<3;dx++)for(let dy=y-1;dy<=y+1&&n<3;dy++)for(let dz=z-1;dz<=z+1&&n<3;dz++){
        const slotId=slot(id(dx,dy,dz))
        if(stamp[slotId]!==epoch)continue
        const o=bins[slotId]
        const a=p.x-o.p.x,b=p.y-o.p.y,c=p.z-o.p.z
        const rr=ru+o.rad,d2=a*a+b*b+c*c
        if(d2>=rr*rr||d2<.00001)continue
        const dist=sqrt(d2),nx=a/dist,ny=b/dist,nz=c/dist
        const v=u.vel,w=o.vel
        const rel=(v.x-w.x)*nx+(v.y-w.y)*ny+(v.z-w.z)*nz
        if(rel>=-.01)continue
        const m=u.w*u.h*u.d,k=o.w*o.h*o.d,z1=k/(m+k)
        const force=min(-1.13*rel,5),j=force*z1,h=force-j
        v.x+=j*nx;v.y+=j*ny;v.z+=j*nz
        w.x-=h*nx;w.y-=h*ny;w.z-=h*nz
        u.spin.x+=nz*j*.7;u.spin.z-=nx*j*.74
        o.spin.x-=nz*h*.7;o.spin.z+=nx*h*.74
        total++;n++
      }
      if(stored<capacity/2){
        const k=id(x,y,z),j=slot(k)
        if(stamp[j]!==epoch)stored++
        stamp[j]=epoch;keys[j]=k;bins[j]=u
      }
    }
  }
  return {solve,reset(){total=epoch=0;stamp.fill(0);bins.fill(null)},count:()=>total}
}

// The profile of the surviving masonry follows the damaged bay. Surface
// details use a private repeatable stream, independent of gameplay RNG.
export function aftermath(scene,group,ground,bed,dust,scatter,rough,stone,wood,boxes=[]){
  const marks=[],effects=[],random=rng(9213),clumps=[]
  const cover=rubbleTrace(boxes,ground),wave=stressWave(group,ground,bed,dust)
  const tmp=new T.Object3D(),c=new T.Color(),p=new V(),impact=new V()
  const blocks=new T.InstancedMesh(rough,stone,2600),sticks=new T.InstancedMesh(rough,wood,620)
  for(const m of [blocks,sticks]){
    m.name=m===blocks?'灰砖断口与残柱':'断梁与外露板筋'
    m.castShadow=m.receiveShadow=true;m.frustumCulled=false;m.count=0;group.add(m)
  }
  const charcoal=0x30251d,mortar=0x968573
  function put(mesh,x,y,z,w,h,d,rx,ry,rz,color,solid=false){
    if(mesh.count>=mesh.instanceMatrix.count)return
    tmp.position.set(x,y,z);tmp.rotation.set(rx,ry,rz,'YXZ')
    tmp.scale.set(w,h,d);tmp.updateMatrix()
    mesh.setMatrixAt(mesh.count,tmp.matrix);mesh.setColorAt(mesh.count,c.set(color));mesh.count++
    if(solid)cover.put(tmp.matrix)
    mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true
  }
  function scar(record){
    const [x,y,z,along,side,scale,seed]=record,R=rng(seed)
    const weather=rng(seed^179231)
    cover.begin()
    const centre=along>=0?1:-1
    const ramp=scale>.83
    const bays=ramp?9:6
    const origin=bed(x,z)
    for(let i=0;i<bays;i++){
      const u=(i-(bays-1)*.5)*.355*scale
      const rise=1+floor(R()*2.2+Math.pow(i/(bays-1),2.1)*(ramp?8:4))
      const laneX=side?x:x+u*centre
      const aisle=z>-32&&abs(laneX)<=17.28&&abs(laneX-8*Math.round(laneX/8))<1.28
      const layers=aisle?min(rise,3):rise
      for(let j=0;j<layers;j++){
        const v=(j%2*.074+u+(R()-.5)*.046)*centre
        const X=x+(side?R()*.074:v),Z=z+(side?v:R()*.079)
        const dy=.183*scale
        const width=(.34+R()*.064)*scale,depth=(.51+R()*.21)*scale
        const turned=(side?1.571:0)+(R()-.5)*.127
        const top=j===layers-1,chipped=top&&weather()>.36
        const h=chipped?dy*(.48+weather()*.33):dy
        const tilt=chipped?(weather()-.5)*.54:(weather()-.5)*.085
        put(blocks,X,origin+dy*j+h*.5,Z,width,h-.005,depth,
          (R()-.5)*.1,turned,tilt,
          R()<.15?mortar:R()<.35?0x6c4432:R()<.54?0x473128:0x645345,true)
        // Lime render hangs off the front skin where the brick courses fail.
        // It follows the angled face and stops short of the broken corners.
        if((top||j===layers-2)&&weather()<.69){
          const dx=side?-.5*depth*Math.sign(X):0,dz=side?0:.5*depth
          const n=chipped?2:3
          for(let k=0;k<n;k++){
            const q=(k/n-.31)*width
            put(blocks,X+dx+(side?0:q),origin+dy*j+h*(.25+weather()*.43),Z+dz+(side?q:0),
              width*.39,h*(.42+weather()*.52),.043*scale,.05,turned,tilt+.18*weather(),
              weather()>.37?0xa3937c:0x85745b)
          }
        }
      }
    }
    for(let i=0;i<25;i++){
      const a=R()*6.28,b=.2+R()*1.65,l=scale*(.095+R()*.284)
      const X=x+cos(a)*b,Z=z+sin(a)*b
      put(blocks,X,bed(X,Z)+l*.31,Z,l*1.25,l*.59,l*.77,R()*.45,a,R()*.37,i%3?0x66554b:mortar)
    }
    for(let j=0;j<5;j++){
      const i=(j*.23+.19)*centre*scale
      const X=x+(side?-.31:i),Z=z+(side?i:-.24),l=scale*(1.25+R()*1.75)
      const safe=Z>-32&&abs(X)<17.38&&abs(X-8*Math.round(X/8))<1.38
      const len=safe?min(l,.86):l
      put(sticks,X,origin+len*.435,Z,.075+.094*R(),len,.102, R()*.53-.38,side?1.571:0,centre*(R()-.97)*.76,j%2?0x644631:charcoal,true)
    }
    // Bent, kinked ties above a sheared beam.
    for(let j=0;j<4;j++){
      let X=x+(side?0:.92*centre),Y=origin+scale*(.42+R()*.44),Z=z+(side?.92*centre:0)
      let v=R()-.43
      for(let k=0;k<4;k++){
        v+=R()*.7-.27
        const l=.236*scale,dx=sin(v)*l,dy=cos(v)*l
        put(sticks,X-(side?0:dx*.5),Y+dy*.5,Z+(side?dx*.5:0),.021,l+.02,.022,0,side?1.571:0,v,0x3a2b20)
        X-=side?0:dx;Y+=dy;Z+=side?dx:0
      }
    }
  }
  const count=920,geo=new T.BufferGeometry()
  const pos=new T.Float32BufferAttribute(new Float32Array(count*3),3)
  const shade=new T.Float32BufferAttribute(new Float32Array(count*3),3)
  geo.setAttribute('position',pos);geo.setAttribute('color',shade)
  const flakes=new T.Points(geo,new T.PointsMaterial({size:.046,transparent:true,opacity:.74,depthWrite:false,vertexColors:true}))
  flakes.name='坍塌 · 空中灰烬';flakes.frustumCulled=false;flakes.visible=false;group.add(flakes)
  function spray(P,radius,n){
    for(let j=0;j<n&&clumps.length<count;j++){
      const a=random()*2*PI,w=random()*radius
      clumps.push({p:new V(P.x+w*cos(a),P.y+random()*radius*.49,P.z+w*sin(a)),
        dx:cos(a)*(.6+random()*2.4),dy:random()*2.4,dz:sin(a)*(1+random()*2),t:0,
        life:1.7+random()*2.3,phase:a,luma:.26+.57*random()})
    }
  }
  function collapse(x,y,z,side,along,scale,delay=0){
    const record=[x,y,z,along,side,scale,Math.floor(random()*12345678)]
    const wave={record,age:-delay,phase:0}
    marks.push(record);effects.push(wave)
    return record
  }
  function update(dt,night){
    wave.update(dt)
    for(let i=effects.length-1;i>=0;i--){
      const e=effects[i];e.age+=dt
      if(e.age<0)continue
      const [x,y,z,along,side,s]=e.record
      if(e.phase===0){
        e.phase=1
        p.set(x,y,z);spray(p,s*1.22,84)
        for(let k=0;k<8;k++)dust.emit(p,s*(.94+random()*.87),3.4*cos(k*.78),3.4*sin(k*.78),1)
      }
      if(e.phase===1&&e.age>.51){
        e.phase=2;scar(e.record)
        p.set(x,1.14*s,z)
        scene.userData.shockLight?.(impact.copy(p).setY(p.y+ground),.47)
        for(let k=0;k<9;k++){
          p.set(x+random()*1.8-.9,1.52+random()*s*3.13,z+random()*1.52-.76)
          dust.emit(p,s*(1.53+random()),.04,.58,2)
        }
      }
      if(e.phase===2&&e.age>1.18){
        e.phase=3;p.set(x,.31,z);spray(p,s,67);scatter(p,15,.71)
        for(let k=0;k<17;k++){
          const a=k*2.4,d=.5+.86*random()
          p.set(x+cos(a)*d,.23+random()*.4,z+sin(a)*d)
          dust.emit(p,s*(2.06+random()*.94),cos(a)*3.2,sin(a)*3.2,3)
        }
      }
      if(e.phase===3&&e.age>1.87){
        p.set(x,.18,z)
        for(let k=0;k<5;k++)dust.emit(p,s*2.58,(random()-.47)*2.25,random(),2)
        effects.splice(i,1)
      }
    }
    if(!clumps.length){flakes.visible=false;return}
    let n=0
    for(let i=clumps.length-1;i>=0;i--){
      const a=clumps[i],p=a.p
      a.t+=dt
      if(a.t>a.life||p.y<.05){clumps[i]=clumps[clumps.length-1];clumps.pop();continue}
      a.dy-=dt*3.9;a.dy=max(-1.24,a.dy);a.dx+=dt*(.52-a.dx);a.dz-=dt*.97*a.dz
      p.x+=dt*(a.dx+.25*sin(a.t*7+a.phase));p.y+=a.dy*dt;p.z+=a.dz*dt
      pos.setXYZ(n,p.x,p.y,p.z)
      const light=(night?.34:1)*a.luma*min(1,(a.life-a.t)*2)
      shade.setXYZ(n++,light,light*.86,light*.72)
    }
    geo.setDrawRange(0,n);flakes.visible=!!n;pos.needsUpdate=shade.needsUpdate=true
  }
  function reset(){blocks.count=sticks.count=effects.length=marks.length=clumps.length=0;flakes.visible=false;cover.reset();wave.reset()}
  function save(){
    return marks.map(record=>{
      const wave=effects.find(w=>w.record===record)
      return wave?[...record,wave.age,wave.phase]:record.slice()
    })
  }
  function restore(rows){
    for(const rec of rows||[]){
      if(!Array.isArray(rec)||![7,9].includes(rec.length)||!rec.every(Number.isFinite))continue
      const record=rec.slice(0,7)
      marks.push(record)
      if(rec.length===7||rec[8]>=2)scar(record)
      if(rec.length===9)effects.push({record,age:rec[7],phase:rec[8]})
    }
  }
  return {update,reset,collapse,strike:wave.strike,restore,save,count:()=>marks.length,ash:()=>clumps.length,
    stats:()=>({...wave.stats(),masonryCover:cover.count()})}
}
