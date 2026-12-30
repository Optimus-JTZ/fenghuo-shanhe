import * as T from '../vendor/three.module.js'
import {rng,texture} from './materials.js'
import {scans} from './props.js'

// A continuous metre-space field across all floor slabs. Red holds contact
// occlusion, green is cement dust, blue is tracked-in water and machine oil.
function wearField(stocks){
  const rand=rng(817)
  const field=texture(2560,1280,(g,w,h)=>{
    g.fillStyle='#ff0000';g.fillRect(0,0,w,h)
    g.setTransform(64,0,0,64,w*.5,0)
    function bloom(x,z,sx,sz,angle,c){
      g.save();g.translate(x,z);g.rotate(angle);g.scale(sx,sz)
      const grad=g.createRadialGradient(0,0,0,0,0,1)
      grad.addColorStop(0,c);grad.addColorStop(.51,c.slice(0,7)+'51');grad.addColorStop(1,c.slice(0,7)+'00')
      g.fillStyle=grad;g.fillRect(-1,-1,2,2);g.restore()
    }
    g.globalCompositeOperation='lighter'
    for(let j=0;j<74;j++){
      const x=rand()*40-20,z=rand()*20,l=.45+rand()*2
      bloom(x,z,l,.27+rand()*.85,rand()*3,'#00cc0047')
    }
    for(const z of [.5,19.5])for(const x of [-16,-8,0,8,16]){
      bloom(x,z,4.1,2.4,.08,'#00ca009e')
      for(let i=0;i<18;i++){
        const xp=x+(rand()-.5)*7.6,zp=z+(rand()**2*2.4)*(z>10?-1:1)
        bloom(xp,zp,.42+rand()*.85,.16+rand()*.51,rand()*3,'#006c0084')
      }
    }
    for(const [cx,cz] of [[-8.2,2.4],[.7,3.02],[8.26,3.21],[-10.74,5.64],[3,10.5],[-2,16],[8.3,18.9],[-17.6,16],[17,4]]){
      for(let i=0;i<14;i++){
        const a=rand()*6.28,d=rand()*2
        bloom(cx+Math.cos(a)*d,cz+Math.sin(a)*d*.55,.46+rand()*.74,.22+rand()*.35,a,'#00006f94')
      }
    }
    function grime(ax,az,bx,bz,thick,c,n){
      for(let i=0;i<n;i++){
        const x=(rand()-.5)*.07,z=(rand()-.5)*.07
        g.strokeStyle=c;g.beginPath();g.moveTo(ax+x,az+z);g.lineTo(bx+x,bz+z)
        g.lineWidth=thick*(.19+rand());g.stroke()
      }
    }
    for(const [x,z,side] of [[-6,10,1],[-14,15,-1],[11,5,-1],[4,13,-1],[-17,7,1]]){
      const end=x+side*(3+rand()*9)
      for(const v of [-.41,.41])grime(x,z+v,end,z+v+.63,.016,'#0018244f',9)
    }
    // Cracks radiate from the bay corners and battered column bases.
    for(const x of [-20,-12,-4,4,12,20])for(const z of [.5,5,11,17,19.5]){
      bloom(x,z,2.05,1.58,0,'#00a50059')
      for(let k=0;k<5;k++){
        let a=rand()*6.28,u=x,v=z
        g.lineWidth=.016;g.strokeStyle='#00e30096';g.beginPath();g.moveTo(u,v)
        for(let j=0;j<9+rand()*9;j++){
          a+=rand()*.94-.47
          const d=.045+rand()*.16
          u+=Math.cos(a)*d;v+=Math.sin(a)*d;g.lineTo(u,v)
          if(j===6){g.lineTo(u+.154,v-.021);g.lineTo(u+.224,v-.108);g.moveTo(u,v)}
        }
        g.stroke()
      }
    }
    g.globalCompositeOperation='multiply'
    for(const [x,z,sx,sz] of [...stocks.map(([x,z])=>[x,z,1.39,1.32]),[1.75,5.8,1.67,1.09],[10,17.05,2.45,1.26],
      ...[-12,-4,4,12].flatMap(x=>[5,11,17].map(z=>[x,z,.85,.85]))]){
      for(let j=16;j>=0;j--){
        const d=(j/16)**2*.69
        g.fillStyle='rgba(14,255,255,'+(.168-j*.0097)+')'
        g.fillRect(x-sx*.5-d,z-sz*.5-d,sx+2*d,sz+2*d)
      }
    }
    function tracks(x,z,a,count){
      for(let i=0;i<count;i++){
        const sign=i%2?1:-1
        g.save();g.translate(x+sign*.107*Math.cos(a),z+sign*.107*Math.sin(a))
        g.rotate(a+sign*.08+rand()*.2-.1)
        g.fillStyle='rgba(26,90,115,'+(.49+rand()*.34)+')'
        for(let j=0;j<11;j++){
          if(j===4||rand()<.09)continue
          let width=j<4?.075:.102;if(j===0||j===10)width*=.71
          g.fillRect(-width*.5,.023*j-.13,width,.0155)
        }
        g.restore()
        a+=rand()*.28-.14;z+=Math.cos(a)*.58;x-=Math.sin(a)*.58
      }
    }
    tracks(-.89,.78,-.29,15);tracks(-9,.71,.31,13);tracks(8.43,2.38,-.72,13)
    tracks(-14,10,-1.37,18);tracks(3,14,-1.08,12);tracks(13,9,1.6,14)
    for(let j=0;j<3000;j++){
      const a=rand()*6.28,x=rand()*40-20,z=rand()*20
      g.fillStyle='#726c654a';g.fillRect(x,z,.012+rand()*.018,.011+rand()*.026)
    }
  },false)
  field.flipY=false;field.colorSpace=T.NoColorSpace;field.needsUpdate=true
  return field
}

