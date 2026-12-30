import * as T from '../vendor/three.module.js'
import {prop19} from './set19.js'
import {wheelScene29} from './workyard29.js'
import {apron28} from './apron28.js'
import {cutStone29} from './mason29.js'
import {shed29} from './forecourt29.js'
import {straw29} from './straw29.js'
import {id29} from './railcar29.js'
const {abs,cos,sin,min,max,hypot,ceil,PI}=Math,H=PI*.5
const steel=0x5d5344,oak=0x80583c
function stock(w,key,x,y,z,W,h,D,m='oak',strength=.864,frame=null){
 const q=w.ctx.addPart(w.ctx.rect(x,y,z,W,h,D),'furniture',m,m==='steel'?steel:oak,strength,frame)
 q.model=key;q.supply29=true
 return q
}
function park(w,x,z,yaw,load,scale=1,side=3){
 const {site,ctx,draw,box,rand,stats}=w
 const s=sin(yaw),c=cos(yaw)
 const height=site.y27(x,z)-.004
 const X=x-s*.144,Z=z-c*.144
 const width=scale*(1.266*abs(c)+1.992*abs(s)),depth=scale*(1.268*abs(s)+2.014*abs(c))
 const q=stock(w,'barrowframe29',X,height,Z,width,.794*scale,depth,'oak',1.019)
 function item(key,owner,tint=0xffffff,roll=0){
    const m=prop19(key),y=height+.447*scale
    stats.tris+=m.g.index.count/3
    return draw(owner,m.g,m.mat,x,y,z,scale,scale,scale,tint,roll,yaw)
 }
 const details=[]
 const colour=[0xebcead,0xddcca6,0xd1a67c,0xffffff][~~(4*rand())]
 for(const key of ['barrowframe29','stands29','rim29'])details.push(item(key,q,colour,key==='rim29'?rand()*PI:0))
 if(side&1)details.push(item('grainflag29',q,0xffc8ab))
 if(side&2)details.push(item('homeflag29',q))
 let b=null
 if(load){
   const scaleH=load==='quiltload29'?.726:load==='cases29'?.489:.359
   const u=(abs(c)*1.265+abs(s)*1.083)*scale,v=(abs(s)*1.265+abs(c)*1.083)*scale
   b=stock(w,load,x,height+.789*scale,z,u,scaleH*scale,v,'oak',.932,q)
   item(load,b,[0xffecd6,0xdbc9b9,0xe7cb9b,0xf2d2b7][~~(rand()*4)])
 }
 const car={x,z,q,b,details,load,height,yaw,scale}
 ;(site.carts29??=[]).push(car)
 q.shade27=[X,Z,width*.352,depth*.311,.681,138,111,78]
 ctx.claim.push([X,Z,width*.5,depth*.5])
 return car
}
function handrail(w,x,z,L,along=false,low=false){
 const {ctx,site,rand,box,rod,draw}=w
 const n=ceil(L/1.513),step=L/n
 const to=(u,h,v=0)=>along?[x+v,h,z+u]:[x+u,h,z+v]
 const shape=(l,h,t)=>along?[t,h,l]:[l,h,t]
 for(let j=0;j<n;j++){
    const a=step*(j+.5)-L*.5,h=(low?.63:1.017)+.138*rand()
    const [X,Y,Z]=to(a,0),y=site.y27(X,Z)-.017
    const width=along?.157:step-.006,depth=along?step-.006:.157
    const q=stock(w,'stake29',X,y,Z,width,h,depth,'oak',.448)
    for(let s of [-1,1]){
       const u=a+s*(step*.5-.066)
       box(q,'oak',...to(u,y+h*.5),...shape(.094,h+.108,.117),0x6d492b)
       box(q,'oak',...to(a,y+h*(s<0?.276:.774),-.046),...shape(step-.006,.062,.079),0x87663e)
       for(let k=0;k<3;k++)box(q,'wire',...to(u,y+h*.774+.024*(k-1)),...shape(.11,.016,.141),0xaa8a5e)
    }
    const count=ceil(step/.116)
    for(let j=1;j<count;j++){
       const u=a+step*(j/count-.5)
       const b=h*(.694+.316*rand()),bend=.144*rand()-.056
       rod(q,to(u,y,.047),to(u+bend,y+b,.043),.024,'oak',j%3?0xb59359:0x81532e,true)
    }
    for(let k=0;k<(low?7:13);k++){
       const h0=y+.088+k*.062
       let A=to(a-.45*step,h0,.073)
       for(let j=1;j<=6;j++){
          let B=to(a+step*(j/6-.5)*.91,h0+.013*sin(j+k),j%2===1?.064:.021)
          rod(q,A,B,.017,k%3===0?'wire':'oak',k%3?0xb08a54:0xa1805b,true)
          A=B
       }
    }
    w.stats.pieces.push(q)
 }
 ctx.claim.push([x,z,along?.106:.5*L,along?.5*L:.106])
}
function fieldCover(w,x,z,h=1.37){
 const {box,draw,rod,rand,site,ctx}=w
 const mat=straw29(site)
 const y=site.y27(x,z)-.024
 const q=stock(w,'sheaf29',x,y,z,1.347,h,1.223,'oak',.757)
 box(q,mat,x,y+.38*h,z,1.248,.714*h,1.067,0xdbcbab)
 for(let j=0;j<3;j++)for(let d=0;d<2;d++){
    const u=(j-1)*.451,v=(d-.5)*.612
    draw(q,'tube',mat,x+u,y+h*.446,z+v,.322,h*.943,.373,0xf2e4ca,.041,.021,.061)
 }
 for(let b of [-1,1]){
    box(q,mat,x+b*.34,y+h*.928,z,.786,.209,1.362,0xf5dcae,0,0,-.383*b)
    for(let i=-3;i<=3;i++)box(q,'oak',x+b*.689,y+.831*h,z+i*.191,.021,.031,.066,0x8b6734)
 }
 for(let j=0;j<4;j++){
   const z1=z+(j-1.5)*.267
   rod(q,[x-.729,y+.79*h,z1],[x,y+h*1.123,z1],.021,'oak',0x917144)
   rod(q,[x,y+h*1.123,z1],[x+.729,y+.79*h,z1],.02,'oak',0x917144)
 }
 for(const a of [-1,1])for(let j=0;j<18;j++){
    const X=x+a*(.617+.057*rand()),Z=z+.053*(j-8)
    rod(q,[X,y+.086,Z],[X-.074*a,y+h*(.567+rand()*.382),Z+rand()*.117],.009,'oak',0xb5915d,true)
 }
 ctx.claim.push([x,z,.75,.719])
 w.stats.pieces.push(q)
}

