import * as T from '../vendor/three.module.js'
import {scans} from './props.js'

// Non-playable horizon beyond the modelled blocks. The projected sky is
// separate from the matte, so the original sun, time of day and cloud
// gradients remain continuous, including between successive action phases.
const profiles={
  bridge:['bund',.326,.386,218,.79],
  fields:['water',.537,.307,216,.76],luodian:['water',.34,.33,209,.754],
  ruins:['water',.341,.329,209,.633],canal:['water',.65,.31,231,.674],
  jiangqiao:['frost',.674,.243,267,.726],
  taierzhuang:['canal',.591,.358,254,.712],kiln17:['canal',.69,.267,246,.724],
  lane17:['canal',.419,.412,244,.669],lock17:['canal',.537,.342,261,.658],
  whRail18:['hankou',.634,.355,287,.772],whBank18:['hankou',.482,.325,354,.627],
  whRoad18:['yue',.314,.293,407,.579],wuhan18:['yue',.483,.342,385,.716],
  railVillage18:['taiping',.394,.524,711,.764],rail18:['taiping',.56,.492,645,.683],
  railCut18:['taiping',.47,.731,685,.78],railFort18:['taiping',.646,.597,646,.691],
  white22:['hunan',.598,.416,285,.662],wall22:['hunan',.494,.462,319,.688],clinic22:['hunan',.65,.434,285,.684],
  riverbank24:['hunan',.39,.41,367,.688],hill24:['hunan',.312,.463,443,.729],
  infirmary24:['hunan',.664,.399,324,.642],field24:['hunan',.43,.337,311,.66],
  yard22:['frost',.441,.296,266,.77],railway22:['frost',.341,.269,260,.728],coast22:['yue',.583,.233,498,.56],
  west22:['hehai',.29,.377,269,.68],hai22:['hehai',.622,.431,313,.758],handover22:['hehai',.494,.354,360,.701],
  huai18:['frost',.318,.318,239,.715],huaiField18:['frost',.637,.26,265,.741],huaiVillage18:['frost',.452,.327,254,.694],
  north17:['yue',.637,.273,481,.643],river17:['yue',.394,.218,739,.543],dujiang:['water',.319,.296,333,.645],inland17:['water',.36,.278,249,.745]
}
export const ridgesGLSL27=`
 uniform sampler2D horizon27;
 uniform vec4 projection27;
 vec3 farther27(vec3 cloud, vec3 dir27, float shade, float mist, float warm){
   if(projection27.y<.001)return cloud;
   float above=asin(clamp(dir27.y,-1.,1.));
   vec3 ray27=normalize(dir27+cameraPosition*projection27.z);
   float az27=atan(ray27.x,-ray27.z);
   float h27=(asin(clamp(ray27.y,-1.,1.))+.012)/projection27.y;
   if(h27>1.||h27<-.291)return cloud;
   // The whole panorama remains continuous at both half-turns. Opposite
   // banks are offset vertically by the curvature of the valley.
   float flip27=projection27.x+az27*.63661977;
   float u27=1.-abs(mod(flip27,2.)-1.);
   float v27=h27+.026*max(0.,sin(3.*az27+1.14));
   vec4 sample27=texture2D(horizon27,vec2(u27,clamp(v27,.008,.997)));
   float luminance=dot(sample27.rgb,vec3(.263,.614,.123));
   vec3 detail27=mix(vec3(luminance),sample27.rgb,.574);
   vec3 sunlight27=mix(vec3(.976,1.02,1.103),vec3(1.19,.948,.726),warm);
   vec3 embers27=vec3(.0183,.0097,.002)*max(0.,sin(5.*az27+18.33));
   vec3 light27=mix(detail27*sunlight27*.982+vec3(.128,.135,.147),
       detail27*vec3(.099,.143,.195)+vec3(.018,.035,.052)+embers27,shade);
   float wet=clamp(.28*mist+.436*(1.-smoothstep(.026,.63,h27))+.134*abs(sin(az27*2.+.31)),0.,.835);
   float outline=1.-smoothstep(.363,.712,luminance)*smoothstep(.19,.316,h27);
   float visible=sample27.a*outline*projection27.w*clamp(1.14-wet,.218,.946);
   return mix(cloud,light27,visible*smoothstep(-.12,-.003,above)*(1.-smoothstep(.91,1.,v27)));
 }`
export function horizons27(){
  const horizon27={value:scans.sky},projection27={value:new T.Vector4(0,0,0,0)}
  let last=null
  function bind(place){
    if(last===place)return
    last=place
    const row=profiles[place]
    const map=row&&scans['ridge27_'+row[0]]
    horizon27.value=map||scans.sky
    if(map)projection27.value.set(row[1],row[2],1/row[3],row[4])
    else projection27.value.set(0,0,0,0)
  }
  return {uniforms:{horizon27,projection27},bind}
}
