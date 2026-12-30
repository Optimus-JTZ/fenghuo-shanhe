import {enamel19} from './dentition19.js'
import {expressionFields19,setExpression19} from './expressions19.js'
import {groom17,insertFibres17} from './fibres17.js'
import * as T from '../vendor/three.module.js'
import {scans} from './props.js'
import {centerCast,sculptCast,distantCast,distantSkin} from './cast12.js'
import {restoreMotions26} from './parts26.js'
import {registerPortrait} from './portrait13.js'

// All distances in the runtime mesh are in metres. The source fit uses mm.
// Six independent blendshape channels: mandible, brow compression, closure of
// lids, lip protrusion, upper-lip lift and cheek contraction.
const V=T.Vector3
const bound=(n,a=0,b=1)=>Math.max(a,Math.min(b,n))
const baked=new Map()
function floats(raw,offset,record,signed,scale){
  const [p,n]=record
  const q=signed?new Int16Array(raw,offset+p,n):new Uint16Array(raw,offset+p,n)
  const a=new Float32Array(n)
  for(let i=0;i<n;i++)a[i]=q[i]*scale
  return a
}
function edgeSurface(face,rings,centers,close,oral,fibres=[]){
  // The six expressions share a fixed topology. Fill the final buffers
  // directly. The previous inner loop made a new array per vertex per shape,
  // then duplicated all those values again on the first close encounter.
  const rows=close?20:4,total=rings.reduce((sum,ring)=>sum+ring.length,0)
  const teeth=oral?enamel19(centers,rings[0],face.attributes.position.array,close):null
  const geom=new T.BufferGeometry(),pos=new Float32Array(3*(rows+1)*total+15*fibres.length+(teeth?.count||0)),uv=new Float32Array(pos.length)
  const index=new Uint16Array(6*rows*total+3*(total-2*rings.length)+9*fibres.length+(teeth?.index||0))
  const deltas=Array.from({length:6},()=>new Float32Array(pos.length))
  let v=0,ix=0
  const p=face.attributes.position.array
  for(let side=0;side<rings.length;side++){
    const ring=rings[side],n=ring.length
    const [cx,cy,cz]=centers[side].map(x=>x*.001)
    const offset=v/3,flip=ring.indexOf(13)<n/2?1:-1
    let winding=0
    for(let i=0;i<n;i++){
      const j=ring[i]*3,k=ring[(i+1)%n]*3
      winding+=p[j]*p[k+1]-p[j+1]*p[k]
    }
    for(let r=0;r<=rows;r++)for(let k=0;k<n;k++){
      const fraction=(1-r/rows)*.998+.002
      const j=ring[k]*3
      const x=p[j]-cx,y=p[j+1]-cy,z=p[j+2]-cz
      const inset=1-fraction
      // A convex corneal patch shares the rim with the eyelids. Recess the
      // inside of the mouth instead, so teeth never protrude through the lips.
      // A raised meniscus over the lower lid tapers into each canthus.
      // The edge remains pinned to the same vertex through every blink.
      const wetRim=!oral&&close&&r>0&&r<4&&y<0?
        .00021*Math.sin(r*.7854)*Math.min(1,-y*460):0
      const depth=oral?z*fraction-(.0139*(1-fraction**13)+.0041*inset):
        z*fraction+.0047*fraction*inset+.00042*inset+wetRim
      pos[v]=cx+x*fraction;pos[v+1]=cy+y*fraction;pos[v+2]=cz+depth
      uv[v]=x*fraction*1000;uv[v+1]=oral?Math.sin(k*2*Math.PI/n)*flip*fraction:y*fraction*1000;uv[v+2]=fraction
      for(let jx=0;jx<6;jx++){
        const delta=face.morphAttributes.position[jx].array,a=deltas[jx]
        a[v]=delta[j]*fraction
        a[v+1]=delta[j+1]*fraction+inset*(oral?(jx===0?-.0041:jx===4?.0007:0):jx===2?-.002:0)
        a[v+2]=delta[j+2]*fraction+inset*(oral?(jx===0?-.0012:jx===3?.004:0):jx===2?.00088:0)
      }
      v+=3
      if(r){
        const a=offset+(r-1)*n+k,b=offset+(r-1)*n+(k+1)%n
        const c=winding>0?b:a+n,d=winding>0?a+n:b
        index[ix++]=a;index[ix++]=c;index[ix++]=d
        index[ix++]=d;index[ix++]=c;index[ix++]=b+n
      }
    }
    const last=offset+n*rows
    for(let i=1;i<n-1;i++){index[ix++]=last;index[ix++]=last+i;index[ix++]=last+i+1}
  }
  if(teeth){
    teeth.write(pos,uv,deltas,index,v+15*fibres.length,ix+9*fibres.length)
    geom.userData.dental19={offset:v/3+5*fibres.length,n:teeth.count/3}
  }
  if(fibres.length){
    geom.userData.locks17=fibres.length
    insertFibres17(face,fibres,pos,uv,index,deltas,v,ix)
  }
  geom.setAttribute('position',new T.BufferAttribute(pos,3))
  geom.setAttribute('feature',new T.BufferAttribute(uv,3))
  geom.setIndex(new T.BufferAttribute(index,1));geom.computeVertexNormals()
  geom.morphTargetsRelative=true
  geom.morphAttributes.position=deltas.map(v=>new T.BufferAttribute(v,3))
  return geom
}
// Sharpen the anatomical landmarks on the already registered head shell.
// Eye-hole and mouth rims remain shared with the six facial morph targets.
// Vertex units are metres. Low frequency offsets keep the same skin atlas.
function cartilage15(points,traits,num){
  const bump=(dx,w)=>{
    const a=1-(dx/w)**2
    return a>0?a*a:0
  }
  let count=0,wide=0,bottom=40,chisel=0
  const age=traits?.age??[.69,.23,.52][num%3]
  const side=traits?.skew??(num%2?-.56:.24)
  const bridge=traits?.nose??(num%2?-.11:.21)
  for(let i=0;i<points.length;i+=3){
    const a=points[i]*1000,y=points[i+1]*1000,z=points[i+2]*1000,x=Math.abs(a)
    if(y>78&&y<101&&Math.abs(z)<12&&x>55){wide+=x;count++}
    if(x<23&&z>48)bottom=Math.min(bottom,y+Math.abs(z-72))
    if(y>23&&y<41&&x>29)chisel=Math.max(chisel,x-1.14*Math.abs(z-48)-Math.abs(y-32))
    if(z<28||y>143||y<4)continue
    const f=bound((z-28)*.031)
    const mouth=bump(x,27)
    const lip=bump(y-48+.007*x*x,5)*mouth
    const cupid=bump(y-54,4)*bump(x-7,7)
    const chin=bump(y-33,6)*mouth
    const philtrum=bump(y-61,9)*bump(x-5.3,3.7)
    const crease=bump(x-21+(y-72)*.365,4)*bump(y-63,18)
    const wing=bump(x-13.2,6.9)*bump(y-77,7.25)
    const hollow=bump(x-11.3,4.12)*bump(y-73.4,3.2)
    const nose=bump(y-82,7)*bump(x,8.12)
    const bridgeRidge=bump(x,11)*bump(y-99,19)
    const eye=bump(x-32,21)
    const orbital=bump(y-98+.008*(x-27)**2,5.92)*eye
    const ridge=bump(y-122+.011*(x-26)**2,7.4)*eye
    const cheek=bump(x-45,27)*bump(y-84,18)
    const jaw=bump(y-37,27)*bump(x-54,26)
    const p=(.38+.74*age)
    points[i+2]+=f*.001*(.81*lip+.47*cupid-.8*chin+.64*philtrum+.49*nose+
      1.27*wing-1.86*hollow+.76*bridgeRidge-.98*crease*p-.83*orbital*p+
      1.3*ridge+.84*cheek+.91*jaw)
    points[i]+=f*.001*(Math.sign(a)*(.82*wing+.53*cheek+.63*jaw+.37*bridge*bridgeRidge)+
      .34*side*(crease+lip))
    // Arc of the tarsal plate, nasolabial fold and paired planes under
    // the lower lip. Sculpting precedes rim extraction to preserve seams.
    const du=x-31.1,upperArc=112.94-.019*du*du,lowerArc=104.19+.016*du*du
    const high=bump(y-upperArc,2.89)*eye
    const fold=bump(y-upperArc-3.2,2.11)*eye
    const bag=bump(y-lowerArc+.64,3.04)*eye
    const bagLine=bump(y-lowerArc+3.52,2.75)*eye
    const lidScale=.76+.25*age+.113*side*Math.sign(a)
    const foldLine=bump(x-24+(y-72)*.39,2.39)*bump(y-62,15)
    const smile=bump(x-23,5.33)*bump(y-45,4.82)
    const hollowLip=bump(y-40.3+.0046*x*x,2.01)*bump(x,19)
    points[i+2]+=f*.001*(lidScale*(1.17*high-.74*fold+.98*bag-.49*bagLine)-
      .61*foldLine*p-.91*smile-.49*hollowLip+.67*lip)
    points[i+1]+=f*.001*(.53*cupid+.18*lip+.31*nose-.13*crease*p+.34*side*ridge-
      .52*high+.29*bag-.47*smile*(1+.27*side*Math.sign(a)))
  }
  return {sideWidth15:count?Math.max(.069,Math.min(.083,wide*.001/count)):0,
    seat15:bound((bottom-8)/12,-.79,.81),taper15:bound((chisel-58)/11,-.8,.72)}
}
const shared=new Map()
// Only the support cast has one mesh registration per actor. The
// original combatants reuse geometry, so never evict those records.
export function removeDetail26(num){
 if(num<66)return
 shared.delete(num*2);shared.delete(num*2+1)
}
export function fittedHead(num,close,traits){
  const key=num*2+Number(close)
  if(!traits&&baked.has(key))return baked.get(key)
  const individual26=num>=66&&traits?.portrait?.index26!=null
  const local27=traits?.portrait?.index27
  const {metadata,raw,start}=local27!=null?scans.support27:individual26?scans.support26:num>=30?scans.ranks:num>=6?scans.recruits:scans.cast
  const spec=metadata[local27!=null?local27:individual26?num-66:num>=30?num-30:num>=6?num-6:num],attr=spec[close?'near':'far']
  const slot=traits?.portrait
  const dedicated=!individual26&&slot&&scans[slot.atlas]
  if(traits&&!close){
    const head=distantCast(num,raw,start,spec,traits)
    if(dedicated)head.setAttribute('faceUV',registerPortrait(head.attributes.faceUV,num,slot))
    return {head}
  }
  if(!shared.has(key)){
    const [i,n]=attr[2]
    shared.set(key,{
      uv:new T.BufferAttribute(floats(raw,start,attr[1],false,1/65535),3),
      indices:new T.BufferAttribute(new Uint16Array(raw,start+i,n),1),
      morph:individual26?restoreMotions26(raw,start,attr,attr[0][1],T.BufferAttribute):attr.slice(3).map(a=>new T.BufferAttribute(floats(raw,start,a,true,.000001),3))
    })
  }
  const {uv,indices,morph}=shared.get(key),xyz=floats(raw,start,attr[0],true,.00001)
  if(traits)sculptCast(xyz,traits)
  const head=new T.BufferGeometry()
  if(close)Object.assign(head.userData,cartilage15(xyz,traits,num))
  head.setAttribute('position',new T.BufferAttribute(xyz,3))
  head.setAttribute('faceUV',dedicated?registerPortrait(uv,num,slot):uv)
  head.setIndex(indices)
  head.computeVertexNormals()
  head.morphTargetsRelative=true
  head.morphAttributes.position=morph
  const rims=spec[close?'detail':'distant']
  const centers=traits?spec.eyes.map(p=>centerCast(p,traits)):spec.eyes
  head.userData.eye14=new V().fromArray(centers[0]).multiplyScalar(.001)
  const eyes=edgeSurface(head,rims.slice(0,2),centers,close,false)
  const lip=[0,...spec.mouth]
  const lips=edgeSurface(head,rims.slice(2),[traits?centerCast(lip,traits):lip],close,true,close?groom17(head,rims,traits,num):[])
  const result={head,eyes,lips}
  if(!traits)baked.set(key,result)
  return result
}

