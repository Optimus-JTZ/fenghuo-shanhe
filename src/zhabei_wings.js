import * as T from '../vendor/three.module.js'

// East and west wings of the market. The two corner shops use different
// trades, shelving, hardware and damage patterns; their side streets continue
// out behind the first row, which also closes very oblique camera angles.
export function marketWings(api){
  const {paper,material,mapOf,dapple,push,box,beam,rod,local,shadow,block,plaque,sack,pick,r,random,
    brick,plaster,stone,wood,rolled,solid,iron,sooted,woodTones,
    rubbleGeo,square,orb,hoop,finish,district,rearBlocks}=api
  const {sin,cos,PI,max,min,abs}=Math
  const rubble=[0x9c6652,0x5a3b2f,0x875b49,0x756252,0x777066,0x695648]
  const silver=[0x473d35,0x423531,0x453f3b,0x605449]
  const lime=[0x928472,0xa19780,0x9e8872,0x847265,0x9c8f7c]
  const curve=(m,c,points,radius,steps=11,sides=7)=>{
    const line=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)),false,'centripetal')
    push(new T.TubeGeometry(line,steps,radius,sides,false),m,c,0,0,0,1,1,1)
  }
  function ring(m,c,x,y,z,rad,tube=.018,ax=0,count=22){
    const geo=new T.TorusGeometry(rad,tube,5,count)
    push(geo,m,c,x,y,z,1,1,1,ax)
  }
  const pane=new T.MeshStandardMaterial({color:0x9aa7ac,roughness:.39,metalness:.73,vertexColors:true,side:T.DoubleSide})
  const slate=0x51493f
  // Before hitting the skyline, a smoke-blackened mill backs the range of
  // shikumen lots. Vary roof elevations and show side elevations in crossfire.
  for(const [s,x,z,h,i] of rearBlocks){
    const width=10.34,depth=8.98
    const base=h-(i===0?1.13:0),hh=base+1
    const cx=s*max(36.77,abs(x)-1)
    local(cx,0,z+min(0,1-i)*.03,-PI*.5*s,()=>{
      box((i%3)?brick:plaster,i%2?0x886b56:0x887c72,0,(base-1)*.5,0,width,hh,depth)
      for(const q of [-1,1]){
        local(0,0,0,q===1?0:PI*.5*s,()=>{
          const l=q===1?depth/2:width/2
          const u=q===1?width/2:depth/2
          box(stone,pick(lime),0,base-.127,l+.045,u*2+.2,.232,.34)
          box(stone,0x514943,0,base-.29,l+.026,u*2+.09,.109,.16)
          for(let k=0;k<5;k++){
            const x=u*(k-2)/2.14
            box(brick,0x86604e,x,base*.5,l+.16,.32,base,.31)
            for(const b of [0,.17,.51])box(stone,pick(lime),x,base-b,l+.14,.53,.126,.42)
            if(k===4)continue
            for(let y=base-1.78;y>1.1;y-=3.31){
              const x0=x+u/4.29
              box(wood,0x2a2723,x0,y,l+.02,1.42,1.884,.152)
              box(stone,pick(lime),x0,y-.981,l+.138,1.64,.177,.35)
              box(stone,pick(lime),x0,y+1,l+.108,1.61,.157,.23)
              if(i<3)for(const side of [-1,1]){
                box(solid,pick([0x3c3a34,0x383031,0x514e4b,0x454748,0x333134]),x0+side*.333,y,l+.102,.609,1.739,.024)
              }
              if(i<3)box(wood,0x473831,x0,y+.381,l+.123,1.377,.073,.041)
            }
          }
        })
      }
      if(i%2){
        for(const q of [-1,1])box(stone,slate,0,base+.79,q*2.28,width+.32,.17,5.01,q*.336)
        box(wood,0x42372e,0,base+1.66,0,width+.32,.22,.23)
      }else{
        for(const q of [-1,1]){
          box(brick,0x947c61,0,base+.21,4.41*q,width,.41,.165)
          box(wood,slate,0,base+.462,4.41*q,width+.26,.091,.242)
          box(brick,0x816048,5.094*q,base+.21,0,.175,.431,depth)
        }
        const center=(i===4?-2:2)*s
        box(brick,0x967e66,center,base+1.04,0,3.63,2.14,4.02)
        box(stone,0x827263,center,base+2.119,0,3.97,.161,4.34)
        for(let k=0;k<6;k++)box(wood,0x473832,center-1.19+k*.464,base+1.13,2.06,.357,1.2,.142)
        rod(rolled,iron,center-1.27,base+2.29,.81,.045,4.09)
        beam(0x574940,[center-1.27,base+4.2,.81],[4.59,base+.421,4.41],.023)
      }
      // A breached boiler room and grouped, ringed vent pipes.
      for(let j=0;j<(i%3)+1;j++){
        const x=2.57+j*.538
        box(brick,0x785541,x,base+.51,1.603,.52,1.53,.712)
        rod(rolled,iron,x,base+1.77,1.604,.16,1.44)
        rod(rolled,0x906947,x,base+2.466,1.604,.194,.129)
      }
    })
  }
  // End the two narrow side alleys at right angles to the warehouse. From
  // the last window one can look down an arcade, never into a raw sky border.
  for(const q of [-1,1]){
    box(stone,0x66574f,39*q,-.23,-20,41,.36,58)
    // The former 40 m facade ended by these return walls. Keep them
    // outside the widened warehouse so the first bay remains traversable.
    box(brick,0x7a5144,q*46.92,4.825,1.334,29,9.66,2.57)
    box(stone,0x5f564c,q*46.92,9.694,1.21,29.2,.332,2.74)
    for(let j=0;j<11;j++){
      const x=q*(33.7+j*2.487)
      box(wood,0x363330,x,1.623,.038,2.239,3.27,.14)
      box(brick,0x86604f,x-q*1.21,4.87,-.138,.361,9.69,.361)
      for(const y of [5.12,8.012]){
        box(solid,0x353535,x,y,-.018,1.48,2.152,.204)
        box(stone,0x8a7e71,x,y-1.096,-.117,1.845,.147,.21)
      }
    }
  }
  // Reinforcement collars, staggered iron footholds, service platforms and
  // actual flue openings at the top, instead of floating hoops.
  for(const [x,z,h] of [[-32,-54,23],[-10,-46,17],[18,-58,24],[24,-56,17],[39,-49,21]]){
    local(x,0,z,0,()=>{
      const rad=y=>.59+.82*(1-y/h)
      for(let j=0;j<8;j++){
        const y=h-1.51-j*1.58
        if(y<6.1)continue
        ring(rolled,pick(silver),0,y,0,rad(y)+.019,.025,PI*.5)
      }
      for(let j=0;j<20;j++){
        const a=j*PI/10
        const X=sin(a),Z=cos(a)
        box(stone,pick(rubble),X*.632,h+.038,Z*.632,.194,r(.162,.257),.189,0,a,r(-.018,.018))
      }
      if(h>17){
        const y=h-1.828,radial=1.36
        ring(rolled,iron,0,y,0,radial,.05,PI*.5)
        for(let i=0;i<13;i++){
          const a=i/13*PI*2,x=radial*sin(a),z=radial*cos(a)
          const end=[x,y,z]
          beam(0x5f4a39,[x*.45,y-.61,z*.45],end,.067,rolled)
          beam(0x554236,[x*.41,y,z*.41],end,.071,rolled)
          rod(rolled,0x483930,x,y+.51,z,.029,1.039)
          for(const k of [.445,.99]){
            const b=a+PI*2/13
            beam(0x443a31,[x,y+k,z],[radial*sin(b),y+k,radial*cos(b)],.043,rolled)
          }
        }
      }
      for(let j=0;j<12;j++){
        const y=h-1.019-j*.399
        const c=rad(y)+.154
        for(const q of [-1,1])beam(0x4b3b30,[-.68*c,y+.012,q*.19+c*.452],[-.93*c,y+.012,q*.19+c*.689],.046,rolled)
        beam(0x503a2d,[-.93*c,y+.012,c*.689-.19],[-.93*c,y+.012,c*.689+.19],.052,rolled)
      }
    })
  }
  // The tank is fed through long drop pipes. Add ridge seams to the roof
  // and a waist-high service railing with real iron corner gussets.
  for(const [x,z,h] of [[6,-48,12.4],[-38,-45,13.4]]){
    local(x,0,z,0,()=>{
      for(let j=0;j<14;j++){
        const a=2*PI*j/14
        beam(0x67564a,[0,h+3.355,0],[1.812*sin(a),h+2.604,1.812*cos(a)],.036,rolled)
      }
      for(const s of [-1,1]){
        for(const q of [-1,1]){
          for(let i=0;i<3;i++){
            const y=h-.27-i*3.314
            beam(0x493932,[-s*1.03,y-3.31,q*1.035],[s*1.03,y,q*1.035],.092,rolled)
            beam(0x493932,[q*1.03,y-3.31,-s*1.035],[q*1.03,y,s*1.035],.092,rolled)
          }
          beam(iron,[q*1.018,h-1.682,s*1.012],[q*1.916,h-.254,s*1.917],.082,rolled)
        }
        for(let i=0;i<5;i++){
          box(rolled,0x4f4634,s*1.92,h+.293,i*.959-1.91,.041,1.02,.053)
          box(rolled,0x4f4634,i*.959-1.91,h+.293,s*1.924,.044,1.02,.053)
        }
        rod(rolled,0x533e2a,s*1.489,(h-1.6)*.5,1.321,.092,h-1.47)
        for(let j=0;j<7;j++)rod(rolled,0x665749,s*1.489,h-2.04-j*1.27,1.321,.127,.088)
        curve(rolled,0x553e2d,[[1.258*s,h-.138,.846],[1.492*s,h-.479,1.161],[1.489*s,h-1.72,1.32]],.092)
      }
    })
  }
  finish()

  // Finish the snapped roof and line ends at actual timber anchors.
  box(wood,0x433528,-17.533,8.887,-1.2,2.461,.118,.109)
  for(const x of [-18.4,-16.63]){
    beam(iron,[x,8.843,-1.226],[x,8.884,.08],.115,rolled)
    beam(iron,[x,8.77,-1.13],[x,8.09,0],.077,rolled)
  }
  beam(iron,[-8.723,7.438,-1.92],[-8.723,7.419,.021],.091,rolled)
  beam(iron,[-8.723,7.412,-1.87],[-8.79,6.71,.037],.074,rolled)
  // The hoist roof was ripped off; a chain still hangs from its downward lip.
  api.street.zone='crane'
  const link=new T.TorusGeometry(1,.29,4,10)
  for(let i=0;i<24;i++)push(link,rolled,0x70614f,7.588,6.987-i*.042,-3.352,.018,.033,.018,0,i%2?0:PI*.5,0)
  box(rolled,0x5c5045,7.588,6.959,-3.31,.136,.12,1.287)
  beam(iron,[7.588,6.987,-3.352],[7.559,6.642,-3.713],.067,rolled)
  for(const [x,y,z] of [[2.628,7.216,.142],[2.83,7.346,.197]]){
    beam(iron,[x,y,z],[x,7.45,-.38],.083,rolled)
    beam(iron,[x,7.13,-.27],[x,7.45,-.38],.097,rolled)
  }
  curve(rolled,0x4b413b,[[7.588,6.01,-3.352],[7.57,5.921,-3.33],[7.637,5.848,-3.32],[7.743,5.89,-3.353],[7.762,5.957,-3.352]],.021)
  api.street.zone=''

  // Faded flour and timber advertisements, hand-composed in period type.
  const paint=paper(1536,1024)
  function emblem(kind,title,subtitle,ink,ground){
    paint.save();paint.translate(kind*768,0)
    paint.fillStyle=ground;paint.fillRect(0,0,768,1024)
    paint.fillStyle=paint.strokeStyle=ink
    paint.lineWidth=9;paint.strokeRect(23,23,722,978)
    paint.lineWidth=3;paint.strokeRect(38,38,692,948)
    paint.textAlign='center';paint.textBaseline='middle'
    paint.font='bold 151px "STKaiti",KaiTi,serif'
    paint.fillText(title,384,156,654)
    paint.font='bold 54px STKaiti,KaiTi,serif'
    paint.fillText(subtitle,384,858,628)
    paint.fillText('製　造　海　上',384,942,661)
    paint.lineWidth=4
    for(let i=0;i<2;i++){
      paint.beginPath();paint.arc(384,515,234+i*12,0,PI*2);paint.stroke()
    }
    paint.save();paint.translate(384,515)
    // A factory stamp with an ear of grain, or a carpenter's wheel.
    for(const s of [-1,1]){
      paint.save();paint.scale(s,1)
      for(let j=0;j<17;j++){
        const a=-1.22+j*.143, x=290*cos(a),y=278*sin(a)
        paint.beginPath()
        paint.ellipse(x,y,21,53,a+.544,0,PI*2);paint.fill()
      }
      paint.restore()
    }
    if(kind===0){
      paint.fillRect(-9,-145,18,343)
      for(let i=0;i<4;i++)for(const s of [-1,1]){
        paint.beginPath();paint.ellipse(s*48,i*65-99,19,56,s*.776,0,PI*2);paint.fill()
      }
      paint.beginPath();paint.ellipse(0,-156,22,45,0,0,PI*2);paint.fill()
    }else{
      for(let j=0;j<18;j++){
        paint.rotate(PI/9)
        paint.beginPath();paint.moveTo(-18,148);paint.lineTo(0,212)
        paint.lineTo(26,148);paint.closePath();paint.fill()
      }
      paint.beginPath();paint.arc(0,0,153,0,PI*2);paint.fill()
      paint.fillStyle=ground;paint.font='bold 219px KaiTi,serif';paint.fillText('恆',0,5)
    }
    paint.restore()
    paint.restore()
  }
  emblem(0,'粉麵成大','麵　白　等　上','#853226','#d1b476')
  emblem(1,'行器木記恆','品　出　號　本','#333834','#b8b39c')
  dapple(paint,.864)
  paint.globalCompositeOperation='destination-out'
  for(let i=0;i<1112;i++){
    const x=r(0,1536),y=r(0,1024)
    paint.fillStyle='rgba(0,0,0,'+r(.17,.96)+')'
    for(let j=0;j<14;j++)paint.fillRect(x+r(-22,22),y+r(-10,10),r(1,9),r(1,12))
  }
  for(let i=0;i<54;i++){
    const x=r(0,1536),y=r(0,1024),h=r(91,468)
    paint.fillRect(x,y,r(1,9),h)
  }
  const poster=material(paint,null,{side:T.DoubleSide,alphaTest:.24,emissiveMap:mapOf(paint,false),emissive:0x595042})
  const aged=paper(768,768)
  for(let i=0;i<3500;i++){
    const x=r(3,764),y=r(-22,768),w=r(.3,6),h=r(2,42)
    aged.fillStyle='rgba(27,17,13,'+r(.06,.36)+')';aged.fillRect(x,y,w,h)
  }
  for(let i=0;i<120;i++){
    const x=r(0,768),v=r(81,584)
    const fade=aged.createLinearGradient(0,0,0,v)
    fade.addColorStop(0,'#19150f94');fade.addColorStop(1,'#19150f00')
    aged.fillStyle=fade;aged.fillRect(x,0,r(4,48),v)
  }
  const streak=material(aged,null,{transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2})
  function ad(x,y,z,w,h,style,angle=0,torn=false){
    const g=new T.PlaneGeometry(w,h,21,24),p=g.attributes.position,uv=g.attributes.uv
    const index=[]
    for(let i=0;i<p.count;i++){
      const u=uv.getX(i),v=uv.getY(i)
      const k=torn?max(0,1-u*3-v*2.4):0
      uv.setXY(i,(u+style)*.5,v)
      p.setZ(i,.017*k+.054*k*sin(v*21))
      if(i>=22&&i%22&&k<.58)index.push(i-23,i-1,i,i-23,i,i-22)
    }
    g.setIndex(index);g.computeVertexNormals();push(g,poster,0xe4d8b7,x,y,z,1,1,1,0,0,angle)
  }
  // Cloth edges advance in the breeze by small, delayed motions around fixed
  // rods. This is a single streamed draw for every awning in the block.
  const canvas=paper(1024,1024,'#cebfa6')
  for(let j=0;j<20;j++){
    canvas.fillStyle=j%3?'#465450':'#bbb69b';canvas.fillRect(j*51.2,0,51.4,1024)
    canvas.fillStyle='#29221a67';canvas.fillRect(j*51.2,0,3,1024)
    canvas.fillStyle='#2b292278';canvas.fillRect(j*51.2+4,928,48,4)
  }
  dapple(canvas,1.65);canvas.globalCompositeOperation='destination-out'
  for(let j=0;j<400;j++)canvas.fillRect(r(0,1024),r(0,1024),r(1,6),r(3,8))
  const tarpMat=material(canvas,null,{side:T.DoubleSide,alphaTest:.5})
  function awning(x0,y0,z0,yaw,w,broken,shade){
    const n=82,rows=19
    const geo=new T.PlaneGeometry(1,1,n,rows),pos=geo.attributes.position,uv=geo.attributes.uv
    const index=[]
    for(let j=0;j<=rows;j++)for(let i=0;i<=n;i++){
      const id=j*(n+1)+i,t=j/rows,u=i/n,x=(u-.5)*w,f=max(0,(t-.79)/.21)
      const sag=broken?max(0,1-Math.pow(Math.abs(u-(x0>0?.576:.23))*2.68,1.7)):0
      const hole=broken&&((u-.277)**2/.017+(t-.651)**2/.12+(r(-.211,.11))<1||t>.69&&u<.182&&u>.136+sin(i+j*17)*.027)
      const y=.027*cos(40*PI*u+.9*t)-.519*min(t,.79)-.327*f-.09*sin(t*PI)-sag*t*t*1.06-(j===rows?r(0,.13):0)
      const z=min(.796,t)*1.883+.034*sin(x*10)*t*t-.279*sag*t*t+.016*f
      pos.setXYZ(id,x,y,z)
      uv.setXY(id,u,1-t)
      if(!hole&&i&&j)index.push(id-n-2,id-1,id,id-n-2,id,id-n-1)
    }
    geo.setIndex(index);geo.computeVertexNormals()
    local(x0,y0,z0,yaw,()=>{
      beam(0x45382c,[-w*.5,0,0],[w*.5,0,0],.062,rolled,true)
      const anchors=broken&&x0>0?[[-.5,-.42,1.46],[.07,-1.136,1.137],[.494,-.435,1.44]]:broken?[[-.5,-1.074,1.088],[.07,-.427,1.43],[.494,-.435,1.44]]:[[-.493,-.416,1.43],[.491,-.416,1.46]]
      let prev
      for(const [a,y,z] of anchors){
        const u=a*w,b=[u,y,z]
        beam(0x554234,[u,0,0],b,.044,rolled,true)
        beam(0x493a2e,[u,-1.241,.076],b,.034,rolled,true)
        if(prev)beam(0x5f433a,prev,b,.042,rolled,true)
        prev=b
      }
      push(geo,tarpMat,shade,0,0,0,1,1,1)
    })
  }
  awning(23.1,2.79,-4.2,-PI*.5,7.25,true,0xdbcdab)
  awning(-23.24,2.817,-4.18,PI*.5,6.87,true,0xd6b68b)
  awning(23.32,2.735,-11.75,-PI*.5,6.67,false,0xbdbc9b)
  const tWind={value:0}
  tarpMat.onBeforeCompile=shader=>{
    shader.uniforms.wind=tWind
    shader.vertexShader='uniform float wind;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      float a=1.-uv.y;
      float q=smoothstep(.53,1.,a);
      float u=uv.x;
      transformed.x+=q*(.023*sin(u*31.+wind*2.8)+.023*sin(u*5.+wind*3.7));
      transformed.z+=q*(.051*cos(u*27.-wind*2.2)+.031*cos(u*6.+wind*4.6));
      transformed.y+=.033*sin(u*21.+wind*1.84-4.*a)*sin(3.14159*a)+q*.066*cos(u*14.+wind*2.69);
    `)
  }
  for(const [x,z,yaw,kind] of [[23.1,-4.2,-PI/2,0],[-23.24,-4.18,PI/2,1],[23.32,-11.75,-PI/2,1],[-23.31,-19.65,PI/2,0]]){
    local(x,0,z,yaw,()=>{
      for(let q of [-1,1]){
        const u=q*2.96
        api.street.mount20='flyer'
        ad(u,1.383,.267,.668,1.066,kind,.046*q,true)
        api.street.mount20=null
        push(square,streak,0xffffff,u,4.139,.32,1.245,1.072,1)
        push(square,streak,0xcbbcab,u,6.411,.211,1.147,2.124,1)
      }
      // Torn paper on the weathered corners. A painted trade placard angles
      // out into the road and is held by both a wood bracket and a chain.
      if(abs(z)<8){
        const signX=kind?2.926:-1.286
        beam(iron,[signX,7.132,.083],[signX+.14,7.133,2.053],.107,rolled)
        beam(iron,[signX,6.126,.11],[signX+.091,7.146,1.632],.083,rolled)
        for(let j=0;j<2;j++){
          const u=signX+.141
          const zz=1.788-j*.883
          beam(0x443731,[u,7.164,zz],[u,6.682,zz],.032,rolled)
          ring(rolled,0x624838,u,6.721,zz,.061,.019)
        }
        local(signX+.127,5.572,1.356,kind?-1.071:1.164,()=>{
          box(wood,0x513625,0,0,0,1.564,2.33,.089)
          ad(0,0,.048,1.47,2.25,kind)
          for(let s of [-1,1]){
            box(rolled,0x564632,s*.756,0,.062,.056,2.315,.053)
            box(rolled,0x90714f,0,s*1.135,.062,1.552,.048,.074)
            for(let i=0;i<7;i++)rod(rolled,0xbb9b5c,s*.749,i*.332-.994,.102,.018,.033,PI/2)
          }
        },.047,-.026)
      }
      // Stoneware storage vessels and wood slats jammed under the glass.
      for(let i=0;i<3;i++){
        const u=(i-1)*(kind?2.51:2.60)
        if((i===1&&!kind)||(i===0&&kind)){
          const limit=kind?8:5
          for(let j=0;j<limit;j++){
            const y=.17+j*.184
            box(wood,pick(woodTones),u,4.226+y,.264,1.431,.112,.077,r(-.19,.118),r(-.066,.036),r(-.318,.127))
          }
        }
        const sill=4.214
        box(wood,0x534031,u,sill,.264,1.738,.057,.356)
        push(square,streak,0xeadacb,u,3.99,.449,1.692,.424,1)
        // Cracked glass and soot-black muntins.
        for(let j=0;j<3;j++){
          const px=u+(j-1)*.373
          if(random()>.42){
            const g=new T.ShapeGeometry(new T.Shape([[-.13,0],[-.13,r(.054,.477)],[.041,.185],[.147,r(.18,.439)],[.149,.0]].map(([a,b])=>new T.Vector2(a,b))))
            push(g,pane,0xaaaaa8,px,4.297,.187,1,1,1)
          }
        }
      }
    })
  }
  // The ground below the windows: former storefront stock, broken reed
  // screens, scattered threshold stones and a delivery bicycle. Cart wheels,
  // chain, forks and stand all have individual spoked or tubular sections.
  function cycle(x,z,yaw){
    local(x,0,z,yaw,()=>{
      const enamel=0x31403b
      for(const s of [-1,1]){
        const u=.566*s
        ring(solid,0x252423,u,.367,0,.353,.024,0,40)
        ring(rolled,0x99866d,u,.367,0,.332,.011,0,40)
        rod(rolled,0x584b3d,u,.367,0,.032,.164,PI/2)
        for(let i=0;i<22;i++){
          const a=PI*i/11
          beam(0x887767,[u,.367,(i%2?.056:-.056)],[u+.332*cos(a),.367+.332*sin(a),0],.006,rolled)
        }
        for(let i=0;i<14;i++){
          const a=.42+i*.163
          beam(enamel,[u+.399*cos(a),.367+.399*sin(a),0],[u+.399*cos(a+.164),.367+.399*sin(a+.164),0],.021,rolled,true)
        }
      }
      for(const s of [-1,1]){
        const dz=s*.043
        for(const [a,b] of [
          [[-.565,.367,dz],[-.173,.894,dz*.53]], [[-.565,.367,dz],[-.044,.374,dz]],
          [[-.044,.374,dz],[.39,.845,dz*.54]], [[.39,.845,dz*.54],[.572,.372,dz*1.41]]]){
          beam(enamel,a,b,.016,rolled,true)
        }
        rod(rolled,0x827359,-.095,.343,dz,.016,.238,PI/2)
        box(wood,0x524735,-.09,.343+.091*s,dz*3.4,.092,.024,.092)
        beam(0x625d55,[-.184,.793,dz],[-.702,.832,dz*1.3],.018,rolled,true)
        beam(0x57544d,[-.702,.832,dz*1.3],[-.565,.362,dz*1.36],.012,rolled,true)
        beam(0x48433d,[-.186,.786,dz],[-.168,.01,dz*5.4],.013,rolled,true)
        beam(0x56534a,[-.561,.367+.044*s,.079],[-.087,.353+.094*s,.079],.008,rolled)
      }
      box(rolled,0x4b514c,.103,.855,0,.579,.038,.046,0,0,-.022)
      beam(enamel,[-.04,.353,0],[-.195,.993,0],.026,rolled,true)
      push(orb,wood,0x45342a,-.179,.975,.0,.162,.043,.11)
      rod(rolled,0x695546,.37,.943,0,.023,.296,0,0,.228)
      curve(rolled,0x887967,[[.312,1.047,-.27],[.426,1.09,-.174],[.412,1.056,0],[.426,1.09,.174],[.312,1.047,.27]],.014)
      for(const s of [-1,1])rod(wood,0x483830,.313,1.042,.254*s,.019,.157,0,0,PI/2)
      curve(rolled,0x262727,[[.41,1.071,-.2],[.454,.927,-.091],[.481,.67,-.004]],.004)
      ring(rolled,0x8d7e64,-.092,.349,.08,.109,.011)
      for(let j=0;j<10;j++)beam(0x776246,[-.092,.349,.08],[-.092+.105*sin(j*.628),.349+.105*cos(j*.628),.08],.011,rolled)
      rod(rolled,0x817c73,.475,.926,0,.064,.101,0,0,PI/2)
      rod(pane,0xb8ad93,.529,.926,0,.058,.025,0,0,PI/2)
    })
    shadow(x,z,1.43,.78,.82)
  }
  cycle(19.34,-9.67,-1.267)
  block(19.34,-9.67,.518,1.872,1.052)
  function vat(x,y,z,scale,lid){
    const profile=[[0,.21],[.03,.22],[.114,.26],[.316,.305],[.439,.301],[.555,.253],[.566,.229],[.585,.236]]
    const arch=profile.map(([a,b])=>new T.Vector2(b,a))
    const c=pick([0x473d2c,0x605741,0x343c41,0x534134,0x6f5747])
    push(new T.LatheGeometry(arch,15),rolled,c,x,y,z,scale,scale,scale)
    for(let [v,d] of [[.065,.237],[.418,.312],[.571,.242]]){
      ring(rolled,0x493728,x,y+v*scale,z,d*scale,.014*scale,PI/2)
    }
    rod(solid,0x1b1916,x,y+.537*scale,z,.225*scale,.05*scale)
    if(lid){
      rod(wood,0x785c3c,x,y+.599*scale,z,.263*scale,.035*scale)
      box(wood,0xad8252,x,y+.643*scale,z,.222*scale,.058*scale,.069*scale)
    }
  }
  local(19.74,0,-13.95,-.126,()=>{
    for(let j=0;j<4;j++){
      vat(-1.03+j*.711,.825,r(-.199,.231),r(.68,1.09),j%3)
    }
    for(let k=0;k<6;k++)box(wood,pick(woodTones),-.9,.031,k*.189-.48,.304,.035,.143,0,0,.097)
  })
  local(-19.807,0,-26.27,.069,()=>{
    for(let j=0;j<5;j++)sack((j%3)*.745-.921,.928+.226*(j/3|0),-.04+(j/3|0)*.041,.779,.239,.555,r(-.08,.074))
  })
  local(22.25,.234,-3.45,-PI*.5,()=>{
    for(let j=0;j<7;j++)sack(.366-j%3*.867, .128+(j/3|0)*.221,.03+.056*sin(j),.926,.285,.54,r(-.147,.136))
    for(const s of [-1,1])vat(.96+s*.291,0,.092,.94,s>0)
    box(wood,0x413e31,-1.063,.064,.336,.927,.065,.393)
  })
  local(-22.33,.235,-4.23,PI*.5,()=>{
    for(let k=0;k<13;k++){
      const y=k*.053
      box(wood,pick(woodTones),r(-.205,.158),.028+y,0,3.14+r(-.3,.5),.049,.341,r(-.02,.05),r(-.073,.065))
    }
    for(let i=0;i<7;i++)box(wood,pick(woodTones),-1.198+i*.103,1.686,.054,.096,1.973,.088,-.106,r(-.21,.18),r(-.12,.071))
    for(const s of [-1,1]){
      box(rolled,0x795742,1.07*s,.332,.195,.058,.688,.032)
      box(rolled,0x705339,1.07*s,.681,.021,.058,.028,.39)
    }
  })
  finish()
  // Reinforce a loose street panel and expose the cracked sill on its brick return.
  for(const s of [-1,1]){
    local(32.445*s,0,1.36,-PI*.5*s,()=>{
      for(let j=0;j<5;j++){
        const y=.577+2.011*j
        box(stone,pick(lime),0,y,.086,2.701,.14,.28)
      }
      box(plaster,0x9d8c77,.01,4.72,.082,2.2,7.91,.174)
      for(const q of [-1,1]){
        box(brick,pick(lime),q*1.019,4.73,.19,.259,8.988,.196)
        push(square,streak,0xfce2b6,.88*q,7.491,.303,.214,2.412,1)
      }
      ad(.011,5.613,.179,1.751,2.211,s>0?0:1,0,true)
    })
  }
  // The pavements keep the wheel ruts stamped underneath. Scatter loose
  // poppet stones, fractured slate and lime around the kerbs, and bench
  // stonework in the deepening gutter on both sides.
  const chipped=new T.DodecahedronGeometry(.61,0)
  const pc=chipped.attributes.position
  for(let k=0;k<pc.count;k++){
    const x=pc.getX(k),y=pc.getY(k),z=pc.getZ(k)
    pc.setXYZ(k,x*(.87+.42*y)+.19*z*z,y+.146*x,z-.122*x*x)
  }
  chipped.computeVertexNormals()
  for(let i=0;i<28;i++){
    const x=r(-20,20),z=pick([-1.41,-5.037,-4.68,-2.048])+r(-.36,.34)
    const radius=r(.33,1.52),side=r(-.41,.41)
    for(let j=0;j<23;j++){
      const q=r(-1,1),u=q*radius+x,v=z+side*q+r(-.42,.42)
      const length=r(.042,.243)
      const width=length*r(.27,.9),height=length*r(.34,.69)
      push(chipped,stone,pick(j%4?rubble:lime),u,height*.26,v,length,height,width,r(-.44,.39),r(-PI,PI),r(-.55,.27))
      shadow(u,v,length*1.23,width*1.98,.71)
    }
  }
  for(let i=0;i<68;i++){
    const x=r(-20.89,20.98),z=r(-5.494,-1.203)
    const c=pick([0x68645a,0x8c846d,0x897c6b,0x5c5444,0x857e6e])
    box(wood,c,x,.022,z,r(.16,.71),.017,r(.017,.11),r(-.028,.026),r(-PI,PI),r(-.05,.04))
  }
  // Weathered strips of paper and the spilled contents of a stationer's bag.
  const page=paper(256,344,'#cbb085')
  page.strokeStyle='#643a23';page.lineWidth=3;page.strokeRect(9,8,239,328)
  page.fillStyle='#6e241e';page.font='bold 49px STKaiti, KaiTi, serif';page.textAlign='center'
  page.fillText('單貨進',128,64)
  page.strokeStyle='#765437';page.lineWidth=1.63
  for(let j=0;j<=7;j++)for(let i=0;i<7;i++){
    page.strokeRect(18+j*27,91+i*34,27,34)
    for(let k=0;k<5;k++){
      page.fillStyle='rgba(68,51,34,.76)'
      page.fillRect(21+j*27+r(0,11),98+i*34+r(0,14),r(1,8),r(1,5))
    }
  }
  dapple(page,1.43)
  const sheets=material(page,null,{side:T.DoubleSide})
  for(let i=0;i<19;i++){
    const x=i<11?r(-14.86,-11.71):r(6.08,9.28),z=r(-6.611,-1.88),yaw=r(-PI,PI)
    const g=new T.PlaneGeometry(.24,.331,7,6)
    const p=g.attributes.position
    for(let j=0;j<p.count;j++){
      const u=p.getX(j),v=p.getY(j)
      p.setXYZ(j,u,.014*(1+sin(47*u))+.044*(v+.165)**2,-v+.013*sin(9*v))
    }
    g.computeVertexNormals()
    push(g,sheets,pick([0xe1d6bc,0xc4b7a1,0x7a7066]),x,.012,z,1,1,1,0,yaw)
  }
  // Asphalt wheel ruts and boot impressions break up the tilework seen
  // when looking sharply down through the windows.
  const {dirt}=api
  function prints(a,b,n){
    const angle=Math.atan2(a[1]-b[1],b[0]-a[0])-PI/2
    for(let i=0;i<n;i++){
      const t=i/n,side=i%2?-1:1
      const x=(a[0]+(b[0]-a[0])*t)*16,z=-(a[1]+(b[1]-a[1])*t)*16
      dirt.save();dirt.translate(512+x,z);dirt.rotate(angle+r(-.19,.245));dirt.translate(side*1.37,0)
      dirt.fillStyle='rgba(32,23,14,'+r(.33,.86)+')'
      dirt.fillRect(-.82,-2,.19+1.28,1.26)
      for(let k=0;k<4;k++)dirt.fillRect(-.799,-.49+.59*k,1.615,.46)
      dirt.restore()
    }
  }
  prints([-5.6,-1.2],[4.68,-4.2],16)
  prints([7.73,-.61],[10.73,-9.137],14)
  prints([-9.57,-.6],[-19.45,-5.519],18)
  prints([18.768,-6.881],[6.92,-1.386],17)
  finish()
  return t=>{tWind.value=t}
}

