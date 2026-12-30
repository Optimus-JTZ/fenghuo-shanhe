import {H,M,Q,sin,cos,abs,sqrt} from './cargo_stage.js'

export function aidPost(stage,block){
  const {r,plain,metal,glass,wood,canvas,linen,mount,box,tag,shadow,rod,ring,sphere,profile,wire,patch,group,filigree}=stage
  const enamel=0xf4dfac, navy=0x334257,white=0xe5dac2,dark=0x222524,iron=0x625c4a,olive=0x515541
  const g=(t,s)=>Math.exp(-((t/s)**2))
  const grip=(x,y,z,r1,r2,h,col,mat=metal,n=12)=>rod(mat,col,[x,y,z],[x,y+h,z],r1,n,r2)
  function folded(x,y,z,w,h,d,phase,col,material=linen){
    // Quad drape over a rounded and sagging pad. The folds tighten where
    // the linen hangs down at each end and beneath the strap.
    const sp=(x,k)=>Math.sign(x)*Math.abs(x)**k
    patch(material,col,39,23,(u,t)=>{
      const a=Q*u,b=M*(t-.5)
      const r1=sp(cos(a),.34)*sp(cos(b),.37),r2=sp(sin(a),.39)*sp(cos(b),.41),v=sp(sin(b),.61)
      const pull=g(r1+.43,.09)+g(r1-.52,.095)
      const k=sin(r1*13+phase+r2*3)+.59*sin(r1*27-r2*6)+.34*cos(r1*51+v+phase)
      const bump=.013*k+.008*sin(r2*9+phase)-.021*pull
      const dip=.025*(1-r2*r2)*(1-r1*r1)
      return [x+w*.5*r1,y+v*(h*.5+bump)-dip,z+d*.5*r2+.018*k,
        .83+.076*k+.125*v-.18*pull,u*(w+d)*3,t*2]
    })
  }
  function cot(x,z,angle,full){
    mount(x,0,z,angle,()=>{
      shadow(0,0,3.136,1.52)
      for(let s of [-1,1]){
        rod(wood,0xffdcb2,[-1.15,.604,s*.353],[1.15,.604,s*.353],.027,12)
        for(let a of [-1,1]){
          rod(metal,iron,[a*.74,.026,s*.339],[a*.74,.604,-s*.339],.023,8)
          rod(metal,dark,[a*.68,.309,0],[a*.8,.309,0],.037,11)
          box(metal,dark,a*.74,.019,s*.339,.061,.027,.084)
          shadow(a*.74,s*.339,.23,.266)
          for(let k=0;k<3;k++){
            const xx=a*(.797+k*.029)
            rod(plain,0xb8966a,[xx-.012,.604,s*.353],[xx+.012,.604,s*.353],.033,10)
          }
          box(canvas,0xd1b388,a*.727,.579,s*.32,.085,.116,.116)
        }
      }
      patch(canvas,0xc7b28f,28,16,(u,v)=>{
        const a=2*u-1,b=2*v-1
        const f=.062*(1-b*b),k=sin(a*16+3*b)+.28*cos(a*29-b*6)
        return [.943*a,.599-f+.007*k,.357*b,.82+.08*k,u*5,v*2]
      })
      folded(0,.636,0,1.89,.128,.726,2,0xa39376)
      folded(.656,.75,.019,.52,.186,.551,6,white)
      if(full){
        folded(-.224,.751,0,1.31,.166,.734,3,0x646657)
        patch(linen,0x68695c,45,29,(u,t)=>{
          const x=(u-.5)*1.41-.28,edge=Math.max(0,abs(2*t-1)-.68)*3.125
          const fold=sin(x*12+t*5.3)+.57*cos(x*23-t*4)+.28*sin(x*46+t*13)
          const z=.537*(2*t-1)-Math.sign(t-.5)*.151*edge+.022*fold*edge
          const hem=g(u-.024,.015)+g(u-.916,.014)
          const y=.837-.29*(edge**1.33)+.024*fold+.033*sin(t*4)*sin(x*4.2)+.008*hem
          return [x+.037*sin(8*t),y,z,.91+.128*fold-.29*hem,u*3,t*3]
        })
      }else{
        for(let i=0;i<3;i++)folded(-.58,.741+.081*i,-.01,.544,.107,.608,3+i*1.91,i===0?0x646151:0xc0b199)
        // Rolled grey-blue blanket, its spiral continues over the end.
        rod(linen,0x777e7c,[-.503,.992,-.251],[-.503,.992,.251],.111,24)
        for(let k of [-1,1]){
          ring(plain,0x5a4234,-.503,.992,k*.147,.113,.012,0,0,26)
          const p=[]
          for(let j=0;j<64;j++){
            const a=j*.41
            p.push([-.503+cos(a)*(.009+j*.00153),.992+sin(a)*(.009+j*.00153),.253*k])
          }
          wire(linen,0x464f52,p,.004,4,1)
        }
        tag(5,.101,.703,.032,.188,.256,0,-H,.22)
      }
    })
    block(x,z,2.273,.933,full?.91:1.102)
  }
  function basin(x,y,z,k){
    const R=k*.169
    profile(glass,enamel,x,y,z,[[.001,0],[R*.72,0],[R*.82,.016],[R,.086],[R*.96,.086],[R*.78,.018],[.001,.008]],34)
    ring(glass,navy,x,y+.088,z,R,.006,H)
    grip(x,y+.046,z,R*.862,R*.869,.002,0x526769,glass,30)
    shadow(x,z,R*3,R*2.85,y+.001)
    // Used gauze hanging over the rim.
    patch(linen,0xf4eedc,14,23,(u,t)=>{
      const a=t*M
      return [x+.053+.126*(u-.5),y+.048+.059*sin(a)-.046*t*t+.005*sin(u*26+t*4),
        z-.081-.115*t+.017*sin(t*Q+u*2),.92+.125*cos(18*u+t*2),u*.3,t*.5]
    })
  }
  function roll(x,y,z,size){
    const R=.039*size,h=.106*size
    profile(linen,white,x,y,z,[[.009,0],[R,0],[R,h],[R-.003,h+.002],[.009,h+.002],[.009,0]],18)
    for(let i of [.1,.34,.66,.91])ring(linen,0xd2c2a5,x,y+h*i,z,R,.002,H,0,20)
    for(let j=0;j<4;j++)ring(linen,0xb9ac8d,x,y+h+.0025,z,R*(.32+j*.201),.001,H,0,17)
    shadow(x,z,R*3,R*3,y+.002)
  }
  function medicine(x,y,z,k){
    const tint=k%2?0x322116:0x2a3932,h=.144+.014*(k%3)
    profile(glass,tint,x,y,z,[[.001,0],[.039,0],[.046,.009],[.046,h-.036],[.043,h-.031],[.017,h-.011],[.017,h],[.02,h],[.02,h+.009],[0,h+.009]],21)
    grip(x,y+h+.007,z,.015,.017,.025,0xd7ba83,plain)
    grip(x,y+.031,z,.0465,.0465,.057,0xe5cc98,plain,24)
    tag(8,x,y+.062,z-.047,.039,.052,M)
    ring(glass,0x48351b,x,y+h,z,.018,.003,H)
    shadow(x,z,.161,.171,y+.001)
  }
  function medicalChest(x,y,z,w,h,d){
    box(wood,0xa2a875,x,y+h*.5,z,w,h,d)
    box(wood,0x9aa472,x,y+h+.033,z,w+.015,.064,d+.022)
    for(let s of [-1,1]){
      for(let k of [-1,1]){
        box(metal,iron,x+w*.363*s,y+h*.5,z+d*.5*k,.036,h+.153,.018)
        box(metal,iron,x+(w*.5-.034)*s,y+.034,z+d*.5*k,.078,.059,.018)
        for(let f of [.16,.73])sphere(metal,0xd4b779,x+w*.363*s,y+h*f,z+(d*.5+.009)*k,.006,.006,.005)
      }
      box(metal,iron,x+w*.363*s,y+h+.069,z,.037,.011,d+.02)
      box(metal,0x885935,x+w*.26*s,y+h-.023,z-d*.5-.017,.048,.084,.021)
    }
    tag(3,x,y+h*.5,z-d*.5-.016,h*.74,h*.74,M)
    tag(3,x+w*.5+.009,y+h*.5,z,h*.79,h*.79,H)
    shadow(x,z,w*1.42,d*1.77,y+.002)
  }
  function screen(x,z,angle,w){
    mount(x,0,z,angle,()=>{
      for(let s of [-1,1]){
        const h=s*w*.5
        grip(h,.011,0,.019,.019,2.078,iron)
        grip(h,.021,0,.025,.025,.209,dark)
        rod(metal,iron,[h,.022,-.292],[h,.022,.292],.021)
        for(let k of [-1,1])grip(h,.005,k*.26,.034,.034,.039,dark)
        sphere(metal,0x9d8053,h,2.096,0,.028,.042,.028)
        shadow(h,0,.54,1.21)
      }
      rod(wood,0xc2a888,[-w*.5,2.027,0],[w*.5,2.027,0],.02,11)
      const sag=(u,t)=>.057*sin(47*u+1.47*t)+.021*cos(88*u+3.8*t)+.008*sin(95*u+t*8)
      patch(linen,0xd7ccad,92,23,(u,t)=>{
        const a=sin(u*M)
        const b=sag(u,t)
        const rip=t<.045?.052*abs(sin(u*127))**6:0
        const seam=g(u-.026,.005)+g(u-.971,.004)
        return [(u-.5)*(w-.052),.276+1.683*t-.069*(1-t)*a+.014*sin(29*u)+rip,b+.073*(1-t)*a,.85+.92*b-.16*seam-.29*g(t,.086),u*w*3,t*5]
      })
      for(let i=0;i<14;i++){
        const u=i/13
        const a=(u-.5)*(w-.071)
        ring(metal,iron,a,2.006,0,.038,.0037,0,H,12)
        wire(linen,0xd8c9a5,[[a,1.967,0],[a,1.929,sag(u,1)]],.007)
      }
      for(let s of [-1,1])for(let t of [.32,.72,1.41,1.76])ring(plain,0x7f6446,s*w*.49,t,0,.032,.004,H,0,8)
    })
    block(x,z,w+.045,.255+abs(w*sin(angle)),2.08)
  }
  function overhead(x,z,angle){
    mount(x,0,z,angle,()=>{
      const w=1.58
      for(let sign of [-1,1]){
        const xx=sign*.661
        wire(metal,iron,[[xx,3.994,0],[xx+.01,3.572,.02],[xx,3.207,.005]],.006)
        ring(metal,iron,xx,3.182,0,.039,.006)
        box(wood,0x816d4f,xx,3.67,0,.037,.16,.055)
      }
      box(wood,0xb19063,0,2.916,0,w,.466,.061)
      for(const f of [-1,1]){
        tag(7,.184*f,2.916,f*.0345,1.116,.416,f>0?0:M)
        tag(3,-.565*f,2.916,f*.0345,.39,.398,f>0?0:M)
      }
    })
  }
  group('西隅 · 伤员救护处')
  cot(-16.68,15.11,-.052,true)
  cot(-16.99,17.71,.05,false)
  screen(-18.155,13.025,.171,1.74)
  screen(-16.42,13.045,-.198,1.673)
  overhead(-15.06,13.076,-.96)
  // A linen station flag, readable from both the centre and west aisle.
  mount(-16.392,0,13.045,-.198,()=>{
    const cloth=(u,t)=>[(u-.5)*.834,1.17+(t-.5)*.862,.075+.043*sin(u*39+t*1.33)+.012*cos(u*61+t*3.7),.89+.12*sin(u*39+t),u,t]
    patch(linen,white,46,16,cloth)
    for(const s of [-1,1]){
      for(const row of [0,1]){
        patch(linen,0xa12319,24,8,(u,t)=>{
          const [x,y,z,k]=cloth(.5+(u-.5)*(row?.78:.229),.5+(t-.5)*(row?.229:.78))
          return [x,y,z+s*.0023,k,u*.93,t*.94]
        })
      }
    }
  })
  block(-15.321,13.14,.942,1.01,.902)
  box(wood,0xe3c6a4,-15.321,.23,13.14,.94,.46,.91)
  medicalChest(-15.34,.463,13.13,.758,.34,.626)
  folded(-15.35,.951,13.03,.581,.102,.47,2,0xb5ae92)
  folded(-15.35,1.035,13.03,.583,.107,.47,1,white)
  shadow(-15.321,13.14,1.62,1.47)
  // The south lamp's centre and the tabletop are shared with warehouse.js.
  const x=-14.2,z=16.5
  block(x,z,1.616,1.38,.93)
  box(wood,0xe3c9a4,x,.893,z,1.59,.074,1.31)
  for(const a of [-1,1])for(const b of [-1,1]){
    box(wood,0x9d8b6b,x+a*.683,.433,z+b*.564,.098,.866,.096)
    box(metal,iron,x+a*.683,.077,z+b*.564,.11,.076,.11)
    box(wood,0xcda574,x,.781,z+b*.573,1.395,.145,.05)
  }
  shadow(x,z,2.731,1.991)
  medicalChest(x-.13,.015,z,.751,.311,.62)
  medicalChest(x-.329,.936,z+.26,.744,.394,.554)
  block(x-.329,z+.26,.744,.554,1.398,.932)
  basin(x+.266,.936,z+.22,1.03)
  for(let i=0;i<4;i++)medicine(x-.622+i*.143,.936,z-.361+(i%2)*.146,i)
  for(let i=0;i<4;i++)roll(x+.018+(i%2)*.102,.934,z-.261+Math.floor(i/2)*.103,.9)
  for(let i=0;i<3;i++)roll(x-.56+i*.145,1.403,z+.254,1.27)
  tag(5,x+.408,.933,z-.061,.241,.29,0,-H,.15)
  const stretcherX=-19.23
  // A folded stretcher leans against the west wall.
  for(const s of [-1,1]){
    rod(wood,0xe1b780,[stretcherX,.016,16.42+s*.362],[stretcherX-.39,2.24,16.42+s*.362],.029,12)
    rod(metal,iron,[stretcherX-.14,.803,16.42+s*.362],[stretcherX-.225,1.31,16.42+s*.362],.034,12)
    for(let h of [.36,1.7])rod(wood,0xc49f76,[stretcherX-h*.17,h,16.043],[stretcherX-h*.17,h,16.797],.029)
  }
  patch(canvas,0xccba93,21,29,(u,t)=>[stretcherX-(.215+1.74*t)*.173+.079*sin(M*u)+.009*sin(28*u*t),.215+1.74*t,16.42+(u-.5)*.744,.9+.04*sin(10*t),u*2,t*5])
  block(stretcherX-.21,16.42,.466,.857,2.3)
  basin(-18.67,.013,17.52,1.27)
  // Padded spot on the inside of the blast screen. A rolled coat, torn
  // gauze and a basin mark the patient's side, away from the central aisle.
  mount(-13.96,0,14.06,.91,()=>{
    shadow(0,.1,1.91,2.37)
    const mat=(u,t)=>{
      const a=u*2-1,b=t*2-1
      const hem=Math.max(abs(a),abs(b))**12
      const fold=sin(a*23+b*2)+.53*sin(b*21-a*5)+.26*cos(a*51)
      return [.67*a+.02*sin(4*b),.018+.014*hem+.005*fold+.013*hem*sin(a*9+b*8),
        .89*b+.134+.021*cos(5*a),.9+.05*fold-.23*hem,u*3,t*4]
    }
    patch(canvas,0x686246,56,48,mat)
    for(const j of [.032,.968]){
      const points=Array.from({length:44},(_,i)=>mat(j,i/43).slice(0,3))
      wire(plain,0xb09b75,points,.005)
    }
    folded(-.05,.087,-.548,.92,.158,.26,9,0x4d574e)
    for(let i=0;i<3;i++)roll(-.713-i*.058,.011,.175-i*.109,.87)
    shadow(-.739,.09,.52,.63)
    patch(linen,0xf9e5c9,39,5,(u,v)=>[-.71-.18*sin(4*u)-.104*v,.015+.029*sin(14*u)**2,
      .17+.59*u+.02*cos(v*3),.83+.097*cos(u*26),u*2,v])
  })
  // The cloth is sewn onto the visible brace, with the same emblem on the
  // aisle and on the inside. It isn't treated as ballistic cover.
  for(const [xx,zz,a] of [[-13.78,11.783,M],[-13.84,12.499,0],[-11.444,13.33,H]]){
    mount(xx,0,zz,a,()=>{
      const canvasAt=(u,v,off=0)=>{
        const ripple=.73*sin(u*27+v*3)+.37*cos(u*53-v*8)
        return [(u-.5)*.78,.735+v*.839-.029*sin(u*M),.021+.016*ripple+.029*(1-v)+off,.88+.15*ripple,u*2,v*2]
      }
      patch(linen,0xe4d6ab,46,28,(u,v)=>canvasAt(u,v))
      for(let j=0;j<2;j++)patch(linen,0x922c20,29,14,(u,v)=>canvasAt(.5+(u-.5)*(j?.69:.233),.5+(v-.5)*(j?.215:.64),.004+j*.002))
      for(const s of [-1,1])sphere(metal,0x685648,s*.339,1.538,.046,.016,.016,.015)
    })
  }
}

