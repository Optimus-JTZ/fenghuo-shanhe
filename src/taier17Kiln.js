import {prop19} from './set19.js'
import * as T from '../vendor/three.module.js'
import {shop,cart} from './northGate16.js'
const P=Math.PI,H=P/2,{min,max,sin,cos,abs,hypot}=Math

// Circular down-draught kilns have a battered skirt, wedge-shaped courses
// around a dark firebox, a hand-set flue and iron hoop reinforcement.
// The rectangular collision volume is recessed inside the projected drum.
function kiln(k,x,z,R,height,detail=true,burn=false){
  const {root,m,put,box,tube,shaft,shadow,solid,marks,fire,silt,r,pick,brick,chip}=k
  const front=z+R-.137
  const clay=[0xb77659,0xa36541,0xad6541,0xc68b59,0x95503e,0xb4734a]
  const bands=[[0,.959],[.18,1.014],[.21,.979],[.523,.974],[.639,.924],[.774,.738],[.901,.491],[.95,.302],[1,.267]]
  const geo=new T.LatheGeometry(bands.map(([y,w])=>new T.Vector2(w*R,y*height)),42)
  const drum=new T.Mesh(geo,m.brick)
  drum.castShadow=drum.receiveShadow=true
  // The world-space brick shader works on the side surfaces, a separate
  // crown hides the small aperture around the chimney seat.
  drum.position.set(x,0,z)
  root.add(drum)
  for(const [l,ratio,w] of [[.12,1.02,.092],[.18,1.024,.073],[.533,.994,.072],[.822,.672,.084],[1,.306,.101]]){
    tube(m.iron,x,l*height,z,R*ratio,w,R*ratio,0,0,0,l>.7?0x453c35:0x493324)
  }
  for(let i=0;i<11;i++){
    const a=(i+.5)/11*2*P
    if(Math.abs(Math.atan2(sin(a),cos(a)))<.47)continue
    const dx=sin(a)*R,dz=cos(a)*R
    box(m.brick,x+dx,R*.55,z+dz,R*.174,height*.64,R*.18,0,a,0,pick(clay))
    for(const u of [.16,.43])box(m.grey,x+dx*1.034,u*height,z+dz*1.034,R*.203,.114,R*.195,0,a,0,0x604330)
  }
  if(detail){
    // Individual incomplete courses run up the dome.
    for(let layer=0;layer<6;layer++){
      const ratio=[.214,.283,.563,.608,.674,.784][layer],rr=R*[.982,.982,.969,.953,.906,.734][layer],n=Math.floor(rr*18.6)
      for(let j=0;j<n;j++){
        const a=(j+.49*(layer%2))*2*P/n
        if(cos(a)>.82&&layer<4||r()<.041)continue
        box(m.brick,x+rr*sin(a),ratio*height,z+rr*cos(a),.331,.157,.117,0,a,r(-.011,.011),pick(clay))
      }
    }
    solid(x,z,R*1.94,R*1.84,height*.661,0)
    solid(x,z,R*1.32,2*R*.735,height*.928,.66*height)
    solid(x,front+.237,R*.981,.89,height*.592)
  }
  const h=height*.316,radius=R*.376
  box(m.brick,x,h*.452,front+.096,1.499*R,h*1.093,.774,0,0,0,0x955739)
  box(m.dark,x,h*.477,front+.507,2*radius,h+.09,.099,0,0,0,0x180f08)
  tube(m.dark,x,h,front+.507,radius,.066,radius,H,0,0,0x140f0c)
  for(const s of [-1,1]){
    for(let i=0;i<9;i++)box(m.brick,x+s*(radius+.22),h*(i+.5)/9,front+.498,.43,h/9-.006,.344,0,0,0,pick(clay))
    for(let i=0;i<10;i++){
      const a=(i+.5)*P/20,X=(radius+.21)*cos(a),Y=(radius+.21)*sin(a)
      box(m.brick,x+s*X,h+Y,front+.437,.426,(radius+.24)*.151,.422,0,0,s*a,pick(clay))
    }
    if(detail)for(let i=0;i<6;i++)box(m.wood,x+s*.587,h*.142+i*.074,front+.642,.135,.075,.172,0,.04,i*.033,0x271c17)
  }
  if(burn){
    fire(x,.183,front+.839,R*.581)
    for(let i=0;i<37;i++){
      const w=r(.037,.236)
      put(chip,m.glow,x+r(-.61,.61),r(.026,.21),front+r(.628,.98),w,w*.56,w*.5,r(),r(),r(),pick([0xbe5b16,0xd68018,0xfa9a39]))
    }
  }else{
    for(let i=-2;i<=2;i++)shaft(m.iron,x+i*.169,.043,front+.632,x+i*.169,h+radius-.064*i*i,front+.638,.027,0x533125)
    box(m.iron,x,.67,front+.663,1.317,.061,.071,0,0,-.043,0x744033)
  }
  shadow(x,z,3.22*R,3.22*R);shadow(x,front+.541,3.68,2.29)
  if(detail)marks(x-.131,.753,front+.711,1.03,.75,0,6)
}
function flue(k,x,z,width,h,smoke=false,detail=true){
  const {root,m,tube,shaft,box,put,pick,solid,brick,r,fire}=k
  const profile=[[1.37,0],[1.37,.08],[1.015,.104],[.997,.183],[.621,.934],[.703,.948],[.721,.978],[.864,.98],[.86,1],[.59,1],[.57,.935]]
  const stack=new T.LatheGeometry(profile.map(([R,y])=>new T.Vector2(R*width,h*y)),32)
  const mesh=new T.Mesh(stack,m.brick);mesh.name='磚窯 · 煙囪';mesh.position.set(x,0,z)
  mesh.castShadow=mesh.receiveShadow=true;root.add(mesh)
  tube(m.dark,x,h*.94,z,width*.559,.104,width*.559,0,0,0,0x181511)
  for(let i=0;i<7;i++){
    const y=.234+i*.116,rad=width*(1-.494*(y-.174))
    tube(m.iron,x,y*h,z,rad,.065,rad,0,0,0,0x33271f)
  }
  if(detail){
    for(const side of [-1,1])shaft(m.iron,x+side*.176,.116*h,z+width*1.067,x+side*.176,h*.952,z+width*.707,.019,0x5e4836)
    for(let j=0;j<h*.825/.306;j++){
      const y=.117*h+j*.306,Z=z+width*(1.067-.36*j*.306/(h*.825))
      shaft(m.iron,x-.243,y,Z,x+.243,y,Z,.017,0x3f2b22)
      if(j%5===0)shaft(m.iron,x,y,Z,x,y,Z-.24,.027,0x3f2b22)
    }
    for(let i=0;i<31;i++){
      const a=i*2*P/31
      box(m.brick,x+.738*width*sin(a),h-.121,z+.738*width*cos(a),width*.143,.252,width*.277,0,a,0,0xad7b54)
    }
  }
  solid(x,z,width*1.83,width*1.83,h)
  if(smoke)fire(x,h*.944,z,width*.926)
}
function earthwork(k,x,z,w,d,side){
  const {m,box,shaft,shadow,r,put,chip,pick,wood,solid,ball,grassPatch}=k
  const v=[0x745336,0x845030,0x694b32,0x94633e,0xad7546]
  // Earth thrown up over a wicker revetment with split chestnut stakes.
  for(let i=0;i<5;i++)for(let j=0;j<3;j++){
    const X=x+(i-2)*w*.177,Z=z+(j-1)*d*.22
    put(ball,m.rubble,X,.091,Z,.213*w,(j===1?.803:.475)*r(.84,1.19),.386*d,r(-.16,.16),.05,.106,pick(v))
  }
  for(let i=0;i<178;i++){
    const a=r(-.555,.555),b=r(-.531,.531),h=max(.02,.824-.59*(a*a*2+b*b*4))
    const X=x+a*w,Z=z+b*d,w0=r(.043,.237)
    put(chip,m.rubble,X,h+r(-.097,.024),Z,w0,w0*r(.47,.973),w0*1.18,a,b,r(),pick(v))
  }
  for(let a of [-1,1]){
    for(let i=-3;i<=3;i++){
      const X=x+.148*w*i,Z=z+a*.448*d
      shaft(m.wood,X,.022,Z,X+.021*a,r(.856,1.142),Z+.106*a,.048,wood())
    }
    for(let j=0;j<6;j++){
      const y=.11+.127*j
      box(m.wood,x,y,z+a*(.472*d+.016*j),w,.122,.084,.121*a,0,r(-.038,.038),wood())
    }
  }
  shadow(x,z,w*1.7,d*1.92,.022);solid(x,z,w+.02,d+.16,.827)
  grassPatch(x+side*w*.28,z,d*.71,d*.81,.391,22,'green',.59)
}
function rack(k,x,z,w){
  const {m,wood,box,shaft,solid,silt,shadow}=k
  for(let i=0;i<5;i++){
    const y=.21+i*.568
    box(m.wood,x,y,z,w,.084,1.037,0,0,0,wood())
    if(i!==4)for(let a=0;a<Math.floor(w/.262)-1;a++)for(let b=0;b<3;b++){
      box(m.brick,x-w*.5+.27+a*.262,y+.115+b*.119,z,.245,.108,.528,0,0,0,silt())
    }
  }
  for(let s of [-1,1])for(let v of [-1,1]){
    box(m.wood,x+s*(w*.5-.04),1.289,z+v*.469,.103,2.58,.104)
    shaft(m.wood,x+s*(w*.49),.115,z+v*.511,x-s*(w*.49),2.428,z+v*.511,.082,0x593c2b,true)
  }
  solid(x,z,w,1.116,2.585,0,'timber')
  shadow(x,z,w*1.55,2.89)
}
export function kiln17(k){
  const {m,box,shaft,fire,tube,put,solid,shadow,tree,r,grassPatch,sack,trunk,sign,wood,scatter,fence,blastWall,drape,cable}=k
  kiln(k,-12,-13.68,2.17,4.49,true,true)
  kiln(k,4.02,-18.12,1.877,4.124,true)
  kiln(k,12.14,-28.52,1.995,4.073,true,true)
  flue(k,-11.959,-14.47,.742,17.61,true)
  flue(k,4.33,-18.61,.687,13.44)
  flue(k,12.28,-28.94,.77,11.419)
  for(const side of [-1,1])for(let j=0;j<3;j++){
    const x=(13+j*13+.5)*side,z=-38.46-r(1,7),R=r(2.867,4.87)
    kiln(k,x,z,R,R*1.56,false,j===1)
    flue(k,x,z-1.7,1.095,11.11+j*2.11,j===2,false)
  }
  for(let side of [-1,1]){
    for(let i=0;i<16;i++){
      const x=r(28.56,39)*side,z=r(-30,18)
      tree(x,z,r(4.23,8.41),i%4===0,i%4?'poplar':'dry')
    }
    for(let j=0;j<6;j++){
      const x=side*(4.82+j*6.813)
      // Keep the backdrop and its original RNG calls clear of the working yards.
      shop(k,x,30.812,6.76,6.243,1,P,'',false,false)
      shop(k,side*23.761,-28.134+j*8.332,8.24,6.822,1,-side*H,j===4?'順成磚廠':'',j===2)
    }
    for(let j=0;j<63;j++){
      const X=side*r(1.5,21.43),Z=r(-30,13)
      grassPatch(X,Z,r(1.19,3.608),r(1.36,2.87),r(.26,.719),r(7,17),'green',.006)
    }
    for(const z of [8.77,-7.19,-16.62,-21.73]){
      const x=18.51*side
      tree(x,z,r(5,7.7),true,z< -14?'poplar':'dry')
      solid(x,z,.314,.304,3.62)
    }
    for(const x of [4.05,12.18])scatter(x*side,r(3,8),3.74,2.183,65,true)
    sack(side*4.015,-9.51,3,4)
    trunk(side*3.888,-22,2)
    trunk(side*12.34,6.31,2)
  }
  for(const [x,z,w,d,s] of [[-4.1,1.83,4.311,1.241,-1],[4.221,-3.51,3.767,1.84,1],[-12.22,-1.69,4.347,1.642,1],[12.213,-5.61,3.194,1.458,1],[-4.1,-16.3,3.76,1.564,1],[12.11,-18.91,3.927,1.673,-1],[-4,-28.765,4,1.37,1]])earthwork(k,x,z,w,d,s)
  for(const [x,z] of [[-4.07,-5.19],[12.077,1.8],[-12.15,11.41]]){
    for(let sign of [-1,1]){
      box(m.wood,x+sign*1.79,1.62,z,.186,3.26,.194,0,0,.029*sign,wood())
      solid(x+sign*1.79,z,.2,.21,3.14,0,'timber')
      shaft(m.wood,x+sign*1.79,1.93,z,x+sign*.91,3.036,z,.138,0x593e29,true)
    }
    box(m.wood,x,3.011,z,4.16,.177,.21,0,0,0,0x543b26)
    sign('窯場',x,2.748,z+.161,1.24,.495,0,'#765331','#e7d6b4')
    drape(x-1.26,2.91,z+.11,.654,1.1,0,0x75654b,true)
  }
  rack(k,-12.36,-7.46,3.912)
  rack(k,4.086,2.04,3.572)
  blastWall(12.16,-10.62,3.765,1.967,0,true)
  blastWall(-4.03,6.159,2.781,1.706,0,true)
  for(let s of [-1,1])for(let i=0;i<6;i++){
    const x=s*(3.987*(i%4+1)),z=-33.79
    if(i>3)continue
    fence(x,z,3.716,1.301,0,true)
  }
  for(let j=0;j<25;j++){
    const x=-6.127+j*.436
    if(abs(x)<1.56)continue
    shaft(m.wood,x,.012,-.29,x+.42,.777,-.71,.035,0x5b4130,true)
    if(abs(x)>1.6)for(let l of [0,.19])shaft(m.iron,x,.628+l,-.62,x+.438,.603+l,-.61,.008,0x34291a)
  }
  for(const [x,z] of [[-4.01,10.6],[12.128,9.82]])cart(k,x,z)
  for(let i=0;i<5;i++){
    const X=4.02,Z=-13.993+i*.395
    tube(m.wood,X,.217,Z,.196,3.787,.196,0,0,H,wood())
    for(let sign of [-1,1])tube(m.dark,X+sign*1.888,.217,Z,.163,.019,.163,0,0,H,0x86694a)
  }
  solid(4.02,-13.171,3.81,1.994,.419,0,'timber')
  shadow(4,-13.165,4.9,2.67)
  cable(-12.2,2.54,-7.419,-4.31,2.97,-5.19,.854,.018)
  // Sparse early-spring jujube trees beyond the drying racks. Each
  // branch divides at a different height with low buds on the sunny side.
  for(const s of [-1,1]){
    for(let i=0;i<9;i++){
      const x=s*(2.26+i*2.917),z=-36.772+r(-1.748,1.851)
      tree(x,z,r(3.941,7.614),i%3!==2,'dry')
      if(i%2===1)grassPatch(x,z,2.49,2.56,.776,54)
    }
    const x=17.743*s,z=-25.21
    tree(x,z,4.85,true,'dry')
    solid(x,z,.271,.273,2.97)
    for(let j=0;j<31;j++){
      const a=j*.8125,b=j/31
      const X=x+cos(a)*(1.51-b),Z=z+sin(a)*(1.51-b),Y=2.936+b*1.965
      shaft(m.wood,x,1.85+b*2.129,z,X,Y,Z,.015+.022*(1-b),0x604335)
      k.tuft(X,Y,Z,r(.117,.358),r(.071,.229),r(.17,.27),12,true)
    }
    // Short sloping wood sheds and flywheels beside the coal chute.
    const X=s*18.424,Z=.181
    for(const side of [-1,1])for(const d of [-1,1]){
      box(m.wood,X+side,1.542,Z+2.093*d,.179,3.189+.267*s*side,.186,0,0,0,wood())
      solid(X+side,Z+2.093*d,.212,.204,3.12)
    }
    for(let j=-12;j<=12;j++)box(m.wood,X,3.14,Z+.194*j,2.87,.079,.187,0,0,s*.248,wood())
    for(let j=-6;j<=6;j++)box(m.wood,X+s,1.189,Z+j*.316,.103,2.397,.304,0,0,0,wood())
    for(let j=0;j<122;j++){
      const A=r(0,P*2),R=Math.sqrt(r()),a=.84*cos(A)*R,b=1.833*sin(A)*R
      put(k.chip,m.rubble,X+a,.061+.671*(1-R),Z+b,.24,.26,.31,A,a,R,0x27211f)
    }
    for(let j=0;j<2;j++){
      const Y=.711,X1=X-s*(.582+.228*j)
      put(k.wheel,m.iron,X1,Y,Z,.621,.631,.621,0,H)
      for(let a=0;a<10;a++)shaft(m.wood,X1,Y,Z,X1,Y+.617*cos(P*a/5),Z+.617*sin(P*a/5),.042,0x5e4833)
    }
    solid(X,Z,1.968,3.816,.924)
    shadow(X,Z,3.819,7.213)
    scatter(X-s*1.16,Z-2,2.19,1.625,36,true)
  }
  fire(12.667,.361,-10.178,.682)
  // The same pump supplies the ammunition and east rendezvous posts.
  const X=5.943,Z=8.859
  box(m.wall,X,.073,Z,1.291,.168,1.438,0,0,0,0x847968)
  tube(m.iron,X,.747,Z,.118,1.202,.118,0,0,0,0x5b604e)
  for(const y of [.199,.48,.583,1.142,1.31])tube(m.iron,X,y,Z,y<.3?.212:.146,.077,y<.3?.212:.146,0,0,0,0x4b4836)
  tube(m.iron,X,1.392,Z,.039,.344,.039)
  shaft(m.iron,X,1.124,Z,X,1.059,Z+.416,.072)
  tube(m.iron,X,1.01,Z+.416,.076,.169,.076)
  shaft(m.iron,X,1.29,Z-.116,X,1.521,Z-.231,.061)
  shaft(m.iron,X,1.521,Z-.231,X,1.541,Z+.172,.047)
  shaft(m.wood,X,1.521,Z-.231,X,1.144,Z-.926,.042,0x7c5a34)
  tube(m.wood,X,1.145,Z-.923,.042,.397,.042,0,0,H)
  for(let j=0;j<18;j++){
    const a=P*j/9
    box(m.wood,X+.229*cos(a),.371,Z+.434+.229*sin(a),.034,.429,.082,0,-a,0,wood())
  }
  for(const y of [.217,.512])put(k.wheel,m.iron,X,y,Z+.434,.24,.24,.24,H,0,0,0x5e5147)
  tube(m.dark,X,.518,Z+.434,.209,.067,.209,0,0,0,0x292e26)
  solid(X,Z,.658,1.185,1.5,0,'timber')
  shadow(X,Z,2.516,2.729)
  // The crooked tree in the letter bends over the south post, clear of
  // the sightline and the handcart's route.
  const crooked=prop19('thorn27')
  k.put(crooked.g,crooked.mat,-1.92,0,3.534,1,1,1,0,0,0,0xfff1df)
  // Maintain the existing sequence for the signed bricks and landscape.
  for(let i=0;i<29*(4+2*15*7);i++)r()
  shadow(-1.949,3.532,2.051,2.044)
  solid(-1.92,3.534,.479,.497,3.056,0,'timber')
  k.song(-10.723,1.465,-7.083)
  k.song(2.583,1.456,2.451)
  k.song(-2.914,.09,6.812,.491)
}
