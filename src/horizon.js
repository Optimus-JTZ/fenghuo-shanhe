import * as T from '../vendor/three.module.js'

// All landmarks are invented. Keep the warehouses on the towpath low and
// reserve two gaps in the skyline for the distant buildings across the road.
const pi=Math.PI,tau=pi*2
const warmStone=0xcdbaa2,limestone=0xbaa990,oxide=0x465a58,black=0x28282a,
  lead=0x434848,clay=0xad8469,glass=0x424d50,steel=0x464542,earth=0x86634c
export function skyline(api){
  const {put,box,rod,lit,line,cable,ball,arch,dome,waterTank,shore}=api
  let seed=192641
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const range=(a,b)=>a+(b-a)*rnd(),one=xs=>xs[Math.floor(rnd()*xs.length)]
  const tile=new T.BoxGeometry(),copper=new T.CylinderGeometry(.14,1,1,8)
  const light=[0xdec8a4,0xc68d53,0xffc177,0xf2dcb2,0xffaf6d,0xd59f69]
  const block=(x,z,w,h,d,y,c=warmStone,brick=false)=>box(c,x,y+h*.5,z+d*.5,w,h,d,brick?1:2,brick?1.98:1.63)
  const cornice=(x,z,w,h,d,c=limestone)=>{
    box(steel,x,h-.222,z+d*.5,w+.21,.12,d+.28)
    box(c,x,h-.057,z+d*.5,w+.58,.28,d+.6)
    box(lead,x,h+.137,z+d*.5,w+.75,.103,d+.76)
  }
  function sash(x,y,z,w,h,style,litRate,side=0){
    const c=one(light),power=rnd()<litRate?range(.23,1.1):.012
    const dx=side?side:0,dz=side?0:-1
    function trim(color,a,b,depth,dw,dh,dd){
      if(side)box(color,x+depth*dx,y+b,z+a,dd,dh,dw)
      else box(color,x+a,y+b,z+depth*dz,dw,dh,dd)
    }
    trim(black,0,0,.06,w+.21,h+.17,.133)
    lit(power<.02?glass:c,x+.14*dx,y,z+.14*dz,side?.046:w,h,side?w:.046,power)
    trim(style===1?clay:limestone,0,-h*.5-.09,.137,w+.34,.137,.32)
    if(style!==2)trim(black,0,h*.194,.18,w,.092,.066)
    if(style!==3)trim(black,0,0,.18,.089,h,.055)
    if(style===1&&side===0){
      for(const end of [-1,1])trim(earth,end*(w*.5+.065),0,.126,.133,h,.172)
      trim(clay,0,h*.5+.148,.147,w+.34,.197,.279)
    }
  }
  function rooms(x,z,w,d,base,n,style,litRate=.24,height=3.04){
    const h=n*height,bays=Math.max(2,Math.round(w/(style===2?2.36:2.73)))
    const c=style===1?one([0xba846a,0x996957,0xbb9781]):style===2?0xb39975:0xbdafa0
    block(x,z,w,h,d,base,c,style===1)
    for(let k=0;k<bays;k++){
      const u=x+w*((k+.5)/bays-.5)
      if(style===2)box(0x665e55,u,base+h*.5,z-.012,1.64,h-.12,.106)
      for(let f=0;f<n;f++){
        const y=base+(f+.54)*height
        sash(u,y,z-(style===2?.08:0),style===2?1.24:1.41,height*.57,style,litRate)
        if(style===2&&f>0)box(0x393c41,u,y-1.55,z-.121,1.22,.58,.075)
        if(style===0&&f===n-1)arch(u,y+.67,z-.221,.827,.183,limestone)
      }
    }
    for(let s of [-1,1]){
      const u=x+s*w*.5
      for(let a=0;a<3;a++)if(style!==2)box(0xdcc7ad,u-s*.13,base+h-.16-a*.31,z-.125,.532,.233,.25)
      // Leave a visible return on each side of central towers for oblique views.
      if(Math.abs(x)<18||s*x<0){
        const sides=Math.max(2,Math.round(d/3.08))
        for(let j=0;j<sides;j++)for(let f=0;f<n;f++){
          sash(u,base+(f+.54)*height,z+d*(j+.5)/sides,1.192,height*.55,3,litRate*.62,s)
        }
      }
    }
    if(style===0||style===2){
      for(let j=0;j<=bays;j++){
        const u=x+w*(j/bays-.5)
        box(style===0?warmStone:limestone,u,base+h*.5,z-.211,.292,h+.18,.491)
        if(style===2){
          box(0xe0d3b9,u,base+h*.5+.21,z-.49,.143,h+.37,.145)
          box(0xb08860,u,base+h+.173,z-.316,.384,.462,.43)
        }
      }
    }
    for(let f=1;f<n;f++)if(style!==2){
      const y=base+f*height
      box(style===1?earth:warmStone,x,y,z-.074,w+.335,.254,.231)
      if(style===0){
        box(steel,x,y-.129,z-.184,w+.42,.094,.26)
        box(limestone,x,y+.117,z-.213,w+.47,.135,.39)
      }
    }
    cornice(x,z,w,base+h,d)
    return base+h
  }
  // Four pitched planes meet a flat ridge. Adjacent dormers stand proud of
  // the sloping surface rather than occupying the same plane as the wall.
  function mansard(x,y,z,w,d,rise,tone=lead){
    const g=new T.BufferGeometry(),p=[],ind=[]
    const draw=(a,b,c)=>{const j=p.length/3;p.push(...a,...b,...c);ind.push(j,j+1,j+2)}
    const corners=[]
    for(const [sx,sz] of [[-1,-1],[1,-1],[1,1],[-1,1]])corners.push([
      [x+sx*(w*.5+.33),y,z+d*.5+sz*(d*.5+.31)],
      [x+sx*w*.369,y+rise*.81,z+d*.5+sz*d*.306],
      [x+sx*w*.29,y+rise,z+d*.5]
    ])
    for(let j=0;j<4;j++){
      const v=corners[j],q=corners[(j+1)%4]
      for(let k=0;k<2;k++){
        draw(v[k],v[k+1],q[k]);if(k===0||j%2===0)draw(q[k],v[k+1],q[k+1])
        line(0x363838,...v[k],...v[k+1],.131)
      }
      line(0x27282b,...v[1],...q[1],.119)
    }
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ind);g.computeVertexNormals()
    put(g,tone,0,0,0,1,1,1)
    box(steel,x,y+rise,z+d*.5,w*.632,.18,.25)
    const n=Math.floor(w/3.2)
    for(let j=0;j<n;j++){
      const px=x+w*.8*((j+.5)/n-.5),py=y+rise*.346
      box(0x736755,px,py,z+1.02,1.54,rise*.58,1.75)
      sash(px,py,z+.138,.91,1.18,3,.246)
      line(steel,px-.91,py+rise*.231,z-.035,px,py+rise*.231+.57,z-.035,.161)
      line(steel,px+.91,py+rise*.231,z-.035,px,py+rise*.231+.57,z-.035,.161)
      box(lead,px,py+rise*.231,z+.699,1.67,.152,1.49)
    }
    for(let j=0;j<2+Math.floor(w/9);j++){
      const px=x+range(-w*.4,w*.4),pz=z+d*range(.39,.68)
      box(0xa37c61,px,y+rise*.7,pz,.71,rise+range(1.3,3.62),.84,1,1.8)
      box(earth,px,y+rise*1.17+.66,pz,.965,.182,1.09)
    }
  }
  function finial(x,y,z,h=3.6){
    rod(steel,x,y+h*.5,z,.053,h)
    ball(0xa4936a,x,y+h*.74,z,.138,.18,.138)
  }
  function crown(x,y,z,r,h){
    rod(0xb8a48e,x,y+.483,z,r+.075,.95)
    put(copper,0x31625d,x,y+h*.5+.895,z,r,h,r,0,pi/8)
    for(let j=0;j<8;j++){
      const a=(j+.5)*tau/8,u=Math.sin(a)*r,v=Math.cos(a)*r
      line(0x89968d,x+u,y+.89,z+v,x+u*.14,y+.89+h,z+v*.14,.139)
    }
    rod(0xa2855b,x,y+h+.898,z,r*.20,.39);finial(x,y+h+1.08,z,4.2)
  }
  function loft(x,z,w,d,n){
    const top=rooms(x,z,w,d,shore,n,1,.21)
    mansard(x,top,z,w,d,4.3,one([0x484749,0x7e4732,0x655c50]))
    for(let s of [-1,1]){
      const u=x+s*(w*.5-.258)
      block(u,z-.361,.69,top-shore+1.26,.638,shore,0xb39079,true)
      box(limestone,u,top+1.265,z-.075,.921,.174,.978)
    }
  }
  function hotel(x,z,w,n){
    const y=rooms(x,z,w,11.42,shore,n,0,.308)
    mansard(x,y,z,w,11.42,4.9)
    for(let s of [-1,1]){
      const u=x+s*(w*.5-1.26)
      const top=rooms(u,z-.77,4.16,4.2,shore,n+1,0,.387)
      rod(lead,u,top+.34,z+1.27,2.528,.43)
      put(dome,oxide,u,top+.5,z+1.27,2.303,2.286,2.302)
      finial(u,top+2.66,z+1.27,2.76)
    }
  }
  // Stepped central high-rise with projecting fluted piers and a lantern.
  function shaft(x,z,w,stories){
    const h=rooms(x,z,w,13,shore,stories,2,.312)
    const t=rooms(x+.125,z+.94,w*.67,11.6,h,2,2,.28)
    const r=rooms(x+.125,z+2,w*.42,7.73,t,2,2,.49)
    for(let s of [-1,1]){
      const u=x+s*w*.394
      box(limestone,u,(h+shore)*.5+.73,z-.359,.81,h-shore+1.612,.763)
      for(let i=-1;i<2;i++)box(0xdecab1,u+i*.27,(h+shore)*.5+.893,z-.766,.106,h-shore+1.916,.17)
      const f=x+.125+s*w*.173
      box(0xc9b695,f,(r+h)*.5+.63,z+.419,.596,r-h+1.325,.931)
      box(limestone,f,r+1.24,z+.439,.739,.254,1.059)
      for(let i=-1;i<2;i++)box(0xead7b7,f+i*.205,(r+h)*.5+.576,z-.084,.084,r-h+1.19,.12)
      for(let k=0;k<3;k++){
        box(0x7a6550,x+.125+s*(.94+.644*k),r+1.22-k*.388,z+2.199,.42,2.989-.761*k,.991)
        lit(0xf4c884,x+.125+s*(.94+.644*k),r+1.26-k*.391,z+1.681,.112,2.4-.69*k,.116,.315)
      }
    }
    box(lead,x+.125,r+1.09,z+5,3.2,2.59,3.98)
    rod(steel,x+.125,r+3.15,z+4.69,.526,1.75)
    finial(x+.125,r+3.99,z+4.69,4.53)
  }
  function exchange(x,z,w,d){
    const h=rooms(x,z,w,d,shore,5,0,.267)
    const q=rooms(x+w*.236,z-1.06,5.3,6.8,h,2,0,.346)
    const xx=x+w*.236
    for(let s of [-1,1])box(limestone,xx+s*2.644,(h+shore)*.5,z-.464,.59,h-shore+1.5,1.284)
    box(0xbba98d,xx,(h+shore)*.5,z-.556,5.39,h-shore,1.241,2,1.69)
    for(let j=0;j<4;j++)for(let i of [-1,1])sash(xx+i*1.11,shore+4.751+j*3.04,z-1.21,1.37,2.05,2,.44)
    rod(lead,xx,q+.4,z+2.33,3.22,.74)
    crown(xx,q+.741,z+2.33,3.19,7.29)
    mansard(x-w*.217,h,z,w*.54,d,3.64,0x5a4941)
  }
  function mill(x,z,w,num,top){
    const m=w/num
    for(let j=0;j<num;j++){
      const u=x+m*((j+.5)-num/2)
      const y=rooms(u,z+.35*(j%2),m,11,shore,top-(j%2),1,.158)
      const h=m*.274
      for(const s of [-1,1]){
        put(tile,lead,u+s*m*.248,y+h*.5,z+5.31,Math.hypot(h,m*.5)+.53,.31,11.91,0,0,-s*Math.atan2(h,m*.5))
        for(let k=0;k<3;k++)box(0x9e7250,u+s*(.5-k*.147)*m,y+(k+.5)*h*.333,z+.21,m*(k===2?.318:.21),h*.333+.13,.45,1,2.1)
      }
      for(let k=0;k<3;k++)box(0xa87b5a,u,y+(k+.5)*h*.333,z+.33,m*(1-k*.317),h*.333+.092,.47,1,1.75)
      arch(u,y+.43,z-.098,.695,.145,earth)
      box(black,u,y+.63,z-.129,1.03,.511,.126)
      rod(steel,u+m*.38,y+1.683,z+3,.173,3.682)
    }
  }
  hotel(-74,100,21.6,6)
  loft(-54,98,15.17,10,6)
  mill(-39.95,99.3,13.2,2,5)
  const h=rooms(-38,112,14.1,12,shore,7,2,.24)
  waterTank(-34.63,h,115)
  loft(-21.45,99.27,16.91,12,5)
  shaft(-2.73,104.2,17.85,7)
  loft(13.71,96.85,13.77,14,4)
  exchange(28.97,100.94,14.88,11)
  hotel(50.7,98,21.4,6)
  mill(72.5,101,19.7,3,5)
  shaft(91,103,14.89,6)
  // Low aerials on the roofs, visible between taller landmarks.
  for(let [x,z,w,y] of [[-74,100,22,16],[-42,112,13,18.89],[-3,104,16,18.99],[49.77,98,19,16.05]]){
    let last=x-w*.342
    for(let i=0;i<3;i++){
      const u=x+w*.342*(i-1)
      rod(lead,u,y+2.4,z+6,.06,6.42)
      if(i>0)cable(last,y+5.43,z+6,u,y+5.11,z+6,.713,.034)
      last=u
    }
  }
}