function storeroom(w,x,z,yaw=0){
 const {site,ctx,draw,box,rod,rand}=w
 const y=site.y27(x,z)-.019
 const c=cos(yaw),s=sin(yaw)
 const at=(u,h,v)=>[x+c*u+s*v,y+h,z+c*v-s*u]
 const widths=(a,b)=>[abs(c*a)+abs(b*s),abs(c*b)+abs(a*s)]
 const [W,D]=widths(2.103,1.298)
 const b=stock(w,'skid29',x,y,z,W,.236,D)
 for(let i=0;i<3;i++)box(b,'oak',...at((i-1)*.861,.109,.004),.155,.148,1.331,oak,0,yaw)
 for(let i=0;i<8;i++)box(b,'oak',...at(.008,.211,(i-3.5)*.159),2.1,.057,.154,i%3?0x946c4c:0x765134,0,yaw)
 for(let j=0;j<2;j++){
    const u=(j===1?1:-1)*.513
    let parent=b
    for(let i=0;i<3-(j&&x>0?1:0);i++){
       const key=i===1?'ricepannier29':'railbox28',o=prop19(key),k=i===1?.709:.784
       const a=yaw+radsmall(),d=.077*sin(i*8.19+u)
       function radsmall(){return (rand()-.5)*.049}
       const p=at(u,.2,d)
       const width=k*(abs(cos(a)*o.w)+abs(sin(a)*o.d)),depth=k*(abs(sin(a)*o.w)+abs(cos(a)*o.d))
       const Y=parent.box.max.y-.003
       const q=stock(w,key,p[0],Y,p[2],width,k*(o.h-o.low),depth,'oak',.932,parent)
       draw(q,o.g,o.mat,p[0]-k*(o.u*cos(a)+o.v*sin(a)),Y-o.low*k,p[2]-k*(o.v*cos(a)-o.u*sin(a)),k,k,k,i%2?0xf1e2cd:0xe2cba5,0,a)
       parent=q
    }
 }
 ctx.claim.push([x,z,W*.5,D*.5])
 ;(site.skids29??=[]).push(b)
}
function pegs(w,x,z,along=false){
 const {box,rod,site,ctx,draw,rand}=w
 const H=2.529
 const A=(u,h,v=0)=>along?[x+v,h,z+u]:[x+u,h,z+v]
 const P=[]
 for(const side of [-1,1]){
    const [X,Y,Z]=A(side*1.651,0)
    const b=site.y27(X,Z)
    const a=stock(w,'linepost29',X,b,Z,.141,H-b,.146)
    P.push(a)
    box(a,'oak',X,b+.5*(H-b),Z,.126,H-b+.189,.126,0x97774c)
    for(let i=0;i<6;i++)draw(a,'tube','oak',X,H-.221+.022*i,Z,.091,.017,.091,0xbe9560)
 }
 const q=stock(w,'washline29',x,H-.271,z,along?.094:3.123,.09,along?3.123:.094)
 for(const a of P)a.carries27=[q]
 let last=A(-1.647,H-.146)
 const y=u=>H-.147-.607*(1-(u/1.651)**2)
 for(let j=-10;j<=10;j++){
   const u=j*.161
   const next=A(u,y(u))
   rod(q,last,next,.011,'oak',0xb28c51)
   last=next
 }
 for(let j=-2;j<=2;j++){
    const a=j*.55,n=13
    for(let i=0;i<n;i++){
       const u=a+(i-6)*.036,f=.087*sin(i*.966+j)+.05*cos(i*1.955)
       const h=.764+rand()*.034+(j%2===0?.307:0)
       box(q,'linen',...A(u,y(u)-.5*h,f),.056,h,.049,[0xe4dfc2,0x8d8877,0xb29765,0xb7c3c6,0xdad2b9][j+2],.051*cos(j*2),along?Math.PI/2:0)
       if(i===2||i===11)box(q,'oak',...A(u,y(u),f),.027,.114,.068,0xb68b5f)
    }
 }
}
export function stageyard29(ctx){
 const w=apron28(ctx)
 const {site,box,draw,rand,rod}=w
 const crown=(...args)=>park(w,...args)
 const lot=(k,x,z,a=0,s=1,r=.63)=>w.place(k,x,z,a,s,{rad:r,free:true,pad:.071})
 // Registered cart bodies stay in the old ledger. A wheel, both red
 // streamers and any freight now follow the cart when it tips or settles.
 for(const c of site.standing29||[]){
   const {b,x,z,a,type,floor}=c,u=sin(a),v=cos(a)
   const width=1.279*abs(v)+1.998*abs(u),depth=1.944*abs(v)+1.257*abs(u)
   const X=x-.182*u,Z=z-.182*v
   b.wagon29=true
   b.min.set(X-width*.5,floor,Z-depth*.5)
   b.max.set(X+width*.5,floor+(type?(type==='quiltload29'?1.51:1.194):1.034),Z+depth*.5)
 }
 if(site.place==='huai18'){
   // Field carts are moved through the two sheds; the street between
   // them remains the thoroughfare for the guard and hospital bearers.
   crown(-11.171,12.396,-.129,'cases29',.967,1)
   crown(-13.468,12.439,.247,'quiltload29',.927,2)
   crown(-5.443,-5.763,.243,'ricepannier29',.991,1)
   crown(-3.412,-5.961,-.112,'cases29',.95,1)
   crown(4.177,-10.774,-.433,'quiltload29',.919,2)
   crown(5.913,-12.464,.013,null,.982,2)
   crown(12.227,2.345,-.471,'ricepannier29',1,1)
   crown(-17.713,3.513,.193,null,1,2)
   storeroom(w,14.414,-9.419,.026)
   storeroom(w,-11.918,-8.831,-.073)
   storeroom(w,4.546,12.713,-.027)
   shed29(w,4.188,12.85,4.626,2.75,3.114,'clinic','回程登記','右　把')
   lot('gruel27',-4.161,12.239,.235,.967)
   lot('rushbin29',-5.918,12.36,0,.874)
   lot('hamper27',4.092,-13.221,.141,.933)
   lot('stockwheels29',-13.56,-5.786,H,.813)
   lot('barrow27',18.069,7.316,-.031,.837)
   handrail(w,14.749,5.572,4.073,true)
   handrail(w,-14.986,-16.236,5.682,true,true)
   w.bank(5.847,-18.732,true,4.296,.788,false)
   w.bank(-4.412,-12.487,false,3.393,.531,false)
   fieldCover(w,4.112,-21.951,1.578)
   fieldCover(w,-12.122,-29.226,1.656)
 }else if(site.place==='huaiField18'){
   const broken=site.cobbler29=crown(-11.321,-6.571,-.317,null,.936,1)
   wheelScene29(w,broken)
   crown(5.823,11.479,-.062,'quiltload29',.931,2)
   crown(3.478,11.761,-.247,'cases29',1.018,2)
   crown(-12.242,12.426,-.147,'ricepannier29',.961,1)
   crown(12.067,-18.376,.517,null,.942,1)
   storeroom(w,12.846,10.568,-.032)
   fieldCover(w,-4.986,-20.687,1.803)
   fieldCover(w,4.746,-12.854,1.294)
   fieldCover(w,-12.014,-27.112,2.044)
   lot('rakes28',-13.468,-6.961,.07,.821)
   lot('stockwheels29',-10.337,-8.144,-.19,.943)
   lot('supply27',12.976,-26.579,H,.919)
   lot('fuel28',-12.231,-12.326,-.27,.861)
   lot('woundcase27',4.453,-28.241,-.118,1)
   lot('casks27',12.439,5.308,-.164,.863)
   handrail(w,14.886,7.821,5.579,true,true)
   handrail(w,-14.708,-3.269,7.573,true,true)
   w.bank(5.98,-19.402,true,4.251,.656,false)
   w.bank(-5.854,10.982,true,3.707,.746,false)
   shed29(w,-11.875,12.247,4.339,3.613,2.922,'clinic','修車','西　口')
 }else{
   crown(-11.863,9.357,.196,'cases29',.966,2)
   crown(-14.168,9.21,-.11,'quiltload29',.964,2)
   crown(12.153,-27.394,.032,'ricepannier29',1,1)
   crown(-4.066,-14.539,-.24,'quiltload29',.913,2)
   crown(5.186,-14.643,.123,null,.969,1)
   crown(4.779,12.129,PI*.941,'quiltload29',.931,2)
   pegs(w,10.431,12.694)
   fieldCover(w,-11.786,-25.977,2.117)
   fieldCover(w,13.336,-29.618,1.421)
   storeroom(w,-4.556,12.623,0)
   lot('rushbin29',-4.121,-6.141,.138,.988)
   lot('marline27',-9.684,-12.372,.116,1.174,1.433)
   lot('bench29',-14.343,-12.946,H,.843)
   handrail(w,-14.844,3.617,4.896,true)
   handrail(w,14.878,-15.826,5.269,true,true)
   w.bank(2.32,-8.448,true,4.913,.712,true)
   w.bank(-3.627,-20.941,false,3.316,.561,false)
 }
}
