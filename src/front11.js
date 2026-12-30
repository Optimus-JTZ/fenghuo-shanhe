import {Vector3 as V} from '../vendor/three.module.js'

// Group, sector and timing are separate. A section moves in files; adjacent
// sections overlap, but successive men never need exactly the same place.
const layout={
  first:   [[1,0,4],[4,-8,3],[7,8,4],[12,0,4]],
  second:  [[.9,8,5],[3,16,4],[9,0,3],[13,16,5],[19,8,4]],
  breach:  [[1,-16,1],[2.2,-8,2],[6,-16,2],[10,-8,2]],
  last:    [[1,-8,2],[3,-16,2],[7,-8,2],[10,-16,2],[13,-8,1]],
  west:    [[.85,-8,5],[3,-16,3],[7,0,4],[11,-8,4],[14,-16,3]],
  roofhold:[[1,0,4],[3,-8,4],[6,8,4],[12,0,4]],
  raiders: [[1,8,6],[4,16,4],[9,0,4],[13,8,6],[18,16,3]],
  press:   [[1,-16,5],[3,-8,5],[9,0,6],[14,-8,4],[19,-16,5]],
  blockade:[[1,16,5],[3,8,4],[7,0,4],[13,8,5],[17,16,4]],
  stand:   [[1,0,6],[5,-8,4],[8,8,5],[12,-16,4],[17,0,4],[21,16,5],[26,8,4]]
}
export const contests={
  first:['掩护街口撤退',23,8],second:['撑到东头机枪开火',29,11],
  west:['阻止敌兵靠近西墙',23,9],roofhold:['瞄准街口引导火力',32,9],raiders:['守住东侧缺口',28,12],
  press:['争取转移时间',28,12],blockade:['压住东侧进攻',26,10],stand:['掩护最后一批伤员',38,18]
}
export const roster11={},slots11={}
let slots=0
for(const [name,rows] of Object.entries(layout)){
  const inside=name==='breach'||name==='last'
  const roof=name==='roofhold'||name==='raiders'
  slots11[name]=slots
  const list=roster11[name]=[]
  for(const [t,x,count] of rows)for(let i=0;i<count;i++){
    list.push(inside?[t+1.39*i,x,x+(i?1.29:-.68),2.84+i*1.15]:
      [t+i*.43,x,roof?-22+i*.68:-10.6-1.62*i])
    slots++
  }
  list.sort((a,b)=>a[0]-b[0])
}

// Room-only pursuit. A moving enemy must be able to round the same crate the
// player can hide behind. Share a small walkability field for concurrent units.
export function rush11(game,p,foes){
  const q=.32,w=201,h=170,flow=new Int32Array(w*h),queue=new Int32Array(w*h)
  const x=i=>(i%w)*q-32,z=i=>Math.floor(i/w)*q,steps=[1,-1,w,-w,w+1,w-1,1-w,-1-w]
  const idx=v=>Math.round(v.z/q)*w+Math.round((v.x+32)/q)
  const near=v=>{
    let t=idx(v),k=-1,d=Infinity
    for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){
      const i=t+w*b+a
      if(i<0||i>=w*h||flow[i]===-1)continue
      const r=(v.x-x(i))**2+(v.z-z(i))**2
      if(r<d){d=r;k=i}
    }
    return k
  }
  let goal=-1,stamp=-10
  function build(time){
    flow.fill(-2)
    for(const b of game.contactArea.solids){
      if(b.disabled||b.rayOnly||b.max.y<.09||b.min.y>1.58||b.max.z<0)continue
      const x1=Math.max(0,Math.ceil((b.min.x+31.66)/q)),x2=Math.min(w-1,Math.floor((b.max.x+32.34)/q))
      if(x2<x1)continue
      for(let j=Math.max(0,Math.ceil((b.min.z-.34)/q));j<=Math.min(h-1,Math.floor((b.max.z+.34)/q));j++)
        flow.fill(-1,j*w+x1,j*w+x2+1)
    }
    goal=idx(p.pos);stamp=time
    const start=near(p.pos)
    if(start<0)return
    let len=1;queue[0]=start;flow[start]=start
    for(let j=0;j<len;j++){
      const i=queue[j]
      for(const d of steps){
        const k=i+d
        if(flow[k]!==-2||x(k)<-31.32||x(k)>31.32||z(k)<.63||z(k)>53.31)continue
        if(Math.abs(d)>1&&Math.abs(d)!==w){
          const b=Math.sign(d)*w
          if(flow[i+b]===-1||flow[k-b]===-1)continue
        }
        flow[k]=i;queue[len++]=k
      }
    }
  }
  const eye=new V(),at=new V()
  return function charge(a,dt,time){
    if(stamp>time||time-stamp>.54||goal!==idx(p.pos)&&time-stamp>.115)build(time)
    const d=Math.hypot(a.pos.x-p.pos.x,a.pos.z-p.pos.z)
    const here=near(a.pos),n=flow[here]
    if(!(n>=0))return 0
    const flank=(a.id%3-1)*Math.min(.48,d*.16)
    if(d<1.19&&game.sight(eye.copy(a.pos).setY(1.12),p.pos)){a.speed=0;return 0}
    const close=d<2.1&&game.sight(eye.copy(a.pos).setY(.32),at.copy(p.pos).setY(.32))
    let dx=(close?p.pos.x:x(n))-a.pos.x,dz=(close?p.pos.z:z(n))-a.pos.z
    const l=Math.hypot(dx,dz)||1
    dx/=l;dz/=l
    const ux=dx
    dx+=dz*flank*.21;dz-=ux*flank*.21
    for(const b of foes)if(b!==a&&b.live){
      const X=a.pos.x-b.pos.x,Z=a.pos.z-b.pos.z,r=Math.hypot(X,Z)
      if(r<.81&&r>.001){dx+=X*(.81-r)*2.33/r;dz+=Z*(.81-r)*2.33/r}
    }
    a.speed=Math.min(a.speed+12*dt,3.18*a.profile.tempo*(a.wound==='leg'?.48:1),Math.max(.37,(d-1.04)*3.86))
    const speed=a.speed*dt/Math.max(1,Math.hypot(dx,dz))
    game.collide(a.pos,dx*speed,dz*speed)
    return Math.min(1,a.speed*.76)
  }
}
