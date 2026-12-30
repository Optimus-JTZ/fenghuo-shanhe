// Surface plans in metres. Half-width, meander, paving, shell dust,
// saturation with water, dry verge, frost, centre offset and phase.
// Layouts are anchored to the playable lanes, not to camera coordinates.
import * as T from '../vendor/three.module.js'
import {ballast29} from './railBed29.js'
import {coatGround29,trails29} from './trails29.js'
import {scans} from './props.js'
import {ripples23} from './shelter23.js'

export const surfaces27={
  jiangqiao:[1.25,.96,0,.17,.13,.77,.94,2.72,.4],
  bridge:[3.612,.13,.93,.54,.39,.04,0,.022,.13],
  luodian:[2.16,.25,.91,.345,.63,.27,0,.19,3.18],
  fields:[1.24,.74,0,.08,.85,1,0,.126,2.61],
  canal:[2.16,.09,.74,.29,.79,.43,0,0,2.7],
  ruins:[2.21,.29,.87,.96,.66,.21,0,.169,3.12],
  kiln17:[1.74,1.11,.04,.83,.29,.33,0,-.382,3.4],
  taierzhuang:[2.66,.22,.952,.73,.49,.18,0,0,3.46],
  lane17:[1.49,.362,.82,.756,.47,.18,0,-.28,5.27],
  lock17:[2.33,.53,.78,.38,.81,.263,0,0,1.15],
  whRail18:[2.11,.365,.39,.78,.31,.16,0,.64,.747],
  whBank18:[2.75,.23,.67,.39,.68,.274,0,.3,1.66],
  whRoad18:[1.978,1.51,.16,.48,.61,.83,0,-.341,2.4],
  wuhan18:[1.424,1.13,0,.46,.47,.89,0,-.76,5.94],
  rail18:[1.137,.52,0,.76,.35,.54,0,-2.95,.68],
  railVillage18:[1.79,1.134,.24,.34,.29,.61,0,.627,3.74],
  railCut18:[1.378,1.921,0,.655,.29,.71,0,.56,3.88],
  railFort18:[1.442,1.079,0,.61,.19,.68,0,-.54,4.1],
  white22:[2.21,.59,.974,.333,.96,.26,0,-.312,1.271],
  wall22:[2.726,.41,.84,.748,.91,.113,0,.62,3.909],
  clinic22:[1.82,.477,.76,.18,.906,.533,0,-.194,2.85],
  riverbank24:[2.41,.68,.74,.52,.66,.31,0,-.289,1.478],
  hill24:[1.275,1.769,.087,.738,.45,.79,0,-.45,2.13],
  infirmary24:[1.73,.53,.66,.267,.59,.51,0,.61,.336],
  field24:[1.37,1.47,.12,.436,.36,.89,0,.28,5.436],
  yard22:[1.553,1.198,.13,.479,.32,.684,.026,.67,3.457],
  railway22:[1.193,.39,.07,.68,.39,.672,.02,-1.93,4.608],
  coast22:[1.482,.712,0,.232,.86,.596,0,.59,5.778],
  huai18:[1.91,.678,.27,.34,.36,.67,.334,-.423,1.611],
  huaiField18:[1.62,1.46,0,.17,.446,.983,.41,.768,4.92],
  huaiVillage18:[1.391,.681,.21,.436,.39,.7,.32,.816,3.37],
  west22:[2.393,.26,.59,.717,.34,.201,.398,.448,3.45],
  hai22:[2.811,.174,.842,.587,.448,.105,.273,-.416,4.103],
  handover22:[2.383,.48,.91,.137,.385,.245,.315,-.312,4.72],
  north17:[1.732,1.182,0,.244,.71,.583,0,.41,2.25],
  dujiang:[1.396,1.54,0,.517,.86,.67,0,-.412,2.95],
  inland17:[1.784,.944,.513,.435,.79,.78,0,.11,4.867]
}
export const road27=(site,z)=>{
  const [,bend,,,,,,offset,phase]=surfaces27[site.place]
  return offset+bend*(Math.sin(.19*z+phase)+.313*Math.sin(.431*z-phase*.544))
}
const {abs,min,max,sqrt,floor,ceil,hypot}=Math
const N=768,K=N/80
// Ground contact field, rebuilt only on a change in architectural support.
// Do not bake fallen storeys into the map. A destroyed support will stop
// casting contact shade when the next support revision is uploaded.
export function contacts(site){
  const {plots,area}=site
  const data=new Uint8Array(4*N*N)
  const tex=new T.DataTexture(data,N,N,T.RGBAFormat,T.UnsignedByteType)
  tex.name='院基 · 墙根与车道';tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter
  tex.generateMipmaps=true;tex.anisotropy=4
  // R is ambient occlusion, G dusty edges, B rubble, A protected courtyard.
  function dab(x,z,hx,hz,span,ao,dust,ash,roof=0){
    const l=max(0,floor((x-hx-span+40)*K)),r=min(N-1,ceil((x+hx+span+40)*K))
    const lo=max(0,floor((z-hz-span+46)*K)),hi=min(N-1,ceil((z+hz+span+46)*K))
    const inv=1/span
    for(let j=lo;j<=hi;j++){
      const dz=max(0,abs((j+.5)/K-46-z)-hz)
      for(let i=l;i<=r;i++){
        const dx=max(0,abs((i+.5)/K-40-x)-hx)
        const fall=1-sqrt(dx*dx+dz*dz)*inv
        if(fall<=0)continue
        const idx=(j*N+i)*4
        data[idx]=max(data[idx],floor(ao*fall**3))
        data[idx+1]=max(data[idx+1],floor(dust*fall*fall))
        data[idx+2]=max(data[idx+2],floor(ash*fall))
        data[idx+3]=max(data[idx+3],floor(roof*fall))
      }
    }
  }
  for(const p of plots)dab(p.x,p.z,p.hx-.025,p.hz-.025,.78,21,122,67,220)
  for(const b of area.solids){
    if(b.rayOnly||b.disabled||b.part19||b.min.y>.21||b.max.y<.14)continue
    const hx=(b.max.x-b.min.x)*.5,hz=(b.max.z-b.min.z)*.5
    if(max(hx,hz)>13||hx*hz>30)continue
    dab(b.min.x+hx,b.min.z+hz,hx,hz,min(1.73,.487+b.max.y*.64),153,174,b.strike==='masonry'?168:43)
  }
  for(const patch of site.shade27||[])dab(...patch)
  const fixed=data.slice()
  const feet=site.parts.filter(b=>b.level===0&&b.y-.5*b.h<.161&&b.h>.18&&b.kind!=='floor')
  const overhead=site.parts.filter(q=>q.shade27)
  // Recompute only tiles touched by a changed support. Different holes
  // with the same number of lost supports must still produce different maps.
  // Contributions use component-wise max and can be redrawn across tile
  // boundaries without accumulating opacity.
  const STEP=16,S=N/STEP,bins=Array.from({length:S*S},()=>[])
  const pending=new Uint8Array(S*S),todo=[],roster=[]
  const add=(q,on,off)=>{
    const a=on,x=a[0],z=a[1],e=max(a[4],off?.[4]||0)
    const hx=a[2]+e,hz=a[3]+e
    const L=max(0,floor((x-hx+40)*K/STEP)),R=min(S-1,floor(ceil((x+hx+40)*K)/STEP))
    const T=max(0,floor((z-hz+46)*K/STEP)),B=min(S-1,floor(ceil((z+hz+46)*K)/STEP))
    const region={q,on,off,broken:!!q.broken||!!q.absent28,cells:[],stamp:0}
    for(let j=T;j<=B;j++)for(let i=L;i<=R;i++){
      const t=i+j*S
      bins[t].push(region);region.cells.push(t)
    }
    const mark=q.broken?off:q.absent28?null:on
    if(mark)dab(...mark)
    roster.push(region)
  }
  for(const q of overhead)add(q,q.shade27,null)
  for(const f of feet){
    add(f,[f.X,f.Z,f.W*.5,f.D*.5,min(1.68,.49+f.h*.419),187,124,f.kind==='panel'?111:33],
          [f.X,f.Z,f.W*.5,f.D*.5,1.43,27,82,240])
  }
  let serial=0,lastRevision=site.damage?.revision
  const raw=new Uint32Array(data.buffer),backup=new Uint32Array(fixed.buffer)
  function refresh(){
    if(lastRevision===site.damage?.revision)return
    lastRevision=site.damage?.revision
    for(const row of roster){
      if((!!row.q.broken||!!row.q.absent28)===row.broken)continue
      row.broken=!row.broken
      for(const t of row.cells)if(!pending[t]){todo.push(t);pending[t]=1}
    }
    if(!todo.length)return
    serial++
    for(const t of todo){
      const a=(t%S)*STEP,b=floor(t/S)*STEP
      for(let j=0,k=b*N+a;j<STEP;j++,k+=N)for(let i=k;i<k+STEP;i++)raw[i]=backup[i]
      pending[t]=0
    }
    for(const t of todo)for(const row of bins[t]){
      if(row.stamp===serial)continue
      row.stamp=serial
      const mark=row.q.absent28?null:row.broken?row.off:row.on
      if(mark)dab(...mark)
    }
    todo.length=0;tex.needsUpdate=true
  }
  tex.needsUpdate=true
  return {tex,refresh}
}
function withoutIndoorGrass(site,mesh){
  // Clip complete fans (five vertices per blade, four per crown leaf).
  // The wind shader can otherwise push a culm through a sill or cot.
  const geo=mesh.geometry,pts=geo.attributes.position,ids=geo.index.array
  const retained=[]
  const work=site.extra27.works.filter(a=>a.hx&&a.hz)
  const stock=site.extra27.objects
  let count=0
  for(let i=0;i<ids.length;){
    const k=ids[i]
    const blade=ids[i+6]===k+3&&ids[i+7]===k+2&&ids[i+8]===k+4
    const span=blade?9:6
    let hit=false
    if(blade&&pts.getY(k)<2.06){
      for(const p of site.plots){
        const x=pts.getX(k),z=pts.getZ(k)
        if(abs(x-p.x)>p.hx+1.34||abs(z-p.z)>p.hz+1.34)continue
        for(let j=0;j<5;j++){
          if(abs(pts.getX(k+j)-p.x)<p.hx+.087&&abs(pts.getZ(k+j)-p.z)<p.hz+.087){hit=true;break}
        }
        if(hit)break
      }
    }
    if(!hit&&pts.getY(k)<1.92){
      const x=pts.getX(k),z=pts.getZ(k)
      for(const a of work)if(abs(x-a.x)<a.hx+.092&&abs(z-a.z)<a.hz+.091){hit=true;break}
      if(!hit)for(const a of stock)if(abs(x-a.x)<a.w*.5+.105&&abs(z-a.z)<a.d*.5+.101){hit=true;break}
    }
    if(hit)count++
    else for(let j=0;j<span;j++)retained.push(ids[i+j])
    i+=span
  }
  if(count)geo.setIndex(retained)
  return count
}


