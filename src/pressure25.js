// Gameplay pressure visibility. A close hit should not remove a pane on
// the far side of a sound wall. Gather the occluders before any segment
// is removed, so that the answer does not depend on iteration order.
const {min,max,abs,sqrt}=Math
function segmentBox(a,dx,dy,dz,b,len){
 let low=0,high=1
 const l=b.min,h=b.max
 if(abs(dx)<1e-8){if(a.x<=l.x||a.x>=h.x)return 0}
 else{
   const x=(l.x-a.x)/dx,y=(h.x-a.x)/dx
   low=max(low,min(x,y));high=min(high,max(x,y))
   if(low>=high)return 0
 }
 const slope=b.pitched28?b.part19.slope28:0
 const ay=slope?a.y+slope*(a.z-b.part19.Z):a.y
 const lo=slope?b.part19.Y-b.part19.H*.5:l.y,hi=slope?b.part19.Y+b.part19.H*.5:h.y
 dy+=slope*dz
 if(abs(dy)<1e-8){if(ay<=lo||ay>=hi)return 0}
 else{
   const x=(lo-ay)/dy,y=(hi-ay)/dy
   low=max(low,min(x,y));high=min(high,max(x,y))
   if(low>=high)return 0
 }
 if(abs(dz)<1e-8){if(a.z<=l.z||a.z>=h.z)return 0}
 else{
   const x=(l.z-a.z)/dz,y=(h.z-a.z)/dz
   low=max(low,min(x,y));high=min(high,max(x,y))
 }
 // Ignore shallow grazes, the struck surface itself and seams shared
 // with the receiver. Map boundaries and navigation proxies are excluded.
 if(low>=high||low*len<.039||(1-low)*len<.125)return 0
 return (high-low)*len
}
const screens=new Set(['panel','floor','roof','sack','revetment','shutter20','iron'])
export function gather25(boxes,at,radius){
 const list=[]
 for(const b of boxes){
    const part=b.part19
    if(!part||b.disabled||b.walkOnly19||part.broken||!screens.has(part.kind))continue
    if(part.grid&&!b.patch19)continue
    if(b.distanceToPoint(at)>radius||b.containsPoint(at))continue
    list.push(b)
 }
 return list
}
export function shelter25(boxes,a,p,receiver){
 const dx=p.x-a.x,dy=p.y-a.y,dz=p.z-a.z
 const d=sqrt(dx*dx+dy*dy+dz*dz)
 if(d<.267)return 1
 let shield=0
 for(let j=0;j<boxes.length;j++){
    const b=boxes[j],q=b.part19
    if(q===receiver)continue
    if(q.kind==='panel'&&receiver.kind==='panel'&&q.p===receiver.p&&q.axis===receiver.axis&&q.side===receiver.side)continue
    const thickness=segmentBox(a,dx,dy,dz,b,d)
    if(thickness<.057)continue
    const fabric=q.material==='linen'||q.material==='paper'
    const reduction=fabric?.117:q.material==='oak'||q.material==='wood'?.547:q.kind==='sack'?.686:.813
    shield+=min(1,thickness/.193)*reduction
    if(shield>=1.2)break
 }
 return max(.083,1-shield)
}
