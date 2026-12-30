import {straw29} from './straw29.js'
import {cutStone29} from './mason29.js'
const {PI,abs,ceil,sin,cos,min,max,hypot}=Math,H=PI/2
const tar=0x3f352c,oak=0x74502e,copper=0xb1864e,wire=0x635241,reeds=0xbaa26a
// A raised timber stand for the campaign cable. The leaves of the drum
// have individual lugs and a timber ratchet, with a separate loose lead.
function reel32(k,x,z,s){
  const {box,draw,item,rod,art}=k
  const axle=item('leadDrum32',x,.218,z,1.29,1.595,1.654)
  const supports=[]
  for(const a of [-1,1]){
    const X=x+a*.873
    const q=item('cableBench32',X,-.022,z,.21,1.326,1.436)
    supports.push(q)
    q.pierLoad27={base:axle,legs:supports}
    for(const b of [-1,1]){
      rod(q,[X,.052,z+b*.651],[X,1.223,z+b*.038],.109,'oak',oak,true)
      box(q,'zinc',X,.241,z+.532*b,.139,.117,.184,tar)
    }
    box(q,'oak',X,.091,z,.177,.149,1.327,oak)
    box(q,'zinc',X,1.109,z,.168,.238,.227,wire)
    draw(axle,'tube','oak',x+a*.572,1.018,z,.806,.102,.805,0x865a34,0,0,H)
    draw(axle,'rim','zinc',x+a*.57,1.018,z,.771,.774,.734,wire,0,H)
    for(let i=0;i<8;i++){
      const t=i*PI/4
      rod(axle,[x+a*.623,1.018,z],[x+a*.623,1.018+.761*cos(t),z+.761*sin(t)],.067,'oak',i%2?oak:tar,true)
      draw(axle,'tube','steel',x+a*.663,1.018+.698*cos(t),z+.698*sin(t),.028,.084,.028,copper,0,0,H)
    }
  }
  draw(axle,'tube','steel',x,1.018,z,.073,2.127,.067,tar,0,0,H)
  draw(axle,'tube','wire',x,1.018,z,.505,1.097,.505,0x3c332c,0,0,H)
  for(let j=-13;j<=13;j++){
    const f=j%3?.008:.021
    draw(axle,'rim','zinc',x+j*.039,1.018,z,.536+f,.529+f,.463,j%3?0x58483f:0x755339,0,H,.023)
  }
  rod(axle,[x+s*1.041,1.018,z],[x+s*1.041,.749,z+.175],.064,'zinc',wire,true)
  rod(axle,[x+s*1.041,.749,z+.175],[x+s*1.266,.749,z+.175],.036,'oak',oak)
  const points=[[x-.271,1.016,z+.551],[x-.224,.629,z+.611],[x-.142,.24,z+.728],[x+.041,.112,z+.951]]
  for(let i=1;i<points.length;i++)rod(axle,points[i-1],points[i],.017,'wire',wire)
  art.reel={axle,supports}
}
function routeMast32(k,x,z,h){
  const {box,item,draw,rod}=k
  const q=item('temporaryMast32',x,-.061,z,.211,h+.061,.214)
  draw(q,'tube','oak',x,q.Y,z,.103,q.H,.104,oak)
  for(const y of [.214,.374,h-.671,h-.568])draw(q,'tube','zinc',x,y,z,.116,.062,.116,tar)
  box(q,'oak',x,h-.314,z,.152,.161,1.611,oak)
  for(const s of [-1,1]){
    rod(q,[x,h-.911,z],[x,h-.349,z+.623*s],.051,'zinc',wire,true)
    for(let i=0;i<2;i++){
      const Z=z+s*(.362+i*.317)
      draw(q,'tube','ceramic',x,h-.166,Z,.058,.163,.059,0x9b998a)
      for(let l=0;l<3;l++)draw(q,'tube','ceramic',x,h-.206+l*.051,Z,.078,.026,.078,0xd3ceb9)
    }
  }
  return q
}
function link32(k,a,b,depth){
  const {item,rod,art}=k
  const x0=a.X,x1=b.X,z0=a.Z,z1=b.Z,y0=a.box.max.y-.146,y1=b.box.max.y-.146
  const lead=item('cableRun32',(x0+x1)*.5,(y0+y1)*.5-depth,(z0+z1)*.5,max(.028,abs(x1-x0)),.072,max(.081,abs(z1-z0)),'steel',.211,null,true)
  ;(a.carries27??=[]).push(lead);(b.carries27??=[]).push(lead)
  for(const s of [-1,1])for(let j=0;j<2;j++){
    const off=s*(.362+j*.317)
    let prev=[x0,y0,z0+off]
    for(let i=1;i<=17;i++){
      const t=i/17,d=4*t*(1-t)
      const next=[x0+(x1-x0)*t,y0+(y1-y0)*t-(depth+j*.137)*d,z0+(z1-z0)*t+off+.046*sin(.81*i)]
      rod(lead,prev,next,.009,'wire',0x433a34)
      prev=next
    }
  }
  art.leads??=[];art.leads.push({a,b,lead})
}
function lodge32(k,x,z,military){
  const {item,draw,rod,box,rand,plate,foothold,load,site,art}=k
  const W=4.516,D=2.622,y=military?2.793:3.152
  const roof=item('relayRoof32',x,y,z,W+.138,.226,D+.18,military?'slate':'oak',military?1.349:.946)
  const material=military?'linen':straw29(site),cover=military?0x696446:0xd0b383
  const legs=[]
  for(const a of [-1,1])for(const b of [-1,1]){
    const X=x+a*(W*.5-.198),Z=z+b*(D*.5-.172)
    const leg=foothold(X,Z,y,false)
    legs.push(leg)
    rod(leg.leg,[X,y-.719,Z],[X-a*.726,y+.047,Z],.083,'oak',oak,true)
    rod(leg.leg,[X,y-.639,Z],[X,y+.042,Z-b*.531],.06,'oak',oak,true)
    if(military){
      const s=leg.leg
      for(let j=0;j<4;j++){
        const h=.506+j*.238
        draw(s,'tube','linen',X,h,Z,.186,.244,.183,0x857857)
        draw(s,'rim','oak',X,h+.112,Z,.187,.187,.187,tar,H)
      }
    }
  }
  load(roof,legs)
  const span=Math.hypot(D*.5+.216,.47)
  for(const a of [-1,1]){
    const d=a*(D*.25+.096)
    box(roof,'oak',x,y+.113,z+a*(D*.5-.079),W,.167,.19,oak)
    box(roof,material,x,y+.311,z+d,W+.348,.109,span,cover,.303*a)
    for(let i=-9;i<=9;i++){
      const X=x+i*.242
      box(roof,'oak',X,y+.19,z+d,.072,.104,span+.087,tar,.303*a)
      if(military){
        const dark=i%3===0
        box(roof,'oak',X,y+.383,z+d,.027,.021,span+.031,dark?0x413d27:0x8f7846,.303*a)
        for(let j=-3;j<=3;j++){
          const offset=j*.191
          const tone=[0x636b45,0x505532,0x7f754d,0x484838][~~(rand()*4)]
          draw(roof,'chip','linen',X,y+.394-.305*offset,z+d+offset*a,.113,.047,.154,tone,.341*a,rand(),.3*rand())
        }
      }else draw(roof,'tube',material,X,y+.407,z+d,.142,span+.119,.102,cover,H+.303*a)
    }
    for(let i=0;i<6;i++)rod(roof,[x-W*.494,y+.622-i*.095,z+.262*i*a],[x+W*.494,y+.622-i*.095,z+.262*i*a],.014,'oak',reeds)
  }
  draw(roof,'tube','oak',x,y+.631,z,.084,W+.48,.086,oak,0,0,H)
  for(let i=-9;i<=9;i++){
    const X=x+.231*i,h=.123+rand()*.325
    const c=military?(i%2?0x665e3f:0x787352):0xac925f
    box(roof,material,X,y+.112-h*.5,z+1.469,.225,h,.051,c,.187+.022*i,.065*sin(i))
  }
  plate(roof,military?'負傷轉送':'巡線班',x,y-.281,z+1.338,1.502,.326)
  for(const d of [-1,1])rod(roof,[x+d*.571,y-.148,z+1.346],[x+d*.571,y+.081,z+1.167],.017,'wire',wire)
  roof.shade27=[x,z,W*.5,D*.5,.971,115,62,39]
  art.lodge={roof,legs}
}
function breastwork32(k,x,z,n,turn=false){
  const {item,draw,box,rod,rand,gravel}=k
  const stone=cutStone29()
  const at=(u,h,v=0)=>turn?[x+v,h,z+u]:[x+u,h,z+v]
  const dim=(w,h,d)=>turn?[d,h,w]:[w,h,d]
  const count=ceil(n/.921),w=n/count
  for(let i=0;i<count;i++){
    const u=(i+.5-count*.5)*w
    const h=.741+.327*rand()
    const q=item('laidStone32',...at(u,-.037),...dim(w-.005,h,.632),'slate',1.362)
    box(q,stone,...at(u,h*.427),...dim(w-.011,.863*h,.436),0x7a715e)
    for(let a=0;a<5;a++){
      const num=a%2===0?2:3
      for(let j=0;j<num;j++){
        const U=u+w*((j+.5)/num-.5),Y=(a+.435)*h/5
        box(q,stone,...at(U,Y),...dim(w/num-.011,h/5-.008,.526+.091*rand()),[0xa3916d,0x827860,0x97866d,0x877557][~~(rand()*4)],.027,.047*(rand()-.5),.021)
      }
    }
    const X=u-.295*w
    box(q,'oak',...at(X,h*.481,.337),...dim(.081,h+.164,.099),0x6e5433)
    for(let j=0;j<4;j++)box(q,'wire',...at(X,h-.121+.02*j,.339),...dim(.095,.012,.12),wire)
    box(q,'oak',...at(u,h-.099,.389),...dim(w,.083,.068),oak)
  }
  gravel(x,z,turn?1.75:n+.916,turn?n+.916:1.731,42)
}
export function road32(k){
  const {set,bank,plate,gravel,site,rod,box,draw}=k
  site.frost29??={value:0}
  lodge32(k,-4.18,-15.331,false)
  set('pliers32',-4.279,-15.477,.091)
  set('marline27',-5.597,-14.43)
  set('hamper27',-3.13,-14.371)
  reel32(k,4.197,-4.752,1)
  const a=routeMast32(k,6.053,-5.129,5.367),b=routeMast32(k,-6.398,-6.615,5.037)
  link32(k,a,b,.784)
  plate(b,'黃梅',b.X,2.62,b.Z+.162,.871,.34)
  set('tricycle32',-3.701,-4.596,.193,.959)
  set('teayoke30',-4.486,4.366,-.061,.929)
  set('wattle28',2.961,3.619,H,.903)
  set('quiltload29',5.421,5.739,-.086,.916)
  set('rakes28',-12.474,-9.591,.085)
  set('ricepannier29',-11.287,-13.445,.045)
  set('cases29',11.663,-8.617,.219)
  set('stockwheels29',-5.635,-10.626,.254)
  set('marline27',3.156,-16.692)
  set('casks27',5.788,-15.337,.14,.917)
  set('winnow27',4.631,-21.449,.275,.854)
  set('millet31',12.109,-18.17,.067,.949)
  set('fuel28',-12.267,12.143,.016)
  set('packstall31',13.214,11.991,-.119)
  set('hamper27',4.277,11.788)
  set('umbrella31',-4.968,11.383,-.034,.925)
  set('reedcoat30',17.767,-8.673,-H,.894)
  set('millet31',-19.176,-27.584,.077)
  set('casks27',19.988,-27.786,.151)
  bank(6.864,-15.684,true,4.293,.711)
  bank(-14.592,-8.333,true,4.818,.827)
  bank(-5.92,-20.814,false,1.867,.569)
  gravel(-4.163,-14.833,3.841,2.617,49,true)
  gravel(4.799,-4.378,4.129,3.274,52,true)
}
export function fort32(k){
  const {set,plate,gravel,site,item,box,rod,draw,mount}=k
  lodge32(k,-4.029,2.776,true)
  set('rescue32',-3.912,2.285,.054)
  set('wardlinen27',-5.266,3.441,H,.852)
  set('buckets31',-3.311,3.718,.063,.868)
  reel32(k,4.114,-6.283,-1)
  const a=routeMast32(k,-6.341,-7.147,5.849)
  const b=routeMast32(k,6.144,-6.114,5.357)
  link32(k,a,b,1.169)
  plate(a,'堤下',a.X,2.389,a.Z+.162,.739,.317)
  breastwork32(k,5.953,-13.937,4.273,true)
  breastwork32(k,-12.154,-14.462,4.526)
  breastwork32(k,12.116,-14.858,4.736)
  breastwork32(k,14.797,6.097,3.881,true)
  // A severed lead is pressed into the stone with an enamel basin. Its
  // missing half reappears at the repair post under the observation room.
  const q=item('basinJoin32',3.322,-.041,-13.795,1.413,.916,.786)
  for(const s of [-1,1])for(const d of [-1,1])box(q,'oak',q.X+s*.566,.438,q.Z+d*.284,.087,.816,.09,oak)
  for(let j=-2;j<=2;j++)box(q,'oak',q.X,.81,q.Z+j*.149,1.408,.116,.144,0x885739)
  mount(q,'bowl29',q.X+.274,.87,q.Z+.128,-.248,.872)
  mount(q,'mitt29',q.X-.354,.87,q.Z-.097,.162)
  for(let a of [-1,1]){
    rod(q,[q.X+.633*a,.894,q.Z+.14],[q.X+.318*a,.886,q.Z+.076],.009,'wire',copper)
    rod(q,[q.X+.633*a,.894,q.Z+.14],[q.X+.716*a,.121,q.Z+.043],.011,'wire',wire)
  }
  set('supply27',2.507,-10.891,H,.941)
  set('cases29',-3.047,-5.414,.079)
  set('marline27',-4.77,-6.448)
  set('reelcart28',11.269,-4.409,-.182)
  set('rakes28',-11.345,-3.038,.094)
  set('railbox28',12.344,-18.566,.034,.851)
  set('railbox28',-12.025,-18.327,.11)
  set('tooljack29',-5.542,-20.359,.06)
  set('brickwork31',4.915,-19.037,.037,.937)
  set('woundcase27',10.678,6.316,-.151,.954)
  set('quiltload29',-13.812,7.682,-.147)
  set('cot27',-4.41,11.648,.141,.918)
  set('pliers32',4.357,11.482,-.039)
  set('casks27',-12.738,12.222,.057)
  set('bales28',12.236,11.868,.14,.911)
  gravel(3.223,-13.619,3.166,3.134,47)
  gravel(-3.849,2.526,4.387,3.403,59,true)
}
