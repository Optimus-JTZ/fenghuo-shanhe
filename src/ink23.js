import * as T from '../vendor/three.module.js'
import {relief23} from './paperLight23.js'
import {texture,rng} from './materials.js'
const V=T.Vector3,PI=Math.PI,H=PI/2,up=new V(0,1,0)
const {hypot,sin,cos,max,min,abs}=Math
const clip=t=>max(0,min(1,t)),ease=t=>clip(t)*clip(t)*(3-2*clip(t))
// Original strokes of the traditional character 滿. Pairs are in local
// paper coordinates with a larger, slightly wavering final right hook.
const shapes=[
 [[.102,.106],[.211,.164],[.237,.202]],
 [[.054,.313],[.167,.364],[.194,.401]],
 [[.048,.674],[.103,.71],[.238,.477]],
 [[.277,.207],[.53,.176],[.916,.129]],
 [[.428,.067],[.45,.256],[.449,.319]],
 [[.717,.033],[.706,.202],[.672,.305]],
 [[.256,.375],[.517,.344],[.959,.298]],
 [[.328,.475],[.347,.639],[.339,.91]],
 [[.347,.495],[.617,.454],[.897,.417],[.936,.837],[.925,.913],[.822,.861]],
 [[.604,.368],[.632,.665],[.624,.922]],
 [[.479,.542],[.46,.685],[.381,.793]],
 [[.473,.671],[.541,.747],[.556,.798]],
 [[.773,.509],[.742,.673],[.672,.792]],
 [[.755,.652],[.828,.704],[.861,.797]]
]
const strokes=[]
let last=null,total=0
for(let j=0;j<shapes.length;j++){
 const row=shapes[j],points=[]
 for(let i=1;i<row.length;i++){
   const [u,v]=row[i-1],[a,b]=row[i]
   const n=Math.ceil(hypot(a-u,b-v)*99)
   for(let t=0;t<n;t++){
     const f=t/n,w=sin((j*36.15+i*13.7)+t*.489)*.0031*sin(f*PI)
     points.push({x:u+(a-u)*f+w,y:v+(b-v)*f+w*.64})
   }
 }
 const [x,y]=row.at(-1);points.push({x,y})
 const pause=j===3||j===7?14:6
 const length=points.length*.27+7.61
 strokes.push({points,prior:last,start:total+pause,end:total+pause+length,pause})
 last=points.at(-1);total+=length+pause
}
const sheets=[
 {x:35.215,y:.908,z:11.627,s:.044,theta:.026},
 {x:35.165,y:.9118,z:11.949,s:.053,theta:.001}
]
function sample(u,out){
 const clock=total*clip(u)
 for(let j=0;j<strokes.length;j++){
   const {points,prior,start,end,pause}=strokes[j]
   if(clock>end&&j<strokes.length-1)continue
   const first=points[0],from=prior||first
   let p=first.x,q=first.y,height=0
   if(clock<start){
      const a=clip(1+(clock-start)/pause)
      p=from.x+(p-from.x)*ease(a)
      q=from.y+(q-from.y)*ease(a)
      height=prior?.00671*sin(PI*a):.0092*(1-a)
   }else{
      const t=clip((clock-start)/(end-start))
      const f=(.45*t+.55*ease(t))*(points.length-1)
      const i=Math.floor(f),A=points[i],B=points[min(i+1,points.length-1)]
      p=A.x+(B.x-A.x)*(f-i)
      q=A.y+(B.y-A.y)*(f-i)
   }
   out.set(p-.5,height,.5-q)
   return out
 }
}
function worldPoint(sheet,point){
 const {x,y,z,s,theta}=sheet
 return point.set(x+point.z*s*cos(theta)-point.x*s*sin(theta),y+point.y+.0003,z+s*(point.x*cos(theta)+point.z*sin(theta)))
}
function graphite(sheet,second,group){
 const verts=[],tints=[],indices=[]
 const r=rng(second?9021:7051)
 const toPaper=v=>worldPoint(sheet,new V(v.x-.5,0,.5-v.y))
 const keys=[]
 for(const {start,end,points} of strokes){
   let first=verts.length/3
   for(let k=0;k<points.length;k++){
     const p=toPaper(points[k]),a=toPaper(points[max(0,k-1)]),b=toPaper(points[min(points.length-1,k+1)])
     const t=k/(points.length-1)
     const edge=.00064*(.78+sin(t*2.57)*.397+r()*.328)*(second?1:.937)
     const l=edge/(hypot(a.x-b.x,a.z-b.z)||1)
     const d=(a.z-b.z)*l,h=(b.x-a.x)*l
     const tone=.87+r()*.32
     for(const s of [-1,1]){
        verts.push(p.x+d*s,p.y,p.z+h*s)
        tints.push(.049*tone,.024*tone,.011*tone)
     }
     if(k){
       const n=first+2*k
       indices.push(n-2,n-1,n,n,n-1,n+1)
       // Invert the point sampling curve for exactly synchronized ink reveal.
       let lo=0,hi=1
       for(let i=0;i<12;i++){const m=(lo+hi)/2;if(.45*m+.55*ease(m)<t)lo=m;else hi=m}
       keys.push((start+hi*(end-start))/total)
     }
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(verts,3))
 g.setAttribute('color',new T.Float32BufferAttribute(tints,3))
 g.setIndex(indices)
 g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(verts.length/3*2),2))
 g.computeVertexNormals()
 const obj=new T.Mesh(g,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,depthWrite:true}))
 obj.name=second?'家书落款 · 满':'仓单空格 · 满';obj.receiveShadow=true
 group.add(obj)
 return u=>{
    let lo=0,hi=keys.length
    while(lo<hi){let i=(hi+lo)>>1;if(keys[i]<=u)lo=i+1;else hi=i}
    obj.visible=lo>0;g.setDrawRange(0,lo*6)
    return lo
 }
}
export function docket23(inked=false){
 return texture(864,1200,(c,w,h)=>{
   const r=rng(486)
   c.fillStyle='#dec393';c.fillRect(0,0,w,h)
   for(let i=0;i<18761;i++){c.fillStyle=r()>.5?'#fffaf32b':'#3e2d1816';c.fillRect(r()*w,r()*h,.7+r()*9,r()*2+.6)}
   for(let i=0;i<121;i++){
     const x=r()*w,y=r()*h,k=r()*94+8
     const g=c.createRadialGradient(x,y,0,x,y,k);g.addColorStop(0,'#93490e20');g.addColorStop(1,'#92481200')
     c.fillStyle=g;c.fillRect(x-k,y-k,2*k,2*k)
   }
   c.textBaseline='middle';c.textAlign='center'
   c.strokeStyle='#a4664e';c.lineWidth=4;c.strokeRect(41,43,w-82,h-85)
   c.lineWidth=1.4;c.strokeRect(51,55,w-103,h-111)
   c.font='bold 71px KaiTi, SimSun, serif';c.fillStyle='#793f29'
   c.fillText('單　倉　行　四',w*.5,117)
   c.lineWidth=2.4
   for(let i=0;i<6;i++)c.strokeRect(52+126.9*i,204,126.9,791)
   for(let j=0;j<=4;j++)c.strokeRect(52,205+158*j,761,158)
   c.font='bold 49px KaiTi, SimSun, serif';c.fillText('滬　北　　　民國廿六年十月',416,1064)
   for(const [j,name] of ['老周','沈硯','阿滿','張','何','陳'].entries()){
     const x=750-126.9*j
     if(j<3&&!inked)continue
     c.fillStyle='#2e241b';c.font='bold 79px KaiTi, SimSun, serif'
     for(let i=0;i<name.length;i++){
       if(i===1&&j===2)continue
       c.save();c.translate(x+r()*7,288+154*i+r()*8);c.rotate(r()*.15-.08);c.fillText(name[i],0,0);c.restore()
     }
     for(let i=0;i<(j===2?1:2);i++){
       c.lineWidth=6;c.strokeStyle='#4d3725e7';const t=598+i*171
       c.beginPath();c.moveTo(x-25,t);c.lineTo(x-4,t+18);c.lineTo(x+27,t-39);c.stroke()
     }
   }
   for(const y of [562,883]){
     const g=c.createLinearGradient(0,y-17,0,y+17);g.addColorStop(0,'#82552c00');g.addColorStop(.45,'#97662f52')
     g.addColorStop(.58,'#ffeaba85');g.addColorStop(1,'#e6ce9c00')
     c.fillStyle=g;c.fillRect(0,y-17,w,34)
   }
 },false)
}


