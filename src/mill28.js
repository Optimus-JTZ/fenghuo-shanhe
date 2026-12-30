import {observation28} from './finding28.js'
import {texture} from './materials.js'
import * as T from '../vendor/three.module.js'
const {sin,cos,min,max,abs,PI,hypot}=Math,H=PI*.5
const V=T.Vector3
function shuttle28(kit,x,z,s,id){
  const {p,site,furniture,attach,rod,draw,box,element}=kit
  const angle=s*H
  const {q,y}=furniture('loomframe28',x,z,angle,1,[0xc3c6b5,0xfffaef,0xe6d3bc,0xd0d7d1][id],'steel',1.458)
  const world=(u,h,w)=>[x+s*w,y+h,z-s*u]
  const inWorld=(u,h,w)=>new V(...p.toWorld(...world(u,h,w)))
  const reed=attach(q,'sley28',...world(0,.561,.176),angle)
  const shuttle=attach(q,'pick28',...world(-.577,1.243,.278),angle)
  const wheel=attach(q,'drives28',...world(1.071,1.182,-.202),angle)
  const overhead=element('iron',...world(1.071,3.415,-.202),.686,.666,.151,'steel',0x525046,{invisible:true,strength:.88,ray:true})
  const fly=attach(overhead,'drives28',...world(1.071,3.415,-.202),angle,.79,0xc3b389)
  const steel=0x71685b
  for(const a of [-1,1]){
    const u=1.071+.165*a
    rod(overhead,world(u,3.424,-.202),world(u,4.014,-.202),.072,'steel',steel)
    draw('box','steel',...world(u,3.467,-.202),.182,.166,.106,0x5a6059,overhead)
  }
  const angular=element('item',...world(1.071,2.207,-.202),.632,2.013,.083,'oak',0x514025,{ray:true,invisible:true,strength:.211,frame:overhead})
  for(const a of [-1,1]){
    const l=2.261
    box('oak',...world(1.071,2.286,-.202+.311*a),.027,l,.078,0x735443,angular,0,0,s*a*.029)
    for(let i=0;i<3;i++)box('steel',...world(1.071,2.286+(i-1)*.026,-.202+.311*a),.031,.009,.081,0x665337,angular)
  }
  q.carries27=[angular]
  const belt=angular.box
  // Only two narrow moving strips stop a projectile, not the air in between.
  const hit=new V(),B=new V()
  const sides=[-1,1].map(a=>[inWorld(1.071,1.181,-.202+.341*a),inWorld(1.071,3.417,-.202+.274*a)])
  belt.expandByScalar(.032)
  belt.surfaceTrace=(ray,target)=>{
    let best=Infinity
    for(const [a,b] of sides){
      if(ray.distanceSqToSegment(a,b,hit,B)>.00166)continue
      const n=ray.origin.distanceToSquared(hit)
      if(n<best){target.copy(hit);best=n}
    }
    return best<Infinity
  }
  const carriage=inWorld(0,1.08,.312)
  const drive=inWorld(1.088,1.211,-.208)
  const driveSide=inWorld(1.661,0,-.221)
  const ledger=inWorld(-.036,1.31,.704)
  const device={q,reed,shuttle,wheel,fly,overhead,angular,
    x,y,z,s,id,angle,carriage,drive,driveSide,ledger,phase:0,direction:1}
  device.kit28={site,pose:new T.Object3D(),origin:inWorld(0,0,0),s:new V(.79,.79,.79),h:new V()}
  device.badge=draw('plane',label28(id),...world(.007,.917,.76),.469,.00018,1,0xffffff,q,0,angle)
  ;(site.looms28??=[]).push(device)
  return device
}

