import * as T from '../vendor/three.module.js'
import {texture} from './materials.js'
import {prop19} from './set19.js'
import {observation28} from './finding28.js'
const {min,max,hypot,PI,abs,cos,sin}=Math,H=PI*.5
const V=T.Vector3
const pad=1.309,door=1.142
let marks
const sectors=['軸瓦','皮帶','量表架','工具','機件','卡盤','主軸','螺栓']
function chalk28(i){
  if(!marks)marks=Array.from({length:10},(_,id)=>{
    const depot=id===8,empty=id===9
    const paint=texture(depot?864:448,depot?252:219,(c,w,h)=>{
      const dark=depot?'#22231f':empty?'#312c21':'#d8c9a8',light=depot?'#dfd2b3':empty?'#d3bb88':'#382c1b'
      c.fillStyle=dark;c.fillRect(0,0,w,h)
      c.strokeStyle=light;c.lineWidth=4;c.strokeRect(11,12,w-21,h-25)
      c.fillStyle=light;c.textAlign='center';c.textBaseline='middle'
      if(depot){
        c.font='bold 114px SimSun,serif';c.fillText('平 漢　鐵 路'.split('').reverse().join(''),w*.5,87,w-121)
        c.font='bold 63px serif';c.fillText('P　 0 3 8 2 7',w*.5,184)
      }else{
        c.font='bold 96px KaiTi,SimSun,serif'
        c.fillText(empty?'號九第':'號'+['一','二','三','四','五','六','七','八'][id]+'第',w*.5,79)
        c.fillStyle=empty?'#e6c689':'#803c29'
        c.font='bold 52px KaiTi,SimSun,serif'
        c.fillText(empty?'修配間留存'.split('').reverse().join(''):Array.from(sectors[id]).reverse().join('　'),w*.5,161)
      }
      for(let j=0;j<1630;j++){
        c.fillStyle=j%4?'#180e0824':'#dec9a738'
        c.fillRect((j*9654.347)%w,(j*65.623)%h,1+j%8,1+j%2)
      }
    },false)
    paint.anisotropy=4
    return new T.MeshStandardMaterial({map:paint,roughness:.947})
  })
  return marks[i]
}