// Compressed industrial district visible above the roof line across the
// alley. Keep every vertex beyond the playable area and outside collision.
export function northernWorks(api){
  const {put,box,rod,line,cable,waterTank}=api
  const firingBrick=0xa07560,metal=0x353432
  let seed=1932087
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const cube=new T.BoxGeometry(),stacks=[]
  function chimney(x,z,h,width,active){
    const body=new T.CylinderGeometry(width*.66,width,h+3.7,13)
    put(body,firingBrick,x,(h-3.7)*.5,z,1,1,1,0,0,0,1,0,1.68)
    for(let j=0;j<6;j++)rod(metal,x,h-.21-.65*j,z,width*(.74+j*.007),j===0?.295:.122)
    for(let j=1;j<7;j++)rod(metal,x,h-3.9-j*2.36,z,width*(.756+j*.028),.093)
    for(let k of [-1,1])line(metal,x+k*.233,h*.56,z+width*.919,x+k*.233,h,z+width*.724,.049)
    for(let l=0;l<26;l++){
      const f=l/25
      box(metal,x,h-.16-f*h*.412,z+width*(.73+.191*f),.57,.042,.083)
    }
    if(active)stacks.push([x,h-.117,z,width*1.684])
  }
  function mill(x,z,h,w,bays){
    const k=w/bays
    box(firingBrick,x,h*.5-1.9,z-5,w,h+3.8,10,1,1.63)
    for(let f=0;f<3;f++){
      const cy=h-1.692-f*3.2
      box(0x8b7562,x,cy+1.569,z+.074,w+.49,.269,.348)
      for(let i=0;i<bays;i++){
        const cx=x+k*(i+.5-bays/2)
        box(0x343537,cx,cy,z+.096,k*.734,2.126,.179)
        for(let j=-1;j<=1;j++)box(rnd()>.74?0x6b6862:0x45464a,cx+k*.229*j,cy,z+.188,k*.19,1.98,.081)
        box(0x363031,cx,cy+.21,z+.246,k*.71,.109,.125)
        box(0x997b5a,cx,cy-1.145,z+.258,k*.771,.161,.264)
      }
    }
    for(let k=0;k<=bays;k++)box(0xbc9974,x-w*.5+k*w/bays,h-3.973,z+.13,.355,8.423,.511)
    for(const s of [-1,1]){
      box(black,x,h+.22,z+s*5-5,w+.51,.328,.411)
      put(cube,lead,x,h+.938,z-5+s*2.5,w+.46,.217,5.749,s*.318)
    }
    box(0x413c39,x,h+2.1,z-5,w*.79,1.05,1.46)
    box(0x51463e,x,h+2.802,z-5,w*.83,.204,1.96)
    for(let j=0;j<7;j++)box(black,x+w*((j+.5)/7-.5)*.72,h+2.089,z-4.221,w*.074,.626,.12)
    for(let p=0;p<4;p++)rod(steel,x+(.84*rnd()-.42)*w,h+2.258,z-2.91,.162,2.47)
  }
  function mast(x,z,y,h){
    for(let i=0;i<4;i++){
      const a=pi*.5*i+pi*.25,u=Math.sin(a),v=Math.cos(a)
      const r=1.987,top=.23
      line(metal,x+r*u,y,z+r*v,x+top*u,y+h,z+top*v,.149)
      for(let j=0;j<6;j++){
        const s=j/6,t=(j+1)/6,k=r+(top-r)*s,b=r+(top-r)*t
        line(metal,x+k*u,y+s*h,z+k*v,x+k*v,y+s*h,z-k*u,.116)
        line(metal,x+k*u,y+s*h,z+k*v,x+b*v,y+t*h,z-b*u,.064)
        if(j<3)line(metal,x+k*v,y+s*h,z-k*u,x+b*u,y+t*h,z+b*v,.064)
      }
    }
    rod(metal,x,y+h+.64,z,.126,2.31)
    box(metal,x,y+h-.75,z,4.44,.131,.219)
    for(let d of [-1,1])line(metal,x,y+h-.72,z,x+4.98*d,y,z,.049)
  }
  mill(2,-78.14,12.86,18.6,7)
  mill(-14.43,-82.7,17.83,13.82,5)
  mill(23.17,-81.13,15.9,22.17,8)
  mill(-53.69,-78.84,18.97,21.49,8)
  mill(64.6,-74.25,19.18,22.78,9)
  chimney(.79,-87,24.94,1.23,true)
  chimney(5.14,-89.72,17.68,.88,false)
  chimney(-44.27,-92,24.54,1.19,false)
  chimney(48.32,-86,30.88,1.68,true)
  chimney(54.26,-82,18.77,1.18,false)
  chimney(-78.29,-72,32.31,1.62,true)
  mast(-13.66,-85.54,18.41,9.37);mast(63.24,-79.12,20.69,11.76)
  waterTank(-57.51,20,-81.42)
  cable(-13.66,26.99,-85.54,.58,20.68,-86.9,2.46,.048)
  return stacks
}

