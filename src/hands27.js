import * as T from '../vendor/three.module.js'
const {sin,cos,max,min,PI}=Math
const props=new Map()
const wood=0x93673e,oak=0x5b3f28,linen=0xc9bf9d,strap=0x68462c,iron=0x484642,brass=0xab8d56
function shape(kind,Part){
  if(props.has(kind))return props.get(kind)
  const b=new Part(true)
  if(kind==='book'){
    b.box(0x6b4c33,0,0,0,.33,.019,.253,null,.06)
    b.box(0x414f5b,.023,.009,0,.263,.021,.227,null,.063)
    for(let i=0;i<6;i++)b.box(i===5?0xcabc9a:0xb3a78b,.019,.016+i*.001,0,.249,.003,.212,[0,.006*i,0])
    b.box(0x523925,-.119,.022,0,.016,.007,.231)
    for(let i=0;i<8;i++){
      const x=-.09+.03*i
      b.box(0x995f43,x,.0237,-.003,.00123,.001,.197)
      for(let j=0;j<5+i%4;j++){
        b.box(0x504432,x+.011,.024,.08-j*.022,.012,.0015,.0019,[0,-.128*j,0])
        b.box(0x504432,x+.01,.024,.077-j*.022,.002,.0014,.011,[0,.211*i,0])
      }
    }
    b.box(0x803c2b,.121,.0247,-.051,.028,.001,.031,[0,.156,0])
    b.box(0xb8896a,.121,.0255,-.051,.021,.0009,.027,[0,.156,0])
    b.box(0x873c20,.121,.026,-.051,.013,.0009,.018,[0,.156,0])
  }else if(kind==='pencil'){
    b.line(0x634619,[0,0,0],[0,.144,0],.0042)
    b.loft(0xe0b779,[0,0,0],[[0,.001,.001],[.017,.0048,.0048]],12)
    b.line(0x2d2924,[0,-.002,0],[0,.001,0],.0013)
  }else if(kind==='bundle'){
    for(let k=0;k<3;k++){
      const c=new T.Color(k===2?0x7c827b:k===1?0xc0ae90:0x958366)
      b.patch(56,17,(u,v)=>{
        const a=u*PI*2,t=v*2-1
        const shape=1-.36*Math.pow(t,8),wave=.004*sin(18*a+k*5+3*v)
        const w=shape*(.19+wave),d=shape*(.122+wave)
        const x=w*Math.sign(sin(a))*Math.pow(Math.abs(sin(a)),.421),z=d*Math.sign(cos(a))*Math.pow(Math.abs(cos(a)),.39)
        const shade=.714+.197*v+wave*22
        return [x,(k-1)*.058+t*.04+wave,z,c.r*shade,c.g*shade,c.b*shade]
      })
      b.oval(k===2?0x757e70:0xb6a788,0,(k-1)*.058,0,.156,.048,.104,null,26)
    }
    for(const x of [-.114,.114]){
      for(const z of [-.117,.117])b.box(strap,x,.0,z,.027,.187,.014,null,.12)
      for(const y of [-.099,.099])b.box(strap,x,y,0,.027,.014,.227,null,.12)
      b.box(brass,x,.012,.128,.037,.041,.009,null,.13)
      b.box(oak,x,.013,.133,.023,.022,.006,null,.08)
    }
  }else if(kind==='flask'){
    b.loft(0x505741,[0,0,0],[[-.273,.075,.067,0,.61],[-.256,.105,.091],[-.119,.113,.092],[-.085,.111,.092],[-.059,.033,.033],[-.028,.031,.035]],26)
    for(const y of [-.248,-.113])b.loft(iron,[0,y,0],[[-.009,.112,.096],[.009,.111,.097]],24)
    b.oval(0xaa8756,0,-.034,0,.035,.025,.036)
    for(let j=0;j<19;j++){
      const p=t=>[.089*cos(PI*t),-.097+.102*sin(PI*t),0]
      b.line(strap,p(j/19),p((j+1)/19),.009)
    }
    b.strap(0x867053,[[0,-.096,.095],[0,-.191,.094],[0,-.256,.082],[0,-.275,.021],[0,-.275,-.068],[0,-.155,-.094],[0,-.078,-.084]],.036,.008)
  }else{
    b.box(oak,0,.0,0,.481,.254,.267,null,.058)
    for(let j=0;j<4;j++){
      const x=(j-1.5)*.121
      b.box(j%2?wood:0x84603c,x,.128,0,.12,.018,.274,null,.043)
      for(const s of [-1,1])b.box(j%2?0x7f5434:wood,x,0,s*.135,.119,.238,.018,null,.044)
    }
    for(const s of [-1,1]){
      for(const f of [-1,1]){
        b.box(iron,s*.177,0,f*.146,.024,.264,.009)
        b.box(0x705031,0,s*.104,.151*f,.497,.05,.013)
        for(const a of [-1,1])b.oval(brass,a*.174,s*.103,.159*f,.005,.005,.003)
      }
      b.box(iron,s*.177,.141,0,.024,.009,.302)
      b.box(iron,.241*s,.032,0,.013,.084,.147)
      b.line(wood,[.26*s,.052,.065],[.26*s,.052,-.069],.015)
      for(const a of [-1,1])b.box(brass,.252*s,.051,.065*a,.032,.024,.022,null,.131)
    }
  }
  const g=b.finish();props.set(kind,g);return g
}
export function workKit27(body,Part,mat){
  const prop=new T.Mesh(shape('book',Part),mat),pen=new T.Mesh(shape('pencil',Part),mat)
  prop.name='手边 · 搬运';pen.name='手边 · 木铅笔'
  prop.castShadow=prop.receiveShadow=pen.castShadow=pen.receiveShadow=true
  body.add(prop,pen);prop.visible=pen.visible=false
  const p=new T.Vector3(),up=new T.Vector3(0,1,0)
  let data=null
  function place(q,time){
    data=q
    if(!q||q.kind==='watch'||q.kind==='orderly'||q.kind==='sentry'){prop.visible=pen.visible=false;return}
    const kind=q.kind
    prop.visible=true;pen.visible=kind==='book'
    prop.geometry=shape(kind,Part)
    const wave=q.phase,lean=q.shield,drift=.012*sin(wave*1.73)
    if(kind==='book'){
      prop.position.set(.018+drift,.241+.017*cos(wave)-.063*lean,.313-.031*lean)
      prop.rotation.set(-.311-.062*sin(wave*.86),-.12+.047*cos(wave),-.016+.027*sin(wave*.513))
      const f=(wave*.53)%1
      pen.position.set(.078-.154*f,.026,.067-.132*((wave*1.744)%1))
      pen.position.applyQuaternion(prop.quaternion).add(prop.position)
      pen.quaternion.setFromUnitVectors(up,p.set(-.464+.04*cos(wave),.881,.216).normalize())
    }else if(kind==='flask'){
      prop.position.set(-.278+.03*lean,-.007+.049*sin(wave*1.123)+.23*lean,.108+.066*sin(wave)+.069*lean)
      prop.rotation.set(.078*sin(wave),.441,.057*cos(wave))
    }else{
      prop.position.set(drift,.168+.016*cos(wave)+.057*lean,kind==='case'?.352:.326)
      prop.rotation.set(.037*sin(wave),.053*sin(wave*.676),.018*cos(wave*1.638))
    }
  }
  function pose(s,hand,out,pole){
    const {kind,phase:t,shield:q,look}=data
    const v=s>0,roll=.018*cos(t*1.139)
    pole.set(s*.622,-.633,-.34)
    if(kind==='book'){
      if(v){
        out.set(.158,.001,.025).applyQuaternion(prop.quaternion).add(prop.position)
        hand.rotation.set(.419,-.74,.873,'YXZ')
      }else{
        out.set(-.058,.059,.022).add(pen.position)
        hand.rotation.set(.29,.392,-.893,'YXZ')
      }
    }else if(kind==='flask'){
      if(v){out.set(.181,.143+roll,.243);hand.rotation.set(.49,-.536,.673)}
      else{out.copy(prop.position);hand.rotation.set(.89,.119,-.016)}
    }else if(kind==='bundle'||kind==='case'){
      const box=kind==='case'
      out.set(s*(box?.278:.197),box?.019:-.058,.011).applyQuaternion(prop.quaternion).add(prop.position)
      hand.rotation.set(.209,-s*.519,.947*s,'YXZ')
    }else{
      const arc=.5+.5*sin(t)
      out.set(s*(.205-.087*arc),.171+.053*arc+roll+.07*s*sin(t),.321+.077*arc)
      hand.rotation.set(.33+.2*arc,-s*.279,.894*s,'YXZ')
      if(kind==='watch'&&v){
        out.lerp(p.set(.138,.496,.162),look)
        pole.y+=.376*look
      }
    }
    if(q>.01&&(kind==='orderly'||kind==='watch'||kind==='flask'&&v)){
      out.lerp(p.set(.123*s,.507,.14),q)
      pole.y+=.306*q
      hand.rotation.x-=q*.782
    }
    hand.position.copy(out)
    if(hand.morphTargetInfluences){
      hand.morphTargetInfluences[0]=kind==='book'&&!v?.61:.26
      hand.morphTargetInfluences[1]=kind==='case'?.27:.49
      if(hand.morphTargetInfluences.length>2)hand.morphTargetInfluences[2]=0
    }
  }
  return {place,pose}
}
