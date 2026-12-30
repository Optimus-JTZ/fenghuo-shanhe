import * as T from '../vendor/three.module.js'

export function blastDistrict(api){
  const {paper,material,mapOf,dapple,push,box,beam,rod,local,shadow,block,plaque,sack,pick,r,random,
    brick,plaster,earth,stone,wood,rolled,solid,jute,lens,glow,iron,granite,slate,sooted,debris,woodTones,
    rubbleGeo,square,orb,casement,arch,post,hoop,roundBox,wheel,rosette,finish,district}=api
  const {sin,cos,PI,atan2,hypot}=Math
  const soot=[0x221f1c,0x2c2a25,0x2f2b27,0x272624,0x332a26]
  const brickDust=[0x7d4e3e,0x754b38,0x6a594c,0x975b48,0x6e4b3f,0x665950,0x705744]
  const lime=[0x968570,0x938675,0xa69a85,0xb6ab96,0x847669]
  const patina=[0x5b4c42,0x303236,0x463a35,0x42312a]
  function paintOn(stamp){
    const ctx=paper(512,512)
    stamp(ctx)
    return material(ctx,null,{transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2})
  }
  const wash=paintOn(ctx=>{
    for(let j=0;j<465;j++){
      const x=r(7,505), y=r(-74,109), w=r(.8,14),d=r(1,437)
      const q=ctx.createLinearGradient(x,y,x,y+d)
      q.addColorStop(0,'rgba(14,10,9,.61)')
      q.addColorStop(1,'rgba(21,15,13,0)')
      ctx.fillStyle=q;ctx.fillRect(x,y,w,d)
    }
  })
  const cinders=paintOn(ctx=>{
    for(let i=0;i<450;i++){
      const a=r(0,PI*2),d=r(2,177),rad=r(4,79),x=256+cos(a)*d,y=256+sin(a)*d
      const q=ctx.createRadialGradient(x,y,.5,x,y,rad)
      q.addColorStop(0,'rgba(16,12,9,.39)');q.addColorStop(1,'rgba(18,13,12,0)')
      ctx.fillStyle=q;ctx.fillRect(x-rad,y-rad,rad*2,rad*2)
    }
  })
  function facade(mat,c,poly,z,depth=.32){
    const g=new T.ExtrudeGeometry(new T.Shape(poly.map(([x,y])=>new T.Vector2(x,y))),{depth,bevelEnabled:false})
    push(g,mat,c,0,0,z-depth,1,1,1)
  }
  function brokenEdge(start,end,n,spread=.24){
    const edge=[]
    for(let i=0;i<=n;i++){
      const t=i/n
      const y=start[1]+(end[1]-start[1])*t
      const x=start[0]+(end[0]-start[0])*t
      edge.push(i===0||i===n?[x,y]:[x+r(-spread,spread),y+r(-spread,spread)])
    }
    return edge
  }
  function masonry(points,z){
    for(let i=1;i<points.length;i++){
      const a=points[i-1],b=points[i]
      const n=Math.ceil(hypot(a[0]-b[0],a[1]-b[1])*5)
      for(let j=0;j<n;j++){
        const t=j/n,x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t
        box(stone,pick(brickDust),x,y,z-r(0,.21),r(.14,.298),r(.072,.139),r(.182,.395),r(-.21,.11),r(-.263,.212),r(-.22,.22))
      }
    }
  }
  function slack(a,b,fall,size=.015,wind=0,ends=null){
    let last=a
    for(let i=1;i<=21;i++){
      const f=i/21,k=f*(1-f)*4
      const p=[a[0]+(b[0]-a[0])*f+wind*k,a[1]+(b[1]-a[1])*f-fall*k,a[2]+(b[2]-a[2])*f+.095*k]
      if(ends)api.street.wire={a:ends[0],b:ends[1],t0:(i-1)/21,t1:f,head:last,tail:p}
      beam(0x231f1b,last,p,size,solid);last=p
      api.street.wire=null
    }
  }
  // Built-up riveted I-sections rather than one solid cuboid. Their broken
  // flange ends and sheared plates catch the late afternoon light differently.
  function member(a,b,depth=.235,web=.16){
    const D=new T.Vector3(...b).sub(new T.Vector3(...a)),L=D.length(),yaw=atan2(D.x,D.z)
    const mid=a.map((v,j)=>(v+b[j])/2)
    local(...mid,yaw,()=>{
      box(rolled,pick(patina),0,0,0,.031,depth,L)
      for(const s of [-1,1]){
        box(rolled,pick(patina),0,s*depth*.5,0,web,.021,L)
        for(const e of [-1,1]){
          box(rolled,pick(patina),e*.028,0,s*(L*.5-.157),.042,depth,.259)
          for(const j of [-1,1])rod(rolled,0x7a6b55,e*.043,j*depth*.26,s*(L*.5-.158),.022,.054,0,0,PI/2)
        }
      }
    },-atan2(D.y,hypot(D.x,D.z)))
  }
  const smokedGlass=new T.MeshStandardMaterial({color:0x9ca5a0,vertexColors:true,roughness:.32,metalness:.62})
  const frame=(x,y,z,w,h,broken=true)=>{
    box(solid,0x171719,x,y,z-.78,w+.17,h+.09,.048)
    for(const s of [-1,1]){
      box(wood,0x362e26,x+w*.502*s,y,z-.173,.092,h,.31)
      box(wood,0x342a21,x,y+h*.503*s,z-.076,w+.02,.098,.131)
      box(stone,pick(lime),x,y+h*.553*s,z+.068,w+.41,s<0?.19:.153,.394)
    }
    for(let i=0;i<4;i++){
      const u=x+w*((i+.5)/4-.5)
      if(i)box(rolled,iron,u-w/8,y,z-.059,.04,h,.068)
      for(let k=0;k<4;k++){
        const v=y+h*((k+.5)/4-.5)
        if(k)box(rolled,iron,u,v-h/8,z-.06,w*.25,.034,.066)
        if(!broken||random()<.41){
          const c=pick([0x414748,0x737470,0x615b50,0x5d5a54])
          box(smokedGlass,c,u,v,z-.085,w*.25-.043,h*.25-.039,.018)
        }else if(random()<.71){
          const dy=h*.114,dx=w*.118
          facade(smokedGlass,0x817869,[[u-dx,v-dy],[u-dx,v+dy],[u-dx*.4,v-dy*.65],[u+dx*.72,v-dy]],z-.077,.015)
        }
      }
    }
  }
  // A five-storey shophouse reached by the lane: three floor plates have
  // slumped into the courtyard, revealing braces, joists and the burnt rooms.
  // All walking lanes end in front of this independent rear block.
  local(12.64,0,-36.02,-.044,()=>{
    for(const s of [-1,1]){
      box(brick,0x745b48,s*6.563,s===1?6.52:3.94,-4.44,.441,s===1?13.04:7.88,8.71)
      for(let i=0;i<5;i++)box(stone,pick(lime),s*6.571,3.171*i+.08,-4.44,.543,.212,8.8)
    }
    box(brick,0x4e3f36,.1,7.242,-8.77,13.32,14.484,.438)
    for(let row=0;row<4;row++){
      const y=4.67+3.21*row
      for(let col=0;col<5;col++)frame((col-2)*2.48,y,-8.51,1.486,1.894)
      box(brick,0x584440,0,y+1.398,-8.42,13.239,.418,.41)
    }
    for(const x of [-6.516,-3.508,-.257,2.933,6.496]){
      const levels=x===-6.516?3:x===-3.508?4:5
      for(const z of [-7.85,-3.84]){
        box(plaster,pick(lime),x,levels*1.57,z,.412,levels*3.14,.418)
        for(let k=1;k<=levels;k++){
          box(stone,0x8b7766,x,k*3.13-.117,z,.72,.319,.72)
          if(k>2)box(stone,0x8c7663,x,k*3.13-.38,z,.541,.189,.547)
        }
      }
    }
    for(let k=2;k<=5;k++){
      const y=k*3.15
      const z=-3.67
      const end=[0,0,-6.58,-4.13,-2.82,-.54][k]
      const slabHalf=(6.6-end)*.5
      box(stone,0x796451,end+slabHalf,y-.103,-5.94,slabHalf*2,.233,4.318)
      box(rolled,0x524537,end+slabHalf,y-.283,z,slabHalf*2,.231,.181)
      for(let i=0;i<13;i++){
        const u=end+i*(6.6-end)/13
        const l=r(2.34,4.01)*Math.min(1,.17+(u-end)*.393)
        box(wood,pick(soot),u,y-.174,z+l*.5,.111,.226,l)
        const length=l*.61
        box(stone,pick(lime),u,y+.018,z+length*.5,.478,.099,length)
        if(i%2)beam(0x4d392b,[u,y-.134,z+l-.124],[u+r(-.281,.228),y-r(.44,1.32),z+l+.124],.031,rolled,true)
      }
    }
    // Surviving bays have inset industrial windows and profiled stone pilasters.
    for(let i=0;i<3;i++){
      const x=5.516-i*2.364
      const base=i===0?6.42:9.56
      box(brick,pick(lime),x,(15.71+base)*.5,-.54,2.38,15.71-base,.54)
      for(let k=i===0?2:3;k<5;k++){
        const y=k*3.15
        if(i===2&&k===4)continue
        frame(x,y+1.54,.011,1.543,1.831,i>0||k<4)
        box(stone,0x84735e,x,y+.006,-.014,2.37,.246,.454)
        push(square,wash,0xffffff,x,y+.211,.196,2.094,.925,1)
      }
      for(const s of [-1,1]){
        box(plaster,0xafa08e,x+1.146*s,(15.74+base)*.5,.041,.267,15.74-base,.419)
        for(const y of [15.434,15.55,15.708,15.869])box(stone,0xa79680,x,y,.149,2.432,.123,.604)
      }
      if(i<2){
        box(brick,0x9c6953,x,16.121,-.133,2.373,.794,.38)
        box(stone,0x9e9075,x,16.519,-.102,2.405,.111,.499)
        for(const s of [-1,1])box(plaster,0x908475,x+1.089*s,16.168,.014,.266,.987,.452)
      }
    }
    const torn=brokenEdge([.221,15.618],[-1.32,12.51],17,.193)
    torn.push(...brokenEdge([-1.32,12.51],[-.542,9.36],17,.183))
    facade(brick,0x765541,[...torn,[.569,9.312],[.569,15.698]],.197,.416)
    masonry(torn,.19)
    const rear=brokenEdge([-6.77,8.19],[-3.36,12.78],21,.401)
    rear.push(...brokenEdge([-3.36,12.78],[-.328,15.163],21,.341))
    facade(brick,0x634539,[...rear,[.117,6.391],[-6.77,6.39]],-5.492,.391);masonry(rear,-5.48)
    for(let i=0;i<13;i++){
      const x=-4.31+i*.323
      const drop=i%4===1?2.218:r(.61,1.094)
      const a=[x,13.9+x*.842,-5.593],b=[x+.224,12.78+x*.79,-2.824],c=[x-.517,b[1]-drop,-.385]
      beam(pick(soot),a,b,.137,wood);beam(pick(soot),b,c,.113,wood)
    }
    for(let i=0;i<3;i++){
      const a=[-.233,15.644-3.19*i,-.092],b=[-6.9-.38*i,10.93-3.017*i,2.181+i*.412]
      member(a,b,.318,.245)
      for(let j=1;j<15;j++){
        const t=j/15
        const u=a.map((x,k)=>x+(b[k]-x)*t)
        const length=r(.396,1.037)
        beam(pick(soot),u,[u[0]-.4,u[1]-length*.77,u[2]+length],r(.057,.108),wood)
        if(random()<.5)beam(0x695143,u,[u[0]+.287,u[1]-.477,u[2]+.872],.028,rolled)
      }
    }
    // Broken roof cornice and burnt latticework.
    for(let i=0;i<5;i++){
      const z=-.72-i*1.61
      beam(0x3e3028,[.071,15.56,z],[2.972,17.292,z],.157,wood)
      beam(0x49352b,[2.972,17.292,z],[6.397,15.56,z],.157,wood)
      if(i>1)box(stone,0x514943,4.746,16.487,z,4.172,.167,1.619,0,0,-.469)
      beam(0x3e3126,[.071,15.55,z],[6.41,15.55,z],.153,wood)
      beam(0x2b251e,[2.972,17.292,z],[2.972,15.53,z],.14,wood)
      if(i<3)beam(0x332d29,[2.972,17.292,z],[-.323,15.67,z+.751],.087,wood)
    }
    box(wood,0x282728,2.972,17.304,-4.183,.223,.188,7.519)
    // Projecting sign lies against its surviving wrought bracket.
    member([2.163,14.64,.11],[2.163,14.64,2.717],.148,.109)
    beam(iron,[2.163,13.161,.154],[2.163,14.614,2.252],.079,rolled)
    for(const s of [-1,1]){
      beam(0x343331,[2.163,14.644,2.4],[2.163+s*.61,14.095,2.391],.049,rolled)
    }
    api.detachable('press',()=>local(1.961,10.081,2.427,.167,()=>{
      plaque('華文印刷所',0,0,0,1.328,8.137,true,0,true)
      for(let s of [-1,1]){
        box(rolled,0x847965,s*.672,0,.135,.061,8.21,.108)
        for(let i=0;i<21;i++)rod(rolled,0xafa184,s*.672,-3.902+i*.388,.198,.033,.031,PI/2)
      }
    },.054,-.053))
    push(square,cinders,0xffffff,1.382,12.471,.46,2.391,6.426,1)
    slack([2.177,14.58,2.347],[-6.189,7.339,1.675],3.7,.031,.11)
    slack([.01,15.71,-.164],[-5.851,7.447,1.749],2.6,.022)
    slack([2.179,14.596,2.414],[2.281,8.343,.23],1.41,.037,.68)
  })
  finish()

  // A market loading-bay roof, torn free of its concrete plinth. Bent steel
  // and perforated purlins hang at the margins of the second-storey view.
  const corrosion=new T.MeshStandardMaterial({map:plaster.map,roughness:.72,metalness:.39,normalMap:plaster.normalMap,vertexColors:true})
  corrosion.userData.tileSize=1.117
  function conduit(knots,rad,color){
    const curve=new T.CatmullRomCurve3(knots.map(a=>new T.Vector3(...a)),false,'centripetal')
    const g=new T.TubeGeometry(curve,21,rad,9,false)
    push(g,rolled,color,0,0,0,1,1,1)
  }
  function roofCladding(x,y,z,w,d,yaw,pitch,twist,seed){
    const n=Math.max(25,Math.round(w*46)),rows=13
    const sheet=new T.PlaneGeometry(w,d,n,rows).rotateX(-PI/2)
    const p=sheet.attributes.position
    for(let i=0;i<p.count;i++){
      const u=p.getX(i),v=p.getZ(i),q=u/w+.5,t=v/d+.5
      const bend=t*t,fray=t>.99?r(-.156,.076):0
      const rib=.019*cos(u*44.6)
      const lift=(.127*sin(q*5+seed)+.078*sin(t*10+seed)+.025*sin(t*17))*bend-.25*bend*t*t+.014*sin(q*21+t*4)
      p.setXYZ(i,u+.022*sin(t*3),rib+lift,v+fray)
    }
    sheet.computeVertexNormals()
    const grunge=[0x817469,0x554940,0x72554a,0x55463a,0x948674]
    push(sheet,corrosion,pick(grunge),x,y,z,1,1,1,pitch,yaw,twist)
  }
  corrosion.side=T.DoubleSide
  local(4.18,0,-4.10,-.256,()=>{
    for(const z of [-.43,.446]){
      const p=[.024,.22,z],top=[.427,5.022,z-.146]
      member(p,top,.177,.181)
      box(plaster,0x7e695b,0,.379,z,.529,.911,.549)
      box(rolled,0x635547,.02,.838,z,.371,.128,.437)
      for(const s of [-1,1])for(const j of [-1,1])
        rod(rolled,0x9a8362,s*.139,.927,z+j*.165,.03,.125)
      member([.427,5.022,z-.146],[4.096,6.83,z-.18],.173,.173)
      beam(0x392f27,[.426,5.208,z-.16],[.879,6.336,z-.145],.095,corrosion)
      for(let i=0;i<4;i++){
        const x=.421+i*.917,h=5.017+i*.456
        const c=pick(patina)
        beam(c,[x,h,z-.16],[x+.474,h+1.036,z-.16],.086,corrosion)
        beam(c,[x+.474,h+1.036,z-.16],[x+.932,h+.446,z-.16],.086,corrosion)
        beam(c,[x,h+.796,z-.16],[x+.92,h+1.247,z-.16],.099,corrosion)
      }
      for(const s of [-1,1]){
        const a=[.336+s*.074,3.912,z],b=[2.063,5.87,z-.16]
        beam(0x4c453b,a,b,.071,rolled)
      }
    }
    for(let i=0;i<5;i++){
      const y=.63+i*.87,x=.084*y
      for(const s of [-1,1])beam(0x5f4938,[x,y,s*.437-x*.33],[x+.071,y+.861,-s*.437-x*.34],.041,rolled)
      box(rolled,0x634233,x,y,-.022*y,.231,.083,1.061)
      for(const q of [-1,1])rod(rolled,0x998269,x,y,-.022*y+q*.538,.026,.062,PI/2)
    }
    for(let i=0;i<5;i++){
      box(rolled,0x493d33,1.11+.815*i,6.108+i*.404,-.34,.104,.144,2.16)
      if(i!==3)roofCladding(1.097+.818*i,6.141+i*.404,-.102,.837,1.887,.024,.143,.497,2+i)
    }
    conduit([[-.12,0,.72],[-.132,2.141,.619],[.151,3.44,.54],[.116,4.931,.428],[-.15,5.21,.441],[-.78,5.24,.421],[-1.212,5.047,.465]],.071,0x6b4936)
    for(const y of [1.053,2.084,3.941,4.627])rod(corrosion,0x8c7054,y<3?-.12:.132,y,y<3?.63:.5,.099,.069)
    // A glazed white enamel fixture with pressed-steel reflector.
    push(new T.CylinderGeometry(.077,.296,.184,27),rolled,0x45504e,-1.214,4.984,.449,1,1,1,-.122,.033,-.357)
    push(new T.CylinderGeometry(.261,.291,.05,28),stone,0xb7a88c,-1.241,4.896,.455,1,1,1,-.122,.033,-.357)
    push(orb,lens,0x938e81,-1.261,4.864,.456,.083,.131,.083)
    slack([1.244,6.106,.092],[-.785,5.227,.421],.459,.019)
    slack([3.173,6.961,.16],[1.136,4.711,.711],1.051,.017)
    slack([2.366,6.65,.51],[-.427,7.216,4.498],1.133,.021,.532)
    slack([2.366,6.65,.51],[-.218,7.346,4.498],1.251,.012,.483)
    for(let i=0;i<13;i++){
      const x=i*.051+.32
      box(corrosion,0x6d4630,x,5.721+.501*i*.05,.346,.023,r(.136,.441),.039,-.21,0,-.511)
    }
  })
  api.street.zone='hook'
  shadow(4.269,-4.02,.917,1.834,.92)
  // The opposite beam has lost its supports. Light broken cables fall into the
  // collapsed commercial wagon, leaving the road clear between x = -8 and 0.
  member([-6.307,.44,-5.052],[-3.716,.189,-6.661],.212,.181)
  member([-5.612,.32,-5.512],[-5.131,2.042,-5.999],.202,.154)
  member([-5.131,2.042,-5.999],[-6.107,3.631,-5.13],.175,.126)
  conduit([[-6.332,.093,-4.675],[-6.391,1.452,-4.671],[-5.841,2.368,-5.581],[-5.183,2.041,-6.02],[-4.923,2.11,-6.134]],.062,0x4a3832)
  conduit([[-6.315,.118,-4.619],[-6.301,1.456,-4.633],[-5.764,2.176,-5.691],[-5.229,2.021,-5.909],[-4.779,2.011,-6.222]],.029,0x885432)
  slack([-6.09,3.586,-5.114],[-8.723,7.438,-1.92],.896,.028)
  slack([-6.09,3.586,-5.114],[-4.826,.116,-5.859],.434,.012,.188)
  // A splintered wooden panel and secondary bracing are caught on its two
  // original steel hangers, with chipped paint and missing lower corners.
  local(-5.446,2.224,-5.362,.952,()=>{
    box(rolled,0x7c6753,0,.51,0,1.216,.069,.063)
    for(const s of [-1,1])rod(rolled,0x483528,s*.421,.493,0,.018,.473)
    const enamel=paper(256,412,'#a99c73')
    enamel.strokeStyle='#6a3125';enamel.lineWidth=8;enamel.strokeRect(14,13,228,385)
    enamel.fillStyle='#673324';enamel.textBaseline='middle';enamel.textAlign='center'
    enamel.font='bold 146px STKaiti,KaiTi,serif'
    enamel.fillText('米',128,122);enamel.fillText('糧',128,277)
    dapple(enamel,1.45)
    for(let j=0;j<800;j++){
      const u=r(0,256),v=r(1,411)
      enamel.fillStyle=pick(['#402e218f','#22171271','#ddcfa758'])
      enamel.fillRect(u,v,r(.5,3),r(.5,7))
    }
    const sign=material(enamel)
    local(0,-.231,-.028,.01,()=>{
      box(wood,0x44372a,0,0,0,.786,1.318,.059)
      push(square,sign,0xcac0a2,0,0,.034,.756,1.277,1)
      for(const s of [-1,1]){
        box(wood,0x504136,s*.389,0,.037,.036,1.328,.053)
        for(const t of [-1,1])rod(rolled,0x734f3a,s*.337,t*.578,.059,.021,.032,PI/2)
      }
    },.073,-.133)
  })
  beam(0x5f5649,[-6.107,3.631,-5.13],[-5.769,2.731,-4.931],.047,rolled)
  beam(0x544739,[-5.131,2.042,-5.999],[-5.125,2.731,-5.796],.056,rolled)
  for(let j=0;j<3;j++)roofCladding(-5.197+j*.615,.311,-5.52+j*.189,.743,1.778,-.913,-.519+j*.103,.432,j)
  api.street.zone=''
  finish()

  // An abandoned rice lorry. Tarp, ribs, offset dents and a separate open
  // door break the very horizontal silhouette of the raked axle and cargo bed.
  const cloth=new T.MeshStandardMaterial({map:jute.map,normalMap:jute.normalMap,roughness:.93,vertexColors:true,side:T.DoubleSide})
  const sidePanel=paper(512,448,'#69664d')
  const flakes=paper(512,448)
  for(let k=0;k<3700;k++){
    const u=r(0,512),f=r(0,1),v=k%2?448-f*f*448:f**3*448
    flakes.fillStyle=pick(['#44322099','#3025209b','#241e1577','#3c362aaa','#806751aa'])
    flakes.fillRect(u,v,r(2,9),r(2,12))
  }
  sidePanel.drawImage(flakes.canvas,0,0)
  sidePanel.font='bold 158px STKaiti, KaiTi, serif';sidePanel.textAlign='center';sidePanel.fillStyle='#b8aa83'
  sidePanel.fillText('德',256,288)
  sidePanel.beginPath();sidePanel.arc(256,233,112,0,2*PI);sidePanel.strokeStyle='#b5a07b';sidePanel.lineWidth=8;sidePanel.stroke()
  sidePanel.drawImage(flakes.canvas,0,0);dapple(sidePanel,1.19)
  const door=material(sidePanel)
  local(-4.07,-.055,-19.33,-1.067,()=>{
    local(.839,.974,.564,-.97,()=>{
      box(rolled,0x625e4a,0,.031,-.443,.061,.689,.895)
      push(square,door,0xffffff,.034,.031,-.443,.895,.69,1,0,PI/2)
      for(const u of [-.017,-.872]){
        box(rolled,0x5e5e4e,0,.635,u,.067,.789,.053)
        box(rolled,0x5d5642,.033,.368,-.44,.049,.043,.882)
      }
      box(rolled,0x6e6c54,0,.99,-.439,.062,.041,.913)
      rod(rolled,0xbba379,.061,.194,-.684,.013,.168,PI/2)
      for(let j=0;j<8;j++){
        const u=-.112*j-.026
        box(lens,0x817d6a,0,.393,u,.013,r(.074,.204),.076,.231)
      }
    },-.044,.052)
    // Sagging waxed canvas. Shape is driven by the four independently bent
    // hoops, with a torn-out piece of sheeting at the rear corner.
    const arch=(a,idx)=>{
      const side=sin(a),height=cos(a),x=side*.921-.037*idx*idx
      return [x,1.522+height*(1.035-idx*idx*.063)+.052*idx*side,-.463-.538*idx]
    }
    for(let j=0;j<4;j++){
      let prev=arch(-PI/2,j)
      for(let k=1;k<=16;k++){
        const next=arch(-PI/2+PI*k/16,j)
        beam(0x965f3f,prev,next,.019,rolled,true);prev=next
      }
    }
    const g=new T.PlaneGeometry(1,1,51,36)
    const pp=g.attributes.position,uv=g.attributes.uv
    const indices=[]
    for(let j=0;j<=36;j++)for(let i=0;i<=51;i++){
      const f=j/12,t=f%1,u=i/51
      const edge=.897-.186*(j/36)**2
      const ang=(u*edge-.476)*PI
      const v=arch(ang,f)
      const dent=sin(t*PI)*.117+.033*sin(ang*23+2*t)+.019*cos(41*ang-j*.21)
      const x=v[0]-dent*sin(ang),y=v[1]-dent*cos(ang)+.024
      const s=i+j*52
      pp.setXYZ(s,x,y,v[2]+.014*sin(ang*13));uv.setXY(s,u*3,f*.582)
      if(i&&j&&!(i>=43&&j>12&&j<33&&i>46+3*cos(f*6)))indices.push(s-53,s-52,s,s-53,s,s-1)
    }
    g.setIndex(indices);g.computeVertexNormals()
    push(g,cloth,0x7c8679,0,0,0,1,1,1)
    for(let i=0;i<3;i++){
      const a=arch(.38*PI,i),b=arch(.38*PI,i+1)
      slack(a,[1.003,1.044,a[2]-.245],.026,.014)
      slack(b,[1.003,1.044,a[2]-.245],.016,.014)
    }
    // Fuel stains, burst seams, windscreen wiper and broken headlamp guards.
    box(rolled,0x584633,0,1.455,1.519,.042,.084,.681)
    push(square,cinders,0xfaf7e2,.57,1.014,1.268,1.239,.527,1,0,PI/2)
    push(square,cinders,0xffffff,.831,.713,.061,.821,.469,1,0,PI/2)
    push(square,wash,0xffffff,.806,1.002,.181,.754,.513,1,0,PI/2)
    for(let i=0;i<8;i++)box(stone,pick(brickDust),r(-.35,.347),1.395,r(1.083,1.679),r(.038,.176),r(.027,.054),r(.051,.158),0,r(-2,1))
    for(const s of [-1,1]){
      beam(0x635651,[s*.601,1.723,.732],[s*.101,1.415,.746],.013,rolled,true)
      beam(0x5d554a,[s*.513,1.688,.74],[s*.312,1.756,.745],.016,rolled,true)
      beam(0x554e46,[s*.843,.513,1.95],[s*.843,.87,1.925],.031,rolled,true)
    }
  })
  finish()

  // A gable with missing courses, exposed ridge poles and a snapped stair
  // landing on a narrow boarding house on the opposite side of the lane.
  local(-6.811,0,-38.3,.139,()=>{
    const a=[[-4.76,6.1],[-4.47,8.025],...brokenEdge([-4.47,8.025],[-.718,13.526],26,.28),[-.718,13.526],[.194,13.821],[3.982,11.408],[4.092,6.122]]
    facade(brick,0x836656,a,-3.89,.312)
    masonry(a.slice(1,-1),-3.893)
    const wall=brokenEdge([-3.712,6.023],[-.56,11.152],22,.251)
    facade(brick,0x684539,[...wall,[.03,11.645],[.06,6.02]],1.016,.38)
    masonry(wall,1.011)
    for(const [x,len] of [[.175,11.726],[2.916,11.347],[3.913,11.828]]){
      box(plaster,pick(lime),x,len*.5,.731,.373,len,.402)
      box(stone,0x887b67,x,len+.052,.731,.495,.161,.521)
    }
    for(const y of [7.494,10.694]){
      box(brick,0x775a44,1.853,y+.515,.554,4.153,1.032,.319)
      box(wood,0x332821,1.653,y+.911,.775,4.929,.142,.372)
    }
    box(stone,0x3c3029,1.72,9.583,-1.893,3.671,2.371,.371)
    for(let i=0;i<2;i++)frame(1.016+i*1.771,9.611,.606,1.36,2.047,i!==1)
    box(wood,0x28261e,1.682,7.451,-1.159,4.122,.191,5.832)
    for(let i=0;i<4;i++){
      box(rolled,0x413a2c,-.266+i*1.237,7.192,-.553,.14,.479,5.317)
    }
    // Upper ridgeline and the torn end of a tiled pitched roof.
    for(let j=0;j<10;j++){
      const z=.987-j*.574
      const peak=[-.226,13.815,z]
      beam(0x2e2722,peak,[4.033,11.413,z+.073],.166,wood)
      beam(0x271f1c,peak,[-2.08+r(-1.34,.721),12.43+r(-1.273,.79),z+.08],.158,wood)
      beam(0x403027,[-.216,13.762,z],[.123,11.642,z],.156,wood)
      for(let k=0;k<8;k++){
        const x=.026+.516*k
        if(j<3&&k>5&&random()>.48)continue
        box(stone,pick([0x293234,0x57534b,0x504f44]),x,13.814-x*.565,z,.632,.073,.622,0,0,-.51)
      }
    }
    box(wood,0x2f2924,-.245,13.885,-1.56,.204,.195,6.119)
    box(brick,0x7a5242,2.374,12.432,-2.431,.693,3.171,.71)
    box(stone,0x443f32,2.374,14.015,-2.431,.878,.179,.842)
    for(const s of [-1,1]){
      rod(brick,0xa76649,2.374+s*.157,14.42,-2.431,.141,.774)
      rod(stone,0x705140,2.374+s*.157,14.796,-2.431,.161,.079)
    }
    // Part of a lower parapet has fallen forwards into the next house.
    for(let i=0;i<13;i++){
      const x=-3.623+i*.276
      const end=[x,7.034+(x+3.623)*1.117,-1.09]
      beam(pick(soot),end,[x-.78,end[1]-.931,1.237],.08,wood)
      if(i%3===1)beam(0x64482f,end,[x-.498,end[1]-.813,1.874],.029,rolled,true)
    }
    member([-.326,11.613,.917],[-4.721,8.038,1.189],.222,.136)
    for(let j=0;j<3;j++){
      const x=j*1.662-.113
      beam(0x7c6251,[x,10.292,.822],[x+.028,10.471,2.038],.061,wood)
      beam(0x76604b,[x,9.772,.822],[x+.028,10.471,2.038],.057,wood)
    }
    slack([-.094,10.471,2.038],[3.247,10.471,2.038],.267)
    // Torn laundry left behind on a line on the upper floor.
    for(let i=0;i<4;i++){
      const x=.41+.761*i,y=10.479-.273*(1-((x-1.621)/1.677)**2)
      const g=new T.PlaneGeometry(.619,.916,15,13),pp=g.attributes.position
      for(let j=0;j<pp.count;j++){
        const u=pp.getX(j),v=pp.getY(j)
        const t=.5-v/.916
        pp.setXYZ(j,u+.132*t*t,v+(t>.999?.11*sin(j*37)**8:0),.025*cos(u*41+v)+.183*t*t+.042*sin(u*14+v*4))
      }
      g.computeVertexNormals();push(g,cloth,pick([0xa09482,0x715948,0x777770,0x474745]),x,y-.461,2.099,1,1,1)
    }
  })
  for(const [x,y,z] of [[-5.617,3.978,-34.719],[-4.526,5.978,-34.913],[-7.611,6.861,-34.656],[1.155,5.753,-34.311],[2.371,3.37,-34.288]]){
    api.street.zone=x<0?'rice':'gate'
    push(square,cinders,0xffffff,x,y,z,r(.522,1.352),r(.372,.821),1)
    api.street.zone=''
  }
  // Market gas pipe and hanging glazed shade balanced against the brighter sky.
  const knots=[[-13.717,9.081,-29.72],[-6.314,6.928,-23.431]]
  slack(knots[0],knots[1],.96,.019,0,['pole8','pole9'])
  const mast=[-12.683,7.412,-14.176],pole=[12.178,7.218,-19.512]
  slack(mast,pole,1.416,.023,0,['pole6','pole7'])
  slack([mast[0],mast[1]-.281,mast[2]],[pole[0],pole[1]-.285,pole[2]],1.257,.014,.156,['pole6','pole7'])
  // Dangling insulators are connected to the lower spar, not the open sky.
  api.street.zone='pole6'
  beam(0x46392c,[-12.624,.033,-14.531],mast,.113,wood,true)
  api.street.zone='pole7'
  beam(0x392c22,[13.471,.014,-19.196],pole,.091,wood,true)
  beam(0x6c5240,[11.129,6.714,-19.713],[13.143,6.961,-19.38],.072,wood)
  api.street.zone='pole8'
  beam(0x4b3a31,[-13.695,.039,-29.739],knots[0],.091,wood,true)
  api.street.zone='pole9'
  beam(0x493a29,[-6.184,.021,-23.433],knots[1],.086,wood,true)
  api.street.zone=''
  finish()
}
