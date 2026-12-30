import * as T from '../vendor/three.module.js'
import {prop19} from './set19.js'
import {cutStone29} from './mason29.js'
import {ripples23} from './shelter23.js'
const {sin,cos,abs,PI,ceil}=Math,H=PI/2
const oak=0x795536,reed=0xc19c63,walnut=0x463323
function drain(w,x,z,length,along=true){
 const {box,site,rand}=w,rock=cutStone29()
 if(!w.water){
   const water=w.water=new T.MeshStandardMaterial({roughness:.232,metalness:.323})
   water.name='簷溝 · 雨水'
   water.customProgramCacheKey=()=> 'rain-gutter31'
   water.onBeforeCompile=s=>{
     s.vertexShader='varying vec2 run31;\n'+s.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n run31=position.xz;\n#ifdef USE_INSTANCING\n run31=(instanceMatrix*vec4(position,1.)).xz;\n#endif')
     s.fragmentShader='varying vec2 run31;\n'+s.fragmentShader.replace('#include <map_fragment>',
      '#include <map_fragment>\n vec2 u22=run31;float low22=0.08;')
     ripples23(s,site.breeze27)
   }
 }
 const n=ceil(length/.878),step=length/n
 const dim=(u,h,v)=>along?[v,h,u]:[u,h,v]
 for(let i=0;i<n;i++){
   const u=step*(i+.5-n*.5)
   const X=along?x:x+u,Z=along?z+u:z
   const y=site.y27(X,Z)
   const at=(u,h,v)=>along?[X+v,h,Z+u]:[X+u,h,Z+v]
   if(site.plots.some(p=>abs(X-p.x)<p.hx+.117&&abs(Z-p.z)<p.hz+.18))continue
   const tint=rand()>.5?0x928274:0x887864
   for(const a of [-1,1])box(null,rock,...at(0,y+.01,a*.176),...dim(step-.012,.067,.113),tint)
   box(null,w.water,X,y+.007,Z,...dim(step+.007,.026,.239),0x4a4841)
   if(i%3===0||i===n-1)for(let j=-3;j<=3;j++){
     box(null,'zinc',...at(j*.109,y+.041,0),...dim(.058,.036,.393),0x6b5b45)
   }else if(i%5===0){
     for(let j=0;j<4;j++)box(null,'paper',...at(.157*rand(),y+.034,.194*(rand()-.5)),
       ...dim(.101,.003,.044),j%2?0xa78d5f:0x866b42,.044,rand()*PI,.068)
   }
 }
}
function pile(w,x,z,count=5,rows=6){
 const {stock,box,draw,site,rand}=w,rock=cutStone29()
 const h=rows*.137,width=.431*count
 const q=stock('masonLoad31',x,z,width,.917,h,'slate',1.137)
 const y=q.box.min.y
 for(let i=0;i<rows;i++)for(let j=0;j<count;j++)for(let a=-1;a<=1;a++){
   const X=x+.426*(j+.5-count*.5),Z=z+a*.276
   if(i===rows-1&&rand()<.462)continue
   const paint=[0x885943,0x98634d,0xb0a08a,0x80766d][~~(rand()*4)]
   box(q,rock,X,y+.112+i*.135,Z,.414,.124,.266,paint,.011*rand(),.073*(rand()-.5),.019*rand())
   if(a&&j%3===1)box(q,'oak',X,y+.119+i*.135,Z+.136*a,.143,.021,.014,walnut)
 }
 for(const side of [-1,1])draw(q,'tube','oak',x+side*(width*.5-.337),y+.036,z,.061,.913,.058,oak,H)
}
function bellCart(w,x,z,side){
 const {box,draw,rod,stock}=w
 const q=stock('wardTrolley31',x,z,.858,2.203,1.109)
 const y=q.box.min.y
 for(const a of [-1,1]){
   const X=x+a*.362
   const Y=y+.646
   box(q,'oak',X,Y,z,.082,.084,2.162,walnut)
   for(const d of [-1,1]){
     const Z=z+.541*d
     rod(q,[X,y+.214,Z],[X,Y,Z],.033,'steel',0x73614c)
     draw(q,'rim','steel',X,y+.227,Z,.223,.223,.216,0x4b4338,0,H)
     for(let j=0;j<6;j++){
       const u=.203*cos(j*PI/6),v=.203*sin(j*PI/6)
       rod(q,[X,y+.227+u,Z-v],[X,y+.227-u,Z+v],.009,'zinc',0x958268)
     }
   }
   draw(q,'tube','oak',X,Y,z,.048,2.18,.043,oak,H)
   box(q,'linen',X,y+.827,z+side*.362,.059,.218,.081,0xe6d4b3)
 }
 for(let j=0;j<11;j++)box(q,'oak',x,y+.617,z+(j-5)*.141,.728,.057,.132,oak)
 for(let j=0;j<3;j++){
   const z0=z+side*(.433-.016*j)
   box(q,'linen',x,y+.728+j*.121,z0,.659,.129,.538,j%2?0x958b71:0xb9a98d,.012,.083*j)
   for(const s of [-1,1])draw(q,'tube','linen',x,y+.726+j*.121,z0+.237*s,.059,.661,.063,j%2?0x88765b:0xaca288,0,.083*j,H)
 }
 for(const s of [-1,1]){
   box(q,'jute',x+s*.213,y+1.051,z+side*.426,.042,.022,.573,reed)
   for(const a of [-1,1])box(q,'jute',x+s*.213,y+.843,z+side*.426+.281*a,.041,.432,.021,reed)
 }
 const caseTop=prop19('shiftbook29')
 draw(q,caseTop.g,caseTop.mat,x,y+.652-caseTop.low,z-side*.324,1,1,1,0xfff5df,0,.137)
}
function bench(w,x,z,tint){
 const {stock,box,rod,draw}=w,q=stock('washer31',x,z,1.497,.77,1.067)
 const y=q.box.min.y
 for(const s of [-1,1]){
   const X=x+s*.578
   for(const a of [-1,1])rod(q,[X,y+.012,z+a*.324],[X,y+.782,z-a*.279],.041,'oak',oak)
   box(q,'oak',X,y+.744,z,.108,.093,.747,walnut)
 }
 for(let j=0;j<4;j++)box(q,'oak',x,y+.801,z+(j-1.5)*.166,1.47,.052,.157,oak)
 draw(q,'conic','ceramic',x-.269,y+.925,z,.289,.211,.267,tint,PI)
 draw(q,'rim','ceramic',x-.269,y+1.031,z,.284,.276,.119,0x334b72,H)
 draw(q,'tube','steel',x-.269,y+1.034,z,.264,.007,.253,0x656760)
 for(let i=0;i<3;i++){
   box(q,'linen',x+.337,y+.857+.055*i,z,.392,.061,.313,i%2?0xbfae93:0xe4d8c1,0,.042*i)
   box(q,'linen',x+.337,y+.883+.055*i,z+.096,.394,.013,.016,0x566564,0,.042*i)
 }
}
function street(w,list){
 for(const [key,x,z,r=0,s=1,radius=.462]of list)w.place(key,x,z,r,s,{rad:radius,
   force:key==='piston27'?1.222:.897,m:key==='piston27'?'steel':'oak'})
}
function wall(w){
 const {place,site}=w
 pile(w,-5.706,-28.021,3,5)
 pile(w,11.727,-23.723,4,6)
 pile(w,-4.547,-13.047,4,5)
 bench(w,-4.03,6.027,0xd3d4bf)
 bellCart(w,-10.684,8.484,1)
 street(w,[
   ['hamper27',4.143,2.598,.093,.874],
   ['cases29',-2.991,2.673,.032,.832],
   ['reelcart28',11.106,9.924,H,.911],
   ['portage27',-12.971,10.007,.035,.964],
   ['bench29',3.91,10.974,0,.813],
   ['bales28',14.548,8.599,.217,.827],
   ['pickles28',-17.429,6.116,H,.838],
   ['tooljack29',-11.442,-2.153,.138,.946],
   ['paddy27',-4.146,-.531,-.071,.849],
   ['casks27',5.193,-7.789,.036,.861],
   ['marline27',2.669,-8.552,0,.911],
   ['supply27',-17.538,-6.677,H,1],
   ['cases29',13.818,-10.181,0,.991],
   ['portage27',11.648,-12.675,.139,1.011],
   ['hamper27',-10.076,-19.403,.069,.916],
   ['rakes28',-17.685,-23.688,H,.967],
   ['casks27',5.954,-21.68,-.212,.881],
   ['shavings29',5.121,-18.927,-.228,.841],
   ['wreck27',3.805,-28.242,.168,.881],
   ['tooljack29',-2.018,-28.227,0,.899],
   ['reelcart28',9.964,-28.108,H,.844],
   ['marline27',-6.084,-17.448,0,.824],
   ['cases29',2.471,-24.733,.026,.902],
   ['stockwheels29',12.744,-27.618,.067,.903]
 ])
 for(const s of [-1,1])drain(w,s*1.327,-14.216,17.543)
 drain(w,-9.278,10.476,7.731,false)
}
function wells(w){
 pile(w,4.323,-23.531,4,4)
 bellCart(w,-10.474,8.133,-1)
 bench(w,10.911,2.555,0xdedbc9)
 street(w,[
   ['teahearth27',4.579,11.682,PI,.984],
   ['bench29',-.014,16.763,PI,.969],
   ['casks27',11.614,16.891,-.173,1],
   ['portage27',14.424,16.651,.077,.925],
   ['bales28',-13.846,7.118,.111,.873],
   ['creel28',17.554,9.912,-H,1],
   ['rolls28',17.727,6.312,H,.979],
   ['pickles28',-3.919,4.248,.082,.891],
   ['reelcart28',5.754,4.534,0,.833],
   ['supply27',13.782,.233,H,.943],
   ['marline27',12.662,2.123,.046,1],
   ['tooljack29',13.277,-3.466,.367,.882],
   ['traps28',11.438,-1.918,.238,.918],
   ['paddy27',11.429,-4.522,-.119,.937],
   ['bales28',-17.345,-6.363,.057,.861],
   ['supply27',-17.482,-12.142,H,.941],
   ['pickles28',-4.201,-12.981,.164,.944],
   ['ration29',5.974,-12.838,.638,.921],
   ['casks27',3.176,-7.925,.135,.817],
   ['paddy27',4.382,-13.982,.157,.796],
   ['rakes28',-17.517,-23.251,H,.956],
   ['portage27',11.384,-18.671,.237,.987],
   ['cases29',-3.707,-19.249,-.069,.883],
   ['barrow27',-11.993,-28.538,H,.88],
   ['casks27',12.479,-28.613,.116,.919],
   ['bales28',3.966,-28.142,-.301,.877]
 ])
 for(const x of [-1.512,1.573])drain(w,x,-7.683,25.573)
 drain(w,-4.171,-11.666,5.161,false)
}
function hospital(w){
 bench(w,4.285,11.146,0xe7dcbf)
 bellCart(w,-11.561,9.668,-1)
 bench(w,-4.388,-1.716,0xb4c6bd)
 street(w,[
   ['cases29',11.759,13.248,.141,.948],
   ['bales28',14.721,14.142,.119,.925],
   ['portage27',-13.553,9.68,.024,.987],
   ['wardlinen27',-2.102,11.765,.063,1.071],
   ['supply27',17.523,5.381,-H,.999],
   ['casks27',14.214,-1.772,.17,.761],
   ['lesson27',-3.341,2.014,-.078,.929],
   ['marline27',5.493,7.012,.081,.972],
   ['hamper27',2.656,3.126,.083,1],
   ['reelcart28',-5.176,-6.925,-H,.971],
   ['books27',3.858,-7.849,.024,.943],
   ['lesson27',-17.641,-6.851,H,.981],
   ['bales28',17.548,-12.721,-.159,.862],
   ['supply27',17.359,-16.699,-H,.918],
   ['reelcart28',-17.423,-25.874,H,.941],
   ['paddy27',12.018,-25.658,.047,.906],
   ['bench29',4.463,-28.073,.048,1.038],
   ['bales28',-4.347,-26.933,-.191,.917],
   ['cases29',-3.367,-29.695,.147,.932],
   ['pickles28',-17.243,-30.141,H,.811],
   ['casks27',12.624,-30.237,-.122,.996]
 ])
 for(const x of [-1.323,1.319])drain(w,x,-18.47,22.496)
 drain(w,-11.448,10.983,9.922,false)
}
export function xiangOutfit31(w){
 switch(w.site.place){
  case 'wall22':wall(w);break
  case 'white22':wells(w);break
  case 'clinic22':hospital(w);break
 }
}
