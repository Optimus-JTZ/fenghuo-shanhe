import * as T from '../vendor/three.module.js'

// A shallow, tessellated road cut into three levels. Keep the middle of the
// five infantry routes near zero. Eroded pits near debris can go much deeper.
const clamp=(x)=>Math.max(0,Math.min(x,1))
function smooth(t){t=clamp(t);return t*t*(3-2*t)}
function hash(x,z){
  let i=Math.imul(x,8861)^Math.imul(z,-437809)
  i=Math.imul(i^(i>>>16),0x45d9f3b)
  i=Math.imul(i^(i>>>16),0x45d9f3b)
  return ((i^(i>>>16))>>>0)/4294967296
}
function fb(x,z){
  const i=Math.floor(x),j=Math.floor(z),u=smooth(x-i),v=smooth(z-j)
  const a=hash(i,j),b=hash(i+1,j),c=hash(i,j+1),d=hash(i+1,j+1)
  return (a+(b-a)*u)*(1-v)+(c+(d-c)*u)*v
}
export function createRoad(district,{earth,heat,dirt,mapOf}){
  const basins=[
    // x, z, overall radii, tilt of the deepest part, depth at centre.
    [-3.85,-9.64,3.95,1.1,-.26,.113],[1.64,-11.57,2.53,.69,-.43,.097],
    [9.46,-12.73,3.27,.83,.22,.075],[-8.74,-23.14,2.71,1.26,.33,.087],
    [1.08,-20.93,2.49,.69,.18,.082],[-12.83,-7.62,3.88,.91,.29,.133],
    [4.83,-17.57,2.07,1.07,-.08,.103],[3.03,-6.25,3.41,.68,-.29,.113],
    [-14.38,-18.64,2.73,.85,.32,.095],[14.69,-23.84,2.33,.67,-.32,.108],
    [17.08,-12.05,3.76,1.19,.25,.107],[-1.86,-27.07,3.67,.9,-.19,.082],
    [12.98,-8,1.82,.758,.17,.068],[-.1,-14.43,1.18,.82,.23,.067]
  ].map(([x,z,w,d,a,h])=>({x,z,w,d,s:Math.sin(a),c:Math.cos(a),h}))
  const bowls=[[-7.3,-17.34,1.29],[5.02,-7.46,.83],[15.04,-27.13,1.04],[-2.18,-4.88,.84],[-17.22,-21.13,.77],[2.16,-24.71,1.06]]
  const waterY=-.052
  const geo=new T.PlaneGeometry(52,44,312,264).rotateX(-Math.PI*.5).translate(0,0,-22)
  const p=geo.attributes.position,uv=geo.attributes.uv
  const color=new Float32Array(p.count*3)
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i),broad=fb(x*.48,z*.48),med=fb(x*1.32+25,z*1.32),fine=fb(x*5.7,z*5.7)
    const noise=(broad-.5)*1.6+(med-.5)*.78+(fine-.5)*.39
    let q=0,rim=0
    for(const k of basins){
      const dx=x-k.x,dz=z-k.z
      if(Math.abs(dx)>k.w*1.51||Math.abs(dz)>k.d+2.4)continue
      const u=(dx*k.c+dz*k.s)/k.w,v=(dz*k.c-dx*k.s)/k.d
      const d=u*u+v*v+noise*.67+(fine-.5)*.35
      q=Math.max(q,smooth(1.05-d*.73)*k.h)
    }
    for(const [a,b,w] of bowls){
      const dx=(x-a)/w,dz=(z-b)/(w*.73),d=dx*dx+dz*dz+noise*.24
      q=Math.max(q,smooth(1.21-d)*.214)
      rim+=smooth(1-Math.abs(d-.86)*2)*(.015+.054*fine)
    }
    const path=Math.abs(x-8*Math.round(x/8))
    const verge=smooth((path-.93)/1.14)
    const rut=smooth(1-Math.abs(Math.abs(z+19.47+(x+3.76)*.515-.022*(x+3.76)**2)-.733)/.22)*smooth((x+4)/3)*smooth((17-x)/3)
    const shoulder=smooth((-z-3.13)/2.5)*smooth((z+30.43)/3.11)
    let y=-.012+shoulder*((.015+.028*verge)*noise - q+.016*(fine-.5)+rim-.026*rut)
    if(z< -32)y=-.013
    p.setY(i,y)
    const tint=clamp(.449+.213*noise+.275*med+.18*fb(x*.142+21,z*.24)-.28*rut-.28*smooth(q*19))
    color.set([tint*.926,tint*.934,tint*.89],3*i)
    const size=earth.userData.tileSize||4.1
    uv.setXY(i,(x+.17*med)/size,(-z+.11*med)/size)
  }
  geo.setAttribute('color',new T.BufferAttribute(color,3))
  geo.computeVertexNormals()
  const wear=mapOf(dirt,false)
  wear.flipY=false
  // Bake mapped local marks into the material instead of hovering transparent
  // decals. Wet soil reflects sunlight and sky above the immersed patches.
  earth.onBeforeCompile=shader=>{
    shader.uniforms.wearMap={value:wear}
    shader.uniforms.paverMap={value:earth.userData.paving}
    shader.vertexShader='varying vec3 roadP;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nroadP=position;')
    shader.fragmentShader='uniform sampler2D wearMap,paverMap; varying vec3 roadP;\n'+shader.fragmentShader
      .replace('#include <map_fragment>',`#include <map_fragment>
        vec2 placement=vec2(.5+roadP.x/64.,-roadP.z/64.);
        vec4 stain=texture2D(wearMap,placement);
        float wetness=1.-smoothstep(-.061,.003,roadP.y);
        float margin=min(abs(roadP.z+30.59)-2.21,abs(roadP.z+3.20)-1.73);
        float damage=(texture2D(paverMap,roadP.xz/29.0).g-.15)*.8;
        float abrasion=texture2D(map,vMapUv*.6).r-.28;
        float band=1.-smoothstep(-.5,.03,margin+damage+abs(abrasion)*1.24);
        float paving=band*(1.-wetness)*(.53+.39*smoothstep(-.8,.024,abrasion));
        vec3 tiles=texture2D(paverMap,roadP.xz/vec2(6.5,3.25)).rgb;
        diffuseColor.rgb=mix(diffuseColor.rgb,tiles*vec3(.57,.54,.5),paving);
        diffuseColor.rgb=mix(diffuseColor.rgb,stain.rgb*.74,stain.a*.79);
        diffuseColor.rgb*=1.-.41*wetness;
      `)
      .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
        roughnessFactor = mix(roughnessFactor,.217,wetness*.91+paving*.22);
      `)
  }
  const terrain=new T.Mesh(geo,earth)
  terrain.name='车辙与弹坑';terrain.receiveShadow=true;district.add(terrain)
  // A single water table intersects the displaced bed. Tiny normal ripples
  // break up highlights and directional fire reflections across the surface.
  const water=new T.MeshStandardMaterial({color:0x251e18,roughness:.39,metalness:.018,
    normalMap:earth.normalMap||null,normalScale:new T.Vector2(.047,.035),envMapIntensity:.48})
  const reflection={texture:{value:null},matrix:{value:new T.Matrix4()},strength:{value:0}}
  const uniforms={uTime:{value:0},uSkyGain:{value:1},uFires:{value:heat.map(([x,y,z,power])=>new T.Vector4(x,y,z,power))},
    uPlanar:reflection.texture,uReflectionVP:reflection.matrix,uReflectivity:reflection.strength}
  const count=heat.length
  water.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,uniforms)
    shader.vertexShader='varying vec3 roadP; varying vec3 localEye; varying vec4 projected;uniform mat4 uReflectionVP;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      roadP=position;
      localEye = cameraPosition - modelMatrix[3].xyz;
      projected = uReflectionVP * modelMatrix * vec4(position,1.);
    `)
    shader.fragmentShader='varying vec3 roadP; varying vec3 localEye; varying vec4 projected;uniform sampler2D uPlanar; uniform float uReflectivity,uTime,uSkyGain; uniform vec4 uFires['+count+'];\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 toEye=normalize(localEye-roadP);
      vec3 normalWorld=inverseTransformDirection(normal,viewMatrix);
      vec3 wave=vec3(.004*sin(roadP.z*15.3+uTime*.65),0.,.006*sin(roadP.x*19.+roadP.z*8.1+uTime*.9));
      vec3 mirror=reflect(-toEye,normalize(normalWorld+wave));
      float edge=pow(1.-max(toEye.y,0.),3.);
      vec3 mud=outgoingLight;
      // Box-projected skyline and facades. The three facing walls give
      // grazing-angle water its broken highlights without another scene pass.
      float across=(23.-sign(mirror.x)*roadP.x)/max(.0001,abs(mirror.x));
      float forward=(35.3+roadP.z)/max(.0001,-mirror.z);
      vec3 wall=roadP+mirror*min(across,forward);
      float stripe=across<forward?wall.z:wall.x;
      float band=floor((stripe+3.54)/7.);
      float H=7.48+2.69*step(.48,fract(sin(band*12.527)*727.372))+.93*cos(stripe*.88);
      float occlude=1.-smoothstep(-.32,.35,wall.y-H);
      vec2 pane=abs(fract(vec2(stripe*.37,wall.y*.312)+vec2(.12,.096))-.5);
      float windowPane=step(pane.x,.27)*step(pane.y,.28);
      float mask=1.-occlude*(.74+windowPane*.18);
      outgoingLight*=.71+.22*mask;
      outgoingLight+=vec3(.24,.29,.34)*edge*mask*uSkyGain;
      for(int i=0;i<${count};i++){
        vec3 ray=uFires[i].xyz-roadP;
        float cone=max(dot(mirror,normalize(ray)),0.);
        float weight=1./(1.+dot(ray,ray)*.061);
        float flutter=.81+.14*sin(uTime*14.+float(i));
        outgoingLight+=vec3(2.7,.93,.22)*pow(cone,148.)*weight*flutter*clamp(sqrt(uFires[i].w)*.32,.5,1.54);
      }
      if(uReflectivity>0. && projected.w>0.){
        vec2 q=projected.xy/projected.w;
        float valid=smoothstep(0.,.025,min(min(q.x,1.-q.x),min(q.y,1.-q.y)));
        q+=(normalWorld.xz+wave.xz)*vec2(.067,.105);
        vec2 dx=vec2(.0014,.0007);
        vec3 radiance=texture2D(uPlanar,q).rgb*.5
            +texture2D(uPlanar,q+dx).rgb*.25+texture2D(uPlanar,q-dx).rgb*.25;
        float fresnel=.109+.687*pow(1.-clamp(dot(toEye,normalWorld),0.,1.),3.7);
        vec3 reflected=mud*.58+min(vec3(5.),radiance)*fresnel*vec3(.935,.915,.864);
        outgoingLight=mix(outgoingLight,reflected,valid*uReflectivity);
      }
      #include <opaque_fragment>
    `)
  }
  const plane=new T.PlaneGeometry(46,34).rotateX(-Math.PI*.5).translate(0,waterY,-17)
  const uvW=plane.attributes.uv
  for(let i=0;i<uvW.count;i++)uvW.setXY(i,uvW.getX(i)*8,uvW.getY(i)*9)
  const puddles=new T.Mesh(plane,water)
  puddles.userData.reflection=reflection
  puddles.name='浅积水';puddles.receiveShadow=true;district.add(puddles)
  const update=(t,dark)=>{uniforms.uTime.value=t;uniforms.uSkyGain.value=dark?.094:1}
  // Sample the same two triangles the GPU draws, not the unquantized analytic
  // function. This keeps small fragments seated in the wet ground.
  update.sample=(x,z)=>{
    const u=(x+26)*6,v=(z+44)*6
    const i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,k=i+j*313
    return a+b<=1?p.getY(k)*(1-a-b)+p.getY(k+1)*a+p.getY(k+313)*b
      :p.getY(k+314)*(a+b-1)+p.getY(k+1)*(1-b)+p.getY(k+313)*(1-a)
  }
  return update
}

