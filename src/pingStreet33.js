import {apron28} from './apron28.js'
import {pingBridge33} from './pingBridge33.js'
import {id29} from './railcar29.js'
import {cutStone29} from './mason29.js'
import {streetGoods33} from './pingMarkets33.js'
const {PI,sin,cos,ceil,abs}=Math,H=PI*.5
const brass=0xad8350,iron=0x685343,rust=0x77432b,paint=0x435956,oak=0x88582e,dark=0x523322
function part(w,key,x,z,W,D,h,m='oak',strength=.891,bottom=null,kind='furniture',ray=false){
 const {ctx,site,stats}=w
 const y=bottom??site.y27(x,z)-.018
 const q=ctx.addPart(ctx.rect(x,y,z,W,h,D),kind,m,m==='steel'?iron:oak,strength,null,null,ray)
 q.ping33=true;q.model=key
 stats.pieces.push(q)
 if(!ray)ctx.claim.push([x,z,W*.5,D*.5])
 return q
}
function title(w,q,x,y,z,angle,word,note,width){
 const {box,draw}=w,h=width*.365
 box(q,'oak',x,y,z,width+.122,h+.085,.087,dark,0,angle)
 draw(q,'plane',id29(word,note),x+.047*sin(angle),y,z+.047*cos(angle),width,h,1,0xffedd9,0,angle)
}
function swag(w,q,a,b,sag,r=.01,mat='wire',tone=iron){
 let prior=a
 for(let i=1;i<=18;i++){
   const t=i/18
   const next=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-4*t*(1-t)*sag,a[2]+(b[2]-a[2])*t]
   w.rod(q,prior,next,r,mat,tone)
   prior=next
 }
}
// Timber-framed tram stop on the opposite side of the original tracks.
// Keep both old doorways and the trolley wire clear.
function tramStop(w){
 const {box,draw,rod,ctx,site,place}=w
 const x=12.123,z=-3.558,span=4.838
 const roof=part(w,'stopRoof33',x,z,5.743,2.136,.273,'steel',1.336,2.636,'item',true)
 const holder={base:roof,legs:[]}
 roof.shade27=[x,z,2.852,1.088,.87,57,31,26]
 site.shield23?.tiles.push({part:roof,range:[x-2.862,x+2.862,z-1.076,z+1.076,2.994]})
 for(const a of [-1,1]){
   const X=x+a*.5*span
   const q=part(w,'stand33',X,z,.235,.283,2.598,'steel',1.053)
   q.carries27=[roof];holder.legs.push(q)
   box(q,'slate',X,.201,z,.251,.431,.313,0x92816b)
   draw(q,'tube','zinc',X,1.427,z,.073,2.551,.073,paint)
   for(const y of [.426,.527,1.953,2.364])draw(q,'tube','zinc',X,y,z,.104,.087,.104,brass)
   for(const s of [-1,1]){
     rod(roof,[X,2.029,z],[X,2.714,z+s*.853],.069,'zinc',paint,true)
     rod(roof,[X,2.174,z],[X-a*.894,2.729,z+s*.159],.047,'steel',paint,true)
   }
   box(roof,'zinc',X,2.693,z,.141,.148,2.18,iron)
 }
 roof.loss27=holder.legs
 for(const a of [-1,1]){
   box(roof,'zinc',x,2.884,z+a*.564,5.809,.081,1.174,paint,.247*a)
   box(roof,'oak',x,2.706,z+a*1.087,5.858,.153,.119,0x4c4a39)
   for(let j=0;j<43;j++){
     const X=x+.131*(j-21)
     draw(roof,'tube','zinc',X,2.943,z+a*.564,.041,1.165,.042,j%3?0x867a65:0x766b58,H+.247*a)
   }
   title(w,roof,x,2.514,z+a*1.089,a<0?PI:0,'金湯橋','電 車 停 靠',1.422)
 }
 draw(roof,'tube','zinc',x,3.078,z,.087,5.889,.084,0x836842,0,0,H)
 place('bench29',x-.946,z+.091,PI,.931,{rad:0})
 place('portage27',x+1.099,z+.029,-.047,.823,{rad:0})
 ctx.claim.push([x,z,2.869,.959])
 ;(site.pavilions33??=[]).push(holder)
}
function industrial(w,x,z,width){
 const {box,draw,rod,site}=w
 const holder=part(w,'pipeSpan33',x,z,width+.428,.992,.919,'steel',2.391,3.216,'item',true)
 const y=3.539
 site.pipeArch33=holder
 for(const s of [-1,1]){
   const X=x+s*.5*width
   const post=part(w,'pipeBent33',X,z,.411,1.246,3.213,'steel',1.516)
   post.carries27=[holder]
   for(const a of [-1,1]){
     const Z=z+a*.511
     box(post,'slate',X,.211,Z,.39,.468,.306,0x918679)
     box(post,'zinc',X,1.782,Z,.087,2.937,.158,paint)
     for(const d of [-1,1])box(post,'zinc',X+.076*d,1.782,Z,.027,2.944,.166,iron)
     for(const b of [.438,1.773,3.063]){
       box(post,'zinc',X,b,Z,.189,.167,.197,iron)
       for(let i of [-1,1])draw(post,'tube','steel',X+.063*i,b,Z+a*.113,.021,.04,.018,brass,H)
     }
     rod(holder,[X,2.568,Z],[X-s*1.026,3.337,Z],.107,'zinc',paint,true)
     rod(post,[X,.483,Z],[X,1.745,z-a*.46],.064,'zinc',iron,true)
     rod(post,[X,1.811,Z],[X,3.084,z-a*.46],.071,'zinc',iron,true)
   }
   const r=.334,X0=X+s*.05
   draw(post,'tube','zinc',X0,1.859,z,.139,3.041,.142,rust)
   draw(post,'rim','zinc',X0,1.232,z+.239,r,r,r,0x953b22)
   for(let i=0;i<8;i++){
     const a=PI*i*.25
     rod(post,[X0,1.232,z+.239],[X0+r*sin(a),1.232+r*cos(a),z+.239],.016,'zinc',0xa44b31)
   }
   draw(post,'tube','steel',X0,1.232,z+.167,.051,.272,.052,brass,H)
 }
 const n=ceil(width/.817)
 for(const side of [-1,1]){
   const Z=z+side*.446
   for(const h of [3.319,4.113])box(holder,'zinc',x,h,Z,width+.37,.102,.127,paint)
   for(let j=0;j<n;j++){
     const X=x+width*(j/n-.5),X1=X+width/n
     rod(holder,[X,j%2?3.311:4.154,Z],[X1,j%2?4.154:3.311,Z],.071,'zinc',0x6d6051,true)
     box(holder,'steel',X,3.698,Z,.051,.801,.049,iron)
   }
 }
 for(let j=-1;j<=1;j++){
   const Z=z+j*.253,Y=y+.173*(j+1),R=j?.103:.157
   draw(holder,'tube','zinc',x,Y,Z,R,width+.326,R,j===1?iron:rust,0,0,H)
   for(let a=-2;a<=2;a++){
     const X=x+a*width*.223
     draw(holder,'tube','zinc',X,Y,Z,R+.036,.092,R+.036,iron,0,0,H)
     for(let i=0;i<6;i++)draw(holder,'tube','steel',X,Y+(R+.024)*cos(i*PI/3),Z+(R+.024)*sin(i*PI/3),.013,.137,.013,brass,0,0,H)
   }
 }
 title(w,holder,x,3.693,z+.612,0,'給水幹管','工 務 班',1.952)
 swag(w,holder,[x-width*.487,3.42,z+.035],[x+width*.487,3.42,z+.035],.382,.014)
}
// A small unfortified entrance for the temporary intake desks. Old
// orange lanterns on the original avenue stay in their saved locations.
function vestibule(w){
 const {box,draw,rod,site}=w
 const x=0,z=12.985
 const gate=part(w,'schoolLintel33',x,z,6.173,.813,.497,'oak',1.118,3.162,'item',true)
 const N=34,t=.189
 for(const s of [-1,1]){
   const X=x+s*2.596
   const q=part(w,'schoolPier33',X,z,.434,.621,3.109,'oak',1.127)
   q.carries27=[gate]
   box(q,'slate',X,.245,z,.436,.528,.617,0x9b907f)
   draw(q,'tube','oak',X,1.802,z,.132,2.787,.137,0x6e2d22)
   for(let i=0;i<3;i++)draw(q,'tube','zinc',X,.497+i*.086,z,.172-i*.013,.066,.172-i*.013,brass)
   for(const d of [-1,1]){
     rod(gate,[X,2.433,z+d*.193],[X-s*.981,3.275,z+d*.193],.132,'oak',0x772b1e,true)
     box(gate,'oak',X,3.181,z+d*.059,.349,.213,1.164,0x653b25)
   }
   for(let j=0;j<3;j++){
     box(gate,'oak',X,3.224+j*.123,z,.442+.163*j,.121,.888,0x68563b)
     box(gate,'oak',X,3.293+j*.123,z,.622+.169*j,.049,.493,0x455448)
   }
   box(gate,'oak',x,3.326,z+s*.243,6.261,.267,.189,0x773428)
   for(let j=0;j<N;j++){
     const u=(j+.5-N*.5)*t,y=3.788+.216*(u/(N*.5*t))**4
     draw(gate,'tube','slate',x+u,y,z+s*.352,.095,.927,.093,j%4?0x716c64:0x83786c,H+.321*s)
     draw(gate,'tube','slate',x+u,y-.134,z+s*.812,.099,.076,.107,0x877d6a,H)
   }
   title(w,gate,x,3.091,z+s*.392,s<0?PI:0,'城外小學','點 交 登 記',1.823)
 }
}
function lamps(w,x,z,a){
 const {box,draw,rod}=w
 const q=part(w,'quayLamp33',x,z,.321,.317,3.413,'steel',1.231)
 draw(q,'tube','zinc',x,1.679,z,.066,3.366,.069,paint)
 draw(q,'conic','zinc',x,.376,z,.144,.806,.152,iron)
 for(const h of [.683,.814,2.813,3.221])draw(q,'tube','zinc',x,h,z,.091,.073,.089,brass)
 rod(q,[x,3.271,z],[x+a*.781,3.258,z],.043,'zinc',paint)
 rod(q,[x,2.789,z],[x+a*.614,3.258,z],.037,'zinc',paint)
 const X=x+a*.764
 draw(q,'conic','zinc',X,3.17,z,.217,.128,.224,paint)
 draw(q,'round','glass',X,2.956,z,.145,.181,.146,0xead8a9)
 draw(q,'round','shine',X,2.921,z,.052,.08,.052,0xffbc63)
 draw(q,'rim','zinc',X,2.901,z,.135,.133,.081,brass,H)
 for(let i=0;i<5;i++)rod(q,[X+.154*cos(i*2*PI/5),3.126,z+.154*sin(i*2*PI/5)],
  [X+.087*cos(i*2*PI/5),2.814,z+.087*sin(i*2*PI/5)],.008,'zinc',iron)
}
function curb(w,x,z,length,along=false){
 const {site,box,rand}=w,rock=cutStone29(),n=ceil(length/.914)
 const at=(u,Y,v)=>along?[x+v,Y,z+u]:[x+u,Y,z+v]
 const size=(a,b,c)=>along?[c,b,a]:[a,b,c]
 for(let j=0;j<n;j++){
    const u=length*((j+.5)/n-.5)
    const [X,,Z]=at(u,0,0)
    if(site.plots.some(p=>abs(X-p.x)<p.hx+.132&&abs(Z-p.z)<p.hz+.132))continue
    const y=site.y27(X,Z)
    box(null,rock,X,y+.017,Z,...size(length/n-.007,.073,.226),rand()>.43?0x917e68:0xb09f8d)
    if(j%3===1)for(let i=-2;i<=2;i++){
      box(null,'zinc',...at(u+i*.116,y+.038,.267),...size(.081,.028,.291),iron)
    }
 }
}
export function pingStreet33(ctx){
 const w=apron28(ctx)
 w.stock=(...a)=>part(w,...a)
 w.sign=(...a)=>title(w,...a)
 if(ctx.site.place==='hai22'){
   pingBridge33(w)
   tramStop(w)
   w.bank(11.849,-8.571,false,4.036,.689,true)
   w.bank(-12.184,-10.824,false,3.909,.726,true)
   for(let s of [-1,1]){
     lamps(w,s*9.637,-30.831,-s)
     lamps(w,s*17.724,7.33,-s)
     curb(w,s*15.231,-30.361,19.974)
     curb(w,s*1.689,-23.812,11.649,true)
   }
 }else if(ctx.site.place==='west22'){
   industrial(w,0,-7.043,11.824)
   w.bank(4.096,-23.556,false,4.154,.891,true)
   w.bank(-17.301,-25.624,true,4.052,1.109,true)
   for(let s of [-1,1]){
     curb(w,s*7.089,-7.126,31.726,true)
     lamps(w,s*6.056,10.412,-s)
   }
 }else{
   vestibule(w)
   for(let s of [-1,1]){
      curb(w,s*1.711,-6.346,31.941,true)
      curb(w,s*11.571,8.898,9.131)
   }
 }
 streetGoods33(w)
 for(const q of w.stats.pieces){
   if(q.box.min.y>1.92)continue
   if(q.kind==='revetment')ctx.works.push({kind:'revetment',x:q.X,z:q.Z,hx:q.W*.5,hz:q.D*.5,q})
   else ctx.objects.push({x:q.X,z:q.Z,w:q.W,d:q.D,q,key:q.model,rec:q.records[0]})
 }
}
