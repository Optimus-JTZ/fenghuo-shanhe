import {Vector3 as V3} from '../vendor/three.module.js'
import {addPlot19} from './plots19.js'
import {market30,outdoor30,hanging30} from './taiStalls30.js'
import {chalk} from './indoor27.js'
import {tileRoof28} from './roofing28.js'
import {faceStyle27} from './frontage27.js'
import {apron28} from './apron28.js'
import {prop19} from './set19.js'
import {cutStone29} from './mason29.js'
const {PI,abs,cos,sin,min,max,ceil}=Math,H=PI/2
const houses=[
 ['wright','陳家修船',-12.03,-6.342,5.97,7.816,5.346,'shop',0x444d4b,0xa8693d],
 ['loft','縫帆間',-10.858,-18.296,3.631,8.617,4.645,'shed',0x655236,0x958265],
 ['oars','木槳領還',10.862,-24.785,3.803,7.739,4.523,'shed',0x5a4635,0x924935],
 ['rescue','回船接護',-14.496,18.006,8.316,7.221,4.715,'lime',0x455a4e,0x788d6b],
 ['clerk','船戶點名',-5.283,18.617,7.394,7.118,5.039,'lime',0x4b3928,0x7a4730],
 ['grain','合記米行',5.436,18.129,7.308,7.804,5.715,'shop',0x76472a,0x89432d],
 ['market','鮮魚行',14.845,18.626,7.582,6.938,4.592,'fish',0x3c4844,0x496265]
]
export function layoutsNorth30(site){
 if(site.place!=='north17')return
 site.area.bounds.splice(0,4,-19.8,19.8,-32.704,23.768)
 for(const [trade,name,x,z,w,d,h,form,shade,trim]of houses)
   addPlot19(site,{x,z,w,d,h,trade,name,form,shade,trim,style:'port30',angle:0,stories:1,newRoof:true,addition28:true,addition30:true,north30:true})
 site.north30={}
}
function front30(k,axis,s){
 const {site,p,U,V,t,eaves,box,draw,rod,element,glass,cut,rock,sign,panes,small,lime,fish,rad}=k
 const span=axis?V-t:U,off=s*((axis?U:V)-t*.5)
 const point=(u,y,v)=>axis?[off+s*v,y,u]:[u,y,off+s*v]
 const size=(w,h,d)=>axis?[d,h,w]:[w,h,d]
 const rect=(q,m,u,y,v,w,h,d,c)=>box(m,...point(u,y,v),...size(w,h,d),c,q)
 const facade=axis?s*H:s===1?0:PI
 const {shade,trim}=p
 const shadow=0x493126,beam=0x765234,oak=0x895433
 function wall(a,b,lo,hi,post=false){
   if(b-a<.001||hi-lo<.001)return
   const w=b-a,h=hi-lo,u=(a+b)*.5,y=(hi+lo)*.5
   const q=element('panel',...point(u,y,0),...size(w,h,t),p.material,p.tint,
     {axis,side:s,bearing:post,strength:post?1.271:.691,invisible:true,wallType:post?'post':lo>.66?'lintel':'sill'})
   p.panels.push(q)
   if(post)p.bearings.push(q)
   rect(q,cut[0],u,y,0,w,h,t-.009,cut[1])
   if(!lime){
     const n=ceil(w/.228)
     for(let i=0;i<n;i++){
       const c=[0x704b38,0x75482e,0x99673e,0x795735,0x886842][~~(5*rad())]
       const X=a+(i+.5)*w/n,bot=max(lo,.332)
       if(hi>bot)rect(q,'oak',X,(hi+bot)*.5,t*.5,w/n-.008,hi-bot-.011,.044,c)
       if((i+1)%3===0&&hi>bot)rect(q,'oak',X+w*.5/n,(hi+bot)*.5,t*.5+.026,.047,hi-bot,.031,beam)
     }
   }
   if(lo===0){
     rect(q,rock,u,.133,0,w,.261,t+.147,0x877662)
     rect(q,'slate',u,.285,.008,w,.049,t+.221,0x66503e)
     rect(q,'oak',u,.374,.012,w,.135,t+.121,shade)
   }
   if(post){
     for(const dir of [-1,1]){
       rect(q,'oak',u,y,dir*(t*.5+.038),.146,h,.137,shade)
       rect(q,'oak',u,y,dir*(t*.5+.109),.078,h-.342,.016,trim)
       for(const y of [.453,eaves-.359]){
         rect(q,'steel',u,y,dir*(t*.5+.116),.158,.086,.033,0x42413b)
         rect(q,'zinc',u,y,dir*(t*.5+.133),.023,.024,.012,0xc29f6f)
       }
     }
     if(!axis){
       rod(q,point(u,eaves-.753,.148),point(u,eaves-.176,.821),.107,'oak',shade)
       for(let i=0;i<3;i++)rect(q,'oak',u,eaves-.426+.085*i,.336+.091*i,.16+i*.048,.084,.304+i*.164,i===2?trim:shade)
     }
   }
   if(hi===eaves){
     rect(q,'oak',u,eaves-.094,0,w,.204,t+.186,shade)
     rect(q,'oak',u,eaves-.184,.226,w,.036,.076,trim)
   }
   return q
 }
 const entry=small?1.846:fish?2.503:p.trade==='grain'?2.461:1.916
 const holes=axis?[-.645,0,.645].map((n,j)=>[n*span,span*(small?.504:.46),false]):
   small?[[0,entry,true]]:[[-.63*span,span*.449,false],[0,entry,true],[.63*span,span*.449,false]]
 let start=-span
 for(const [u,w,door]of holes){
   const left=u-w*.5,right=u+w*.5,lo=door?0:fish||small?.71:.963,hi=door?min(eaves-.686,2.63):min(eaves-.47,2.424)
   wall(start,left,0,eaves,true);start=right
   const sill=wall(left,right,0,lo),q=wall(left,right,hi,eaves)
   const y=(hi+lo)*.5,h=hi-lo
   const [x,Y,z]=p.toWorld(...point(u,y,0))
   const gate={p,axis,side:s,x,y:Y,z,level:0,dx:axis?s:0,dz:axis?0:s,width:w,door,low:lo,high:hi}
   p.apertures.push(gate);site.portals.push(gate)
   rect(q,'oak',u,hi+.049,0,w+.221,.134,t+.214,shade)
   rect(q,'oak',u,hi+.119,.169,w+.267,.059,.194,trim)
   for(const a of [-1,1]){
      rect(q,'oak',u+a*w*.5,y,0,.114,h,t+.172,shade)
      rect(q,'oak',u+a*(w*.5-.042),y,.214,.043,h,.061,trim)
   }
   if(door){
      p.doors.push(gate)
      sign(q,p.name,...point(u,hi+.338,.249),facade,min(w+.194,1.901),.366,shade)
      rect(null,rock,u,.014,.074,w,.059,.892,0x837261)
      // Hinged and folded to either jamb. Keep the centre clear for a barrow.
      for(const a of [-1,1]){
        const v=u+a*(w*.5+.171)
        rect(q,'oak',v,y,.248,.22,h-.049,.087,trim)
        for(const l of [-1,1])rect(q,'oak',v+l*.048,y,.302,.084,h-.093,.028,shade)
        for(let j=0;j<3;j++){
          const y0=.347+j*(hi-.694)*.5
          rect(q,'steel',v,y0,.319,.264,.072,.018,0x37322c)
          for(const l of [-1,1])rect(q,'zinc',v+l*.069,y0,.334,.013,.014,.009,0xa79775)
        }
      }
   }else{
     rect(sill,rock,u,lo-.036,.036,w+.203,.108,t+.283,0x846d56)
     const airy=small||fish||p.trade==='wright'
     if(!airy)panes.push(glass(q,...point(u,y,0),...size(w-.091,h-.091,.021),axis))
     if(airy){
        rect(q,'oak',u,hi-.167,.019,w,.071,.062,shade)
        for(let j=-3;j<=3;j++)rect(q,'oak',u+w*j/8,hi-.081,.032,.038,.143,.044,trim)
        for(let j=0;j<4;j++)rect(q,'oak',u,hi-.013+.021*j,.288+.107*j,w-.013,.049,.121,j%2?beam:shade)
        for(const a of [-1,1])rod(q,point(u+w*a*.431,hi-.377,.15),point(u+w*a*.431,hi-.036,.583),.027,'oak',trim)
     }else{
        const n=ceil(w/.437)
        for(let j=1;j<n;j++)rect(q,'oak',left+j*w/n,y,.033,.043,h,.091,shade)
        for(const v of [.197,.752])rect(q,'oak',u,lo+h*v,.028,w,.053,.104,trim)
        for(let j=0;j<n;j++)for(let a of [-1,1])rod(q,point(left+(j+.5)*w/n,hi-.033,.054),point(left+(j+.5+.471*a)*w/n,lo+h*.752,.054),.025,'oak',shade)
     }
   }
 }
 wall(start,span,0,eaves,true)
}
export function buildNorth30(k){
 const {site,p,U,V,box,draw,element,rod,rad}=k
 const small=p.form==='shed',lime=p.form==='lime',fish=p.form==='fish'
 const t=p.thickness=k.t=lime?.283:.207
 p.material=lime?'plaster':'oak'
 p.region27=lime?'house':'depot';p.tint=lime?0xd9c9a6:0x976d4b;p.wood=p.shade
 const eaves=p.h-.163-min(small?1.061:1.394,V*.437)
 p.solidHeight29=eaves-.181
 Object.assign(k,{eaves,panes:[],small,lime,fish,rock:cutStone29(),cut:faceStyle27(p,0,p.material,p.tint)})
 for(const a of [0,1])for(const s of [-1,1])front30(k,a,s)
 const beams=U>3.55?[-U+.303,-U*.379,U*.379,U-.303]:[-U+.272,0,U-.272]
 tileRoof28({...k,gable28:(q,...a)=>box(k.cut[0],...a,k.cut[1],q)},
   {eaves,wall:t,paint:fish?0x66614e:lime?0x4a5559:0x69625a,wood:p.shade,over:small?.513:.813,cap:.131,n:small?2:3,beams})
 p.clerestories.push(...k.panes)
 const rows=ceil(p.d/(lime?.699:.203))
 for(let i=0;i<rows;i++){
   const n=ceil(p.w/(lime?1.116:2.186)),z=(i+.5)*p.d/rows-V
   for(let j=0;j<n;j++)box(lime?k.rock:'oak',(j+.5)*p.w/n-U,.013,z,p.w/n-.006,.049,p.d/rows-.006,
     (lime?[0x8a8671,0x837865,0x95816c]:[0x87613a,0x815c40,0x725135])[~~(rad()*3)],null)
 }
 for(const s of [-1,1]){
   const z=s*(V-.112),n=ceil(p.w/.383)
   const q=element('beam',0,eaves-.182,z,p.w+.061,.234,.243,'oak',p.shade,{axis:0,side:s,strength:1.06})
   for(let i=0;i<n;i++){
      const x=p.w*((i+.5)/n-.5)
      rod(q,[x,eaves-.138,z],[x,eaves-.356,z+s*(small?.599:.916)],.077,'oak',0x79563a)
   }
 }
 const y=min(2.947,eaves-.487)
 const lamp=element('lamp',0,y,0,.254,.343,.247,'zinc',p.trim,{strength:.21,invisible:true,ray:true})
 site.lamps.push({part:lamp,x:p.x,y:y-.065,z:p.z,p,level:0,power:lime?1.613:1.272})
 rod(lamp,[0,y,0],[0,p.h-.383,0],.012,'wire',0x292620,true)
 draw('conic','zinc',0,y+.121,0,.179,.143,.179,p.shade,lamp)
 draw('round','shine',0,y-.034,0,.071,.089,.073,0xffe3a4,lamp)
 for(let j=0;j<5;j++)draw('rim','steel',0,y-.025,0,.115,.121,.108,0x705237,lamp,0,H*j*.4)
 dress(k)
}
const cargo={
 wright:[['shipwright30','caulking30','marline27'],['caulk28','deckbags27','supply27']],
 oars:[['oarbench30','marline27','shutterlamp27'],['bench29','deckbags27','cases29']],
 loft:[['sewing28','rolls28','marline27'],['creel28','supply27','hamper27']],
 rescue:[['woundcase27','wardlinen27','cases29'],['cot27','cot27']],
 clerk:[['quayledger30','books27','exchange28'],['bench29','supply27','wireoffice29']],
 grain:[['quaygrain30','paddy27','ration29'],['grind29','casks27','deckbags27']],
 market:[['fishmonger30','mendstool30','eelcreel30'],['reedcoat30','fishyoke30','livewell30']]
}
function dress(k){
 const {site,p,U,V,small,box,draw,rod,element,furniture}=k
 const layout=cargo[p.trade]
 for(let i=0;i<2;i++){
   const s=i?1:-1,side=layout[i],a=-H*s
   const line=side.map(key=>{
     const o=prop19(key)
     return {key,o,f:min(1,(small?U-.931:U-1.271)/o.d)}
   })
   const used=line.reduce((len,{o,f})=>len+o.w*f,0),gap=(p.d-.946-used)/side.length
   let z=-V+.473+gap*.5
   for(let j=0;j<line.length;j++){
     const {key,o,f}=line[j],x=s*(U-.422-f*o.d*.5)
     z+=o.w*f*.5
     const {q}=furniture(key,x+s*o.v*f,z-s*o.u*f,a,f)
     if(!i&&!j){
       const standing=new V3(x+p.x-s*(o.d*f*.5+(small?.519:.819)),0,z+p.z)
       const eye=new V3(q.X-s*q.W*.274,min(1.23,q.box.max.y*.781),q.Z)
       site.north30[p.trade]={p,q,standing,eye}
     }
     z+=o.w*f*.5+gap
   }
 }
 const position=V-.432,x=U-.433,base=k.eaves-.514
 const beam=element('beam',x,base+.136,0,.167,.145,p.d-.421,'oak',p.wood,{axis:1,side:1,strength:.982})
 for(let i=0;i<5;i++){
   const z=position*(i/2-1),r=.127+.025*cos(i*3.468)
   rod(beam,[x-.12,base+.136,z],[x+.113,base+.136,z],.024,'steel',0x47403a,true)
   for(let j=0;j<4;j++)draw('rim','linen',x-.117-.027*j,base-.024,z,r,r*1.337,r,0xc1a074,beam,0,H)
 }
}
export function outsideNorth30(site){
 if(site.place!=='north17')return
 const kit=apron28(site.extra27)
 const list=[
  ['quayderrick30',6.92,-31.265,PI,.981],['quaybitts30',-7.062,-32.069,PI,.965],
  ['quaycapstan30',-10.812,-28.251,.274,1],['paddy27',10.102,-30.753,.291,.957],
  ['portage27',-11.822,-30.506,.394],['deckbags27',-3.085,-28.038,.113],
  ['casks27',3.615,-21.716,-.135],['quaygrain30',3.887,-19.961,-.126],
  ['barrow27',-3.709,-18.26,2.954,.995],['marline27',-5.101,-17.879,.23],
  ['quaycapstan30',11.162,-15.842,-.054,.92],['cases29',-10.541,-11.931,-.171],
  ['quaybitts30',17.458,5.524,H,.961],['quayderrick30',-17.624,10.034,PI,1],
  ['casks27',-11.482,10.184,.2],['deckbags27',-14.152,11.616,-.148],
  ['bench29',-7.439,13.824,.023],['quaygrain30',4.853,11.75,-.189,.942],
  ['seinerack30',11.812,11.319,.153,.945],['fishrack27',-17.764,-4.437,H,.947],
  ['mendstool30',-17.311,-2.048,H],['fishyoke30',6.115,3.045,.246],['reedcoat30',-5.813,11.074,.292,.981],
  ['traps28',13.281,13.449,PI,.88],['portage27',17.635,12.618,-.229]
 ]
 for(const [key,x,z,a,f=1]of list)kit.place(key,x,z,a,f,{rad:1.286})
 waterfront(kit)
}

