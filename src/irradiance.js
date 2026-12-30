import {lightLeak25} from './leaks25.js'
import {skylight20,skyUniforms20,skyShader20} from './skylight20.js'
import {wicks20,wickShade20} from './wicks20.js'
import {arcadeVolume20,arcadeLight20,arcadeUniform20} from './arcadeLight20.js'
import {fieldVolume21,samplePages21} from './radiance21.js'
import * as T from '../vendor/three.module.js'
import {shock11,shockUniforms,shockLighting} from './shock11.js'
import {scans} from './props.js'

// Each room texel represents a quarter metre. RGB stores the square root
// of average incoming diffuse irradiance and a second texture stores the
// luminance-weighted first moment of incoming directions. The point light
// mask is baked per family so that the downlights don't leak through stock.
const uniformsGLSL=shockUniforms+skyUniforms20+arcadeUniform20+`
  uniform highp sampler3D roomFlux,roomAxis,roomMask;
  uniform float fieldNight,fieldLow,indoors09;
  uniform vec4 flashProbe,probeSpan;
  uniform highp uvec4 outage20;
  uniform vec3 atlasShape21;
`
const sampleGLSL=`
  vec3 giPos=cameraPosition-vViewPosition*mat3(viewMatrix);
  vec3 giN=normalize(normal*mat3(viewMatrix));
  bool district19=indoors09<-.5;
  vec3 giTex=(giPos+vec3(probeSpan.x*.5,0.,district19?36.:0.)+giN*probeSpan.w)/probeSpan.xyz;
  float well=smoothstep(24.55,26.55,abs(giPos.x))*(1.-smoothstep(4.9,6.33,abs(giPos.z-27.)));
  float giWeight=indoors09*smoothstep(-.28,.19,giPos.z)*(1.-smoothstep(probeSpan.z,probeSpan.z+.46,giPos.z))*(1.-smoothstep(3.91,4.23,giPos.y))*(1.-well);
  vec4 giFlux=vec4(0.),giAxis=vec4(.5),giVis=vec4(1.);
  ${samplePages21}if(district19){
    giVis=texture(roomMask,giTex);
    giWeight=smoothstep(.052,.83,giVis.a)*(1.-smoothstep(.986,1.,giTex.y));
    if(giWeight>.0001){
      giFlux=texture(roomFlux,giTex);
      giAxis=texture(roomAxis,giTex);
    }
  }else if(giWeight>0.){
    giFlux=texture(roomFlux,giTex);giAxis=texture(roomAxis,giTex);
    giVis=texture(roomMask,giTex);
  }
  ${arcadeLight20}
  ${wickShade20}
  float giLobe=clamp(1.+dot(giN,giAxis.rgb*2.-1.)*1.14,.31,1.86);
  vec3 giE=4.*giFlux.rgb*giFlux.rgb*giLobe;
  if(district19&&giWeight>0.){
    vec3 sky19=giE*mix(vec3(.894,.913,1.01),vec3(.15,.234,.372),fieldNight);
    float lantern19=giFlux.a*giFlux.a*mix(1.63,2.29,fieldNight);
    giE=sky19*1.39+vec3(1.,.567,.25)*lantern19*1.42;
  }
  ${skyShader20}
  vec3 giFlash=flashProbe.xyz-giPos;
  float giPulse=flashProbe.w*(1.+.39*dot(giN,giFlash/max(.01,length(giFlash))));
  giE+=vec3(1.,.413,.12)*giPulse/(1.+.18*dot(giFlash,giFlash));
`
const endGLSL=`
  #ifdef RE_IndirectDiffuse
    float giAO=mix(.58,1.,district19?giAxis.a:giVis.a);
    float giHemi=district19?mix(.32,.38,fieldNight):mix(.445,.56,fieldNight);
    irradiance=mix(irradiance,irradiance*giHemi*giAO+giE*mix(1.59,1.17,fieldNight),giWeight);
    #ifdef RE_IndirectSpecular
      iblIrradiance*=mix(1.,.36*giAO,giWeight);
      radiance*=mix(1.,giAO*(.54+.46*smoothstep(.0,.21,giFlux.a)),giWeight);
    #endif
  #endif
`
const pointCode='getPointLightInfo( pointLight, geometryPosition, directLight );'
const directionalCode='getDirectionalLightInfo( directionalLight, directLight );'
const directGLSL=T.ShaderChunk.lights_fragment_begin
  // The first direct-light call is inside the point-light loop. Lambert
  // and GGX both add zero outside a finite light's attenuation sphere.
  .replace('RE_Direct( directLight,','if (directLight.visible) RE_Direct( directLight,')
  .replace(pointCode,pointCode+`
    if(pointLight.distance>5.5 && pointLight.distance<5.6){
      float family19=(pointLight.distance-5.5)*2048.;
      float sameRoom19=1.-smoothstep(.51,1.,abs(giVis.g*255.-family19));
      float lampArc19=dot(directLight.direction,viewMatrix[1].xyz);
      directLight.color*=float(district19)*giWeight*sameRoom19*mix(.063,1.,giVis.r)*(.077+1.137*smoothstep(-.41,.26,lampArc19));
    }
    if(pointLight.distance==6.)directLight.color*=mix(1.,.095+.905*giVis.g,giWeight);
    if(abs(pointLight.distance-7.76)<.001){
      float cone=smoothstep(-.04,.69,dot(directLight.direction,viewMatrix[1].xyz));
      directLight.color*=mix(1.,(.13+.87*giVis.r)*(.15+1.22*cone),giWeight);
    }`)
  .replace(directionalCode,directionalCode+`
    directLight.color*=mix(1.,.015+.985*giVis.b,giWeight*fieldLow);`)