export function carriage28(ctx,origin=ctx.site.car28,plan=null){
  const {site,rect,addPart}=ctx
  if(!origin)return
  const {x:X,z:Z,body}=origin
  body.disabled=true
  const {area,fabric}=site
  const pose=new T.Object3D()
  const panels=[],boxes=[],edges=[],jumps=[],roof=[],guards=[],clean=[]
  const local=(x,y,z,w,h,d)=>rect(X+x,y,Z+z,w,h,d)
  function fixed(x,y,z,w,h,d,k='metal',solid=true){
    const b=local(x,y,z,w,h,d)
    b.strike=k;b.rayOnly=!solid;b.staticRail27=true
    area.boxes.push(b);if(solid)area.solids.push(b)
    clean.push(b)
    return b
  }
  function draw(geo,mat,x,y,z,angle=0,q=null,tint=0xffffff,w=1,h=1,d=1,rx=0,rz=0){
    pose.position.set(X+x,y,Z+z)
    pose.rotation.set(rx,angle,rz,'YXZ')
    pose.scale.set(w,h,d);pose.updateMatrix()
    return fabric.add(geo,mat,pose.matrix,tint,q)
  }
  function model(k,x,y,z,angle=0,q=null,tint=0xffffff,scale=1){
    const m=prop19(k+'28')
    return draw(m.g,m.mat,x,y,z,angle,q,tint,scale,scale,scale)
  }
  function solid(k,x,y,z,w,h,d,c=.971,mat='oak',parent=null,ray=false){
    const q=addPart(local(x,y,z,w,h,d),'furniture',mat,mat==='steel'?0x48423d:0x78503a,c,parent,null,ray)
    q.model=k+'28';q.van28=true
    return q
  }
  // The unchanged train rails have their running surfaces 279 mm above
  // the yard. The underframe is below the walkable floor.
  if(plan?.base)plan.base({draw,model})
  else model('vanbase',0,.278,0)
  fixed(0,.267,0,2.693,1.037,9.938,'metal',false)
  fixed(0,.011,0,2.087,1.079,9.871).walkOnly19=true
  for(const s of [-1,1]){
    const outward=s>0?0:PI
    const nose=solid('vanend',0,pad,4.884*s,2.688,2.296,.168,1.606)
    model('vanend',0,pad,4.884*s,outward,nose)
    fixed(0,.303,4.842*s,2.718,pad-.303,.178,'metal')
    const halfturn=H*s
    for(const b of [-1,1]){
      fixed(1.296*s,.383,3.036*b,.181,pad-.383,3.768)
      for(let i=0;i<2;i++){
        const c=b*(1.155+(i+.5)*1.868)
        if(plan?.skipPanel?.(s,b,i))continue
        const name='vanpanel'+(1-i)
        const q=solid(name,1.303*s,pad,c,.173,2.286,1.867,.838+i*.162)
        model(name,1.302*s,pad,c,halfturn,q,i===0?0xd4c5ac:0xfffbea)
        panels.push(q)
        if(i===1&&!plan){
          draw('plane',chalk28(8),1.396*s,pad+.784,c,halfturn,q,0xffffff,1.082,.363,1)
        }
        if(i===1&&plan?.panel)plan.panel({s,b,c,q,pad,draw,model,site})
      }
      fixed(1.297*s,pad-.031,b*1.176,.149,2.323,.103)
      draw('box','steel',1.301*s,pad+1.134,b*1.177,0,null,0x574b3e,.149,2.33,.125)
    }
    const moving=solid('vanslide',s*1.493,pad+.005,s*2.349,.161,2.186,2.36,1.177)
    model('vanslide',s*1.491,pad-.021,s*2.349,halfturn,moving,0xffdfbf)
    edges.push(moving)
    // Rolled door run, sill, striker plate and top stops.
    for(const h of [.047,2.222]){
      draw('box','steel',s*1.434,pad+h,s*1.065,0,null,0x4b4d45,.128,.074,4.892)
      for(let j=0;j<12;j++)draw('tube','steel',s*1.505,pad+h,s*(j*.411-1.14),0,null,0x8e7758,.018,.036,.018,0,H)
    }
    const platform=solid('gangway',s*2.357,-.027,0,2.134,1.391,1.716,1.333,'oak',null,true)
    model('gangway',s*2.357,-.005,0,H*s,platform)
    jumps.push(platform)
    // Refine ramp hits to its sloping planks so the player can shoot
    // horizontally over the foot of the ramp.
    platform.box.surfaceTrace=(ray,pt)=>{
      const slope=pad/2.07
      const den=ray.direction.y+ray.direction.x*slope*s
      if(abs(den)<.00001)return false
      const t=(pad-(s*(ray.origin.x-X)-1.322)*slope-ray.origin.y)/den
      if(t<0)return false
      ray.at(t,pt)
      return abs(pt.z-Z)<.869&&s*(pt.x-X)>1.303&&s*(pt.x-X)<=3.425
    }
    for(const a of [-1,1]){
      const b=local(s*2.375,-.053,a*.862,2.054,2.063,.084)
      Object.defineProperty(b,'disabled',{get:()=>platform.broken})
      b.strike='timber';b.walkOnly19=true;b.staticRail27=true;b.part19=platform
      guards.push(b);area.boxes.push(b);area.solids.push(b)
    }
  }
  for(let j=0;j<4;j++){
    if(plan?.skipRoof?.(j))continue
    const z=(j-1.5)*2.478
    const q=solid('vanroof',0,pad+2.194,z,2.884,.333,2.477,1.338,'steel')
    model('vanroof',0,pad+2.304,z,0,q,j%2?0xdcc8b1:0xffefe3)
    roof.push(q)
  }
  let tray=null
  if(plan)plan.fit({solid,draw,model,panels,guards,edges,roof,pad,boxes,fixed,X,Z})
  else{
  for(let j=0;j<8;j++){
    const s=j<4?1:-1,b=j%2===0?1:-1,rise=(j>>1)%2
    const x=b*.588,z=s*3.987,y=pad+.822*rise,angle=s>0?PI:0
    const q=solid('railbox',x,y,z,1.126,.828,1.076,1.027)
    model('railbox',x,y,z,angle,q,[0xe6dac2,0xffecce,0xd9c6ad,0xffffff][j%4],.988)
    draw('plane',chalk28(j),x,y+.459,z-s*.481,angle,q,0xffffff,.365,.193)
    boxes.push(q)
    if(rise)boxes[j-2].carries27=[q]
  }
  tray=solid('measure',.644,pad,-2.794,.933,.231,.733,.886)
  model('measure',.644,pad,-2.794,0,tray)
  // Painted reservation for one small case still at the repair shop.
  draw('plane',chalk28(9),.656,pad+.027,-2.137,0,null,0xffffff,.804,.392,1,-H)
  for(const b of [-1,1]){
    draw('box','paper',.647+.537*b,pad+.009,-2.455,0,null,0xcfbc94,.026,.004,1.457)
    draw('box','paper',.647,pad+.009,-2.455+.729*b,0,null,0xd1c09b,1.104,.004,.026)
  }
  }
  // Ambient shade on deck comes mostly from the van's roof. Marks on the
  // ground stay tied to the fixed steel frame, not to the boxes on top.
  site.shade27??=[]
  site.shade27.push([X,Z,1.228,4.856,.844,191,169,64])
  ctx.claim.push([X,Z,1.456,4.994],[X,Z,3.425,.911])
  const surface=(pos,prior,feet,grounded)=>{
    const u=abs(pos.x-X),v=abs(pos.z-Z),side=pos.x>X?1:0
    if(v>4.845||u>3.415||prior>pad+1.221)return -Infinity
    if(u<=1.327)return prior>pad-(grounded?.236:.132)&&feet>=pad-.193?pad:-Infinity
    if(v>1.129||jumps[side].broken)return -Infinity
    const h=pad*T.MathUtils.clamp((3.392-u)/2.07,0,1)
    return h<=prior+(grounded?.214:.135)&&feet>=h-.236?h:-Infinity
  }
  const residue=[]
  if(!plan)for(const q of boxes)if(q.Y<pad+.731){
    for(const a of [-1,1]){
      residue.push(draw('box','oak',q.X-X+a*.382,pad+.011,q.Z-Z,0,null,0xbb9466,.102,.008,1.012))
      residue.push(draw('box','zinc',q.X-X+a*.471,pad+.017,q.Z-Z+.057,.037*a,null,0x57422e,.026,.014,1.135))
    }
  }
  for(const a of [-1,1]){
    // Cap the two end-wall gaps to follow the boarding of the curved roof.
    for(let j=-9;j<=9;j++){
      const x=j*.141,h=.185*(1-(x/1.394)**2)
      draw('box','oak',x,pad+2.261+.5*h,4.881*a,0,roof[a<0?0:roof.length-1],0x78452d,.142,h+.031,.111)
    }
  }
  const van={x:X,z:Z,surface,pad,boxes,guards,panels,jumps,edges,roof,clean,tray,residue}
  if(!plan)site.van28=van
  return van
}
// All capture points refer to the same van, hardware and door pairs.
// Departed consignments have no collision. Freight actually damaged before
// departure stays in the damage ledger rather than returning as a fresh box.
export function consignments28({s,p,g,held,note,sound,save}){
  const page=observation28(),mark28=new V()
  let routeCache=null
  let van=null,site=null,progress=0,near=-1,lock=false,cleared=false,tally=0
  function setPresent(item,visible){
    if(!item||item.broken||item.air)return
    if(!!item.absent28!==!visible){
      site.changed28=(site.changed28||0)+1
      if(item.p)site.relight19?.(item.p)
    }
    item.absent28=!visible
    item.box.disabled=!visible
    for(const r of item.records)site.fabric.toggle(r,visible)
  }
  function stage(frame){
    site=g.scene.userData.district19
    routeCache=null
    van=site?.van28
    if(!van)return
    const empty=frame.chapter>=8
    const needsCase=frame.chapter===8&&frame.step<=2
    if(van.empty!==empty||van.epoch!==site.epoch19){
      for(const item of van.boxes)setPresent(item,!empty)
      setPresent(van.tray,!empty)
      for(const r of van.residue)site.fabric.toggle(r,empty)
      van.empty=empty;van.epoch=site.epoch19
    }
    setPresent(site.ninth28,needsCase)
    for(const item of site.transfer28||[])setPresent(item,!empty)
    site.updateYard28?.(empty)
    site.fabric.flush();site.area.grid19.rebuild()
    tally=s.stats.freight28||0;cleared=empty
    progress=0;near=-1;page.off();lock=held('KeyE')
  }
  function reset(){
    van=null;site=null
    page.off()
  }
  const count=()=>((tally&1)+(tally>>1&1))*4
  function tick(dt,job){
    if(!van)return ''
    page.tick(dt,s.map||s.travel||s.done||!s.passive||s.job27?.active)
    const down=held('KeyE')||held('Enter')
    if(!down)lock=false
    const dx=p.pos.x-van.x,dz=p.pos.z-van.z
    if(!s.passive||s.map||s.travel||s.duty?.on||job?.work22?.near||s.job27?.active||!p.grounded||
        abs(dx)>1.357||abs(dz)>4.37||abs(p.foot-pad)>.107){
      near=-1;progress=0;return ''
    }
    const id=cleared?2:dz>1.251?0:dz< -1.251?1:2
    if(near!==id){progress=0;near=id}
    if(cleared){
      if(down&&!lock){
        lock=true
        page.show('十月　／　汉口货场','只剩下八块浅印','板面叫人踩得乌黑。箱底压住的地方还是新木头的颜色。','我蹲下来，找出当初给九号箱画的那道白线。')
      }
      return '<kbd>E</kbd> 查看车厢地板'
    }
    if(id===2){
      if(count()<8)return '货签　'+count()+' / 8　·　走到车厢两头查验箱号'
      if(down&&!lock){
        lock=true
        page.show('六月　／　货票背面','第九只箱子','九号那一栏没有钩。师父把原要写在这儿的三个字，写到了我的袖口上。','修配间。过了这么久，我还记得他捏着我袖子的那两根手指。',8.11)
        if(!(tally&4)){tally|=4;s.stats.freight28=tally;save()}
      }
      return '<kbd>E</kbd> 翻看第九张货票'
    }
    const label=id===0?'一至四号':'五至八号',bit=1<<id
    if(!down){progress=0;return '按住 <kbd>E</kbd> 核对'+label+'　·　'+count()+' / 8'}
    if(lock)return ''
    progress=min(1,progress+dt/1.524)
    if(progress<1)return label+'　·　核对货签　'+Math.round(progress*100)+'%'
    lock=true;progress=0;sound.play('use',.11,.379)
    if(!(tally&bit)){
      tally|=bit;s.stats.freight28=tally;save()
    }
    const n=count()
    page.show('汉口货场　／　'+n+' 件已核对',label,id?'机件、卡盘、主轴、螺栓。最上面一张票有个油手印，指纹里的黑还没洗掉。':'轴瓦、皮带、量表架、工具。一到四号，各有一笔白粉。',n===8?'两头都点过了。回滑门边看看画着白线的空位。':'另一头还有四只。')
    return ''
  }
  function route28(job,goal){
    if(!van||!(job?.pickup28||s.frontRun?.chapter===8&&job?.kind==='deliver'&&p.parcel15==='case'))return
    const source=p.pos,range=hypot(source.x-goal.x,source.z-goal.z)
    if(range<2.13)return null
    if(p.foot>.911&&Math.abs(source.x-van.x)<2.1&&Math.abs(source.z-van.z)<5.14){
       return [mark28.set(van.x+3.877*Math.sign(goal.x-van.x),.67,van.z),'从跳板下车']
    }
    if(!routeCache||routeCache.job!==job||s.time>routeCache.expire||routeCache.at.distanceToSquared(source)>2.19||
       site.damage.revision!==routeCache.version){
      const step=site.hunt.map.path(new V(source.x,0,source.z),new V(goal.x,0,goal.z))?.find(m=>hypot(m.x-source.x,m.z-source.z)>1.097)
      routeCache={job,at:source.clone(),expire:s.time+.614,version:site.damage.revision,turn:step}
    }
    const point=routeCache.turn
    if(!point||hypot(point.x-goal.x,point.z-goal.z)<.718)return null
    const cross=job.pickup28?source.x>van.x-1.6:source.x<van.x+1.6
    const hint=cross?'绕过机车':job.pickup28?'进修配间':'出工场，去交接点'
    return [mark28.copy(point).setY(.964),hint]
  }
  return {route28,stage,reset,tick,progress:()=>!van?'':cleared?'西线棚车　·　货已发走':'西线棚车　·　货签 '+count()+' / 8　　上车按 E 查验'}
}
