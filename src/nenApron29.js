import {coal29} from './coal29.js'
import {snow29} from './winter29.js'
import {apron28} from './apron28.js'
import {railcar29} from './railcar29.js'
export function nenApron29(ctx){
 const {site}=ctx
 const cars=site.sidetrack29
 for(const car of cars||[])railcar29(ctx,car,['洮昂鐵路',car.damaged?'棚  147':'棚  162'])
 const kit=apron28(ctx)
 site.coaler29=coal29(kit,27.6,-23.16,true)
 guardHouse(kit,site.plots[0])
 placeYard(kit)
}
const {PI,min,max,ceil,abs,sin,cos,hypot}=Math,H=PI*.5
function guardHouse(kit,p){
 const {site,rand,box,draw,rod}=kit
 const snow=snow29()
 const wear=[0x8a765b,0x796450,0x906853,0x6b5f4a]
 for(const q of p.panels){
   const {X,Y,Z,side:s,axis,W,D}=q,t=p.thickness,span=axis?D:W,off=t*.5
   const pt=(u,y,o)=>axis?[X+o*s,y,Z+u]:[X+u,y,Z+o*s]
   const dims=(w,h,d)=>axis?[d,h,w]:[w,h,d]
   const wall=(m,u,y,o,w,h,d,col)=>box(q,m,...pt(u,y,o),...dims(w,h,d),col)
   if(q.wallType==='lintel'||q.bearing){
     for(const h of [2.452,4.184]){
       wall('slate',0,h,off+.034,span+.001,.192,.129,0xb5a997)
       wall('brick',0,h-.134,off+.027,span,.084,.088,0x89583d)
       const nn=ceil(span/.317)
       for(let j=0;j<nn;j++){
         const u=span*((j+.5)/nn-.5)
         wall('slate',u,h+.123,off+.049,span/nn-.008,.063,.176,wear[j%4])
         wall(snow,u,h+.173,off+.052,span/nn,.04,.153,0xcbc8bc)
       }
     }
     if(q.bearing){
       const edge=axis?Z-p.z:X-p.x
       const edge0=edge>0?1:-1,U=(span*.5-.106)*edge0
       wall('brick',U,2.338,off+.017,.227,4.183,.147,0x926f50)
       for(let j=0;j<14;j++){
         const y=.716+j*.24
         wall('slate',U+(j%2?.039:-.039)*edge0,y,off+.103,.216,.118,.054,wear[(j+p.hash)%4])
       }
     }
     for(let j=0;j<19;j++){
       const h=2.679+rand()*1.33,u=(rand()-.5)*span,R=.021+.049*rand()
       draw(q,'chip','dust',...pt(u,h,off+.001),...dims(R,R*(.816+rand()*.525),.015),rand()<.51?0x5e5445:0x7e5640,0,0,rand())
     }
   }
   if(q.wallType==='sill'){
     wall('slate',0,1.185,off+.067,span+.112,.109,.224,0x8b715f)
     for(let j=-3;j<=3;j++)wall('brick',span*j/7,1.043,off+.044,span/7-.011,.156,.118,wear[(j+3)%4])
   }
   if(q.wallType==='lintel'&&q.box.min.y<1.81){
     wall('zinc',0,1.772,off+.118,span+.147,.152,.218,0x76675b)
     wall(snow,0,1.866,off+.139,span+.164,.046,.237,0xcdd3d6)
     for(const h of [-1,1])wall('oak',span*.368*h,1.471,.019,.085,.433,t+.057,0x564030)
   }
 }
 for(const q of p.decks){
   box(q,snow,q.X,q.box.max.y+.026,q.Z,q.W-.024,.053,q.D-.026,0xd6d6cd)
   for(let j=0;j<9;j++){
     draw(q,'chip','dust',q.X+(rand()-.5)*q.W,4.512,q.Z+(rand()-.5)*q.D,.22,.12,.23,wear[j%4],.13*rand(),rand()*3)
   }
 }
}
function placeYard(kit){
 const {site,ctx,place,bank,stats,draw,box,rod,rand}=kit
 const shed=(x,z,a=0,s=1)=>place('snowload29',x,z,a,s,{force:1.057,rad:1.33})
 const stack=(x,z,a=0)=>place('sleeper27',x,z,a,1,{force:1.616,rad:1.178})
 const case0=(x,z,a=0,s=.93)=>place('railbox28',x,z,a,s,{force:1.266,rad:1.327})
 bank(10.961,-23.227,false,4.568,1.011,true)
 bank(15.021,-17.078,true,4.174,.916,true)
 bank(14.825,11.119,false,3.692,.823,true)
 bank(-13.416,12.471,false,3.396,.827,true)
 bank(22.276,4.334,false,4.036,.925,true)
 bank(19.667,-23.856,true,7.541,.79,true)
 bank(-32.817,6.487,true,6.126,.846)
 shed(12.04,-11.489,-.102)
 shed(-12.147,-18.725,-.15,.884)
 shed(-12.757,10.67,.013,1.031)
 shed(11.56,10.213,-.171,.836)
 shed(-22.134,7.514,.192,1.044)
 shed(24.037,-6.761,-.029)
 shed(25.817,2.648,-.316)
 stack(-29.267,4.266,.047)
 stack(23.219,-24.967,-.095)
 stack(-26.153,7.186,-.036)
 stack(11.426,-28.106,.072)
 stack(4.16,22.398,-.068)
 case0(9.941,4.526,-.153)
 case0(4.576,-2.151,.269)
 case0(-11.719,-26.971,.186)
 case0(-21.641,8.756,-.156)
 place('drivers28',29.991,-9.416,.144,1,{force:1.812,m:'steel',rad:1.16})
 place('piston27',23.982,-19.871,H-.153,.9,{m:'steel',force:1.791})
 place('bogie28',28.234,6.907,.256,.944,{m:'steel',force:2.031})
 place('barrow27',4.235,11.821,H+.047,.858,{rad:1.331})
 place('fuel28',-9.837,-8.667,.124,.823)
 place('casks27',-23.902,11.866,-.062)
 place('casks27',13.547,12.511,.081,.814)
 place('reelcart28',10.106,-9.44,-.061,.917,{rad:.303})
 // The insulators are mounted above the passage. Only the poles obstruct
 // a person. Match the old line without putting a pole through the wagon.
 for(let s of [-1,1])for(let i=0;i<4;i++){
   const x=s<0?-17.256:18.43+i*.61,z=18.38-i*12.58
   const b=ctx.rect(x,0,z,.254,6.744,.258)
   b.strike='timber';b.staticRail27=true;site.area.solids.push(b);site.area.boxes.push(b)
   site.shade27.push([x,z,.125,.125,.64,107,124,53])
 }
}