function complexion(plate,num,k,response){
  const m=new T.MeshStandardMaterial({color:0xffffff,roughness:.58,metalness:0})
  m.onBeforeCompile=s=>{
    s.uniforms.portraitAtlas={value:plate}
    s.uniforms.response15={value:response}
    s.uniforms.facialHair={value:k?new T.Vector4(k.beard,k.age,k.brow,k.sun):new T.Vector4(0,0,0,1)}
    s.uniforms.fatigueMark={value:k?new T.Vector4(k.mark,k.scrape,k.dust,k.seed):new T.Vector4(1,0,0,0)}
    s.uniforms.atlasStep={value:new T.Vector2(1/plate.image.width,1/plate.image.height)}
    s.uniforms.tint={value:new T.Color([0xaf7556,0xc08c68,0xb47954,0xae7451,0xb77e5d,0x995e44][num%6])}
    s.vertexShader='attribute vec3 faceUV; varying vec3 skinUV; varying vec3 localP;\n'+s.vertexShader
      .replace('#include <begin_vertex>','#include <begin_vertex>\n skinUV=faceUV; localP=position*1000.;')
    s.fragmentShader=`uniform vec3 tint; uniform sampler2D portraitAtlas;uniform vec2 atlasStep;
      uniform vec4 facialHair, fatigueMark;uniform vec4 response15;
      varying vec3 skinUV; varying vec3 localP;
      float region(vec2 d,vec2 r){vec2 f=d/r;return exp(-dot(f,f));}
      float poreNoise(vec2 p){
        vec3 t=fract(p.xyx*vec3(.1031,.1030,.0973));t+=dot(t,t.yzx+33.33);return fract((t.x+t.y)*t.z);
      }
      float field(vec2 p){
        vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
        return mix(mix(poreNoise(i),poreNoise(i+vec2(1.,0.)),f.x),
          mix(poreNoise(i+vec2(0.,1.)),poreNoise(i+vec2(1.,1.)),f.x),f.y);
      }
      float filament(vec2 p,float seed){
        // Strand coverage integrates over the pixel derivative. Thin hairs
        // should blur away rather than swim when the player moves.
        float edge=fwidth(p.x);
        float cell=floor(p.x);
        float phase=fract(sin(cell*13.137+seed)*1168.453);
        float dx=abs(fract(p.x)-.5-.177*sin(p.y+phase*5.23));
        float h=smoothstep(.0,.34,p.y+.67*phase)*(1.-smoothstep(.702,1.78,p.y+.287*phase));
        return (1.-smoothstep(.038,.16+edge*.55,dx))*h*(1.-smoothstep(.58,1.24,edge));
      }
      float luma(vec2 uv){return dot(texture2D(portraitAtlas,uv).rgb,vec3(.29,.6,.11));}
    `+s.fragmentShader
      .replace('#include <color_fragment>',`#include <color_fragment>
        vec2 uvS=skinUV.xy;
        vec3 ref=texture2D(portraitAtlas,uvS).rgb;
        vec2 p=vec2(abs(localP.x),localP.y);
        float front=smoothstep(22.,67.,localP.z);
        float orbit=region(p-vec2(31.,109.),vec2(21.,10.))*front;
        float nose=region(p-vec2(0.,83.),vec2(16.,24.))*front;
        float cheek=region(p-vec2(45.,85.),vec2(23.,19.))*front;
        float mouth=region(p-vec2(1.,46.),vec2(22.,5.))*front;
        float underHat=smoothstep(87.,149.,localP.y);
        float temple=field(localP.xy*.89+localP.z*.037);
        float hair=smoothstep(68.,93.,localP.y+temple*9.)*(1.-smoothstep(-15.,18.,localP.z-6.*temple));
        hair=max(hair,smoothstep(57.,81.,localP.y+8.*temple)*smoothstep(59.,76.,p.x)*
          (1.-smoothstep(19.,36.,localP.z-9.*temple)));
        float edge=smoothstep(.015,.94,skinUV.z)*(1.-.78*smoothstep(53.,74.,p.x)*(1.-smoothstep(15.,49.,localP.z)));
        float grain=field(localP.xy*2.31)*.58+field(localP.yz*4.)*.42;
        vec3 skin=mix(tint*(.61+.21*temple),ref,edge);
        skin*=vec3(1.04,1.,.97)+vec3(.055,-.027,-.036)*cheek;
        skin*=1.-.27*orbit-.5*underHat-.33*(1.-smoothstep(2.,24.,p.y));
        skin*=.958+.095*grain;
        float grime=field(localP.xy*.22+localP.z*.16)*.7+grain*.3;
        skin*=1.-smoothstep(.59,.815,grime)*.22*(1.-orbit);
        if(fatigueMark.z>0.){
          // A hand-wiped band of dust, interrupted whiskers and traces of
          // sun exposure. Keep the centres of the lips and eyelids clear.
          vec2 q=localP.xy*vec2(fatigueMark.x,1.);
          float seed=fatigueMark.w;
          float smoke=field(q*.065+seed)*.72+grain*.28;
          float dirt=smoothstep(.35,.79,smoke)*fatigueMark.z*front;
          float band=region(q-vec2(44.,68.+seed),vec2(32.,23.));
          float upper=region(p-vec2(11.,55.+.6*grain-.16*(p.x-13.)),vec2(14.+seed*.27,5.));
          float chin=region(p-vec2(17.,20.),vec2(35.,16.));
          float fibers=.5+.5*sin((p.x-.29*p.y)*7.8+grain*4.7+temple*3.47);
          float stubble=smoothstep(.28,.76,.26*fibers+.74*grain);
          float fuzz=front*facialHair.x*(1.36*upper*(.59+.64*stubble)+.55*chin*stubble);
          float brow=region(p-vec2(32.,122.-.15*abs(p.x-30.)),vec2(23.,3.4));
          float hollow=region(p-vec2(32.,100.),vec2(21.,3.3));
          float furrow=region(p-vec2(24.-(p.y-62.)*.31,62.),vec2(2.8,15.));
          float scrape=region(q-vec2(40.+.54*(p.y-82.),82.+seed),vec2(1.16,10.));
          skin*=facialHair.w*mix(vec3(1.),vec3(.59,.52,.49),dirt*(.52+.62*band));
          float crease=region(p-vec2(39.,96.5+.13*(p.x-34.)),vec2(14.,1.3));
          skin*=1.-front*(.72*facialHair.z*brow+(.32*hollow+.31*furrow+.24*crease)*facialHair.y);
          skin=mix(skin,vec3(.018,.011,.009),min(.92,fuzz));
          skin*=1.-front*scrape*fatigueMark.y*vec3(.13,.41,.49);
        }
        // The small-scale variation follows facial space so perspiration
        // does not crawl as the camera or the mouth moves.
        vec2 sideP=vec2(localP.x*(fatigueMark.x<0.?-1.:1.),localP.y);
        float track=sideP.x-48.-.118*(sideP.y-94.)-1.06*sin(sideP.y*.13+fatigueMark.w);
        float bead=region(vec2(track,sideP.y-74.-fatigueMark.w),vec2(1.18,1.74));
        float dampFront=front*(1.-orbit)*region(p-vec2(52.,92.),vec2(12.,28.));
        float damp=dampFront*(.48*region(vec2(track,sideP.y-96.),vec2(.89,22.))+bead);
        float cheekline=region(p-vec2(26.+.34*(65.-p.y),63.),vec2(2.28,12.));
        float eyeRidge=region(p-vec2(33.,100.-.064*(p.x-33.)),vec2(13.8,1.68));
        float underNose=region(p-vec2(7.,73.),vec2(7.8,3.3));
        float cheekShade=front*(.103*cheekline+.146*eyeRidge+.135*underNose);
        // Wrinkles and sheen stay local to stretched skin. Activation
        // follows the same blink, speech and upper-face strain as the rig.
        float lipBand=region(p-vec2(0.,45.8+.27*grain),vec2(22.4,6.36))*front;
        float corners=region(p-vec2(22.5,44.),vec2(2.24,2.8))*front;
        float radial=sin(4.3*p.x+.16*p.y+1.39*grain);
        float frown=region(p-vec2(4.71+.08*(p.y-124.),127.),vec2(1.06,8.22))*front;
        float furrow15=region(p-vec2(14.,132.-sin(.12*p.x)),vec2(26.,1.16))*front;
        float wrinkle15=region(p-vec2(48.,105.-.28*(p.x-44.)),vec2(9.,1.13))*front;
        float crease15=response15.z*(.26*frown+.12*furrow15+.18*wrinkle15);
        float brokenSkin=field(localP.xy*.49+vec2(.137*fatigueMark.w,0.));
        float pores=smoothstep(.68,.91,.64*grain+.36*brokenSkin);
        float sweat15=smoothstep(.56,.89,brokenSkin*.64+.36*grain)*
          (.49*cheek+.73*nose+.32*orbit)*(.71+.56*response15.x);
        float salt15=front*region(sideP-vec2(37.,89.),vec2(13.,23.))*
          smoothstep(.56,.83,.57*grime+.43*brokenSkin);
        skin*=1.-.37*corners-.16*pores-.24*salt15-crease15;
        skin*=vec3(1.)+lipBand*vec3(.11+.048*radial,-.08,-.054)+
          response15.y*cheek*vec3(.12,-.026,-.042);
        float whisker15=front*region(p-vec2(28.,29.),vec2(35.,23.))*
          (1.-lipBand)*smoothstep(.62,.79,.68*grain+.32*brokenSkin);
        skin*=1.-whisker15*(.46+.27*facialHair.y);
        float eyelid15=front*region(p-vec2(31.,103.8+.012*(p.x-31.)*(p.x-31.)),vec2(15.5,1.32));
        skin*=vec3(1.,.96,.93)+(.041+.08*response15.y)*eyelid15*vec3(1.,-.4,-.4);
        skin*=1.-cheekShade-.12*damp;
        // A thin layer of hydrated skin, eyelashes, brows and temples.
        // The texture is based on head space and follows the jaw morphs.
        float stress=response15.z;
        float handed=sign(localP.x);
        float bHeight=121.5+.13*(p.x-22.)-.013*(p.x-27.)*(p.x-27.)+.74*handed*fatigueMark.x;
        float br=region(vec2((p.x-32.)*.86,p.y-bHeight),vec2(21.,3.71))*front;
        float brK=.33+.47*smoothstep(12.,35.,p.x);
        vec2 fBrush=vec2((p.x-brK*(p.y-bHeight))*.944,p.y-bHeight);
        float brHair=filament(vec2(fBrush.x,(fBrush.y+3.)*.202),1.381*handed);
        brHair+=.74*filament(vec2(1.27*fBrush.x-.21*fBrush.y,(fBrush.y+3.6)*.179),.753*handed);
        skin*=1.-min(.78,br*(.21+.53*brHair+.132*stress));
        float lid=111.65-.019*(p.x-32.)*(p.x-32.);
        float high=region(vec2(p.x-32.,p.y-lid),vec2(12.,1.26))*front;
        float lidFold=region(vec2(p.x-32.,p.y-lid-3.32),vec2(13.,.838))*front;
        float lower=region(vec2(p.x-32.,p.y-103.37-.019*(p.x-32.)*(p.x-32.)),vec2(12.,1.742))*front;
        skin*=vec3(1.)-.316*high-.19*lidFold+lower*vec3(.059,-.121,-.143);
        float whiskerBase=clamp(.78*region(p-vec2(0.,56.),vec2(22.4,4.6))+
            region(p-vec2(16.,24.),vec2(26.,16.))+.84*region(p-vec2(58.,50.),vec2(14.,25.)),0.,1.);
        float beard16=.58*filament(vec2(1.37*(p.x+.21*p.y)+temple*1.28,
          fract(p.y*.393+grain*.27+brokenSkin*.39)*1.4),3.4);
        float beardWeight=(.082+.286*facialHair.x+.122*facialHair.y)*whiskerBase*front*(1.-lipBand);
        skin*=1.-beardWeight*(.44+.89*beard16+.57*smoothstep(.64,.75,grain));
        vec2 flow=vec2(localP.x-.31*(p.y-89.)+.79*sin(p.y*.39),p.y);
        float broadSweat=region(p-vec2(57.,86.),vec2(14.,32.))*front;
        float bead16=smoothstep(.661,.84,field(flow*vec2(.918,.41)+fatigueMark.w))*
            clamp(.64*broadSweat+.528*cheek+.75*nose,0.,1.);
        float nostril16=region(p-vec2(9.3,72.+.23*(p.x-10.)),vec2(3.8,2.05))*front;
        skin*=1.-.56*nostril16;
        float chin17=front*region(p-vec2(4.,38.4-.003*p.x*p.x),vec2(17.,2.63));
        float fold17=front*region(p-vec2(26.-.391*(p.y-70.),61.),vec2(1.64,13.41));
        float upper17=front*region(p-vec2(30.,114.9-.019*(p.x-31.)*(p.x-31.)),vec2(14.,2.19));
        float fine17=front*region(p-vec2(32.,99.+.008*(p.x-33.)*(p.x-33.)),vec2(14.5,1.23));
        float arcing17=front*region(p-vec2(43.,106.-.14*(p.x-41.)),vec2(12.,.782));
        float weary17=.31+.26*facialHair.y+.47*stress;
        skin*=1.-.185*chin17-.11*upper17-weary17*(.123*fold17+.127*fine17+.186*arcing17);
        skin+=vec3(.014,.005,.003)*lower*(.64+.71*stress);
        float border16=smoothstep(.02,.91,skinUV.z);
        skin*=.968+.032*border16;
        skin+=vec3(.018,.006,.007)*max(0.,lipBand-.38*corners)*(1.+.38*radial);
        skin*=1.-.032*sweat15-.164*bead16;
        skin=mix(skin,skin*vec3(.93,.94,.96),min(1.,.22+grime*.21));
        diffuseColor.rgb=mix(skin,vec3(.022,.016,.012)*(.46+grain),hair);
      `)
      .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
        roughnessFactor=clamp(.62+.094*grain-.16*nose-.09*cheek-.19*mouth-.045*orbit-.18*smoothstep(.61,.88,grime)-.35*damp-.21*lipBand-.131*sweat15-.121*eyelid15-.196*bead16+.11*br,.287,.804);
      `)
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
        vec2 grad=vec2(luma(uvS+vec2(atlasStep.x,0.))-luma(uvS-vec2(atlasStep.x,0.)),
                       luma(uvS+vec2(0.,atlasStep.y))-luma(uvS-vec2(0.,atlasStep.y)));
        vec3 normalX=normalize(dFdx(-vViewPosition)+1.e-8);
        vec3 normalY=normalize(dFdy(-vViewPosition)+1.e-8);
        float loss=1.-smoothstep(1.9,3.1,length(vViewPosition));
        float localBump=grain*.093-damp*.27-.125*pores-.64*crease15+.042*radial*lipBand+.061*sweat15+.135*bead16+.15*brHair*br-.217*lidFold-.28*fine17-.22*arcing17-.19*fold17;
        vec2 microSlope=vec2(dFdx(localBump),dFdy(localBump));
        normal=normalize(normal-loss*edge*((clamp(grad.x,-.11,.11)*.58+microSlope.x)*normalX+
          (clamp(grad.y,-.11,.11)*.58+microSlope.y)*normalY));
      `)
      .replace('#include <opaque_fragment>',`
        float scatter=pow(clamp(1.-dot(normalize(vViewPosition),normal),0.,1.),2.);
        outgoingLight+=diffuseColor.rgb*vec3(.119,.038,.018)*scatter;
        // Filmic red/green shoulder for very close kerosene highlights.
        float lit23=dot(outgoingLight,vec3(.29,.59,.12));
        float stressSpec23=smoothstep(.48,2.6,lit23);
        outgoingLight/=1.+stressSpec23*.084*lit23;
        outgoingLight+=ref*vec3(.029,.013,.009)*edge*(cheek+.42*nose);
        outgoingLight+=skin*edge*vec3(.071,.028,.013)*scatter*(cheek+.79*nose+.58*lipBand);
        outgoingLight+=vec3(.021,.017,.013)*sweat15*edge;
        outgoingLight+=vec3(.018,.014,.011)*bead16*(.32+.68*stress)*edge;
        outgoingLight+=skin*vec3(.13,.073,.053)*(.41+.59*scatter)*edge*(.67*cheek+.67*high+.74*lipBand);
        #include <opaque_fragment>
      `)
  }
  m.customProgramCacheKey=()=> 'cast-epidermis-17'
  return m
}

