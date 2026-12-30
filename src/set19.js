import * as T from '../vendor/three.module.js'
import {scans} from './props.js'
const {abs,min,max,sqrt,PI,cos,sin}=Math,H=PI*.5,V=T.Vector3
const models=new Map()
let surface=null
export const deskFinish24=()=>studio(true)
function studio(unique=false){
  if(surface&&!unique)return surface
  // A single instanced material preserves the separately authored brass,
  // Bakelite, oiled wood and cloth at every scale. Vertex colours contain
  // contact shadows integrated from the complete mesh in Blender.
  // w packs texture category * 2 plus metallic fraction. At triangle
  // edges interpolation can produce 1.999999 instead of 2. Decode
  // the category with a gap on both sides and clamp to the PBR domain.
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:1})
  if(!unique)surface=mat
  mat.customProgramCacheKey=()=> 'handmade-19'
  mat.onBeforeCompile=shader=>{
    shader.uniforms.timber19={value:scans.wood_Diffuse}
    shader.uniforms.linen19={value:scans.twill_Diffuse}
    shader.vertexShader='attribute vec2 finish19;varying vec4 dress19;\n'+shader.vertexShader
      .replace('#include <begin_vertex>','#include <begin_vertex>\ndress19=vec4(uv,finish19);')
    shader.fragmentShader='varying vec4 dress19;uniform sampler2D timber19,linen19;\n'+shader.fragmentShader
      .replace('#include <color_fragment>',`#include <color_fragment>
        if(dress19.w>3.5){
          vec3 fibre=texture2D(linen19,dress19.xy*1.81).rgb;
          diffuseColor.rgb*=.73+fibre*1.29;
        }else if(dress19.w>1.5){
          vec3 cut=texture2D(timber19,dress19.xy*vec2(.626,.938)).rgb;
          diffuseColor.rgb*=.48+cut*1.71;
        }`)
      .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\n metalnessFactor=clamp(dress19.w-2.*floor(.5*dress19.w+.25),0.,1.);')
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n roughnessFactor=dress19.z;')
  }
  return mat
}
let stockMaterial27
function workFinish27(){
  if(stockMaterial27)return stockMaterial27
  const m=stockMaterial27=studio(true)
  const base=m.onBeforeCompile
  m.customProgramCacheKey=()=> 'exposed-grain-27'
  m.onBeforeCompile=s=>{
    base(s)
    s.uniforms.iron27={value:scans.patina_Diffuse}
    s.uniforms.fibre27={value:scans.jute_Diffuse}
    s.vertexShader='varying vec3 trace27;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      trace27=vec3(position.y,1.-max(abs(normal.x),max(abs(normal.y),abs(normal.z))),position.x+position.z*.618);`)
    s.fragmentShader='varying vec3 trace27;uniform sampler2D iron27,fibre27;\n'+s.fragmentShader
      .replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
        float kind27=floor(.5*dress19.w+.25);
        float alloy27=clamp(dress19.w-2.*kind27,0.,1.);
        float wearing27=smoothstep(.053,.266,trace27.y);
        vec2 grimeUV27=dress19.xy+vec2(.737,.176)*trace27.z;
        vec3 ox27=texture2D(iron27,grimeUV27*1.254).rgb;
        vec3 pith27=texture2D(fibre27,dress19.xy*3.102).rgb;
        vec3 scratch27=texture2D(iron27,grimeUV27*5.09).rgb;
        float soot27=clamp(dot(ox27,vec3(.94,1.63,.91)),0.,1.);
        float scale27=min(1.,.74*scratch27.r+1.778*scratch27.g+.58*scratch27.b);
        float dust27=(1.-smoothstep(.01,.293,trace27.x+.179*soot27-.081*scale27));
        float cut27=.89*smoothstep(.42,.89,soot27*.84+.4*scale27);
        vec3 dry27=diffuseColor.rgb;
        float grain27=kind27>.5?1.:.45;
        dry27*=.733+(.32*scale27+.298*soot27)*grain27+.16*(1.-grain27);
        dry27=mix(dry27,vec3(.184,.111,.066)*(.63+scale27),alloy27*cut27*.747);
        dry27=mix(dry27,dry27*(.628+1.74*pith27),kind27>1.5?.714:.149);
        dry27+=mix(vec3(.063,.036,.021),vec3(.148,.151,.147),alloy27)*wearing27*(.141+.656*scale27)*(1.-.771*dust27);
        dry27=mix(dry27,vec3(.1,.068,.04)*(.28+.94*soot27+.637*scale27),dust27*(.157+.493*scale27));
        diffuseColor.rgb=dry27;
        roughnessFactor=clamp(roughnessFactor+.257*dust27+.106*(soot27-.52)-.097*wearing27,.165,.98);`)
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
        vec3 r27=cross(dFdy(-vViewPosition),normal),s27=cross(normal,dFdx(-vViewPosition));
        float k27=dot(dFdx(-vViewPosition),r27);
        float d27=(.35*scale27+.22*soot27+dot(dry27,vec3(.39,.64,.31))*.88+pith27.g*.25)*.0023;
        normal=normalize(normal-sign(k27)*(r27*dFdx(d27)+s27*dFdy(d27))/max(.00000008,abs(k27)));`)
  }
  return m
}
// The workshop exports gamescale metres. Each vertex stores local position,
// normal, square-root linear reflectance, finish and fabric code in 18 bytes.
// Decode on first use only and keep the same shader as the rest of the set.
let boatFinish30
function oiled30(){
 if(boatFinish30)return boatFinish30
 const original=workFinish27(),skin=boatFinish30=original.clone()
 skin.customProgramCacheKey=()=> 'pine-wet-30'
 const run=original.onBeforeCompile
 skin.onBeforeCompile=(shader,r)=>{
    run.call(skin,shader,r)
    shader.uniforms.timber19={value:scans.timber30_Diffuse||scans.wood_Diffuse}
    shader.fragmentShader=shader.fragmentShader
     .replace('vec2(.626,.938)','vec2(.513,.837)')
     .replace('diffuseColor.rgb*=.48+cut*1.71;','diffuseColor.rgb*=vec3(.39,.46,.49)+cut*vec3(3.76,4.37,5.14);')
 }
 return skin
}
function workshop27(key){
  const src=Object.values(scans).find(s=>s?.metadata?.[key]?.length>=6)
  if(!src)throw Error('缺少街景模型 '+key)
  const {raw,start,metadata}=src
  const [offset,count,ib,n,bounds,units,label]=metadata[key]
  const packed=new Int16Array(raw,start+offset,count*9),rgb=new Uint8Array(raw,start+offset,18*count)
  const stream=new Float32Array(count*13)
  for(let i=0,j=0,k=0;i<count;i++,j+=9,k+=13){
    const x=packed[j]/units,y=packed[j+1]/units,z=packed[j+2]/units
    const nx=packed[j+3]/32767,ny=packed[j+4]/32767,nz=packed[j+5]/32767
    stream[k]=x;stream[k+1]=y;stream[k+2]=z;stream[k+3]=nx;stream[k+4]=ny;stream[k+5]=nz
    stream[k+6]=abs(nz)>.64||abs(nx)<=.64?x:-z
    stream[k+7]=abs(nz)>.64||abs(nx)>.64?y:-z
    const b=i*18+12
    stream[k+8]=(rgb[b]/247)**2;stream[k+9]=(rgb[b+1]/247)**2;stream[k+10]=(rgb[b+2]/247)**2
    stream[k+11]=rgb[b+3]/255;stream[k+12]=rgb[b+4]/48
  }
  const attr=new T.InterleavedBuffer(stream,13),g=new T.BufferGeometry()
  for(const [name,size,i] of [['position',3,0],['normal',3,3],['uv',2,6],['color',3,8],['finish19',2,11]])
    g.setAttribute(name,new T.InterleavedBufferAttribute(attr,size,i))
  g.name=label
  g.setIndex(new T.BufferAttribute(count<=65535?new Uint16Array(raw,start+ib,n):new Uint32Array(raw,start+ib,n),1))
  g.computeBoundingBox();g.computeBoundingSphere()
  const [[x,X],[z,Z],[y,Y]]=bounds
  const object={g,mat:(src===scans.skiff30||src===scans.hold30)?oiled30():workFinish27(),w:X-x,d:Z-z,h:Y,low:y,u:(x+X)*.5,v:-(z+Z)*.5,label,cards:metadata[key][7]}
  models.set(key,object)
  return object
}
export function prop19(key){
  if(models.has(key))return models.get(key)
  if(key.endsWith('27')||key.endsWith('28')||key.endsWith('29')||key.endsWith('30')||key.endsWith('31')||key.endsWith('32')||key.endsWith('33'))return workshop27(key)
  const {raw,metadata,start}=key.endsWith('24')?scans.fieldwork24:key.endsWith('22')?scans.keeps22:key.endsWith('20')?scans.furnish20:scans.interiors19
  if(!metadata[key])throw Error('模型缺失 '+key)
  const [offset,count,ib,n,bounds]=metadata[key]
  const g=new T.BufferGeometry(),attr=new T.InterleavedBuffer(new Float32Array(raw,start+offset,count*13),13)
  for(const [k,size,i] of [['position',3,0],['normal',3,3],['uv',2,6],['color',3,8],['finish19',2,11]]){
    g.setAttribute(k,new T.InterleavedBufferAttribute(attr,size,i))
  }
  g.setIndex(new T.BufferAttribute(new Uint32Array(raw,start+ib,n),1))
  g.computeBoundingBox();g.computeBoundingSphere()
  const obj={g,mat:studio(),w:bounds[0][1]-bounds[0][0],d:bounds[1][1]-bounds[1][0],h:bounds[2][1],
    u:(bounds[0][1]+bounds[0][0])/2,v:-(bounds[1][1]+bounds[1][0])/2}
  models.set(key,obj)
  return obj
}
// A collection of intact working sets rather than the same shelf in every
// room. Layouts reserve the inner turn of each landing and the path between
// two door leaves. A damaged plot can legitimately have fewer surviving props.
const templates={
  clinic:[['dispensary'],['desk','medicine'],['cot'],['basin'],['chest','bandage'],['stool']],
  desk:[['desk','supply'],['chair'],['shelf'],['stool','abacus'],['chest','telephone']],
  stores:[['chest','scale'],['chest','chest'],['desk','abacus'],['chest','rollbed'],['stool']],
  repair:[['workbench'],['chest','canteen'],['stool'],['shelf'],['chest','chest']],
  relay:[['desk','telephone'],['chair'],['chest','canteen'],['shelf'],['stool','bandage']],
  school:[['shelf'],['desk','supply'],['stool'],['desk','abacus'],['stool'],['chair']],
  tea:[['desk','teaset'],['stool'],['chair'],['stove'],['shelf'],['chest']],
  inn:[['cot'],['desk','teaset'],['chair'],['stool'],['chest','rollbed']],
  cloth:[['rolls'],['desk','sewing'],['stool'],['chest','rollbed'],['chair']],
  home:[['desk','teaset'],['stove'],['stool'],['chest','rollbed'],['chair']]
}
const furnishings20={
  rice:['rice20','bales20','wicker20','writing20','chest','stool','bales20','shelf','case20'],
  oil:['oil20','pail20','jar20','shelf','stool','workbench','vat20','wicker20'],
  wood:['tool20','workbench','stool','shelf','bench20','chest','writing20','case20'],
  sauce:['vat20','grocery20','jar20','pail20','shelf','wicker20','desk','stool','chest'],
  textile:['cloth20','loom20','sewingDesk','rolls','stool','wicker20','case20','screen20'],
  grain:['bales20','rice20','bales20','wicker20','writing20','chair','chest','grocery20'],
  tea:['tea20','bench20','tea20','stool','grocery20','bench20','stove','jar20','chair'],
  grocery:['grocery20','wicker20','jar20','shelf','abacus20','stool','grocery20','case20'],
  lodging:['bed20','crock20','case20','screen20','stool','writing20','chair','wicker20'],
  business:['books20','writing20','chair','case20','crock20','screen20','bench20','chest'],
  storage:['bales20','chest','books20','case20','wicker20','stool','shelf'],
}
const stock20=Object.fromEntries(Object.entries(furnishings20).map(([key,row])=>[key,row.map(v=>
   v==='sewingDesk'?['desk','sewing']:v==='abacus20'?['desk','abacus']:v==='chest'?['chest','rollbed']:[v])]))
