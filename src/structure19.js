import {faceStyle27,type27} from './frontage27.js'
import {quarter27} from './quarter27.js'
import {hang21} from './notices21.js'
import {canvasPanel29,flysheet29} from './camp29.js'
import * as T from '../vendor/three.module.js'
import {rng} from './materials.js'
import {ornaments19} from './plots19.js'
import {kit19,placard19} from './fabric19.js'
const V=T.Vector3,P=Math.PI,H=P/2,{abs,min,max,sin,cos,ceil,round}=Math
const clamp=T.MathUtils.clamp
const tints={
  brick:[0x9e775b,0xa88770,0x9b877a,0x997659,0x918271,0xb49372],
  plaster:[0xc5b694,0xc2c2af,0x9e9988,0xd5c9ad,0xb5ab95,0xcac4b1],
  wall:[0xa49682,0xaaa49d,0x918775,0x817967],
  oak:[0x64402c,0x5d4331,0x674331,0x4e3726,0x49301f],
  slate:[0x766959,0x888174,0x8b7765,0x7c7060]
}
const business={
  bridge:['恒泰布號','同濟診所','華安里','盛記酒肆','裕昌百貨','南興茶樓','福順車行','錢莊','山東客棧'],
  luodian:['仁和藥鋪','羅店茶坊','德泰米莊','興順布店','福善堂','同心客店','和順號','仁記醬園'],
  ruins:['德泰米莊','舊書局','瑞記','南市客棧','雜貨','泰生堂'],
  taierzhuang:['油坊','德盛號','義興行','茶樓','客店'],
  lane17:['裕記','陳記','白布坊','文昌堂','木器作'],
  kiln17:['窯工賬房','同順號','存磚','窯棚','王記車行'],
  lock17:['永盛糧行','船行','萬泰號','茶房','河工','順河棧'],
  whRail18:['機修間','貨運賬房','漢口車站','轉運棧'],
  whRoad18:['聯絡處','轉運處','順風店'],
  rail18:['道班房','工務段','值班室','鐵路貨棧'],
  huai18:['民站醫務','前送隊','回程登記','糧庫'],
  huaiVillage18:['趙家糧棧','茶坊','老藥鋪','曬穀場'],
  jiangqiao:['北岸哨所','鐵道工棚','路料庫','嫩江道班'],
  inland17:['江堤糧站','農具','圩鎮茶舍'],
  dujiang:['碼頭聯絡','米行','楊家客舍']
}
const seeded=(a,n)=>a[(n>>>0)%a.length]
export function decorateName19(p){
  const list=business[p.place]
  if(!p.name&&list&&(p.index<list.length||p.index%4===0)&&!['tent','bunker'].includes(p.style)){
    p.name=seeded(list,p.index)
  }
  const name=p.name||''
  const stock=p.style==='works'||p.style==='line'||p.style==='watch'
  const choices=stock?['repair','relay','stores','desk']:['inn','stores','home','relay','tea','cloth','desk']
  p.use=p.school?'school':/醫|護|藥|濟|善堂|仁安堂/.test(name)||p.style==='clinic'?'clinic':
    /料|糧|米|貨|存磚/.test(name)?'stores':/工|機修|車/.test(name)?'repair':
    /布|綢/.test(name)?'cloth':/茶|酒/.test(name)?'tea':/客/.test(name)?'inn':
    /哨|聯絡|值班/.test(name)||p.style==='bunker'?'relay':
    /賬|登記/.test(name)||p.style==='river'?'desk':p.style==='tent'?(p.index===0?'clinic':'relay'):
    p.style==='farm'?'home':seeded(choices,p.hash)
  // Retain the historical save layout for the gutted stockroom even after the counter is gone.
  if(p.place==='ruins'&&p.index===0)p.name='仁和藥鋪'
  p.label=p.name||({school:'学堂',clinic:'救护室',stores:'货栈',relay:'联络处',repair:'工棚',inn:'客房',cloth:'布铺',desk:'账房',home:'民居',tea:'茶肆'})[p.use]
}
// Duplicate historical street trades keep their original room layout and
// save indices. The replacement sign and location title share one name.
const branches27={
  bridge:{盛記酒肆:['鴻興酒肆']},
  luodian:{仁和藥鋪:['仁濟藥房','周家藥鋪'],福善堂:['廣善堂']},
  ruins:{瑞記:['裕泰'],雜貨:['零雜']},
  dujiang:{米行:['米棧']},
  kiln17:{窯棚:['火房'],順成磚廠:['利民磚場']},
  lane17:{萬裕當:['濟生當'],成源醬園:['春華醬園'],仁安堂:['永濟堂'],長興糧棧:['豐裕糧棧'],廣順糧行:['恆昌糧行']},
  lock17:{恆茂糧行:['永泰糧棧'],河工:['閘房'],永和客棧:['和順客店']},
  inland17:{農具:['鐵鋪','犁坊'],圩鎮茶舍:['同福茶肆']},
  whRoad18:{轉運處:['轉運站']},
  rail18:{道班房:['料具房','巡道房']},
  huai18:{民站醫務:['北站醫務','傷員休養','換藥小組']},
  huaiVillage18:{趙家糧棧:['協和糧行','孫家糧棧','公用糧房','李家糧倉']}
}
export function openLots19(site,interior){
  const {area,plots,root}=site
  const group=new T.Group();group.name='街坊 · 可进入建筑';root.add(group)
  const kit=site.fabric=kit19(group),signs=site.signs=placard19(group)
  const parts=site.parts=[],stairs=site.stairs=[],portals=site.portals=[],lamps=site.lamps=[]
  const {emit}=kit
  function newPart(p,kind,level,x,y,z,w,h,d,material,color,opt={}){
    const [X,Y,Z]=p.toWorld(x,y,z)
    const W=p.c?w:d,D=p.c?d:w
    const b=new T.Box3(new V(X-W/2,Y-h/2,Z-D/2),new V(X+W/2,Y+h/2,Z+D/2))
    const part={id:parts.length,kind,level,p,x,y,z,X,Y,Z,W,H:h,D,w,h,d,material,color,box:b,records:[],broken:false,
      health:1,weight:w*h*d, ...opt}
    parts.push(part);p.parts.push(part);b.part19=part
    b.strike=opt.strike||(['wood','oak','linen','jute','paper'].includes(material)?'timber':
      material==='glass'?'window':material==='steel'||material==='zinc'?'metal':'masonry')
    if(opt.ray)b.rayOnly=true
    if(!opt.decor){
      area.boxes.push(b)
      if(!opt.ray)area.solids.push(b)
    }
    return part
  }
  site.part=newPart
  const usedNames=new Map()
  for(const p of plots){
    decorateName19(p)
    if(site.yard27&&p.name){
      const n=usedNames.get(p.name)||0
      usedNames.set(p.name,n+1)
      const alias=branches27[site.place]?.[p.name]?.[n-1]
      if(alias){p.originalShop27=p.name;p.label=p.name=alias}
    }
    if(site.yard27)p.region27=type27(p)
    p.parts=[];p.panels=[];p.doors=[];p.bearings=[];p.apertures=[];p.decks=[];p.bays=[];p.furniture=[]
    const rand=rng((p.hash+93533)>>>0),r=(a,b)=>a+(b-a)*rand()
    const {w,d,h,rise,levels,left}=p
    const X=w/2,Z=d/2
    const steel=p.style==='works',bunker=p.style==='bunker',tent=p.style==='tent'
    const planks=p.style==='watch'||p.style==='river'||p.style==='line'
    const urban=['shanghai','town','shop','works'].includes(p.style)
    const style=tent?'linen':bunker?'wall':planks?'oak':steel||urban&&rand()<.58?'brick':'plaster'
    const shade=tent?0x88755a:seeded(tints[style]||tints.plaster,p.hash)
    const timber=seeded(tints.oak,p.hash>>3),trim=seeded(tints.wall,p.hash>>7)
    const thick=tent?.068:bunker?.331:planks?.133:steel?.311:.246
    p.thickness=thick
    p.tint=shade;p.wood=timber
    const box=(m,x,y,z,W,Y,D,color,part,rx=0,ry=0,rz=0)=>emit(p,'box',m,x,y,z,W,Y,D,color,part,rx,ry,rz)
    const shape=(type,m,x,y,z,W,Y,D,color,part,rx=0,ry=0,rz=0)=>emit(p,type,m,x,y,z,W,Y,D,color,part,rx,ry,rz)
    const element=(kind,level,x,y,z,W,Y,D,mat,col,opt={})=>{
      const section=newPart(p,kind,level,x,y,z,W,Y,D,mat,col,opt)
      if(tent&&kind==='panel'&&p.place==='railCut18'){
        canvasPanel29({site,p,section,shape,box})
      }else if(!opt.invisible){
        const [finish,tone]=site.yard27&&kind==='panel'?faceStyle27(p,level,mat,col):[mat,col]
        if(site.yard27&&kind==='panel')section.tint27=finish?.name?.startsWith('清水砖')?'kiln':finish?.name?.startsWith('旧铺')?'oak':typeof finish==='string'?finish:mat
        if(finish?.name?.startsWith('草泥墙')){section.tint27='loam';section.glaze28=tone}
        box(finish,x,y,z,W,Y,D,tone,section)
      }
      return section
    }
    if(p.arcade20){
      p.thickness=.294
      const ctx={site,p,kit,element,box,shape,style,shade,timber,trim,rand,r,signs}
      site.envelope20(ctx)
      addCarpentry19(ctx)
      interior?.(ctx)
      hang21(ctx)
      continue
    }
    // All structural jambs are modelled around holes. The plane of a
    // wall can never cross a doorway, even in the shadow or bullet pass.
    function wall(level,axis,side,gate,window,third=false){
      const width=axis?d-2*thick:w,depth=axis?X:Z
      const y0=level*rise,sign=side
      const Z0=side*(depth-thick/2)
      const point=(u,y,off=0)=>axis?[Z0+off*side,y+y0,u]:[u,y+y0,Z0+off*side]
      const size=(w,h,d)=>axis?[d,h,w]:[w,h,d]
      const beam=(u,y,offset,w,h,d,mat,c,part)=>box(mat,...point(u,y,offset),...size(w,h,d),c,part)
      const eave=rise-.036
      const out=thick*.5+.021
      const panel=(u0,u1,bottom,top,type='outer',mat=style,c=shade)=>{
        if(u1-u0<.022||top-bottom<.018)return null
        const u=(u0+u1)*.5,y=(top+bottom)*.5
        const q=element('panel',level,...point(u,y),...size(u1-u0,top-bottom,thick),mat,c,
          {axis,side,wallType:type,bearing:type==='post',strength:bunker?1.66:planks?.56:tent?.17:1})
        if(type==='post'){
          p.bearings.push(q)
          const sk=Math.min(.486,top*.54)
          if(!tent){
            beam(u,sk*.5,.014,u1-u0,sk,thick+.026,'slate',trim,q)
            beam(u,sk+.03,.016,u1-u0,.066,thick+.034,'wall',trim,q)
          }
          if(!bunker&&!tent&&u1-u0>.12){
            const at=u0<0?u0+.065:u1-.065
            beam(at,eave*.5,out,.102,eave,.108,'oak',timber,q)
            beam(at,eave*.5,-out,.122,eave,.088,'oak',timber,q)
            beam(at,eave-.176,out+.034,.184,.188,.182,'oak',timber,q)
          }
        }
        p.panels.push(q)
        return q
      }
      const holes=[]
      const gateW=Math.min(steel?2.42:tent?1.49:1.535,width*.5)
      const gateH=Math.min(steel?2.54:2.216,eave-.141)
      if(gate)holes.push({at:0,span:gateW,min:0,max:gateH,door:true})
      let windowWidth=Math.min(steel?1.52:urban?1.08:1.02,gate?(width-gateW)*.5-.396:width*.285)
      if(bunker)windowWidth=Math.min(1.79,(width-.84)*.65)
      const top=Math.min(eave-.267,bunker?1.68:2.157),bottom=bunker?1.233:.882
      if(window&&top-bottom>.27&&windowWidth>.4){
        if(gate&&!bunker||!gate&&width>4.01&&!bunker){
          const delta=gate?(width+gateW)*.25:width*.252
          for(const s of [-1,1])holes.push({at:s*delta,min:bottom,max:top,span:windowWidth})
        }else if(!gate)holes.push({at:0,min:bottom,max:top,span:Math.min(width*.55,bunker?1.91:1.53)})
      }
      holes.sort((a,b)=>a.at-b.at)
      // Keep each continuous windowless face in two or more structural bays.
      let x0=-width/2
      function fill(x1){
        const n=ceil((x1-x0)/1.926)
        if(n<=0)return
        const w=(x1-x0)/n
        for(let j=0;j<n;j++)panel(x0+j*w,x0+(j+1)*w,0,eave,'post')
        x0=x1
      }
      for(const hole of holes){
        const {at:u,min:lo,max:hi,span:L,door}=hole
        const x1=u-L/2,x2=u+L/2
        fill(x1)
        const lower=panel(x1,x2,0,lo,'sill',style,shade)
        const head=panel(x1,x2,hi,eave,'lintel',bunker?'wall':style,shade)
        const [A,B,C]=point(u,(lo+hi)*.5)
        const [dx,,dz]=axis?[p.c*side,0,-p.s*side]:[p.s*side,0,p.c*side]
        const [gx,gy,gz]=p.toWorld(A,B,C)
        const item={x:gx,y:gy,z:gz,dx,dz,width:L,low:y0+lo,high:y0+hi,door,level,p,axis,side}
        portals.push(item);p.apertures.push(item)
        if(door)p.doors.push(item)
        if(!tent){
          for(const e of [-1,1]){
            beam(u+e*(L/2-.025),(hi+lo)*.5,.017,.069,hi-lo,thick+.07,steel?'zinc':'oak',timber,head)
            beam(u+e*(L/2+.051),(hi+lo)*.5,out,.111,hi-lo+.13,.098,'oak',timber,head)
          }
          beam(u,hi-.024,.013,L+.279,.094,thick+.157,'oak',timber,head)
          beam(u,hi+.068,out+.02,L+.392,.084,.16,steel?'slate':'oak',timber,head)
        }
        if(door){
          if(!tent){
            // Fixed open shutters fold onto the inner jamb. The floor
            // threshold is low enough to step over with an injured man.
            beam(u,.026,-.016,L+.07,.058,thick+.072,'slate',trim,null)
            const wi=Math.min(.688,L*.433)
            for(const e of [-1,1]){
              if(levels>1&&!axis&&e===left)continue
              const xx=u+e*(L/2-.052)
              const plate=element('leaf',level,...point(xx,hi*.5,-wi*.5-thick*.55),...size(.068,hi-.145,wi),'oak',timber,
                {axis:1-axis,strength:.271,frame:head})
              for(let j=0;j<5;j++)beam(xx-e*.036,hi*.5,-thick*.54-(j+.5)*wi/5,.014,hi-.195,wi/5-.012,'oak',timber,plate)
              for(const dy of [.27,hi*.73])beam(xx-e*.056,dy,-thick*.54-wi*.5,.038,.066,wi,'zinc',0x604735,plate)
              const [mx,my,mz]=point(xx-e*.093,1.008,-wi*.83-thick*.54)
              shape('rim','gold',mx,my,mz,.053,.055,.052,0x936944,plate,0,axis?0:H)
            }
            if(!axis&&side>0&&p.name){
              const W=Math.min(w-.57,Math.max(1.83,p.name.length*.545))
              const center=hi+Math.min(.421,(eave-hi)*.53)
              const height=Math.min(.52,(eave-hi)*.71)
              beam(u,center,out+.089,W+.088,height+.09,.138,'oak',0x402818,head)
              const idx=signs.label(p.name,p.index)
              shape('plane',signs.mat,...point(u,center,out+.163),W,height,1,new T.Color(idx,1,1),head)
            }
          }
        }else if(!tent){
          beam(u,lo+.013,.066,L+.27,.116,thick+.28,'slate',trim,lower)
          beam(u,lo+.089,-.011,L+.041,.051,thick,'oak',timber,lower)
          if(!bunker){
            const tint=rand()<.45?timber:0x635843
            const div=urban?4:3
            for(let i=1;i<div;i++)beam(u+L*(i/div-.5),(hi+lo)*.5,0,.03,hi-lo,.041,'oak',tint,head)
            for(let j=0;j<2;j++)beam(u,lo+(hi-lo)*(.31+.39*j),0,L,.031,.042,'oak',tint,head)
            if(!p.damaged||rand()>.48){
              const g=element('pane',level,A,B,C,...size(L-.079,hi-lo-.113,.013),'glass',0xd3e8ec,{axis,strength:.04,ray:true,frame:head})
              item.pane=g
            }
          }
        }
        x0=x2
      }
      fill(width/2)
      const lintel=element('beam',level,...point(0,rise-.052),...size(width,.115,thick+.065),steel?'zinc':'oak',timber,{axis,side,strength:.86})
      if(urban)beam(0,rise-.104,out+.03,width+.063,.093,.239,'oak',timber,lintel)
    }
    for(let i=0;i<levels;i++){
      // On the edge of a district a second entrance opens onto the main
      // street, including gable ends of the north/south parallel houses.
      const side=(p.c?-Math.sign(p.x)*p.c:Math.sign(p.z+6)*p.s)||-1
      const edgeLot=abs(p.x)>19||p.z>13
      const entry=i===0&&((p.c&&abs(p.x)>8)||(p.s&&abs(p.x)<18)||bunker)
      const back=i===0&&!tent&&!edgeLot&&p.z> -27&&p.d>3.17&&p.style!=='bunker'
      const closed=i>0||bunker||edgeLot&&entry&&p.c!==0&&abs(p.x)>19&&p.z<13&&p.place!=='dujiang'
      wall(i,0,1,!closed,!tent)
      wall(i,0,-1,back,!tent)
      for(const a of [-1,1])wall(i,1,a,entry&&a===side&&!(levels>1&&a===left),!tent&&!(levels>1&&a===left))
    }
    addCarpentry19({site,p,kit,element,box,shape,style,shade,timber,trim})
    ornaments19(site,p)
    interior?.({site,p,kit,element,box,shape,style,shade,timber,trim,rand,r,signs})
    hang21({site,p,kit,box,shape})
  }
  if(site.yard27)quarter27(site)
  kit.finish()
  site.changeSchool29?.()
  site.parkCart29?.()
  return site
}

