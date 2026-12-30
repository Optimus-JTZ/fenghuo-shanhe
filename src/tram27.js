import * as T from '../vendor/three.module.js'
import {prop19} from './set19.js'
import {texture} from './materials.js'
const {abs,min,max,sin,cos,PI,hypot}=Math,H=PI/2
const HEIGHT=.696,atX=-13.683,atZ=-5.844
export function tram27(ctx){
  const {site,stats,rect,addPart}=ctx
  if(site.place!=='hai22')return
  const {fabric,area}=site
  const pose=new T.Object3D(),axis=new T.Vector3(),up=new T.Vector3(0,1,0)
  const motor={x:atX,z:atZ,panels:[],bays:[],lights:[],seats:[],foot:HEIGHT}
  site.tram27=motor;stats.tram=0
  const world=(x,y,z,w,h,d)=>rect(atX+z,y,atZ-x,d,h,w)
  function draw(geo,mat,x,y,z,turn,tint,owner=null,w=1,h=1,d=1){
    pose.position.set(atX+z,y,atZ-x);pose.rotation.set(0,turn+H,0)
    pose.scale.set(w,h,d);pose.updateMatrix()
    return fabric.add(geo,mat,pose.matrix,tint,owner)
  }
  function model(name,x,y,z,turn=0,owner=null,tone=0xffffff){
    const o=prop19('tram'+name+'27')
    stats.tram+=o.g.index.count/3
    return draw(o.g,o.mat,x,y,z,turn,tone,owner)
  }
  function fixed(a,kind='metal',solid=true){
    a.strike=kind;a.streetcar27=true;a.rayOnly=!solid
    // These shapes are not ordinary movable street crates.
    a.staticRail27=true
    area.boxes.push(a)
    if(solid)area.solids.push(a)
    return a
  }
  function tube(x,y,z,X,Y,Z,r,m='wire',col=0x66584f,square=false){
    axis.set(Z-z,Y-y,x-X);const length=axis.length()
    if(length<.00001)return
    pose.position.set(atX+(z+Z)/2,(y+Y)/2,atZ-(x+X)/2)
    pose.quaternion.setFromUnitVectors(up,axis.normalize())
    pose.scale.set(r,length,r);pose.updateMatrix()
    fabric.add(square?'box':'tube',m,pose.matrix,col,null)
  }
  function labelled(){
    const paint=texture(784,179,(c,w,h)=>{
      c.fillStyle='#73251c';c.fillRect(0,0,w,h)
      c.lineWidth=5;c.strokeStyle='#bd9758';c.strokeRect(7,6,w-14,h-12)
      c.font='bold 125px KaiTi,SimSun,serif';c.textAlign='center';c.textBaseline='middle'
      for(const [i,ch]of Array.from('橋湯金').entries()){
        c.fillStyle='#261313';c.fillText(ch,186+i*210,94)
        c.fillStyle='#e8d4a9';c.fillText(ch,184+i*210,91)
      }
      for(let j=0;j<6400;j++){
        c.fillStyle=j%3?'#2b100c36':'#ebd1a11b'
        c.fillRect((j*318.995)%w,(j*47.531)%h,2+.5*j%7,1+j%2)
      }
    },false)
    return new T.MeshStandardMaterial({map:paint,roughness:.77})
  }
  const sign=labelled()
  const track=x=>x< -18?.118*(x+18)**2:x>39?.118*(x-39)**2:0
  // Curved grooves turn into the cross street before either building.
  // The rails and wheel flanges share the same centreline and separation.
  for(let j=-24;j<56;j++){
    const s=j*.77,S=s+.77,dx=track(s),dX=track(S)
    for(const side of [-1,1]){
      const x=dx+.724*side,X=dX+.724*side
      tube(x,.008,s,X,.008,S,.101,'slate',0x625f59,true)
      tube(x,.019,s,X,.019,S,.053,'zinc',0x918171,true)
      tube(x+side*.034,.046,s,X+side*.034,.046,S,.023,'steel',0xb2a895)
    }
  }
  model('floor',0,.027,0)
  const base=HEIGHT+.027
  motor.foot=base
  model('roof',0,2.929,0)
  fixed(world(0,.031,0,1.969,base-.031,7.437),'metal',false)
  fixed(world(0,2.782,0,2.147,.299,7.749),'metal')
  const pane=(x,y,z,w,h,d,q,turn)=>{
    const f=addPart(world(x,y,z,w,h,d),'pane','glass',0xacbdc5,.057,q,null,true)
    f.box.strike='window'
    draw('plane','glass',x,y+h*.5,z,turn,0xbac5c3,f,max(w,d),h,1)
    motor.lights.push(f)
  }
  for(const side of [-1,1]){
    const angle=side>0?0:PI
    const end=fixed(world(0,.371,3.872*side,1.983,1.18,.188),'metal')
    const face=addPart(world(0,base,side*3.834,1.942,1.012,.187),'furniture','oak',0x55412e,1.91)
    end.rayOnly=true;end.max.y=.706
    model('face',0,base,side*3.842,angle,face)
    draw('box','oak',0,base-.053,side*3.774,0,0x765036,null,2.047,.104,.19)
    draw('plane',sign,0,base+2.049,side*4.016,angle,0xffffff,face,1.131,.238)
    for(const u of [-1,0,1])pane(u*.609,base+.944,(3.904-.103*abs(u))*side,u?.53:.632,.804,.017,face,angle-u*side*.21)
    fixed(world(0,base+1.778,3.841*side,2.053,.389,.19),'timber')
    for(const u of [-1,1]){
       fixed(world(u*.986,.031,side*3.68,.186,2.748,.169),'timber')
       fixed(world(u*.986,.027,side*2.376,.147,2.804,.117),'timber')
       fixed(world(u*.35,base,side*3.59,.316,.928,.286),'metal')
    }
    const seat=addPart(world(.773*side,base,0,.437,.873,4.532),'furniture','oak',0x753d23,1.365)
    motor.seats.push(seat)
    model('bench',0,base,0,H*side,seat)
    for(let j=0;j<6;j++){
      const z=(j-2.5)*.767
      const plinth=addPart(world(side*1.011,base-.036,z,.117,1.004,.769),'furniture','oak',0x3f4636,1.096)
      const lintel=addPart(world(side*1.013,base+1.787,z,.118,.386,.764),'item','oak',0x7d5435,.824,plinth)
      motor.panels.push(plinth);motor.bays.push(lintel)
      model('wall',side*1.008,base,z,H*side,plinth,j%3?0xffffff:0xd5c9ad)
      model('window',side*1.008,base,z,H*side,lintel)
      if(!((side===1&&j===3)||(side<0&&(j===1||j===4))))pane(side*1.01,base+.964,z,.013,.805,.616,lintel,H*side)
      for(const f of [-1,1]){
        const post=world(1.014*side,base+.965,z+.344*f,.101,.826,.067)
        Object.defineProperty(post,'disabled',{get:()=>!!lintel.broken})
        post.part19=lintel;post.strike='timber';area.boxes.push(post)
      }
    }
    // Copper wire rests directly on the trolley wheel, including its
    // return lead to the ornate line poles on either side of the track.
    for(const z of [-4.733,4.79]){
      const x=side*2.234
      fixed(world(x,0,z,.259,5.631,.261),'metal')
      model('bollard',x,0,z)
      tube(x,5.341,z,0,5.288,z,.011)
      ctx.claim.push([atX+z,atZ-x,.13,.13])
    }
  }
  for(let j=-6;j<=13;j++){
    const a=j*3.163,b=a+3.163
    tube(track(a),5.235,a,track(b),5.235,b,.018,'wire',0x6e513a)
  }
  for(const z of [15.614,25.46,35.914]){
    // Wires crossing the open carriageway tie into the adjacent façades.
    for(const s of [-1,1]){
      tube(0,5.235,z,s*4.013,5.612,z+.443,.013,'wire',0x58392a)
      tube(s*4.013,5.612,z+.443,s*9.4,6.322,z+.85,.016,'wire',0x58392a)
    }
  }
  ctx.claim.push([atX,atZ,4.163,1.664])
  site.shade27??=[]
  site.shade27.push([atX,atZ,3.676,.971,1.221,216,203,62])
  // Continuous step support. Door edges are the visible posts above. A
  // player standing on a tread can disembark on the opposite side.
  motor.surface=(pos,prev,feet,grounded)=>{
    const x=abs(pos.z-atZ),z=abs(pos.x-atX)
    if(z>3.678||x>1.712||prev>base+1.49)return -Infinity
    const entry=z>2.412&&z<3.674
    if(!entry&&x>1.054)return -Infinity
    const y=entry?base*T.MathUtils.clamp((1.712-x)/.863,0,1):base
    if(y>prev+(grounded?.211:.129)||!grounded&&feet<y-.174)return -Infinity
    return y
  }
}
