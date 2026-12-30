import * as T from '../vendor/three.module.js'
import {rng,texture} from './materials.js'
import {scans} from './props.js'
import {cityAir11} from './cityAir11.js'

// Only the roof has a view down both sides of the block. Coordinates below
// follow the shortened bridge and the market already built at street level.
// The outlying lots and loading equipment are period interpretations.
const G=-24.54,PI=Math.PI,{cos,sin}=Math
const street=1,red=2,render=3,slate=4,glass=5,wood=6,lamp=7
const iron=0x443d36,soot=0x332d28,trim=0xada18c,stone=0x948773,lead=0x565556
const vertexShader=`
  attribute vec2 treatment;
  varying vec3 P,N,tint;
  varying vec2 finish,st;
  void main(){
    vec4 v=modelMatrix*instanceMatrix*vec4(position,1.);
    P=v.xyz;
    mat3 m=mat3(instanceMatrix);
    N=normalize(m*(normal/vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2]))));
    tint=instanceColor;
    finish=treatment;st=uv;
    gl_Position=projectionMatrix*viewMatrix*v;
  }`
const fragmentShader=`
  varying vec3 P,N,tint;
  varying vec2 finish,st;
  uniform float clock,dark;
  uniform sampler2D brick,plaster,gravel,boards,shade;
  uniform vec4 fires[6];
  float hash(vec2 x){
    vec3 p=fract(x.xyx*vec3(.1131,.0963,.1021));p+=dot(p,p.yzx+33.3);
    return fract((p.x+p.y)*p.z);
  }
  float edge(float x){return min(fract(x),1.-fract(x));}
  void main(){
    vec3 n=normalize(N);
    vec3 v=P-cameraPosition;
    float d=length(v),kind=finish.x;
    vec2 uv=abs(n.y)>.56?P.xz:vec2(abs(n.x)>abs(n.z)?P.z:P.x,P.y);
    float h=P.y+24.54;
    vec3 body=tint;
    vec3 sun=normalize(vec3(.85,.39,.46));
    float key=max(dot(n,sun),0.);
    float top=max(0.,n.y);
    float ao=mix(.62,1.,smoothstep(.3,8.,h));
    float sheen=0.;
    if(kind>.5 && kind<1.5){
      vec3 rubble=texture2D(gravel,uv*.173).rgb;
      vec3 patches=texture2D(plaster,uv*.047).rgb;
      float damp=smoothstep(.22,.57,patches.r+.09*rubble.g);
      vec2 paving=uv*vec2(1.86,3.14);paving.x+=.5*mod(floor(paving.y),2.);
      float seam=min(edge(paving.x),edge(paving.y));
      float flags=mix(.53,1.,smoothstep(.0,.094,seam))*(.81+.24*hash(floor(paving)));
      body*=mix(vec3(.72),rubble*1.68,.51)*mix(1.,flags,1.-smoothstep(17.,38.,d));
      body*=.86+patches.g*.39;
      ao=.93*texture2D(shade,vec2((P.x+90.)/180.,1.-(P.z+44.)/108.)).r;
      sheen=.18*damp*max(.06,1.-abs(v.y/d))*ao;
    }
    if(kind>1.5&&kind<3.5){
      vec3 stains=texture2D(plaster,uv*.113).rgb;
      vec3 surface=kind<2.5?texture2D(brick,uv*.38).rgb*1.87:stains*1.28;
      body*=clamp(surface+.25,vec3(.36),vec3(1.54));
      body*=.63+.37*stains.g;
      float runoff=texture2D(plaster,uv*vec2(.174,.026)).r;
      body*=.73+.39*runoff;
      ao*=.66+.34*smoothstep(.05,1.44,min(st.y,1.-st.y)*8.);
    }
    if(kind>3.5&&kind<4.5){
      vec3 mottling=texture2D(plaster,P.xz*.21).rgb;
      float seam=mix(.74,1.,smoothstep(.01,.1,edge(P.z*3.5)));
      float ridge=.79+.25*cos(P.x*37.9);
      body*=vec3(.59)+mottling*.87;
      body*=mix(vec3(1.),vec3(seam*ridge),1.-smoothstep(21.,52.,d));
      ao*=.84+.13*smoothstep(.01,.134,st.y);
    }
    if(kind>5.5&&kind<6.5)body*=.51+texture2D(boards,uv*.51).rgb*1.86;
    vec3 diffuse=mix(vec3(.29,.34,.399)+key*vec3(1.69,1.18,.747)+top*vec3(.171,.239,.31),
                     vec3(.083,.142,.248)+(.28*key+.73*top)*vec3(.124,.241,.381),dark);
    vec3 col=body*(diffuse*ao);
    col+=sheen*mix(vec3(.62,.599,.57),vec3(.057,.12,.21),dark);
    if(kind>4.5&&kind<5.5){
      float frame=min(edge(st.x*3.),edge(st.y*4.));
      float crossbar=mix(.28,1.,smoothstep(.009,.087,frame));
      vec3 sky=mix(vec3(.223,.254,.287),vec3(.019,.041,.077),dark);
      float broken=hash(floor(st*vec2(3.,4.))+floor(P.xy*.19)+floor(P.z*.31));
      vec3 skyArt=sky*(.19+.37*st.y+.35*pow(1.-abs(dot(n,v/d)),3.))*mix(.062,.97,smoothstep(.095,.19,broken));
      float cover=1.-.65*step(.73,fract(st.x+.47*finish.y));
      vec3 glow=vec3(1.,.514,.168)*dark*finish.y*cover*(.64+.36*st.y);
      col=(skyArt*(.51+.29*finish.y)+glow)*crossbar;
    }
    if(kind>6.5)col+=finish.y*vec3(1.,.467,.112)*(.27+.73*dark);
    for(int j=0;j<6;j++){
      vec3 delta=fires[j].xyz-P;
      float dist=dot(delta,delta);
      if(dist>905.)continue;
      float pulse=.84+.13*sin(13.47*clock+float(j))+.044*cos(29.341*clock-5.2*float(j));
      float weight=(.16+.84*max(dot(delta,n)*inversesqrt(.03+dist),0.))*fires[j].w*pulse;
      col+=vec3(1.,.241,.032)*(.13+body)*weight/(2.3+dist);
    }
    vec3 dir=normalize(v);
    float sunward=pow(max(dot(dir,normalize(vec3(-.61,.335,-1.))),0.),7.);
    float veil=1.-exp(-.000089*d*d);
    vec3 haze=mix(vec3(.246,.265,.284)+sunward*vec3(.23,.179,.123),vec3(.027,.052,.093),dark);
    col=mix(col,haze,min(.985,veil*(1.08-.14*smoothstep(0.,20.,h))));
    gl_FragColor=vec4(col,1.);
  }`

