import * as T from '../vendor/three.module.js'
import {scans} from './props.js'
const P=Math.PI,H=P/2,{min,max,abs,sin,cos,hypot}=Math
function smooth(t){t=min(1,max(0,t));return t*t*(3-2*t)}
function noise(x,y){
  const i=Math.floor(x),j=Math.floor(y),a=smooth(x-i),b=smooth(y-j)
  function u(x,y){
    let n=(Math.imul(x,3965711)^Math.imul(y,5874731))>>>0
    n=Math.imul(n^(n>>>14),0x3a6be991)>>>0
    return (n^(n>>>13))/4294967296+.5
  }
  return (1-b)*((1-a)*u(i,j)+a*u(i+1,j))+b*((1-a)*u(i,j+1)+a*u(i+1,j+1))
}
export function terrain17(k){
  const {id,m,solid,root,box,flat,shaft,shadow,chip,put,tube,r,pick,brick,silt}=k
  const kiln=id==='kiln17',lock=id==='lock17'
  const shells=kiln?[[3.7,-1.36,1.8],[-10.7,-3,1.22],[-14.35,8.21,.975],[1.82,-21.6,1.3],[-1.7,5.88,.97]]:
    lock?[[-12.6,5.89,1.26],[10.61,-13.43,1.77],[-5.32,-4.86,.93]]:
    [[-1.615,-1.5,.941],[3.97,4.23,1.55],[5.42,-11,1.12],[-11.13,-5.686,.832]]
  const t=new T.MeshStandardMaterial({map:scans.floor_Diffuse,normalMap:scans.floor_nor_gl,roughnessMap:scans.floor_Rough,
    vertexColors:true,roughness:.947,normalScale:new T.Vector2(.92,.92)})
  t.customProgramCacheKey=()=> 'taier17surface-'+id
  t.onBeforeCompile=shader=>{
    shader.uniforms.dust17={value:scans.rubble_Diffuse}
    shader.uniforms.fissile17={value:scans.plaster_Diffuse}
    shader.vertexShader='varying vec3 world17;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n world17=position;')
    shader.fragmentShader='varying vec3 world17; uniform sampler2D dust17,fissile17;\n'+shader.fragmentShader
      .replace('#include <map_fragment>',`#include <map_fragment>
        vec2 p17=world17.xz;
        vec3 fine17=texture2D(dust17,p17*.591).rgb;
        vec3 coarse17=texture2D(dust17,mat2(.0433,.032,-.027,.0641)*p17).rgb;
        vec3 dirt17=texture2D(fissile17,p17*.173).rgb;
        vec2 blocks17=p17*vec2(${lock?'0.857,1.717':'1.68,2.86'});
        blocks17.x+=.5*mod(floor(blocks17.y),2.);
        vec2 joints17=abs(fract(blocks17)-.5);
        float crack17=1.-smoothstep(.449,.498,max(joints17.x,.937*joints17.y));
        float value17=fract(sin(dot(floor(blocks17),vec2(7.8714,4.711)))*9345.);
        float chip17=smoothstep(.026,.214,dot(fine17,vec3(.29,.52,.19)));
        float wet17=smoothstep(.026,.61,coarse17.b)*(1.-smoothstep(-.073,.061,world17.y));
        float road17=abs(p17.x)-.612*sin(p17.y*.231)-1.763*dot(coarse17,vec3(.177,.645,.198));
        vec3 cobble17=diffuseColor.rgb*(.83+.801*value17)*(.43+.57*crack17)*(.644+.431*chip17);
        vec3 earth17=diffuseColor.rgb*vec3(.926,.649,.436)*(.31+1.332*coarse17+.514*chip17)+.134*fine17*vec3(.816,.694,.583);
        ${kiln?`
          float rut17=abs(abs(p17.x+.64*sin(.146*p17.y))-.847);
          earth17*=1.-.296*exp(-rut17*11.);
          float ash17=smoothstep(.12,.52,coarse17.r*.652+dirt17.r*.593);
          diffuseColor.rgb=mix(earth17,earth17*vec3(.477,.512,.578),ash17*.872);
          diffuseColor.rgb*=.65+.462*chip17;
          wet17=max(wet17,.74*smoothstep(.22,.58,coarse17.g)*exp(-rut17*2.11));`:`
          float mortar17=1.-smoothstep(${lock?'4.91,7.62':'1.43,3.54'},road17);
          diffuseColor.rgb=mix(earth17,cobble17,mortar17);
          diffuseColor.rgb=mix(diffuseColor.rgb,fine17*vec3(.443,.423,.368),.614*smoothstep(.16,.672,dirt17.r*coarse17.r*3.6));
          ${lock?'wet17=max(wet17,1.-smoothstep(3.35,8.69,abs(p17.y)+coarse17.g*2.65));':''}`}
        diffuseColor.rgb*=1.-wet17*.517;
      `)
      .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
        roughnessFactor=clamp(.194+roughnessFactor*(.913-.784*wet17),.151,.96);`)
  }
  function surface(left,right,front,back,n,w){
    const geometry=new T.PlaneGeometry(right-left,back-front,n,w).rotateX(-H).translate((left+right)*.5,0,(front+back)*.5)
    const {position:pts,uv}=geometry.attributes,C=new T.Color()
    const paint=new Float32Array(pts.count*3)
    for(let i=0;i<pts.count;i++){
      const x=pts.getX(i),z=pts.getZ(i),b=noise(x*.133,z*.138),a=noise(x*3.424,z*3.413)
      const off=smooth(max(abs(x)-30,z-24,-z-36)/22)
      let y=-.011+.021*(a-.5)+.013*(b-.5)
      const center=abs(((x+4)%8+8)%8-4)
      const extra=smooth((center-1.08)/.82)
      y+=off*(kiln?b*6.14:b*1.61)
      if(kiln)y+=extra*b*a*.104
      let tone=.498+.457*b+.311*a
      if(lock)tone*=.788+.212*smooth((abs(z)-3.2)/4)
      for(const [X,Z,h] of shells){
        const d=hypot(x-X,(z-Z)*1.24)/h
        if(d<1.25){
          y+=.083*smooth(1-abs(d-.93)*4.8)-.243*smooth(1-d)
          tone*=.39+.61*smooth(d)
        }
      }
      pts.setY(i,y);uv.setXY(i,x*.287+b*.063,-z*.287+a*.033)
      C.setHex(kiln?0xc9ad8b:lock?0xa9a59b:0xbeb8ac).multiplyScalar(tone)
      paint.set([C.r,C.g,C.b],3*i)
    }
    geometry.setAttribute('color',new T.Float32BufferAttribute(paint,3))
    geometry.computeVertexNormals()
    const model=new T.Mesh(geometry,t);model.name='臺兒莊 · 路面與炮坑';model.receiveShadow=true;root.add(model)
    solid((left+right)/2,(front+back)/2,right-left,back-front,0,-.405)
  }
  if(lock){surface(-64,64,-63,-3.19,320,171);surface(-64,64,3.19,53,320,147)}
  else surface(-66,66,-65,53,382,322)
  for(const [x,z,w] of shells){
    for(let i=0;i<115;i++){
      const a=r(0,2*P),rho=w*r(.793,1.312),R=r(.024,.163)
      put(chip,m.rubble,x+rho*cos(a),.078+R*.17,z+.81*rho*sin(a),R*.92,R*.94,R*1.27,r(),a,r(),kiln?silt():brick())
    }
  }
  for(let i=0;i<1956;i++){
    const x=r(-19,19),z=r(-30,13)
    if(lock&&abs(z)<3.32)continue
    const w=.009+r()**5*.109
    if(i%11===0)tube(m.gold,x,.012,z,.0068,.051,.0068,H,r(-P,P),0)
    else if(i%9===0)box(m.wood,x,w*.091,z,.079,.032,w*5+.143,.08,r(-P,P),.045,pick([0x514639,0x72513c]))
    else put(chip,m.rubble,x,w*.115,z,w,w*.53,w*1.61,r(),r(-P,P),r(),kiln?silt():brick())
  }
  // Distinct undulating distant banks. Keep a clear view along the watercourse.
  const points=[],indices=[],colors=[],tint=new T.Color()
  for(let j=0;j<3;j++){
    const radius=[98,79,59][j]
    for(let i=0;i<=720;i++){
      const a=i/360*P,x=radius*cos(a),z=radius*sin(a)
      const open=lock?smooth(abs(z)/22):1
      const h=(.36+(1.4+noise(x*.042+j,z*.031+j)**2*6.2+noise(x*.076,z*.087))*(1-j*.248))*open-.3
      const u=points.length/3
      points.push(x,-9,z,x,h,z)
      tint.setHex([0x8c8275,0x756854,0x525342][j]).multiplyScalar(.719+.54*noise(x*.27,z*.31))
      colors.push(.043,.041,.038,tint.r,tint.g,tint.b)
      if(i>0)indices.push(u-2,u,u+1,u-2,u+1,u-1)
    }
  }
  const bg=new T.BufferGeometry()
  bg.setAttribute('position',new T.Float32BufferAttribute(points,3));bg.setAttribute('color',new T.Float32BufferAttribute(colors,3));bg.setIndex(indices)
  const hill=new T.Mesh(bg,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));hill.name='臺兒莊 · 村野遠景';bg.computeVertexNormals();root.add(hill)
}