function opticalSurface(oral,gaze,voice,response){
  const mat=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:oral?.95:.42,metalness:0})
  mat.onBeforeCompile=s=>{
    s.uniforms.gaze={value:gaze};s.uniforms.voiceOpen=voice;s.uniforms.response15={value:response}
    s.vertexShader='attribute vec3 feature;varying vec3 organ;\n'+s.vertexShader
      .replace('#include <begin_vertex>','#include <begin_vertex>\n organ=feature;')
    if(!oral)s.vertexShader=s.vertexShader.replace('#include <project_vertex>',
      '#include <project_vertex>\n organ.xy=feature.xy+1000.*(transformed.xy-position.xy);')
    s.fragmentShader='varying vec3 organ;uniform vec2 gaze;uniform float voiceOpen;uniform vec4 response15;\n'+s.fragmentShader.replace('#include <color_fragment>',oral?`
      float y=organ.y;
      float edge=1.-smoothstep(.64,1.,organ.z);
      float gum19=smoothstep(.41,.93,y)*(1.-edge);
      float width19=smoothstep(9.,23.,abs(organ.x));
      diffuseColor.rgb=vec3(.014,.003,.003)+vec3(.041,.012,.009)*gum19;
      diffuseColor.rgb*=.77+.23*width19;
      if(organ.z<-.5)diffuseColor.rgb=vec3(1.,.72,.56)*organ.x;
      if(organ.z< -1.5){
        float stain19=.94-.24*smoothstep(.31,.84,organ.y);
        diffuseColor.rgb=vec3(.57,.496,.391)*clamp(organ.x,0.,1.)*stain19;
        if(organ.z< -2.5)diffuseColor.rgb*=.68;
        if(organ.z< -3.5)diffuseColor.rgb=vec3(.211,.049,.046)*organ.x*(1.-.39*organ.y);
      }
    `:`
      // Keep the pupil centered on the eyeball as the moving eyelid
      // clips across it. Angular radius is independent of lid aperture.
      vec2 q=organ.xy-gaze;
      float r=length(q),v=organ.z;
      float az=atan(q.y,q.x+.0001);
      float spoke=sin(36.*az+.32*cos(r*4.2))*.42+.35*cos(51.*az+.087*az)+.23*sin(73.*az+r);
      float openPupil=2.57+.37*response15.w+.117*response15.x;
      float cornea23=1.-smoothstep(4.7,6.3,r);
      q*=1.-.045*cornea23;
      r=length(q);
      openPupil+=.17*cornea23;
      vec3 viewEye16=normalize(vViewPosition);
      vec2 catchLight=q-vec2(-1.62,.94)+.21*gaze+.91*viewEye16.xy;
      float glint=exp(-dot(catchLight,catchLight)/.273);
      float pane16=smoothstep(.18,.34,abs(catchLight.x+.09))*(1.-smoothstep(.76,1.21,abs(catchLight.x)));
      pane16*=smoothstep(.059,.23,abs(catchLight.y))*(1.-smoothstep(.52,.89,abs(catchLight.y)));
      float white16=smoothstep(5.72,9.58,r);
      float veins16=smoothstep(.956,.999,sin(.731*q.x+9.94*q.y+.23*sin(q.x*1.76)+.65*cos(q.y*2.64)))*white16;
      vec2 broad=(catchLight-vec2(.52,.27))*vec2(.68,1.55);
      float window15=.068*exp(-dot(broad,broad)/2.7);
      float pupil=smoothstep(openPupil-.12,openPupil+.19,r);
      vec3 iris=mix(vec3(.0055,.003,.0027),vec3(.115,.052,.017)*
        (.85+.17*spoke+.16*sin(az*23.-.56*r)),pupil);
      iris+=vec3(.036,.015,.003)*pupil*(1.-smoothstep(2.9,4.,r));
      iris*=1.-.71*smoothstep(4.35,5.56,r);
      vec3 sclera=mix(vec3(.207,.195,.18),vec3(.186,.103,.078),smoothstep(.58,1.,v));
      float wet15=exp(-(v-.912)*(v-.912)*406.)*(1.-smoothstep(-2.,.16,organ.y));
      float reflect17=1.-smoothstep(2.,9.,abs(organ.x-4.*viewEye16.x-1.2));
      wet15*=.047+.186*reflect17+.167*reflect17*reflect17;
      iris+=vec3(.038,.017,.006)*smoothstep(2.,3.,r)*(1.-smoothstep(3.67,5.1,r))*(.43+.57*spoke);
      sclera*=vec3(1.-.087*veins16,1.-.46*veins16,1.-.49*veins16);
      vec3 eyeColor=mix(iris,sclera,smoothstep(5.84,6.34,r));
      eyeColor*=mix(.802,.219,smoothstep(-1.75,4.47,organ.y));
      eyeColor*=mix(vec3(.754,.692,.637),vec3(1.,.996,.988),1.-smoothstep(3.8,6.18,r));
      // Light passing through the upper lid falls off towards the corners.
      float corner17=smoothstep(.59,1.,v)*smoothstep(3.7,11.2,abs(organ.x));
      eyeColor*=1.-.23*corner17-.133*response15.z;
      eyeColor+=vec3(.053,.015,.009)*corner17;
      diffuseColor.rgb=mix(eyeColor,vec3(.103,.043,.037),smoothstep(.87,1.,v));
    `)
    if(oral)s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
      if(organ.z< -1.5){
        float inner19=mix(.043,.181,smoothstep(.09,.716,voiceOpen));
        float facing19=.441+.559*max(0.,dot(normalize(vViewPosition),normal));
        outgoingLight=mix(vec3(.0021,.00064,.00059),diffuseColor.rgb*inner19*facing19+min(outgoingLight,vec3(.61))*.064,smoothstep(.034,.321,voiceOpen));
      }else if(organ.z<0.)outgoingLight=min(outgoingLight*.68+diffuseColor.rgb*.18,diffuseColor.rgb*1.74);
      else outgoingLight=diffuseColor.rgb*vec3(.273,.243,.212);
      #include <opaque_fragment>
    `)
    else s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
      outgoingLight=mix(min(outgoingLight,vec3(.172,.148,.122)),diffuseColor.rgb*.37,.5);
      outgoingLight+=(glint*.479+window15*.685+.134*wet15+.019*pane16)*vec3(.85,.89,.95)*(1.-response15.z*.32);
      #include <opaque_fragment>
    `)
  }
  mat.customProgramCacheKey=()=>oral?'oral-17':'ocular-17'
  return mat
}

