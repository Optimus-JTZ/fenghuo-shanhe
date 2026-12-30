import * as T from '../vendor/three.module.js'

// The outer row was formerly a set of intact boxes. Both the corner house and
// the damaged trading hall are built from open shells. The ragged masonry is
// extruded in sections so light can reach the rear walls through the holes.
export function createRuin(api){
  const {paper,material,mapOf,dapple,push,box,beam,rod,local,shadow,block,plaque,rubble,sack,pick,r,random,
    brick,plaster,earth,stone,wood,rolled,solid,jute,lens,glow,iron,granite,slate,sooted,debris,woodTones,
    rubbleGeo,square,orb,casement,arch,post,hoop,roundBox,wheel,rosette,finish}=api
  const pi=Math.PI,sin=Math.sin,cos=Math.cos
  const coal=[0x1c1b19,0x232424,0x33261c,0x302c26,0x2d2421],ash=[0x675950,0x746359,0x514b46,0x685747,0x4d4035]
  const clays=[0x9c5944,0xa16b57,0x835546,0x857467,0x94725b,0x907766]
  // Face and side polygons share continuous masonry UVs, at physical scale.
  function slab(mat,color,outline,z,depth=.32){
    const path=new T.Shape(outline.map(([x,y])=>new T.Vector2(x,y)))
    const geo=new T.ExtrudeGeometry(path,{depth,bevelEnabled:false})
    const uv=geo.attributes.uv
    for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i),uv.getY(i))
    push(geo,mat,color,0,0,z-depth,1,1,1)
  }
  function frayed(a,b,n,amp){
    const points=[],dx=b[0]-a[0],dy=b[1]-a[1],s=amp/Math.hypot(dx,dy)
    for(let i=0;i<n;i++){
      const t=i/n,d=i===0?0:r(-1,1)*s
      points.push([a[0]+t*dx-d*dy,a[1]+t*dy+d*dx])
    }
    return points
  }
  function fragments(outline,z,c=clays,amount=1){
    for(let i=1;i<outline.length;i++){
      const [x,y]=outline[i-1],[u,v]=outline[i]
      const num=Math.ceil(Math.hypot(u-x,v-y)*5*amount)
      for(let j=0;j<num;j++){
        const t=j/num
        box(stone,pick(c),x+t*(u-x),y+t*(v-y),z+r(-.18,.012),
          r(.127,.312),r(.078,.178),r(.112,.334),r(-.14,.16),r(-.13,.14),r(-.22,.28))
      }
    }
  }
  function masonry(outline,base,z,color,shattered=true){
    slab(brick,color,[...outline,[outline.at(-1)[0],base],[outline[0][0],base]],z)
    if(shattered)fragments(outline,z)
  }
  const soot=paper(512,512)
  for(let i=0;i<185;i++){
    const x=256+r(-120,120),y=r(60,485),size=r(30,114)
    const f=soot.createRadialGradient(x,y,1,x,y,size)
    f.addColorStop(0,'rgba(12,10,8,.35)');f.addColorStop(.56,'rgba(18,14,11,.126)');f.addColorStop(1,'rgba(26,19,16,0)')
    soot.fillStyle=f;soot.fillRect(x-size,y-size,size*2,size*2)
  }
  soot.globalCompositeOperation='destination-in'
  const fade=soot.createLinearGradient(0,0,0,512)
  fade.addColorStop(0,'#0000');fade.addColorStop(.56,'#000f');fade.addColorStop(1,'#0000')
  soot.fillStyle=fade;soot.fillRect(0,0,512,512)
  const scar=material(soot,null,{transparent:true,depthWrite:false})
  const smudge=(x,y,z,w,h,tilt=0)=>push(square,scar,0xffffff,x,y,z,w,h,1,0,0,tilt)
  const glass=new T.MeshStandardMaterial({color:0xc2ced2,roughness:.23,metalness:.41,vertexColors:true,side:T.DoubleSide})
  function window(x,y,z,w,h,broken=false){
    local(x,y,z,0,()=>{
      const shade=pick(coal)
      for(const s of [-1,1]){
        box(wood,shade,w*.49*s,0,0,.089,h,.136)
        box(wood,shade,0,h*.49*s,0,w,.082,.134)
      }
      for(let i=1;i<4;i++){
        const x=w*(i/4-.5)
        if(!broken||random()<.64)box(wood,shade,x,0,0,.041,h,.058)
        else box(wood,shade,x,h*.366,.079,.042,h*.26,.072,-.38,0,r(-.32,.34))
        box(wood,shade,0,h*(i/4-.5),0,w,.046,.064)
      }
      for(let j=0;j<4;j++)for(let i=0;i<4;i++){
        if(random()<(broken?.66:.1))continue
        const x=w*(i/4-.5)+.025,y=h*(j/4-.5)+.025,a=w/4-.05,b=h/4-.05
        const p=new T.Shape()
        p.moveTo(x,y);p.lineTo(x+a,y);p.lineTo(x+a,y+b)
        if(broken||random()<.31)p.lineTo(x+a*r(.1,.8),y+b*r(.16,.7))
        p.lineTo(x,y+b);p.closePath()
        push(new T.ShapeGeometry(p),glass,pick([0x454142,0x696659,0x383d3e,0x8e896f]),0,0,-.02,1,1,1)
      }
      box(stone,pick(ash),0,-h*.5-.073,.012,w+.273,.137,.451)
      for(const s of [-1,1])box(stone,pick(ash),s*w*.352,-h*.5-.218,-.018,.173,.225,.269)
    })
  }
  function frame(w,h,alt){
    // Smoke-blackened back rooms and patchy painted walls.
    box(brick,0x524c45,0,h*.5,-6.81,w,h,.382)
    for(let i=0;i<3;i++){
      const y=1.72+3.32*i
      box(plaster,pick([0x635c50,0x655348,0x867561]),0,y,-6.584,w-.46,3.12,.071)
      for(let s of [-1,1]){
        const u=s*w*.219
        box(solid,0x151414,u,y,-6.452,1.527,2.21,.134)
        for(const side of [-1,1])box(wood,0x4c3624,u+.767*side,y,-6.31,.093,2.382,.209)
        box(wood,0x503c2a,u,y+1.17,-6.32,1.749,.091,.193)
        if(i!==1)window(u,y,-6.24,1.5,2.29,true)
      }
      smudge(.38,y,-6.54,w*.64,3.22,-.18)
    }
    for(const side of [-1,1]){
      const u=(w*.5-.15)*side
      const deep=side===alt?2.6:.03
      box(brick,0x706257,u,h*.5-1,-3.44-deep*.5,.331,h-2,6.69-deep)
      for(let i=0;i<12;i++) {
        const t=i/12
        const a=(h-2)+2.5*sin(t*pi)+r(.174,.68)
        box(brick,pick(ash),u,(h-2+a)/2,-deep-t*(6.6-deep),.327,a-h+2,.567)
      }
      for(let j=0;j<3;j++){
        const y=3.407+j*3.343
        box(wood,pick(coal),u,y,-4.43,.331,.277,4.773)
        box(wood,pick(sooted),u,y-1.558,-4.287,.29,3.23,.273)
      }
    }
    for(let i=0;i<3;i++){
      const y=3.431+i*3.31
      box(wood,pick(coal),0,y,-4.83,w,.248,.284)
      box(wood,pick(coal),0,y-.14,-2.92,w-.22,.175,.242,0,0,.043*alt)
      for(let j=0;j<12;j++){
        const u=(j/11-.5)*(w-.16),t=.5+u*alt/w
        const len=6.76-t*r(.61,3.52)-.48*i
        const angle=t*t*r(-.066,.383)
        box(wood,pick(coal),u,y-.5*len*sin(angle),-6.607+len*.5,.151,.174,len,angle)
        if(random()<.52)box(wood,pick(coal),u,y-.26,-5.57,.086,1.83,.118,.691,0,.14*alt)
      }
      for(let j=0;j<17;j++){
        const u=(j/16-.5)*(w-.57),t=.5+u*alt/w
        const len=5.91-t*r(.72,4.039)-.72*i
        box(wood,pick(sooted),u,y+.086,-6.52+.5*len,w/17-.008,.061,len)
      }
      for(let s of [-1,1])box(wood,pick(coal),s*w*.177,y-1.67,-3.714,.193,3.42,.232)
    }
    // Bare roof purlins and the collar ties still standing after a fire.
    if(alt===-1){
      for(let j=0;j<6;j++){
        const z=-.46-j*1.08,top=r(11.328,12.08)
        beam(pick(coal),[-w*.51,h-.14,z],[w*.479,h-.225,z],.15,wood)
        beam(pick(coal),[-w*.508,h-.05,z],[.03,top,z],.196,wood)
        if(j<2||j===4)beam(pick(coal),[w*.514,h,z],[r(.07,.812),top,z],.148,wood)
        beam(pick(coal),[0,h-.17,z],[.03,top,z],.121,wood)
        if(j===2||j===3)beam(pick(coal),[0,h+.58,z],[alt*.68,h+2.074,z+r(-.84,.87)],.101,wood)
      }
      box(wood,pick(coal),-.124,h+1.313,-3.149,.189,.163,6.992,.108)
      for(let i=0;i<5;i++)box(wood,pick(coal),r(-2.21,2.82),h+1.155,-3.479,.078,.126,r(3,7.1),r(-.218,.269),r(-.17,.17))
    }else{
      // Fractured gable, with a chimney on one end and most of the opposite
      // slope missing. Roof battens project irregularly beyond the last tiles.
      for(let i=0;i<6;i++){
        const z=-.177-i*.97
        box(wood,pick(coal),-.951,h-.027+(.317*i),z,5.727,.149,.165)
        if(i%2===0)for(const s of [-1,1]){
          const x=s*2.321-.685
          beam(pick(coal),[x,6.738,z],[x-.11,h+.317*i,z],.208,wood)
          beam(pick(coal),[x,7.137,z],[x-1.923*s,h+.317*i,z],.172,wood)
        }
      }
      masonry([[-3.07,10.939],[-1.82,10.831],[-1.29,10.737],[-.976,10.289],[-.514,10.349],[.093,9.845],[.337,9.175],[.914,9.02],[1.125,8.61]],7.131,-3.161,0x635242)
      for(let j=0;j<17;j++){
        const x=-3.691+j*.371,len=j<9?4.78:r(2.74,3.86)
        box(wood,pick(coal),x,h+.784+(j>=9?-.337:0),-2.311,.121,.174,len,.414,j*.001,r(-.088,.073))
        if(j>=11)continue
        for(let i=0;i<12;i++){
          if(i<1+(j*.18)+r(-1.1,1.428)&&j>3)continue
          box(stone,pick(ash),x,h+.039+i*.164,-.234-i*.399,.376,.094,.441,.405)
        }
      }
      for(let j=0;j<9;j++)box(wood,pick(coal),1.763+r(-.53,.73),h+r(.39,.934),-2.734,r(2.57,4.99),.082,.117,.043,r(-.128,.22),r(-.747,.26))
      box(brick,0x624838,-2.84,h+1.434,-3.266,.682,3.824,.704)
      box(stone,0x918374,-2.84,h+3.347,-3.266,.793,.157,.826)
    }
  }
  function shopfront(w,alt){
    const wall=alt===1?0x9b7861:0x65605a
    for(let side of [-1,1]){
      const x=(w/2-.295)*side
      box(brick,wall,x,1.76,-.057,.562,3.53,.478)
      box(stone,0x514b42,x,.278,.102,.749,.56,.494)
      for(let y of [.58,2.816,3.128,3.51])box(stone,0xac9784,x,y,.183,.674,.12,.55)
      for(let j=0;j<9;j++)box(stone,0x866e54,x,1.193+.178*j,.237,.49,.117,.085)
    }
    box(wood,pick(coal),0,2.823,.018,w,.203,.37)
    box(wood,pick(coal),0,3.262,.012,w,.741,.286)
    for(let k=0;k<8;k++){
      const u=(k/7-.5)*(w-1.247)
      for(let i=0;i<3;i++){
        const width=(w-1.227)/21
        const x=u+(i-1)*width
        const t=alt*x
        if(t>1.2||random()<.13)continue
        const drop=t>.4?.58:0
        box(wood,pick(woodTones),x,1.342-drop,.046+drop*.481,width-.031,2.721-drop,.112,drop*-.52,0,r(-.03,.03))
        if(k===1||k===4)box(stone,pick(ash),x,2.182,.122,width-.067,.452,.04)
      }
    }
    box(wood,0x382a1e,-alt*.917,.965,.172,w*.615,.164,.084,0,0,-.214*alt)
    box(stone,0x726960,0,.082,.272,w,.158,1.07)
    if(alt===1){
      plaque('永順南貨店',-.55,3.113,.321,5.62,.741,false,-.086)
      plaque('雜貨',-2.791,4.451,.964,.84,2.814,true,.195,true)
      beam(0x403932,[-3.172,5.711,.191],[-3.172,5.609,1.144],.099,wood)
    }else{
      plaque('同興地貨行',.471,3.269,.262,5.519,.751,false,.039)
      // A once vertical shop plaque ripped loose from its lower mounting.
      local(-1.891,3.986,.942,.119,()=>plaque('同興地貨',0,0,0,.932,3.821,true,0,true),-.211,-.637)
      beam(0x282525,[-1.087,5.727,-.211],[-.808,5.572,.814],.059,wood)
    }
  }
  // Left corner, remaining window wall with a gaping diagonal tear.
  local(-19.55,0,-35.53,.019,()=>{
    const w=7.82
    frame(w,10.37,1)
    shopfront(w,1)
    box(stone,0xb3ac9f,-.273,3.654,.165,7.394,.164,.667)
    const edge=[[-3.94,4.45],[-1.34,4.32],[.82,4.19],[1.062,4.32],[2.38,3.98],[2.44,4.38],[3.87,3.76]]
    masonry(edge,3.688,.109,0x957564,true)
    for(let j=0;j<2;j++){
      const h=4.218+3.152*j
      for(const u of [-3.619,-1.307,1.061]){
        if(j===1&&u>0)continue
        const x=u+.037*j
        box(brick,0xa17765,x,h+1.122,.054,.559,2.639,.387)
        box(plaster,0xac9d89,x,h+1.133,.269,.454,2.518,.095)
        for(let v of [.069,.377,2.214])box(stone,0xa89f8f,x,h+v,.261,.601,.156,.259)
      }
      const xs=j===1?[-2.49]:[-2.49,-.129]
      for(let x of xs){
        window(x,h+1.016,.033,1.924,2.147,true)
        arch(x,h+2.147,.132,.971,.257,.365,0x9a866e,.159)
        for(const s of [-1,1])box(stone,0x8a8070,x+.914*s,h+1.071,.128,.116,2.163,.345)
        for(let n=0;n<5;n++){
          const a=n*pi/4
          box(brick,0x8f533f,x+.917*cos(a),h+2.242+.278*sin(a),.223,.327,.165,.226,0,0,.35*cos(a))
        }
      }
      const bank=j===1?-1.012:1.41
      box(brick,0x9f7565,(bank-3.922)*.5,h+2.717,.031,bank+3.922,.884,.517)
      box(stone,0x968a78,(bank-3.914)*.5,h+2.596,.239,bank+3.939,.103,.273)
    }
    const damage=[[1.327,6.922],[1.203,7.347],[.962,7.327],[.781,7.782],[.127,7.912],[-.202,8.181],[-.918,8.379]]
    slab(brick,0x8f5949,[...damage,[-1.306,8.396],[-1.306,6.731],[1.347,6.723]],.199,.436)
    fragments(damage,.178)
    masonry([[-3.91,11.103],[-3.56,11.429],[-2.25,11.883],[-1.59,11.67],[-1.398,11.123],[-.585,10.611],[-.174,10.049]],10.013,.182,0xac795b)
    box(stone,0x978b77,-2.544,10.349,.241,2.89,.213,.493)
    for(let i=0;i<13;i++)box(stone,0x746d63,-3.889+i*.219,10.109,.263,.153,.223,.211)
    for(let j=0;j<3;j++)box(brick,0x795143,-3.236+j*.322,11.243,.18,.222,1.592-.198*j,.267)
    // Timber gallery with a broken railing folded down into the shopfront.
    for(const [x,y,len,rot] of [[-2.38,3.873,3.212,.018],[.423,3.382,2.982,-.341]]){
      local(x,y,1.04,0,()=>{
        box(wood,0x534033,0,0,-.356,len,.151,.994)
        box(wood,0x342d28,0,.976,0,len,.093,.094)
        box(wood,0x392f27,0,.223,0,len,.075,.075)
        for(let i=0;i<len/.141;i++)box(rolled,0x4d4c42,-.5*len+.14*i,.587,0,.024,.751,.026,0,0,r(-.16,.18))
        for(let s of [-1,1])box(wood,0x3b3024,s*(len/2-.039),.423,0,.098,1.154,.105)
      },0,rot)
    }
    smudge(-.248,6.528,.399,4.39,5.011,.213)
    smudge(-3.053,9.911,.476,1.969,4.55,-.177)
  })
  // Right corner, a blast has removed most of the facade and floorboards.
  local(13.58,0,-35.504,-.038,()=>{
    const w=7.12
    frame(w,10.44,-1)
    shopfront(w,-1)
    box(stone,0x938a7f,0,3.631,.212,w+.132,.181,.574)
    masonry([[-3.45,3.988],[-3.173,4.703],[-2.82,4.686],[-2.245,4.237],[-1.712,3.898],[-.86,4.078],[1.98,4.244],[3.38,4.357]],3.707,.144,0x885d49)
    const right=[[-.95,4.78],[-.184,5.354],[.109,5.901],[.53,6.017],[.693,6.743],[1.111,6.786],[1.325,7.371],[1.809,7.787],[1.726,8.105],[2.411,8.232],[2.516,8.687],[3.287,9.14]]
    slab(brick,0x876459,[...right,[3.542,9.45],[3.542,3.787],[.02,3.827]],-.03,.39)
    fragments(right,.027)
    box(brick,0x967362,3.429,6.853,.085,.393,6.335,.377)
    for(const x of [-.484,2.998]){
      box(stone,0xa59882,x,5.478,.205,.28,3.732,.368)
      for(let i=0;i<9;i++)box(stone,0xb5ac97,x,4.266+i*.288,.328,.3,.122,.156)
    }
    box(stone,0x655f55,1.285,5.333,.117,2.958,2.364,.218)
    box(solid,0x242421,1.269,5.298,.251,2.854,2.132,.091)
    for(let s of [-1,1])window(1.269+s*.736,5.321,.301,1.417,2.126,true)
    for(let j=0;j<7;j++)box(wood,pick(sooted),-.381+j*.653,6.834,.059,.574,.246,1.119,r(-.253,.34),.065,r(-.471,.37))
    box(wood,0x372e28,1.916,7.063,.529,3.687,.119,.129,.05,.028,.074)
    box(wood,0x362b24,-1.324,6.474,1.136,3.927,.14,.162,-.286,.248,.371)
    box(wood,pick(sooted),-1.988,5.439,.76,.185,6.141,.201,.562,.118,-.351)
    for(let i=0;i<8;i++){
      const x=-2.598+i*.361
      beam(pick(ash),[x,6.9,-.91],[x+r(-.681,.497),r(5.37,6.77),r(.928,2.184)],.036,rolled,true)
    }
    // Slump of roof slates across the open shop, thick shattered edge.
    local(-2.177,2.034,1.746,-.16,()=>{
      for(let i=0;i<7;i++){
        const x=-1.23+i*.409
        box(wood,0x2f2b26,x,-.089,0,.143,.193,r(2.74,3.721))
        for(let j=0;j<9;j++)if(random()<.87)
          box(stone,pick([0x555049,0x45493f,0x625853]),x,.074+j*.008,-1.5+j*.36,.406,.082,.409,r(-.037,.062))
      }
      box(wood,0x372e25,0,-.127,-1.2,3.476,.177,.153)
    },.846,.211)
    // Remnant painted plaster and chimney against a broken party wall.
    masonry([[1.697,7.307],[1.842,8.802],[2.142,8.662],[2.216,9.315],[2.759,9.624],[2.863,10.333],[3.592,10.621]],7.069,.207,0x695749)
    box(brick,0x795b4c,3.043,9.973,-2.186,.822,5.741,.76)
    box(stone,0x68645e,3.043,12.834,-2.186,.991,.311,.934)
    for(let s of [-1,1])rod(stone,0x463928,3.043+s*.198,13.247,-2.186,.162,.689)
    smudge(2.62,7.451,.469,2.562,6.41,-.097)
  })
  finish()
  // A loose detritus apron slides away from each collapsed floor. The
  // displaced core and the fracture pieces are sampled from the same surface,
  // so the fragments sit on the banks instead of floating in midair.
  const core=new T.MeshStandardMaterial({map:earth.map,vertexColors:true,roughness:.93,normalMap:earth.normalMap})
  const slateChip=new T.CylinderGeometry(.113,.118,.311,6,1,true,-1.109,2.218)
  const knuckle=new T.IcosahedronGeometry(1,0)
  const rubblePile=(x,z,w,d,h,rot,count,scorched=false)=>{
    const a=cos(rot),b=sin(rot)
    const base=scorched?coal:ash
    const thickness=(u,v)=>{
      const l=(u+.021*sin(v*32))**2+(v+.087*cos(u*17))**2
      return Math.max(-.13,h*(.93-l*.98+.061*cos(v*21+u*9)+.044*sin(v*16-u*12)+.031*sin(v*34+u*41))-.04)
    }
    local(x,0,z,rot,()=>{
      const geo=new T.PlaneGeometry(2,2,25,16).rotateX(-pi*.5)
      const pp=geo.attributes.position,uv=geo.attributes.uv
      for(let i=0;i<pp.count;i++){
        const u=pp.getX(i),v=pp.getZ(i)
        pp.setXYZ(i,u*w,thickness(u,v),v*d)
        uv.setXY(i,u*w*.381,v*d*.381)
      }
      geo.computeVertexNormals()
      push(geo,core,scorched?0x504841:0x87857f,0,0,0,1,1,1)
      for(let i=0;i<count;i++){
        const angle=r(0,pi*2),q=Math.sqrt(random())*1.155
        const u=cos(angle)*q,v=sin(angle)*q
        const px=u*w,pz=v*d,s=r(.058,.199)*(1.361-q*.55)
        const y=Math.max(.008,thickness(u,v))
        const c=pick(scorched||random()<.42?base:clays)
        const rx=r(-.617,.83),yaw=r(-pi,pi),rz=r(-.34,.37)
        if(i%16===0){
          box(wood,pick(coal),px,y+s*.26,pz,s*r(3,7.12),s*.594,s*.873,rx,yaw,rz)
        }else if(i%7===0){
          push(slateChip,stone,pick(ash),px,y,pz,s*5.6,s*5.8,s*5.72,1.52+rx,yaw,rz)
        }else if(i%3===0){
          push(knuckle,stone,c,px,y,pz,1.45*s,s*.916,s,rx,yaw,rz)
        }else{
          box(stone,c,px,y,pz,1.808*s,s*.763,s*1.217,rx,yaw,rz)
        }
        if(q>.719&&i%3===0)shadow(x+a*px+b*pz,z+a*pz-b*px,s*1.95,s*1.66,.78)
      }
      // Fractured lintels protrude from the brickwork below half-buried rebar.
      for(let i=0;i<3;i++){
        const u=r(-.436,.428),v=r(-.39,.37),y=thickness(u,v)
        local(u*w,y,v*d,r(-.721,.714),()=>{
          const len=w*r(.461,.813)
          box(plaster,pick(scorched?ash:[0x978d7c,0xada495,0x8d877d]),0,0,0,len,.193,.314)
          for(let k=0;k<3;k++){
            const z=(k-1)*.097
            const p=[len*.53,.082,z],end=[len*.65,r(.092,.35),z-.012]
            beam(0x68462f,[len*.484,.021,z],p,.011,rolled,true)
            beam(0x68462f,p,end,.011,rolled,true)
            beam(0x68462f,end,[len*r(.687,.74),end[1]+r(-.191,.13),z+r(-.086,.127)],.011,rolled,true)
          }
        },r(-.257,.277),r(-.388,.31))
      }
    })
    shadow(x,z,w*1.37,d*1.35,.86)
  }
  for(const m of [
    [-12.46,-34.62,3.74,2.075,1.521,-.019,373,true],
    [-17.71,-34.844,2.295,1.976,.963,.216,196,false],
    [5.793,-34.923,3.28,2.359,1.536,-.116,311,true],
    [11.282,-34.692,3.338,2.372,2.244,.17,462,false],
    [-21.99,-11.152,1.787,3.453,1.871,.173,332,true],
    [22.155,-19.965,1.946,3.174,1.666,-.21,312,false],
    [-19.881,-17.452,1.172,1.761,.368,.123,112,true],
    [-12.404,-20.821,1.89,1.236,.729,-.44,133,false],
    [4.256,-17.989,2.072,1.322,.824,-.153,172,true],
    [11.713,-6.283,1.832,1.173,.643,.603,104,false],
    [-3.733,-6.123,1.576,.957,.494,-.457,89,false]
  ])rubblePile(...m)
  finish()
  // An exploded telegraph support sits at an angle near the camera. The
  // remaining wire drops into the street and coils around the broken foot.
  function cable(a,b,drop,wind,thickness=.018){
    let last=a
    const source=a[1]<1?'':a[0]<0?'pole6':'pole7',dest=b[1]<1?'':b[2]<-20?b[0]<0?'pole1':'pole4':b[0]>0?'pole5':''
    for(let j=1;j<=21;j++){
      const t=j/21,f=4*t*(1-t),p=[
        a[0]+(b[0]-a[0])*t+wind*f,
        Math.max(.058,a[1]+(b[1]-a[1])*t-drop*f),
        a[2]+(b[2]-a[2])*t+.136*f*sin(3*t+wind)]
      if(source)api.street.wire={a:source,b:dest,t0:(j-1)/21,t1:t,head:last,tail:p}
      beam(0x2a2825,last,p,thickness,solid)
      api.street.wire=null
      last=p
    }
  }
  const porcelain=new T.CylinderGeometry(.084,.101,.134,12)
  function spar(x,z,h,lean,yaw,snap){
    api.street.zone=x<0?'pole6':'pole7'
    local(x,0,z,yaw,()=>{
      const q=sin(lean),c=cos(lean)
      beam(0x392f29,[0,0,0],[-h*q,h*c,0],.168,wood,true)
      for(let i=0;i<3;i++)rod(rolled,iron,-q*(.32+i*.161),c*(.32+i*.161),0,.202,.064,0,0,lean)
      local(-q*h,c*h,0,0,()=>{
        for(const y of [-.411,-.97]){
          box(wood,0x453525,0,y,0,2.442,.115,.099)
          for(const s of [-1,1]){
            beam(0x362d26,[0,y-.384,.036],[s*.712,y-.049,.036],.054,wood)
            for(const u of [.5,1.03]){
              rod(rolled,iron,u*s,y+.194,0,.024,.266)
              push(porcelain,stone,pick([0x9e9c8d,0xc1bda9,0x9d9684]),u*s,y+.207,0,1,1,1)
              rod(stone,0xadaba4,u*s,y+.302,0,.076,.061)
            }
          }
        }
        if(snap)for(let i=0;i<6;i++)box(wood,pick(woodTones),r(-.104,.1),.058,r(-.114,.115),.044,r(.093,.371),.041,0,0,r(-.41,.45))
        rod(rolled,0x24231e,0,-1.546,0,.197,.067)
        // A bent enamel streetlamp and its half-open bell.
        beam(0x39372f,[0,-1.54,0],[1.518,-1.81,-.29],.049,rolled,true)
        beam(0x383828,[0,-2.12,0],[.911,-1.702,-.187],.029,rolled,true)
        beam(0x39372f,[1.518,-1.81,-.29],[1.551,-2.23,-.302],.044,rolled,true)
        push(new T.CylinderGeometry(.039,.299,.188,21),rolled,0x45453b,1.572,-2.255,-.305,1,1,1,.081,.1,.416)
        push(orb,lens,0x9b9689,1.609,-2.349,-.316,.106,.163,.106,.074,.1,.416)
      },0,lean)
    })
    shadow(x,z,.783,.725,.84);api.street.zone=''
    return (u,v)=>[x+(u*cos(lean)-v*sin(lean))*cos(yaw),v*cos(lean)+u*sin(lean),z-(u*cos(lean)-v*sin(lean))*sin(yaw)]
  }
  const postL=spar(-12.627,-14.48,7.366,-.123,.56,true)
  for(let k=0;k<3;k++){
    const u=[-1.04,-.5,.5][k]
    cable(postL(u,7.263),[-19.474+u,7.536,-21.192],.71+.22*k,.11)
    cable(postL(u,7.263),[-17.533+u,8.929,-1.2],.91+.18*k,.11,.015)
  }
  cable(postL(.52,6.699),[-10.211,.014,-10.89],3.49,.855)
  cable(postL(1.034,7.263),[-5.724,.014,-13.312],2.611,-.94)
  for(let k=0;k<3;k++)cable([-10.211,.016,-10.89],[-4.528,.046,-13.183],.066,r(-.86,.97),.014)
  // Timber knocked down across a pile near the right lane, bare conductors
  // tangled with the rim of the former wheel and a separated axle.
  const postR=spar(13.167,-19.132,4.132,.452,-.481,true)
  cable(postR(-.47,4.049),[18.997,6.921,-23.518],2.09,.19)
  cable(postR(1.01,4.049),[19.69,7.834,-4.69],1.527,.439)
  cable(postR(.482,3.458),[11.062,.034,-15.43],.814,1.117)
  local(11.942,.782,-6.093,.673,()=>{
    wheel(.161,-.139,.251,.559)
    rod(rolled,0x524332,.161,-.139,.512,.052,.991,pi*.5)
    for(let i=0;i<12;i++)box(wood,pick(woodTones),-.877+i*.173,-.073,-.534,.168,.093,1.317,r(-.018,.014))
    for(let s of [-1,1])box(wood,0x4d3c31,.358,.057,-.6+s*.624,3.041,.141,.108)
  },-.113,-.322)
  // Heaps breaking up the front picture plane. Low profiles leave all lanes
  // available even to prone infantry.
  rubblePile(4.02,-4.069,2.267,1.578,.841,.322,218,true)
  rubblePile(-11.416,-3.637,1.811,2.476,.691,-.166,158,false)
  rubblePile(-20.351,-25.682,1.736,1.204,.635,-.193,141,false)
  block(4.02,-4.069,4.268,2.599,.873)
  block(-11.416,-3.637,3.511,3.917,.717)
  block(-20.351,-25.682,2.982,2.193,.649)
  local(4.234,0,-4.241,.44,()=>{
    for(let i=0;i<8;i++){
      const v=r(-1.12,1.112)
      box(wood,pick(sooted),r(-.692,.862),.491,v,r(1.82,3.785),r(.052,.121),.11,r(-.036,.22),r(-.266,.118),r(-.472,.44))
    }
    plaque('新民貨棧',-.077,.681,.606,2.732,.527,false,-.328)
    for(const s of [-1,1])box(rolled,0x3e3832,.94*s,.662-.32*s,.699,.079,.585,.022,0,0,-.328)
  })
  // Shattered purlins, trusses, and a ripped off storefront canopy lean
  // against the fire-damaged ruins. Keep the street corner silhouette irregular.
  for(const [x,z,yaw,s] of [[-12.3,-35.51,0,-1],[6.1,-35.75,0,1],[-23.41,-11.59,pi/2,-1],[23.45,-19.14,-pi/2,1]]){
    local(x,0,z,yaw,()=>{
      for(let i=0;i<8;i++){
        const u=r(-2.822,2.669)
        const top=[u*.763+s*.81,r(4.563,7.065),r(-1.761,-.411)]
        beam(pick(coal),[u,r(.556,1.194),r(.241,1.491)],top,r(.089,.153),wood)
      }
      for(let side of [-1,1]){
        const x=side*2.827
        beam(0x443a2e,[x,6.529,-.225],[x-s*.942,7.557,-3.527],.167,wood)
        beam(0x33302a,[x,6.428,-.351],[side*.211,7.454,-1.63],.126,wood)
      }
      local(s*2.169,2.092,1.145,.15,()=>{
        for(let i=0;i<8;i++){
          box(wood,pick(coal),i*.247-.86,0,0,.223,.069,1.323)
          if(i%3)box(stone,pick(ash),i*.247-.86,.067,.017,.225,.024,1.239)
        }
        for(const v of [-.422,.416])box(wood,0x272325,.035,-.065,v,2.121,.073,.072)
      },.766,.58*s)
    })
  }
  // Corrugated timber shades, a sagging canvas, and broken shop fittings
  // interrupt the straight lines of the surviving rice merchant's facade.
  const canvas=new T.MeshStandardMaterial({map:jute.map,vertexColors:true,roughness:.88,side:T.DoubleSide})
  local(-5.47,0,-35.31,0,()=>{
    for(const s of [-1,1]){
      const x=1.501*s
      const n=s===1?17:9
      for(let i=0;i<n;i++){
        const a=r(-.57,.578),b=r(-.762,.774)
        slab(glass,pick([0x67818a,0x978878,0x4e4f48]),[[x+a,5.227+b],[x+a+.165,5.281+b],[x+a+.128,5.496+b]],.142+r(0,.016),.006)
      }
      const tilt=s===1?.176:-.641
      local(x+s*.79,5.29,.176,tilt,()=>{
        for(let i=0;i<17;i++)box(wood,pick([0x433629,0x4c473c,0x544338]),s*.259,i*.095-.754,0,.525,.072,.112,.517)
        for(const j of [-1,1]){
          box(wood,0x483526,.258*s,j*.84,0,.61,.082,.143)
          box(wood,0x45342d,(.258+j*.277)*s,0,0,.061,1.718,.124)
        }
      },s<0?.43:0,s<0?.37:0)
    }
    for(const s of [-1,1])beam(0x4f3e2a,[s*2.336,2.174,.117],[s*2.312,2.486,1.87],.079,wood)
    const w=4.881
    for(let i=0;i<12;i++){
      const geo=new T.PlaneGeometry(w/12,1.875,5,13)
      const vv=geo.attributes.position
      for(let j=0;j<vv.count;j++){
        const x=vv.getX(j)+w*((i+.5)/12-.5),q=.5-vv.getY(j)/1.875
        const rip=Math.max(0,1-(x-.793)**2)*q*q
        const tear=i===7||i===9?(.68+.228*sin(29*x))*rip:0
        const edge=Math.max(.0,(q-.827)*4.8)
        vv.setXYZ(j,x,2.779-.48*q+.044*cos(15*x)-.124*rip-.32*edge-tear,.232+Math.min(q,.834)*1.932-.181*rip)
      }
      geo.computeVertexNormals()
      push(geo,canvas,i%3===1?0x914334:0x9b9587,0,0,0,1,1,1)
    }
    smudge(-1.98,3.766,.416,2.42,2.872)
    for(let i=0;i<9;i++)box(wood,pick(sooted),-1.483+i*.142,.346,.764,.111,.073,1.113,-.521,r(-.078,.074))
    for(const s of [-1,1])box(wood,0x4e3931,-.941,.331+s*.133,.68+s*.219,1.391,.071,.114,-.52)
  })
  // Remains of a market stall: a leaning mast, broken platform, empty sacks
  // and a hand-painted timber sign resting near the rice truck.
  local(-4.682,0,-14.13,.36,()=>{
    beam(0x463a2a,[-.611,.021,0],[-.376,2.268,-.081],.083,wood,true)
    beam(0x5d4131,[-.381,2.112,-.072],[.869,1.638,.281],.075,wood)
    beam(0x574232,[.867,1.637,.28],[.599,.076,.661],.047,wood)
    for(let i=0;i<9;i++){
      const t=i/8
      box(wood,pick(woodTones),.022+t*.74,.361-t*.091,.491-t*.819,1.539,.078,.117,.079,.694,-.267)
    }
    for(let i=0;i<4;i++){
      sack(.361+i*.17,.137+i*.089,-.681+i*.037,.756,.209,.521,-.33+i*.291)
    }
    const geo=new T.PlaneGeometry(1.168,.915,24,15),vv=geo.attributes.position
    for(let i=0;i<vv.count;i++){
      const u=vv.getX(i)+.557,v=vv.getY(i)+.459
      const droop=Math.max(0,1.-v)*Math.max(0,1.19-u)
      vv.setXYZ(i,-.302+.973*u,1.921-.388*u+.249*v-.456*droop-.149*sin(u*3.1)-.031*cos(u*28),v-.981+.261*u)
    }
    geo.computeVertexNormals();push(geo,canvas,0x8a6b49,0,0,0,1,1,1)
    plaque('米',-.231,.35,.761,.556,.569,true,.428)
  })
  shadow(-4.618,-14.072,1.742,1.939,.846)
  block(-4.557,-14.497,1.145,.529,.542)
  // Fallen brickwork is also scattered along the arc of the corner shop,
  // not exclusively in isolated circular mounds.
  for(const [x,z,w,d,n] of [[-4.58,-14.324,1.881,2.31,82],[-.96,-11.63,1.98,.488,49],
    [-10.567,-8.182,1.297,2.215,113],[11.56,-12.098,.812,2.177,66],[12.64,-21.168,1.106,2.271,72],
    [-5.776,-31.423,1.472,1.873,102],[2.547,-27.149,1.05,1.991,82],[-6.04,-22.581,1.167,2.71,69],
    [1.925,-8.471,.728,1.421,46],[5.812,-12.63,1.673,1.32,67],[-2.297,-17.056,1.107,.683,43]]){
    for(let i=0;i<n;i++){
      const angle=r(0,2*pi),rad=Math.sqrt(random()),s=r(.035,.127)
      const u=x+cos(angle)*w*rad,v=z+sin(angle)*d*rad+.612*sin(u*1.6)
      if(i%4===0)box(stone,pick(clays),u,.031,v,s*1.943,s*.822,s*1.124,r(-.428,.518),r(-1.973,1.992),r(-.077,.097))
      else if(i%13===0)box(wood,pick(sooted),u,.049,v,s*6.268,.058,.094,r(-.09,.09),r(-1.171,1.211),r(-.142,.147))
      else push(knuckle,stone,pick(ash),u,.031,v,s,s*.774,s*1.216,r(-.193,.254),r(-pi,pi))
      shadow(u,v,s*2.19,s*2.01,.842)
    }
  }
  // Ripped-off pieces of guttering and louvres at the edges of the lane.
  for(const s of [-1,1]){
    const x=s*20.62
    for(let j=0;j<9;j++){
      const z=-4.713-j*3.14
      box(wood,pick(sooted),x+s*r(.118,.69),.171,z,r(.086,.19),.154,r(1.142,2.413),r(-.111,.384),r(-.419,.477))
      if(j%2===0)rod(rolled,0x655245,x,.109,z,.093,r(1.023,2.541),1.512,.348*s)
    }
  }
  finish()
}