export function illumination(scene,handScene,options,renderer){
  const expanded=!!scans.transport12,raw=scans.transport12||scans.transport
  if(!raw)return {bind(){},update(){},pulse(){},reset(){},sunVisibility:1}
  let cursor=0
  const fields={}
  for(const floor of (expanded?[2,1,3,4,5,6]:[2])){
    const scale=floor===2?4:2
    const nx=(expanded?64:40)*scale,nz=(expanded?54:20)*scale,ny=floor===2?17:9
    const pitch=nx*ny*nz*4,start=cursor
    const maps=Array.from({length:5},()=>{
      const tex=new T.Data3DTexture(raw.subarray(cursor,cursor+pitch),nx,ny,nz)
      cursor+=pitch;tex.minFilter=tex.magFilter=T.LinearFilter;tex.unpackAlignment=1;tex.needsUpdate=true
      return tex
    })
    fields[floor]={scale,nx,ny,nz,pitch,start,maps}
  }
  if(cursor!==raw.byteLength)throw Error('光照数据不完整')
  const windows25=lightLeak25(scene,renderer,fields,raw)
  let field=fields[2]
  const maps=field.maps
  const shock=shock11(scene,handScene)
  const shops=arcadeVolume20(scene,renderer)
  const mask20=new Uint32Array(4),sky=skylight20()
  const params={atlasShape21:{value:new T.Vector3(1,1,1)},...sky.params,outage20:{value:mask20},...shops.params,...shock.uniforms,probeSpan:{value:new T.Vector4(64,4.25,54,.143)},roomFlux:{value:maps[0]},roomAxis:{value:maps[1]},roomMask:{value:maps[4]},
    fieldNight:{value:0},fieldLow:{value:0},indoors09:{value:1},flashProbe:{value:new T.Vector4(0,0,0,0)}}
  // The render loop changes these together, before submitting the view.
  // Leave sampler uniforms live even when the texture object is shared.
  for(const u of Object.values(params))if(!u.value?.isTexture)u.locked24=true
  const marked=new WeakSet()
  function bind(root){
    root.traverse(obj=>{
      if(!obj.isMesh)return
      const m=obj.material
      if(!m||marked.has(m)||!(m.isMeshStandardMaterial||m.isMeshLambertMaterial||m.isMeshPhongMaterial))return
      marked.add(m)
      const tag=m.customProgramCacheKey(),old=m.onBeforeCompile
      m.customProgramCacheKey=()=>tag+'-gi11'
      m.onBeforeCompile=function(shader,r){
        old.call(this,shader,r)
        if(!shader.fragmentShader.includes('#include <lights_fragment_begin>'))return
        Object.assign(shader.uniforms,params)
        shader.fragmentShader=uniformsGLSL+shader.fragmentShader
          .replace('#include <lights_fragment_begin>',sampleGLSL+directGLSL)
          .replace('#include <lights_fragment_end>',endGLSL+shockLighting+'\n#include <lights_fragment_end>')
      }
    })
  }
  bind(scene)
  // Every supported release uses the paged probe format. The backend
  // resolves its own books; keep a single source of truth for discovery.
  const landscape=fieldVolume21(renderer)
  scene.userData.probes19=landscape.diagnostics
  const flash=params.flashProbe.value
  function pulse(pos,power){
    if(power>1)return shock.fire(pos,power/5.2)
    const plane=pos.z
    const weight=power/(1+Math.abs(pos.z-plane)*.09)
    if(weight>flash.w)flash.set(pos.x,Math.max(.6,pos.y),plane,weight)
  }
  // The first-person rig is rendered in a separate projection. Sample the
  // same probes on the CPU at the eye position to avoid detached lighting.
  const bounce=new T.HemisphereLight(0xffffff,0xffffff,1)
  handScene.add(bounce)
  const volume=new T.Color(),dir=new T.Vector3()
  let sunVisibility=1
  function sample(v,dark){
    const {nx,ny,nz,start,pitch,scale}=field
    const radiance=field.maps[dark?2:0].image.data
    const cone=field.maps[dark?3:1].image.data
    const x=T.MathUtils.clamp(v.x*scale+nx*.5-.5,0,nx-1.001),y=T.MathUtils.clamp(v.y*scale-.5,0,ny-1.001),z=T.MathUtils.clamp(v.z*scale-.5,0,nz-1.001)
    volume.setRGB(0,0,0);dir.set(0,0,0);sunVisibility=0
    for(let a=0;a<8;a++){
      const dx=a&1,dy=(a>>1)&1,dz=(a>>2)&1
      const w=(dx?x%1:1-x%1)*(dy?y%1:1-y%1)*(dz?z%1:1-z%1)
      const k=start+(dark?2*pitch:0)+4*((x|0)+dx+nx*((y|0)+dy+ny*((z|0)+dz)))
      const f=w*4/(255*255)
      sunVisibility+=raw[start+4*pitch+((k-start)%pitch)+2]*w/255
      const j=(k-start)%pitch
      volume.r+=radiance[j]**2*f;volume.g+=radiance[j+1]**2*f;volume.b+=radiance[j+2]**2*f
      dir.x+=(cone[j]-127.5)*w;dir.y+=(cone[j+1]-127.5)*w;dir.z+=(cone[j+2]-127.5)*w
    }
    return volume
  }
  function update(dt,camera,night,draw){
    shock.update(dt,camera,draw)
    flash.w*=Math.exp(-dt*7.35)
    if(!draw)return
    const zone=scene.userData.place
    const current=zone==='room'?2:+zone.slice(5)
    windows25.refresh(Number.isInteger(current)?current:0,night)
    params.indoors09.value=fields[current]?1:0
    field=fields[current]||fields[2]
    const {nx,ny,nz,scale,maps}=field
    params.probeSpan.value.set(nx/scale,ny/scale,nz/scale,.572/scale)
    params.roomMask.value=maps[4]
    const well=T.MathUtils.smoothstep(Math.abs(camera.position.x),24.55,26.55)*(1-T.MathUtils.smoothstep(Math.abs(camera.position.z-27),4.9,6.33))
    bounce.intensity=params.indoors09.value*(1-well)
    params.fieldNight.value=night?1:0;params.fieldLow.value=options.quality==='low'?1:0
    params.roomFlux.value=maps[night?2:0];params.roomAxis.value=maps[night?3:1]
    const outside=!scene.userData.frontier17&&zone!=='exit'
    const lot=outside?scene.userData.arcades20:scene.userData.district19
    wicks20(lot,mask20)
    shops.update(outside)
    const indoorSun=shops.sample(camera.position,night,volume,dir)
    if(indoorSun!=null){
      sunVisibility=indoorSun;bounce.intensity=1;scene.userData.indoor19=1
    }else if(landscape.apply(scene.userData.district19,params)){
      const [weight,sun]=landscape.sample(camera.position,night,volume,dir)
      bounce.intensity=weight
      scene.userData.indoor19=weight
      sunVisibility=sun
    }else {sample(camera.position,night);scene.userData.indoor19=0}
    const lift=outside&&lot?lot.root.parent.position.y:0
    sky.update(lot,camera.position,lift)
    sky.hands(lot,camera.position,lift,night,volume,dir)
    const pulse=flash.w/(1+.22*((camera.position.x-flash.x)**2+(camera.position.z-flash.z)**2))
    bounce.color.copy(volume).multiplyScalar(night?1.67:1.37)
    bounce.color.r+=pulse;bounce.color.g+=pulse*.43;bounce.color.b+=pulse*.19
    bounce.groundColor.copy(bounce.color).multiplyScalar(.37)
    dir.y+=.0001
    bounce.position.copy(dir).transformDirection(camera.matrixWorldInverse)
  }
  return {bind,update,pulse,sample,get sunVisibility(){return sunVisibility},reset(){flash.w=0;shock.reset();windows25.invalidate()}}
}
