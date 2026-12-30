import * as T from '../vendor/three.module.js'
import {prop19} from './set19.js'
import {texture,rng} from './materials.js'
const {sin,cos,min,abs,PI}=Math,H=PI*.5
const dark=0x523723,oak=0x92663a,jute=0xbe9f69,iron=0x73644c,fire=0x983e28
const entries=new Map()

function mark(k,q,name,a,h=.927){
 const {p,site}=k
 const dx=Math.round(sin(a)),dz=Math.round(cos(a))
 const eye=new T.Vector3(q.X,min(q.box.max.y-.029,q.box.min.y+h),q.Z)
 const standing=new T.Vector3(q.X+dx*(q.W*.5+.868),0,q.Z+dz*(q.D*.5+.868))
 ;(site.heng32??={})[name]={p,q,standing,eye}
}
function bay(k,key,x,z,a=0,s=1,slot=null,paint=0xfff7ed){
 const m=prop19(key),c=cos(a),b=sin(a)
 const machine=key==='fitter28'||key==='lathe27'||key==='balance29'
 const X=x-s*(m.u*c+m.v*b),Z=z-s*(m.v*c-m.u*b)
 const {q}=k.furniture(key,X,Z,a,s,paint,machine?'steel':'oak',machine?1.123:.858)
 if(slot)mark(k,q,slot,a)
 return q
}
function stock(k,name,x,z,w,h,d,m='oak'){
 const q=k.element('furniture',x,.038+.5*h,z,w,h,d,m,oak,{invisible:true,strength:.778})
 q.model=name;q.level=0;k.p.furniture.push(q)
 return q
}
function boardTexture(kind){
 if(entries.has(kind))return entries.get(kind)
 const white=kind==='bed'
 const rows=white?['轉送簿','東廊　　七　　魏','西廊　拾一　順伢子','南屋　拾三　木　頭','待轉　　四　　楊']:kind==='gate'?
 ['靠泊簿','先下船　後點件','擔架　伍　　東門','藥棉　肆　　西棧','行李　　待　領']:
 ['空投接濟','一　　布匹　　南院','二　　藥棉　　待驗','三　　食糧　　禾場','缺號　　另登']
 const random=rng(10704)
 const map=texture(672,512,(c,W,D)=>{
   c.fillStyle=white?'#cbbe99':'#21332f';c.fillRect(0,0,W,D)
   c.textAlign='center';c.textBaseline='middle'
   c.strokeStyle=white?'#973931':'#c2c6b6';c.lineWidth=2
   c.strokeRect(17,17,W-34,D-34)
   for(let i=0;i<rows.length;i++){
      c.fillStyle=white?i?'#493b29':'#813826':i?'#cfd1bc':'#f4dca7'
      c.font=(i?'47':'bold 54')+'px KaiTi,STKaiti,SimSun,serif'
      c.fillText(rows[i],W*.49,71+i*92,W-86)
      if(i!==4)c.fillRect(32,119+i*92,W-64,i?1:3)
   }
   for(let i=0;i<4800;i++){
      c.fillStyle=i%2?'#79603018':'#e5e3ca12'
      c.fillRect(W*random(),D*random(),8*random(),1.7*random())
   }
 },false)
 const mat=new T.MeshStandardMaterial({map,roughness:.892})
 mat.name='衡陽 · '+rows[0]
 entries.set(kind,mat)
 return mat
}
function board(k,x,z,a,kind){
 const {box,draw,rod}=k,c=cos(a),s=sin(a)
 const at=(u,h,v)=>[x+c*u+s*v,h,z-s*u+c*v]
 const q=stock(k,'notice'+kind+'32',x,z,abs(c)*1.325+abs(s)*.635,1.934,abs(s)*1.325+abs(c)*.635)
 const slab=(u,h,v,W,L,D,col=oak)=>box('oak',...at(u,h,v),W,L,D,col,q,0,a)
 slab(0,1.386,0,1.322,1.022,.074,dark)
 draw('plane',boardTexture(kind),...at(0,1.397,.039),1.224,.933,1,0xfff5da,q,0,a)
 slab(0,.88,.056,1.259,.054,.184,oak)
 for(const side of [-1,1]){
   const u=side*.528
   slab(u,.987,-.063,.067,1.853,.077)
   slab(u,.093,0,.127,.096,.623)
   rod(q,at(u,.122,-.249),at(u,.452,-.071),.042,'oak',dark)
   for(let j=0;j<3;j++)draw('tube','zinc',...at(u,.165+.032*j,-.068),.051,.027,.059,iron,q)
   draw('tube','steel',...at(u,1.917,.031),.022,.052,.019,iron,q,H,a)
 }
 return q
}
function rig(k,x,z,cord=false){
 const {box,draw,rod,rad}=k
 const q=stock(k,cord?'ropeRack32':'canvasRack32',x,z,.746,2.187,2.341)
 for(const s of [-1,1]){
   const Z=z+s*.991
   draw('tube','oak',x,1.136,Z,.047,2.135,.049,oak,q)
   box('oak',x,.109,Z,.741,.14,.131,dark,q)
   for(const a of [-1,1])rod(q,[x,.501,Z],[x+.32*a,.139,Z],.051,'oak',oak)
   for(let j=0;j<5;j++)draw('tube','jute',x,2.004+.031*j,Z,.079,.029,.082,jute,q)
 }
 draw('tube','oak',x,2.082,z,.062,2.326,.064,dark,q,H)
 if(cord){
   for(let i=-1;i<=1;i++){
     const Z=z+.626*i,len=.437+.096*rad()
     for(let j=0;j<5;j++){
       draw('rim','jute',x+.026*sin(j),2.124-len,Z+.018*(j-2),.195,len,.229,
         j%2?jute:0xa88654,q,0,.154*j)
     }
     draw('tube','jute',x,1.393,Z,.241,.093,.14,0x65442c,q)
     box('linen',x+.134,1.263,Z,.037,.224,.143,i?0x6e3827:0xbda775,q)
   }
 }else{
   // Unpicked parachute panels drying on the bamboo rail. Each strip
   // follows both folds; tie ends remain attached to the cloth.
   for(let s of [-1,1]){
     const Z=z+s*.456,n=16
     for(let i=0;i<n;i++){
       const f=(i+.5)/n-.5,a=f*5*PI
       const depth=Z+.846*f,X=x+.069*sin(a)
       const h=1.469+.196*cos(PI*f)+.027*rad()
       const tint=i%5===0?0xa99d80:s>0?0xded0ac:0xcab990
       box('linen',X,2.108-.5*h,depth,.118,h,.065,tint,q,0,.31*cos(a))
       draw('tube','linen',X,2.114,depth,.071,.065,.08,tint,q,H)
       box('linen',X,2.155-h,depth,.122,.041,.064,i%5===0?0xa8845e:0xe4d3b6,q)
       if(i%4===1)rod(q,[X,2.135-h,depth],[X+.09*sin(i),.115,depth+.044],.006,'jute',jute,true)
     }
   }
 }
 return q
}
function bedding(k,x,z){
 const {box,draw,rod}=k,q=stock(k,'bedsReady32',x,z,.896,1.469,2.177)
 for(const side of [-1,1]){
   for(let n=0;n<4;n++){
     const Y=.226+n*.244,X=x+side*.365
     draw('tube','oak',X,Y,z,.038,2.119,.042,n%2?oak:dark,q,H)
     for(const s of [-1,1])draw('tube','jute',X,Y,z+s*.961,.048,.187,.048,jute,q,H)
     if(side===1){
       box('linen',x,Y,z,.744,.041,1.751,n%2?0x988976:0xb4af94,q)
       box('linen',x,Y+.086,z,.632,.131,1.043,n%2?0xb9af8d:0x817862,q)
       draw('tube','linen',x,Y+.12,z+.673,.093,.574,.102,0xd6c9af,q,0,0,H)
     }
   }
   const Z=z+side*.716
   for(const a of [-1,1]){
     rod(q,[x+a*.307,.097,Z],[x+a*.393,1.408,Z],.034,'oak',dark,true)
     box('jute',x+a*.208,.684,Z,.04,1.038,.039,jute,q)
   }
   box('oak',x,.174,Z,.876,.056,.087,oak,q)
   box('jute',x,1.081,Z,.756,.037,.047,jute,q)
 }
}
function lamps(k){
 const {p,eaves,box,draw,rod,element,U}=k
 const tube32=p.design==='clinic'||p.design==='saw'
 const x=U>4.017?U*.427:.097,h=tube32?2.657:2.421,z=.26
 const q=element('lamp',x,h,z,.299,.385,.303,'zinc',0x5c503b,{strength:.123,ray:true,invisible:true})
 rod(q,[x,eaves-.082,z],[x,h+.168,z],.009,'wire',iron,true)
 if(tube32){
   draw('round','ceramic',x,h-.069,z,.126,.138,.126,0xdad5b6,q)
   draw('tube','zinc',x,h+.097,z,.086,.196,.084,0x72664e,q)
   draw('conic','zinc',x,h+.052,z,.18,.063,.184,0x3b5150,q)
   draw('round','shine',x,h-.141,z,.091,.076,.091,0xfcd891,q)
 }else{
   draw('rim','wire',x,h+.162,z,.083,.109,.088,iron,q)
   draw('tube','zinc',x,h-.132,z,.094,.109,.092,0x654739,q)
   draw('conic','zinc',x,h+.103,z,.112,.067,.109,0x77664a,q)
   draw('round','glass',x,h-.017,z,.076,.101,.076,0xf9e7c5,q)
   draw('round','shine',x,h-.033,z,.031,.061,.031,0xffbd71,q)
   for(const s of [-1,1])box('zinc',x+s*.082,h-.001,z,.012,.213,.018,iron,q)
 }
 k.site.lamps.push({p,part:q,level:0,x:p.x+x,y:h-.041,z:p.z+z,power:tube32?1.577:1.289})
}
export function hengRooms32(k){
 const place=(...a)=>bay(k,...a)
 const work=(name,x,z,a,s=1)=>place(name+'32',x,z,a,s,name)
 lamps(k)
 switch(k.p.trade){
   case 'chute':
     work('chute',1.246,.11,-H)
     rig(k,-1.312,.181)
     place('bales28',-1.261,-2.476,0,.785)
     place('marline27',1.247,-2.444,0,1.161)
     place('cases29',1.217,2.317,H,.844)
     place('ration29',-1.17,2.738,H,.931)
     break
   case 'tally':
     work('tally',-1.936,1.789,PI)
     board(k,-3.939,.431,H,'parcels')
     place('balance29',2.037,-1.448,H,.919)
     place('bales28',3.706,-1.572,.089,.874)
     place('cases29',-2.179,-1.727,.037,.906)
     place('books27',2.279,1.961,PI)
     place('supply27',4.086,1.39,-H)
     break
   case 'braid':
     rig(k,3.713,.041,true)
     place('caulk28',-2.317,-2.292,0,.978)
     place('braid27',2.021,-2.227,0,1.063)
     place('traps28',-3.482,1.072,H,.936)
     place('marline27',-1.823,2.489)
     place('sewing28',1.91,2.192,PI,1.024)
     break
   case 'mend':
     rig(k,2.183,-.326)
     place('sewing28',-1.994,-1.079,H,1.071)
     place('creel28',-2.023,1.284,H,1)
     place('rolls28',1.917,1.934,PI,.873)
     break
   case 'press':
     place('printing29',1.956,-.814,-H,1)
     place('books27',1.935,1.695,PI)
     place('books27',-1.767,-1.556)
     board(k,-2.353,.86,H,'parcels')
     place('roster27',-1.692,1.931,PI)
     break
   case 'ward':
     work('ward',-1.864,1.614,PI)
     board(k,2.654,1.012,-H,'bed')
     place('wardlinen27',2.087,-1.662,0,.993)
     place('bench29',-1.963,-1.672)
     place('peg27',3.071,-.957,-H,.812)
     break
   case 'broth':
     work('broth',-2.307,-.141,H)
     place('gruel27',1.851,-.917,H,.913)
     place('kettle27',2.011,1.429,PI,.914)
     place('ration29',-1.411,1.643,.087,.817)
     place('fuel28',-1.023,-1.46,0,.662)
     break
   case 'linen':
     rig(k,-1.954,-1.123)
     place('sewing28',1.836,-1.789,-H)
     place('wardlinen27',1.861,.347,-H)
     place('bales28',-1.672,1.749,0,.969)
     place('cases29',1.728,2.246,0,.947)
     break
   case 'steward':
     place('telegraph27',-1.732,-1.601,0,1,null)
     place('peg27',1.743,1.672,PI)
     place('bench29',-1.884,.912,H)
     place('supply27',1.952,-1.336,-H,1.016)
     break
   case 'carriers':
     for(const s of [-1,1]){
       bedding(k,1.843,2.448*s)
       place(s<0?'cot27':'bench29',-1.746,s*2.449,H,.964)
     }
     place('woundcase27',-1.732,3.898,0,.931)
     break
   case 'supply':
     place('herbs27',2.131,-1.539,-H)
     place('balance27',1.989,.726,-H)
     place('wardlinen27',-1.952,-1.467,H,1,'dressing')
     place('woundcase27',-1.866,1.764,0,1.073,null)
     place('supply27',-2.292,.19,H)
     break
   case 'tickets':
     work('tickets',2.411,-1.927,0)
     board(k,-4.441,-1.209,H,'gate')
     place('bench29',2.454,2.33,PI)
     place('bench29',-2.383,2.383,PI,.962,null,0xe0b69a)
     place('portage27',-2.274,-1.685,0,.978)
     place('wireoffice29',4.356,.685,-H)
     place('books27',-4.193,1.27,H,.945)
     place('cases29',4.122,2.359)
     break
   case 'rest':
     place('bench29',2.031,2.464,PI)
     place('teahearth27',-2.078,-2.531)
     place('kettle27',2.363,-2.347)
     place('portage27',-2.786,1.475,0,.936)
     place('peg27',-3.859,-1.967,H,.953)
     place('canteen29',1.831,1.377,PI)
     place('cases29',3.756,-1.536,H)
     place('supply27',3.817,2.238,-H)
     break
   case 'pilot':
     place('wireoffice29',-1.827,.146,H,.943,'pilot')
     board(k,1.707,2.641,PI,'gate')
     place('casks27',-1.707,-2.395,H,.923)
     place('hamper27',-1.531,2.815,H)
     place('reelcart28',1.893,-1.851,0,.943)
     break
   case 'oars':
     place('oarbench30',-1.853,-.282,H)
     place('marline27',1.901,2.166,0,1.152)
     place('traps28',-1.738,1.951,H,.84)
     place('fitter28',1.811,-1.962,0,.894)
     break
   case 'fish':
     place('fishrack27',-2.044,-.673,H,.91)
     place('traps28',1.856,-1.538,.072,.961)
     place('hamper27',-2.007,1.798)
     place('marline27',1.917,1.976)
     place('supply27',2.364,.41,-H,.925)
     break
   case 'manifest':
     place('balance29',1.699,-.911,0,.925)
     place('books27',-1.589,-1.362)
     place('wireoffice29',-1.641,1.138,PI,.797)
     place('cases29',1.682,1.249,0,.912)
     break
   case 'sole':
     work('sole',-2.853,-.179,H)
     place('sewing28',-2.311,2.173,PI,1)
     place('peg27',-2.341,-2.699,0,.995)
     place('bench29',2.532,-2.411)
     place('braid27',2.118,2.504,PI)
     place('cases29',2.821,.198,-H,.937)
     break
   case 'signal':
     place('exchange28',1.397,-1.821,-H,.925,'signal')
     place('reelcart28',-1.44,-2.073,H,.889)
     place('supply27',1.511,1.234,-H,.935)
     place('cases29',-1.387,1.921,H,.914)
     break
   case 'shaft':
     rig(k,-1.868,.286,true)
     place('caulk28',1.718,-1.662,0,.657)
     place('rakes28',1.69,1.661,0,.924)
     place('tooljack29',-1.796,-1.873)
     break
   case 'head':
     place('wireoffice29',1.717,-.279,-H,.949)
     place('supply27',-1.758,-1.626,H)
     place('peg27',-1.692,.374,H)
     place('reelcart28',1.542,1.699,H,.864)
     break
   case 'straw':
     place('winnow27',1.871,-2.037,-H,.923)
     place('rushbin29',-1.603,-2.016,0,.986)
     place('rakes28',1.711,2.116,-H,.943)
     place('paddy27',-1.678,2.319,.104,1)
     break
   case 'clean':
     bedding(k,-3.39,.352)
     place('cot27',2.174,-1.688,H,.861)
     place('wardlinen27',-1.713,-1.897,0,1.103)
     place('peg27',1.99,2.339,PI)
     place('woundcase27',-1.75,1.786,PI)
     place('supply27',3.939,1.256,-H)
     break
 }
}
