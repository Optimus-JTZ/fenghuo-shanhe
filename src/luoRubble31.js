import {cutStone29} from './mason29.js'
const {PI,sin,cos,min,max,ceil,abs}=Math,H=PI*.5
const char=0x3a2a22,rust=0x76523c,soot=0x362921,oak=0x744629
const brick=[0x88543e,0x7b5643,0x8b6958,0x9b7154,0x6b483b]
function scatter(k,x,z,w,d,n){
  const {rand,box,draw,site}=k
  draw(null,'plane','smudge',x,.019,z,w*1.145,d*1.437,1,0x54372b,-H)
  for(let j=0;j<n;j++){
    const a=rand()*PI*2,r=rand()**.659
    const X=x+w*.5*r*cos(a),Z=z+d*.5*r*sin(a),Y=site.y27(X,Z)+.054
    if(j%6===0){
      const l=.273+rand()*.591
      box(null,'oak',X,Y,Z,l,.056,.066,j%2?char:oak,.037,a,.061)
      continue
    }
    const r0=.019+rand()*.087,c=brick[~~(rand()*5)]
    if(j%3===1)box(null,'brick',X,Y,Z,r0*2.417,r0*.834,r0*1.521,c,.129,a,.173)
    else draw(null,'chip','slate',X,Y,Z,r0,r0*.67,r0*1.496,c,.346,a,.168)
  }
}
// An outlying bay of the market was torn off the main house. There is no
// invisible slab over the shop. Only the remaining piers and joists stand.
function shopfront(k,x,z,span,sign,height,scar){
  const {art,item,draw,box,rod,plate,rand}=k
  const stone=cutStone29(),legs=[],floors=[]
  const U=span*.5
  const B=height-.43
  const beam=item('shopHead31',x,B,z,span+.039,.297,.431,'oak',null,1.174)
  box(beam,'oak',x,B+.156,z,span+.212,.247,.398,char)
  box(beam,'zinc',x,B+.025,z,span+.274,.074,.456,0x665449)
  beam.shade27=[x,z,U+.064,.227,.563,73,45,38]
  const bent=item('looseSign31',x,B-.702,z+.229,2.126,.623,.107,'oak',beam,.373)
  plate(k,bent,sign,x,B-.346,z+.254,1,1.961)
  for(const a of [-1,1]){
    const X=x+a*(U-.244)
    const plinth=item('firedStone31',X,-.031,z,.521,.467,.587,'slate',null,1.306)
    box(plinth,stone,X,.216,z,.519,.437,.587,0x978471)
    box(plinth,'slate',X,.394,z,.573,.128,.623,0xafa58f)
    const leg=item('burntPier31',X,.436,z,.456,B-.436,.494,'brick',plinth,1.173)
    legs.push(leg);floors.push(plinth)
    leg.pierLoad27={legs,base:beam}
    const layers=ceil((B-.436)/.152),rise=(B-.436)/layers
    for(let i=0;i<layers;i++){
      const h=.436+rise*(i+.5)
      if(i%2){
        for(const s of [-1,1]){
          const n=i%3?2:1
          for(let j=0;j<n;j++)box(leg,'brick',X+(.5+j-n*.5)*.456/n,h,z+s*.119,.446/n-.006,rise-.007,.237,brick[~~(5*rand())])
        }
      }else for(const s of [-1,1])box(leg,'brick',X+.117*s,h,z,.219,rise-.005,.488,brick[~~(5*rand())])
    }
    for(let i=0;i<4;i++)box(leg,stone,X,B-.078-i*.103,z,.821-.091*i,.099,.788-.091*i,i%2?0x978476:0x8c7e73)
    rod(leg,[X,B-.678,z+.263],[X-.744*a,B+.071,z+.229],.102,'oak',char,true)
    rod(bent,[x+a*.742,B-.183,z+.233],[x+a*.793,B+.128,z+.151],.013,'zinc',rust)
    const catchX=X+a*.043
    for(let i=0;i<3;i++){
      const h=.557+a*scar*.23+i*.103
      box(beam,'brick',catchX,B+.457+.125*i,z,.486-i*.079,.117,.497,brick[(i+1)%5])
      rod(beam,[catchX+(i-1)*.086,B+.361,z-.11],[catchX-.12*a+(i-1)*.073,B+h,z-.201+i*.092],.019,'zinc',rust)
    }
    for(let i=0;i<6;i++){
      const t=i/6,s=1-t
      const X1=X+.251*a+.061*sin(i*2.974),Y=1.07+.37*t+.131*rand()
      draw(leg,'chip','slate',X1,Y,z+.173*scar,.092,.076,.121,0x57473d,.87*i,.04,i*.867)
    }
  }
  const n=ceil((span-.418)/.299)
  for(let i=0;i<n;i++){
    const u=((i+.5)/n-.5)*(span-.418),X=x+u
    const d=abs(u-.51*scar)
    if(d<.361)continue
    const l=.589+min(1,d*.616)+rand()*.136
    const Y=B+.403
    const spar=item('marketJoist31',X,B+.297,z-(l-.327)*.5,.149,.212,l,'oak',beam,.674)
    box(spar,'oak',X,Y,z-(l-.327)*.5,.153,.183,l,char,-.071)
    box(spar,'zinc',X,Y,z+.096,.167,.204,.062,rust)
    for(let j=-1;j<=1;j++){
      const L=.116+rand()*.31
      box(spar,'oak',X+.043*j,Y-.045,z-l+.192-L*.5,.031,.049,.12+L,j%2?0x835132:0x69432d,.13+(rand()-.5)*.342,.116*j)
    }
    if(i%4)box(spar,'slate',X,Y+.109,z+.051,(span-.421)/n-.009,.071,.576,0x675c56,.07)
  }
  // The damaged returns are built in load-bearing courses. Removing a
  // lower group releases the broken courses and splinters above.
  for(const a of [-1,1]){
    const X=x+a*(U-.227)
    for(let j=0;j<3;j++){
      const Z=z-.642-j*.385
      const courses=1+Math.floor((3-j)*(.481+.589*rand()))
      let prev=null
      for(let n=0;n<courses;n++){
        const y=-.013+n*.356
        const fragment=item('charredReturn31',X,y,Z,.365,.356,.374,'brick',prev,.531)
        for(let i=0;i<3;i++)box(fragment,'brick',X,y+.058+.118*i,Z,.363,.112,.371,brick[~~(5*rand())],.012,i*.018)
        prev=fragment
      }
    }
    scatter(k,X,z-.216,1.517,3.128,42)
  }
  art.shelters.push({beam,legs,bent,floors})
}
function dugout(k,x,z,l,turn=0){
  const {draw,box,rod,item,rand,art}=k
  const n=ceil(l/.82),w=l/n
  const at=(u,h,v=0)=>turn?[x+v,h,z+u]:[x+u,h,z+v]
  const dims=(u,h,v)=>turn?[v,h,u]:[u,h,v]
  const q=[]
  for(let j=0;j<n;j++){
    const a=(j+.5-n*.5)*w,y=.483+(j===n-1?.18:rand()*.647)
    const base=item('shutterBank31',...at(a,-.039),...dims(w-.008,y,.636),'brick',null,1.037)
    q.push(base)
    box(base,'brick',...at(a,y*.431),...dims(w-.011,y*.881,.488),0x764631)
    for(let i=-1;i<=1;i++)for(const s of [-1,1]){
      const U=a+.314*w*i,H0=y+rand()*.123
      box(base,'oak',...at(U,H0*.478,.253*s),w*.309,H0,.062,i%3?0x775035:0x876440,-.083*s,turn?H:0)
      for(let j=0;j<3;j++){
        const R=.083+rand()*.063
        draw(base,'chip','slate',...at(U,y-.074+.057*j,.14*s),R,R*.608,R*.961,0x938371,rand(),rand()*PI)
      }
    }
    for(const b of [-1,1]){
      const h=y*.323+(b>0?.196:0)
      box(base,'oak',...at(a,h,b*.304),...dims(w-.013,.061,.052),0x553628)
    }
  }
  return q
}
function litter(k,x,z,s=1){
  const {rand,draw,box}=k
  for(let i=0;i<22;i++){
    const X=x+.183*i*s+.513*rand(),Z=z+sin(.519*i)*.537+rand()*.779,h=.013+i*.0006
    const a=PI*rand()
    box(null,'paper',X,h,Z,.126,.007,.21,i%3?0xb9a579:0xb8ab9b,0,a)
    for(let j=-2;j<=2;j++)box(null,'oak',X+j*.016*cos(a),h+.006,Z-j*.016*sin(a),.003,.002,.117,0x644f36,0,a)
  }
}
export function rubble31(k){
  const {set,bank,draw}=k
  shopfront(k,-4.263,-18.276,4.756,'仁和藥鋪',3.588,-1)
  shopfront(k,12.27,-20.541,4.418,'書畫裝裱',3.975,1)
  dugout(k,5.958,-18.314,3.791,1)
  dugout(k,-14.287,-21.339,3.562,1)
  dugout(k,6.362,2.664,2.383,1)
  dugout(k,-6.432,3.471,2.846,1)
  set('shutter31',3.485,3.761,.167)
  set('shutter31',-4.58,-14.226,-.156,.962,0xceaa87)
  set('rickshaw30',-12.045,-20.588,-.227)
  set('cases29',-4.783,8.106,-.071,.926)
  set('ragfence30',4.341,-14.471,-.076)
  set('portage27',4.076,-18.031,-.143,.911)
  set('stockwheels29',12.368,-22.427,.223)
  set('books27',-12.018,-10.34,.039)
  set('woundcase27',-4.677,-7.254,-.032,.872)
  set('marline27',3.426,1.725,-.126)
  set('quiltload29',12.573,5.566,-.051)
  set('cot27',-13.929,5.826,-.388,.854)
  set('parasol30',4.216,-30.624,.051,.929,0x90735e)
  set('cases29',-4.372,-30.462,.242)
  bank(6.747,-15.337,true,1.766,.617,true)
  scatter(k,4.993,3.277,4.323,3.497,96)
  scatter(k,-4.412,2.936,3.876,2.679,71)
  scatter(k,4.117,-17.517,4.253,4.151,124)
  scatter(k,-4.269,-14.399,4.245,2.694,76)
  litter(k,1.449,3.541,1)
  litter(k,-1.442,-14.759,-1)
  litter(k,-9.538,-9.872,-1)
}
