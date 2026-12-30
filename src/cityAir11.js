import * as T from '../vendor/three.module.js'
import {rng,texture,noiseField} from './materials.js'

// A distant second ring beyond the solid blocks, rendered at the sky depth.
// Red encodes the haze layer, green the sunward face, blue the lamp mask.
// No photographs or contemporary skyline are baked into the panorama.
export function cityAir11(parent,uniforms,fires){
  const rnd=rng(38127),r=(a,b)=>a+rnd()*(b-a)
  const panorama=texture(4096,512,(g,w,h)=>{
    const rect=(x,y,W,H,c)=>{
      g.fillStyle=c
      g.fillRect(x,y,W,H)
      if(x+W>=w)g.fillRect(x-w,y,W,H)
      if(x<0)g.fillRect(x+w,y,W,H)
    }
    const line=(a,b,c,d,ink,width)=>{
      g.beginPath();g.moveTo(a,b);g.lineTo(c,d)
      g.strokeStyle=ink;g.lineWidth=width;g.stroke()
    }
    for(let layer=0;layer<3;layer++){
      const chassis=251-layer*43
      for(let x=-6;x<w;x+=Math.floor(r(17,43))){
        const D=Math.floor(r(21,48)),s=Math.floor(r(4,10))
        const y=305-r(12,46)+layer*11+13*Math.sin(.011*x+layer)
        const alpha=chassis+Math.floor(r(-9,10))
        const c='rgb('+alpha+',24,0)',pale='rgb('+alpha+',168,0)'
        rect(x,y,D,h,c);rect(x+D-s,y,s,h,pale)
        rect(x-1,y-1,D+2,2,'rgb('+alpha+',66,0)')
        const type=rnd()
        if(type<.153){
          const H=r(23,74),X=x+D*.57
          g.fillStyle=c;g.beginPath();g.moveTo(X-2.8,y);g.lineTo(X-1.7,y-H);g.lineTo(X+1.7,y-H);g.lineTo(X+3.1,y);g.fill()
          rect(X-2,y-H,4,1.7,pale);rect(X-2,y-H+4,4,.81,pale)
        }else if(type<.29){
          const X=x+D*.45
          rect(X-5,y-16,11,9,c);rect(X+4,y-16,2,9,pale)
          for(let j of [-1,1])rect(X+j*4,y-9,1,9,c)
          line(X-4,y-9,X+4,y,c,1);line(X-4,y,X+4,y-9,c,1)
        }else if(type<.47){
          const X=x+D/2
          rect(X-7,y-8,14,9,c);rect(X-5,y-12,10,5,pale)
          line(X,y-12,X,y-19,c,.84)
        }else if(type<.79){
          for(let j=0;j<4;j++){
            const X=x+j*D/4
            g.fillStyle=c;g.beginPath();g.moveTo(X,y);g.lineTo(X+D/4,y-5);g.lineTo(X+D/4,y+1);g.fill()
          }
        }
        for(let j=0;j<4;j++)for(let k=0;k<D/5-1;k++){
          const lit=rnd()<.087
          rect(x+2+4.83*k,y+3+6.71*j,2.22,3.45,'rgb('+(alpha-20)+',0,'+(lit?166:0)+')')
        }
      }
    }
  },false)
  panorama.colorSpace=T.NoColorSpace
  const sky=new T.Mesh(new T.CylinderGeometry(189,189,103,176,1,true),new T.ShaderMaterial({
    side:T.BackSide,uniforms:{...uniforms,panorama:{value:panorama}},
    vertexShader:`
      varying vec2 st;
      varying vec3 ray;
      void main(){
        vec3 p=(modelMatrix*vec4(position,1.)).xyz;
        st=uv;ray=p-cameraPosition;
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
        gl_Position.z=gl_Position.w*.999991;
      }`,
    fragmentShader:`
      uniform sampler2D panorama;
      uniform float dark;
      varying vec2 st;
      varying vec3 ray;
      void main(){
        vec4 tile=texture2D(panorama,st);
        if(tile.a<.38)discard;
        vec3 d=normalize(ray);
        float sun=pow(max(0.,dot(d,normalize(vec3(-.61,.335,-1.)))),7.);
        vec3 fog=mix(vec3(.31,.326,.344)+vec3(.48,.36,.225)*sun,vec3(.034,.061,.107),dark);
        vec3 col=fog*(.55+.39*tile.r+.141*tile.g);
        col+=vec3(.094,.047,.013)*tile.b*dark;
        gl_FragColor=vec4(col,1.);
      }`
  }))
  sky.name='江湾 · 远处的天际线';sky.position.set(0,1.22,27);sky.frustumCulled=false
  sky.renderOrder=395
  parent.add(sky)

  // Soft, rolling plumes use world-size billboards, not fixed-size points.
  // Multiple heights and cycle lengths let the wind shear the upper layers.
  const field=noiseField(256,4425,[[4,4,.97],[8,8,.56],[17,17,.34],[32,32,.2],[68,68,.12]])
  const noise=texture(256,256,g=>{
    const img=g.createImageData(256,256)
    for(let i=0;i<field.length;i++){
      img.data[4*i]=128+field[i]*173;img.data[4*i+3]=255
    }
    g.putImageData(img,0,0)
  })
  noise.colorSpace=T.NoColorSpace
  const quad=new T.PlaneGeometry(1,1)
  const geo=new T.InstancedBufferGeometry()
  geo.index=quad.index;geo.attributes=quad.attributes
  const pos=[],drift=[]
  const sources=[...fires,[-70,-6.65,-39,112],[79,-9.2,-12,103],[-31,-6.57,-88,256],[33,-5.65,-94,221],
                 [-86,-4.51,-12,141],[88,-6.64,12,126],[-68,-13.07,-18,115],[23,-12.95,-46,67]]
  // Interleave the cycles in two groups so modest settings can use the
  // first group alone and still retain every plume in the city.
  for(let pass=0;pass<2;pass++)for(const [x,y,z,F] of sources){
    const scale=Math.sqrt(F)*.116
    for(let j=pass;j<24;j+=2){
      pos.push(x,y,z,scale)
      drift.push(j/24,r(-1,1),r(-1,1),r(0,6.28))
    }
    if(fires.some(v=>v[0]===x&&v[2]===z))for(let j=pass;j<8;j+=2){
      pos.push(x,y,z,-scale)
      drift.push(j/8,r(-1,1),r(-1,1),r(0,6.28))
    }
  }
  geo.setAttribute('origin',new T.InstancedBufferAttribute(new Float32Array(pos),4))
  geo.setAttribute('gust',new T.InstancedBufferAttribute(new Float32Array(drift),4))
  const count=geo.instanceCount=pos.length/4,weight={value:1}
  const smoke=new T.Mesh(geo,new T.ShaderMaterial({
    uniforms:{...uniforms,fleck:{value:noise},weight},
    transparent:true,depthWrite:false,
    vertexShader:`
      attribute vec4 gust,origin;
      uniform float clock;
      varying vec4 life;
      varying vec2 st;
      varying float range;
      void main(){
        float s=abs(origin.w);
        float hot=step(origin.w,0.);
        float a=fract(gust.x+clock/mix(8.+s*1.77,.67+s*.194,hot));
        vec3 v=vec3((9.1*pow(a,1.77)+(gust.y*1.53+.86*sin(4.*a+.83*clock))*a),
                    14.*a*(1.-.18*a)+.96*gust.y*a,3.28*gust.z*a);
        vec3 p=origin.xyz+s*mix(v,vec3(gust.y*1.21,1.59*a-1.14,gust.z),hot);
        float size=s*mix(1.62+10.25*a,1.36*(1.18-.75*a),hot);
        vec4 mv=modelViewMatrix*vec4(p,1.);
        mv.xy+=size*position.xy*vec2(1.,1.+.35*hot);
        range=-mv.z;
        gl_Position=projectionMatrix*mv;
        life=vec4(a,gust.w+2.26*a,hot,gust.z);
        st=uv*2.-1.;
      }`,
    fragmentShader:`
      uniform sampler2D fleck;
      uniform float clock,dark,weight;
      varying float range;
      varying vec4 life;
      varying vec2 st;
      void main(){
        float a=life.x,hot=life.z;
        vec2 uv=mat2(cos(life.y),-sin(life.y),sin(life.y),cos(life.y))*st;
        vec2 q=uv*.363+vec2(life.w,-.074*clock);
        float f=texture2D(fleck,q).r+.348*texture2D(fleck,q*2.73+life.w).r;
        float r=length(st)+.421*(f-.692);
        float opacity=(1.-smoothstep(.093,.983,r))*(1.-smoothstep(.21,1.,a))*smoothstep(0.,.079,a);
        vec3 soot=mix(vec3(.082,.077,.071),vec3(.017,.027,.045),dark);
        vec3 sunlight=mix(vec3(.45,.391,.33),vec3(.064,.081,.127),dark);
        float back=.05+.44*smoothstep(.06,1.,a)+.24*smoothstep(.4,1.16,f+.25*st.x);
        vec3 color=mix(soot,sunlight,back)+vec3(.143,.036,.013)*(1.-smoothstep(.0,.18,a));
        vec3 flame=vec3(2.81,.78,.071)*(.77+.429*f+sin(clock*16.1+life.w)*.234)*(1.-.63*a);
        color=mix(color,flame,hot);
        gl_FragColor=vec4(color,min(.99,opacity*mix(.418,.897,hot)*weight)*(1.-.46*smoothstep(63.,124.,range)));
      }`
  }))
  smoke.renderOrder=6;smoke.frustumCulled=false;smoke.name='北岸 · 远近烟带';parent.add(smoke)
  return quality=>{
    const dense=quality==='high'||quality==='path'
    geo.instanceCount=dense?count:count/2
    weight.value=dense?1:1.69
  }
}
