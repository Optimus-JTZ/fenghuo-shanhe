import * as T from '../vendor/three.module.js'
import {fallingCloth20} from './cloth20.js'
import {scans} from './props.js'
import {cutStone29} from './mason29.js'
const {PI,sin,cos,hypot,abs,min,max,ceil,sqrt}=Math,H=PI/2
const wood=0x714529,iron=0x594d41,red=0x7d3525,rope=0xac895b
export function outdoor30(k,key,x,y,z,W,h,D,material='oak',strength=.91,parent=null,ray=false){
  const {ctx,stats}=k
  const q=ctx.addPart(ctx.rect(x,y,z,W,h,D),material==='slate'||material==='brick'?'revetment':'furniture',material,
    material==='slate'?0x908477:material==='brick'?0x986246:material==='steel'?iron:wood,strength,parent,null,ray)
  q.model=key;q.taiExterior30=true
  stats.pieces.push(q)
  if(!ray&&y<2.15)ctx.claim.push([x,z,W*.5,D*.5])
  return q
}
function plate(k,q,str,x,y,z,w,h=.428,side=1){
  const {site,box,draw}=k,id=site.signs.label(str,3)
  box(q,'oak',x,y,z,w+.131,h+.122,.083,0x604331)
  draw(q,'plane',site.signs.mat,x,y,z+side*.043,w,h,1,new T.Color(id,1,1),0,side>0?0:PI)
}
// Wind is applied only to the loose hem. Detaching the rail hands the
// same torn topology to the existing stretch/shear cloth solver.
export function hanging30(k,owner,x,y,z,width,length,c,a=0,ripped=false){
  const {site,rand}=k
  const points=[],uv=[],shade=[],idx=[],sway=[]
  const nx=24,ny=10,C=cos(a),S=sin(a)
  for(let i=0;i<=nx;i++){
    const u=i/nx,pend=length*(ripped?(.912+.069*sin(i*1.744)-.327*rand()**4):.919+.036*cos(8*u+.06)+.042*rand())
    for(let j=0;j<=ny;j++){
      const v=j/ny,bend=v**1.22
      const U=(u-.5)*width+.012*bend*sin(4*u)
      const V=.071*v*sin(x+u*21+v*1.933)+.032*bend*sin(u*38+x*.23)-.051*bend
      const Y=y-v*pend-.019*sin(u*PI)
      const id=points.length/3
      points.push(x+U*C+V*S,Y,z-U*S+V*C)
      uv.push(u*width*1.329,v*length*1.322)
      const s=1-.23*rand()-.18*(1-v)**3,border=(j===8||i===1||i===nx-1)&&!ripped
      const q=new T.Color(border?0xc5ac7a:c).multiplyScalar(s)
      shade.push(q.r,q.g,q.b)
      sway.push(bend)
      if(i&&j){
        const i0=id-ny-2
        idx.push(i0,i0+1,id-1,id-1,i0+1,id)
      }
    }
  }
  const g=new T.BufferGeometry()
  for(const [key,v,n] of [['position',points,3],['uv',uv,2],['color',shade,3],['sway17',sway,1]])g.setAttribute(key,new T.Float32BufferAttribute(v,n))
  g.setIndex(idx);g.computeVertexNormals()
  let m=site.hem30
  if(!m){
    m=site.hem30=new T.MeshStandardMaterial({map:scans.twill_Diffuse,vertexColors:true,side:T.DoubleSide,roughness:.976})
    m.name='臺兒莊 · 綁在檐下的布幅'
    m.customProgramCacheKey=()=> 'tai-valance30'
    m.onBeforeCompile=s=>{
      s.uniforms.breezeTai=site.breeze27
      s.vertexShader='attribute float sway17; uniform float breezeTai;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
        float eddy30=1.97*breezeTai+position.z*.612+position.x*1.572;
        float toss30=sway17*(.104*sin(eddy30)+.031*sin(2.8*eddy30));
        transformed+=vec3(.5*toss30,.436*abs(toss30),toss30);
      `)
    }
  }
  const mesh=new T.Mesh(g,m)
  mesh.name='布幌 · '+owner.model
  mesh.userData.span20=[nx,ny];mesh.castShadow=mesh.receiveShadow=true
  site.root.add(mesh)
  const f=fallingCloth20(site,owner,mesh)
  ;(site.flags20??=[]).push(f);(owner.curtains20??=[]).push(f)
  return f
}
function lantern(k,q,x,y,z,r){
  const {draw,box,rod}=k
  draw(q,'round','linen',x,y,z,r,.91*r,r,0x9f482c)
  for(let j=0;j<12;j++){
    const a=j*PI/6,p=(s,h)=>[x+s*r*sin(a),y+h*r,z+s*r*cos(a)]
    for(const t of [-1,1])rod(q,p(.492,t*.812),p(1.04,0),.006,'oak',0xd1a86d)
  }
  for(const s of [-1,1]){
    draw(q,'tube','oak',x,y+s*.793*r,z,r*.533,.083,r*.532,0x543721)
    draw(q,'rim','steel',x,y+s*.846*r,z,r*.554,r*.554,r*.54,0xcc9558,H)
  }
  draw(q,'tube','shine',x,y-r*.926,z,r*.437,.018,r*.437,0xe88743)
  for(let i=-2;i<=2;i++)box(q,'linen',x+.019*i,y-r*1.36,z,.014,r*.796,.046,red,0,0,.034*i)
}
// The bridge canopy and market roofs fail at the corresponding feet.
// Their signs, hanging shutters and wheeled pulley hang on the same beam.
export function market30(k,x,z,W,D,eaves,caption,type='market'){
  const {site,box,draw,rod,rand}=k
  const quay=type==='river',open=type==='hoist'
  const u=(W-.312)*.5,v=(D-.292)*.5,legs=[],feet=[]
  const roof=outdoor30(k,'yardFrame30',x,eaves-.198,z,W,.251,D,'oak',1.347)
  roof.shade27=[x,z,W*.5,D*.5,.879,94,53,22]
  const beam=open?0x7d5331:quay?0x5e4630:0x6d3626
  for(const a of [-1,1])for(const b of [-1,1]){
    const X=x+a*u,Z=z+b*v,base=site.y27(X,Z)-.04
    const foot=outdoor30(k,'postFoot30',X,base,Z,.299,.293-base,.309,'slate',1.61)
    const leg=outdoor30(k,'gatePost30',X,.293,Z,.164,eaves-.491,.169,'oak',1.029,foot)
    legs.push(leg);feet.push(foot);leg.pierLoad27={legs,base:roof}
    box(foot,'slate',X,(base+.267)*.5,Z,.302,.267-base,.309,0xb09c82)
    box(foot,'slate',X,.264,Z,.263,.067,.275,0x92867a)
    box(leg,'oak',X,(eaves+.095)*.5,Z,.154,eaves-.492,.161,beam)
    for(const h of [.357,.566,eaves-.434]){
      box(leg,'zinc',X,h,Z,.177,.082,.181,iron)
      for(const f of [-1,1])draw(leg,'tube','steel',X+.055*f,h,Z+.096*b,.014,.018,.014,0x896f52,H)
    }
    rod(leg,[X,eaves-.986,Z],[X-a*.781,eaves-.16,Z],.082,'oak',beam,true)
    rod(leg,[X,eaves-.82,Z],[X,eaves-.208,Z-b*min(.636,v)],.083,'oak',wood,true)
    for(let i=0;i<3;i++)box(leg,'oak',X,eaves-.336+.081*i,Z+b*.05*i,.281+.167*i,.087,.261+.096*i,beam)
    if(quay)for(let j=0;j<7;j++)draw(leg,'rim','oak',X,.693+.022*j,Z,.122,.122,.122,rope,H,.02,.042)
  }
  roof.loss27=legs
  for(const a of [-1,1]){
    box(roof,'oak',x,eaves-.101,z+a*v,W+.121,.194,.176,beam)
    box(roof,'oak',x+a*u,eaves-.104,z,.179,.179,D+.239,wood)
  }
  if(open){
    for(const a of [-1,1])for(let j=0;j<3;j++){
      const s=(j-1)*u*.774
      rod(roof,[x+s,eaves-.085,z+a*v],[x+s,eaves+.733,z],.143,'oak',wood,true)
      box(roof,'oak',x+s,eaves-.121,z,.138,.156,D-.111,wood)
    }
    box(roof,'oak',x,eaves+.664,z,W+.192,.203,.231,beam)
    plate(k,roof,caption,x+.606,eaves-.431,z+v+.061,1.541,.375)
    return {roof,legs,feet}
  }
  const run=D*.5+.274,rise=run*(quay?.414:.301),theta=Math.atan(rise/run),length=hypot(rise,run),top=eaves+rise
  const n=ceil((W+.641)/.21),tile=(W+.641)/n
  for(const a of [-1,1]){
    box(roof,'oak',x,eaves+rise*.5-.031,z+a*run*.5,W+.581,.116,length,0x714a2e,theta*a)
    for(let j=0;j<n;j++){
      const X=x+(j+.5-n*.5)*tile
      box(roof,'slate',X,eaves+rise*.5+.037,z+a*run*.5,tile-.005,.039,length+.101,0x75736b,theta*a)
      draw(roof,'tube','slate',X+tile*.5,eaves+rise*.5+.082,z+a*run*.5,.057,length+.113,.054,j%3?0x5b5952:0x77695c,H+theta*a)
      draw(roof,'tube','slate',X+tile*.5,eaves+.064,z+a*(run+.069),.066,.034,.063,0x937b62,H+theta*a)
      if(j%2===0)box(roof,'oak',X,eaves+rise*.5-.123,z+a*run*.5,.078,.109,length+.094,wood,theta*a)
    }
    for(const b of [-1,1]){
      const X=x+b*(W*.5+.267)
      box(roof,'oak',X,eaves+rise*.5-.084,z+a*run*.5,.124,.194,length+.062,beam,theta*a)
      box(roof,'slate',X,eaves+rise*.5+.074,z+a*run*.5,.181,.109,length+.092,0x8e7d6e,theta*a)
    }
    const labelW=min(2.07,W*.455)
    plate(k,roof,caption,x,eaves-.483,z+a*(v+.051),labelW,.427,a)
    for(const b of [-1,1]){
      const X=x+b*labelW*.376
      rod(roof,[X,eaves-.378,z+a*(v+.032)],[X,eaves-.099,z+a*v],.017,'steel',iron)
    }
  }
  draw(roof,'tube','slate',x,top+.089,z,.147,W+.659,.152,0x7d766b,0,0,H)
  for(const a of [-1,1]){
    const X=x+a*u*.731,Z=z+v+.163
    rod(roof,[X,eaves-.083,Z],[X,eaves-.423,Z],.012,'oak',rope)
    lantern(k,roof,X,eaves-.596,Z,.231)
    const x0=x+a*u,Z0=z-.433
    box(roof,'oak',x0,eaves-.231,z,.094,.109,D+.419,wood)
    hanging30(k,roof,x0,eaves-.237,z,D-.063,quay?.744:1.279,quay?0xb19970:a===1?0x99472b:0x505e6d,H,!quay)
  }
  return {roof,legs,feet}
}
// A pierced wall built from individual masonry strips. An actual opening,
// including side wedges, so shots through the round light travel to the yard.
export function windowWall30(k,x,z,r=.617,a=0){
  const {site,box,draw,rod,rand}=k
  const f=a===1
  const at=(u,y,d=0)=>f?[x+d,y,z+u]:[x+u,y,z+d]
  const size=(w,h,d)=>f?[d,h,w]:[w,h,d]
  const slab=(q,m,u,y,d,W,h,D,c)=>box(q,m,...at(u,y,d),...size(W,h,D),c)
  const stone=cutStone29(),y=1.391,W=r+.647,h=y+r+.396
  const unit=(u,v,w,H,key='roundWall30',parent=null)=>outdoor30(k,key,...at(u,v),...size(w,H,.344),'slate',.88,parent)
  const posts=[]
  for(const a of [-1,1]){
    const u=a*(r+.319)
    const q=unit(u,-.057,.639,h+.057,'roundPost30')
    posts.push(q)
    slab(q,'plaster',u,h*.5,0,.638,h,.335,0xdbc7a9)
    slab(q,stone,u,.261,0,.638,.541,.384,0x9e8870)
    for(let i=0;i<12;i++){
      slab(q,'brick',u+a*.21,.099+i*(h-.106)/12,.029,.247,.185,.382,i%2?0x88725d:0x705746)
    }
    slab(q,'slate',a*(r+.524),h-.039,0,.319,.251,.431,0x736050)
  }
  const n=11,step=r*2/n,sections=[]
  const upper=unit(0,h-.207,2*r,.207,'roundHead30')
  slab(upper,'plaster',0,h-.103,0,2*r,.206,.335,0xd7c8ad)
  for(const q of posts)q.pierLoad27={legs:posts,base:upper}
  for(let j=0;j<n;j++){
    const u=(j+.5)*step-r,B=sqrt(max(0,r*r-u*u))
    const down=unit(u,-.074,step,y-B+.074),ht=h-.207-y-B
    const top=unit(u,y+B,step,ht,'roundWall30',upper)
    slab(down,'plaster',u,(y-B)*.5,0,step+.001,y-B,.33,0xd8c7aa)
    slab(down,stone,u,.257,0,step+.001,.538,.386,0x9e8870)
    slab(top,'plaster',u,y+B+.5*ht,0,step+.001,ht,.33,0xd8c7aa)
    sections.push({down,top})
  }
  for(let j=0;j<17;j++)for(const b of [-1,1]){
    const t=PI*(j+.5)/17,A=(r+.068)*cos(t),Y=y+b*(r+.068)*sin(t)
    const pair=sections[min(n-1,max(0,Math.floor((A+r)/step)))]
    box(b<0?pair.down:pair.top,'slate',...at(A,Y),.168,(r+.074)*PI/17-.005,.422,j%3?0x988b76:0xb4a687,0,f?-H:0,t*b)
  }
  slab(upper,'brick',0,h+.042,0,W*2+.062,.094,.419,0x6d5c50)
  const count=ceil(2*W/.183)
  for(let i=0;i<count;i++){
    const u=(i+.5-count*.5)*2*W/count
    draw(upper,'tube','slate',...at(u,h+.124),.086,.547,.081,i%2?0x71695e:0x897c6b,H,f?H:0)
    for(const b of [-1,1])slab(upper,'slate',u,h+.11,b*.147,2*W/count-.007,.061,.258,0x786958)
  }
  return {x,z,y,r,upper,posts,f}
}
