import {snow29} from './winter29.js'
const {PI,abs,min,max,hypot,atan2,sin,cos}=Math,H=PI*.5
// A tapered coal tip. Both the hopper and its braces depend on four
// individual uprights. The undercroft is open, with load-bearing shoes.
export function coal29(work,x,z,icing=true){
 const {ctx,site,rand,box,draw,rod,stats}=work
 const y=site.y27(x,z)-.015
 const oak=0x745038,tar=0x48392e,iron=0x66594c,bell=0x796550
 const member=(a,b,c,w,h,d,strength,mat='oak',owner=null)=>{
   const q=ctx.addPart(ctx.rect(x+a,y+b,z+c,w,h,d),'iron',mat,mat==='oak'?oak:iron,strength,owner)
   q.stock29=true;stats.pieces.push(q)
   return q
 }
 const bin=member(0,3.861,0,4.391,2.561,3.84,2.472)
 bin.shade27=[x,z,2.486,2.213,1.019,126,139,47]
 const legs=[],cross=[],shoes=[]
 const bundle={base:bin,legs}
 const colour=()=>[0x855e43,0x70503d,0x5a412e,0x714f33,0x6c5341][(rand()*5)|0]
 const put=(q,m,a,b,c,W,H,D,t,ax=0,ay=0,az=0)=>box(q,m,x+a,y+b,z+c,W,H,D,t,ax,ay,az)
 const point=(u,v,w)=>[x+u,y+v,z+w]
 for(const side of [-1,1]){
   for(const sign of [-1,1]){
     const a=side*1.815,c=sign*1.538
     const foot=member(a,0,c,.677,.439,.661,2.592,'slate')
     put(foot,'slate',a,.123,c,.698,.24,.672,0xa1988f)
     put(foot,'slate',a,.334,c,.572,.218,.551,0x827564)
     put(foot,'zinc',a,.431,c,.609,.046,.615,iron)
     const q=member(a,.44,c,.343,3.409,.335,1.862)
     put(q,'oak',a,2.153,c,.345,3.427,.341,oak)
     for(const h of [.589,1.012,3.246,3.664]){
       put(q,'zinc',a,h,c,.374,.084,.377,iron)
       for(const r of [-1,1])draw(q,'tube','steel',x+a+.092*r,y+h,z+c+.193*sign,.022,.052,.022,0x82634e,H)
     }
     put(q,'oak',a,3.796,c,.476,.158,.552,tar)
     q.pierLoad27=bundle;legs.push(q);shoes.push(foot)
     foot.carries27=[q]
     rod(q,point(a,3.066,c),point(a-side*.676,3.788,c),.129,'oak',oak,true)
     rod(q,point(a,3.177,c),point(a,3.788,c-sign*.731),.135,'oak',oak,true)
   }
   const girder=member(1.811*side,.724,0,.234,2.662,2.645,.941)
   for(const flip of [-1,1]){
     const a=side*1.811+.081*flip
     rod(girder,point(a,.74,1.377*flip),point(a,3.39,-1.377*flip),.143,'oak',tar,true)
   }
   put(girder,'steel',1.811*side,2.039,0,.355,.217,.271,iron)
   cross.push(girder)
   put(bin,'oak',0,3.968,1.539*side,4.512,.216,.298,tar)
   put(bin,'oak',1.815*side,3.958,0,.281,.241,4.138,tar)
   for(let j=0;j<13;j++){
     const h=4.133+j*.171
     put(bin,'oak',0,h,1.847*side,4.319,.168,.106,colour())
     put(bin,'oak',2.101*side,h,0,.133,.168,3.582,colour())
   }
   for(let i=0;i<6;i++){
     const h=4.103+i*.447
     put(bin,'zinc',0,h,1.922*side,4.437,.059,.037,iron)
     put(bin,'zinc',2.198*side,h,0,.041,.067,3.87,iron)
   }
   for(let i=0;i<7;i++){
     const a=(i-3)*.69,c=(i-3)*.584
     put(bin,'oak',a,5.246,1.945*side,.098,2.444,.107,tar)
     put(bin,'oak',2.191*side,5.236,c,.101,2.447,.134,tar)
     for(const h of [4.187,5.39,6.297]){
        draw(bin,'tube','steel',x+a,y+h,z+1.998*side,.023,.037,.023,bell,H)
        draw(bin,'tube','steel',x+side*2.254,y+h,z+c,.021,.041,.021,iron,0,0,H)
     }
   }
   put(bin,'oak',0,6.414,1.895*side,4.593,.14,.239,oak)
   put(bin,'oak',2.151*side,6.409,0,.243,.141,3.835,oak)
   if(icing){
     put(bin,snow29(),0,6.502,1.886*side,4.586,.071,.213,0xd1d1c5)
     put(bin,snow29(),2.154*side,6.512,0,.237,.066,3.803,0xd1d4cc)
   }
 }
 const cone=member(0,2.675,0,2.738,1.18,2.499,1.379,'steel',bin)
 for(const s of [-1,1]){
   for(let j=0;j<7;j++){
     const h=2.759+.184*j,a=.627+.171*j
     put(cone,'zinc',a*s,h,0,.157,.21,a*1.833,0x7d6553)
     put(cone,'zinc',0,h,s*a*.897,a*2+.113,.209,.141,0x785946)
   }
   put(cone,'steel',0,2.756,.571*s,1.589,.107,.139,iron)
   for(let j=-1;j<=1;j++){
      rod(cone,point(.571*s,2.731,.431*j),point(1.743*s,3.889,1.319*j),.071,'steel',iron,true)
   }
 }
 const hatch=member(0,2.367,0,1.243,.301,1.037,.694,'steel',cone)
 put(hatch,'steel',0,2.537,0,1.219,.181,1.021,iron)
 for(let i=-3;i<=3;i++)put(hatch,'oak',i*.162,2.449,0,.16,.122,1.073,tar)
 draw(hatch,'rim','steel',x+.674,y+2.515,z,.253,.253,.253,0x835347,0,H)
 for(let j=0;j<4;j++)rod(hatch,point(.654,2.515,0),point(.654,2.515+.248*cos(H*j),.248*sin(H*j)),.021,'steel',0x864838)
 // Each fragment of the coal cap follows the same large bucket.
 put(bin,'slate',0,6.256,0,4.18,.209,3.651,0x483d34)
 for(let j=0;j<244;j++){
    const a=(rand()-.5)*3.997,c=(rand()-.5)*3.487,h=.221+.464*max(0,1-hypot(a,c)*.492)
    const R=.106+.131*rand()
    draw(bin,'chip','dust',x+a,y+6.139+h+rand()*.117,z+c,R*1.31,R,.973*R,j%3?0x302f2e:0x3f3b39,rand()*2.656,rand(),rand())
 }
 for(const a of legs){
   const b=cross[a.X>x?1:0];a.carries27=[b]
 }
 bin.carries27=legs;bin.loss27=legs
 ctx.claim.push([x,z,2.293,2.163])
 return {legs,bin,cone,shoes,hatch,cross}
}