export function weathering(m,stocks){
  const floor=wearField(stocks),dark={value:0}
  const dirt=scans.rubble_Diffuse
  for(const name of ['floor','wall','brick','plaster']){
    const mat=m[name],before=mat.onBeforeCompile
    mat.customProgramCacheKey=()=> 'warehouse06-'+name
    mat.onBeforeCompile=shader=>{
      before(shader)
      Object.assign(shader.uniforms,{weatherField:{value:floor},rubbleMap:{value:dirt},nightFade:dark})
      shader.vertexShader='varying vec3 warehouseP;\n'+shader.vertexShader
        .replace('vec3 axis=abs(wn);','warehouseP=wp.xyz;vec3 axis=abs(wn);')
      shader.fragmentShader='varying vec3 warehouseP;uniform sampler2D weatherField,rubbleMap;uniform float nightFade;\n'+shader.fragmentShader
      const params=`
        vec3 roomP=warehouseP;
        vec2 plan=roomP.xz/vec2(40.,20.)+vec2(.5,0.);
        float edgeFactor=min(min(20.-abs(roomP.x),roomP.z),20.-roomP.z);
        vec3 grime=texture2D(rubbleMap,roomP.xz*.27+roomP.xy*.18).rgb;
        vec3 data=texture2D(weatherField,plan).rgb;
        float aggregate=clamp(dot(grime,vec3(.67,1.36,.49)),0.,1.);
        float water=smoothstep(.32,.73,data.b+.27*(aggregate-.44));
      `
      const surface=name==='floor'?`
        float ao=(.24+.76*data.r)*smoothstep(-.16,.81,edgeFactor);
        float chalk=smoothstep(.0,.91,data.g*(.59+aggregate));
        float seam=min(abs(fract(roomP.x/2.666+.5)-.5),abs(fract(roomP.z/2.666+.5)-.5));
        diffuseColor.rgb=mix(diffuseColor.rgb*2.85,grime*vec3(.69,.64,.56),chalk*.59);
        diffuseColor.rgb*=mix(.5,1.,smoothstep(.001,.004,seam))*ao*(1.-.56*water);
      `:`
        float perimeter=smoothstep(-.13,.56,roomP.y)*smoothstep(-.07,.79,4.23-roomP.y);
        float wash=texture2D(rubbleMap,roomP.xy*vec2(.28,.066)+roomP.zy*vec2(.143,.025)).r;
        float streak=smoothstep(.2,.55,wash);
        float soot=smoothstep(.0,.47,aggregate);
        diffuseColor.rgb*=mix(.51,1.08,perimeter)*(.86+.13*soot+.26*streak);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.017,.018,.014),.31*(1.-smoothstep(0.,.49+wash*1.05,roomP.y)));
      `
      shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n'+params+surface)
      if(name==='floor'){
        shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
          roughnessFactor=mix(clamp(roughnessFactor-.105,.42,.93),.166+.087*aggregate,water);`)
          .replace('#include <opaque_fragment>',`
          // Intersect a reflected ray with the two window walls. Break up the
          // highlight with the scanned microscopic normal and the moisture mask.
          vec3 viewRay=normalize(roomP-cameraPosition);
          vec3 N=inverseTransformDirection(normal,viewMatrix);
          vec3 R=reflect(viewRay,normalize(mix(vec3(0.,1.,0.),N,.62)));
          float planeZ=R.z>0.?20.:0.;
          vec3 hit=roomP+R*((planeZ-roomP.z)/(sign(R.z)*max(.001,abs(R.z))+.00001));
          float bay=abs(mod(hit.x+4.,8.)-4.);
          float openBay=(1.-smoothstep(1.72,2.43,bay))*smoothstep(.8,1.32,hit.y)*(1.-smoothstep(2.68,3.17,hit.y));
          float shine=pow(1.-clamp(R.y,0.,1.),3.);
          vec3 tint=mix(vec3(.59,.64,.66),vec3(.084,.16,.27),nightFade);
          outgoingLight+=tint*(.013+shine*.28)*openBay*(.13+water*.88)*data.r;
          #include <opaque_fragment>`)
      }
    }
  }
  return night=>dark.value=night?1:0
}
