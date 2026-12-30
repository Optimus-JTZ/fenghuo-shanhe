import {approachStation27} from './route19.js'
import * as T from '../vendor/three.module.js'
const {abs,hypot,min,max,round,sin,cos,PI}=Math,V=T.Vector3
const origin=new V(0,0,10)
export const safeStop22=(a,x,z,r=.438)=>{
 if(!a.allowed19(x,z))return false
 for(const f of a.site19?.stairs||[]){
   if(f.low||f.flight.broken)continue
   const {p,lane,width,run}=f
   if(abs(p.u(x,z)-lane)<width*.5+.19&&abs(p.v(x,z))<run*.5+.196)return false
 }
 for(const b of a.grid19.query(x-r,z-r,x+r,z+r)){
   if(b.disabled||b.max.y<.016||b.min.y>1.773||b.part19?.kind==='pane')continue
   if(x>b.min.x-r&&x<b.max.x+r&&z>b.min.z-r&&z<b.max.z+r)return false
 }
 return true
}
// Look for a place just inside an actual door. A ruined passage can
// transfer its checkpoint to another door or to the sheltered porch.
export function stationRoute27(site,start,dest){
 return approachStation27(site,start,dest)&&approachStation27(site,origin,dest)
}
export function findStop22(site,index,start=origin){
 const p=site.plots[index]
 if(!p)throw Error('缺少接应点 '+site.place+' / '+index)
 const dest=new V(),probe=new V(),source=new V(start.x,0,start.z)
 const doors=p.doors.slice().sort((d,e)=>
   hypot(d.x,d.z-3)-hypot(e.x,e.z-3))
 const desk=p.instrument28
 if(desk&&!desk.q.broken&&safeStop22(site.area,desk.standing.x,desk.standing.z)&&stationRoute27(site,source,desk.standing)){
   const b=doors[0]
   return {point:desk.standing.clone(),approach:probe.set(b.x+b.dx*.59,0,b.z+b.dz*.59),side:desk.caption||'东屋总机',p,inside:true,dx:0,dz:1,desk}
 }
 for(const depth of [1.413,.957,.663,1.769,2.042,-.815,-1.415,-2.136]){
   for(const b of doors){
     const {x,z,dx,dz}=b
     dest.set(x-dx*depth,0,z-dz*depth)
     probe.set(x+dx*.59,0,z+dz*.59)
     if(!safeStop22(site.area,dest.x,dest.z)||depth>0&&!safeStop22(site.area,probe.x,probe.z,.428))continue
     if(!stationRoute27(site,source,dest))continue
     return {point:dest,approach:probe,side:depth>0?'门内':'门外',p,inside:depth>0,dx,dz}
   }
 }
 for(let j=0;j<186;j++){
   const angle=j*2.4,t=2.64+j*.06
   dest.set(p.x+t*cos(angle),0,p.z+t*sin(angle))
   if(!safeStop22(site.area,dest.x,dest.z,.53)||!stationRoute27(site,source,dest))continue
   return {point:dest,approach:dest.clone(),side:'近旁',p,inside:false,dx:0,dz:1}
 }
 // A player in a newly enclosed pocket can still reach the equipment on
 // their side. Do not relocate it through the breach on the other side.
 for(let j=0;j<158;j++){
   const angle=j*2.4,t=.84+.065*j
   dest.set(source.x+t*cos(angle),0,source.z+t*sin(angle))
   if(!safeStop22(site.area,dest.x,dest.z,.419)||!approachStation27(site,source,dest))continue
   return {point:dest,approach:dest.clone(),side:'临时接线处',p,inside:false,dx:0,dz:1}
 }
 throw Error('通道与门廊均堵塞 '+p.label)
}
export const road22=(api,kind)=>(at,sequence,task,story)=>({...api.op(at,kind,task,story,sequence.length),stops22:sequence})
export const involved22=q=>!!q?.stops22
export function sign22(seed,step,index,order){
 // A clerk has to compare two fields, not just recognise a numeral.
 const salt=((Math.imul(seed^Math.imul(step+19,698897519),73307)>>>0)+523*index+769*order)>>>0
 const seal=['甲','乙','丙','丁','戊','己','庚','辛','壬','癸']
 const n=11+(salt%86),series=n%10,offset=(3+Math.floor(salt/32)%6)%10
 const good=seal[series]+'字 '+n+' 号'
 const rows=[seal[(series+offset)%10]+'字 '+n+' 号',seal[series]+'字 '+(n>46?n-31:n+28)+' 号']
 const answer=1+(Math.floor(salt/1369)%3)
 rows.splice(answer-1,0,good)
 return {answer,good,rows,count:1+(Math.floor(salt/231)%3)}
}
const axis=new V(),up=new V(0,1,0),tmp=new T.Object3D()
export function lineModel22(){
 const part=new T.CylinderGeometry(.016,.016,1,8,1,true)
 const mat=new T.MeshStandardMaterial({color:0x36291b,roughness:.714,metalness:.228})
 const line=new T.InstancedMesh(part,mat,2304)
 line.frustumCulled=false;line.castShadow=true;line.receiveShadow=true
 line.instanceMatrix.setUsage(T.DynamicDrawUsage)
 line.name='沿路放线';line.visible=false;line.count=0
 let total=0,record=new V()
 function set(i,a,b){
   axis.subVectors(b,a);const len=axis.length()
   tmp.scale.set(1,len,1);tmp.position.lerpVectors(a,b,.5)
   if(len>.00001)tmp.quaternion.setFromUnitVectors(up,axis.multiplyScalar(1/len))
   tmp.updateMatrix();line.setMatrixAt(i,tmp.matrix)
 }
 function clear(){line.count=0;line.visible=false;total=0}
 const coord=new V(),low=new V(),high=new V(),lift=new V()
 function add(p,first=false,land=false){
   if(first){clear();record.copy(p);record.y=.062;line.visible=true}
   coord.set(p.x,p.y+.056,p.z)
   if(total>2296){
     // If the player explores for a long time, spool old lengths in
     // chunks, leaving the recent trail and loose tail intact.
     line.instanceMatrix.array.copyWithin(0,256*16,total*16);total-=256
   }
   if(coord.distanceTo(record)>.266||land){set(total++,record,coord);record.copy(coord)}
   low.copy(coord);low.y+=.048
   high.copy(coord);high.y+=land?.45:.811
   lift.lerpVectors(high,record,.351);lift.y-=.121
   set(total,record,low);set(total+1,low,lift);set(total+2,lift,high)
   line.count=total+3;line.instanceMatrix.needsUpdate=true
 }
 return {line,clear,add}
}
