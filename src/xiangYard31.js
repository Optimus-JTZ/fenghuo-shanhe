// The delivery yards at either end of the back lane have no scripted
// traffic. Keep an open return path past each wagon and a route behind it.
import {cutStone29} from './mason29.js'
import {id29} from './railcar29.js'
const {sin,cos,PI}=Math,H=PI*.5
const walnut=0x553b28,timber=0x815932,brass=0x9b774e,iron=0x5c5448,straw=0xb39159
function wagon(w,x,z,type,heading){
 const {box,draw,rod,stock,rand}=w
 const long=type==='lumber',mark=type==='water'
 const h=long?1.583:mark?1.517:1.433
 const d=long?4.319:3.731
 const q=stock('haul'+type+'31',x,z,1.764,d,h,'oak',1.27)
 const y=q.box.min.y,U=heading
 const at=(u,h,v)=>[x+u,h+y,z+v*U]
 for(let s of [-1,1]){
   const X=s*.754
   // Tapered spokes close into a double rim, with separate iron tires,
   // mortises and linchpins. The drawbars rest on two folding legs.
   for(let i=0;i<14;i++){
     const a=i*PI/7,c=cos(a),b=sin(a)
     rod(q,at(X,.587+.087*c,-.428+b*.087),at(X,.587+.538*c,b*.538-.428),.024,'oak',timber)
     box(q,'oak',...at(X,.587+.522*c,b*.522-.428),.078,.098,.231,i%3?timber:walnut,U*a)
     draw(q,'tube','zinc',...at(X+s*.044,.587+.517*c,b*.517-.428),.012,.039,.014,iron,0,0,H)
   }
   draw(q,'rim','zinc',...at(X,.587,-.428),.572,.572,.494,iron,0,H)
   draw(q,'tube','oak',...at(X,.587,-.428),.126,.177,.126,walnut,0,0,H)
   draw(q,'tube','zinc',...at(X,.587,-.428),.076,.237,.076,brass,0,0,H)
   rod(q,at(s*.559,.062,.5),at(s*.559,.753,.307),.061,'oak',timber,true)
   rod(q,at(s*.526,.743,-1.461),at(s*.356,.811,1.849),.09,'oak',timber,true)
   for(let j=0;j<9;j++)draw(q,'tube','jute',...at(s*(.36+j*.001),.814,1.579+.026*j),.058,.026,.063,straw,H)
   for(const v of [-1.239,.322]){
     box(q,'oak',...at(s*.572,.997,v),.086,.726,.083,walnut)
     for(const Y of [.833,1.211])box(q,'zinc',...at(s*.572,Y,v),.099,.096,.101,iron)
   }
   for(const Y of [.959,1.172])box(q,'oak',...at(s*.573,Y,-.424),.092,.101,1.958,timber)
 }
 draw(q,'tube','zinc',...at(0,.587,-.428),.068,1.68,.068,iron,0,0,H)
 for(let i=-4;i<=4;i++)box(q,'oak',...at(i*.135,.79,-.432),.129,.072,1.974,i%2?timber:walnut)
 if(long){
   for(let j=0;j<6;j++)for(let i=0;i<4;i++){
      const span=2.837+.445*rand(),v=-.447+.132*rand()
      box(q,'oak',...at((i-1.5)*.228,.876+.093*j,v),.214,.087,span,j%3?0x986847:0xb08359,.003,rand()*.018)
   }
   for(const v of [-1.166,.218])for(let j=0;j<4;j++){
     const k=v+.021*j
     rod(q,at(-.557,1.407,k),at(.557,1.407,k),.012,'jute',straw)
     for(const s of [-1,1])rod(q,at(.508*s,1.407,k),at(.548*s,.667,k),.013,'jute',straw)
   }
 }else if(mark){
   for(const s of [-1,1])for(const a of [-1,1]){
     const X=.247*a,Z=-.438+.393*s
     draw(q,'conic','oak',...at(X,1.103,Z),.224,.571,.224,timber,PI)
     for(const h of [-1,0,1]){
       const R=.198+.021*h
       draw(q,'tube','zinc',...at(X,1.099+.23*h,Z),R,.052,R,iron)
     }
     draw(q,'tube','oak',...at(X,1.391,Z),.231,.024,.231,0xb08962)
     box(q,'oak',...at(X,1.434,Z),.187,.072,.062,walnut)
   }
 }else{
   for(let j=0;j<2;j++)for(let i=0;i<3;i++){
     const Z=-1.022+i*.589,Y=.963+j*.274
     box(q,'oak',...at(0,Y,Z),.987,.264,.554,j%2?0x856043:0x9b825b)
     for(const s of [-1,1])box(q,'zinc',...at(s*.37,Y,Z),.043,.269,.559,iron)
     box(q,'paper',...at(.1,Y+.108,Z+.282),.167,.043,.009,0xcbb78e)
   }
 }
 return q
}
function beamRack(w,x,z,fabric){
 const {stock,box,rod,draw,rand}=w
 const q=stock('yardRack31',x,z,3.262,.723,1.938)
 const y=q.box.min.y
 for(const s of [-1,1]){
   const X=x+s*1.503
   for(const a of [-1,1])rod(q,[X,y+.021,z+a*.307],[X,y+1.974,z-a*.023],.046,'oak',0x926440)
   box(q,'oak',X,y+.258,z,.091,.099,.635,timber)
   for(let j=0;j<5;j++)draw(q,'tube','jute',X,y+1.716+.036*j,z,.11,.033,.117,straw)
 }
 draw(q,'tube','oak',x,y+1.886,z,.064,3.262,.063,timber,0,0,H)
 for(let j=0;j<4;j++){
   const X=x+(j-1.5)*.669,tint=fabric[j%fabric.length],len=1.144+.414*rand()
   for(let i=-5;i<=5;i++){
     const u=X+.051*i,h=len+sin(i*1.441)*.013
     const v=z+.015*sin(i*.907)
     box(q,'linen',u,y+1.932-.5*h,v,.053,h,.13,tint,0,.104*cos(i*.907))
     draw(q,'tube','linen',u,y+1.91,z,.074,.056,.074,tint,0,0,H)
     if(j%2)for(const s of [-1,1])box(q,'linen',u,y+2.022-h,v+s*.067,.055,.021,.006,0x735b40)
   }
   for(const a of [-1,1])box(q,'oak',X+a*.197,y+1.943,z,.024,.101,.171,walnut,.238*a)
 }
 return q
}
function display(w,x,z,title,caption){
 const {stock,box,draw,rod}=w
 const q=stock('yardView31',x,z,2.918,.421,2.136)
 const y=q.box.min.y
 for(const s of [-1,1]){
   const X=x+s*1.261
   box(q,'oak',X,y+1.06,z,.092,2.127,.11,timber)
   box(q,'slate',X,y+.129,z,.215,.268,.387,0xb9a887)
   rod(q,[X,y+1.328,z],[X-s*.731,y+1.989,z],.059,'oak',walnut,true)
 }
 for(let j=-2;j<=2;j++)box(q,'oak',x,y+1.678+.11*j,z,2.654,.104,.063,j%2?walnut:timber)
 box(q,'oak',x,y+2.057,z,2.902,.129,.345,timber)
 for(const a of [-1,1]){
   const v=z+a*.074
   draw(q,'plane',id29(title,caption),x,y+1.686,v,1.548,.561,1,0xffeccd,0,a<0?PI:0)
 }
}
function oldYard(w,side){
 const {place,site,box,draw,rand}=w
 const name=site.place
 const wall=name==='wall22',clinic=name==='clinic22'
 const haul=wall?side>0?'lumber':'stock':clinic?'stock':'water'
 const stone=cutStone29()
 for(let i=0;i<8;i++)for(let j=0;j<2;j++){
   const x=side*(22.419+j*.738),z=8.233+i*1.263
   box(null,stone,x,-.011,z,.726,.058,1.248,[0x928373,0x967f6e,0x988776][~~(rand()*3)])
 }
 if(wall&&side<0){
   display(w,-22.366,17.329,'候車','城南接應')
   place('bench29',-22.382,16.014,PI,1.041)
   place('portage27',-23.744,13.186,.034,.932)
   place('casks27',-25.711,9.883,.011,.916)
   place('reelcart28',-20.763,10.789,H,.981)
 }else if(wall){
   display(w,21.766,17.44,'木料場','抬架木行')
   place('planes29',22.149,14.711,.062,.967)
   place('stockwheels29',19.416,13.187,0,1)
   place('tooljack29',20.297,9.828,0,.918)
   place('fuel28',25.98,10.174,H,.924)
   place('shavings29',22.133,15.852,0,.891)
 }else if(clinic&&side<0){
   display(w,-21.861,17.482,'收件','學堂西院')
   place('lesson27',-22.476,14.355,PI,1.022)
   place('books27',-19.588,13.589,0,.94)
   place('cases29',-23.206,10.101,.067,.966)
   place('bench29',-25.757,9.898,H,.935)
 }else if(clinic){
   beamRack(w,21.647,16.419,[0xc1bda8,0x8a877e,0xe2d8c1,0x6a746e])
   place('wardlinen27',22.333,13.799,0,.947)
   place('pickles28',19.864,12.852,H,.837)
   place('fuel28',25.11,9.486,0,.999)
   place('hamper27',20.148,9.357,0,1.036)
 }else if(side<0){
   display(w,-22.615,17.526,'水腳候差','白沙街')
   place('paddy27',-23.042,13.116,0,.937)
   place('bench29',-20.007,14.684,H,1.112)
   place('casks27',-25.556,9.815,0,1)
   place('pickles28',-21.786,10.305,0,1)
 }else{
   beamRack(w,21.127,17.356,[0x553e29,0x875632,0x83683b,0x764531])
   place('braid27',20.378,13.892,H,1.07)
   place('sewing28',22.735,14.308,-.043,.947)
   place('bales28',24.721,9.802,-.053,.959)
   place('rolls28',21.488,9.763,.091,.936)
 }
 if(!clinic&&side===-1)wagon(w,-26.126,14.196,haul,-1)
 else if(wall||!clinic)wagon(w,25.759,14.768,haul,-1)
 else wagon(w,side*25.823,14.699,haul,-1)
}
export function xiangYard31(w){
 for(const side of [-1,1])oldYard(w,side)
}
