import * as T from '../vendor/three.module.js'
const {sin,cos,PI,hypot,ceil,abs,round}=Math,H=PI/2
const iron=0x554b41,blue=0x495856,rust=0x895238,cream=0xcab795
// Delivery water tank. An independent feed pipe goes over the siding,
// preserving the gangway, shutters and working path to parcel number nine.
function tank32(k,x,z){
  const {item,box,draw,rod,plate,foothold,load,art}=k
  const Y=4.864,R=1.832
  const deck=item('reservoirDeck32',x,Y,z,3.789,.224,3.754,'steel',1.477)
  const vessel=item('rivetTank32',x,Y+.224,z,R*2,2.542,R*2,'steel',2.137,deck)
  const top=Y+.224+2.542
  const frame=[]
  for(const a of [-1,1])for(const b of [-1,1]){
    const X=x+a*1.361,Z=z+b*1.323
    const f=foothold(X,Z,Y)
    frame.push(f)
    for(let j=0;j<2;j++){
      const h=.483+j*2.128
      rod(f.leg,[X,h,Z],[X,h+2.118,z-b*1.323],.063,'zinc',blue,true)
      rod(f.leg,[X,h,Z],[x-a*1.361,h+2.118,Z],.069,'steel',blue,true)
      box(f.leg,'zinc',X,h+.106,Z,.319,.324,.293,blue)
      for(const u of [-1,1])draw(f.leg,'tube','steel',X+u*.09,h+.137,Z+b*.163,.022,.054,.022,0x827059,H)
    }
    rod(f.leg,[X,Y-.861,Z],[X+a*.44,Y,Z],.104,'steel',blue,true)
  }
  load(deck,frame)
  for(const s of [-1,1]){
    box(deck,'zinc',x,Y+.098,z+s*1.717,3.799,.227,.143,iron)
    box(deck,'zinc',x+s*1.737,Y+.098,z,.124,.216,3.764,iron)
  }
  for(let i=0;i<13;i++)box(deck,'oak',x+(i-6)*.284,Y+.172,z,.279,.082,3.672,i%3?0x795538:0x856345)
  draw(vessel,'tube','zinc',x,Y+1.421,z,R-.062,2.439,R-.067,0x534d48)
  const count=32
  for(let i=0;i<count;i++){
    const a=i*PI*2/count,u=sin(a),v=cos(a)
    const X=x+R*u,Z=z+R*v
    box(vessel,'zinc',X,Y+1.46,Z,.366,2.49,.114,i%5?0x637070:0x6b6357,0,a)
    box(vessel,'steel',X+u*.057,Y+1.46,Z+v*.057,.039,2.433,.031,iron,0,a)
    for(let j=0;j<11;j++)draw(vessel,'tube','steel',X+u*.081,Y+.383+j*.213,Z+v*.081,.014,.028,.013,0xb08c61,H,a)
    const r=R+.069,dx=r*sin(a+PI*2/count),dz=r*cos(a+PI*2/count)
    for(const h of [Y+.289,Y+1.439,top-.061])rod(vessel,[x+r*u,h,z+r*v],[x+dx,h,z+dz],.092,'zinc',0x653f2b,true)
  }
  draw(vessel,'conic','zinc',x,top+.178,z,R+.163,.433,R+.161,0x736354)
  draw(vessel,'tube','zinc',x,top+.444,z,1.518,.089,1.518,iron)
  draw(vessel,'tube','zinc',x+.66,top+.593,z-.21,.319,.286,.319,rust)
  plate(vessel,'平漢給水',x,Y+1.241,z+R+.213,1.836,.527)
  const reach=5.926
  const stem=item('waterSwan32',x+2.092,.058,z,.206,Y+.461,.226,'steel',1.74)
  draw(stem,'tube','zinc',stem.X,stem.Y,stem.Z,.11,stem.H,.108,0x745c49)
  for(let j=0;j<7;j++)draw(stem,'tube','steel',stem.X,.38+j*.749,stem.Z,.137,.059,.137,iron)
  const pipe=item('waterNeck32',x+reach*.5+1.102,Y+.417,z,reach-2.204,.211,.214,'steel',.974,stem)
  deck.carries27=[pipe]
  rod(pipe,[stem.X,Y+.511,z],[x+reach,Y+.511,z],.105,'steel',0x705242)
  rod(pipe,[x+R,Y+2.184,z],[x+reach-.327,Y+.574,z],.018,'wire',rust)
  draw(pipe,'tube','linen',x+reach,Y-.074,z,.136,1.329,.133,0x473c2c)
  for(let j=0;j<8;j++)draw(pipe,'tube','zinc',x+reach,Y+.221-j*.127,z,.145,.057,.145,iron)
  deck.shade27=[x,z,R,R,.893,118,66,37]
  art.tank={deck,vessel,stem,pipe}
}
// Pivot lamp, ladder cage and enamel semaphore arm attached to one mast.
// All uprights stand clear of the old north-south rail and service lines.
function semaphore(k,x,z,side){
  const {item,draw,box,rod,plate,art}=k,h=5.83
  const base=item('signalBase32',x,-.031,z,.946,.424,.931,'slate',1.852)
  const mast=item('signalMast32',x,.393,z,.224,h-.393,.233,'steel',1.389,base)
  const pivot=item('semaphore32',x+side*.551,h-.795,z+.173,2.218,.664,.108,'steel',.853,mast)
  box(base,'slate',x,.168,z,.927,.319,.94,0x958778)
  box(base,'zinc',x,.359,z,.591,.073,.589,iron)
  draw(mast,'tube','steel',x,mast.Y,z,.117,mast.H,.114,cream)
  for(let j=0;j<5;j++)draw(mast,'tube','zinc',x,.536+j*1.069,z,.121,.47,.119,0x52443a)
  for(const a of [-1,1]){
    const X=x+a*.193
    draw(mast,'tube','zinc',X,h*.463,z-.288,.021,h*.863,.02,iron)
    for(let j=0;j<3;j++)rod(mast,[X,.772+j*1.612,z-.288],[x,.712+j*1.612,z],.023,'zinc',iron)
  }
  for(let j=0;j<16;j++)rod(mast,[x-.196,.631+j*.271,z-.288],[x+.196,.631+j*.271,z-.288],.018,'steel',iron)
  const Y=h-.48
  box(pivot,'steel',x+.801*side,Y,z+.137,1.73,.318,.072,0xb03721)
  box(pivot,'steel',x+1.441*side,Y,z+.14,.163,.322,.08,0xf2d8ab)
  draw(pivot,'tube','zinc',x,Y,z+.052,.24,.286,.237,iron,H)
  for(const i of [-1,1]){
    const X=x-.348*side
    draw(pivot,'tube','steel',X,Y+i*.164,z+.151,.179,.118,.177,iron,H)
    draw(pivot,'tube',i>0?'shine':'ceramic',X,Y+i*.164,z+.218,.116,.022,.114,i>0?0xcc381d:0x49604e,H)
  }
  draw(mast,'round','zinc',x,h+.076,z,.141,.153,.142,0x7d6141)
  rod(mast,[x,1.03,z+.154],[x-.203*side,Y-.198,z+.147],.011,'wire',iron)
  plate(mast,side===1?'二道':'三道',x,2.183,z+.221,.707,.316)
  art.semaphore={base,mast,pivot}
}
function weigh(k,x,z){
  const {art,box,draw,item,rod,plate,load,foothold}=k
  const width=4.203,height=3.851
  const top=item('balanceRail32',x,height,z,width,.237,.29,'steel',1.144)
  const legs=[]
  for(const a of [-1,1]){
    const X=x+a*1.913
    const f=foothold(X,z,height)
    legs.push(f)
    rod(f.leg,[X,height-.935,z],[X-a*.898,height+.045,z],.077,'steel',iron,true)
    for(const b of [-1,1])box(f.leg,'zinc',X,height-.277,z+b*.108,.298,.542,.049,iron)
    box(top,'zinc',x,height+.127+a*.118,z,width,.057,.392,blue)
  }
  box(top,'zinc',x,height+.113,z,width,.22,.106,blue)
  load(top,legs)
  plate(top,'漢口過磅',x,height-.293,z+.172,1.939,.442)
  for(const d of [-1,1])rod(top,[x+d*.767,height+.152,z+.129],[x+d*.767,height-.285,z+.12],.014,'zinc',iron)
  const face=item('dial32',x+.871,1.291,z+.041,.926,.937,.194,'steel',.721,top)
  draw(face,'tube','zinc',face.X,face.Y,face.Z,.447,.213,.45,iron,H)
  draw(face,'tube','ceramic',face.X,face.Y,face.Z+.117,.405,.034,.403,0xcbbb94,H)
  for(let j=0;j<32;j++){
    const a=(j-15.5)*.168
    box(face,'oak',face.X+.337*sin(a),face.Y+.337*cos(a),z+.186,.012,j%4?.041:.083,.018,iron,0,0,-a)
  }
  rod(face,[face.X,face.Y,z+.203],[face.X-.229,face.Y+.175,z+.203],.024,'steel',0x9b3624,true)
  draw(face,'tube','zinc',face.X,face.Y,z+.211,.044,.048,.042,0xab7c53,H)
  rod(face,[face.X,face.Y+.351,z],[face.X,height,z],.036,'zinc',iron)
  // The narrow hanging platform leaves both sides passable. Standing
  // below the dial reads the dial face, not the blank back of the beam.
  const x0=x-.617
  const scale=item('weighDeck32',x0,.093,z,1.811,.201,1.652,'oak',.723,top)
  for(let j=0;j<8;j++)box(scale,'oak',x0,.183,z+(j-3.5)*.203,1.798,.164,.198,j%3?0x83573b:0x714931)
  for(const a of [-1,1])for(const b of [-1,1]){
    rod(scale,[x0+.828*a,.177,z+b*.757],[x0+.223*a,height,z+.094*b],.012,'steel',iron)
  }
  art.scale={scale,top,face}
}
// The 0.28 station fence used to be beyond the walking boundary. Recover
// its original timber, enamel caps and posts from the static batches,
// hinge two leaves back at each passage and give every bay an owner.
function gates32(k){
  const {site,item,box,art}=k
  const oldZ=15.968,blocks=new Map()
  const matrix=new T.Matrix4(),ink=new T.Color()
  const retired=new T.Matrix4().makeScale(.00001,.00001,.00001).setPosition(0,-3,0)
  for(const n of site.root.children){
    if(!n.isInstancedMesh||!n.userData.rigidBatch19||n.geometry.type!=='BoxGeometry')continue
    for(let i=0;i<n.count;i++){
      n.getMatrixAt(i,matrix)
      const e=matrix.elements,x=e[12],y=e[13],z=e[14],d=x<0?-1:1
      if(abs(z-oldZ)>.042||abs(x)>10.26||abs(x)<5.09)continue
      const b=round((abs(x)-7.67)/.857),u=d*(7.67+.857*b)
      if(abs(x-u)>.0004||abs(b)>3)continue
      if(![.662,.681,1.277].some(h=>abs(y-h)<.0004))continue
      const id=d*(b+4)
      if(!blocks.has(id))blocks.set(id,{u,b,d,recs:[]})
      n.getColorAt(i,ink)
      blocks.get(id).recs.push({n,i,m:matrix.clone(),color:ink.clone()})
    }
  }
  const boards=art.gates=[]
  for(const [id,{u,b,d,recs}] of [...blocks.entries()].sort((a,b)=>a[0]-b[0])){
    if(recs.length!==3)continue
    const leaf=b===0||b===1,a=(b===0?-1:1)*d
    const X=leaf?u+a*.427:u,Z=leaf?oldZ-.569:oldZ
    const q=item('yardPaling32',X,-.042,Z,leaf?.211:.852,1.418,leaf?.852:.211,'oak',.668)
    const frame=new T.Matrix4().makeRotationY(leaf?-a*H:0).setPosition(X,0,Z)
    frame.multiply(new T.Matrix4().makeTranslation(-u,0,-oldZ))
    for(const {n,i,m,color}of recs){
      site.fabric.add(n.geometry,n.material,m.premultiply(frame),color,q)
      n.setMatrixAt(i,retired)
      n.instanceMatrix.needsUpdate=true
    }
    if(leaf)for(const h of [.297,1.111])box(q,'zinc',X,h,Z+.392,.208,.071,.314,iron)
    boards.push(q)
  }
}
export function rail32(k){
  const {site,set,bank,gravel}=k
  tank32(k,-20.31,-11.563)
  semaphore(k,-5.936,-4.827,1)
  weigh(k,4.243,4.794)
  set('tricycle32',-3.718,-4.683,.218)
  set('stockwheels29',-5.461,-6.344,.223)
  set('wheelsmith29',5.437,-13.542,-.135,.9)
  set('cases29',3.117,-13.63,.103)
  set('tricycle32',-4.295,-14.229,-.272)
  set('marline27',-5.746,-13.371,.21)
  set('bench29',11.823,7.534,-.21)
  set('ticketdesk31',12.238,-4.19,-H)
  set('wardlinen27',11.918,-6.321,-H)
  set('quiltload29',-3.052,2.893,-.156)
  set('cases29',-5.665,8.618,.031)
  set('wattle28',-5.347,12.664,-.069)
  set('casks27',3.821,12.342,-.355)
  set('stockwheels29',-2.617,-22.046,.289,.943)
  set('freight32',-4.926,-22.376,-.123)
  set('coalstove29',3.871,-21.289,.155,.879)
  set('sleeper27',11.89,-21.056,.145,.881)
  set('railbox28',13.239,-23.517,.23)
  set('tooljack29',-18.763,-14.231,-.124)
  set('piston27',-30.794,18.553,-.096)
  set('fitter28',-28.346,16.281,-.023)
  set('bogie28',-29.655,22.128,.146)
  gravel(-4.049,-14.11,3.89,4.352,48,true)
  gravel(3.816,5.311,4.322,3.254,44,true)
  gravel(-20.69,-11.341,4.706,5.779,71)
  gates32(k)
}