export function mill28(kit){
  const {site,p,step,V,U,draw,rod,element,box,furniture,sign}=kit
  const isWeaving=p.trade==='loom'
  if(isWeaving){
    const spindlePositions=[[-1.601,1.233,1],[-1.601,4.837,1],[1.591,-2.793,-1],[1.591,.581,-1]]
    for(const [i,[x,z,s]]of spindlePositions.entries())shuttle28(kit,x,z,s,i)
    furniture('rolls28',-1.872,-4.139,H,.932,0xfff2dd)
    furniture('creel28',2.278,3.111,-H,.944,0xf3e1cd)
    furniture('bales28',-1.769,-6.249,0,.889)
    for(const a of [-1,1]){
      const x=a>0?1.793:-1.803
      const bar=element('iron',x,3.419,0,.068,.071,p.d-.717,'steel',0x535548,{strength:.883,ray:true,invisible:true})
      rod(bar,[x,3.415,-V+.36],[x,3.415,V-.36],.032,'steel',0x917961,true)
      for(let i=0;i<5;i++){
        const Z=-V+step*i
        box('steel',x,3.861,Z,.256,.118,.216,0x675240,bar)
        rod(bar,[x,3.418,Z],[x,3.933,Z],.043,'steel',0x53463c)
        draw('tube','zinc',x,3.416,Z,.081,.148,.081,0x887864,bar,H)
      }
      bar.carries27=site.looms28.filter(q=>Math.sign(q.x)===a).map(q=>q.overhead)
    }
  }else{
    // Existing pump and generator remain separate save-compatible bodies.
    for(const o of site.extra27.objects)if(o.x>p.x-U&&o.x<p.x+U&&o.z>p.z-V&&o.z<p.z+V&&['piston','motors'].includes(o.key)){
      o.q.hall28=p
      ;(p.occupants28??=[]).push(o.q)
    }
    const spinning=[
       furniture('ringframe28',-1.826,-2.114,H,.947,0xfff3dd,'steel',1.364),
       furniture('ringframe28',-1.826,2.362,H,.945,0xdbdfd6,'steel',1.364)]
    furniture('bales28',1.771,6.044,-H,.954,0xf2d8b5)
    furniture('rolls28',1.792,4.198,-H,.927,0xf7e5d3)
    furniture('creel28',2.207,2.248,-H,.967,0xc3b9ad)
    for(let j=0;j<3;j++){
      const z=-V+(j+1)*step
      const pipe=element('iron',1.59,3.342,z,.182,.168,step,'steel',0x535148,{strength:1.54,ray:true,invisible:true})
      for(const x of [1.467,1.709]){
        rod(pipe,[x,3.351,z-step*.5-.016],[x,3.351,z+step*.5+.016],.087,'zinc',0x776452,true)
        for(const i of [-1,1])draw('tube','zinc',x,3.351,z+i*1.016,.116,.09,.116,0x564439,pipe,H)
        rod(pipe,[x,3.371,z],[x,4.064,z],.034,'zinc',0x4a453b)
      }
    }
    site.frames28=spinning
  }
}
// The cloth is visible in the world; the HUD echoes the writing for
// accessibility. The order of discovery changes the closing observation.
const selvage28=[
  ['一','白班　老徐','小周，把布邊惜著點。','老徐写给小周。布边别扔，给我留两寸。'],
  ['二','夜班　周桂蘭','兩寸夠不夠？','夜班的字又细又长。两寸够不够？我给您剪了四寸。'],
  ['三','白班　老徐','還欠一個大拇指。','老徐在背面画了只手。还欠一个大拇指。'],
  ['四','交班　桂蘭','鑰匙在左手那隻。','最后一条缝在反面。手套补好了，钥匙在左手那只。']
]
let fabricTags
function label28(i){
  if(!fabricTags)fabricTags=selvage28.map(([n,who,line],index)=>{
    const map=texture(704,268,(c,w,h)=>{
      c.fillStyle=['#d5c6a1','#d1bea1','#d8cdac','#cdbf9f'][index];c.fillRect(0,0,w,h)
      for(let y=0;y<h;y+=2){c.fillStyle=y%6?'#ece6ca33':'#45341921';c.fillRect(0,y,w,1)}
      for(let x=0;x<w;x+=3){c.fillStyle='#7665441c';c.fillRect(x,0,1,h)}
      c.fillStyle='#33424e'
      for(const y of [13,21,h-14,h-22])c.fillRect(0,y,w,3)
      for(let i=0;i<22;i++)c.fillRect(24+i*31,34,14,2)
      c.font='bold 42px KaiTi,SimSun,serif'
      c.fillText(who,54,96,w-184)
      c.fillStyle='#24343c';c.font='67px KaiTi,SimSun,serif'
      c.save();c.rotate(-.024)
      c.fillText(line,42,200,w-70);c.restore()
      c.lineWidth=4;c.strokeStyle=c.fillStyle='#873930'
      c.strokeRect(w-129,42,89,73)
      c.font='bold 57px KaiTi,serif';c.fillText(n,w-111,94)
    },false)
    map.anisotropy=4
    return new T.MeshStandardMaterial({map,roughness:.947,side:T.DoubleSide})
  })
  return fabricTags[i]
}
export function turnLoom28(device,amount){
  const {q,reed,shuttle,wheel,fly,badge,s,angle,overhead,angular}=device
  if(q.broken)return false
  const t=min(1,max(0,amount)),theta=2*PI*(t*t*(3-2*t)),rock=.144*sin(theta-.483)+.063
  const dash=T.MathUtils.smoothstep(t,.218,.618)
  const pass=-.582+1.164*dash
  const lift=.682*cos(rock)-.116*sin(rock)
  const forward=.116*cos(rock)+.682*sin(rock)
  const context=device.kit28
  const {site,pose,origin}=context
  const place=(rec,x,h,z,r=0,stretch=null)=>{
    pose.position.copy(origin)
    pose.position.x+=s*z;pose.position.y+=h;pose.position.z-=s*x
    pose.rotation.set(r,angle,0,'YXZ')
    if(stretch)pose.scale.copy(stretch)
    else pose.scale.setScalar(1)
    pose.updateMatrix()
    site.fabric.write(rec,pose.matrix)
  }
  place(reed,0,.561,.176,rock)
  place(shuttle,pass,.561+lift,.176+forward,rock)
  place(wheel,1.071,1.182,-.202,theta)
  if(!angular.broken&&!overhead.broken)place(fly,1.071,3.415,-.202,theta/.79,context.s)
  const open=T.MathUtils.smoothstep(t,.546,.972)
  const size=context.h.set(.469,.179*max(.001,open),1)
  place(badge,.007,1.147-.196*open,.906-.192*(1-open),-.253*open,size)
  device.phase=t
  return true
}

