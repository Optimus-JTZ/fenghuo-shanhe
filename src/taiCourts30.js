import {apron28} from './apron28.js'
import {prop19} from './set19.js'
import {outdoor30,market30,windowWall30} from './taiStalls30.js'
import {seal30} from './taiCraft30.js'
const {PI,sin,cos,hypot,abs,min,max,ceil,sign}=Math,H=PI/2
const oak=0x79522e,steel=0x66523c,rope=0xc19a61

function stock(k){
  const {site,ctx}=k
  return (key,x,z,yaw=0,s=1,tint=0xffffff,range=.652)=>{
    const m=prop19(key),c=cos(yaw),b=sin(yaw)
    const U=(abs(c*m.w)+abs(b*m.d))*s*.5,V=(abs(b*m.w)+abs(c*m.d))*s*.5
    // The patrols and both loaded carts share the same five streets.
    const inside=(X,Z)=>![-16,-8,0,8,16].some(a=>abs(X-a)<U+.887&&Z-V<10.34&&Z+V> -30.2)&&
        !(abs(X-4)<U+.864&&abs(Z-9)<V+.765)&&ctx.valid(X,Z,U,V,.064,true)
    for(let j=0;j<=36;j++){
      const r=range*(j/36)**.651,A=j*2.39996
      const X=x+r*cos(A),Z=z+r*sin(A)
      if(!inside(X,Z))continue
      return k.place(key,X,Z,yaw,s,{pad:.061,rad:0,free:true,tint})
    }
    k.stats.lost.push([key,x,z])
    return null
  }
}
// Lift for stacked green brick. The drum sits on two cheeks. The
// suspended tray, its individual bundles and the reeving collapse when
// the loaded crosshead drops, without obstructing the adjacent aisle.
function hoist(k,x,z){
  const {site,draw,box,rod,rand}=k,Ht=4.061
  const {roof,legs}=market30(k,x,z,4.653,2.414,Ht,'坯料過秤','hoist')
  const X=x-.716
  const tray=outdoor30(k,'hangingBricks30',X,.477,z,1.768,.871,1.117,'oak',.891,roof)
  tray.shade27=[X,z,.873,.534,.613,139,85,63]
  for(let i=-2;i<=2;i++)box(tray,'oak',X,.551,z+.217*i,1.762,.123,.208,i%2?0x865c3c:0x704721)
  const emit=(shape,m,x,y,z,w,h,d,c,q,...a)=>draw(q,shape,m,x,y,z,w,h,d,c,...a)
  for(let i=0;i<4;i++)for(let a=-2;a<=2;a++)for(let j=-1;j<=1;j++){
    if(i===3&&(j===-1||a===1))continue
    const u=X+.336*a,Y=.707+.18*i,v=z+.292*j
    if(!a&&i===3&&j===1)seal30(emit,tray,u,Y,v+.046)
    else box(tray,'brick',u,Y,v,.323,.166,.271,[0xc88451,0xa56a44,0xb87350,0x8e5236][~~(rand()*4)],0,.029*(rand()-.5))
  }
  for(const a of [-1,1])for(const b of [-1,1]){
    const u=X+.839*a,v=z+.534*b
    rod(tray,[u,.52,v],[X+.064*a,2.463,z+.046*b],.019,'oak',rope)
    box(tray,'steel',u,.536,v,.043,.141,.074,steel)
  }
  draw(tray,'rim','steel',X,2.504,z,.101,.126,.102,steel)
  for(const h of [2.742,Ht+.462]){
    for(const a of [-1,1])box(tray,'oak',X,h,z+a*.098,.211,.438,.063,oak)
    draw(tray,'tube','steel',X,h,z,.151,.131,.151,steel,H)
    draw(tray,'tube','zinc',X,h,z,.042,.308,.042,0xb59867,H)
  }
  for(const a of [-1,1])rod(tray,[X+a*.151,2.742,z],[X+a*.151,Ht+.466,z],.023,'oak',rope)
  const A=x+1.404,Z=z+.118
  const wind=outdoor30(k,'kilnCrank30',A,-.049,Z,1.091,1.583,.972,'oak',1.113)
  for(const f of [-1,1]){
    const U=A+f*.394
    for(const a of [-1,1])rod(wind,[U,0,Z+.343*a],[U,1.279,Z+.022*a],.076,'oak',oak,true)
    box(wind,'oak',U,1.17,Z,.177,.31,.225,oak)
    draw(wind,'tube','zinc',U,1.177,Z,.235,.068,.235,steel,0,0,H)
  }
  draw(wind,'tube','oak',A,1.177,Z,.169,1.106,.169,oak,0,0,H)
  for(let i=-8;i<=8;i++)draw(wind,'rim','oak',A+.038*i,1.177,Z,.188,.188,.176,rope,0,H)
  draw(wind,'rim','steel',A-.479,1.177,Z,.424,.427,.426,steel,0,H)
  for(let i=0;i<9;i++)rod(wind,[A-.479,1.177,Z],[A-.479,1.177+.424*sin(i*2*PI/9),Z+.424*cos(i*2*PI/9)],.018,'zinc',0x927351)
  rod(wind,[A-.477,1.359,Z-.346],[A-.699,1.359,Z-.346],.036,'oak',oak)
  const pulley=outdoor30(k,'hempTackle30',A+.079,1.552,z+.059,.137,Ht-1.768,.136,'oak',.176,wind,true)
  roof.carries27=[pulley];tray.carries27=[pulley]
  rod(pulley,[X,Ht+.514,z],[A,Ht+.516,z],.021,'oak',rope)
  draw(pulley,'tube','steel',A,Ht+.397,z,.143,.108,.143,steel,H)
  rod(pulley,[A+.131,Ht+.395,z],[A+.031,1.361,Z],.022,'oak',rope)
  return {roof,legs,wind,tray,pulley}
}
function net(k,x,z,side){
  const {site,box,draw,rod,rand}=k,h=2.438
  const pole=outdoor30(k,'netLine30',x,h-.023,z,3.376,.079,.065,'oak',.431)
  box(pole,'oak',x,h+.016,z,3.396,.068,.072,oak)
  for(const s of [-1,1]){
    const y=site.y27(x+1.512*s,z)-.052
    const post=outdoor30(k,'netPost30',x+1.512*s,y,z,.109,h-.023-y,.108)
    post.carries27=[pole]
    draw(post,'tube','oak',post.x,post.y,post.z,.054,post.H,.054,oak)
    for(let i=0;i<7;i++)draw(post,'rim','oak',post.x,h-.051-.018*i,z,.072,.072,.072,rope,H)
  }
  const point=(i,j)=>{
    const u=i/16,v=j/11
    return [x+2.873*(u-.5)+.044*sin(j*.714),h-.023-v*(1.344+.261*cos((u-.5)*PI)+.093*cos(i*1.236)),
      z+.092*v*sin(i*1.67)+.072*v*sin(j*.741)+.029*v*side]
  }
  for(let i=0;i<=16;i++)for(let j=0;j<=11;j++){
    const a=point(i,j)
    for(const b of [-1,1])if(j&&i+b>=0&&i+b<=16&&!(i===4&&j>8))rod(pole,a,point(i+b,j-1),.008,'oak',j%3?0x997541:0xbf9e64,true)
    if(j===11&&i%2===0)draw(pole,'tube','zinc',...a,.033,.089,.033,0x7b654e)
    if(!j&&i%2===0)draw(pole,'conic','oak',...a,.059,.119,.059,0xc9944e,0,0,H)
  }
  return pole
}
// Flaked footings and flat slabs are grounded with the terrain query.
// No additional walk surface is laid over the canal or a shell crater.
function wear(k,x,z,L,side=0,red=false){
  const {box,draw,site,rand}=k
  const n=ceil(L/.399),a=L/n
  for(let i=0;i<n;i++){
    const u=(i+.5-n*.5)*a,X=x+(side?0:u),Z=z+(side?u:0)
    const y=site.y27(X,Z)
    if(y<-.068)continue
    const stone=red?'brick':'slate',tone=red?0xa47151:0xa39a86
    if(rand()>.177)box(null,stone,X,y-.026,Z,a-.013,.075,.351,tone,.015,side?H:0,.023)
    for(let j=0;j<4;j++){
      const X1=X+(rand()-.5)*.737,Z1=Z+(rand()-.5)*.682
      const r=.014+rand()*.067,Y=site.y27(X1,Z1)
      if(abs(Y-y)<.064)draw(null,'chip',stone,X1,Y+.016,Z1,r,r*.376,r*.731,tone,.073,rand()*PI,.263)
    }
  }
}
function pile(k,x,z,rows=4){
  const {site,draw,box,rand}=k
  let y=site.y27(x,z)-.023,prev
  for(let j=0;j<rows;j++){
    const w=j===rows-1?1.021:1.369,a=j===rows-1?x+.152:x
    const q=outdoor30(k,'kilnStack30',a,y,z,w,.246,.848,'brick',.856,prev)
    for(let i=0;i<(w>1.1?4:3);i++)for(let h=0;h<2;h++)for(let d=-1;d<=1;d++){
      const X=a-w*.5+.175+.341*i
      if(j===rows-1&&d<0&&h===1)continue
      const c=[0x9a5537,0xb56843,0x8b4d2f,0x9b654a][~~(rand()*4)]
      box(q,'brick',X,y+h*.122+.061,z+d*.281,.327,.119,.268,c,0,.027*(rand()-.5))
    }
    prev=q;y+=.246
  }
}
function kiln(k,put,w){
  const {site,bank}=k
  w.hoist=hoist(k,4.162,-6.946)
  pile(k,-5.716,8.042,3)
  pile(k,-3.189,-7.192,5)
  pile(k,5.548,4.304,4)
  pile(k,-13.609,-18.715,6)
  pile(k,10.474,-21.412,4)
  pile(k,-3.671,-25.352,5)
  put('brickcart30',-4.484,-12.424,.286)
  put('brickcart30',12.011,-14.558,-.517,.965,0xe5c7b0)
  put('brickcart30',3.829,12.281,-.618,.931,0xe9c7a6)
  put('fuel28',11.303,-23.716,.139,.916)
  put('stockwheels29',-12.623,-4.886,.117)
  put('barrow27',-11.043,-18.664,.204,.871)
  put('casks27',-12.452,9.069,-.139)
  put('wattle28',-5.363,12.937,.193)
  put('marline27',2.854,4.219)
  bank(14.667,-14.421,true,3.891,.824,true)
  bank(-6.561,-18.282,true,4.89,.911,true)
  bank(4.233,-33.046,false,3.776,1.069,true)
  wear(k,-3.78,-11.317,4.704,0,true)
  wear(k,-8.584,12.488,6.118,0,true)
  wear(k,11.537,-16.729,4.124,0,true)
  wear(k,6.285,-7.896,4.882,1,true)
}
function gate(k,put,w){
  w.booth=market30(k,4.258,-7.962,4.181,3.243,3.589,'永順布市')
  w.wall.push(windowWall30(k,-6.213,6.946,.547,1))
  w.wall.push(windowWall30(k,-5.94,-18.171,.523,1))
  put('rolls28',4.527,-8.644,.018)
  put('bales28',3.373,-7.074,-.074,.869)
  put('braid27',5.517,-6.954,.152,.776)
  put('wattle28',-11.989,6.682,.143)
  put('balance27',10.517,-9.219,.091,.926)
  put('cases29',12.293,-9.057,.126,.949)
  put('stockwheels29',-5.887,-6.796,.074,.959)
  put('pickles28',-4.261,7.685,-.085,.909)
  put('portage27',4.641,-17.961,.057)
  put('brickcart30',12.307,-22.664,-1.608,.961)
  put('casks27',-12.244,-22.618,.014)
  k.bank(6.321,-15.773,true,4.833,.727,true)
  k.bank(-6.63,-9.683,true,2.886,.693,true)
  k.bank(13.724,7.954,true,3.501,.894,true)
  wear(k,-6.626,4.021,4.415,1)
  wear(k,-4.176,-13.181,4.281)
  wear(k,3.889,-17.583,4.608)
  wear(k,11.391,-9.907,4.708)
}
function lane(k,put,w){
  // Carved openings watch the street in opposite directions, one at
  // each edge of the service court. They do not replace the firing port
  // in the damaged wall or close the escort lane from the pharmacy.
  w.wall.push(windowWall30(k,-4.313,8.304,.683))
  w.wall.push(windowWall30(k,4.603,7.824,.537))
  w.wall.push(windowWall30(k,-6.441,-7.778,.491,1))
  w.wall.push(windowWall30(k,6.346,-7.757,.511,1))
  w.booth=market30(k,-12.095,-13.528,4.131,2.861,3.41,'西院交接')
  put('woundcase27',-11.823,-13.967,-.089,.912)
  put('sheet27',-13.181,-12.616,.063,.767)
  put('wardlinen27',-10.778,-12.71,-.24,.877)
  put('herbs30',12.111,.921,.147)
  put('balance27',10.926,-1.356,.099,.929)
  put('casks27',-11.617,1.377,.094)
  put('rolls28',-12.476,-1.556,-.055)
  put('reelcart28',4.617,-6.777,-.449)
  put('pickles28',-3.866,-6.641,-.239,.839)
  put('hamper27',-2.803,6.322,-.251)
  put('cases29',12.621,8.927,.313)
  put('quiltload29',-13.685,8.178,-.266)
  put('wattle28',4.542,14.881,-.152)
  put('teahearth27',-4.507,13.553,.253)
  k.bank(14.477,6.589,true,4.327,.804,true)
  k.bank(-14.78,6.451,true,4.273,.852,true)
  k.bank(-6.489,12.821,true,4.411,.609,true)
  wear(k,5.723,10.747,4.831)
  wear(k,-4.317,7.742,4.168)
  wear(k,11.67,-3.924,5.453)
  wear(k,-12.171,-4.013,5.169)
}
function lock(k,put,w){
  w.booth=market30(k,0,5.894,5.373,2.887,3.861,'運河候渡','river')
  w.net=[net(k,-4.928,4.431,1),net(k,4.781,4.389,1)]
  put('eelcreel30',-4.836,5.263,.091,.927)
  put('marline27',-3.552,4.897,.042)
  put('casks27',4.342,5.352,.082)
  put('hamper27',5.861,5.41)
  put('seinerack30',-4.377,-6.215,.143,.964)
  put('casks27',3.65,-6.114,.113,.854)
  put('traps28',5.476,-6.025,.208,.916)
  put('fuel28',-11.938,-14.651,.026)
  put('quaygrain30',-3.511,-10.662,.042)
  put('balance29',4.131,-18.177,-.172)
  put('barrow27',-4.078,-18.564,.187,.914)
  put('wattle28',-12.062,-10.116,.019)
  put('portage27',10.732,-14.611,-.112)
  put('marline27',13.618,-13.603)
  put('quaybitts30',-21.481,4.226,.053,.94)
  put('traps28',21.796,4.286,.007,.93)
  put('mendstool30',26.541,4.24,-.141)
  put('reedcoat30',17.521,-17.281,-H,.914)
  put('fishmonger30',-18.281,-12.465,H,.96)
  k.bank(6.37,-17.484,true,4.911,.754,true)
  k.bank(-6.177,-17.712,true,4.832,.719,true)
  wear(k,4.861,6.733,4.08)
  wear(k,-4.824,6.431,3.197)
  wear(k,-11.468,-12.85,4.047)
  wear(k,11.942,-12.84,4.177)
}
function placeGate30(site,put){
  switch(site.place){
    case 'kiln17':
      put('brickbarrow30',-4.614,4.302,.052)
      put('ragfence30',-12.473,13.227,.11,.965)
      put('brickbarrow30',4.114,-11.086,.04,.925,0xdcb48a)
      put('teayoke30',-11.97,4.949,-.116)
      break
    case 'taierzhuang':
      put('rickshaw30',-4.016,-18.131,-.143)
      put('parasol30',-4.235,-24.587,.065,.95)
      put('teayoke30',-12.494,3.062,.036)
      put('ragfence30',4.719,-25.095,-.115)
      break
    case 'lane17':
      put('windlass30',4.581,11.971,-.155,1)
      put('parasol30',-4.017,11.071,.094,.934)
      put('teayoke30',-4.324,-17.677,-.217,.93)
      put('ragfence30',11.852,4.147,.042,.914)
      break
    case 'lock17':
      put('teayoke30',4.24,11.821,.233)
      put('rickshaw30',-17.737,-19.969,-.193,.917)
      put('ragfence30',-12.348,-8.146,.069,.903)
      put('parasol30',-17.627,11.924,.042,.91)
      break
  }
}
export function taiCourts30(site){
  const make={kiln17:kiln,taierzhuang:gate,lane17:lane,lock17:lock}[site.place]
  if(!make)return
  const k=apron28(site.extra27),w=site.courts30={wall:[]}
  const put=stock(k)
  make(k,put,w)
  placeGate30(site,put)
}
