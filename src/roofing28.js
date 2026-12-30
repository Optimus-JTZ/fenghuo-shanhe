import * as T from '../vendor/three.module.js'
import {pitch28} from './roof28.js'
import {rng} from './materials.js'
const {sin,cos,hypot,atan,PI,abs,min,max,ceil}=Math,H=PI*.5
let tiles,skin
// Common gauge, staggered bullnoses. A strip has eleven concave pans
// and the smaller half rounds laid over the seam. Discrete end caps
// leave the dark edge of each course visible from underneath the eave.
function courses(){
  if(tiles)return
  const r=rng(800341),pts=[],t=[],colors=[],indices=[],n=11
  for(const cap of [0,1])for(let j=0;j<n;j++){
    const count=cap?7:9,length=1/n,w=cap?.244:.495
    const depth=cap?.044:-.048,y0=cap?.012:.005
    const start=-.5+j*length-(j?.004:0),end=-.5+(j+1)*length+.011
    const x=cap?.5:0,dev=(r()-.5)*.022,colour=.76+r()*.24
    const base=pts.length/3
    for(let i=0;i<=count;i++){
      const f=i/count,A=(f-.5)*2
      const arc=(cap?Math.sin(f*PI)**.69:1-A*A)
      const xx=x+A*w+dev
      const y=y0+arc*depth
      const place=(v,z,h,c)=>{
        pts.push(xx,v,z);t.push(f*.182,h*.33+j*.271)
        colors.push(colour*c*.98,colour*c,colour*c*.983)
      }
      place(y-.024,start,0,.69);place(y-.008,start,0,1)
      place(y+.017,end,1,1);place(y-.004,end,1,.64)
      if(i>0){
        const p=base+(i-1)*4
        for(let b=0;b<3;b++)indices.push(p+b,p+b+1,p+b+4,p+b+1,p+b+5,p+b+4)
        indices.push(p+3,p,p+7,p,p+4,p+7)
      }
    }
    for(const k of [base,base+count*4])indices.push(k,k+1,k+2,k,k+2,k+3)
  }
  tiles=new T.BufferGeometry()
  tiles.setAttribute('position',new T.Float32BufferAttribute(pts,3))
  tiles.setAttribute('uv',new T.Float32BufferAttribute(t,2))
  tiles.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  tiles.setIndex(indices);tiles.computeVertexNormals()
  skin=new T.MeshStandardMaterial({roughness:.885,vertexColors:true,side:T.DoubleSide})
  skin.name='民居 · 瓦垄和仰瓦'
}
export function tileRoof28(ctx,options={}){
  courses()
  const {p,U,V,draw,box,element,rod,rad,t}=ctx
  const {eaves,over=.477,cap=.222,n=4,wall=.304,paint=0x655d53,wood=0x75573c,ends=true}=options
  const peak=p.h-.163,pitch=(peak-eaves)/V
  const length=V+over,F=hypot(1,pitch),width=p.w+2*cap,w=width/n
  const ribs=ceil(w/.244),spacing=w/ribs
  p.clerestories=[]
  for(const a of [-1,1]){
    const z=length*a*.5,y=peak-pitch*length*.5,angle=atan(pitch*a)
    const side=[]
    for(let j=0;j<n;j++){
      const x=(j+.5-n*.5)*w
      const board=element('roof',x,y,z,w,.179,length,'slate',paint,{invisible:true,slope28:pitch*a,strength:.787})
      pitch28(board,board.box);p.decks.push(board)
      side.push(board)
      box('oak',x,y-.045,z,w+.003,.091,length*F+.008,wood,board,angle)
      box('slate',x,y+.023,z,w,.058,length*F+.018,paint,board,angle)
      if(options.thatch29)options.thatch29(ctx,board,x,y,z,angle,w,length,F)
      else for(let k=0;k<ribs;k++){
        const X=x+(k+.5)*spacing-w*.5
        const c=new T.Color(paint).multiplyScalar(.86+rad()*.323)
        draw(tiles,skin,X,y+.114,z,spacing,1,length*F,c,board,abs(angle),a===1?0:PI)
        if(k%2)box('oak',X,y-.136,z,.081,.103,length*F+.054,k%3?wood:0x5a4029,board,angle)
      }
      for(let h=0;h<4;h++){
        const f=(h+.267)*.252
        draw('tube','oak',x,peak-.244-pitch*f*length,f*length*a,.089,w,.089,wood,board,0,0,H)
      }
      box('oak',x,eaves-pitch*over-.105,a*(length-.041),w+.011,.145,.112,0x553821,board,angle)
      if(a===1){
        box('slate',x,peak+.137,0,w+.014,.14,.292,0x958775,board)
        draw('tube','slate',x,peak+.227,0,.092,w+.022,.092,paint,board,0,0,H)
        for(let h=0;h<8;h++){
          const u=x+w*(h/8-.4375)
          box('slate',u,peak+.143,0,w*.122,.136,.324,h%4?0x837e72:0x73706a,board)
        }
      }
    }
    if(!ends)continue
    for(const b of [-1,1]){
      const board=b<0?side[0]:side[n-1],X=(U-wall*.5)*b
      // The end wall is split into strips so blast rays see the true
      // slope rather than the enclosing box of the entire roof-space.
      const steps=ceil(V/.197)
      for(let j=0;j<steps;j++){
        const z=(j+.5)*V/steps,h=(peak-eaves)*(1-j/steps)
        if(h<.013)continue
        const q=element('item',X,eaves+h*.5-.022,z*a,wall,h+.055,V/steps+.003,p.material,p.tint,
          {frame:board,invisible:true,strength:.683})
        ctx.gable28?.(q,X,eaves+h*.5-.022,z*a,wall,h+.055,V/steps+.003)
        if(!ctx.gable28)box(p.material,X,eaves+h*.5-.022,z*a,wall,h+.055,V/steps+.003,p.tint,q)
      }
      box('oak',b*(U+cap-.045),y-.054,z,.113,.286,length*F+.096,wood,board,angle)
      box('slate',b*(U+cap-.061),y+.098,z,.15,.082,length*F+.095,paint,board,angle)
      for(let i=0;i<8;i++){
        const f=(i+.5)*.125
        draw('tube','steel',b*(U+cap+.017),peak-.045-pitch*length*f,a*f*length,.018,.019,.018,0x6e654e,board,0,0,H)
      }
    }
  }
  const beam=options.beams||[-U+.273,0,U-.273]
  for(const X of beam){
    const wall=element('beam',X,eaves-.184,0,.187,.209,p.d-.115,'oak',wood,{axis:1,side:X>0?1:-1,strength:1.149})
    const mid=(peak+eaves)*.5-.233
    box('oak',X,mid,0,.165,peak-eaves-.065,.191,wood,wall)
    for(const a of [-1,1]){
      rod(wall,[X,eaves-.178,a*(V-.217)],[X,peak-.327,0],.138,'oak',wood)
      box('oak',X,mid-.078,a*V*.5,.146,peak-mid-.047,.159,wood,wall)
      box('oak',X,eaves-.281,a*(V-.301),.246,.217,.431,wood,wall)
      box('steel',X,eaves-.157,a*(V-.529),.195,.246,.076,0x66523f,wall)
    }
  }
}