export function handwork28({s,p,g,held,note,sound,save}){
  const contact={},delta=new V()
  const codes=['一','二','三','四']
  let site=null,source=null,cool=false,lastEpoch=-1,mask=0
  const page=observation28()
  function readCloth(i){
    const who=['白班　老徐','夜班　周桂兰','白班　老徐','交班　桂兰']
    const fragments=['小周，布边别扔，给我留两寸。','两寸够不够？我给您剪了四寸。','还欠一个大拇指。旁边用铅笔描了一只手。','手套补好了。钥匙在左手那只。']
    const ending=mask===15?'我翻到值班簿的末页。那把钥匙交出去以前，在两个人的手心里暖过。':''
    page.show('务本纱厂　／　布签　'+score()+' / 4',who[i],fragments[i],ending,ending?9.2:6.6)
  }
  function clear(){
    page.off()
    site=null;source=null;cool=false;lastEpoch=-1
  }
  const score=()=>codes.reduce((n,c,i)=>n+((mask>>i)&1),0)
  function tick(dt,task,goal,job){
    const scene=g.scene.userData.district19
    if(!scene?.looms28?.length){if(site)clear();return ''}
    const looms=scene.looms28
    if(scene!==site||lastEpoch!==scene.epoch19){
      clear();site=scene;lastEpoch=scene.epoch19
      mask=s.stats.cloth28||0
      for(const loom of looms)turnLoom28(loom,(mask>>loom.id)&1)
    }
    page.tick(dt,s.map||s.travel||!s.passive||s.job27?.active||s.done)
    const available=s.passive&&!s.travel&&!s.done&&!s.voyage17&&!s.muster15&&!s.map&&!p.wrap19&&
      !s.job27?.active&&!s.duty?.on&&!job?.work22?.near&&!job?.work22?.taut&&!s.hold&&
      task.kind!=='carry'&&task.kind!=='wheel'&&task.kind!=='march'&&task.kind!=='dark'&&
      hypot(p.pos.x-goal.x,p.pos.z-goal.z)>2.362&&p.grounded&&abs(p.foot)<.17
    const E=held('KeyE')||held('Enter')
    if(!E)cool=false
    let focus=null,best=4.547
    if(available)for(const m of looms){
      if(m.q.broken||m.overhead.broken||m.angular.broken)continue
      const v=m.ledger
      const dx=v.x-p.pos.x,dz=v.z-p.pos.z
      const distance=p.pos.distanceToSquared(v)
      if(distance>best||-dx*sin(p.yaw)-dz*cos(p.yaw)<-.036)continue
      const front=(p.pos.x-m.kit28.origin.x)*m.s
      if(front<.823)continue
      const len=delta.subVectors(v,p.pos).length()
      contact.surface=null
      if(g.wallDistance(p.pos,delta.normalize(),len,contact)<len-.02&&contact.surface?.part19!==m.q)continue
      focus=m;best=distance
    }
    if(source&&source!==focus)source=null
    for(const m of looms)if(m!==focus&&!m.q.broken&&m.phase>0&&m.phase<1)turnLoom28(m,max(0,m.phase-dt*.414))
    if(!focus)return ''
    const i=focus.id,read=(mask>>i)&1
    const title=codes[i]+'号机　·　布边留字'
    if(E&&!cool){
      if(read){
        cool=true
        readCloth(i)
      }else{
        if(!source){source=focus;sound.play('use',0,.388)}
        const t=Math.min(1,focus.phase+dt/2.643)
        turnLoom28(focus,t)
        if(t===1){
          mask|=1<<i
          s.stats.cloth28=mask;cool=true
          readCloth(i)
          save()
        }
      }
    }
    if(read||focus.phase===1)return title+'　'+score()+' / 4　<kbd>E</kbd> 再看一遍'
    if(focus.phase>0)return '转动手轮　·　'+Math.round(focus.phase*100)+'%　'+(E?'保持按住':'按住 <kbd>E</kbd> 继续')
    return '按住 <kbd>E</kbd> 盘动'+codes[i]+'号织机　·　看布边上的字'
  }
  return {tick,clear,progress:()=>site?'织布间　·　布签 '+score()+' / 4':''}
}
