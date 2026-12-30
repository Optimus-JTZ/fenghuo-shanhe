import * as T from '../vendor/three.module.js'
import {pitch28} from './roof28.js'
import {texture} from './materials.js'
const {min,max,hypot,sin,cos,PI,abs}=Math,H=PI*.5
// Paired gables over a long, unbroken aisle. The roof halves share a
// ridge bearing only while their respective piers are still carrying it.
export function gables28({p,site,U,V,step,eaves,box,draw,element,rod,glass}){
  const span=p.w+.37,iron=0x434746,steel=0x776e60,clay=0x89503a
  const low=eaves+.039,high=p.h-.096
  const pitch=(high-low)/step,F=hypot(1,pitch)
  p.clerestories=[]
  for(const sign of [-1,1]){
    const at=sign*step
    const frame=element('beam',0,low-.221,at,p.w-.087,.194,.142,'zinc',iron,{strength:1.381,axis:0,side:sign})
    for(const s of [-1,1]){
      const z=at+s*step*.5,angle=Math.atan(pitch*s)
      const rise=(high+low)*.5
      for(let j=0;j<3;j++){
        const W=span/3,x=(j-1)*W
        const q=element('roof',x,rise,z,W,.184,step,'zinc',clay,{strength:.942,invisible:true,slope28:s*pitch})
        pitch28(q,q.box)
        p.decks.push(q)
        box('zinc',x,rise,z,W+.012,.184/F,step*F+.043,clay,q,angle)
        box('oak',x,rise-.127,z,W+.013,.117,step*F,0x735238,q,angle)
        for(let k=0;k<13;k++){
          const X=x+(k-6)*W/13
          box('brick',X,rise+.11,z,.132,.077,step*F+.093,k%4?0x985c41:0x885037,q,angle)
          if(k%4===1)box('oak',X,rise-.225,z,.058,.104,step*F+.024,0x6f4a30,q,angle)
        }
        for(let k=0;k<6;k++){
          const u=(k+.54)/6
          box('oak',x,high-(high-low)*u-.284,at+s*u*step,W,.089,.076,0x735238,q)
        }
        box('brick',x,high+.123,at,W+.011,.167,.214,0x96563e,q)
        box('slate',x,low-.013,at+s*step,W+.057,.114,.253,0x91826c,q)
      }
    }
    for(const side of [-1,1]){
      const X=side*(U-.121)
      // Louvered, glazed gable lights over twin arched entry bays.
      for(let k=-9;k<=9;k++){
        const z=at+k*step/9.5,top=high-abs(k)*pitch*step/9.5-.106
        const h=top-low,w=step/9.5+.006
        if(h<.02)continue
        const parent=p.decks[p.decks.length-6+(k>0?3:0)+(side>0?2:0)]
        const prop=(y,Y)=>element('item',X,y,z,.279,Y,w,'brick',0x88573e,{frame:parent,strength:.927})
        if(abs(k)>4)prop((low+top)*.5,h)
        else{
          prop(low+.123,.249)
          prop(low+.947+(h-.942)*.5,max(.026,h-.942))
          const pane=glass(parent,X+.048*side,low+.609,z,.016,.706,w-.007,1)
          p.clerestories.push(pane)
          box('zinc',X+.066*side,low+.606,z+w*.5,.101,.727,.039,iron,parent)
          box('zinc',X+.074*side,low+.609,z,.091,.041,w+.008,iron,parent)
          const gate={p,axis:1,side,x:p.x+X,y:low+.609,z:p.z+z,dx:side,dz:0,width:w,level:0,door:false,high:low+.967,low:low+.241,pane}
          p.apertures.push(gate);site.portals.push(gate)
        }
      }
      for(const e of [-1,1]){
        box('zinc',X,(low+high)*.5+.073,at+.5*step*e,.391,.173,step*F+.157,steel,frame,Math.atan(e*pitch))
      }
    }
    for(const a of [-1,0,1]){
      const X=a*(U-.336)
      box('zinc',X,low-.138,at,.097,.131,step*2,iron,frame)
      for(const b of [-1,1])box('steel',X,low-.138+.082*b,at,.157,.025,step*2,steel,frame)
      box('zinc',X,(low+high)*.5-.197,at,.073,high-low-.014,.091,iron,frame)
      for(const side of [-1,1]){
        rod(frame,[X,high-.216,at],[X,low-.177,at+side*step],.091,'steel',iron)
        for(let j=1;j<5;j++){
          const z=side*step*j/5
          const n=high-.238-(high-low)*j/5
          rod(frame,[X,low-.148,at+z],[X,n,at+z],.04,'steel',iron)
          rod(frame,[X,low-.143,at+z-side*step*.19],[X,n,at+z],.035,'steel',iron)
          box('zinc',X,low-.126,at+z,.121,.124,.168,0x74655d,frame)
        }
      }
    }
  }
}
let custom
export function number28(){
  if(!custom){
    const map=texture(637,282,(c,w,h)=>{
      c.fillStyle='#dcc99b';c.fillRect(0,0,w,h)
      c.strokeStyle='#653a23';c.lineWidth=5;c.strokeRect(14,9,w-28,h-18)
      c.fillStyle='#3b2e22';c.textAlign='center'
      c.font='bold 117px KaiTi,SimSun,serif';c.fillText('號九第',w*.485,142)
      c.fillRect(70,163,w-140,3)
      c.font='bold 64px KaiTi,SimSun,serif';c.fillText('具量　紙圖',w*.481,234)
      c.strokeStyle='#913f2f';c.lineWidth=6;c.strokeRect(w-128,47,84,86)
      c.fillStyle='#872c21';c.font='bold 56px KaiTi,SimSun,serif';c.fillText('驗',w-87,108)
    },false)
    custom=new T.MeshStandardMaterial({map,roughness:.947})
  }
  return custom
}
function floorboards(kit){
  const {V,p,box,draw,rod,element}=kit
  for(const a of [-1,1]){
    box('steel',a*.72,.041,0,.068,.028,p.d-.247,0x78654e,null)
    box('slate',a*.72,.028,0,.203,.033,p.d-.241,0x696255,null)
    for(let i=0;i<22;i++){
      const z=(i-10.5)*.637
      box('slate',a*.72,.044,z,.311,.017,.141,0x55463a,null)
      for(const b of [-1,1])draw('tube','steel',a*.72+b*.11,.061,z,.017,.018,.017,0x86674a,null)
    }
  }
}


