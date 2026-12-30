import * as T from '../vendor/three.module.js'
import {cutStone29} from './mason29.js'
const {cos,sin,PI}=Math,H=PI*.5
const oak=0x825738,cedar=0x5b3822,brass=0x8c673c,rope=0xc0a570
let silk,sock
function canvas(w){
 // A recovered canopy lies draped over a stack of supply panniers.
 // Each gore has its own billow; reinforced lines follow the same folds.
 const source=w.site.fabric.m.linen
 if(silk?.source===source)return silk
 const color=[],vtx=[],uv=[],idx=[],m=24,n=168
 const sweep=(t,h)=>{
   const angle=2*PI*t,f=Math.sin(h*H),sag=.5-.5*cos(angle*14)
   const r=.056+f*(.916+.045*sag)+.057*cos(angle*5)*h
   const Y=1.102*Math.cos(h*H)+.114*Math.sin(h*PI*4)*h+.087*sin(angle*6)*h*h+.076*sag*f
   return [r*sin(angle),Y,r*cos(angle)]
 }
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
    const u=i/n,t=j/m
    const [x,y,z]=sweep(u,t)
    vtx.push(x,y,z)
    const ink=i%12<2?.702:1
    color.push(ink,ink*.97,ink*.921)
    uv.push(4*u,2*t)
    if(i&&j){
      const b=j*(n+1)+i
      idx.push(b-n-2,b-1,b,b-n-2,b,b-n-1)
    }
 }
 const g=new T.BufferGeometry()
 for(const [a,x,n]of [['position',vtx,3],['color',color,3],['uv',uv,2]])g.setAttribute(a,new T.Float32BufferAttribute(x,n))
 g.setIndex(idx);g.computeVertexNormals();g.name='接濟場 · 收攏傘衣'
 const mat=source.clone()
 mat.vertexColors=true;mat.side=T.DoubleSide;mat.name='降落傘 · 絹布'
 silk={source,mat,g,sweep}
 return silk
}
function pallet(w,x,z,s){
 const {draw,rod,box,fixture}=w
 const {g,mat,sweep}=canvas(w)
 const q=fixture('silk32',x,z,2.238*s,1.887*s,1.354*s)
 const y=q.box.min.y
 const pos=([u,h,v])=>[x+u*1.16*s,y+(.226+h)*s,z+v*.971*s]
 draw(q,g,mat,...pos([0,0,0]),1.16*s,s,.971*s,0xeee0bf)
 for(let j=-4;j<=4;j++)box(q,'oak',x,y+.163*s,z+.211*j*s,2.291*s,.093*s,.202*s,oak)
 for(const a of [-1,1])box(q,'oak',x+.877*s*a,y+.092*s,z,.156*s,.146*s,1.913*s,cedar)
 for(let i=0;i<14;i++){
   let previous=pos(sweep(i/14,0))
   for(let j=1;j<=14;j++){
     const a=pos(sweep(i/14,j/14))
     rod(q,previous,a,.009,'jute',rope);previous=a
   }
   rod(q,previous,[x+.943*s*sin(i*PI/7),y+.136*s,z+.826*s*cos(i*PI/7)],.011,'jute',rope)
 }
 for(let j=0;j<6;j++)draw(q,'rim','jute',x+.633*s,y+(.932+.013*j)*s,z,.196*s,.182*s,.161*s,0xa48258,H+.085,.043*j,.41)
 box(q,'linen',x-.019,y+1.325*s,z+.052,.156*s,.035*s,.554*s,0x883225,.039,-.141)
 return q
}
function vane(w,x,z,side){
 const {fixture,rod,draw,box}=w
 const q=fixture('windsock32',x,z,.588,.605,4.615)
 const y=q.box.min.y
 draw(q,'tube','oak',x,y+2.348,z,.061,4.652,.062,0x926d49)
 for(let j=0;j<4;j++){
   const a=H*j+PI*.25
   const X=x+.282*sin(a),Z=z+.282*cos(a)
   rod(q,[X,y,Z],[x,y+.98,z],.044,'oak',oak)
   box(q,'slate',X,y+.087,Z,.136,.148,.156,0x887663)
 }
 for(const h of [.944,2.427,4.101,4.58])for(let i=0;i<4;i++)draw(q,'tube','jute',x,y+h+.025*i,z,.079,.024,.074,rope)
 const line=u=>[x+side*(.473+1.647*u),y+4.164-.691*u*u+.046*sin(u*7.031),z-.395*u+.087*sin(u*6.114)]
 const a=line(0)
 draw(q,'rim','zinc',...a,.274,.291,.266,brass,0,H)
 for(let i=0;i<4;i++)rod(q,[a[0],a[1]+.281*sin(H*i),a[2]+.262*cos(H*i)],[x,y+4.408,z],.008,'jute',rope)
 // Real open tube, sewn in seven panels. The hem remains open.
 if(!sock)sock=new T.CylinderGeometry(.917,1,1,20,1,true)
 const pose=new T.Object3D(),direction=new T.Vector3(),up=new T.Vector3(0,1,0)
 for(let i=0;i<14;i++){
   const A=line(i/14),B=line((i+1)/14)
   direction.set(B[0]-A[0],B[1]-A[1],B[2]-A[2])
   const L=direction.length(),r=.272-i*.012
   pose.position.set(...A).addScaledVector(direction,.5)
   pose.quaternion.setFromUnitVectors(up,direction.normalize());pose.scale.set(r,L+.008,r)
   pose.updateMatrix()
   w.site.fabric.add(sock,canvas(w).mat,pose.matrix,i===2||i===3||i===10?0xa3391d:0xd9bd86,q)
 }
 return q
}
function tub(w,x,z){
 const {draw,fixture,box}=w
 const q=fixture('soak32',x,z,1.432,.953,.931)
 const y=q.box.min.y
 for(let i=0;i<23;i++){
   const a=PI*2*i/23
   box(q,'oak',x+.641*sin(a),y+.377,z+.414*cos(a),.155,.739,.068,i%4?oak:cedar,0,a)
 }
 for(const h of [.21,.516,.746])draw(q,'rim','zinc',x,y+h,z,.67,.446,.326,0x68513e,H)
 draw(q,'tube','steel',x,y+.514,z,.635,.014,.403,0x536468)
 for(let i=0;i<6;i++){
   const X=.067*i-.221
   box(q,'linen',x+X,y+.672,z+.471,.073,.215+.086*sin(i*2.245),.039,0xbab69e,0,.17*cos(i))
   draw(q,'tube','linen',x+X,y+.764,z+.413,.071,.076,.069,0xbab69e,0,0,H)
 }
 box(q,'oak',x+.21,y+.794,z,.136,.053,1.053,0x90653c,.035,.372)
}
function wheel(w,x,z,linen=true){
 const {fixture,draw,box,rod}=w
 const q=fixture('rescueWheels32',x,z,1.218,2.604,1.356)
 const y=q.box.min.y
 for(const s of [-1,1]){
   const X=x+s*.526,Z=z+s*.864,h=y+.469
   draw(q,'rim','zinc',X,h,z-.219,.457,.457,.612,0x544738,0,H)
   draw(q,'rim','oak',X,h,z-.219,.41,.41,.521,oak,0,H)
   draw(q,'tube','zinc',X,h,z-.219,.068,.166,.068,brass,0,0,H)
   for(let i=0;i<8;i++){
     const a=.418*sin(PI*i/8),b=.418*cos(PI*i/8)
     rod(q,[X,h+a,z-.219+b],[X,h-a,z-.219-b],.011,'zinc',0x846f52)
   }
   rod(q,[x+.413*s,y+.77,z-1.235],[x+.394*s,y+.914,z+1.316],.064,'oak',oak)
   box(q,'oak',x+s*.393,y+.451,z+.785,.093,.849,.092,cedar,-.137)
   for(let a of [-1,1])box(q,'oak',x+a*.396,y+.986,Z,.083,.466,.078,cedar)
   box(q,'oak',x,y+1.171,Z,.872,.097,.104,oak)
 }
 draw(q,'tube','zinc',x,y+.469,z-.219,.044,1.161,.044,0x675a4c,0,0,H)
 for(let j=0;j<13;j++)box(q,'oak',x,y+.737,z+(j-6)*.153,.865,.067,.149,j%2?oak:cedar)
 for(let j=-1;j<=1;j++){
    const Z=z+j*.576
    if(linen){
      box(q,'linen',x,y+.941,Z,.744,.334,.542,j?0xa39778:0x84765a)
      for(let side of [-1,1])draw(q,'tube','linen',x,y+.938,Z+side*.214,.103,.741,.155,j?0x978768:0xb1a58c,0,0,H)
    }else box(q,'oak',x,y+.957,Z,.683,.375,.536,0x86654d)
    for(const s of [-1,1]){
      box(q,'jute',x+.221*s,y+1.136,Z,.029,.025,.559,rope)
      box(q,'jute',x+.221*s,y+.925,Z-.279,.033,.421,.021,rope)
    }
 }
}
function sparRows(w,x,z,along=true){
 const {fixture,draw,box,rod}=w
 const len=3.266,q=fixture('spars32',x,z,along?1.414:len,along?len:1.414,1.19)
 const y=q.box.min.y
 const at=(u,h,v)=>along?[x+v,y+h,z+u]:[x+u,y+h,z+v]
 for(const s of [-1,1]){
    const u=s*1.147
    for(const a of [-1,1])rod(q,at(u,.054,a*.599),at(u,1.153,-a*.6),.081,'oak',cedar,true)
    rod(q,at(u,.681,-.694),at(u,.681,.694),.057,'oak',oak,true)
 }
 for(let j=0;j<4;j++)for(let i=0;i<8-j;i++){
    const u=.111*((i+j)%3-1),v=.13*(i+.5*(j-7)),h=.745+.108*j
    const col=[0xa98b48,0x8e6c34,0x987d48,0xa27437][(i+3*j)%4]
    rod(q,at(-1.481+u,h,v),at(1.502+u,h,v),.057,'oak',col)
    for(const d of [-1,1])rod(q,at(u+1.247*d,h,v),at(u+1.271*d,h,v),.062,'jute',rope)
 }
}
function yard(w,side,name){
 const {place,box,rand}=w
 const ward=name==='infirmary24',river=name==='riverbank24',field=name==='field24'
 const X=side*24.648,Z=13.745
 if(field&&side<0){
   pallet(w,X,Z,1.143)
   place('bales28',-21.543,14.226,.179,.986)
   place('marline27',-25.01,9.885,.053,1.121)
 }else if(ward){
   if(side>0)tub(w,X,Z)
   else wheel(w,X,Z)
   place(side<0?'cot27':'wardlinen27',side*21.741,13.746,.086,.977)
   place(side<0?'woundcase27':'fuel28',side*24.547,9.543,.034,.936)
 }else{
   if(side>0)sparRows(w,X,Z)
   else wheel(w,X,Z,!river)
   place(river?'portage27':field?'cases29':'rakes28',side*21.869,14.059,.055,.935)
   place(river?'casks27':field?'paddy27':'winnow27',side*24.682,9.912,.078,.949)
 }
 place(ward?'bales28':river?'traps28':'casks27',side*20.766,9.135,.142,.931)
 place(river?'bench29':'wattle28',side*22.462,17.308,.026,.948)
 const stone=cutStone29()
 for(let i=0;i<10;i++)for(let j=0;j<2;j++){
   const z=7.122+i*1.077
   box(null,stone,side*(22.621+.566*j),-.032,z,.558,.097,1.069,rand()>.475?0x837264:0x7c7065)
 }
}
const street={
 field24:[
  ['portage27',2.529,6.973,.115,.773],
  ['ration29',-2.572,6.102,-.075,.861],
  ['cases29',-2.643,3.326,.081,.913],
  ['bales28',2.907,-1.236,.225,.887],
  ['reelcart28',5.598,-2.098,H,.917],
  ['marline27',-5.416,-5.529,0,1.132],
  ['portage27',-4.286,-7.234,-.147,.859],
  ['traps28',11.872,-7.445,H,.958],
  ['winnow27',14.367,-6.421,.19,.933],
  ['paddy27',10.198,-6.607,-.116,.879],
  ['marline27',5.219,-13.324,.111,1],
  ['cases29',-3.576,-14.26,-.039,.829],
  ['paddy27',3.396,-17.952,-.223,1],
  ['ration29',-5.616,-22.337,-.182,.918],
  ['portage27',-12.356,-9.136,.023,.914],
  ['reelcart28',9.749,-19.447,.01,.838],
  ['casks27',-17.387,-12.594,.21,.813],
  ['stockwheels29',-17.574,6.364,.191,.968],
  ['bench29',3.629,10.254,-.078,.891],
  ['casks27',17.061,5.684,.012,.919],
  ['portage27',4.026,-30.877,.211,.832],
  ['cases29',-3.793,-30.685,.096,.811]
 ],
 infirmary24:[
  ['wardlinen27',-4.319,5.489,.037,.891],
  ['cases29',3.739,6.749,.092,.918],
  ['woundcase27',-3.238,10.792,.018,.804],
  ['hamper27',4.572,10.809,.134,.876],
  ['bench29',-11.831,1.431,0,.942],
  ['reelcart28',-17.538,4.279,H,.916],
  ['bales28',17.634,5.876,.114,.927],
  ['woundcase27',4.181,-4.461,.085,.977],
  ['cot27',-17.342,-7.702,H,.927],
  ['portage27',14.141,-16.761,.096,.887],
  ['supply27',17.316,-11.83,H,.799],
  ['bales28',-4.173,-13.441,.208,.821],
  ['wardlinen27',4.227,-14.414,.043,.977],
  ['bench29',-3.911,-19.399,.056,.982],
  ['reelcart28',-5.614,-23.431,.13,.997],
  ['cases29',-2.643,-27.288,.239,.934],
  ['bench29',4.38,-28.215,.076,.972],
  ['supply27',-17.216,-18.791,H,.914],
  ['fuel28',-25.915,-4.455,H,.903]
 ],
 riverbank24:[
  ['stockwheels29',-3.633,7.659,.218,.87],
  ['cases29',3.196,3.761,.165,.924],
  ['paddy27',-12.203,7.266,.096,.838],
  ['supply27',-17.573,5.051,H,.978],
  ['pickles28',17.367,8.849,H,.951],
  ['reelcart28',11.897,1.132,.066,.897],
  ['marline27',3.278,-3.547,-.039,.934],
  ['cases29',-4.135,-4.837,.088,.876],
  ['traps28',-4.128,-14.534,.056,.816],
  ['portage27',-17.211,-8.024,-.094,.938],
  ['casks27',-17.427,-19.541,.058,.85],
  ['marline27',-13.943,-10.913,0,.915],
  ['paddy27',17.503,-12.034,.025,.838],
  ['hamper27',-2.265,-24.55,-.162,.886],
  ['portage27',3.81,-23.961,.227,.833],
  ['traps28',12.614,-27.806,.115,.937],
  ['casks27',-17.228,-28.729,.021,.916],
  ['marline27',-3.756,-28.465,.091,.898],
  ['casks27',15.173,-31.348,.058,.826],
  ['hamper27',-14.001,-31.83,.088,.931]
 ],
 hill24:[
  ['cases29',3.579,10.93,.087,.807],
  ['supply27',-12.746,7.207,.178,1],
  ['paddy27',-11.291,8.437,.109,.841],
  ['portage27',17.866,7.794,.219,.929],
  ['reelcart28',-17.692,6.051,H,.938],
  ['woundcase27',5.299,8.276,.082,.898],
  ['bench29',-3.619,5.291,.087,.896],
  ['tooljack29',-4.063,-2.186,.091,1.022],
  ['supply27',-17.774,-5.29,H,.914],
  ['cases29',13.693,-11.301,.014,.877],
  ['bales28',-4.342,-18.677,.073,.947],
  ['ration29',-5.463,-24.071,-.062,1.04],
  ['casks27',4.424,-23.329,.27,.847],
  ['reelcart28',17.533,-19.637,H,.934],
  ['paddy27',11.665,-29.122,.031,.974],
  ['marline27',4.453,-28.163,.098,.957],
  ['rakes28',-17.334,-15.522,H,.918]
 ]
}
export function yards32(w,fixture){
 const name=w.site.place
 w.fixture=fixture
 for(const s of [-1,1])yard(w,s,name)
 if(name==='field24'){
   vane(w,2.264,1.12,1)
   vane(w,-5.828,-23.023,1)
   pallet(w,12.246,9.626,.861)
   wheel(w,-3.594,14.273,false)
   wheel(w,17.876,14.714,false)
 }else if(name==='riverbank24'){
   sparRows(w,17.86,-4.079,true)
   wheel(w,-17.814,14.735,false)
   wheel(w,17.628,13.241,true)
 }else if(name==='infirmary24'){
   wheel(w,4.341,-7.458)
   tub(w,17.717,12.567)
   tub(w,-17.472,12.579)
   wheel(w,-4.519,-28.774)
 }else{
   sparRows(w,17.648,-6.578)
   sparRows(w,-17.939,13.851)
   wheel(w,-3.349,14.261)
   wheel(w,17.757,14.439)
 }
 for(const [key,x,z,a,s]of street[name])w.place(key,x,z,a,s,{rad:.629})
}