export function decorate19(ctx){
  const {site,p,kit,element,box,shape,r,rand}=ctx
  const {w,d,h,rise,levels,thickness:t}=p
  const hud=site.caches??=[]
  const dims=(k,turn,sc)=>{
    const q=prop19(k)
    return {W:(turn?q.d:q.w)*sc,D:(turn?q.w:q.d)*sc,H:q.h*sc}
  }
  function include(key,x,y,z,a,scale,part){
    if(site.yard27&&key==='dispensary'&&/藥|善堂|濟|仁安堂/.test(p.originalShop27||p.name||'')){
      const replacement=prop19('herbs27')
      scale*=Math.min(1,prop19(key).d/replacement.d)
      const height=replacement.h*scale
      part.H=part.h=height;part.Y=part.y=y+height*.5;part.box.max.y=y+height
      part.weight=part.w*part.d*height
      part.herbs27={x,y,z,a,scale};key='herbs27'
    }
    const m=prop19(key),U=m.u*scale,B=m.v*scale
    const ox=x-U*cos(a)-B*sin(a),oz=z+U*sin(a)-B*cos(a)
    return shape(m.g,m.mat,ox,y,oz,scale,scale,scale,0xffffff,part,0,a)
  }
  const occupied=[]
  let primary=null
  function occupy(a,y,z,W,D,level){
    const hx=W*.5+.026,hz=D*.5+.026
    if(abs(a)+hx>w*.5-t-.002||abs(z)+hz>d*.5-t-.002)return false
    // Preserve a 1.28 m cross and clear passage to both ends of the stairs.
    if(abs(a)-hx<.652&&abs(z)-hz<.664)return false
    if(p.stair){
      const {lane,width,run}=p.stair
      if((a-lane)*p.left+hx>-width*.5-1.118)return false
      if(abs(z)+hz>run*.5-.094&&abs(a)-hx<1.218)return false
    }
    for(const hole of p.doors){
      const u=p.u(hole.x,hole.z),v=p.v(hole.x,hole.z)
      if(level===0&&abs(a-u)<hx+1.024&&abs(z-v)<hz+1.024)return false
    }
    for(const f of occupied)if(f.level===level&&abs(f.a-a)<f.hx+hx+.075&&abs(f.z-z)<f.hz+hz+.075)return false
    const [xx,yy,zz]=p.toWorld(a,y,z)
    if(level===0)for(const b of site.area.solids){
      if(b.disabled||b.part19||b.max.y<.088||b.min.y>1.51)continue
      const X=p.c?hx:hz,Z=p.c?hz:hx
      if(xx+X>b.min.x&&xx-X<b.max.x&&zz+Z>b.min.z&&zz-Z<b.max.z)return false
    }
    occupied.push({a,z,hx,hz,level})
    return true
  }
  function place(level,set,away=false){
    const [main,top]=set
    const scale=r(.937,1.025),Y=level*rise+(level&&p.arcade20?.pad||0)+(level?.011:.044)
    const rotate=main==='cot'?1:0
    const signs=p.stair?-p.left:rand()<.5?-1:1
    const sides=rand()<.5?[0,signs,-signs,2]:[signs,0,2,-signs]
    if(away)sides.reverse()
    for(const side of sides){
      const wall=abs(side)===1
      const turn=wall?!rotate:!!rotate
      const {W,D,H:height}=dims(main,turn,scale)
      if(p.arcade20&&level&&side===2&&height>1.02)continue
      const along=((wall?d:w)-(wall?D:W))*.5-t-.081
      if(along<0)continue
      const vy=r(.58,.94)
      const candidates=[0,signs*along*vy,-signs*along*vy,-along,along,.411*along,-.411*along]
      if(p.arcade20)for(const off of [-.77,.791,.127,-.177,.562,-.6])candidates.push(off*along)
      if(main==='chair'||main==='stool')candidates.push(0)
      for(const off of candidates){
        let x=wall?side*((w-W)*.5-t-.085):off
        let z=wall?off:(side===0?-1:1)*((d-D)*.5-t-.088)
        const extra=top?dims(top,turn,scale):null
        if(!occupy(x,Y,z,max(W,extra?.W||0),max(D,extra?.D||0),level))continue
        const angle=(wall?-side*H:side===2?PI:0)+rotate*H
        const q=element('furniture',level,x,Y+height*.5,z,W,height,D,'oak',p.wood,
          {invisible:true,model:main,strength:main==='dispensary'||main==='workbench'?.76:.5})
        include(main,x,Y,z,angle,scale,q)
        p.furniture.push(q)
        if(level===0&&!primary)primary=q
        if(top){
          const iy=Y+height
          const item=element('item',level,x,iy+extra.H*.5,z,extra.W,extra.H,extra.D,
            ['telephone','scale','teaset'].includes(top)?'steel':'oak',p.wood,{frame:q,model:top,invisible:true,ray:true,strength:.234})
          include(top,x,iy,z,angle,scale,item)
          if(['medicine','bandage','telephone','abacus','supply','canteen'].includes(top)){
            hud.push({part:item,level,p,slot:hud.length,x:item.X,y:item.Y,z:item.Z,model:top,used:false})
          }
        }
        shape('plane','smudge',x,Y+.002,z,W+.794,D+.577,1,0x654a35,q,-H)
        return true
      }
    }
    return false
  }
  for(let level=0;level<levels;level++){
    const family=level?(level%2===1?(p.hash%2?'inn':'desk'):'stores'):p.use
    const which=level===0?p.arcade20?.key:level===2?'lodging':p.index%3===0?'business':p.index%3===1?'storage':'lodging'
    const home=p.arcade20?stock20[which]:templates[family]
    let count=0
    const cap=p.arcade20?home.length:Math.min(home.length,max(level?1:2,Math.round(w*d/(level?12.3:6.92))))
    for(let i=0;i<home.length&&count<cap;i++){
      if(place(level,home[i],(p.hash+i)%4===1))count++
    }
    if(!count)place(level,['chest','canteen'])
    // Oil lamps hang from different ceiling beams. The lower end remains
    // above head height outside low canvas shelters.
    const y=rise*level+(level&&p.arcade20?.pad||0)
    const over=level===0&&primary&&rise>2.94
    const sx=clamp(over?primary.x*.408:r(-.25,.25),-w*.5+1,w*.5-1)
    const sz=clamp(over?primary.z*.401:-.21,-d*.5+.57,d*.5-.57)
    const ly=y+min(2.295,rise-.697)
    const sc=min(.96,max(.55,(rise-2.122)*1.411))
    if(ly-y>1.84){
      const lum=element('lamp',level,sx,ly+.2*sc,sz,.217*sc,.408*sc,.181*sc,'steel',0x866846,
        {invisible:true,ray:true,strength:.081})
      include('lamp',sx,ly,sz,0,sc,lum)
      const gap=y+rise+(level?0:p.arcade20?.pad||0)-.087-(ly+.387*sc)
      if(gap>.002)shape('tube','wire',sx,ly+.387*sc+gap*.5,sz,.005,gap,.005,0xb4a58f,lum)
      shape('round','shine',sx,ly+.166*sc,sz,.076*sc,.082*sc,.077*sc,0xffc464,lum)
      const [X,Y,Z]=p.toWorld(sx,ly+.16*sc,sz)
      site.lamps.push({part:lum,x:X,y:Y,z:Z,p,level,power:family==='clinic'?1.17:family==='inn'?.77:1})
    }
    const hearth=level?y+.005:.041
    // Scattered floorboards, paper slips and socks, kept away from the
    // upper landing so they cannot hang over an opening.
    for(let i=0;i<min(25,w*d*.712);i++){
      const u=r(-w*.5+.486,w*.5-.486),v=r(-d*.5+.491,d*.5-.491)
      if(level&&p.stair&&(u-p.stair.edge)*p.left>-.16)continue
      const sheet=i%3===0
      const deck=level?p.decks.find(k=>k.kind==='floor'&&k.level===level-1&&abs(k.x-u)<k.w/2&&abs(k.z-v)<k.d/2):null
      if(level&&!deck)continue
      if(sheet)box('paper',u,hearth+.003+i*.00051,v,.177,.002,.109,0xdfbb80,deck,0,r(0,PI))
      else shape('chip','dust',u,hearth+.011,v,r(.023,.087),r(.016,.041),r(.014,.059),0x847568,deck,.03,r(0,PI))
    }
  }
}
function clamp(n,a,b){return min(b,max(a,n))}
