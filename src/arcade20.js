import * as T from '../vendor/three.module.js'
import {addPlot19} from './plots19.js'
import {openLots19} from './structure19.js'
import {decorate19} from './set19.js'
import {integrity19} from './integrity19.js'
import {portals19} from './portals19.js'
import {grid19} from './spatial19.js'
import {hunt19} from './hunt19.js'
const V=T.Vector3,B=T.Box3,H=Math.PI/2
const {abs,min,max,ceil,hypot}=Math
const clamp=T.MathUtils.clamp
const plans20={
  rice:[-5.47,-35.31,0,6.03,2,'德昌米行','stores',.15,1],
  oil:[20.42,-35.78,0,6.55,2,'祥記油坊','stores',-.07,-1],
  wood:[-23.24,-4.18,H,7.55,2,'恆記木器','repair',2.287,-1],
  sauce:[-23.31,-19.65,H,8.74,2,'太和醬園','stores',.17,1],
  textile:[-23.15,-27.93,H,7.82,3,'同泰布莊','cloth',-.16,-1],
  grain:[23.10,-4.2,-H,7.82,3,'大成糧行','stores',-2.34,1],
  tea:[23.32,-11.75,-H,7.2,2,'茂源茶棧','tea',0,1],
  grocery:[23.4,-27,-H,8.34,3,'和泰南貨','desk',.02,-1]
}
const storefront=['德昌米行','祥记油坊','恒记木器','太和酱园','同泰布庄','大成粮行','茂源茶栈','和泰南货']
export const rise20=(p,l)=>l*p.rise+(l?p.arcade20?.pad||0:0)
// Keep the original facade stonework aligned to the old casements. Doors
// beside stacked deliveries open at the unblocked end of the storefront.
function envelope20(ctx){
  const {p,site,box,element,shape,timber,trim,r,rand}=ctx
  const {w,d,h,levels,thickness:t,arcade20:a}=p
  p.label=storefront[p.index];p.use=a.family
  const X=w/2,Z=d/2
  const tower=a.stories===3
  const brick=tower?0x915543:0x977261
  const panel=(level,axis,side,low,high,from,to,material,colour,bearing=false,extra={})=>{
    const thick=t
    if(high-low<.008||to-from<.006)return null
    const c=side*((axis?X:Z)-thick*.5),u=(from+to)*.5,k=to-from
    const q=element('panel',level,axis?c:u,(low+high)*.5,axis?u:c,axis?thick:k,high-low,axis?k:thick,material,colour,
        {bearing,axis,side,strength:material==='oak'?.471:1.143,wallType:bearing?'post':'panel',...extra})
    p.panels.push(q);if(bearing)p.bearings.push(q)
    return q
  }
  function aperture(level,u,width,low,high,door=false){
    const [x,,z]=p.toWorld(u,0,Z)
    const q={x,z,dx:p.s,dz:p.c,width,low,high,level,p,door,axis:0,side:1}
    p.apertures.push(q);if(door)p.doors.push(q)
    return q
  }
  function post(level,x,y0,y1,parent){
    box('oak',x,(y0+y1)*.5,Z-t-.019,.134,y1-y0,.156,timber,parent)
    box('zinc',x,y0+.44,Z-t-.019,.143,.048,.157,0x867569,parent)
    box('oak',x,y1-.337,Z-t-.078,.171,.215,.249,0x786048,parent)
  }
  for(let level=0;level<levels;level++){
    const y0=rise20(p,level),y1=rise20(p,level+1),dy=y1-y0
    const front=tower?'brick':'plaster'
    const facing=tower?0x955845:0xbaa185
    for(const side of [-1,1]){
      const n=5,step=(d-2*t)/n
      for(let i=0;i<n;i++){
        const v=-Z+t+i*step
        const q=panel(level,1,side,y0,y1,v,v+step,'brick',brick,true)
        const x=side*(X-t-.015)
        box('plaster',x,y0+dy*.624,v+step*.5,.031,.752*dy-.028,step-.005,rand()<.5?0xab9c86:0xbda889,q)
        box('oak',x-side*.026,y0+.249*dy,v+step*.5,.054,.068,step,0x504330,q)
        if(i>0)box('oak',x-side*.019,y0+.126*dy,v+.01,.063,dy*.247,.142,timber,q)
        if(i%2===1)box('oak',x-side*.024,y1-.518,v+.06,.093,.632,.127,timber,q,.033)
      }
    }
    const n=ceil(w/1.51)
    for(let i=0;i<n;i++){
      const u=i*w/n-X
      const q=panel(level,0,-1,y0,y1,u,u+w/n,'brick',brick,true)
      box('plaster',u+w/n*.5,y0+.58*dy,-Z+t+.013,w/n-.003,dy*.84,.027,0xc0ab92,q)
      box('oak',u+w/n*.5,y0+.166*dy,-Z+t+.031,w/n,.08,.048,timber,q)
      box('oak',u+w/n*.5,y1-.274,-Z+t+.079,w/n,.214,.176,timber,q)
    }
    if(level===0){
      const width=1.763,head=2.449,door=a.offset
      const u=door-width*.5,v=door+width*.5
      aperture(0,door,width,.011,head,true)
      // Individually breakable tongue-and-groove shutters, with grooves,
      // retaining straps and nail heads on both sides of the threshold.
      for(const side of [-1,1]){
        const edge=side<0?-X:X
        const from=side<0?-X+.529:v+.159,to=side<0?u-.159:X-.529
        const pier=panel(0,0,1,0,y1,min(edge,edge-side*.529),max(edge,edge-side*.529),'brick',brick,true)
        post(0,edge-side*.387,0,y1,pier)
        const n=ceil((to-from)/.365)
        if(to>from)for(let k=0;k<n;k++){
          const span=(to-from)/n
          const x=from+(k+.5)*span
          const leaf=element('shutter20',0,x,1.362,Z-.002,span,2.724,.086,'oak',rand()<.5?0x765643:0x926f50,{strength:.36})
          box('oak',x,1.364,Z+.049,span-.022,2.723,.033,rand()<.5?0x77543b:0x6e553e,leaf)
          for(const h of [.619,1.881]){
            box('oak',x,h,Z+.099,span,.143,.081,timber,leaf)
            box('oak',x,h-.027,Z-.078,span,.11,.066,timber,leaf)
            shape('tube','zinc',x,h,Z+.145,.012,.017,.012,0x745d52,leaf,H)
          }
        }
        const xx=side<0?u-.0795:v+.0795
        const jamb=element('panel',0,xx,y1*.5,Z-.091,.159,y1,.253,'oak',timber,{bearing:true,axis:0,side:1,strength:.814})
        p.bearings.push(jamb);p.panels.push(jamb)
        post(0,xx,0,y1,jamb)
        const len=min(.639,max(.35,y1/6))
        for(let k=0;k<4;k++)box('oak',xx+side*(.116+.083*k),1.31,Z-.172-.086*k,.134,2.55,len,0x8f6142,jamb,0,.19*side)
        box('zinc',xx,1.044,Z+.082,.028,.146,.057,0x917769,jamb)
      }
      panel(0,0,1,2.714,y1,-X+.53,X-.53,front,facing)
      const headboard=element('beam',0,door,(head+2.714)*.5,Z-.066,width+.035,2.714-head,.311,'oak',timber,{axis:0,side:1})
      box('zinc',door,.057,Z-.076,width+.052,.046,.222,0x664f3d,headboard)
      box('slate',0,.021,Z+.397,w-.39,.072,1.042,0xad9075,null)
      box('slate',0,.012,Z+.836,w-.276,.058,.191,0xc7b49a,null)
      box('oak',door,2.369,Z-.053,width+.172,.074,.186,timber,headboard)
    }else{
      const n=max(2,Math.round(w/2.6)),span=w/n,low=y0+.648,high=y0+2.528
      for(let j=0;j<n;j++){
        const x=(j+.5)*span-X
        const apertureSpan=1.254
        const u=x-.627,v=x+.627
        const lower=panel(level,0,1,y0,low,u,v,front,facing)
        const head=panel(level,0,1,high,y1,u,v,front,facing)
        for(const side of [-1,1]){
          const a=x+span*.5*side,b=x+.627*side
          const member=panel(level,0,1,y0,y1,min(a,b),max(a,b),front,facing,true)
          if(member)post(level,b+.089*side,y0,y1,member)
        }
        const slot=aperture(level,x,apertureSpan,low,high)
        box('oak',x,low+.017,Z-t-.038,1.391,.077,.313,0x674329,lower)
        // Low timber rail is real cover but cannot swallow the sightline.
        if(rand()>.41)slot.pane=element('pane',level,x,(low+high)*.5,Z-.038,apertureSpan-.033,high-low-.034,.012,'glass',0xc4d7da,
          {axis:0,strength:.04,ray:true,frame:head})
      }
    }
    for(const sign of [-1,1]){
      const joist=element('beam',level,sign*(X-.46),y1-.265,0,.231,.21,d-.422,'oak',timber,{axis:1,side:sign})
      for(const z of [-1,1])box('zinc',joist.x,y1-.273,z*(Z-.562),.247,.221,.069,0x847769,joist)
    }
  }
}