export function addCarpentry19({site,p,kit,element,box,shape,style,shade,timber,trim}){
  const {w,d,h,rise,levels,left}=p
  const X=w/2,Z=d/2
  const width=clamp(w*.222,1.056,1.41)
  const A=-X+p.thickness,B=Z-p.thickness
  const lane=(X-p.thickness-.135-width*.5)*left
  const landing=min(1.47,(d-2.71)*.5)
  const run=d-2*landing
  const edge=lane-left*width*.5
  // Excavate a real stairwell. All floor islands are solid from above
  // and block shots from underneath, including while the landing drops.
  const depth=max(.09,min(.175,rise*.057))
  const underside=y=>y-depth/2
  const timberDeck=(level,u,z,W,D,roof=false,lip=false)=>{
    const y=level*rise+(level&&p.arcade20?.pad||0),kind=roof?'roof':'floor'
    const f=element(kind,level-1,u,underside(y),z,W,depth,D,roof&&p.style==='bunker'?'wall':'oak',roof?trim:0x896e4c,{strength:1.47,lip})
    p.decks.push(f)
    if(!roof){
      const strips=ceil(D/.202)
      for(let j=0;j<strips;j++)box('oak',u,y-.018,z+((j+.5)/strips-.5)*D,W-.004,.039,D/strips-.008,j%4?0x7b5d42:0x75593d,f)
      box('oak',u,y-depth-.066,z,W,.139,.163,timber,f)
    }
    return f
  }
  const slabHeight=p.baseY=.034
  // Foundation is below the navigation datum. The pebble skirt also
  // prevents floating interiors on the lip of an embankment.
  box('slate',0,-.212,0,w+.044,.421,d+.041,0xbab2a6,null)
  box(p.style==='tent'&&p.place==='railCut18'?'oak':p.style==='bunker'?'wall':'floor',0,.012,0,w+.041,.044,d+.041,0xb2a28b,null)
  if(p.style!=='bunker'){
    for(const s of [-1,1]){
      box('oak',s*(X-.255),.041,0,.085,.016,d-.475,timber,null)
      box('oak',0,.041,s*(Z-.253),w-.51,.016,.086,timber,null)
    }
    if(['shop','town','shanghai','hut','watch','line','village'].includes(p.style)){
      const boards=ceil((w-2*p.thickness)/.214)
      const span=(w-2*p.thickness)/boards
      for(let i=0;i<boards;i++){
        const u=span*(i+.5)+p.thickness-X
        const split=(.31+.36*(sin(i*43.17+p.hash)+1)*.5)*(d-2*p.thickness)
        const z=p.thickness-Z
        for(const [a,L] of [[z,split],[z+split,d-2*p.thickness-split]]){
          const shade=[0x987354,0x886144,0x926c4e,0x7d5840,0x80604d][(i+(a===z?3:0))%5]
          box('oak',u,.034,a+L*.5,span-.004,.011,L-.004,shade,null)
        }
      }
    }
    for(const s of [-1,1]){
      const border=X-p.thickness-.18
      shape('plane','smudge',s*border,.042,0,1.056,d-.146,1,0x897853,null,-H)
    }
  }
  if(levels>1){
    p.stair={lane,edge,width,run}
    for(let i=1;i<levels;i++){
      const rise=p.rise+(i===1&&p.arcade20?.pad||0),y=i*p.rise+(p.arcade20?.pad||0)
      const fullW=X+left*edge
      const center=(edge-left*X)/2,rest=w-fullW,xs=edge+rest*.5*left
      // Triplicate the deck into real spans so one bay may fail independently.
      const n=max(2,ceil(d/2.97))
      for(let u=0;u<n;u++)timberDeck(i,center,-Z+d*(u+.5)/n,fullW+.004,d/n+.005)
      for(const sign of [-1,1])timberDeck(i,xs,sign*(Z-landing*.5),rest,landing,false,true)
      const mid=y-rise*.5
      const treads=Math.ceil(rise/.178)
      const sh=rise/treads,step=run/treads
      const slope=Math.atan2(rise,run)
      const flight=element('flight',i-1,lane,mid,0,width,rise,run,'oak',timber,{decor:true,invisible:true,strength:1.48})
      const sections=ceil(treads/4)
      const breaks=[]
      for(let j=0;j<sections;j++){
        const a=j*4,b=min(treads,a+4),n=b-a,c=(a+b)*.5
        const center=run*.5-step*c,height=y-rise+sh*c
        const beam=element('riser',i-1,lane,height,center,width,n*sh,n*step,'oak',timber,{frame:flight,decor:true,invisible:true})
        breaks.push(beam)
        const length=Math.hypot(step*n,sh*n)
        for(const sign of [-1,1])box('oak',lane+sign*(width*.5-.044),height-.138,center,.099,.179,length+.018,timber,beam,slope)
        box('oak',edge,height+.891,center,.089,.087,length+.016,timber,beam,slope)
        box('oak',edge,height+.944,center,.118,.034,length+.017,0x905932,beam,slope)
      }
      for(let j=0;j<treads;j++){
        const z=run*.5-step*(j+.5),t=y-rise+sh*(j+1),member=breaks[Math.floor(j/4)]
        box('oak',lane,t-.024,z,width,.048,step+.024,0xa0805c,member)
        box('oak',lane,t-sh*.5,z+step*.5-.017,width,.034+sh,.031,0x63503a,member)
        box('oak',lane,t-.028,z+step*.5,width+.014,.046,.021,timber,member)
        const q=site.part(p,'tread',i-1,lane,t-sh*.5,z,width,sh+.026,step+.004,'oak',timber,{ray:true,frame:flight,invisible:true})
        if(j%2===0){
          box('oak',edge+.014*left,t+.418,z,.068,.841,.072,timber,member)
          box('oak',edge+.014*left,t+.781,z,.089,.049,.094,0x593722,member)
        }
      }
      const wall=element('rail',i-1,edge,mid+.374,0,.107,rise+.79,run-.04,'oak',timber,
        {invisible:true,frame:flight,ray:false,stairSide:true})
      wall.box.walkOnly19=true
      const ramp={p,lane,edge,width,run,low:y-rise,high:y,count:treads,flight,wall}
      site.stairs.push(ramp)
      const [xx,,zz]=p.toWorld(lane,0,-run*.5-.38)
      p.bays.push({level:i,x:xx,y,z:zz,ramp})
    }
  }
  if(p.style==='tent'&&p.place==='railCut18')return flysheet29({site,p,element,box,shape})
  const cuts=p.style==='bunker'?2:4
  const tiles=[]
  for(let j=0;j<cuts;j++){
    const side=j%2===0?-1:1
    const f=timberDeck(levels,side*X*.5,cuts===2?0:j<2?-Z*.5:Z*.5,X+.023,cuts===2?d+.025:Z+.02,true)
    f.roofIndex=j
    tiles.push(f)
    for(let k=1;k<=3;k++)box('oak',f.x,h-depth-.07,f.z+f.d*(.25*k-.5),f.w,.14,.115,timber,f)
  }
  if(p.arcade20)return
  if(p.roof.length){
    for(const art of p.roof){
      const t=art.matrix.elements
      const index=(p.u(t[12],t[14])>0?1:0)+(cuts===4&&p.v(t[12],t[14])>0?2:0)
      kit.add(art.geo,art.mat,art.matrix,art.color,tiles[index])
    }
    p.roof.length=0
  }else if(p.style!=='bunker'){
    const slope=p.style==='tent'?.324:.271
    const gap=Z*.5+.131
    for(let j=0;j<4;j++){
      const side=j<2?-1:1,f=tiles[j]
      const x=f.x+(j%2?.117:-.117),z=side*gap
      box(p.style==='tent'?'linen':'slate',x,h+gap*Math.tan(slope),z,X+.238,.108,2*gap/Math.cos(slope)+.106,
        p.style==='tent'?0x85795a:0x686456,f,slope*side)
      for(let i=0;i<Math.ceil(X/.191);i++){
        const dx=x-X*.5+.07+.191*i
        shape('tube',p.style==='tent'?'oak':'wall',dx,h+gap*Math.tan(slope)+.053,z,.049,2*gap/Math.cos(slope)+.144,.058,0x575449,f,H+side*slope)
      }
      for(let i=0;i<6;i++){
        const zz=(i+.5)*Z/6*side,ht=(Z-abs(zz))*Math.tan(slope)+.1
        box(p.style==='tent'?'linen':'plaster',(j%2?1:-1)*(X-.071),h+ht*.5-.045,zz,.132,ht,Z/6+.002,shade,f)
      }
    }
  }else{
    for(const f of tiles)box('wall',f.x,h+.096,0,X+.137,.214,d+.189,trim,f)
  }
}