export function overhaul28(kit){
  const {site,p,box,draw,element,rod,sign,tx,furniture,attach,U,V,eaves,step}=kit
  const early=site.transfer28??=[]
  function dispatch(...spec){
    const f=furniture(...spec)
    early.push(f.q)
    const {x,z,W,D}=f.q
    for(const s of [-1,1]){
      box('slate',x+s*(W*.5-.046),.041,z,.088,.007,D+.037,0x50443a,null)
      box('slate',x,.041,z+s*(D*.5-.042),W,.006,.068,0x52443c,null)
    }
    return f
  }
  floorboards(kit)
  if(p.trade==='repair28'){
    const x=-1.78,z=.427
    const stand=furniture('railbox28',x,z,H,.954,0xbf9163)
    const y=.844
    const case9=tx('furniture',x-.101,y+.324,z,.748,.657,.779,'oak',0x73412b,{strength:1.224,frame:stand.q})
    case9.mission28=true;case9.model='ninth28'
    attach(case9,'ninth28',x,y,z,H)
    draw('plane',number28(),x-.291,y+.45,z,.349,.165,1,0xffffff,case9,-.489,H)
    draw('plane',number28(),x+.246,y+.157,z,.192,.085,1,0xffffff,case9,0,H)
    p.furniture.push(case9);site.ninth28=case9
    // Keep the inward freight gate, the opposite exit and the line to
    // the marked case free through both visits, even when the drill stays.
    furniture('fitter28',-2.427,2.347,H,1)
    furniture('drillpress28',-2.37,4.115,H)
    furniture('lathe27',-2.35,-4.45,H,.947)
    furniture('peg27',-2.688,5.951,H,.979,0xbfa691)
    dispatch('drivers28',1.922,1.126,H,1,0xffe8dd,'steel',1.583)
    dispatch('sleeper27',2.139,3.469,H,.791)
    dispatch('motors27',2.167,-3.753,H,.711,0xedd6b5,'steel',1.644)
    furniture('marline27',-1.611,-6.664,0)
    furniture('measure28',-1.571,5.773,.04,.91)
  }else{
    dispatch('bogie28',-1.815,3.583,0,.94,0xfff1d1,'steel',1.446)
    dispatch('bogie28',-1.823,-4.682,0,.936,0xacb5b8,'steel',1.442)
    furniture('drivers28',1.967,-1.791,0,.908,0xe7d5ce,'steel',1.56)
    furniture('drillpress28',2.234,-3.453,-H,1,0xffeabf,'steel',1.483)
    furniture('piston27',2.284,2.491,H,.877,0xbcb9ac,'steel',1.47)
    furniture('fitter28',-2.483,.237,H,1)
    furniture('casks27',2.139,.085,H,.866)
    furniture('marline27',2.237,3.998,H,.88)
    furniture('railbox28',-2.178,5.862,0,.92,0xdfb39f)
  }
  const beam=element('iron',0,eaves-.478,0,.213,.212,p.d-.493,'steel',0x554c43,{strength:2,invisible:true,ray:true})
  const railHeight=eaves-.472
  box('zinc',0,railHeight,0,.076,.241,p.d-.452,0x525046,beam)
  for(const a of [-1,1]){
    box('steel',0,railHeight+.134*a,0,.234,.032,p.d-.466,0x91745f,beam)
    rod(beam,[0,railHeight+.019,step*a],[0,eaves-.142,step*a],.132,'steel',0x605b52)
  }
  const z=p.trade==='repair28'?3.61:-3.663
  const roller=tx('iron',0,railHeight-.282,z,.738,.688,.854,'steel',0x765447,{strength:1.17,frame:beam})
  attach(roller,'telfer27',0,railHeight-.082,z,H,.807,0xe4cfaa)
  const length=p.trade==='repair28'?.832:1.106
  const hook=tx('iron',0,railHeight-length-.473,z,.276,.602,.324,'steel',0x514736,{strength:.517,frame:roller,ray:true})
  attach(hook,'sheave27',0,railHeight-length-.599,z,H,.78,0xd5c7aa)
  for(const s of [-1,1])rod(hook,[0,railHeight-.527,z+.148*s],[0,railHeight-length-.352,z+.148*s],.014,'steel',0x74654a,true)
  for(const a of [-1,1]){
     const x=a*(U-.516)
     const pipe=element('iron',x,3.715,0,.201,.277,p.d-.421,'steel',0x594c33,{invisible:true,ray:true,strength:1.075})
     for(const h of [3.651,3.851]){
       rod(pipe,[x,h,-V+.173],[x,h,V-.173],.066,'zinc',0x775c42,true)
       for(let j=-2;j<=2;j++){
         draw('tube','zinc',x,h,j*step,.098,.093,.098,0x816e52,pipe,H)
         box('steel',a*(U-.421),h,j*step,.418,.064,.051,0x5f4d39,pipe)
       }
     }
  }
}
