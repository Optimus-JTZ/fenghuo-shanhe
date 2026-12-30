import {scans} from './props.js'
// World-space derivatives of the broad waves already used by terrain22.
// Secondary ripples affect the reflection, never the camera or the HUD.
export function ebb33(k,material,sea){
 const before=material.onBeforeCompile
 material.customProgramCacheKey=()=>sea?'pier-tide33':'hai-river33'
 material.onBeforeCompile=shader=>{
   before(shader)
   Object.assign(shader.uniforms,{
     tideClock33:k.clock,night33:k.night,
     skyDay33:{value:scans.sky},skyNight33:{value:scans.nightsky||scans.sky},froth33:{value:scans.foam30}
   })
   shader.vertexShader='varying vec3 surface33;\n'+shader.vertexShader.replace('#include <project_vertex>',
     'surface33=transformed;\n#include <project_vertex>')
   shader.fragmentShader=`varying vec3 surface33;
     uniform float tideClock33,night33;
     uniform sampler2D skyDay33,skyNight33,froth33;
     `+shader.fragmentShader
    .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
     vec2 st33=surface33.xz;
     float t33=tideClock33;
     float r33=length(cameraPosition-surface33);
     float fade33=1.-smoothstep(11.,70.,r33);
     vec2 adv33=st33*.174+vec2(-.034,.018)*t33;
     vec2 wobble33=texture2D(normalMap,adv33).rg-.5;
     vec4 ripple33=cos(st33.x*vec4(.713,2.831,6.51,-10.67)
      +st33.y*vec4(2.312,5.662,-4.491,8.447)
      +vec4(-1.541,3.274,3.612,-4.914)*t33
      +wobble33.x*2.92+sin(st33.y*.866+t33*.731)*.79);
     vec2 grade33=vec2(1.97,.482)*.071*cos(st33.x*1.97+.482*st33.y+t33*.77)
         -vec2(0.,.028*6.21)*sin(st33.y*6.21-t33*1.14);
     grade33+=vec2(dot(ripple33,vec4(.017,.023,.042,-.047)),dot(ripple33,vec4(.045,.041,-.027,.031)))*fade33;
     vec3 nr33=normalize(vec3(-grade33.x,1.,-grade33.y));
     vec3 n33=normalize(mix(inverseTransformDirection(normal,viewMatrix),nr33,.553+.151*fade33));
     normal=normalize(mat3(viewMatrix)*n33);
    `)
    .replace('#include <opaque_fragment>',`
     vec3 see33=normalize(cameraPosition-surface33);
     vec3 R33=reflect(-see33,n33);
     vec2 tex33=vec2(.49+.462*R33.x,clamp(R33.y*.731,.015,.986));
     vec3 env33=mix(texture2D(skyDay33,tex33).rgb,texture2D(skyNight33,tex33).rgb*.516,night33);
     float fres33=.043+.796*pow(clamp(1.-dot(n33,see33),0.,1.),4.);
     float lee33=1.;
     vec3 light33=vec3(0.);
     ${sea?`
       float rim33=length(vec2(max(0.,abs(st33.x-1.38)-1.92),max(0.,abs(st33.y+41.)-8.04)));
       lee33=.238+.762*smoothstep(.02,2.8,rim33);
       float drift33=texture2D(froth33,adv33*vec2(1.48,2.66)+wobble33*.094).r;
       float cap33=(1.-smoothstep(.051,1.31,rim33))*smoothstep(.121,.671,drift33);
       light33+=vec3(.157,.185,.177)*cap33*mix(1.,.169,night33);
     `:`
       float dist33=abs(st33.x);
       lee33=.303+.697*smoothstep(2.34,5.46,dist33+.319*ripple33.w);
       // For rays aimed back toward the steel span, intersect the railing
       // plane, then evaluate the two repeating lattice directions.
       float depth33=(sign(st33.x)*3.011-st33.x)/(abs(R33.x)>.001?R33.x:.001);
       vec3 p33=surface33+R33*depth33;
       if(depth33>0.&&p33.y>-.09&&p33.y<4.841&&p33.z< -31.&&p33.z> -61.){
         float u33=abs(fract((p33.z+31.77)/2.883+.5)-.5);
         float truss33=min(u33,abs(u33-.47*abs(sin(p33.y*.666))));
         env33*=.167+.73*smoothstep(.013,.126,truss33);
       }
       lee33*=.397+.603*smoothstep(0.,2.37,min(-35.61-st33.y,st33.y+59.21));
     `}
     vec3 bounced33=env33*mix(.728,.441,night33);
     float wave33=clamp(.71+.071*ripple33.x+.095*ripple33.z,.31,.94);
     outgoingLight=mix(outgoingLight*(.81+.19*lee33),bounced33*lee33,fres33*wave33)+light33;
     #include <opaque_fragment>`)
 }
}
