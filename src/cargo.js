import * as T from '../vendor/three.module.js'
import {shop,H,M,Q,sin,cos,abs,sqrt} from './cargo_stage.js'
import {aidPost} from './cargo_ward.js'

const stripe= (x,w)=>Math.exp(-((x/w)**2))
const signed=(x,p)=>Math.sign(x)*abs(x)**p
const green=0x485343,ink=0x211f1b,rust=0x70462b,ivory=0xe3d7bb,cord=0x947452,iron=0x414238,brass=0xb5905b

export function dressCargo(scene,block,m,stocks,physics){
  const root=new T.Group()
  root.name='货仓 · 粮棉与救护';scene.add(root)
  const stage=shop(root,m)
  const {r,plain,metal,glass,wood,canvas,linen,mount,box,tag,shadow,rod,ring,sphere,profile,wire,patch,finish,group,filigree}=stage
  const replaced=new Set()
  const timber=[0xf9dbaf,0xf4d4ac,0xc5a780,0xfcd6b2,0xfff4d2]
  const plank=()=>timber[Math.floor(r()*timber.length)]
  const battens=(x,y,z,w,d)=>{
    for(const f of [-1,0,1])box(wood,plank(),x+f*(w*.5-.082),y+.048,z,.108,.096,d)
    for(let k=0;k<7;k++)box(wood,plank(),x,y+.112,z-d*.5+d*(k+.5)/7,w,.034,d/7-.015)
    for(const s of [-1,1])for(const f of [-1,1]){
      box(metal,iron,x+s*(w*.5-.082),y+.055,z+f*d*.5,.09,.079,.008)
      rod(metal,iron,[x+s*(w*.5-.08),y+.12,z+f*(d*.5-.058)],[x+s*(w*.5-.08),y+.132,z+f*(d*.5-.058)],.011)
    }
    shadow(x,z,w*1.78,d*1.76,y+.007)
  }
  function coil(x,y,z,radius,loops=4){
    const w=.013
    const path=[]
    for(let k=0;k<=loops*19;k++){
      const a=k*Q/19,t=k/19
      const rr=radius-.026*t+sin(a*1.9)*.009
      path.push([x+cos(a)*rr,y+w+.004*t,z+sin(a)*rr*.87])
    }
    path.push([x+radius*.61,y+.06,z+.028],[x+radius*1.13,y+w,z+.017],[x+radius*1.69,y+w,z+.056])
    wire(plain,cord,path,w,7,1)
    filigree(()=>{
      for(let i=1;i<path.length-2;i+=2){
        const a=path[i],b=path[i+1]
        rod(plain,0x604729,[a[0]+.007,a[1]+w,a[2]],[b[0]-.007,b[1]+w*.93,b[2]],.0025,4)
      }
    })
  }
  // The rope indents the bale as it rounds the compressed corners. Each
  // bundle has a folded end seam and the label ties run under two strands.
  function bale(x,y,z,w,h,d,angle,variant=0){
    mount(x,y+.5*h,z,angle,()=>{
      const color=[0xd1b682,0xa59573,0xb5ae93,0xc2b693,0x908774][variant%5]
      const phase=Q*r()
      const bands=[-.427,-.188,.188,.427]
      const b=(u,t)=>{
        const g=Q*t,xx=u*2-1
        const edge=abs(xx)**14
        const fold=1-.124*edge
        const pinch=bands.reduce((s,p)=>s+.049*stripe(xx-p*2,.031),0)
        const yc=signed(cos(g),.32),zc=signed(sin(g),.32)
        const high=.45*sin(g*9+xx*3+phase)+.23*sin(g*17+xx*11)+.34*cos(g*4-xx*6+phase)
        const rumple=.015*high+.023*sin(xx*8+phase+g*2.2)-pinch
        const a=w*.5*(xx+.013*high*edge)
        const v=1-.33*edge-pinch*5+.07*high-.21*stripe(yc+.93,.14)
        return [a,h*.5*yc*(fold+rumple),d*.5*zc*(fold+rumple),v]
      }
      patch(linen,color,36,23,(u,t)=>[...b(u,t),u*w*3,t*(h+d)*4])
      for(const side of [-1,1]){
        const end=(side+1)/2
        patch(linen,color,23,6,(u,t)=>{
          const [x,y,z]=b(end,u),s=1-t*.985
          const knot=.018*sin(22*u+phase)*sin(4*t+3*u)
          return [x+side*(.032*t+knot),y*s,z*s,.77+.18*sin(42*u+3*t),2*y*s,2*z*s]
        })
        const seam=[]
        for(let i=0;i<30;i++)seam.push(b(end,i/30).slice(0,3))
        wire(plain,0x735b3f,seam,.005,5,1,true)
        const path=[]
        for(let j=0;j<28;j++){
          const [xx,yy,zz]=b(j/27,side>0?.25:.75)
          path.push([xx,yy-h*.27,zz*.998])
        }
        wire(plain,0x967e5e,path,.0036,4,1)
      }
      for(const [id,xx] of bands.entries()){
        for(let k of [-1,1]){
          const p=[]
          for(let j=0;j<26;j++){
            const u=xx+.5+k*.0032+sin(j*1.3+xx)*.0016
            const [x,y,z]=b(u,j/26)
            p.push([x,y*1.036,z*1.032])
          }
          wire(plain,k===-1?0x745032:0x9e7b53,p,.0095,5,1,true)
        }
        const [,yy,zz]=b(xx+.5,.25)
        sphere(plain,cord,xx*w,yy,zz+.017,.021,.036,.016)
        if(id===1)wire(plain,cord,[[xx*w,yy,zz+.026],[xx*w+.016,-.073,zz+.027],[xx*w-.011,-.13,zz+.018]],.005,5)
      }
      for(const f of [-1,1]){
        const depth=f*d*.512
        const dw=Math.min(w*.30,.47),dh=Math.min(h*.46,.38)
        // The shipping slip is a separate cut rectangle tied onto the cover.
        const xx=w*(.061*sin(phase*4)-.027)*f
        wire(plain,cord,[[f*-.188*w,.062,depth],[xx-.05,.145,depth*1.05],[xx,.10,depth*1.04]],.0042,5)
        tag(variant%2?13:12,xx,-.013,f*(d*.522+.01),dw*.47,dh*.64,f>0?0:M,0,.16*f*cos(phase),0xe6d8c8)
      }
      shadow(0,0,w*1.43,d*1.45,-h*.5+.005)
    })
  }
  function cotton(x,z,count,v=0){
    battens(x,0,z,1.52,1.3)
    const b=block(x,z,1.57,1.42,.128+count*.593)
    const s=physics.site('cotton',b,.128+.593)
    for(let k=0;k<count;k++){
      const y=.128+k*.593,angle=(r()-.5)*.098
      const draw=()=>bale(x,y,z,1.397,.61,1.17,angle,k+v)
      if(!k)draw()
      else stage.capture(physics.part(s,x,y+.297,z,1.397,.598,1.17,26,0,angle),draw)
    }
  }
  function sack(x,y,z,theight,torn=false){
    const ph=r()*Q
    const col=r()>.5?0xf7e0bc:0xd5bd91
    const R=.226,profileAt=(v,a)=>{
      const rad=R*(.912+sin(M*v)*.16-.066*stripe(v,.094)-(torn?.11:.74)*stripe(v-.9,.14))
      const f=sin(a*7+v*6+ph)+.73*cos(a*14-v*8)+.52*sin(a*19+v*3)
      const wave=(.007+.016*v**4)*f+.011*cos(29*v+sin(a*7+ph))
      const h=v*theight+.016*f*v**4
      return [x+(rad+wave)*sin(a)+.046*v*v,y+h,z+(rad+wave)*.91*cos(a),.88+.045*f-.38*stripe(v,.12)]
    }
    patch(canvas,col,29,17,(a,k)=>[...profileAt(k,a*Q),a*3,k*1.42])
    const loop=[]
    for(let k=0;k<36;k++)loop.push(profileAt(1,Q*k/36).slice(0,3))
    wire(plain,0xa98760,loop,.012,5,1,true)
    if(torn){
      sphere(plain,0x7b674d,x+.04,y+theight-.067,z,.196,.063,.178)
      filigree(()=>{
        for(let i=0;i<126;i++){
          const a=r()*Q,d=.156*sqrt(r()),b=x+.047+sin(a)*d,c=z+cos(a)*.91*d
          sphere(plain,r()>.5?0xb1915a:0xdabc7c,b,y+theight-.003-d*d*1.39,c,.013,.01,.008,0,r()*Q)
        }
      })
    }else{
      for(let j=0;j<3;j++)ring(plain,j===2?0x68543a:0x98744b,x+.036,y+theight*.879+.012*j,z,.089,.008,H,0,16)
      sphere(canvas,0xd8bd92,x+.046,y+theight-.016,z,.106,.044,.098)
      wire(plain,cord,[[x+.05,y+theight*.884,z+.071],[x+.111,y+theight*.69,z+.186],[x+.094,y+theight*.56,z+.23]],.006)
    }
    shadow(x,z,.857,.73,y+.007)
  }
  function grainPallet(x,z){
    battens(x,0,z,1.49,1.3)
    const site=physics.site('grain',block(x,z,1.57,1.42,.934),.128)
    for(const s of [-1,0,1])for(const d of [-1,1]){
      const xx=x+.47*s,zz=z+d*.271,h=.63+r()*.16
      stage.capture(physics.part(site,xx,.132+h*.5,zz,.46,h,.426,12),()=>sack(xx,.132,zz,h,s===0&&d<0))
    }
    filigree(()=>{for(let i=0;i<135;i++){
      const a=r()*Q,len=.074+r()**2*.665
      sphere(plain,r()<.6?0xc6a15e:0xdabf8a,x+.11+len*cos(a),.009,z-.791+sin(a)*len,.012,.007,.008,0,r()*Q)
    }})
  }
  function barrel(x,z,h=.91,R=.312,lid=true){
    const metalBands=[.035,.197,.501,.829,.96]
    const radius=t=>R*(.85+.15*sin(t*M))
    for(let j=0;j<18;j++){
      patch(wood,plank(),3,8,(u,t)=>{
        const a=(j+.011+.978*u)/18*Q
        const k=radius(t)*(1+.006*cos(j*13))
        return [x+k*sin(a),h*t,z+k*cos(a),.95-.24*(t<.05?1:0),t*1.3,(u+j)/9]
      })
    }
    for(const t of metalBands){
      const rad=radius(t)
      profile(metal,iron,x,0,z,[[rad-.008,t*h-.022],[rad+.012,t*h-.022],[rad+.013,t*h+.021],[rad-.008,t*h+.022]],36)
      for(let k=0;k<5;k++){
        const a=k*Q/5+.57
        sphere(metal,0x73634b,x+(rad+.016)*cos(a),t*h,z+(rad+.016)*sin(a),.008,.008,.008)
      }
    }
    if(lid){
      for(let k=-3;k<=3;k++){
        const w=R*1.695*sqrt(1-(k/3.55)**2)
        box(wood,plank(),x,h-.024,z+R*k*.235,w,.017,R*.232)
      }
      rod(wood,0xad8462,[x+R*.41,h-.017,z],[x+R*.41,h+.009,z],.03,10)
    }
    ring(wood,0xc9b497,x,h-.006,z,R*.85,.012,H)
    if(!lid){
      rod(plain,0x211a13,[x,h*.27,z],[x,h*.28,z],R*.955,32)
      profile(wood,0xa48b6b,x,0,z,[[R*.821,h],[R*.955,h*.53],[R*.956,h*.273]],36)
    }
    shadow(x,z,1.33,1.26)
  }
  function storedOil(x,z){
    const site=physics.site('drum',block(x,z,1.49,1.36,.975))
    for(const [dx,dz,h,radius,lid] of [[-.322,-.285,.91,.32,true],[.352,-.292,.823,.315,false],[-.201,.335,.974,.34,true]]){
      const xx=x+dx,zz=z+dz
      stage.capture(physics.part(site,xx,h*.5,zz,radius*2,h,radius*2,18),()=>{
        barrel(xx,zz,h,radius,lid)
        if(dz>0)coil(x-.2,.96,z+.332,.164,3)
      })
    }
  }
  function wagon(x,z){
    const site=physics.site('wagon',block(x+.355,z,1.9,1.4,1.406),.773)
    // Low Chinese two-wheeled freight barrow. Split ash spokes, pear-shaped
    // hub and iron tyre. The load rests on wooden cross-bearers over the axle.
    mount(x,0,z,.033,()=>{
      const axle=.15,center=.493,wh=.738
      rod(metal,ink,[axle,center,-.68],[axle,center,.68],.051,16)
      for(const s of [-1,1]){
        const q=s*.593
        for(let i=0;i<14;i++){
          const a=Q*i/14
          const shaft=(dist,off=0)=>[axle+cos(a)*dist,center+sin(a)*dist,q+off*s]
          rod(wood,plank(),shaft(.077,.014),shaft(.432),.024,7,.016)
          rod(metal,iron,shaft(.338),shaft(.363),.019,8)
        }
        for(let j=0;j<16;j++){
          const a=(j+.5)*Q/16
          box(wood,plank(),axle+cos(a)*.444,center+sin(a)*.444,q,.061,.177,.077,0,0,a)
          sphere(metal,0xa98e66,axle+.454*cos(a),center+.454*sin(a),q+s*.039,.011,.011,.009)
        }
        ring(metal,0x625e55,axle,center,q,.474,.019,0,0,64)
        ring(metal,0x282c29,axle,center,q+s*.024,.473,.018,0,0,64)
        rod(wood,0xebbc87,[axle,center,q-.064],[axle,center,q+.064],.103,20)
        rod(metal,iron,[axle,center,q+.037*s],[axle,center,q+.092*s],.079,16)
        rod(metal,brass,[axle,center,q+.092*s],[axle,center,q+.099*s],.037,6)
        shadow(axle,q,1.06,.349)
        box(wood,plank(),.327,.606,.42*s,1.8,.084,.102)
        box(wood,0xe7bd85,-.176,.69,.38*s,2.625,.068,.076,0,0,-.062)
        rod(wood,plank(),[-1.52,.775,.38*s],[-1.19,.756,.38*s],.036,12)
        rod(metal,ink,[-1.187,.756,.38*s],[-1.14,.753,.38*s],.039,12)
        rod(wood,0xc29263,[-.518,.655,.37*s],[-.67,.022,.374*s],.039,8)
        rod(metal,ink,[-.659,.075,.374*s],[-.68,.011,.374*s],.043,9)
        shadow(-.67,.374*s,.39,.39)
        for(const xx of [-.488,1.196]){
          box(wood,plank(),xx,.894,.478*s,.068,.45,.066)
          box(metal,iron,xx,1.101,.478*s,.076,.049,.072)
          for(const y of [.834,1.019])sphere(metal,brass,xx,y,.515*s,.009,.009,.009)
        }
        for(let h of [.84,1.011])box(wood,plank(),.35,h,.426*s,1.84,.091,.04)
      }
      for(let j=0;j<13;j++)box(wood,plank(),-.518+.143*j,wh,0,.136,.054,.936)
      stage.capture(physics.part(site,x+.593,1.074,z-.0196,1.02,.602,.791,21,0,.095),()=>{
        bale(.593,.769,0,1.02,.61,.791,.062,2)
        for(const x of [.288,.857]){
          wire(plain,cord,[[x,.712,-.487],[x,.978,-.49],[x,1.267,-.401],[x,1.386,-.31],[x,1.396,0],[x,1.354,.32],[x,1.009,.49],[x,.711,.486]],.014,6,3)
          wire(plain,0x765231,[[x,.711,-.487],[x-.03,.865,-.493],[x+.04,.892,-.492],[x+.052,.755,-.49],[x-.05,.44,-.45]],.008,5,3)
        }
      })
      coil(-.226,.772,0,.218,4)
      tag(11,.346,1.014,-.451,.72,.082,M)
      shadow(.24,0,2.74,2.04)
    })
    // Keep the open end of the shafts clear behind the grips.
    block(x-.99,z,1.12,.911,.802)
  }
  function scales(x,z){
    mount(x,0,z,M,()=>{
      box(metal,iron,0,.123,0,.99,.191,1.1)
      box(metal,green,0,.226,0,1.07,.071,1.19)
      for(let j=-3;j<=3;j++)box(wood,plank(),j*.145,.272,0,.142,.053,1.16)
      for(const f of [-1,1])for(const k of [-1,1]){
        rod(metal,ink,[.416*f,.045,.458*k-.057],[.416*f,.045,.458*k+.057],.049,12)
      }
      shadow(0,0,2,2.15)
      const post=-.442
      profile(metal,green,0,.29,post,[[.145,0],[.146,.051],[.102,.062],[.068,.154],[.06,.86],[.078,.892],[.078,.969],[.103,.982],[.104,1.06]],28)
      rod(metal,brass,[0,1.349,post],[0,1.42,post],.083,16)
      for(const a of [-1,1]){
        box(metal,iron,a*.073,1.455,post,.046,.23,.146)
        rod(metal,green,[a*.4,.313,post],[a*.04,.701,post],.018)
      }
      rod(metal,brass,[0,1.488,post-.113],[0,1.488,post+.114],.039,15)
      box(metal,0x977746,.104,1.489,post+.108,1.18,.067,.051)
      for(let j=0;j<62;j++){
        const len=(j%5===0?.041:.023)
        box(plain,ink,-.179+j*.01265,1.517-len*.5,post+.135,.004,len,.003)
      }
      for(let k of [-.164,.304,.435]){
        box(metal,iron,k,1.477,post+.101,.094,.12,.079)
        box(metal,brass,k,1.459,post+.13,.064,.071,.046)
      }
      rod(metal,brass,[-.391,1.499,post+.11],[-.391,1.261,post+.11],.01)
      for(let j=0;j<3;j++)rod(metal,ink,[-.391,1.248+j*.046,post+.11],[-.391,1.292+j*.046,post+.11],.092-j*.013,21)
      tag(14,.649,1.49,post+.136,.056,.053)
      box(metal,0x816b49,0,.965,post+.068,.251,.107,.021)
      tag(10,0,.965,post+.08,.239,.094)
      sack(.074,.306,.137,.636,true)
      tag(5,-.308,.304,.296,.254,.32,0,-H,-.078)
    })
    block(x,z,1.4,1.18,.964);block(x,z+.43,1.36,.233,1.61,.94)
  }

  group('甲部 · 北栈')
  for(const [x,z,n] of stocks){
    let hit=true
    if(x===-17.8||x===-10.5)cotton(x,z,x===-17.8?4:3,2)
    else if(x===-15.7||x===-7.5||x===.7||x===7.9)grainPallet(x,z)
    else if(x===-5.95)storedOil(x,z)
    else hit=false
    if(hit)replaced.add(x)
  }
  group('乙部 · 衡器')
  wagon(7.934,7.7);scales(10.296,7.72)
  replaced.add(7.1);replaced.add(8.7);replaced.add(10.3)
  group('丙部 · 中道')
  for(const [x,z] of stocks){
    let hit=true
    if(x===-2.5||x===-.9||x===-6.75||x===9.5||x===15||x===16.6||x===16.2)cotton(x,z,x===-2.5||x===16.6?4:x===16.2?2:3,1)
    else if(x===-10)storedOil(x,z)
    else hit=false
    if(hit)replaced.add(x)
  }
  aidPost(stage,block)
  for(const x of [-18.6,-17,-15.4,-14.2])replaced.add(x)
  group('東壁 · 交收牌簿與吊裝工具')
  // Remnant of a freight office. Vertical rails, wood ledgers and the brass
  // roller all sit against the masonry, beyond the outer edge of the aisle.
  mount(19.683,0,6.233,-H,()=>{
    box(wood,plank(),0,1.75,0,1.65,1.374,.068)
    tag(6,0,1.75,.036,1.56,1.26)
    for(let f of [-1,1]){
      box(wood,plank(),.797*f,1.75,.042,.079,1.39,.064)
      box(wood,plank(),0,1.75+f*.659,.042,1.655,.076,.064)
      for(let j of [-1,1])sphere(metal,brass,f*.796,1.75+j*.614,.086,.012,.012,.009)
    }
    box(wood,plank(),0,1.09,.093,1.56,.049,.178)
    for(let k=0;k<5;k++)rod(plain,ivory,[-.483+k*.19,1.127,.12],[-.35+k*.19,1.127,.129],.011,7)
    for(let i=0;i<4;i++)tag(5,-1.33+(i%2)*.277,1.58+(i>>1)*.435,.065,.267,.401,0,0,.012*cos(i*7.1))
    box(wood,plank(),1.633,1.942,.016,1.315,.193,.079)
    for(let i=0;i<3;i++){
      const xx=1.167+.467*i
      rod(metal,iron,[xx,1.969,.049],[xx,1.954,.175],.018)
      for(let k=0;k<6;k++){
        const loop=[]
        for(let j=0;j<25;j++){
          const a=Q*j/25
          loop.push([xx+(.14+.012*k)*sin(a),1.419+.522*cos(a)+.008*sin(a*7),.071+k*.017+.007*sin(a*4)])
        }
        wire(plain,(k+i)%2?cord:0x755137,loop,.013,5,1,true)
      }
      wire(plain,cord,[[xx-.15,1.603,.113],[xx-.201,1.217,.09],[xx-.196,.58,.103],[xx-.103,.298,.11]],.014,6)
    }
  })
  group('西壁 · 消防水桶')
  const pails=physics.site('bucket',block(-19.385,3.26,.321,2.419,1.863,1.26))
  mount(-19.64,0,3.26,H,()=>{
    box(wood,plank(),0,1.854,0,2.715,.177,.1)
    tag(15,0,2.308,.034,.943,.394)
    for(let i=0;i<4;i++){
      const xx=-.964+i*.648
      rod(metal,iron,[xx,1.86,.04],[xx,1.89,.317],.019)
      stage.capture(physics.part(pails,-19.408,1.47,3.26-xx,.316,.335,.32,2.5),()=>{
        wire(metal,iron,Array.from({length:17},(_,j)=>[xx+.159*cos(j*M/16),1.638+.234*sin(j*M/16),.23]),.0064)
        profile(metal,0xba4535,xx,1.305,.232,[[.002,0],[.124,0],[.164,.325],[.151,.329],[.135,.301],[.108,.039],[.002,.023]],22)
        for(const [y,rad] of [[1.313,.124],[1.472,.146],[1.637,.165]])ring(metal,iron,xx,y,.232,rad,.007,H)
        sphere(metal,brass,xx,1.536,.382,.013,.013,.006)
      })
    }
  })
  group('乙部 · 倉儲編號')
  for(const [x,z,dx,k] of [[-2.5,13.5,0,4],[7.94,7.7,0,10],[15.826,14,0,4]]){
    const y=x>12?3.027:2.818
    const s=z-.347
    for(const j of [-1,1]){
      wire(metal,iron,[[x+.54*j,4.239,s],[x+.541*j,y+.192,s]],.006)
      ring(metal,brass,x+.54*j,y+.187,s,.023,.004)
    }
    const board=physics.site('board',block(x,s,1.47,.06,y+.17,y-.17))
    stage.capture(physics.part(board,x,y,s,1.47,.339,.056,4),()=>{
      box(wood,plank(),x,y,s,1.47,.339,.046)
      for(let side of [-1,1])tag(k,x,y,s+side*.026,1.391,.315,side>0?0:M)
    })
  }
  const update=finish()
  update.replaced=replaced
  return update
}
