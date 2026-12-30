import {bank29} from './riverbank29.js'
import {burn28} from './roadstead28.js'
import {footprint19} from './plots19.js'
const {sin,cos,abs,atan2,hypot}=Math,P=Math.PI,H=P*.5

// Nenjiang north bank. The damaged line is timber-piled with steel rails;
// the later steel trusses do not belong to the November 1931 setting.
export function nenBridge(k){
  const {m,box,tube,shaft,cable,put,shadow,solid,chip,wood,r,pick,tree,grassPatch,sign,fire,sack,trunk}=k
  const iron=0x675947,crest=0x879199,rail=.134,yaw=-Math.atan(rail)
  const track=z=>.09-z*rail
  // Sleepers, ballast, fishplates and tangent rails lead the eye toward
  // the river. Only grounded debris may enter one of the approach lanes.
  for(let j=0;j<71;j++){
    const z=18.6-j*.742,x=track(z)
    box(m.wood,x,.041,z,2.54,.094,.201,0,yaw,r(-.008,.008),wood())
    for(const s of [-1,1]){
      box(m.iron,x+.717*s,.097,z+.717*rail*s,.212,.035,.239,0,yaw,0,iron)
      for(const edge of [-1,1])tube(m.iron,x+s*.717+edge*.082,.128,z+.717*rail*s,.021,.077,.021,0,0,0,iron)
    }
    for(let h=0;h<25;h++){
      const q=(h%2?1:-1)*r(.821,1.59),d=r(.034,.094)
      put(chip,m.rubble,x+q,d*.358,z+r(-.314,.313),d,d*.741,d*.889,r(-1,1),r(-2,2),r(-.31,.31),
        pick([0xb9b09f,0x918771,0x9a8c82,0xb4a790,0x605952]))
    }
    if(j%5===0)shadow(x,z,4.31,3.1)
  }
  for(const s of [-1,1]){
    const run=56.58*cos(yaw)
    for(const [y,h,w,col] of [[.123,.036,.114,0x5b503f],[.163,.074,.048,0x65503c],[.204,.024,.079,0xabb0b1]]){
      box(m.iron,track(-8.179)+s*.717,y,-8.179+s*.097,w,h,run,0,yaw,0,col)
    }
    for(let j=0;j<6;j++){
      const z=11.23-j*8.54,sX=track(z)+.717*s
      box(m.iron,sX+.035*s,.166,z,.051,.061,.781,0,yaw,0,0x605649)
      for(let l=0;l<4;l++)tube(m.iron,sX+.062*s,.166,z-.277+.18*l,.015,.033,.015,0,yaw,H,iron)
    }
  }
  for(let i=0;i<18;i++){
    const z=-33.4-i*4.14,x=track(z)
    const broken=i===2||i===3
    for(const d of [-1.42,-.44,.51,1.36]){
      const h=broken?r(.27,1.36):1.544
      tube(m.wood,x+d,-1.94+h*.5,z,.187,h,.17,broken?r(-.142,.137):0,0,broken?r(-.158,.246):0,wood())
      if(broken)continue
      for(let n=0;n<2;n++)tube(m.iron,x+d,-.477-.114*n,z,.191,.077,.176,0,0,0,iron)
    }
    if(broken)continue
    box(m.wood,x,-.361,z,3.487,.276,.295,0,yaw,0,wood())
    const next=track(z-4.14)
    if(i!==1){
      for(const s of [-1,1]){
        shaft(m.wood,x+s*1.312,-1.21,z,next+s*1.31,-.42,z-4.14,.163,wood(),true)
        shaft(m.wood,x+s*1.34,-.414,z,next+s*1.34,-1.219,z-4.14,.163,wood(),true)
        shaft(m.wood,x+s*.94,-.129,z,next+s*.94,-.129,z-4.14,.249,wood(),true)
        shaft(m.iron,x+s*.717,.101,z,next+s*.717,.101,z-4.14,.081,iron,true)
      }
      for(let n=0;n<8;n++){
        const d=z-.52*n
        box(m.wood,track(d),.018,d,3.92,.172,.347,0,yaw,0,wood())
      }
    }
    for(const s of [-1,1]){
      tube(m.wood,x+s*1.756,.454,z,.064,.98,.064,0,0,.016,0x483823)
      if(i!==1)cable(x+s*1.756,.821,z,next+s*1.756,.821,z-4.14,.16,.019)
    }
  }
  for(let j=0;j<8;j++){
    const z=-37.51-r(0,11.71),x=track(z)+r(-3.32,3.32)
    box(m.wood,x,-1.495,z,r(1.12,3.28),.21,.166,r(-.23,.23),r(-2,2),r(-.13,.13),wood())
  }
  for(const s of [-1,1])shaft(m.iron,track(-37.76)+s*.717,.093,-37.76,track(-40.94)+s*1.27,-1.63,-40.94,.078,iron,true)
  fire(4.677,.128,-37.329,1.342)
  // The parallel siding, stationary freight wagon and distant water tower
  // establish the railway setting from the player's first steps.
  for(const x of [-19.773,-21.207]){
    box(m.iron,x,.179,-1,.066,.193,56.77,0,0,0,iron)
    box(m.iron,x,.262,-1,.112,.033,56.77,0,0,0,0x939487)
    box(m.iron,x,.09,-1,.181,.044,56.77,0,0,0,iron)
  }
  for(let i=0;i<67;i++)box(m.wood,-20.49,.021,20.3-i*.75,2.49,.11,.23,0,0,0,wood())
  wagon(k,-20.49,.319)
  wagon(k,-20.49,-10.28,true)
  for(const side of [-1,1]){
    for(let j=0;j<6;j++){
      const x=side<0?-17.256:18.43+j*.61,z=18.38-j*12.58
      const h=6.74+r(-.15,.143)
      tube(m.wood,x,h*.5,z,.123,h,.126,0,0,0,wood())
      for(const y of [h-.446,h-1.243]){
        box(m.wood,x,y,z,2.66,.142,.128,0,0,0,wood())
        for(const q of [-1,-.61,.61,1]){
          tube(m.iron,x+q,y+.101,z,.031,.24,.031)
          tube(m.plaster,x+q,y+.232,z,.075,.13,.075,0,0,0,0x77856b)
          if(j<5)cable(x+q,y+.23,z,x+q+(side>0?.61:0),y+.231,z-12.58,.571,.01)
        }
        for(const s of [-1,1])shaft(m.iron,x,y-.631,z,x+s*.741,y,z,.017)
      }
    }
  }
  if(!k.root.userData.site19)tower(k,27.6,-23.16)
  semaphore(k,-3.71,-7.26,1)
  semaphore(k,5.42,-21.4,-1)
  {
    // A dwarfed milepost at the forward crossing.
    const x=4.338,z=-14.71
    box(m.wall,x,.461,z,.392,.943,.32,0,0,0,0xdbd6bb)
    box(m.iron,x,.154,z,.404,.309,.342,0,0,0,0x262422)
    sign('橋北',x,.654,z+.221,.289,.414,0,'#d1c4a0','#24201a',true)
    solid(x,z,.407,.356,.93)
  }
  pillbox(k,11.88,-16.7)
  outpost(k,-12.41,-6.12)
  for(const side of [-1,1]){
    for(const [a,b,n] of [[4.73,5.46,3],[11.94,2.63,4],[3.84,-5.36,3],[4.24,-13,3],[12,-25.4,3]]){
      if(a===4.24&&side<0)continue
      if(a===3.84&&side<0)continue
      sack(a*side,b,n,side>0?3:4)
    }
    for(const [a,b,l] of [[13.63,6.79,2],[3.91,-19.2,2],[11.23,-20.53,1]])trunk(a*side,b,l)
    for(let i=0;i<9;i++){
      const x=(35.52+4.31*i)*side,z=r(-31,23)
      tree(x,z,r(5.88,10.55),i<2,'dry')
    }
    for(let j=0;j<24;j++)tree(side*r(4.6,46),r(26.637,31.346),r(4.3,9.14),false,'dry')
    for(let j=0;j<42;j++){
      const z=r(-31,12.9),x=side*(4+j%3*8)+r(-1.48,1.52)
      grassPatch(x,z,r(.85,3.74),r(.64,2.114),r(.21,.64),19)
    }
    for(let j=0;j<9;j++)grassPatch(3.84*side+side*j*4,-32.61,4.58,1.37,r(.74,1.11),37,'reeds')
  }
  // Cold weather pickets. Tattered fencing and splintered stakes stop at
  // the trench returns and never run invisibly through an open route.
  for(const [x,z,n] of [[-3.91,-4.93,4],[10.82,-7.57,5],[13.08,7.51,4],[-12,-21.74,5]]){
    const delta=.722
    for(let i=0;i<n;i++){
      const X=x+(i-(n-1)/2)*delta
      const h=r(.61,1.18)
      box(m.wood,X,h/2,z,.082,h,.061,.026,0,r(-.13,.13),wood())
      if(i+1<n){
        for(let j=0;j<3;j++)cable(X,.21+j*.164,z,X+delta,.28+j*.164,z,.069,.011)
      }
    }
    solid(x,z,n*delta,.21,.697,0,'timber')
  }
  for(let i=0;i<23;i++){
    const x=-54+i*5.4,z=r(-83,-68)
    tree(x,z+7,r(5.88,10.44),false,'dry',.51)
  }
  // Cut banks, waste rails, turnout tools and a stack of replacement ties.
  for(let s of [-1,1]){
    for(let i=0;i<28;i++){
      const z=r(-30.7,10.8),x=s*r(34.53,36.117)
      put(chip,m.rubble,x,.245,z,r(.59,1.41),r(.542,.911),r(.78,1.77),r(-.26,.26),r(-3,3),.016,0x827865)
    }
    for(let j=0;j<68;j++){
      const z=r(-30.6,12.24),x=track(z)+s*r(1.29,2.47)
      grassPatch(x,z,.69,.74,r(.13,.62),5)
    }
  }
  for(let y=0;y<5;y++){
    for(let j=0;j<4;j++)box(m.wood,12+(j-1.5)*.261,.104+y*.179,-9.465,.242,.166,1.92,0,.054*y,0,wood())
  }
  solid(12,-9.465,1.26,2,.91,0,'timber')
  for(const x of [11.68,12.325])box(m.iron,x,.946,-9.465,.081,.053,1.482,0,0,0,0x584737)
  for(const z of [-4.239,2.932]){
    const X=track(z)
    shaft(m.wood,X+1.261,.09,z+.082,X+2.318,.368,z+.217,.094,0x65472b,true)
    tube(m.iron,X+2.374,.327,z+.216,.126,.135,.126,0,0,H,0x5f4c32)
    box(m.iron,X+2.334,.124,z+.216,.281,.299,.147)
  }
  for(let j=0;j<15;j++){
    const x=27.13+r(1,14),z=r(-35,-27)
    tree(x,z,r(3.2,6.9),false,'dry')
  }
  lineStore(k,24.21,-2.7)
  lineStore(k,-26.81,-20.27)
  // The waiting hall and its accessible yard now replace the rear shell.
  bank29(k)
  burn28(k,-22.29,-15.569,1.082);burn28(k,24.36,-31.27,1.453)
}
function semaphore(k,x,z,flip){
  const {m,box,tube,solid,shadow}=k
  const h=5.75
  box(m.wall,x,.162,z,.738,.328,.76)
  tube(m.iron,x,h*.5,z,.107,h,.107,0,0,0,0x716c5f)
  for(let j=0;j<8;j++)tube(m.dark,x,.59+j*.58,z,.111,.293,.111,0,0,0,0x312c2a)
  for(const a of [-.145,.145])box(m.iron,x-.186,h*.465,z+a,.036,h*.961,.026)
  for(let j=0;j<18;j++)box(m.iron,x-.186,.438+j*.274,z,.032,.034,.35)
  const p=x+1.01*flip
  box(m.dark,p,h-.426,z,.213+2.16,.327,.106,0,0,0,0x882415)
  box(m.wall,p+flip*.632,h-.426,z,.264,.339,.126,0,0,0,0xe4dcbd)
  box(m.dark,p-flip*1.34,h-.426,z,.58,.727,.337,0,0,0,0x2b2721)
  for(let i=0;i<2;i++){
    tube(m.iron,p-flip*1.34,h-.54+i*.33,z+.186,.16,.124,.16,H)
    tube(i?m.glow:m.dark,p-flip*1.34,h-.54+i*.33,z+.277,.118,.082,.118,H,0,0,i?0xe0210b:0x376538)
  }
  solid(x,z,.424,.4,h);shadow(x,z,2.54,2.5)
}
function wagon(k,x,z,damaged=false){
  const site=k.root.userData.site19
  if(site){
    for(let i=0;i<(damaged?22:34);i++)k.r()
    const body=k.solid(x,z,2.816,8.82,3.57,0,'wagon')
    ;(site.sidetrack29??=[]).push({x,z,body,damaged})
    return
  }
  const {m,box,tube,put,wheel,shaft,shadow,solid,r,pick,sign,wood}=k
  const paint=damaged?0x4c392b:0x794531
  for(const s of [-1,1]){
    for(const i of [-3,-2,2,3]){
      const X=x+s*.874,Z=z+i*1.041
      tube(m.iron,X,.53,Z,.484,.125,.484,0,0,H,0x3a3631)
      tube(m.dark,X+s*.077,.53,Z,.394,.041,.394,0,0,H,0x22211c)
      put(wheel,m.iron,X+s*.107,.53,Z,.443,.443,.443,0,H,0,0x817663)
      for(let l=0;l<8;l++){
        const a=l*P*.25
        shaft(m.iron,X+.121*s,.53,Z,X+.121*s,.53+.431*sin(a),Z+.431*cos(a),.029)
      }
      tube(m.iron,X+.123*s,.53,Z,.124,.178,.124,0,0,H,0x655e4f)
    }
    box(m.iron,x+1.104*s,1.02,z,.192,.297,8.714,0,0,0,0x574739)
    for(const i of [-1,1]){
      box(m.iron,x+1.286*s,1.331,z+4.356*i,.146,.224,.411)
      for(const q of [-1,1])box(m.wood,x+1.281*s,2.361,z+4.367*i,.147,2.231,.126,0,0,0,0x413327)
    }
    for(let i=-8;i<=8;i++){
      const Z=z+i*.492
      if(damaged&&i>2)continue
      box(m.wood,x+1.278*s,2.344,Z,.093,2.062,.481,0,0,0,pick([paint,0x855541,0x615244]))
      if(i%3===0)box(m.iron,x+1.352*s,2.344,Z,.111,2.124,.094,0,0,0,0x493f32)
    }
    for(const j of [-1,1])shaft(m.iron,x+s*1.387,1.378,z+4.27*j,x+s*1.387,3.304,z+1.63*j,.078,0x443426,true)
    if(!damaged){
      for(const h of [1.256,3.356])box(m.iron,x+1.352*s,h,z,.112,.087,8.764,0,0,0,0x3c362b)
      for(let j=-3;j<=3;j++)box(m.wood,x+1.393*s,2.318,z+j*.346,.074,2.061,.34,0,0,0,0x463327)
      for(const h of [1.61,3.158])box(m.iron,x+1.449*s,h,z,.091,.087,2.373)
      box(m.wall,x+.674*s,3.54,z,1.681,.124,8.987,0,0,-.166*s,0x544a42)
    }
  }
  box(m.wood,x,1.162,z,2.664,.192,8.863,0,0,0,0x32291f)
  for(const s of [-1,1]){
    box(m.wood,x,2.324,z+4.322*s,2.643,2.091,.097,0,0,0,paint)
    for(const y of [1.43,3.19])box(m.iron,x,y,z+4.395*s,2.763,.123,.097)
  }
  if(!damaged)sign('洮昂鐵路',x,2.627,z+4.403,1.689,.45,0,'#3e3126','#ddd2b8')
  solid(x,z,2.816,8.82,3.57,0,'wagon')
  shadow(x,z,6.21,14.51)
}
function tower(k,x,z){
  const {m,box,tube,shaft,put,spike,wood}=k
  for(const s of [-1,1])for(const v of [-1,1]){
    box(m.wood,x+1.42*s,4.05,z+1.42*v,.284,8.11,.284,0,0,0,wood())
    for(let j=0;j<3;j++)shaft(m.wood,x+1.42*s,2.32*j+.61,z+1.42*v,x+1.42*s,2.32*j+2.91,z-1.42*v,.125,wood(),true)
  }
  box(m.wood,x,7.41,z,4.451,.273,4.451,0,0,0,wood())
  tube(m.wood,x,8.91,z,2.03,2.99,2.03,0,0,0,0x796445)
  for(const y of [7.64,8.13,8.93,9.67,10.126])tube(m.iron,x,y,z,2.092,.114,2.092,0,0,0,0x453d35)
  put(spike,m.iron,x,11.114,z,2.51,1.772,2.51,0,0,0,0x74665b)
}
function outpost(k,x,z){
  return footprint19(k.root,{x,z,w:3.8,d:2.73,h:2.54,style:'watch',name:'工務'},()=>{
  const {m,box,tube,r,shadow,solid,trunk,sign,sack,props}=k
  const w=3.754
  box(m.wood,x,1.27,z,w,2.52,2.66,0,0,0,0x594431)
  for(let j=0;j<12;j++)box(m.wood,x-w*.5+.164+j*.312,1.326,z+1.347,.292,2.476,.042,0,0,0,j%3?0x74503a:0x67503b)
  for(const s of [-1,1]){
    box(m.wood,x,2.84,z+.711*s,w+.615,.143,1.785,s*.317,0,0,0x594532)
    box(m.dark,x+1.16*s,1.47,z+1.386,.928,.774,.067,0,0,0,0x221e19)
    for(let i=-1;i<=1;i++)box(m.wood,x+1.166*s+i*.346,1.47,z+1.434,.066,.85,.046,0,0,0,0xb99e82)
  }
  box(m.wood,x,.994,z+1.39,.836,2.01,.067,0,0,0,0x332718)
  sign('工務',x,2.291,z+1.441,.85,.301,0,'#342923','#efdaaf')
  solid(x,z,3.8,2.74,2.554,0,'timber')
  sack(x+1.22,z+2.114,2,2);trunk(x-1.241,z+2.08)
  shadow(x,z,7.8,6.4)
  })
}
function pillbox(k,x,z){
  return footprint19(k.root,{x,z,w:4.25,d:4.15,h:4.51,style:'bunker'},()=>{
  const {m,box,tube,solid,shaft,shadow,r}=k
  for(let f=0;f<2;f++){
    const w=4.191-.36*f,h=2.26*f
    box(m.brick,x,h+.671,z,w,1.411,4.068,0,0,0,0xb89169)
    box(m.plaster,x,h+.194,z,w+.117,.418,4.138,0,0,0,0x726755)
    box(m.dark,x,h+1.51,z,w-.113,.411,3.99,0,0,0,0x191612)
    box(m.brick,x,h+1.951,z,w,.638,4.066,0,0,0,0x825340)
    for(let j=-1;j<=1;j++)box(m.brick,x+j*w*.397,h+1.517,z,w*.197,.431,4.076,0,0,0,0x94735e)
    box(m.wall,x,h+2.286,z,w+.235,.261,4.313,0,0,0,0xb0a691)
    for(let j=0;j<18;j++)box(m.dark,x+r(-w*.483,w*.483),h+r(.42,1.18),z+2.041,.073,.075,.014,0,0,r(-2,2),0x44332a)
  }
  for(let j=-1;j<=1;j++)for(let a=0;a<4;a++)tube(m.wood,x+j*1.083,4.88,z+.683*a-1.1,.128,1.064,.128,0,0,H,0x644128)
  solid(x,z,4.25,4.15,4.51);shadow(x,z,8.41,8.37)
  })
}
function lineStore(k,x,z){
  return footprint19(k.root,{x,z,w:8.574,d:5.681,h:3.31,style:'line'},()=>{
  const {m,box,tube,wood}=k
  box(m.brick,x,1.632,z,8.574,3.31,5.681,0,0,0,0x9c785b)
  for(const s of [-1,1]){
    box(m.wall,x,3.702,z+s*1.548,9.36,.226,3.438,s*.319,0,0,0x6f6962)
    for(let i=-2;i<=2;i++){
      box(m.dark,x+i*1.52,1.612,z+s*2.856,.981,1.67,.078,0,0,0,0x2d261d)
      box(m.wood,x+i*1.52,1.612,z+s*2.912,.05,1.685,.043,0,0,0,wood())
    }
  }
  tube(m.brick,x-2,4.02,z+.14,.318,3.56,.318)
  })
}