// Battered timber, a few pollarded plane trees and retractable cloth hoods
// break the continuous wall of masonry without obscuring the wayfinding.
export function frontageDetails(api){
  const {put,box,rod,line,cable,shore,sidewalk,cube}=api
  let seed=177014
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const range=(a,b)=>a+(b-a)*rnd(),one=xs=>xs[Math.floor(rnd()*xs.length)]
  const tip=new T.CylinderGeometry(.45,1,1,5,1,true),leaves=new T.OctahedronGeometry(.87,0)
  const q=new T.Quaternion(),v=new T.Vector3(),up=new T.Vector3(0,1,0)
  function branch(x,y,z,a,len,thick,level){
    const u=x+Math.cos(a)*len,b=y+Math.sin(a)*len,w=z+len*range(-.56,.56)
    v.set(u-x,b-y,w-z)
    q.setFromUnitVectors(up,v.normalize())
    put(tip,level>=2?0x54473a:0x443931,(u+x)*.5,(b+y)*.5,(w+z)*.5,thick,Math.hypot(len,w-z),thick,q)
    if(level>0){
      for(const s of [-1,1])branch(u,b,w,a+s*range(.28,.85),len*range(.58,.86),thick*.56,level-1)
      if(level>1&&rnd()<.5)branch(u,b,w,a+range(-.24,.24),len*.74,thick*.56,level-1)
    }else{
      for(let j=0;j<range(1.4,4.4);j++){
        const c=one([0x6a5e39,0x6f5b30,0x75603e,0x4f5134,0x434831,0x8b6e3b])
        put(leaves,c,u+range(-.34,.34),b+range(-.19,.22),w+range(-.34,.34),range(.15,.46),range(.108,.308),range(.19,.381),range(-1,1),range(-1,1),range(-1,1))
      }
    }
  }
  for(const x of [-81.38,-57.78,-42.34,-27.71,-7.41,3.33,22.64,42.16,58.19,79.74]){
    const h=range(1.77,2.48),z=74.383
    rod(0x544334,x,shore+h*.5,z,.148,h)
    rod(0x373531,x,shore+.395,z,.202,.78)
    box(0x544b41,x,shore+.041,z,.848,.113,.89)
    for(let j=0;j<3;j++)branch(x,shore+h-.075,z,.68+j*.848,range(.911,1.428),.126,3)
  }
  for(const [x,z,w,i] of sidewalk){
    const h=shore+2.698
    const shades=[[0x7c4036,0xc1afa1],[0x6d7973,0xb5afa0],[0x546369,0xa39979],[0x726554,0xb9ab93]][i]
    for(let s=0;s<15;s++){
      const col=shades[s%2],u=x+w*((s+.5)/15-.5)
      put(cube,col,u,h-.179,z-.883,w/15+.006,.068,1.83,-.197)
      box(col,u,h-.469,z-1.778,w/15+.008,.233,.05)
    }
    for(let s of [-1,1]){
      const a=x+s*w*.486
      line(0x392f28,a,h-.297,z-1.775,a,h-1.416,z-.217,.065)
      box(0x40302b,a,h-.644,z-.199,.076,1.396,.098)
    }
    box(0x45392f,x,h-.315,z-1.762,w+.17,.067,.074)
  }
  // Side wings close the distant view where the quay curves beyond the bridge.
  for(let s of [-1,1]){
    const x=s*111,z=66
    for(let i=-2;i<4;i++){
      const h=7+range(1,6.3),u=x+s*(i%2)*2,b=z-i*8.86
      box(0x7d6c5b,u,h*.5-2.45,b,13,h,8.62,1,1.42)
      box(0x564d47,u,h-2.48,b,13.24,.51,8.97)
      for(const q of [-1,1]){
        put(cube,lead,u,h-1.61,b+q*2.21,13.63,.251,4.944,q*.344)
        box(0xa59075,u-s*6.526,h*.5-2.27,b+q*4.236,.427,h+.39,.38)
      }
      rod(steel,u-1.84*s,h-.33,b+2,.36,2.431)
      for(let f=0;f<Math.floor(h/3.3);f++)for(let k=0;k<3;k++){
        const light=rnd()>.71,px=u-s*6.541,y=f*3.24-.66,pz=b+(k-1)*2.63
        put(cube,light?0xbe9d6f:0x252627,px,y,pz,.098,1.74,1.5,0,0,0,0,light?.37:.015)
        box(lead,px-.09*s,y,pz,.083,1.82,.083)
        box(black,px-.09*s,y+.31,pz,.083,.092,1.56)
        box(limestone,px-.08*s,y-.97,pz,.339,.181,1.797)
      }
    }
    box(0x534a42,x+3*s,-3.84,64,24,2.94,48)
    for(let k=0;k<4;k++){
      const z=67-6*k
      rod(0x615442,x-s*8,.644,z,.081,6.11)
      if(k)cable(x-s*8,3.73,z,x-s*8,3.73,z+6,.391,.034)
    }
  }
}