function waterfront(k){
 const {site,ctx,rod,draw,box,place}=k
 const wood=0x674434,iron=0x514637,twine=0xb39561
 // The river-facing workshops shut their lamps behind a slotted metal hood.
 function cage(q,x,y,z){
    rod(q,[x,y+.627,z],[x,y+.144,z],.008,'steel',iron)
    draw(q,'conic','steel',x,y+.148,z,.154,.067,.154,iron)
    draw(q,'tube','shine',x,y,z,.086,.219,.086,0xff9038)
    for(let j=0;j<7;j++){
      const a=j*PI*2/7
      draw(q,'tube','steel',x+.096*sin(a),y,z+.096*cos(a),.021,.252,.021,iron)
    }
    for(const s of [-1,1])draw(q,'tube','zinc',x,y+.119*s,z,.128,.024,.128,0x816443)
    draw(q,'tube','steel',x,y-.172,z,.127,.103,.127,0x3f3935)
    draw(q,'tube','shine',x,y-.227,z,.042,.011,.042,0xffb054)
 }
 const hints={
   grain:['裝船','藥布　西埠','燈油　後隊','炒米　分船','木箱怕潮'],
   wright:['今日修船','頭號換舵','貳號試纜','槳上留記','船回即報'],
   rescue:['接護','重傷先行','擔架留西側','回船要登記','記清姓名'],
   clerk:['點名','一船一本','每船留槳記','歸船銷號','遇事尋老陳'],
   market:['魚行','水活箱','扁擔借出','篾簍三對','網先晾乾'],
   loft:['補帆','備針線','補洞先封邊','天黑收篷','濕帆分晾'],
   oars:['木槳','借出　六雙','修好　四雙','交還看號','留一雙備用']
 }
 for(const {p}of Object.values(site.north30)){
   const s=p.z>10?-1:1,Z=p.z+s*(p.hz+.162),top=p.solidHeight29
   const support=p.parts.find(q=>q.kind==='beam'&&q.side===s&&q.axis===0)
   const slim=p.form==='shed',x=p.x+(p.hx-.424)*(p.x>0?1:-1)
   cage(support,x,top-.538,Z+s*.176)
   if(slim)continue
   const X=p.x-s*(p.hx-1.081),Y=1.487
   const text=chalk({site},hints[p.trade])
   box(support,'oak',X,Y,Z,1.269,.941,.068,wood)
   draw(support,'plane',text,X,Y,Z+s*.037,1.18,.836,1,0xffffff,0,s>0?0:PI)
   for(const a of [-1,1])rod(support,[X+a*.491,Y+.432,Z],[X+a*.491,top-.021,Z-.126*s],.013,'linen',twine)
 }
 const frame=market30(k,-4.173,-22.321,4.338,4.376,3.41,'候船','river')
 const sling=market30(k,4.213,-19.552,4.292,4.032,3.83,'裝船','hoist')
 const slip=market30(k,12.189,-12.112,4.753,5.815,3.566,'繩棧','river')
 site.yards30=[frame,sling,slip]
 for(const [q,x,y,z]of [[frame.roof,-5.369,2.728,-20.252],[sling.roof,3.03,3.224,-17.739],[slip.roof,10.484,2.851,-9.413]])cage(q,x,y,z)
 hanging30(k,frame.roof,-6.147,3.215,-22.333,3.916,1.485,0x89715a,H,true)
 hanging30(k,slip.roof,14.362,3.327,-12.106,5.276,1.817,0x606a61,H)
 // Block, tackle and a looped chain, hanging below the centre tie.
 const q=sling.roof
 for(const s of [-1,1]){
    const Z=-19.521+.344*s
    draw(q,'tube','steel',4.493,3.854,Z,.164,.102,.164,iron,H)
    for(let j=0;j<12;j++)draw(q,'rim','zinc',4.493,3.661-.085*j,Z,.049,.074,.057,iron,0,(j%2)*H)
    for(let i=0;i<2;i++)box(q,'oak',4.493,2.622,Z-.072+i*.144,.214,.321,.033,wood)
    draw(q,'tube','zinc',4.493,2.604,Z,.074,.183,.074,iron,H)
    draw(q,'rim','steel',4.493,2.419,Z,.083,.11,.083,iron,0,H)
 }
 // Boats hauled ashore rest on separate sleepers; clearance is kept
 // around the five existing cart routes and all the old door swings.
 place('skiff28',-17.746,-19.684,-.025,.873,{rad:.374,base:.172})
 for(let j=0;j<4;j++)box(null,'oak',-17.74,.081,-21.55+j*1.274,2.253,.182,.166,0x624130)
 place('quayledger30',-4.775,-23.327,.073,.948,{rad:.274})
 place('bench29',-3.801,-21.421,-.055,.943,{rad:.231})
 place('seinerack30',12.773,-10.339,.087,.866,{rad:.218})
 place('marline27',11.468,-12.575,.018,1.29,{rad:.711})
 place('traps28',12.137,-18.441,-.059,.837,{rad:1.486})
 place('teayoke30',-3.972,12.574,.165,.947,{rad:1.137})
 place('parasol30',17.986,1.429,-.082,.928,{rad:1.413})
 place('windlass30',-10.152,12.675,.181,.891,{rad:.912})
 place('seinerack30',-17.908,-28.939,H,.954,{rad:0})
 place('mendstool30',-17.622,-26.495,.423,.952,{rad:0})
 place('eelcreel30',-17.691,-31.579,.099,.876,{rad:.633})
 place('livewell30',17.846,-30.684,-H,.926,{rad:0})
 place('traps28',17.896,-28.172,-.077,.931,{rad:0})
 place('fishyoke30',17.855,-25.989,H,.981,{rad:0})
 // At the end of the quay, paint bands distinguish the two landings.
 for(const s of [-1,1]){
   const x=s*3.241,z=-31.276
   const mast=outdoor30(k,'signalPost30',x,-.144,z,.123,4.26,.132)
   draw(mast,'tube','oak',x,1.956,z,.066,4.288,.076,wood)
   box(mast,'oak',x-s*.521,3.916,z,1.419,.071,.06,0x755545)
   for(let j=0;j<7;j++)draw(mast,'tube','linen',x,3.691+j*.041,z,.091,.042,.089,twine)
   for(let j=0;j<(s>0?2:1);j++)draw(mast,'tube','paper',x,1.871+j*.277,z,.077,.142,.077,0xe3c996)
   hanging30(k,mast,x-s*.632,3.908,z,1.031,.728,s>0?0x993726:0xaa8b5d,0,true)
   cage(mast,x-s*.177,3.284,z+.103)
 }
}
