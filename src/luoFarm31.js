import {straw29} from './straw29.js'
const {sin,cos,PI,ceil}=Math,H=PI*.5
const bark=0x6d4930,reeds=0xbd9a5f,iron=0x60544b

// A field lift left between strokes. The vanes sit partly inside the
// channel. Their drum, cradle and support feet have separate damage.
function lift31(k,x,z){
  const {item,art,draw,box,rod,rand}=k
  const R=1.362,Y=1.513,depth=.591
  const axle=item('paddyWheel31',x,Y-R-.081,z,2*R+.153,2*R+.155,.735)
  axle.shade27=[x,z,1.29,.397,.921,129,91,67]
  const pair=[]
  const contact=(a,r,v)=>[x+r*sin(a),Y+r*cos(a),z+v]
  const spokes=18
  for(const s of [-1,1]){
    const v=s*depth*.5
    for(let j=0;j<spokes;j++){
      const a=(j+.183)*PI*2/spokes,b=(j+1.183)*PI*2/spokes
      rod(axle,contact(a,.142,v*.604),contact(a,R,v),.044,'oak',j%4?0x93714b:bark,true)
      for(const r of [R,R-.244]){
        rod(axle,contact(a,r,v),contact(b,r,v),.053,'oak',bark,true)
        draw(axle,'tube','zinc',...contact(a,r,v+.039*s),.023,.082,.022,iron,H)
      }
      if(s>0){
        const w=.38+.039*rand()
        box(axle,'oak',...contact(a,R-.122,0),.048,w,depth-.043,j%3?0x775234:0x906e47,0,0,-a+.316)
        box(axle,'zinc',...contact(a,R+.04,0),.071,.032,depth+.026,0x706354,0,0,-a)
        if(j%3===0){
          const c=contact(a-.066,R-.097,0)
          draw(axle,'tube','oak',...c,.073,.388,.074,0x9e804f,H)
          for(const f of [-1,1])draw(axle,'rim','oak',c[0],c[1],c[2]+f*.129,.079,.079,.079,reeds)
        }
      }
    }
    draw(axle,'rim','zinc',x,Y,z+v,.239,.241,.176,iron)
    draw(axle,'tube','oak',x,Y,z+v,.247,.124,.247,0x815639,H)
    const U=z+.571*s
    const leg=item('waterStand31',x,-.066,U,1.472,1.833,.159,'oak')
    pair.push(leg);leg.pierLoad27={legs:pair,base:axle}
    box(leg,'oak',x,.063,U,1.479,.149,.172,bark)
    for(const d of [-1,1]){
      rod(leg,[x+.674*d,.134,U],[x+.062*d,Y+.14,U],.096,'oak',bark,true)
      draw(leg,'tube','steel',x+.626*d,.141,U+.108*s,.035,.101,.035,iron,H)
    }
    box(leg,'oak',x,Y-.101,U,.643,.147,.159,0x816242)
    box(leg,'zinc',x,Y+.122,U,.286,.133,.179,iron)
    for(let j=0;j<4;j++)draw(leg,'rim','oak',x,Y-.176-j*.034,U,.217+j*.009,.124,.174,reeds,H)
  }
  draw(axle,'tube','oak',x,Y,z,.107,1.666,.107,bark,H)
  draw(axle,'tube','steel',x,Y,z+.837,.119,.074,.119,iron,H)
  for(const a of [-1,1])box(axle,'oak',x+.132*a,Y+.152*a,z+.902,.081,.519,.091,bark,0,0,-.71)
  draw(axle,'tube','oak',x-.26,Y-.325,z+1.061,.047,.358,.047,0xa36f3e,H)
  const chute=item('riceTrough31',x-1.749,-.013,z+1.043,.592,1.081,2.542)
  for(let j=0;j<8;j++)box(chute,'oak',x-1.749,.594-.017*j,z+.31*j,.562,.107,.316,j%2?bark:0x735636,.051)
  for(const s of [-1,1]){
    const X=x-1.749+s*.261
    box(chute,'oak',X,.697,z+1.053,.054,.276,2.544,0x805734,.058)
    for(let j=0;j<3;j++)box(chute,'oak',X,.481,z+.174+j*.951,.076,.993,.093,bark)
  }
  box(chute,'ceramic',x-1.749,.63,z+1.083,.466,.019,2.54,0x6b715b,.056)
  art.lift={axle,pair,chute}
}
// A temporary rice rack has individual tied sheaves hung upside down.
// Unequal cut lengths and missing bundles frame sight lines between poles.
function rack31(k,x,z,w,h,axis=false){
  const {item,box,draw,rod,rand,site,art}=k
  const at=(u,y,v=0)=>axis?[x+v,y,z+u]:[x+u,y,z+v]
  const dim=(w,h,d)=>axis?[d,h,w]:[w,h,d]
  const mat=straw29(site)
  const top=item('paddyFlail31',x,h-.153,z,...dim(w,.201,.097),'oak',null,.73)
  const legs=[]
  for(const a of [-1,1]){
    const d=a*(w*.5-.127)
    const post=item('threshPost31',...at(d,-.04),...dim(.14,h-.116,.8))
    post.carries27=[top];legs.push(post)
    for(const b of [-1,1])rod(post,at(d,0,b*.343),at(d,h+.161,-b*.097),.049,'oak',bark)
    for(let i=0;i<5;i++)box(post,'oak',...at(d,h-.13+i*.023),...dim(.168,.02,.186),reeds)
  }
  rod(top,at(-w*.5,h-.047),at(w*.5,h-.047),.067,'oak',0x8e6b39)
  const n=ceil((w-.607)/.347)
  for(let i=0;i<n;i++){
    if(i===3||i===n-2&&n>6)continue
    const u=((i+.5)/n-.5)*(w-.555),fall=.576+rand()*.421
    const r=item('riceSheaf31',...at(u,h-fall-.174,.077),...dim(.246,fall,.307),'oak',top,.337)
    draw(r,'conic',mat,...at(u,h-.517*fall-.14,.067),.175,fall,.155,i%3?0xbd9758:0xd3ae69,0,axis?H:0,(rand()-.5)*.12)
    for(let j=0;j<4;j++)draw(r,'rim','oak',...at(u,h-.29-.024*j,.079),.129,.126,.145,bark,H)
    for(let j=0;j<13;j++){
      const f=(j-6)*.026,y=h-fall-.132-rand()*.163
      rod(r,at(u+f*.42,h-.227,.179),at(u+f,y,.183+rand()*.084),.009,'oak',j%3?reeds:0xc5ae69,true)
    }
    rod(r,at(u,h-.318,.111),at(u,h+.011,.031),.021,'oak',reeds)
  }
  art.fixtures.push({top,legs})
}
function scarecrow31(k,x,z){
  const {draw,item,box,rod,rand,site}=k
  const q=item('fieldWatch31',x,-.039,z,.616,2.341,.489)
  const mat=straw29(site)
  draw(q,'tube','oak',x,1.117,z,.046,2.297,.046,bark)
  box(q,'oak',x,1.646,z,1.913,.052,.071,0x725039,0,0,.094)
  draw(q,'conic',mat,x,1.118,z,.273,1.079,.235,0xcfb976)
  draw(q,'round',mat,x,1.909,z,.17,.223,.151,0xb78640)
  draw(q,'conic',mat,x,2.091,z,.373,.082,.369,0xcb9655,.107,.042,.176)
  draw(q,'conic',mat,x,2.169,z,.18,.122,.177,0xb18745,.107,.042,.176)
  for(let i=0;i<24;i++){
    const a=i*PI/12
    rod(q,[x+.132*sin(a),1.796,z+.136*cos(a)],[x+.34*sin(a),.357+rand()*.354,z+.327*cos(a)],.017,'oak',i%2?reeds:0x9e7945,true)
  }
  for(const b of [-1,1]){
    box(q,'linen',x+.517*b,1.567+.047*b,z,.664,.232,.189,0x687276,0,0,.11*b)
    for(let j=0;j<5;j++)box(q,'linen',x+b*(.723+j*.051),1.346+b*.072+rand()*.093,z+.038*cos(j),.064,.411,.031,0x747e80)
  }
  for(let j=0;j<5;j++)draw(q,'rim','oak',x,1.263+.022*j,z,.25,.25,.251,bark,H)
}
export function farm31(k){
  const {set,bank,mark}=k
  lift31(k,4.813,-13.907)
  rack31(k,4.233,4.121,4.077,2.265)
  rack31(k,-5.984,-1.827,4.384,1.876,true)
  rack31(k,-4.056,-19.259,4.376,2.013)
  rack31(k,12.055,-11.581,4.279,2.308)
  scarecrow31(k,-3.054,-4.51)
  scarecrow31(k,5.702,-19.61)
  set('teayoke30',-3.992,3.646,-.147)
  set('ricepannier29',4.615,5.471,.085,.907)
  set('hamper27',2.394,5.172,.228)
  set('stockwheels29',-3.964,8.137,.168)
  set('rakes28',6.594,-7.978,H,.855)
  set('wattle28',3.68,-4.106,-.083)
  set('barrow27',-4.121,-13.414,.377)
  set('wattle28',-5.981,-14.268,H,.845)
  set('paddy27',-5.281,-17.626,.067,.893)
  set('quiltload29',3.506,-18.383,.125)
  set('quaygrain30',12.459,-15.987,.37,.954)
  set('fuel28',-12.438,-9.003,-.043)
  set('rushbin29',-13.389,-11.924,-.118,.902)
  set('corncrib28',12.827,12.594,.146,.856)
  set('shock28',-12.718,13.362)
  set('casks27',12.684,-4.088,-.173)
  set('rakes28',12.664,-26.521,.123)
  bank(6.882,-17.941,true,3.186,.712)
  bank(-14.941,12.648,true,4.536,.793)
  bank(-5.971,10.341,true,3.556,.56)
  mark(-4.671,-11.268,2.143,3.735,48)
  mark(4.173,5.716,4.881,1.977,43)
}


