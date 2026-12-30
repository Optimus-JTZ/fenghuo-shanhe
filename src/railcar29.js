import * as T from '../vendor/three.module.js'
import {carriage28} from './carriage28.js'
import {prop19} from './set19.js'
import {texture} from './materials.js'
import {snow29} from './winter29.js'
const {abs,min,max,PI,sin,cos}=Math,H=PI*.5
const signs=new Map()
export function id29(label,serial){
 const key=label+serial
 if(!signs.has(key)){
   const map=texture(768,288,(c,w,h)=>{
     c.fillStyle='#292e25';c.fillRect(0,0,w,h)
     c.fillStyle=c.strokeStyle='#ebddba';c.lineWidth=6;c.strokeRect(11,11,w-22,h-22)
     c.textAlign='center';c.font='bold 112px KaiTi,STKaiti,SimSun,serif'
     c.fillText(Array.from(label).reverse().join('　'),w*.49,137,w-84)
     c.fillRect(68,167,w-136,4)
     c.font='bold 65px SimSun,serif';c.fillText(serial,w*.5,246)
     for(let j=0;j<1416;j++){
       c.fillStyle=j%4?'rgba(52,36,20,.41)':'rgba(229,215,178,.17)'
       c.fillRect(j*181.2%w,j*49.32%h,.4+j%9,.7+j%2)
     }
   },false)
   signs.set(key,new T.MeshStandardMaterial({map,roughness:.85}))
 }
 return signs.get(key)
}
export function railcar29(ctx,origin,labels){
 const {site}=ctx
 const {x,z,damaged}=origin
 const m=id29(...labels)
 const van=carriage28(ctx,origin,{
   skipPanel:(s,b,i)=>damaged&&b<0&&s>0&&i===1,
   skipRoof:j=>damaged&&j===1,
   panel({s,b,c,q,pad,draw}){
     if(s===b){
       draw('box','zinc',1.417*s,pad+1.19,c,s*H,q,0x674937,1.513,.627,.058)
       draw('plane',m,1.452*s,pad+1.19,c,s*H,q,0xffffff,1.448,.544,1)
     }
   },
   fit({draw,model,solid,boxes,roof,panels,pad,fixed}){
     const cargo=damaged?['fuel28','reelcart28','snowload29']:['snowload29','railbox28','railbox28','snowload29']
     const support=[]
     for(let i=0;i<cargo.length;i++){
       const name=cargo[i],o=prop19(name),s=i<2?1:-1
       const scale=name==='snowload29'?.741:name==='fuel28'?.566:.865
       const X=(i%2===0?-1:1)*.592,Z=s*4.115,y=pad+.018
       const q=solid('goods',X,y,Z,o.w*scale,o.h*scale,o.d*scale,1.157)
       const a=s>0?PI:0
       q.model=name
       draw(o.g,o.mat,X-o.u*scale*cos(a),y-o.low*scale,Z-o.v*scale*cos(a),a,q,0xffffff,scale,scale,scale)
       boxes.push(q);support.push(q)
     }
     if(damaged){
       const o=prop19('mitt29'),q=support[2],high=q.box.max.y+.023
       const mitt=draw(o.g,o.mat,q.X-x,high,q.Z-z+.073,.513,q,0xf9dcc9,1.094,1.094,1.094)
       site.mittens29={q,mitt,x,z,standing:new T.Vector3(x-.286,pad,z-2.833),eye:new T.Vector3(q.X,high+.078,q.Z+.074)}
     }
     if(!damaged){
       for(let k=0;k<2;k++){
          const parent=support[k===0?1:2]
          const o=prop19('railbox28'),scale=.795,Y=parent.box.max.y-.003
          const q=solid('railbox',parent.X-x,Y,parent.Z-z,o.w*scale,o.h*scale,o.d*scale,.954)
          model('railbox',parent.X-x,Y,parent.Z-z,PI*k,q,0xe1c5ac,scale)
          parent.carries27=[q];boxes.push(q)
       }
     }
     for(const q of roof){
       const c=q.Z-z
       for(const s of [-1,1]){
         const x=.471*s
         draw('box',snow29(),x,pad+2.461,c,0,q,0xc9d1d7,.934,.026,2.431,0,-s*.102)
         draw('box',snow29(),1.125*s,pad+2.344,c,0,q,0xbdb9ae,.351,.031,2.35,0,-s*.247)
       }
     }
     if(damaged){
       const q=solid('charred',1.35,pad-.047,-3.961,.122,.583,1.714,.657)
       for(let j=0;j<16;j++){
         const r=(j%5)*.058,l=.163+.311*abs(sin(3.36*j))
         draw('box','oak',1.341,pad+.063+j*.038,-3.918+r,0,q,j%2?0x604734:0x3c3127,.096,.033,l,.16*sin(j),0,.124)
       }
       // A scorched side has collapsed. Keep the low remaining wall as
       // a projectile surface and an actual safety lip, below eye height.
       const lip=q
       draw('box','oak',1.35,pad+.238,-3.961,0,lip,0x46332b,.121,.584,1.714)
       panels.push(lip)
       for(let j=0;j<8;j++){
         draw('box','oak',1.348,pad+.509+.089*sin(.73*j),-4.659+j*.203,0,lip,0x46352b,.144,.183+.217*abs(sin(j*.855)),.196,.041,0,.027)
       }
     }
   }
 })
 van.name29=labels[0]+' · '+labels[1]
 ;(site.vans29??=[]).push(van)
 return van
}
