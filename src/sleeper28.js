import * as T from '../vendor/three.module.js'
import {pitch28} from './roof28.js'
const {sin,cos,hypot,abs,min,max,floor,ceil,PI}=Math,H=PI*.5
// This is a gameplay interior, not a measured reconstruction. Its
// salvaged rail, tarred sleeper and soil courses share a destructible
// support. Shafts and apertures are genuine sight lines in both directions.
export function sleeper28(ctx){
  const {site,p,rad,U,V,box,element,draw,rod,furniture,sign}=ctx
  const t=p.thickness=.509,level=2.531,D=V-t
  const oak=0x765134,creosote=0x46352b,steel=0x68594c,flange=0x9a8474
  const colors=[0x735338,0x674731,0x5e3e2a,0x675542,0x574736,0x594939]
  const color=()=>colors[floor(rad()*6)]
  p.material='oak';p.wood=oak;p.region27='depot';p.use='relay';p.clerestories=[]
  for(const axis of [0,1])for(const s of [-1,1]){
    const u=(axis?U:V)-t*.5,v=axis?D:U
    const along=(c,y,o=0)=>axis?[u*s+s*o,y,c]:[c,y,u*s+s*o]
    const dims=(w,h,d)=>axis?[d,h,w]:[w,h,d]
    const slab=(q,m,c,y,o,w,h,d,tone)=>box(m,...along(c,y,o),...dims(w,h,d),tone,q)
    function stack(lo,hi,a,b,post=false){
      const mid=(a+b)*.5,w=b-a
      const q=element('panel',...along(mid,(hi+lo)*.5),...dims(w,hi-lo,t),'oak',creosote,
         {side:s,axis,laminated28:true,bearing:post,wallType:post?'post':lo?'lintel':'sill',strength:post?1.274:.965,invisible:true})
      p.panels.push(q)
      if(post)p.bearings.push(q)
      const n=ceil((hi-lo)/.202),dy=(hi-lo)/n
      for(let j=0;j<n;j++){
        const y=lo+(j+.5)*dy
        for(const r of [-1,1]){
          const l=.116*r
          slab(q,'oak',mid,y,l,w-.006,dy-.007,.264+rad()*.013,color())
          for(const x of [-1,1]){
            const dx=x*(w*.5-.078)
            slab(q,'steel',mid+dx,y,l+r*.138,.015,.021,.036,j%3?steel:0x342f2c)
          }
          if(j%4===2)slab(q,'wire',mid,y+.016,l+r*.136,w,.016,.031,0xbeaf8e)
        }
      }
      for(const dir of [-1,1])for(const r of [-1,1]){
        const m=mid+dir*(w*.5-.186)
        slab(q,'zinc',m,(lo+hi)*.5,.271*r,.112,hi-lo,.021,steel)
        slab(q,'steel',m,(lo+hi)*.5,.319*r,.037,hi-lo,.081,steel)
        slab(q,'zinc',m,(lo+hi)*.5,.364*r,.083,hi-lo,.046,flange)
        for(let i=0;i<ceil((hi-lo)/.594);i++)slab(q,'steel',m,lo+.115+.546*i,.391*r,.045,.027,.033,steel)
      }
      return q
    }
    const a=axis?.637:.858,lo=axis?(s>0?1.691:1.167):0,hi=axis?(s>0?1.943:1.536):2.204
    const L=stack(0,level,-v,-a,true),R=stack(0,level,a,v,true)
    if(lo)stack(0,lo,-a,a)
    const head=stack(hi,level,-a,a)
    const [x,y,z]=p.toWorld(...along(0,(hi+lo)*.5))
    const gate={p,axis,x,y,z,level:0,side:s,low:lo,high:hi,width:2*a,door:!axis,dx:axis?s:0,dz:axis?0:s}
    site.portals.push(gate);p.apertures.push(gate)
    if(!axis){
      p.doors.push(gate)
      sign(head,'聯絡所',0,2.395,(V+.138)*s,s<0?PI:0,1.247,.268,creosote)
      slab(head,'oak',0,2.181,0,2*a+.039,.089,t+.094,oak)
      slab(head,'slate',0,.019,.016,2*a,.063,t+.245,0x7f6d5c)
      for(const dir of [-1,1]){
        const parent=dir>0?R:L
        slab(parent,'oak',dir*a,1.096,.034,.112,2.163,t+.21,0x4f3a29)
        for(const h of [.243,1.351,1.908])slab(parent,'wire',dir*a,h,.037,.12,.073,t+.217,0x784e30)
      }
    }else{
      slab(head,'oak',0,hi+.029,-.043,2*a,.099,t+.135,0x815939)
      for(let j=-3;j<=3;j++)slab(head,'linen',j*.172,hi-.054,.296,.18,.165+.095*rad(),.031,0xcdbc8f)
    }
  }
  p.tint=0x68503d
  box('floor',0,.004,0,p.w,.06,p.d,0x866d50,null)
  const n=ceil((p.w-t*2)/.227)
  for(let j=0;j<n;j++){
    const width=(p.w-2*t)/n,X=(j+.5-n*.5)*width
    box('oak',X,.022,0,width-.006,.036,p.d-2*t,color(),null)
  }
  for(const s of [-1,1]){
    const x=(U-t-.109)*s
    const q=element('beam',x,level-.128,0,.183,.248,p.d-.62,'oak',oak,{axis:1,side:s,strength:1.489})
    for(const r of [-1,1]){
      const z=r*(D-.116)
      const pillar=element('panel',x,1.164,z,.191,2.324,.201,'oak',color(),{axis:1,side:s,strength:1.254,bearing:true,invisible:true})
      p.panels.push(pillar);p.bearings.push(pillar)
      draw('tube','oak',x,1.164,z,.114,2.324,.114,oak,pillar)
      rod(q,[x,1.842,z],[x-s*.517,2.378,z],.086,'oak',color())
      rod(q,[x,1.853,z],[x,2.417,z-r*.563],.088,'oak',color())
      for(const h of [.139,1.918,2.126]){
        draw('tube','zinc',x,h,z,.121,.082,.121,steel,pillar)
      }
    }
  }
  const half=V+.121,W=(p.w+.285)/4,tilt=.047
  for(const s of [-1,1])for(let j=0;j<4;j++){
    const x=(j-1.5)*W,z=s*half*.5
    const h0=p.h-.339-abs(z)*tilt
    const q=element('roof',x,h0,z,W,.703,half,'oak',0x68452b,{invisible:true,strength:1.67,slope28:s*tilt,laminated28:true})
    pitch28(q,q.box);p.decks.push(q)
    const a=Math.atan(s*tilt)
    for(let i=0;i<12;i++){
      const v=z+half*((i+.5)/12-.5)
      const y=h0-s*tilt*(v-z)
      box('oak',x,y-.264,v,W-.004,.147,half/12-.006,color(),q,a)
      box('zinc',x,y-.183,v,W,.021,.152,steel,q,a)
      box('steel',x,y-.118,v,W,.104,.037,steel,q,a)
      box('zinc',x,y-.061,v,W,.041,.086,flange,q,a)
      if(i%3===0)box('steel',x,y-.131,v+.033,W-.093,.068,.039,0x5c554b,q,a)
    }
    for(let j=0;j<7;j++){
      const dx=x+W*((j+.5)/7-.5)
      box('oak',dx,h0+.04,z,W/7-.008,.164,half,color(),q,a)
      box('zinc',dx,h0+.137,z,.154,.023,half,steel,q,a)
      box('zinc',dx,h0+.189,z,.032,.093,half,steel,q,a)
      box('zinc',dx,h0+.246,z,.083,.041,half,flange,q,a)
    }
    box('dust',x,h0+.318,z,W,.118,half,0x785739,q,a)
    for(let i=0;i<28;i++){
      const X=x+(rad()-.5)*W,Z=z+(rad()-.5)*half
      draw('chip','dust',X,h0-s*tilt*(Z-z)+.374,Z,.094+rad()*.153,.04+rad()*.074,.093+rad()*.124,0x897252,q,rad()*.54,rad()*3)
    }
  }
  const desk=furniture('exchange28',U-t-.604,.014,-H,.952,0xddc0a2)
  const standing=new T.Vector3(...p.toWorld(desk.x-1.288,0,.021))
  const eye=new T.Vector3(...p.toWorld(desk.x-.496,1.122,.026))
  p.instrument28={standing,eye,q:desk.q,caption:'靠墙总机'}
  furniture('reelcart28',-U+t+.508,-.863,.362,.886)
  furniture('railbox28',-U+t+.845,.856,.008,.849)
  for(let i=0;i<4;i++){
    const r=desk.q,x=U-t-.199-i*.034
    const l=.76+i*.057
    rod(r,[x-.041,1.36,l],[x,2.05,l],.011,'wire',0x907e6a,true)
    rod(r,[x,2.05,l],[x,2.182,D+.671],.011,'wire',0x907e6a,true)
  }
  const lamp=element('lamp',.531,2.177,.342,.181,.234,.196,'zinc',0x85826e,{invisible:true,ray:true,strength:.068})
  rod(lamp,[.531,2.621,.342],[.531,2.298,.342],.014,'wire',0x756355,true)
  draw('tube','zinc',.531,2.275,.342,.061,.161,.061,steel,lamp)
  draw('conic','zinc',.531,2.179,.342,.139,.122,.139,0x5c6955,lamp)
  draw('round','shine',.531,2.108,.342,.046,.066,.046,0xffdc88,lamp)
  site.lamps.push({part:lamp,x:p.x+.531,y:2.059,z:p.z+.342,p,level:0,power:1.237})
}
