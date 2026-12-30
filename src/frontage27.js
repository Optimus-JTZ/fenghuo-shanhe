import {earthFinish28,plaster28} from './loam28.js'
import * as T from '../vendor/three.module.js'
import {scans} from './props.js'
import {fallingCloth20} from './cloth20.js'
import {rng} from './materials.js'
const {sin,cos,abs,min,max,hypot,round,ceil,PI}=Math,H=PI*.5
const assets=new Map()
const clamp27=(v,a,b)=>Math.max(a,Math.min(b,v))
export function type27(p){
  const k=p.place,s=p.style
  if(s==='tent'||s==='bunker')return 'shelter'
  if(s==='works')return 'works'
  if(s==='watch'||s==='line'||s==='river')return 'depot'
  if(s==='school')return 'school'
  if(k==='bridge')return 'lane'
  if(['hai22','west22','handover22'].includes(k))return 'customs'
  if(['luodian','ruins','canal','fields','inland17','dujiang'].includes(k))return 'canal'
  if(['taierzhuang','kiln17','lane17','lock17'].includes(k))return 'fort'
  if(s==='village'||s==='farm'||s==='hut')return 'court'
  return 'southern'
}
const surface27=kind=>{
  if(assets.has(kind))return assets.get(kind)
  const planks=kind==='planks'
  const map=planks?scans.boards27_Diffuse:scans.kiln27_Diffuse
  const mat=new T.MeshStandardMaterial({map,roughness:planks?.764:.926})
  mat.name=planks?'旧铺 · 松板':'清水砖 · 灰缝'
  mat.customProgramCacheKey=()=>planks?'old-pine27':'blue-brick27'
  mat.onBeforeCompile=s=>{
    s.vertexShader='varying vec3 brick27;\n'+s.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
      vec3 a27=abs(normal);
      vec3 size27=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
      vec3 coord27=position*size27;
      vec3 WP27=(instanceMatrix*vec4(position,1.)).xyz;
      vec3 N27=abs(mat3(instanceMatrix)*normal);
      vec2 brickUV27=N27.y>max(N27.x,N27.z)?WP27.xz:N27.x>N27.z?WP27.zy:WP27.xy;
      vec2 boardUV27=a27.y>.7?coord27.xz:a27.x>.7?coord27.zy:coord27.xy;
      ${planks?`vMapUv=(size27.y>max(size27.x,size27.z)?boardUV27.yx:boardUV27)*vec2(.643,.786)+instanceMatrix[3].xz*.531;`:
       `vMapUv=brickUV27*vec2(.584,.841);`}
      brick27=WP27;
    `)
    s.fragmentShader='varying vec3 brick27;uniform sampler2D mortar27;\n'+s.fragmentShader.replace('#include <map_fragment>',`
      vec3 b27=texture2D(map,vMapUv).rgb;
      vec2 s27=vec2(brick27.x+brick27.z,brick27.y);
      vec3 w27=texture2D(mortar27,s27*vec2(.195,.371)).rgb;
      float patch27=smoothstep(.026,.292,dot(w27,vec3(.28,.48,.24)));
      float run27=1.-smoothstep(.017,1.172,brick27.y-.37*w27.r);
      float crack27=smoothstep(.032,.172,dot(b27,vec3(.317,.516,.167)));
      diffuseColor.rgb*=b27*(.74+.526*patch27)*mix(vec3(1.),vec3(.617,.568,.507),run27)*${planks?'1.11':'1.32'};
    `).replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      float value27=${planks?'.0028':'.0061'}*(.69*crack27+.27*patch27+.46*b27.g);
      vec3 r27=cross(dFdy(-vViewPosition),normal),t27=cross(normal,dFdx(-vViewPosition));
      float denom27=dot(dFdx(-vViewPosition),r27);
      vec3 offset27=sign(denom27)*(r27*dFdx(value27)+t27*dFdy(value27))/max(.00000001,abs(denom27));
      normal=normalize(normal-offset27);
      roughnessFactor=clamp(roughnessFactor-.18*run27+.17*patch27-.12*crack27,.32,.99);
    `)
    s.uniforms.mortar27={value:scans.plaster_Diffuse}
  }
  assets.set(kind,mat)
  return mat
}
export function faceStyle27(p,level,mat,col){
  const variety=p.hash%11
  if(p.style==='bunker'&&p.place==='jiangqiao')return [surface27('brick'),0xbda48c]
  if(plaster28(p))return [earthFinish28(),[0xffffff,0xc6b69e,0xeadcc7,0xecdfc1,0xdfd6c5][p.index%5]]
  switch(p.region27){
    case 'depot':return [surface27('planks'),[0xaba6a2,0xe8dbbc,0xbec4bd,0xc6a684][variety%4]]
    case 'fort':if(p.place==='kiln17'&&variety<5)return [mat,col];break
    case 'court':
      if(p.place.startsWith('huai')&&variety>5)return ['plaster',0xe3c38f]
      if(p.style==='hut'&&variety>6)return [surface27('planks'),0xb3a789]
      break
    case 'canal':
      if(p.place==='fields'||level||variety<4)return ['plaster',variety<4?0xd2c4a7:0xeee7d1]
      break
    case 'southern':case 'school':
      if(variety>5||level&&variety<3)return ['plaster',variety%3?0xdbd0b4:0xc2c6b9]
      break
    case 'works':if(variety>3)return ['brick',0x987464];break
    case 'customs':case 'lane':
      if((variety+level)%3===0)return ['brick',p.region27==='customs'?0x987364:0x945d4c]
      if(level&&variety>6)return ['plaster',0xbfb5a8]
      break
    default:return [mat,col]
  }
  return [surface27('brick'),[0xc7bbae,0xe6dacf,0xaca299,0xbeb5b2,0xd7d2bf][variety%5]]
}
const drapes=[0x773d27,0x635441,0x414e52,0x2f414b,0x444a36,0xa0855c,0x384949]
const paints=[0x69372a,0x644433,0x3d524e,0x364a48,0x694334,0x564738]
const wallTones=[0xd5c8aa,0xcebe9b,0x94866e,0xbaaf92,0xb7b3a6,0xc5b59d]
function textile(ctx,frame,owner,x0,y0,z0,w,d,drop,tone,side=0,torn=false){
  const {site,stats}=ctx
  const u=18,v=8,points=[],tex=[],cols=[],wind=[],index=[]
  const hash=frame.x*.326+frame.z*.874
  const tint=new T.Color(tone),trim=new T.Color(0xb0a388)
  for(let i=0;i<=u;i++)for(let j=0;j<=v;j++){
    const t=i/u,g=j/v,S=t*2-1
    const fray=torn&&j>5?(.5+.5*cos(41*t))*(.077+.172*abs(S)):0
    const a=side?x0:x0+w*(t-.5),b=side?z0+d*t:z0+d*min(g*1.176,1)
    const Y=y0-g*drop-.085*(1-S*S)-.046*sin(18*t+g*.81)-.151*max(g*6-5,0)+fray
    const X=a+(side?side*(.056*sin(21*t)+.017*cos(g*3+t*15)):0)
    const Z=b+(side?.011:.018*sin(32*t)*g)
    const n=points.length/3
    points.push(frame.x+X*frame.c+Z*frame.s,Y,frame.z-X*frame.s+Z*frame.c)
    tex.push(t*(side?d:w),1-g)
    const q=i%6===0||j===v-1||j===v?trim:tint
    const light=.71+.186*cos(17*t+g+hash)+.263*g
    cols.push(q.r*light,q.g*light,q.b*light)
    wind.push(g*g*(side?1:.541))
    if(i&&j&&!(torn&&g>.72&&abs(t-.38)<.15*(g-.71)*3.45))index.push(n-v-2,n-1,n,n-v-2,n,n-v-1)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(cols,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(tex,2))
  geo.setAttribute('sway17',new T.Float32BufferAttribute(wind,1))
  geo.setIndex(index);geo.computeVertexNormals()
  if(!ctx.cloth){
    const mat=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,map:scans.twill_Diffuse,normalMap:scans.twill_nor_gl,normalScale:new T.Vector2(.481,.481),roughness:.946})
    mat.color.setRGB(2.092,2.013,1.832)
    const depth=new T.MeshDepthMaterial({side:T.DoubleSide,depthPacking:T.RGBADepthPacking})
    const tune=s=>{
      s.uniforms.draught27=site.breeze27
      s.vertexShader='attribute float sway17;uniform float draught27;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
        float v27=draught27*2.137+dot(position.xz,vec2(.947,.821));
        float wind27=sway17*(.088*sin(v27)+.046*cos(v27*1.779)+.017*sin(v27*6.67));
        transformed+=vec3(.535,.693,.481)*wind27;`)
    }
    mat.onBeforeCompile=depth.onBeforeCompile=tune
    mat.customProgramCacheKey=()=>'drapery27'
    depth.customProgramCacheKey=()=>'drapery27-depth'
    ctx.cloth={mat,depth}
  }
  const obj=new T.Mesh(geo,ctx.cloth.mat)
  obj.name=side?'店头 · 布招':'街坊 · 檐布';obj.castShadow=obj.receiveShadow=true;obj.customDepthMaterial=ctx.cloth.depth
  obj.userData.span20=[u,v];site.root.add(obj)
  const flag=fallingCloth20(site,owner,obj)
  ;(site.flags20??=[]).push(flag);(owner.curtains20??=[]).push(flag)
  stats.cloth++
}


function storefront(ctx,p,axis,side){
  const {site,stats}=ctx
  const main=!axis&&side===1
  const R=p.region27,western=R==='customs'||R==='lane'
  const broken=p.place==='ruins'||p.damaged||p.place==='wall22'||p.place==='hill24'
  const stock=R==='depot'||R==='works'
  const flat=R==='works'||western
  const col=R==='shelter'||stock?0x483a2d:paints[(p.hash>>>5)%paints.length]
  const carved=R==='canal'||R==='southern'||R==='fort'
  const frame={angle:p.angle+(axis?side*H:side>0?0:PI)},r=rng((p.hash^(axis+2*side)*989381)>>>0)
  frame.c=round(cos(frame.angle));frame.s=round(sin(frame.angle))
  const half=(axis?p.w:p.d)/2,w=axis?p.d:p.w
  frame.x=p.x+half*frame.s;frame.z=p.z+half*frame.c
  const gaps=p.apertures.filter(a=>a.side===side&&a.axis===axis)
  const hasGate=gaps.some(a=>a.door)
  const W=w*.5,profile=wallTones[(p.hash+p.index)%wallTones.length]
  const beams=p.parts.filter(q=>q.kind==='beam'&&q.axis===axis&&q.side===side)
  if(!beams.length)return
  const sidePanels=p.panels.filter(q=>q.axis===axis&&q.side===side)
  const board=surface27('planks')
  const add=(g,m,u,y,v,sx,sy,sz,c,q,rx=0,ry=0,rz=0)=>{
    stats.band++
    site.fabric.emit(frame,g,m,u,y,v,sx,sy,sz,c,q,rx,ry,rz)
  }
  const box=(m,...a)=>add('box',m,...a)
  const tube=(m,...a)=>add('tube',m,...a)
  const top=beams.at(-1)
  const local=a=>(a.x-frame.x)*frame.c-(a.z-frame.z)*frame.s
  const width=a=>axis?a.d:a.w
  const panel=(x,k,z)=>sidePanels.find(q=>q.level===k&&q.wallType===z&&abs(local({x:q.X,z:q.Z})-x)<width(q)*.5+.061)||beams[k]||top
  const y0=p.rise
  const burnt=broken?0x433025:0x6a4630
  const tilt=p.hash%2===0?1:-1
  for(const q of sidePanels){
    if(!q.level&&q.wallType!=='lintel'&&q.y+q.h*.5>.274&&q.h>.391){
      const t=width(q),x=local({x:q.X,z:q.Z})
      // The plinth follows each bay, so a hit takes only the attached length.
      const c=stock?0x594836:western?0x965f4a:0x796655
      const h=R==='court'?.431:.296
      box(stock?board:'slate',x,h*.5,.032,t-.005,h,.069,c,q)
      box(stock?'zinc':'wall',x,h+.029,.078,t,.057,.116,profile,q)
      if(main&&t>.42){
        const n=ceil(t/.396)
        for(let i=0;i<n;i++)box('slate',x+t*((i+.5)/n-.5),.106,.079,t/n-.009,.182,.073,0x9a8775,q)
      }
    }
  }
  for(const s of [-1,1]){
    const x=(W-.132)*s
    for(let l=0;l<p.levels;l++){
      const q=panel(x,l,'post'),y=(l+.5)*p.rise
      if(western){
        box('wall',x,y,.023,.249,p.rise-.056,.091,profile,q)
        for(let i=0;i<9;i++){
          if(broken&&r()<.171)continue
          const w=i%2?.391:.261
          box('wall',(W-w*.5-.007)*s,y+((i-4)/9)*p.rise,.084,w,p.rise/9-.022,.104,i%2?profile:0xb1a282,q)
        }
      }else if(R!=='shelter'){
        box(stock?'zinc':'oak',x,y,.063,.135,p.rise-.067,.153,stock?0x737570:col,q)
        box('oak',x,y+y0*.5-.282,.148,.192,.487,.16,burnt,q)
        for(let j=0;j<2;j++)box('oak',x,y+y0*.5-.224+j*.118,.18,.246+j*.142,.091,.211+j*.191,col,q)
      }
      if(main&&s===tilt&&R!=='court'&&R!=='shelter'&&!broken){
        const X=x-s*.224,Z=.195
        tube('zinc',X,y,Z,.053,p.rise,.053,0x969186,q)
        for(const pnt of [-.28,.351])tube('steel',X,y+pnt*y0,Z,.066,.058,.066,0x817568,q)
        if(!l)tube('zinc',X,.118,.284,.058,.317,.058,0xa4977f,q,-.798)
        if(l===p.levels-1)tube('zinc',X,p.h-.137,.289,.057,.351,.057,0xa4977f,q,1.223)
      }
    }
  }
  // Stone aprons sit below the original threshold. No false riser in front
  // of a door, and a strip of open gutter is bridged at every entrance.
  if((hasGate||main)&&p.style!=='bunker'){
    const raised=stock||western||R==='school'||R==='southern'||R==='canal'
    const depth=raised?1.039:.674
    const extent=main?w:w-.451
    const count=ceil(extent/(stock?.739:.57))
    const board=stock&&R!=='works'?'oak':'wall'
    for(let i=0;i<count;i++){
      const X=extent*((i+.5)/count-.5),W=extent/count
      const stone=stock&&R!=='works'?0x8d6a42:wallTones[(i+p.index)%6]
      const x=frame.x+frame.c*X+frame.s*.46,z=frame.z-frame.s*X+frame.c*.46
      const base=ctx.site.y27(x,z)
      if(base<-.073||base>.09)continue
      const high=clamp27(base+.048,.026,.065)
      const worn=broken&&r()<.111
      if(!worn)box(board,X,high-.081,depth*.466,W-.009,.159,depth*.923,stone,null,.018,0,(r()-.5)*.013)
      else{
        box('slate',X,high-.091,depth*.456,W-.047,.131,depth*.874,0x8e795e,null,.031,.021,.106)
        for(const s of [-1,1])add('chip','dust',X+s*.08,high,depth*.47,.128,.052,.16,0x9e8a71,null,.2,.371,.26)
      }
      if(!raised)continue
      const gate=gaps.some(a=>a.door&&abs(X-local(a))<a.width*.5+W*.5+.047)
      const off=depth-.034
      box('slate',X,high-.071,off,W-.006,.125,.089,0x9c958f,null)
      box('slate',X,high-.086,off+.293,W-.004,.134,.126,0x9d917f,null)
      if(gate)box('wall',X,high-.059,off+.145,W-.008,.127,.379,stone,null)
      else{
        box('zinc',X,.007,off+.143,W-.004,.022,.215,0x40382f,null)
        if(i===1||i===count-2)for(let j=0;j<7;j++)
          box('steel',X+W*((j+.5)/7-.5),high-.019,off+.139,.026,.033,.236,0x766853,null)
      }
    }
    for(const a of gaps.filter(k=>k.door)){
      const u=local(a)
      box(board,u,.043,.267,a.width+.172,.083,.386,profile,null)
      box('wall',u,.041,.486,a.width+.233,.069,.153,profile,null)
    }
  }
  if(R==='shelter'){
    for(const a of gaps)if(!a.door){
      const x=local(a),q=panel(x,a.level,'lintel')
      for(let i=0;i<8;i++){
        if(i===4||r()<.25)continue
        box('oak',x+a.width*(i/8-.45),a.high+.057,.266,.106,.03,.596,0x403225,q,.1)
      }
      box(board,x,a.high+.122,.229,a.width+.381,.063,.558,0x655b4b,q,.091)
    }
    return
  }
  for(let level=0;level<p.levels;level++){
    const beam=beams[level]||top,y=p.rise*(level+1)
    if(flat){
      box('wall',0,y-.116,.095,w+.168,.162,.249,profile,beam)
      box('slate',0,y+.023,.161,w+.287,.105,.352,0xaf9a78,beam)
      if(main||r()<.35){
        const n=ceil(w/.279)
        for(let j=0;j<n;j++)if(!broken||r()>.193)
          box('wall',w*((j+.5)/n-.5),y-.226,.141,.118,.158,.203,profile,beam)
      }
    }else{
      box('oak',0,y-.148,.11,w+.223,.109,.208,col,beam)
      if(carved&&level>0){
        const n=ceil(w/.48)
        for(let i=0;i<n;i++)box('oak',((i+.5)/n-.5)*w,y-.039,.152,.172,.086,.247,0x7e5640,beam)
      }
    }
  }
  for(const a of gaps){
    const X=local(a),level=a.level,l=a.low,h=a.high,w=a.width
    const q=panel(X,level,'lintel')
    const centre=(h+l)*.5
    const span=h-l
    const iron=stock?'zinc':'oak'
    if(a.door){
      if(western){
        for(const s of [-1,1]){
          const x=X+s*(w*.5+.158)
          box('wall',x,centre,.111,.174,span,.23,profile,q)
          box('wall',x,h-.182,.22,.272,.091,.313,profile,q)
          box('slate',x,l+.151,.153,.263,.284,.254,0x837867,q)
        }
        box('wall',X,h+.099,.143,w+.593,.186,.259,profile,q)
      }
      if(!main||stock||R==='school')continue
      // Folded timber shop doors each have an iron ring, straps and nails.
      for(const s of [-1,1]){
        const x=X+s*(w*.5+.116),intact=!broken||r()>.419
        if(!intact)continue
        const col2=broken?0x39271d:0x684330
        for(let i=0;i<2;i++){
          const u=x+s*(.046*i)
          box(board,u,centre,.102+i*.073,.192,span-.06,.053,0xb19d89,q,0,s*.227)
          box('oak',u,centre,.128+i*.079,.069,span-.057,.046,col2,q)
        }
        for(const t of [-1,1]){
          box('zinc',x,centre+t*.657,.239,.19,.035,.046,0x827766,q)
          tube('steel',x-.047,centre+t*.657,.264,.012,.027,.012,0xa69d82,q,H)
        }
        add('rim','zinc',x,centre-.11,.293,.061,.073,.054,0xbb975b,q)
      }
      continue
    }
    if(western||stock){
      box('wall',X,l+.014,.172,w+.299,.121,.316,profile,q)
      const count=9
      for(let i=0;i<count;i++){
        const arc=i/(count-1)-.5
        const ht=(.25-arc*arc)*.654
        if(i===4||level===0||main)box('wall',X+arc*(w+.144),h+.108+ht,.076,(w+.104)/(count-1)-.012,i===4?.221:.151,.164,profile,q,0,0,-arc*.755)
      }
      if(western&&level>0&&(p.hash+level)%3===1&&!broken){
        const parent=panel(X,level,'sill')
        box('wall',X,l-.092,.302,w+.35,.129,.658,profile,parent)
        for(const y of [l+.18,l+.679])box('zinc',X,y,.58,w+.22,.032,.034,0x736e59,parent)
        for(let i=0;i<11;i++){
          const x=X+(i/10-.5)*(w+.17)
          box('steel',x,l+.309,.58,.018,.749,.023,0x5a5649,parent)
          if(i%2)add('rim','wire',x,l+.419,.579,.097,.193,.09,0x656056,parent)
        }
      }
      if(stock&&R==='works'){
        for(const s of [-1,1])box('zinc',X+s*w*.271,centre,.128,.032,span*1.032,.052,0x564c41,q,0,0,s*.341)
      }
    }else if((p.hash+level+round(X*3))%3!==0&&w>.61){
      // Shutters folded clear of the glass leave actual sight lines unchanged.
      const side=X<=0?-1:1,slim=min(.29,max(.145,W-abs(X)-w*.5-.028))
      const x=X+side*(w*.5+.021+slim*.5)
      if(abs(x)+slim*.5>W+.01)continue
      box(board,x,centre,.125,slim,span-.064,.046,0x978572,q,0,.32*side)
      for(let j=0;j<9;j++)if(!broken||r()>.23)
        box('oak',x,l+.123+(span-.237)*j/8,.155,slim+.015,.091,.048,col,q,.299,.321*side)
      for(const t of [-1,1])box('oak',x+t*slim*.456,centre,.149-t*side*.036,.035,span,.082,0x845435,q)
    }
  }

  // A shop's eaves and brackets belong to its own beam. The cloth uses
  // the same support for detached motion, persistence and restoration.
  if(main||hasGate){
    const q=beams[0]
    let height=min(y0+.017,3.517)
    const depth=R==='works'?1.297:main&&p.name?1.095:.781
    const len=min(w+.092,6.463)
    const cloth=main&&p.name&&!stock&&y0>3.071&&((p.index+Math.trunc(p.x))%4!==0)
    const damaged=broken&&r()<.719
    const posts=max(3,ceil(len/1.241))
    const clearance=main&&hasGate&&p.name?.length?min(w-.57,max(1.83,p.name.length*.545))*.5+.184:0
    const eave=height-.21
    if(eave>2.341){
      const end=damaged?posts-1:posts
      for(let i=0;i<end;i++){
        const X=(i/(posts-1)-.5)*(len-.34)
        if(abs(X)<clearance){
          box(stock?'zinc':'oak',X,height-.075,depth*.515,.076,.063,depth*1.052,col,q,.187)
          continue
        }
        box(stock?'zinc':'oak',X,eave-.126,.126,.099,.632,.139,col,q)
        box(stock?'zinc':'oak',X,height-.152,depth*.535,.102,.101,depth*1.148,col,q,.177)
        box(stock?'zinc':'oak',X,eave-.116,depth*.311,.069,.076,hypot(.582,depth*.487),burnt,q,-.664)
        if(carved){
          for(let j=0;j<3;j++)box('oak',X,eave-.259+j*.107,.172+j*.072,.154+j*.041,.091,.154+j*.142,0x865135,q)
          box('oak',X,eave-.073,depth*.816,.102,.218,.122,0x955936,q)
        }
      }
      const shift=damaged?-len*.115:0,span=damaged?len*.793:len
      ;(p.eaves27??=[]).push({owner:q,span,shift,x:frame.x,z:frame.z,c:frame.c,s:frame.s,depth,lip:height-.13,cloth})
      if(cloth){
        box('oak',shift,height-.122,depth,span,.061,.067,col,q)
        textile(ctx,frame,q,shift,height+.117,.026,span,depth,.211,drapes[(p.hash>>>6)%drapes.length],0,damaged)
      }else{
        box(flat?'zinc':board,shift,height-.093,depth*.5,span,.064,depth*1.048,flat?0x888785:0x958574,q,.224)
        box(stock?'zinc':'oak',shift,eave-.034,depth,span+.147,.123,.102,col,q)
        const n=ceil(span/(flat?.312:.153))
        for(let i=0;i<n;i++){
          if(damaged&&r()<.192)continue
          const X=shift+(i/(n-1)-.5)*span
          if(flat)box('zinc',X,height-.033,depth*.5,.032,.061,depth*1.027,profile,q,.217)
          else{
            const t=i%3===0?0x7f7d70:0x999481
            tube('slate',X,height-.013,depth*.54,.061,depth*1.113,.073,t,q,H+.22)
            tube('wall',X,eave+.061,depth*1.09,.059,.049,.056,0x817d68,q,H)
          }
        }
      }
    }
    if(main&&p.name&&!stock&&p.rise>2.691&&p.index%3!==2){
      const X=(W-.13)*(-tilt),y=min(3.988,p.h-.082),d=.742
      if(y>2.952){
        tube('oak',X,y,.504,.045,1.292,.045,col,top,H)
        tube('gold',X,y,1.15,.055,.097,.055,0x966748,top,H)
        textile(ctx,frame,top,X,y-.023,.377,.01,d,min(1.394,y-2.148),
          drapes[(p.index+2)%drapes.length],tilt,broken)
      }
    }
  }
  if(flat&&main){
    const c=profile,y=p.h
    box('wall',0,y+.224,.003,w+.067,.416,.361,c,top)
    box('wall',0,y+.493,.023,w+.081,.147,.47,c,top)
    const n=ceil(w*.61)
    for(let i=0;i<n;i++){
      const X=w*((i+.5)/n-.5)
      const L=w/n
      if(i===0||i===n-1){
        box('wall',X,y+.377,.023,.328,.784,.424,c,top)
        box('slate',X,y+.798,.023,.427,.106,.517,0xb4afa3,top)
      }
      if(!stock){
        const m=ceil(L/.18)
        for(let j=0;j<m;j++)box('slate',X+L*((j+.5)/m-.5),y+.25,.19,.092,.254,.111,0x8c806c,top)
      }
    }
  }
}
export function dressFronts27(ctx){
  ctx.stats.cloth=ctx.stats.band=ctx.stats.faces=0
  for(const p of ctx.site.plots){
    if(p.style==='tent')continue
    storefront(ctx,p,0,1);ctx.stats.faces++
    const inward=Math.sign((p.c?-p.x*p.c:(p.z+6)*p.s)||1)
    if(p.w>3.41&&p.d>3.63){storefront(ctx,p,1,inward);ctx.stats.faces++}
    if(p.d>4.213&&p.doors.some(a=>a.axis===0&&a.side===-1)){
      storefront(ctx,p,0,-1);ctx.stats.faces++
    }
  }
}