// Each layer is sampled in world metres so adjoining chunks share a seamless
// projection. The fine displaced grain is evaluated in view space so shadows
// and the sun can move independently of the base-colour photograph.
const uniforms=`
uniform sampler2D pave27,reed27,shard27,foot27;
uniform vec4 section27,climate27;
uniform vec3 layout27;
float grit27(vec3 c){return dot(c,vec3(.24,.61,.15));}
`
const color=`
 vec3 world27=cameraPosition-vViewPosition*mat3(viewMatrix);
 vec2 u22=world27.xz;
 vec2 roadUV27=u22+vec2(layout27.y*.38,layout27.y*1.03);
 vec4 shade27=texture2D(foot27,(u22+vec2(40.,46.))*.0125);
 vec2 wide27=mat2(.057,.025,-.024,.055)*roadUV27;
 vec3 dust27=texture2D(map,wide27).rgb;
 vec3 wave27=texture2D(map,vec2(.011,.021)*u22+vec2(.183,.647)).rgb;
 vec3 pushed27=texture2D(map,mat2(.531,.135,-.135,.531)*roadUV27+wave27.gb*.183).rgb;
 vec2 qp27=roadUV27*vec2(.532,.476);
 vec3 stone27=texture2D(pave27,qp27).rgb;
 vec3 field27=texture2D(reed27,mat2(.471,.203,-.203,.471)*roadUV27+dust27.br*.129).rgb;
 vec3 burnt27=texture2D(shard27,mat2(.547,-.21,.21,.547)*roadUV27).rgb;
 float low27=clamp((grit27(dust27)-.062)*5.76,0.,1.);
 float high27=clamp((grit27(wave27)-.052)*5.4,0.,1.);
 float grit=clamp((grit27(pushed27)-.023)*4.65,0.,1.);
 float meander=section27.y*(sin(.19*u22.y+layout27.y)+.313*sin(.431*u22.y-layout27.y*.544));
 float lane27=abs(u22.x-layout27.x-meander);
 float cross27=abs(u22.y-1.67-.081*u22.x-4.81*sin(.686*layout27.y));
 float road27=min(lane27,.84*cross27+.38);
 float bound27=1.-smoothstep(section27.x-.34,section27.x+.55,road27+.68*(low27-.54)+.26*grit);
 float pair27=abs(lane27-(.784+.077*sin(u22.y*.39+layout27.y)));
 float rut27=(1.-smoothstep(.025,.137,pair27+.036*low27))+.39*(1.-smoothstep(.031,.122,abs(pair27-.183)));
 float rim27=1.-smoothstep(.031,.256,abs(lane27-section27.x-.064*low27));
 float knocked27=smoothstep(.03,.345,grit27(burnt27));
 float settled27=smoothstep(.047,.217,grit27(stone27));
 float broken27=section27.w*(.64*(1.-bound27)+.26+1.36*max(0.,.58-high27)+.147*low27);
 float crumb27=smoothstep(.56,1.21,broken27+shade27.b+.71*(knocked27-.46)-.241*grit);
 float paving27=section27.z*smoothstep(.14,.733,.49*bound27+.385+.29*settled27-.21*grit-.31*shade27.g-.21*low27);
 float grass27=smoothstep(.336,.853,climate27.y*(.712+high27*.52+.51*low27)+grit27(field27)*.656-.741*bound27-.862*shade27.g-.239*grit);
 float frost27=climate27.z*smoothstep(.137,.797,.527*low27+.686*high27+.265*grit-.242*rut27-.187*bound27-.214*shade27.g+.154);
 float trough27=(1.-smoothstep(-.166,.074,world27.y));
 float low22=clamp(.137+.58*high27+.653*grit+.35*low27+.39*grass27-.302*rut27-.54*trough27+.073*settled27,0.,1.);
 float moist27=climate27.x*(1.-smoothstep(.13,.815,low22));
 float pool27=smoothstep(.267,.807,moist27)*(1.-grass27)*(1.-.69*crumb27);
 vec3 soil27=pushed27*(.512+.617*low27+.279*high27)*mix(vec3(.824,.734,.62),vec3(1.35,1.21,.946),layout27.z);
 vec3 old27=mix(soil27,stone27*(.65+.41*high27+.261*low27),paving27);
 old27=mix(old27,field27*vec3(1.05,1.07,.815),grass27*.957);
 old27=mix(old27,burnt27*(.526+.457*high27+.269*low27),crumb27*.97);
 old27=mix(old27,vec3(.88,.906,.939)*(.49+.19*grit+.153*low27+.132*knocked27),frost27);
 float wear27=(1.-.271*rut27-.141*rim27)*(.723+.433*high27+.333*low27);
 float crag27=clamp(1.+min(0.,world27.y+.048)*1.58,.394,1.);
 vec3 albedo27=old27*wear27*crag27*(1.-.854*shade27.r)*(1.-.469*moist27);
 #ifdef USE_COLOR
    albedo27*=clamp(.79+vColor.rgb*.493,vec3(.758),vec3(1.16));
 #endif
 diffuseColor.rgb=mix(albedo27,vec3(.069,.073,.071)*(.754+.377*high27),.317*pool27);
 float height27=.0092*(.53*grit27(old27)+.35*grit+.83*paving27*settled27+.57*knocked27*crumb27-.69*rut27-.44*rim27-.345*shade27.r);
`
const detail=`
  #include <normal_fragment_maps>
  vec3 Dx27=dFdx(-vViewPosition),Dy27=dFdy(-vViewPosition);
  vec3 rx27=cross(Dy27,nonPerturbedNormal),ry27=cross(nonPerturbedNormal,Dx27);
  float delta27=dot(Dx27,rx27);
  vec3 grad27=sign(delta27)*(dFdx(height27)*rx27+dFdy(height27)*ry27)/max(abs(delta27),.00000007);
  vec3 chipped27=normal-grad27*(1.-smoothstep(5.,21.,length(vViewPosition)));
  normal=normalize(mix(chipped27,nonPerturbedNormal,.892*pool27));
  roughnessFactor=mix(clamp(.671+.177*grit-.207*moist27+.126*grass27-.082*paving27,.459,.976),.137+.103*grit,pool27);
`
function dress(ground,site,contact){
  const m=ground.material
  if(m.planned27)return
  const [w,b,p,a,r,g,f,x,z]=surfaces27[site.place]
  const rain=['wall22','white22','clinic22'].includes(site.place)
  m.color.set(0xffffff)
  const sand=['coast22','dujiang','north17','whBank18'].includes(site.place)
  m.map=scans.silt27_Diffuse
  m.normalMap=scans.rubble_nor_gl
  m.roughnessMap=null
  m.normalScale.set(.354,.354)
  m.planned27=contact.tex // ownership follows district material through resident19
  m.customProgramCacheKey=()=>rain?'cartway27-rain':'cartway27'
  m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,{
      pave27:{value:scans.setts27_Diffuse},reed27:{value:scans.verge27_Diffuse},
      shard27:{value:scans.cinder27_Diffuse},foot27:{value:m.planned27},
      section27:{value:new T.Vector4(w,b,p,a)},climate27:{value:new T.Vector4(r,g,f,0)},
      layout27:{value:new T.Vector3(x,z,sand?1:.18)}
    })
    s.vertexShader=s.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
      vec4 base27=vec4(position,1.);
      #ifdef USE_INSTANCING
        base27=instanceMatrix*base27;
      #endif
      vNormalMapUv=(modelMatrix*base27).xz*vec2(.724,-.724);
    `)
    s.fragmentShader=uniforms+s.fragmentShader
      .replace('#include <map_fragment>',color)
      .replace('#include <color_fragment>','')
      .replace('#include <normal_fragment_maps>',detail)
    if(rain)ripples23(s,site.rainClock27)
  }
}
export function roads27(site){
  const ground=[]
  let clipped=0
  site.root.traverse(o=>{
    if(!o.isMesh)return
    if(o.geometry.attributes.flutter16)clipped+=withoutIndoorGrass(site,o)
    if(o.material?.map===scans.floor_Diffuse&&o.geometry.attributes.position.count>7000||
      o.material?.userData?.street27)ground.push(o)
  })
  site.roadData27={surfaces:ground.length,clipped}
  if(!ground.length)throw Error('Missing terrain on '+site.place)
  const contact=contacts(site)
  site.rainClock27={value:0}
  for(const floor of ground){dress(floor,site,contact);coatGround29(site,floor.material);ballast29(site,floor.material)}
  const trail=trails29(site)
  return (t,event)=>{site.rainClock27.value=t;contact.refresh();trail?.(t,event)}
}