// Independent coordinate frame. Rendering the same street from the roof,
// through the shutters and from street level must preserve local hit points.
export function arcades20(exterior,records=null){
  const root=new T.Group();root.name='闸北里弄 · 沿街铺面'
  exterior.add(root)
  const area={place:'arcades20',boxes:[],solids:[],bounds:[-31.37,31.37,-43.52,53.37]}
  const site={root,place:'arcades20',area,plots:[],envelope20}
  const byAddress=new Map(),paperMaterials=new Map()
  site.repin20=(ctx)=>{
    const {p,shape}=ctx,old=records?.arcades20?.get(p.arcade20.key)
    if(!old?.decals)return
    // Place impacts on the front skin of an existing plank or masonry
    // pier. A damaged sign can move only with the surface carrying it.
    const shutters=p.parts.filter(q=>q.kind==='shutter20')
    for(const art of old.decals){
      const paper=art.kind!=='chip'
      const upper=art.y>3.65
      const fields=upper?p.panels.filter(q=>q.axis===0&&q.side>0&&q.level>0):shutters
      let support=null,best=paper?2.7:.23
      for(const piece of fields){
        if(art.y<piece.y-piece.h*.5+.097||art.y>piece.y+piece.h*.5-.097)continue
        const d=abs(piece.x-art.x)
        if(d<best){best=d;support=piece}
      }
      if(!support)continue
      const k=support
      if(!paper&&k.w<.117)continue
      let material=paperMaterials.get(art.m)
      if(!material){
        material=art.m.clone();material.vertexColors=false
        material.polygonOffset=true;material.polygonOffsetFactor=-1;material.polygonOffsetUnits=-1
        paperMaterials.set(art.m,material)
      }
      const flyer=art.kind==='flyer',a=paper?.48:min(art.w,k.w*.662,.283)
      const fx=flyer?min(.72,k.w/.69*.913):a
      const fy=paper?flyer?fx:.75:min(art.h,k.w*.731,.34)
      const x=k.x+(paper?0:clamp(art.x-k.x,-k.w*.081,k.w*.081))
      const dx=flyer?.068:.071
      const z=p.d*.5+(upper?.006:dx)
      shape(art.g,material,x,art.y,z,fx,fy,1,art.c,k,0,0,art.rz)
    }
  }
  for(const [key,[x,z,angle,w,floors,label,family,offset,left]] of Object.entries(plans20)){
    const legacy=records?.arcades20?.get(key)
    if(records&&(!legacy||hypot(legacy.x-x,legacy.z-z)>.01||legacy.floors!==floors||legacy.label!==label))throw Error('门牌不匹配 '+key)
    const d=7.407
    const p={x:x-Math.sin(angle)*d*.5,z:z-Math.cos(angle)*d*.5,w,d,h:.5+floors*3.15,
      name:label,angle,stories:floors,style:'shanghai',arcade20:{key,pad:.5,family,offset,stories:floors}}
    addPlot19(site,p)
    p.left=left;p.rise=3.15
    byAddress.set(key,p)
    if(legacy)legacy.lot20=p
  }
  area.allowed19=(x,z)=>abs(x)<=31.37&&z<=53.37&&z>=-43.52&&
     (z>=-35.29||abs(x+5.47)<3.059&&z>=-42.78||abs(x-20.42)<3.319&&z>=-43.24)
  openLots19(site,ctx=>{site.repin20(ctx);decorate19(ctx)})
  area.rooms=site.plots;area.site19=site
  area.grid19=grid19(area)
  site.damage=integrity19(site)
  area.grid19.rebuild()
  site.hunt=hunt19(site)
  site.locate=(x,z,y=1.6)=>{
    if(z>-.051||abs(x)<21&&z> -34)return null
    for(const p of site.plots)if(y<p.h+.172&&abs(x-p.x)<p.hx-.026&&abs(z-p.z)<p.hz-.026)return p
    return null
  }
  site.byAddress=byAddress
  area.climb19=(pos,prior,feet,grounded)=>{
    if(pos.z>-.02||abs(pos.x)<21.49&&pos.z>-34)return -Infinity
    let ground=-Infinity
    for(const r of site.stairs){
      if(r.flight.broken||prior<r.low-.21||prior>r.high+.94)continue
      const {p,lane,width,run,low,high}=r
      const u=p.u(pos.x,pos.z),v=p.v(pos.x,pos.z)
      if(abs(v)>run*.5+.069||abs(u-lane)>width*.5+.081)continue
      const h=low+clamp(.5-v/run,0,1)*(high-low)
      if(h>prior+(grounded?.236:.142)||h<feet-.27&&prior<low+.05)continue
      ground=max(ground,h)
    }
    return ground
  }
  site.portals19=portals19(site)
  const eye=new V(),ray=new T.Ray(),hit=new V(),point=new V(),end=new V()
  function hitTest(a,d,maxD,offset,visible,contact){
    const len=maxD
    end.copy(a).addScaledVector(d,len)
    const z0=min(a.z,end.z),z1=max(a.z,end.z)
    if(z0>-.017||z1< -43.27||z0> -34&&max(abs(a.x),abs(end.x))<21.996)return maxD
    eye.copy(a);eye.y-=offset
    ray.set(eye,d)
    const table=area.grid19.query(min(a.x,end.x),z0,max(a.x,end.x),z1)
    let best=maxD*maxD,bestBox=null
    for(const b of table){
      if(b.disabled||b.walkOnly19||visible&&b.part19?.kind==='pane')continue
      if(!ray.intersectBox(b,hit)||b.surfaceTrace&&!b.surfaceTrace(ray,hit))continue
      const dist=hit.distanceToSquared(eye)
      if(dist<best){
        if(visible)return Math.sqrt(dist)
        best=dist;bestBox=b
      }
    }
    if(bestBox&&contact){
      contact.kind=bestBox.strike||'masonry';contact.surface=bestBox;contact.shop20=true
    }
    return bestBox?Math.sqrt(best):maxD
  }
  function shot(pos,dir){
    if(pos.z>-.011)return false
    point.copy(pos);point.y+=3.75
    return site.damage.shot(point,dir)
  }
  function blast(pos,power){
    if(pos.z>1.3||pos.z>-30.42&&abs(pos.x)<17.4)return false
    point.copy(pos);point.y+=3.75
    return site.damage.blast(point,power)
  }
  // A previous assault can leave a wagon or lintel on a spawn lane.
  // Validate the standing capsule once before the actor becomes visible.
  // Preserve the lane selected by the wave whenever it is still open.
  function entry20(a,foes,player){
    const b=area.street20
    if(!b)return true
    const x0=a.pos.x,z0=a.pos.z
    function free(x,z){
      if(!area.allowed19(x,z)||z> -19.61||z< -34.91||hypot(x-player.pos.x,z-player.pos.z)<5.13)return false
      for(const q of b.solids)if(!q.disabled&&!q.rayOnly&&!q.hazard16&&q.max.y>.161&&q.min.y<1.852&&x>=q.min.x-.405&&x<=q.max.x+.405&&z>=q.min.z-.405&&z<=q.max.z+.405)return false
      for(const q of area.grid19.query(x-.41,z-.41,x+.41,z+.41,true)){
        if(q.disabled||q.rayOnly||q.max.y<.079||q.min.y>1.823)continue
        if(x>q.min.x-.391&&x<q.max.x+.391&&z>q.min.z-.391&&z<q.max.z+.391)return false
      }
      for(const other of foes)if(a!==other&&other.live&&abs(other.pos.y)<1.8&&hypot(x-other.pos.x,z-other.pos.z)<.869)return false
      return true
    }
    if(free(x0,z0))return true
    for(let j=0;j<93;j++){
      const theta=j*2.3999632+a.id,rad=.379+Math.sqrt(j)*.487
      const x=x0+rad*Math.cos(theta),z=z0+rad*Math.sin(theta)
      if(!free(x,z))continue
      a.pos.set(x,0,z)
      if(a.approach?.start){a.approach.start.x=x;a.approach.start.z=z}
      return true
    }
    return false
  }
  Object.assign(site,{hitTest,shot,blast,entry20})
  return site
}
