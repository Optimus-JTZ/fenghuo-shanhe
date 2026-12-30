import * as T from '../vendor/three.module.js'
import {shop,eaves,cart} from './northGate16.js'
const P=Math.PI,H=P/2,{sin,cos,abs,min,max}=Math
const crimson=[0x794033,0x67231a,0x8c3e2e]
const wallTints=[0xb3a892,0xa9927e,0xd3c1a4]
const dark=[0x25221b,0x272621,0x2d271f,0x18232b]
const names=['福記綢莊','澤和藥鋪','萬裕當','成源醬園','仁安堂','長興糧棧','泰順客店','裕豐布行']
function skyline(k){
  const {r,pick,tree}=k
  for(const side of [-1,1]){
    for(let j=0;j<6;j++){
      shop(k,side*24.76,-29.515+j*8.344,8.163,8.354,j%2?2:1,-side*H,names[(j+(side>0?2:0))%8],j===4||j===2)
      shop(k,side*33.918,-29.54+7.516*j,7.413,7.774,pick([1,2,2,3]),-side*H,'',true,false)
    }
    for(let j=0;j<4;j++){
      shop(k,side*(13+8.31*j),-38.822,8.314,8.291,j===0?2:1,0,'',false,false)
      shop(k,side*(3.921+7.77*j),21.08,7.767,6.443,j===0?1:2,P,j===1?'廣順糧行':'',j===0,true)
    }
    for(let j=0;j<7;j++)tree(side*r(10,29),-r(42,58),r(5,11),false,'poplar')
    for(let j=0;j<6;j++)tree(side*r(4,38),r(22,44),r(6,9),false,'poplar')
  }
}
function temple(k){
  const {m,box,tube,r,pick,put,solid,shaft,sign,marks,lamp,bunting,drape,ball,wood,shadow}=k
  const Z=-38.91
  box(m.grey,0,2.76,Z,17.25,5.52,6.71,0,0,0,0xbfb6a4)
  box(m.plaster,0,3.141,Z+.15,16.71,4.35,6.633,0,0,0,0xe4d2a7)
  solid(0,Z,17.25,6.77,5.52)
  for(let j=0;j<4;j++)box(m.wall,0,.087+.172*j,Z+4.21-j*.22,16-j*.42,.196,4.83-j*.21,0,0,0,0x9a9084)
  eaves(k,0,5.643,Z,19.39,10.37,2.709)
  eaves(k,0,9.094,Z,12.63,7.846,2.75)
  box(m.dark,0,8.143,Z,11.327,2.008,6.267,0,0,0,0x372921)
  for(let j=-4;j<=4;j++){
    const x=j*1.913
    tube(m.wall,x,1.067,Z+4.73,.32,.717,.32)
    tube(m.wood,x,3.408,Z+4.73,.22,4.87,.22,0,0,0,0x9d402d)
    box(m.wood,x,5.415,Z+4.763,.612,.325,.642,0,0,0,0x5f4933)
    for(let i=0;i<3;i++)box(m.wood,x,5.217+.152*i,Z+4.807+.12*i,.362+.243*i,.124,.688,0,0,0,0x6d3829)
    if(j%2===1||j%2===-1)lamp(x,4.38,Z+5.212,.79)
    if(abs(j)<=3){
      box(m.wood,x*.903,8.139,Z+3.178,.132,2.423,.188,0,0,0,0xa24936)
    }
    if(j<4){
      const xx=x+.9565
      box(m.dark,xx,2.9,Z+3.596,1.71,3.936,.113,0,0,0,0x1b1611)
      for(let l=-3;l<=3;l++)box(m.wood,xx+l*.217,2.817,Z+3.77,.143,3.47,.132,0,0,0,pick(crimson))
      for(const y of [1.972,2.224,4.123])box(m.wood,xx,y,Z+3.908,1.721,.118,.097,0,0,0,0x533932)
    }
  }
  for(const side of [-1,1]){
    sign(side<0?'耕讀傳家':'忠厚繼世',side*1.947,2.866,Z+5.036,.448,3.416,0,'#5b1713','#e3c578',true)
    for(let j=0;j<4;j++){
      const x=side*(1.54+j*1.101)
      box(m.dark,x,8.126,Z+3.168,1.038,1.367,.144,0,0,0,0x1b1f1e)
      for(let i=-2;i<3;i++)box(m.wood,x+i*.19,8.126,Z+3.258,.036,1.355,.041)
      box(m.wood,x,8.131,Z+3.267,1.034,.041,.041)
    }
    put(ball,m.grey,side*6.531,1.663,Z+6.389,.518,.712,.529,0,0,0,0xa79783)
    box(m.wall,side*6.53,.671,Z+6.387,1.428,1.32,1.429)
    shadow(side*6.5,Z+6.33,3.51,3.39)
  }
  box(m.wood,0,5.205,Z+4.93,17.51,.467,.312,0,0,0,0x542018)
  box(m.wood,0,8.938,Z+3.51,12.19,.28,.33,0,0,0,0x903c24)
  sign('陳氏宗祠',0,4.913,Z+5.234,3.918,1.049,0,'#271b11','#dfb167')
  marks(-6.61,3.3,Z+4.089,2.626,1.882,0,17)
}
// Exposed medicine drawers behind a missing sliding facade. Vary the depth
// of each drawer, fitted brass rings, pestle, folded aprons and roof joists.
function pharmacy(k,x,z){
  const {m,box,put,tube,solid,sign,lamp,silt,pot,r,pick,wood,brick,marks,shadow,drape,shaft,wheel,scatter}=k
  const warm=m.plaster.clone()
  warm.emissive.setHex(0x915723)
  box(m.grey,x,2.104,z-1.32,4.419,4.212,3.13,0,0,0,0x978973)
  box(m.wood,x,1.762,z+.431,3.883,3.267,.449,0,0,0,0x402518)
  solid(x,z-.739,4.414,4.475,4.213)
  for(let j=-5;j<=5;j++)for(let i=0;i<6;i++){
    if(i<3&&j< -3)continue
    const X=x+j*.336,Y=1.652+.253*i,Z=z+r(.62,.762)+(i+j===1?.112:0)
    box(m.wood,X,Y,Z,.311,.237,.128,0,0,0,wood())
    const nearLamp=((j*.336+.412)**2+(Y-1.682)**2)<2.33
    box(nearLamp?warm:m.plaster,X,Y+.024,Z+.071,.146,.066,.017,0,0,0,0xb3a079)
    put(wheel,m.gold,X,Y-.055,Z+.089,.027,.027,.027,.17,0,0,0xaa8d5a)
  }
  for(let side of [-1,1]){
    const X=x+side*2.015
    box(m.grey,X,2.092,z+.798,.428,4.217,1.817,0,0,0,brick())
    box(m.wood,X-side*.224,2.038,z+1.598,.137,4.147,.174,0,0,0,0x623724)
    shaft(m.wood,X,2.857,z+1.837,X,3.811,z+2.913,.117,0x684733,true)
    lamp(X,3.09,z+2.571,.693)
    sign(side<0?'炮製飲片':'各省藥材',X,1.696,z+1.79,.366,2.378,0,'#302b23','#dcc799',true)
  }
  box(m.wood,x,.596,z+1.323,3.742,1.186,.671,0,0,0,0x67412d)
  box(m.wood,x,1.236,z+1.354,3.761,.102,.79)
  for(let j=0;j<4;j++){
    box(m.wood,x-1.379+j*.924,.671,z+1.733,.767,.774,.071,0,0,0,0x8a5739)
    box(m.wood,x-1.379+j*.924,.671,z+1.786,.655,.644,.031,0,0,0,0x5d3d23)
  }
  for(let j=0;j<4;j++)pot(x+.215+.418*j,z+1.413,.76,1.291)
  for(let j=0;j<10;j++)box(m.plaster,x-.968+r(-.047,.042),1.301+j*.023,z+1.411,.641,.019,.312,0,.19+r(-.23,.24),0,0xd8bf93)
  k.props.place('lantern',x-.33,1.289,z+1.376,.689)
  for(const sign of [-1,1])box(m.dark,x,4.421,z-.318+sign*1.535,4.857,.16,3.491,sign*.367,0,0,0x494137)
  for(let i=0;i<22;i++){
    const X=x-2.283+.214*i
    shaft(m.dark,X,5.062,z-.297,X,3.91,z+2.832,.082,0x676255)
    box(m.wood,X,3.792,z+2.78,.184,.28,.213,0,0,0,0x5c4130)
  }
  sign('仁安藥棧',x,3.642,z+1.998,3.391,.698,0,'#45341a','#ebce91')
  // A lantern hangs inside the cabinet. Preserve drawer relief during
  // the night approach using lit labels and a small patch of lamplight.
  for(let i=0;i<7;i++){
    const px=x-1.227+.123*i,pz=z+2.184+.25*sin(3.27*i)
    box(m.wood,px,.096,pz,.354,.179,.297,.161,.644*i,.193,0x845032)
    box(m.dark,px,.189,pz,.305,.013,.23,.161,.644*i,.193,0x332416)
    box(m.plaster,px,.209,pz,.185,.012,.108,.214,.633*i,.251,0xa56749)
  }
  shadow(x,z+1.447,6.176,3.178)
  scatter(x-1.51,z+2.001,1.172,1.184,36)
}
function colonnade(k,x,z,len,s){
  const {m,box,shaft,tube,sign,shadow,lamp,pick,wood,solid,marks,grassPatch,r,drape,put,chip}=k
  const n=Math.floor(len/2.91),st=len/n
  for(let j=0;j<=n;j++){
    const Z=z+j*st
    for(let d of [-1,1]){
      const X=x+d*1.63
      tube(m.wall,X,.258,Z,.198,.541,.198)
      tube(m.wood,X,1.973,Z,.116,3.417,.116,0,0,0,0x723823)
      solid(X,Z,.344,.35,3.7,0,'timber')
      shaft(m.wood,X,2.64,Z,X-.657*d,3.56,Z,.085,0x684127,true)
      box(m.wood,X,3.44,Z,.424,.209,.312,0,0,0,0x503a27)
      box(m.wood,X,3.61,Z,.671,.163,.425,0,0,0,0x563325)
    }
    if(j<n&&j%2===0)lamp(x-1.65*s,2.97,Z+st*.5,.64)
    box(m.wood,x,3.798,Z,3.977,.163,.139,0,0,0,0x513523)
    if(j===n)continue
    const Y=Z+st*.5
    box(m.dark,x,3.869,Y,3.949,.159,st+.099,.018,0,.032,0x46443e)
    for(const side of [-1,1]){
      box(m.wood,x+1.64*side,3.598,Y,.163,.237,st+.02,0,0,0,0x632513)
      for(let f=0;f<9;f++)shaft(m.dark,x+side*1.88,3.996,Z+f*st/9,x,4.329,Z+f*st/9,.062,0x605b53)
      box(m.dark,x+.935*side,4.113,Y,2.045,.081,st+.023,0,0,-.19*side,0x3a3a33)
    }
    if(j%2===0)drape(x-s*1.83,3.464,Y,st*.88,.672,-s*H,pick(crimson),true)
    shadow(x,Y,4.45,st*1.55)
  }
  solid(x,z+len/2,3.96,len,4.21,3.62,'timber')
}
function arch(k,x,z){
  const {m,box,tube,solid,sign,lamp,pick,shadow,shaft,drape,marks}=k
  const tint=pick(wallTints)
  for(let side of [-1,1]){
    const X=x+side*1.981
    box(m.grey,X,1.72,z,.504,3.461,.542,0,0,0,0x827b6c)
    solid(X,z,.536,.559,3.47)
    for(const y of [.231,2.866,3.379])box(m.wall,X,y,z,.695,.296,.68,0,0,0,0x9b8e7b)
    box(m.wood,X-side*.233,1.726,z,.144,3.38,.149,0,0,0,0x4d2018)
    lamp(X-side*.375,2.712,z+.371,.524)
    shaft(m.wood,X,2.52,z,X-.647*side,3.267,z,.16,0x673627,true)
  }
  box(m.grey,x,3.597,z,4.721,.612,.653,0,0,0,0x868076)
  sign('安義里',x,3.424,z+.433,1.787,.451,0,'#231d17','#e8cf9c')
  for(const s of [-1,1]){
    box(m.dark,x,4.152,z+s*.517,5.522,.095,1.176,s*.455,0,0,0x564f48)
    for(let i=-13;i<=13;i++)shaft(m.dark,x+i*.212,4.447,z,x+i*.212,3.953,z+s, .076,0x756b5c)
  }
  box(m.dark,x,4.47,z,5.713,.154,.153,0,0,0,0x5f5a52)
  solid(x,z,4.65,.71,3.95,3.15)
  shadow(x,z,5.33,1.793)
}
export function lane17(k){
  const {r,m,box,put,chip,cable,trunk,tree,sack,fire,sign,grassPatch,blastWall,scatter,marks,fence,wood,drape,lamp,shadow,solid,shaft,pot}=k
  skyline(k);temple(k)
  // Middle blocks leave three distinct N-S routes, broken by short
  // E-W cross streets at both sentry posts and around the supply team.
  for(const s of [-1,1]){
    shop(k,s*4.06,-26.16,4.413,8.199,2,0,s<0?'瑞記布莊':'同福客棧',s===1)
    shop(k,s*12.01,-19.838,4.114,7.32,1,0,s<0?'永成醬園':'恆裕米行',s<0)
    for(const z of [2.392,-14.07]){
      tree(s*18.671,z,7.584,true,s<0?'broken':'poplar')
      solid(s*18.671,z,.393,.393,4.28,0,'timber')
    }
    blastWall(s*12.04,-10.78,3.926,2.133)
    for(const z of [-8.694,5.526])sack(11.834*s,z,3,3)
    trunk(4.04*s,-9.03,2)
    colonnade(k,s*12.003,-5.76,8.818,s)
    for(let i=0;i<17;i++)grassPatch(s*r(1,18),r(-29,12),r(.8,1.82),r(.42,.87),.31,8)
    for(let j=0;j<7;j++){
      const Z=-29+j*6.67
      scatter(s*r(1.816,5.21),Z,3.468,2.733,38)
      if(j%2===0){
        const X=s*1.37
        shaft(m.wood,X,0,Z,X+.143*s,5.627,Z,.077,wood())
        const sag=r(.47,1.1)
        if(j<6)cable(X+.143*s,5.62,Z,X+.143*s,5.62,Z+13.34,sag)
        solid(X,Z,.159,.159,4.817)
      }
    }
  }
  pharmacy(k,4.073,-14.28)
  shop(k,-4.132,-13.418,4.111,5.524,1,0,'協豐茶莊',true)
  shop(k,-4.066,-1.684,4.027,5.607,2,0,'',true)
  shop(k,4.083,-1.48,4.415,5.622,2,0,'',false)
  for(let s of [-1,1]){
    sign(s>0?'楊家綢緞':'福祥當',s*4.019,2.63,1.571,2.92,.61,0,s>0?'#35423c':'#54241b','#e9d5a8')
    blastWall(s*3.881,4.63,3.447,1.24)
    scatter(s*4,4.226,3.941,2.422,95)
  }
  marks(4.102,1.31,1.536,2.827,1.687,0,33)
  marks(-4.032,1.34,1.312,2.866,2.067,0,19)
  for(const [x,z] of [[-10,1.432],[3.71,-9.724],[-4.232,6.855]])for(let i=-1;i<=1;i++)pot(x+i*.498,z,r(.636,.971))
  for(let i=0;i<13;i++)box(m.wood,-4.163+r(-1.13,1.23),1.34,.829,.186,r(2,3.044),.091,.204,.07,r(-.193,.184),0x4c382c)
  arch(k,0,-18.553)
  cable(-1.884,4.121,1.086,2.122,4.162,1.137,.368)
  drape(-.378,3.811,1.098,1.154,.638,0,0x61443a,true)
  cable(11.35,3.89,-16.211,4.067,3.875,-11.424,.829)
  cable(3.937,6.221,-22.027,-4.067,5.89,-22.121,.61)
  for(const s of [-1,1]){
    lamp(s*2.022,3.477,1.363,.771)
    sack(s*4.093,-19.36,3,4)
    // A splint, a folded blanket and a ripped sheet distinguish the two
    // hand-over posts from the empty courtyards.
    const X=s*10.376,Z=8.661
    for(const d of [-1,1]){
      box(m.wood,X+d*.382,.504,Z,.056,.071,2.546,0,0,0,0x634934)
      for(const f of [-1,1])box(m.wood,X+d*.382,.246,Z+.719*f,.061,.504,.074)
    }
    box(m.bunting,X,.525,Z,.811,.073,1.974,0,0,0,0xe9cd9e)
    for(let i=0;i<5;i++)box(m.bunting,X,.586+i*.051,Z-.638,.748,.072,.556,.016,.046,0,0xbfae8b)
    k.tube(m.wood,X-s*.434,1.298,Z-.83,.029,2.613,.029)
    shaft(m.wood,X-s*.434,2.493,Z-.83,X+s*.431,2.493,Z-.83,.023)
    drape(X,2.477,Z-.823,.826,.413,0,0xeee3bc,true)
    shadow(X,Z,2.511,3.799)
    solid(X,Z,.89,2.474,.789,0,'timber')
  }
  for(const [x,z,w] of [[4,-21.88,1.39],[-12,-15.77,1.14],[-3.861,.765,1.1],[3.98,4.63,.39],[12.044,-10.74,.853]])fire(x,.232,z,w)
}
