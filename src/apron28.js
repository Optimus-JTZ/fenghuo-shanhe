import * as T from '../vendor/three.module.js'
import {prop19} from './set19.js'
import {rng} from './materials.js'
import {earthFinish28} from './loam28.js'
const {abs,cos,sin,PI,hypot,floor,ceil,max,min}=Math,H=PI/2
const V=T.Vector3
// Exterior details are evaluated after the original damage slots. Never
// consume a random number from the original sequence, including on reload.
export function apron28(ctx){
  const {site,rect,addPart,claim,pick}=ctx
  const {area,plots,fabric}=site
  const rand=rng(3271673+site.place.split('').reduce((n,x)=>n*31+x.charCodeAt(0)>>>0,91))
  const pose=new T.Object3D(),axis=new V(),up=new V(0,1,0)
  const stats=site.apron28={stock:[],pieces:[],low:0,lost:[],plants:0,tris:0}
  for(const p of site.append28||[]){
    claim.push([p.x,p.z,p.hx+.116,p.hz+.116])
    for(const b of p.doors)ctx.doors.push([b.x,b.z])
  }
  function draw(owner,geo,mat,x,y,z,w,h,d,tone,rx=0,ry=0,rz=0){
    pose.position.set(x,y,z)
    pose.rotation.set(rx,ry,rz,'YXZ');pose.scale.set(w,h,d);pose.updateMatrix()
    return fabric.add(geo,mat,pose.matrix,tone,owner)
  }
  const box=(q,m,...a)=>draw(q,'box',m,...a)
  function rod(q,a,b,R,mat='oak',tone=0x895f3d,rect=false){
    axis.set(b[0]-a[0],b[1]-a[1],b[2]-a[2])
    const length=axis.length()
    if(length<.00001)return
    pose.position.set((a[0]+b[0])*.5,(a[1]+b[1])*.5,(a[2]+b[2])*.5)
    pose.quaternion.setFromUnitVectors(up,axis.normalize());pose.scale.set(R,length,R)
    pose.updateMatrix()
    return fabric.add(rect?'box':'tube',mat,pose.matrix,tone,q)
  }
  function place(key,x,z,angle=0,scale=1,{pad=.122,rad=.943,free=true,force=1.156,m='oak',tint=0xffffff,base=null,kind='furniture',mask=null}={}){
    const o=prop19(key),c=cos(angle),s=sin(angle)
    const [u,v,b,w,d,h]=mask||[o.u,o.v,o.low,o.w,o.d,o.h-o.low]
    const W=(abs(c*w)+abs(s*d))*scale,D=(abs(c*d)+abs(s*w))*scale
    const test=pick(x,z,W*.5,D*.5,rad,free,pad)
    if(!test){stats.lost.push([key,x,z]);return null}
    const [X,Z]=test,y=base??site.y27(X,Z)
    const q=addPart(rect(X,y,Z,W,h*scale,D),kind,m,m==='steel'?0x655848:0x785534,force)
    q.model=key;q.open28=true
    const ox=X-(u*c+v*s)*scale,oz=Z-(v*c-u*s)*scale
    const rec=draw(q,o.g,o.mat,ox,y-b*scale,oz,scale,scale,scale,tint,0,angle)
    stats.tris+=o.g.index.count/3
    const item={key,x:X,z:Z,y,W,D,o,q,rec}
    stats.stock.push(item);stats.pieces.push(q)
    claim.push([X,Z,W*.5,D*.5])
    return item
  }
  // Each bay of the enclosure has its own stone footing, coping and
  // collision. A gap blown into one bay opens a new route at that point.
  function bank(x,z,across,length,height,brick=false,step=1.217){
    const n=ceil(length/step),L=length/n,d=brick?.373:.342
    const w=across?d:L,depth=across?L:d
    const mat=brick?'brick':earthFinish28()
    const hue=brick?0x986647:[0xc0ad97,0xccbdab,0xbfb19c][floor(rand()*3)]
    for(let j=0;j<n;j++){
      const u=L*(j+.5-n*.5),X=x+(across?0:u),Z=z+(across?u:0)
      const y=site.y27(X,Z)-.068,h=height+.067+rand()*.032
      const q=addPart(rect(X,y,Z,w-.002,h,depth-.002),'revetment','slate',0x91816d,brick?1.161:.753)
      stats.pieces.push(q);stats.low++
      q.bank28=true;q.open28=true
      const cx=(u,y,v)=>across?[X+v,y,Z+u]:[X+u,y,Z+v]
      const dim=(a,b,c)=>across?[c,b,a]:[a,b,c]
      box(q,mat,X,y+h*.5,Z,w,h,depth,hue)
      box(q,'slate',X,y+.11,Z,...dim(L,.213,d+.079),0x806e55)
      for(const s of [-1,1]){
        for(let k=0;k<3;k++){
          box(q,'slate',...cx(L*(k-1)/3,y+.137,s*(d+.087)*.5),...dim(L/3-.017,.183,.047),k===1?0x827663:0xa79781)
        }
      }
      const copes=ceil(L/.227)
      box(q,'slate',X,y+h+.042,Z,...dim(L,.066,d+.079),0x816f5d)
      for(let i=0;i<copes;i++){
        const U=(i+.5)*L/copes-L*.5
        const h0=y+h+.117+rand()*.013
        box(q,'slate',...cx(U,h0,0),...dim(L/copes-.006,.086,d+.116),rand()>.24?0x928780:0x726657,across?0:.078,0,across?.078:0)
      }
      if(j===0||j===n-1){
        const U=(j===0?1:-1)*(.124-L*.5)
        box(q,'brick',...cx(U,y+h*.516,0),...dim(.267,h*1.063,d+.109),0x895e42)
        box(q,'slate',...cx(U,y+h+.157,0),...dim(.354,.146,d+.201),0x786655)
      }
    }
    claim.push([x,z,across?d*.61:length*.5,across?length*.5:d*.61])
  }
  return {ctx,site,stats,rand,place,box,draw,rod,bank}
}