const origin23=new V(-31.5209795854,-60.2457570008,-66.3946468414)
const direction23=new V(.318935499,.81878621146,.47735656214).normalize()
const fitted=new T.Quaternion().setFromEuler(new T.Euler(.374286843,0,.62426931,'ZXY'))
export function ledger23(parent,weapon){
 const group=new T.Group(),writer=new T.Group(),station=new T.Group()
 parent.add(group);group.add(station,writer)
 const {model}=weapon.hand23()
 const cast=relief23()
 const hand=new T.Group()
 hand.scale.set(-.001,.001,.001)
 writer.add(hand)
 hand.add(model)
 model.position.copy(origin23).multiplyScalar(-1).applyQuaternion(fitted)
 model.quaternion.copy(fitted)
 const wood=new T.MeshStandardMaterial({color:0x99744b,roughness:.754})
 const oil=new T.MeshStandardMaterial({color:0x72351d,roughness:.549})
 const mirror=new T.MeshStandardMaterial({color:0x494642,roughness:.489,metalness:.537})
 const graphiteMat=new T.MeshStandardMaterial({color:0x261c15,roughness:.58,metalness:.145})
 const pencil=new T.Group()
 hand.add(pencil)
 pencil.quaternion.setFromUnitVectors(up,direction23.clone().applyQuaternion(fitted))
 pencil.name='左手 · 短铅笔'
 for(const [mat,lo,hi,a,b,n] of [[graphiteMat,0,3.35,.19,.872,19],[wood,3.35,12.49,.873,3.87,18],[oil,12.49,116.39,3.858,3.858,6],
    [mirror,116.39,121.28,3.86,3.94,16],[oil,121.28,126.89,3.96,3.884,16]]){
    const body=new T.Mesh(new T.CylinderGeometry(b,a,hi-lo,n),mat)
    body.receiveShadow=body.castShadow=true
    body.position.y=(lo+hi)/2;pencil.add(body)
 }
 const grip=new V(49,-28,55).sub(origin23).applyQuaternion(fitted)
 grip.x=-grip.x;grip.multiplyScalar(.001)
 const paper=new T.Mesh(new T.PlaneGeometry(.288,.40,24,48),new T.MeshStandardMaterial({map:docket23(true),roughness:.816,side:T.DoubleSide}))
 cast.mount(paper.material)
 paper.rotation.set(-H,0,-H+.026)
 paper.name='交还的仓单 · 阿字旁的空格'
 paper.position.set(35.163,.9075,11.607)
 const v=paper.geometry.attributes.position
 for(let i=0;i<v.count;i++){
   const x=v.getX(i),y=v.getY(i)
   const fold=.00073*Math.exp(-((y-.012)**2/.000088))
   const turn=clip((-x-.111)*32)*clip((-y-.116)*14)
   v.setZ(i,.015*turn**2+fold+.0036*(x/.144)**10)
 }
 paper.geometry.computeVertexNormals();paper.castShadow=paper.receiveShadow=true
 station.add(paper)
 const a=graphite(sheets[0],false,station),b=graphite(sheets[1],true,station)
 const tip=new V(),end=new V(),anchor=new V()
 const result={wrist:new V(),tip,left:0,right:0,active:false}
 function pose(state,t){
   const sign=state?.stage==='sign',final=state?.stage==='finale'
   group.visible=final||sign
   writer.visible=(sign&&state.pen23ready)||final&&state.elapsed<.79
   result.active=writer.visible
   if(!writer.visible)cast.apply(false)
   if(!group.visible)return null
   const y=final?1:clip((state.actionProgress||0)*1.026)
   const first=clip((y-.024)/.379),other=clip((y-.549)/.44)
   result.left=a(first);result.right=b(other)
   if(!writer.visible)return null
   if(y<.403)worldPoint(sheets[0],sample(first,tip))
   else if(y<.549){
     const u=clip((y-.403)/.146)
     worldPoint(sheets[0],sample(1,tip));worldPoint(sheets[1],sample(0,end))
     tip.lerp(end,ease(u));tip.y+=.049*sin(PI*u);tip.x+=.045*sin(u*PI)
   }else worldPoint(sheets[1],sample(other,tip))
   const lift=(1-ease(y/.022))
   const leave=final?ease(state.elapsed/.79):0
   tip.y+=lift*(.018+.0033*sin(6.49*t))+.056*leave
   tip.x+=.012*lift-.129*leave
   tip.z+=.009*lift-.102*leave
   writer.position.copy(tip)
   writer.rotation.set(0,-H-.104+.16*sin(1.97*y)-.069*sin(y*17.7)+.009*sin(t*6.89)+.26*leave,0)
   result.wrist.copy(grip).applyQuaternion(writer.quaternion).add(tip)
   cast.apply(true,model,pencil,tip,result.wrist)
   return result
 }
 pose(null,0)
 return {group,writer,paper,pose,result,cast}
}
