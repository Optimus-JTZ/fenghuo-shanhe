import * as T from '../vendor/three.module.js'
import {weatherLight22} from './weatherLight22.js'
import {horizons27,ridgesGLSL27} from './ridges27.js'
import {scans} from './props.js'

// Each sky direction is sampled continuously. Keep the city and clouds on the horizon
// stationary when the observer moves, with a separate window-shaped HDR reflection probe.
export function atmosphere(renderer,world,hands){
  const ridge=horizons27()
  const skyMat=new T.ShaderMaterial({
    uniforms:{...ridge.uniforms,sky22:{value:new T.Vector4()},matte:{value:scans.sky},moonlight:{value:scans.nightsky||scans.sky},dark:{value:0},probe:{value:0},clock:{value:0}},
    vertexShader:`
      varying vec3 dir;
      void main(){
        dir=position;
        vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
        gl_Position=p.xyww;
      }`,
    fragmentShader:ridgesGLSL27+`
      varying vec3 dir;
      uniform sampler2D matte,moonlight;
      uniform float dark,probe,clock;
      uniform vec4 sky22;
      void main(){
        vec3 d=normalize(dir);
        float az=atan(d.x,-d.z);
        float river=atan(-d.x,d.z);
        float v=asin(clamp(d.y,-1.,1.));
        float u=0.47+az/2.42;
        u=1.-abs(mod(u,2.)-1.);
        vec3 photo=texture2D(matte,vec2(u,clamp(.012+v*1.15,0.002,.998))).rgb;
        float side=smoothstep(-.32,.4,d.z);
        vec2 farUV=vec2(clamp(.505+river*.292,.004,.996),clamp(.047+v*.946,.014,.945));
        vec3 behind=texture2D(moonlight,vec2(farUV.x,clamp(.484+.63*farUV.y,.38,.993))).rgb;
        vec3 south=mix(vec3(.52,.47,.385),vec3(.11,.204,.305),smoothstep(.035,.55,v))+behind*2.6;
        photo=mix(photo,south,side);
        float l=dot(photo,vec3(.21,.72,.07));
        vec3 daylight=mix(vec3(l),photo,.88)*1.32+vec3(.033,.058,.089);
        float angular=max(dot(d,normalize(vec3(-.61,.335,-1.))),0.);
        daylight+=vec3(2.23,1.73,.92)*pow(l,5.)+vec3(5.,3.35,1.75)*pow(angular,560.);
        vec3 overcast=mix(daylight,vec3(.103,.152,.224),smoothstep(.58,1.15,v));
        vec2 nightUV=vec2(clamp(.515+az*.285,.007,.993),clamp(.025+v*.716,.008,.995));
        vec3 full=texture2D(moonlight,farUV).rgb;
        vec3 north=texture2D(moonlight,vec2(nightUV.x,.41+.62*nightUV.y)).rgb;
        vec3 nightClouds=mix(north,full,side);
        vec3 midnight=nightClouds*vec3(.81,.97,1.17)+vec3(.003,.005,.014);
        midnight+=vec3(.031,.023,.022)*exp(-max(v,0.)*9.);
        midnight+=vec3(.15,.062,.022)*pow(max(dot(d,normalize(vec3(.45,.055,-1.))),0.),17.)*(.93+.07*sin(clock*3.6));
        if(sky22.w>.01){
          float haze=sky22.x;
          float shade=clamp(l*.82,0.,1.);
          float sunHaze=pow(angular,18.);
          float daylightNoise=clamp((l-(.67*behind.g+.21*photo.b))*.301,-.146,.127);
          vec3 bank=vec3(.347,.424,.504)*(.48+shade*1.25+daylightNoise);
          vec3 cloud=mix(bank,vec3(.19,.251,.31)*(.74+shade),smoothstep(.31,1.4,v));
          cloud+=sunHaze*vec3(.162,.146,.121);
          overcast=mix(overcast,cloud,haze);
          overcast*=vec3(.95,.996,1.072)+sky22.z*vec3(.125,-.035,-.161);
          vec3 low=mix(vec3(.596,.643,.715),vec3(.77,.69,.55),sky22.z);
          float mist=sky22.y*exp(-max(0.,v)*5.47);
          overcast=mix(overcast,low,mist);
          midnight=mix(midnight,vec3(.067,.099,.145)*(.72+nightClouds.b*.66),mist*.59+haze*.233);
          if(sky22.w>1.5){
             midnight=mix(midnight,nightClouds*vec3(.77,.99,1.26)+vec3(.019,.026,.038),.81);
          }
        }
        vec3 col=farther27(mix(overcast,midnight,dark),d,dark,sky22.x,sky22.z);
        if(probe>.5){
          float windows=smoothstep(.255,.29,abs(fract(az*1.45)-.5));
          float band=step(.025,d.y)*step(d.y,.56);
          vec3 indoor=vec3(.078,.069,.058)+vec3(.77,.95,1.14)*windows*band*2.15;
          indoor+=vec3(2.9,1.6,.69)*smoothstep(.958,.966,dot(d,normalize(vec3(-.68,.08,.57))));
          indoor+=vec3(2.3,2.4,2.5)*smoothstep(.977,.986,dot(d,normalize(vec3(.65,.4,-.14))));
          if(probe>1.5)col=indoor;
          else col+=mix(vec3(7.,5.3,3.6),vec3(.21,.44,.8),dark)*pow(max(dot(d,normalize(vec3(-.5,.39,-1.))),0.),220.);
          col=mix(mix(vec3(.074,.062,.054),vec3(.019,.016,.016),dark),col,smoothstep(-.26,.06,d.y));
        }
        gl_FragColor=vec4(col,1.);
      }`,side:T.BackSide,depthWrite:false,depthTest:true,fog:false
  })
  const sky=new T.Mesh(new T.SphereGeometry(1,64,32),skyMat)
  sky.frustumCulled=false;sky.renderOrder=500
  const env=new T.PMREMGenerator(renderer),probeScene=new T.Scene()
  probeScene.add(sky)
  skyMat.uniforms.probe.value=1
  const outside=env.fromScene(probeScene,0,.01,10)
  skyMat.uniforms.dark.value=1
  const moon=env.fromScene(probeScene,0,.01,10)
  skyMat.uniforms.dark.value=0
  skyMat.uniforms.probe.value=2
  const inside=env.fromScene(probeScene,0,.01,10)
  skyMat.uniforms.probe.value=0
  env.dispose()
  world.add(sky)
  world.userData.sky=sky
  world.environment=outside.texture
  hands.environment=inside.texture
  const fill=new T.PointLight(0xffcb9b,0,4.5,1.6)
  fill.position.set(.38,.07,-.18);hands.add(fill)
  const bounce=new T.PointLight(0xffd3a3,0,3.6,1.58)
  const rim=new T.PointLight(0xffc07b,0,3.5,1.63)
  world.add(bounce,rim)
  return (camera,dark,opening,time=0)=>{
    skyMat.uniforms.clock.value=time
    skyMat.uniforms.dark.value=dark?1:0
    ridge.bind(world.userData.place)
    const climate=weatherLight22[world.userData.place]
    if(climate)skyMat.uniforms.sky22.value.fromArray(climate)
    else skyMat.uniforms.sky22.value.set(0,0,0,0)
    const room=world.userData.place==='room'
    world.environment=dark?moon.texture:outside.texture
    world.environmentIntensity=dark?.174:.277
    if(climate)world.environmentIntensity=dark?.228:.28+climate[0]*.133
    hands.environment=room?inside.texture:world.environment
    hands.environmentIntensity=room?(dark?.3:.73):(dark?.23:.61)
    hands.environmentRotation.y=-camera.rotation.y
    hands.environmentRotation.x=-camera.rotation.x
    const x=camera.position.x,z=camera.position.z
    if(!room){bounce.intensity=rim.intensity=fill.intensity=0;return}
    const proximity=Math.min(1,.55/Math.max(.44,Math.hypot(x+6.25,z-2.67))+.72/Math.max(.57,Math.hypot(x+14.6,z-2.7))+.64/Math.max(.49,Math.hypot(x-2.47,z-6)))
    fill.intensity=proximity*(dark?.38:.125)
    if(dark){
      bounce.position.set(-9.43,1.67,4.68)
      bounce.color.set(0xffb477)
      bounce.intensity=1.76
    }else{
      bounce.position.set(-2.55,2.15,7.32)
      bounce.color.set(0xffd8b2)
      bounce.intensity=1.25+opening*1.29
    }
    rim.position.set(-.73,2.04,5.78)
    rim.intensity=dark?0:.94+opening*4.95
  }
}