export function skinRig(num,traits){
  const own=traits?.portrait&&scans[traits.portrait.atlas]
  const plate=own||(num>=30?scans['recruits_'+(3+Math.floor((num-30)/12))]:num>=6?(num>=18?scans.recruits_b:scans.recruits_a):[scans.zhouface,scans.manface][num]||scans.castface)
  const gaze=new T.Vector2(),voice={value:0}
  const response=new T.Vector4(0,0,0,.5+.5*Math.sin(5.46*(traits?.seed??num)))
  return expressionFields19({gaze,voice,response,skin:complexion(plate,num,traits,response),far:traits?distantSkin(plate):null,
    eyes:opticalSurface(false,gaze,voice,response),mouth:opticalSurface(true,gaze,voice,response)})
}

export function animateFace(rig,head,eyes,lips,pose,extra){
  const seat17=new V(),inverse17=new T.Quaternion()
  let last=-1,rounded=0,lift=0,effort=0,scan=0,lookUp=0,aimTension=0
  return (input={})=>{
    if(pose(input)===false)return
    if(rig.gear?.visible){
      const o=rig.gear.morphTargetInfluences
      if(o?.length>=6){
        seat17.set(0,.506,.01).sub(head.position).applyQuaternion(inverse17.copy(head.quaternion).invert())
        seat17.divide(head.scale).divide(rig.gear.scale)
        o[3]=bound(seat17.x/.124,-1,1)
        o[4]=bound((seat17.y+.032)/.124,-1,1)
        o[5]=bound((seat17.z+.03)/.124,-1,1)
      }
    }
    if(head.geometry.userData.compact){
      eyes.visible=lips.visible=false
      return
    }
    const t=input.time||0
    const dt=t<=last||t-last>.25?.12:t-last;last=t
    const action=input.action19
    setExpression19(rig,action,input)
    const weight=head.morphTargetInfluences
    const aperture=bound(1-eyes.scale.y)
    const speech=bound(weight[0])
    const carried=input.escort17>0?1:0
    const work=bound(.56*(input.wade17||0)*(input.move||0)+.43*Math.abs(input.escort17||0))
    const live=bound(1-2.9*(input.death||0))
    const active=bound((input.talk||0)+.26*(input.injured?1:0)+.11*carried)
    const brace=bound(input.pressure14||0)
    const strain=bound((input.hit||0)+.37*(input.aim||0)+.17*(input.alert14||0)+.48*brace+.58*carried+.22*work)
    const tired=bound(.06+strain+.43*active+.15*Math.sin(2*t+.52))
    effort+=((bound((input.move||0)*.79+.84*brace+.41*strain+.33*active+.36*work))-effort)*(1-Math.exp(-dt*3.4))
    const pant=live*effort*(1-active)*(.047+.088*work+(.055+.09*work)*Math.sin(t*(4.83+.86*rig.response.w)+rig.response.w*6))
    const jaw=speech*(.796+.079*Math.sin(13*t)+.118*(input.articulation?.open??.27))+Math.max(0,pant)
    const mouthShape=extra?.()||input.articulation
    const round=speech*(mouthShape?.round??.34+.32*Math.sin(t*12.3))
    const stretch=speech*(mouthShape?.open??.48+.36*Math.sin(t*9.5))
    rounded+=(round-rounded)*(1-Math.exp(-dt*31))
    lift+=(stretch-lift)*(1-Math.exp(-dt*26))
    rig.voice.value=bound(jaw)
    weight[0]=bound(jaw+.026*active+.038*strain)
    if(rig.gear){
      const strap=rig.gear.morphTargetInfluences
      strap[0]=weight[0];strap[1]=head.geometry.userData.seat15||0;strap[2]=head.geometry.userData.taper15||0
    }
    weight[1]=bound(weight[1]+.36*brace+.08*(input.alert14||0))
    const doubleBlink=live*bound(.53+.74*strain)*bound((Math.cos(t*1.356+rig.response.w*31)-.987)*80)
    weight[2]=bound(Math.max(aperture,doubleBlink,1-live,action?.blinkL||0,action?.blinkR||0)+live*(brace*.24+.060*strain+.087*carried+.056*aimTension+.018*work+.34*(action?.squint||0)))
    weight[3]=rounded
    weight[4]=lift
    weight[5]=tired*(1-aperture)
    rig.response.x=effort;rig.response.y=bound(strain*.53+active*.46+effort*.32);rig.response.z=weight[1]
    const observe=1-bound(input.aim||0)
    const peek=bound(input.lean14||0,-1,1)
    const glance=observe*((input.escort17<0?-1.27:0)+bound(input.attention||0,-.52,.52)*1.58+.87*peek+1.65*(input.signal15||0)-1.44*(input.reload15>=0?Math.sin(input.reload15*Math.PI):0))
    const beat=Math.floor(t*.883+rig.response.w*7.51)
    const jump=.83*Math.sin(beat*2.47+rig.response.w*3.7)
    const vertical=.56*Math.sin(beat*1.833+rig.response.w*5.2)
    const settle=1-Math.exp(-dt*39)
    scan+=(glance+observe*(jump*(1-.9*active))-scan)*settle
    const down=observe*(.94*work+1.18*carried+1.58*(input.reload15>=0?Math.sin(input.reload15*Math.PI):0))
    lookUp+=(vertical*observe*(1-.77*active)-down-lookUp)*settle
    aimTension+=((input.aim||0)-aimTension)*(1-Math.exp(-dt*12))
    weight[1]=bound(weight[1]+.132*aimTension+.12*strain)
    weight[5]=bound(weight[5]+.11*aimTension+.114*Math.max(0,brace))
    rig.gaze.set(eyes.position.x*540+.085*Math.sin(t*3.41)+scan,
      .37+.18*Math.cos(t*2.23)+bound(input.pitch||0,-.9,.9)*1.01-.41*brace+lookUp)
    if(action){
      const w=observe*live
      rig.gaze.x=bound(rig.gaze.x*(1-.66*action.attention)+w*6.06*(action.gaze-action.yaw),-3.58,3.58)
      rig.gaze.y=bound(rig.gaze.y*(1-.61*action.attention)+w*5.1*(action.up+action.pitch),-2.96,2.82)
      if(action.letter23&&Number.isFinite(action.letter23.irisX)){
        const focus=action.letter23
        rig.gaze.x=focus.irisX+.079*Math.sin(t*1.92+1.131*beat)
        rig.gaze.y=focus.irisY-.128+.069*Math.cos(t*2.86+.314*beat)
        weight[2]=bound(weight[2]*.747+.052*focus.down+.055*focus.glad)
        if(aperture>.64)weight[2]=Math.max(aperture,weight[2])
        weight[0]=bound(weight[0]*.844+.017*focus.shake)
      }
      weight[0]=bound(weight[0]+live*(1-active)*Math.max(.0,.041*action.exhale+.122*action.caution))
      weight[1]=bound(weight[1]+.326*action.pain+.117*action.surprise)
      weight[3]=bound(weight[3]+.19*action.purse)
      weight[5]=bound(weight[5]+.32*action.sneer)
      if(rig.gear?.morphTargetInfluences)rig.gear.morphTargetInfluences[0]=weight[0]
    }
    eyes.position.setScalar(0);eyes.scale.setScalar(1)
    lips.position.setScalar(0);lips.scale.setScalar(1)
    eyes.visible=weight[2]<.975;lips.visible=true;lips.material=rig.mouth
    for(const m of [eyes,lips])if(m.morphTargetInfluences)for(let i=0;i<6;i++)m.morphTargetInfluences[i]=weight[i]
  }
}