export function backdrop11(parent){
  const group=new T.Group()
  group.name='北市场 · 仓栈与沿河街巷';parent.add(group)
  const rnd=rng(37102711),r=(a,b)=>a+(b-a)*rnd(),pick=a=>a[Math.floor(rnd()*a.length)]
  const fires=[
    [-39,G+.91,40.1,44],[58,G+1.01,52.48,32],[-59,G+6.4,-8.9,170],
    [55,G+7.1,-24.2,134],[-22,G+11.2,-61,184],[34,G+12.1,-68,157]]
  const uniforms={clock:{value:0},dark:{value:0},brick:{value:scans.brick_Diffuse},plaster:{value:scans.plaster_Diffuse},
    gravel:{value:scans.rubble_Diffuse},boards:{value:scans.wood_Diffuse},shade:{value:null},
    fires:{value:fires.map(v=>new T.Vector4(...v))}}
  const material=new T.ShaderMaterial({vertexShader,fragmentShader,uniforms})
  const parts=new Map(),rect=new T.BoxGeometry(),tube=new T.CylinderGeometry(1,1,1,12),taper=new T.CylinderGeometry(.54,1,1,17)
  const rock=new T.IcosahedronGeometry(1,0)
  const v=new T.Vector3(),scale=new T.Vector3(),Q=new T.Quaternion(),A=new T.Euler(),M=new T.Matrix4(),up=new T.Vector3(0,1,0)
  const footprints=[],districts=[]
  // The bank, deck and ramp move with the east bridge. The outlying west
  // lots move in the opposite direction to make room for the 64 m roof.
  let district=0
  const X=x=>district===2?x+Math.sign(x)*12:district?x+12:x
  const Z=z=>district?z+34:z
  function cast(x,z,w,d,h,fade=.52){footprints.push([X(x),Z(z),w,d,h,fade])}
  function put(shape,x,h,z,w,y,d,c,k=0,gain=0,ax=0,ay=0,az=0,quat=null){
    x=X(x);z=Z(z)
    const region=w>69?0:z>29?x<0?1:2:z<-26?3:x<0?4:5
    const id=region*8+(shape===rect?0:shape===tube?1:shape===taper?2:3)
    let data=parts.get(id)
    if(!data)parts.set(id,data={shape,transforms:[],colors:[],surface:[],lod:[]})
    const len=data.colors.length
    M.compose(v.set(x,G+h,z),quat||Q.setFromEuler(A.set(ax,ay,az)),scale.set(w,y,d))
    const width=w+y+d-Math.min(w,y,d)-Math.max(w,y,d)
    data.lod.push(k===lamp||width>.141||Math.max(w,y,d)>5?0:width>.06?1:2)
    M.toArray(data.transforms,len*16);data.colors.push(c);data.surface.push(k,gain)
  }
  const box=(x,y,z,w,h,d,c,k=0,a=0,b=0,t=0,g=0)=>put(rect,x,y,z,w,h,d,c,k,g,a,b,t)
  const pole=(x,h,z,r,l,c)=>put(tube,x,h,z,r,l,r,c)
  const beam=(x,y,z,X,Y,Z,s,c=iron)=>{
    v.set(X-x,Y-y,Z-z)
    const len=v.length()
    if(len<.001)return
    Q.setFromUnitVectors(up,v.normalize())
    put(rect,(x+X)*.5,(y+Y)*.5,(z+Z)*.5,s,len,s,c,0,0,0,0,0,Q)
  }
  function wire(a,b,sag,s=.027,c=0x2b2622){
    let old=a
    for(let i=1;i<=13;i++){
      const f=i/13,p=a.map((v,k)=>v+(b[k]-v)*f-(k===1?4*f*(1-f)*sag:0))
      beam(...old,...p,s,c);old=p
    }
  }
  function finish(){
    const col=new T.Color()
    for(const data of parts.values()){
      const geometry=data.shape.clone(),size=data.colors.length,limits=[]
      const treatment=new Float32Array(2*size)
      geometry.setAttribute('treatment',new T.InstancedBufferAttribute(treatment,2))
      const mesh=new T.InstancedMesh(geometry,material,size)
      let n=0
      for(let lod=0;lod<3;lod++){
        for(let i=0;i<size;i++)if(data.lod[i]===lod){
          M.fromArray(data.transforms,i*16);mesh.setMatrixAt(n,M)
          treatment[2*n]=data.surface[2*i];treatment[2*n+1]=data.surface[2*i+1]
          mesh.setColorAt(n++,col.setHex(data.colors[i]))
        }
        limits.push(n)
      }
      mesh.computeBoundingBox();mesh.computeBoundingSphere()
      districts.push({mesh,limits})
      mesh.name='沿江 · 连续街廓';group.add(mesh)
    }
    parts.clear()
    const map=texture(1260,756,(ctx,w,h)=>{
      ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h)
      ctx.setTransform(7,0,0,7,630,308)
      for(const [x,z,a,b,H,opacity] of footprints){
        const l=x-a/2,r=x+a/2,n=z-b/2,s=z+b/2,dx=-H*1.62,dz=-H*.83
        ctx.fillStyle='rgba(0,0,0,'+opacity+')'
        ctx.beginPath();ctx.moveTo(r,s);ctx.lineTo(l,s);ctx.lineTo(l+dx,s+dz);ctx.lineTo(l+dx,n+dz)
        ctx.lineTo(r+dx,n+dz);ctx.lineTo(r,n);ctx.closePath();ctx.fill()
        ctx.fillStyle='#0005';ctx.fillRect(l-.24,n-.23,a+.48,b+.46)
      }
      ctx.resetTransform()
      ctx.filter='blur(2px)';ctx.drawImage(ctx.canvas,0,0);ctx.filter='none'
    },false)
    map.colorSpace=T.NoColorSpace
    uniforms.shade.value=map
  }
  function stack(x,z,h,radius){
    put(taper,x,h*.5,z,radius,h,radius,0x815848,red)
    for(let i=0;i<6;i++)pole(x,h-i*1.193-.54,z,radius*(.598+.028*i),.12,iron)
    pole(x,h-.17,z,radius*.615,.24,0x9c8372)
    pole(x,h+.018,z,radius*.48,.052,soot)
    for(let y=5;y<h-1;y+=.62){
      const u=radius*(1-y/h*.46)
      beam(x-u-.037,y,z-.19,x-u-.037,y,z+.19,.047)
    }
  }
  function tank(x,z,h,radius=1.38){
    for(const a of [-1,1])for(const b of [-1,1]){
      const u=x+a*radius*.65,f=z+b*radius*.65
      box(u,h+1.13,f,.131,2.32,.129,iron)
      if(a===1)beam(u,h,f,x-radius*.65,h+2.25,f,.076)
      else beam(u,h,f,u,h+2.25,z-b*radius*.65,.076)
    }
    box(x,h+2.31,z,2.2*radius,.21,2.2*radius,iron)
    put(tube,x,h+3.6,z,radius,2.45,radius,0x705641,wood)
    for(let j=0;j<4;j++)pole(x,h+2.57+j*.703,z,radius*1.041,.095,iron)
    pole(x,h+4.92,z,radius*1.09,.197,lead)
    pole(x,h+5.108,z,radius*.87,.214,lead)
    beam(x-radius-.23,h,z,x-radius-.23,h+5.16,z,.055)
  }
  function warehouse(x,z,w,d,levels,salt,style=0){
    const floor=style===1?3.08:3.42,h=levels*floor+.52
    const c=style===1?pick([0x8b5c43,0x71534a,0x936959,0x896759]):pick([0xbcb199,0xc3b299,0xb9b4a8,0x948572])
    const face=style===1?red:render
    box(x,h*.5,z,w,h,d,c,face)
    cast(x,z,w,d,h)
    for(let dir=0;dir<4;dir++){
      const side=dir%2,s=dir<2?1:-1
      if(!side&&s===-1&&z<0)continue
      if(side&&x*s>0)continue
      const L=side?d:w,F=side?w:d
      const count=Math.max(2,Math.round(L/(style===1?3.45:3.93)))
      const bay=L/count
      const part=(off,y,depth,W,H,D,color,k=0,g=0)=>{
        const u=off,v=(F*.5+depth)*s
        box(x+(side?v:u),y,z+(side?u:v),side?D:W,H,side?W:D,color,k,0,0,0,g)
      }
      part(0,.419,.06,L,.87,.22,0x534a41)
      part(0,h+.067,.07,L+.29,.308,.34,trim)
      part(0,h-.327,.12,L+.32,.139,.38,stone)
      for(let i=0;i<=count;i++){
        const u=i*bay-L*.5
        const center=Math.abs(u)<L*.32&&style===0
        const H=h+(center?.837:.35)
        part(u,H*.5,.112,.376,H,.4,style===1?0x936855:trim,face)
        part(u,H+.053,.12,.533,.135,.523,0xb7ad96)
        if(i===count)continue
        const acc=u+bay*.5
        for(let j=0;j<levels;j++){
          const Y=floor*(j+.5)+.35
          if(j===0&&!side&&i%3===salt%3){
            part(acc,1.321,.1,bay*.776,2.68,.23,iron)
            for(let k=0;k<8;k++)part(acc,.25+.289*k,.236,bay*.74,.057,.074,lead)
            part(acc,2.69,.51,bay*.935,.162,1.25,lead)
            continue
          }
          const stained=rnd()<.072
          part(acc,Y,.024,bay*.731,1.97,.084,0x212020)
          put(rect,x+(side?(F*.5+.085)*s:acc),Y,z+(side?acc:(F*.5+.085)*s),
              bay*.652,1.803,.056,0x34383a,glass,stained?r(.36,.838):r(0,.051),0,side?PI/2:0,0)
          part(acc,Y-.96,.169,bay*.816,.156,.427,trim)
          part(acc,Y+.964,.143,bay*.818,.107,.291,stone)
          if(Math.abs(x)<61&&z>0){
            part(acc,Y,.129,.079,1.87,.073,iron)
            part(acc,Y+.306,.136,bay*.714,.077,.08,iron)
          }
        }
      }
      if(!style){
        part(0,h+.301,.096,L*.372,.651,.281,trim)
        part(0,h+.724,.118,L*.211,.34,.316,stone)
        for(let j=-1;j<=1;j++)part(j*.71,h+.28,.292,.351,.797,.103,0x766c5a)
      }
    }
    if(style===1){
      const elev=d*.148
      for(const s of [-1,1])box(x,h+elev*.48,z+s*d*.25,w+.33,.24,d*.539,lead,slate,s*.286)
      box(x,h+elev,z,w+.51,.254,.34,iron)
      for(let i=0;i<Math.floor(w/6);i++)box(x-w*.396+i*5.644,h+elev,z-1,.52,1.731,.58,0x825e48,red)
    }else{
      box(x,h+.156,z,w-.21,.179,d-.16,lead,slate)
      box(x-w*.25,h+1.17,z+.635,4.31,2.22,3.81,c,face)
      box(x-w*.25,h+2.383,z+.635,4.56,.27,4.12,lead)
      for(let i=0;i<5;i++)box(x-w*.25,h+.61+i*.23,z+2.608,2.21,.146,.13,iron)
      if(salt%2)tank(x+w*.225,z-.815,h+.271,1.05)
      if(Math.abs(x)<68)for(let i=0;i<4;i++){
        const u=x-w*.283+i*w*.193
        box(u,h+.314,z-d*.292,.216,.524,1.13,lead)
        box(u,h+.576,z-d*.292,.479,.127,1.277,iron)
      }
    }
  }
  // Road from the market to the northern abutment. Extend the bridge deck
  // down to the market with a shallow incline and keep its towpath clear.
  box(0,-.344,-57,270,.37,155,0x7e7971,street)
  box(0,-.154,27,268,.31,54,0x918675,street)
  district=1
  box(0,.38,20.44,265,1.07,1.47,0x908474,street)
  box(0,-2,24.77,269,4.029,5.26,0x756e65,render)
  box(0,1.035,23.354,272,.169,6.5,0x756d61,street)
  box(32,1.291,10.08,15.68,.247,17.22,0x898271,street,-.159)
  for(const s of [-1,1]){
    box(32+s*6.821,1.42,10.08,1.92,.36,17.21,trim,render,-.159)
    for(let j=0;j<14;j++){
      const h=.26+j*.199
      box(32+s*7.49,h*.49,2.22+j*1.24,.943,h,1.26,stone,render)
      box(32+s*7.601,h+.369,2.22+j*1.24,.362,1.033,1.26,trim,render)
      if(j%4===1)pole(32+s*7.601,h+1.053,2.22+j*1.24,.131,.31,iron)
    }
    beam(32+s*7.601,1.098,1.55,32+s*7.601,3.965,18.92,.23,trim)
    box(32+s*4.68,1.453,10.08,.13,.029,17.18,0x5f564b,0,-.159)
  }
  for(let i=0;i<11;i++)box(30+(i%2)*2.17,.243,1.53+i*.263,4.53,.29,.392,0x776553,6,0,.061*i)
  district=2
  for(const [x,z,w,d,n,s,k] of [
    [-44.8,10.92,17.85,10.14,4,1,0],[-63.81,10.41,16.12,10.42,3,2,1],[-83.4,11.48,18.21,10.67,4,3,0],
    [52.3,10.46,18.92,9.88,3,2,1],[72.54,11.77,17.51,10.54,4,1,0],[91.35,10.643,16.25,9.97,4,3,0],
    [-55.98,-1.75,13.3,8.12,3,1,1],[52.44,-1.999,11.83,8.73,3,1,1]
  ])warehouse(x,z,w,d,n,s,k)
  district=0
  for(const s of [-1,1]){
    for(let j=0;j<2;j++){
      const x=s*(j?61.6:57.86),z=9.25+j*11.36
      warehouse(x,z,j?17.4:15.89,9.537,j?4:3,j,j)
      warehouse(s*83.42,z,18.48,9.969,j?3:4,j,1-j)
    }
    warehouse(s*104.718,17.518,15.917,24.58,4,2,0)
    stack(s*77.036,15.52,21.57,1.307)
    for(let j=0;j<4;j++){
      const z=-12-j*12.961,x=s*r(56,60)
      warehouse(x,z,r(12,16),r(9,11),j===1?2:j===3?4:3,j,1)
      warehouse(s*r(77,79),z,r(14,18),r(9,10),j%2?3:4,j,j%2)
      if(!(j%2))stack(x+s*9.88,z,r(18,24),1.19)
    }
    for(let k=0;k<3;k++){
      const z=-7-k*22.82
      warehouse(s*99.98,z,16,18.12,k+3,k,0)
    }
    stack(s*89,-27,25.31,1.348)
    stack(s*92.6,-29,21.54,.851)
    district=1
    for(let k=0;k<6;k++){
      const x=s*(21.64+k*8.69)
      box(x,1.176,26.14,8.69,.311,.586,stone)
      for(let j=0;j<4;j++){
        const u=x+j*2.08*s
        if(u>24&&u<40)continue
        box(u,1.384,26.84,.31,.76,.34,stone)
        pole(u,1.888,26.84,.189,.134,iron)
      }
    }
    district=0
  }
  for(const [x,z,w,n] of [[-29,-68.7,12,4],[46,-67,14,3],[65,-62,17,4],[-74,-57.24,17,4],[-66,-89,10,5],
    [-91,-52,17,4],[86,-58,13,3],[39,-87,9,3]])warehouse(x,z,w,8.56,n,1,1)
  for(const [x,z,h,s] of [[-68,-49,16,.84],[73,-57,19,.98],[-69,-51,20,.82],[38,-72,21,.89]])stack(x,z,h,s)
  // Quayside awnings, cable poles, market debris and individual packing cases.
  const timbers=[0x675040,0x675448,0x796243,0x574534]
  function load(x,z,base,n){
    for(let i=0;i<n;i++){
      const y=base+.421+i*.823,c=pick(timbers)
      box(x,y,z,1.21,.82,.871,c,wood)
      for(const s of [-1,1]){
        box(x+.435*s,y,z,.061,.842,.913,iron)
        box(x,y+.334*s,z,1.24,.092,.899,pick(timbers),wood)
      }
    }
    cast(x,z,1.22,.91,n*.83,.68)
  }
  function shelter(x,z,w,broken){
    const count=Math.ceil(w/1.51)
    for(let i=0;i<count;i++){
      const u=x-w*.5+(i+.5)*w/count,fallen=broken&&i<2
      if(i%2===0)for(let s of [-1,1]){
        pole(u,1.345,z+s*1.387,.084,2.69,iron)
        beam(u,2.69,z+s*1.367,u+.613,2.69,z,.066)
      }
      for(let s of [-1,1]){
        const y=fallen?1.271:2.897
        box(u,y,z+s*.84,w/count+.014,.089,1.77,pick([0x66483b,0x825c44,0x70614b,0x544a3e]),wood,s*.236,0,fallen?.947:0)
        box(u,2.565,z+s*1.413,w/count+.014,.234,.111,iron)
        if(!fallen&&rnd()<.7)load(u,z+s*.751,0,1+(rnd()>.54))
      }
    }
    cast(x,z,w,3.42,2.76,.67)
  }
  // Loading yard between the old market wings and the river approach.
  for(const side of [-1,1]){
    const x=side*39.61
    for(let j=0;j<5;j++){
      const z=7.813+5.174*j
      pole(x,3.345,z,.125,6.69,0x534031)
      box(x,6.076,z,1.817,.112,.144,iron)
      if(j)for(let a=-1;a<=1;a++)
        wire([x+a*.763,6.229,z-5.174],[x+a*.763,6.229,z],.291,.026)
      for(let a=0;a<3;a++)load(x-side*(2.112+a*1.364),z+.96,0,1+Math.floor(rnd()*2.28))
      if(j%2===1)shelter(x+side*4.985,z+1.284,6.227,side<0&&j===1)
    }
    for(let j=0;j<83;j++){
      const u=x+r(-6,6),z=r(5.94,32.97),k=r(.08,.356)
      put(rock,u,k*.32,z,k*1.539,k,k*.829,pick(timbers),0,0,rnd(),rnd(),rnd())
    }
  }
  district=2
  shelter(-29.28,11.26,9.427,true);shelter(-30.12,16.037,8.32,false)
  shelter(46.19,1.559,7.37,true)
  for(let i=0;i<9;i++){
    load(-22.764,1.664+i*1.423,0,1+Math.floor(rnd()*2))
    if(i%3)load(22.66,1.892+i*1.341,0,1+Math.floor(rnd()*2))
  }
  district=1
  for(let i=0;i<87;i++){
    const x=r(-85,85)
    if(x>21&&x<43)continue
    load(x,r(21.4,25.69),1.16,1+Math.floor(rnd()*3))
  }
  district=2
  for(const s of [-1,1])for(let i=0;i<185;i++){
    const t=i%3===0
    const x=s<0?r(-34,-22):t?r(41,58):r(20.65,23.87),z=s<0?r(1.5,9.273):t?r(16.27,19.32):r(1.47,16)
    const size=r(.072,.274)
    put(rock,x,size*.26,z,size*1.6,size*.8,size,pick([0x74503b,0x86735c,0x54493e,0x564132]),0,0,rnd(),rnd(),rnd())
    cast(x,z,size*2.2,size,size*.54,.57)
  }
  district=1
  const posts=[-98,-79,-63,-47,-32,-16,-2,12,23.24,41.14,53,67,84,102]
  for(let i=0;i<posts.length;i++){
    const x=posts[i],z=19.09,H=6.72+.41*sin(x)
    pole(x,H*.5,z,.135,H,0x4a392c)
    box(x,H-.47,z,.17,.126,2.17,iron)
    cast(x,z,.38,.38,H)
    for(let j=-1;j<=1;j++){
      pole(x,H-.339,z+j*.941,.092,.271,0x9b947f)
      if(i)wire([posts[i-1],6.52+.41*sin(posts[i-1]),z+j*.941],[x,H-.199,z+j*.941],.57+.16*j,.033)
    }
    if(i%2===1){
      beam(x,H-.768,z,x,H-1.31,z+1.536,.066)
      pole(x,H-1.32,z+1.53,.334,.125,iron)
      put(tube,x,H-1.489,z+1.53,.151,.267,.151,0xffce83,lamp,.99)
    }
  }
  // A working jetty narrows the distant bend, concealing the end of the
  // water mesh without closing the channel. Timber piling meets the water.
  for(const s of [-1,1]){
    box(s*114,-.491,33.53,24,3.065,15.13,0x554b3e,red)
    box(s*105.22,.926,39.11,6.56,.378,22.37,stone,render)
    for(let j=0;j<7;j++){
      const z=29.3+j*6.44
      box(s*100.6,.833,z,3.72,.369,6.516,0x806c58,wood)
      for(let p=0;p<4;p++){
        const q=z+p*1.58-2.31
        pole(s*98.89,-.459,q,.188,3.806,iron)
        pole(s*98.89,1.367,q,.218,.13,stone)
        if(j%2===0&&p%2===1)load(s*100.61,q,1.036,1+(p===3))
      }
      if(j===2||j===4){
        pole(100.75*s,4.914,z,.246,8.114,iron)
        beam(100.74*s,1.137,z,95.33*s,7.24,z,.241,iron)
        beam(100.74*s,8.816,z,95.33*s,7.24,z,.081)
        beam(100.74*s,8.816,z,102.43*s,1.291,z+3.614,.048)
        beam(100.74*s,8.816,z,102.43*s,1.291,z-3.614,.048)
        beam(95.33*s,7.24,z,95.33*s,3.226,z,.055)
        box(s*95.33,3.07,z,.363,.356,.226,iron)
      }
    }
    for(let i=0;i<5;i++){
      const x=s*(45.3+i*11.43),z=28.1
      for(const f of [-1,1]){
        box(x+f*2.12,.053,z,.278,3.03,.273,iron)
        beam(x+f*2.12,-.761,z,x-f*2.12,1.241,z,.14)
      }
      box(x,1.13,z,6.447,.319,2.849,0x655449,wood)
      load(x-2.154,z,1.295,2);load(x-.799,z,1.295,1)
      pole(x+1.92,3.761,z,.124,5.09,iron)
      beam(x+1.92,4.915,z,x+1.92,5.087,z+1.447,.074)
      put(tube,x+1.92,4.935,z+1.427,.174,.26,.174,0xffcf91,lamp,1.21)
    }
  }
  // Drainage, ceramic isolators and a suspended tackle on the west store.
  district=2
  for(const z of [6.56,15.28]){
    pole(-35.39,7.37,z,.092,14.58,iron)
    for(let h=1;h<14;h+=1.28)pole(-35.39,h,z,.124,.104,lead)
  }
  const rack=-35.396
  for(let i=0;i<6;i++){
    const y=6.406+i*.44
    box(rack,y,9.519,.28,.059,.77,iron)
  }
  box(rack,10.95,10.989,.305,.141,9.476,lead)
  for(let i=0;i<25;i++){
    const z=6.356+i*.369
    box(rack+.29,11.44,z,.051,1.019,.051,iron)
    if(i%4===0)beam(rack+.29,10.86,z,rack-.358,10.41,z,.067,iron)
  }
  box(rack+.29,11.953,10.778,.058,.079,8.92,iron)
  for(const z of [9.36,12.348]){
    beam(-35.8,14.61,z,-32.919,14.42,z,.091)
    beam(-35.8,13.64,z,-32.919,14.42,z,.102)
    wire([-32.97,14.419,z],[-32.81,8.543,z],.016,.041)
  }
  box(-32.84,8.54,10.854,.196,.19,3.18,iron)
  district=0
  cast(0,27,64,54,24.5)
  finish()
  const air=cityAir11(group,uniforms,fires)
  return (time,night,cam,quality)=>{
    air(quality)
    uniforms.clock.value=time
    uniforms.dark.value=night?1:0
    for(const {mesh,limits} of districts){
      const d=mesh.boundingBox.distanceToPoint(cam)
      const tier=quality==='low'?0:quality==='auto'?(d<31?2:d<65?1:0):d<78?2:1
      mesh.count=limits[tier]
      mesh.visible=mesh.count>0
    }
  }
}
