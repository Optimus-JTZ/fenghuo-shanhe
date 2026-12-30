import * as T from '../vendor/three.module.js'
import {scans} from './props.js'
const {min,max,abs,sin,cos,hypot,PI}=Math
const tide=`
 float chop30(vec2 r,float t) {
    vec4 angle=r.x*vec4(.471,1.16,1.913,-1.302)+r.y*vec4(.821,-.338,1.518,3.13)+t*vec4(2.35,2.77,-3.09,3.75);
    return dot(sin(angle),vec4(.064,.046,.023,.014));
 }
`
const warp=`
 vec2 capillary30(vec2 p,float t){
   vec2 q=vec2(.78*p.x-.626*p.y,.626*p.x+.78*p.y);
   vec2 w=mix(p,q,.313);
   vec4 a=p.x*vec4(3.29,-4.18,6.47,10.67)+p.y*vec4(5.84,7.64,4.22,-1.76)+
     t*vec4(-3.211,-4.133,4.272,5.68)+.637*sin(vec4(w.x*.784+.59*t,-1.36*w.y,1.86*w.x+.42*w.y,w.y*.34-t*1.7));
   vec4 c=cos(a)*vec4(.0164,.0083,.0076,.0051);
   return vec2(dot(c,vec4(.493,-.841,.944,.915)),dot(c,vec4(.791,.678,.411,-.288)))*2.507;
 }
`
const onDeck=`
 // Reflect against the curved topsides in the boat's local coordinates.
 // A smooth envelope keeps the water free of the old painted white band.
 vec2 v30=vec2(abs(wp.x),wp.z);
 float port30=wp.x<0.?-1.:1.;
 float t30=clamp(v30.y/5.95,-1.,1.);
 float boundary30=max(.18,1.51*(1.-.891*t30*t30)+.074*t30);
 float beam30=boundary30*sqrt(clamp(1.-(.829+.449*t30*t30-.046*t30)/1.72,.076,1.));
 float gap30=max(0.,v30.x-beam30)+1.31*max(0.,abs(v30.y)-5.811);
 colour*=.397+.603*smoothstep(.012,1.632,gap30);
 float towardHull30=-port30*reflected.x;
 float march30=max(.0,v30.x-beam30)/max(.107,towardHull30);
 vec3 impact30=wp+reflected*march30;
 float z30=impact30.z/5.95;
 float rail30=1.546*(1.-.884*z30*z30)+.074*z30;
 float gun30=.342+.449*z30*z30-.046*z30;
 float width30=max(.08,rail30*sqrt(clamp(1.-(gun30-impact30.y)/1.72,0.,1.)));
 march30=max(.0,v30.x-width30)/max(.107,towardHull30);
 impact30=wp+reflected*march30;
 float fall30=(1.-smoothstep(.047,.374,abs(impact30.y+.024-gun30)+max(.0,abs(impact30.z)-5.766)));
 float skyEdge30=1.-smoothstep(gun30-.19,gun30+.124,impact30.y);
 float inside30=smoothstep(.014,.352,towardHull30)*(1.-smoothstep(5.567,6.1,abs(impact30.z)))*
     skyEdge30*(1.-smoothstep(.19,6.1,march30));
 vec3 wood30=texture2D(oak30,vec2(impact30.z*.487,impact30.y*.59)+.036*grain1).rgb;
 vec3 body30=mix(vec3(.055,.034,.017)+wood30*.21,vec3(.006,.008,.011)+wood30*.023,lowLight);
 body30*=.847+.153*sin(impact30.y*37.+grain2.g);
 colour=mix(colour,body30,clamp(inside30*(.569+fres),0.,.926));
 vec3 lampRay30=vec3(-.776,.332,-.751)-wp;
 float lampD30=length(lampRay30);
 float gleam30=pow(max(0.,dot(reflected,lampRay30/lampD30)),28.);
 float pool30=exp(-abs(lampRay30.z+3.992*gradient.y)*1.296-.837*lampD30);
 colour+=vec3(.37,.139,.034)*lowLight*(pool30*(.017+.243*grain1.r)+
           gleam30*(.873+.421*grain2.g)/max(.1,lampD30*lampD30));
 float wake30=vel30*(1.-smoothstep(.017,.644,gap30+.128*sin(wp.z*4.13-time17*3.54)))*
    (1.-smoothstep(4.989,6.111,abs(wp.z)))*(.21+.73*smoothstep(.181,.557,abs(gradient.x)+abs(gradient.y)));
 float void30=texture2D(snow30,wp.xz*vec2(.671,.529)+vec2(.011,-.891)*time17+.167*grain2).r;
 colour=mix(colour,mix(vec3(.681,.593,.423),vec3(.083,.129,.168),lowLight),.79*wake30*void30);
`
export function facets30(k,material,atSea,current){
 const f=material.fragmentShader
 const from=f.indexOf('      vec2 f=vec2(abs(wp.x),wp.z);')
 const to=f.indexOf('      vec3 haze=')
 if(atSea&&(from<0||to<from))throw Error('water contact shader unavailable')
 const speed=k.vel30={value:0}
 material.uniforms.oak30={value:scans.boards27_Diffuse}
 material.uniforms.snow30={value:scans.foam30}
 material.uniforms.vel30=speed
 material.fragmentShader='uniform float vel30;uniform sampler2D snow30,oak30;\n'+warp+
    (atSea?f.slice(0,from)+onDeck+f.slice(to):f)
    .replace('vec2 gradient=slope+(grain1+grain2-1.)*(.15+.54*close);',`
       vec2 pattern30=capillary30(river,time17);
       vec2 scratches30=texture2D(grain,mat2(.317,-.133,.168,.491)*river+vec2(-.067,.122)*time17+.031*pattern30).rg-.5;
       vec2 grain30=(grain1+grain2-1.)*.397+scratches30*.119;
       vec2 gradient=slope+(.521+.671*close)*pattern30+(.387+.613*close)*grain30;
       float meniscus30=.01*sin(13.*river.x+8.7*river.y+time17*6.6);
       gradient+=meniscus30*vec2(.563,.904)*close;`)
    .replace('float fres=clamp(.043+.866*pow(1.-max(0.,dot(v,normal)),4.),.045,.9);',
       'float fres=.023+.927*pow(1.-clamp(dot(v,normal),0.,1.),4.737);')
    .replace('vec3 base=mix(vec3(.119,.139,.102),vec3(.005,.018,.024),lowLight);',
       `float silt30=.74+.156*sin(river.x*.316+river.y*.163+time17*.209)+.184*grain2.g;
       vec3 base=mix(vec3(.127,.149,.105)*silt30,vec3(.006,.017,.027)*silt30,lowLight);`)
    .replace('float spike=pow(light,190.)*3.6+pow(light,19.)*.115;',
       'float spike=pow(light,357.)*4.337+pow(light,57.)*.318+pow(light,11.)*.038;')
    .replace('colour+=smoothstep(.3,.41,length(gradient))*.113*(.46+.54*close)*source;',
       'colour+=mix(vec3(.105,.086,.058),vec3(.012,.017,.021),lowLight)*smoothstep(.181,.36,length(gradient))*(.43+.57*close);')
}
// Each wake vertex is projected back onto the river, even as the parent
// rolls and pitches. Source speed controls width, shear and entrainment.
export function wash30(k,count,current){
 const {root,clock,night,waterY}=k
 const geom=new T.PlaneGeometry(1,1,11,112)
 const parameter=new T.InstancedBufferAttribute(new Float32Array(count*8),4)
 parameter.setUsage(T.DynamicDrawUsage)
 geom.setAttribute('flow30',parameter)
 const mat=new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,
    uniforms:{clock,night,sea30:current,base30:{value:waterY},foam30:{value:scans.foam30},rough30:{value:scans.floor_nor_gl}},
    vertexShader:`uniform vec2 sea30;
      uniform float clock,base30;
      attribute vec4 flow30;
      varying vec4 sample30;varying vec3 churn30;
      ${tide}
      void main(){
        float side=flow30.x,phase=flow30.y,speed=flow30.z,u=uv.y,v=uv.x;
        float z=-5.978+u*(13.042+4.61*speed);
        float relative=clamp(z/5.94,-1.,1.);
        float beam=.27+1.187*(1.-relative*relative);
        float bow=smoothstep(-5.973,-2.53,z);
        float run=smoothstep(-3.753,6.9,z);
        float trail=.248*max(0.,z-2.35)+.637*max(0.,z-4.125)*speed;
        float reach=.243+1.137*bow+.79*run+1.14*u;
        float wide=(.207+.271*bow+1.514*u*u)*(.745+.673*speed);
        float drift=.117*sin(z*3.447-3.128*clock+phase)+.118*sin(z*1.198-clock*1.872+phase);
        float line=mix(beam,reach,run)+.411*trail;
        vec4 q=instanceMatrix*vec4((line+wide*(v-.417)+.28*drift)*side,0.,z,1.);
        q.y=base30+chop30(q.xz+sea30,clock)+.016;
        sample30=vec4(v,u,z,speed);
        churn30=vec3(q.xz+sea30,phase);
        gl_Position=projectionMatrix*modelViewMatrix*q;
      }`,
    fragmentShader:`uniform float clock,night;uniform sampler2D foam30,rough30;
      varying vec4 sample30;varying vec3 churn30;
      void main(){
         float v=sample30.x,u=sample30.y,z=sample30.z,speed=sample30.w;
         float age=z-5.436*clock*speed;
         vec2 p=churn30.xy;
         float n=texture2D(rough30,vec2(v*1.14,z*.461-.68*clock)).r-.5;
         float cloud=texture2D(foam30,p*vec2(.578,.421)+vec2(.063*clock,.034*clock)+n*.145).r;
         float fine=texture2D(foam30,mat2(.427,.211,-.279,1.071)*vec2(1.777*v,age)+churn30.z*.837+n*.348).r;
         float border=.714+.263*sin(z*1.539-3.374*clock+n+churn30.z);
         float wake=1.-smoothstep(.091,.465,abs(v-.471+n*.377)/border);
         float tear=smoothstep(.051,.536,cloud*.87+fine*.789+.166*abs(n));
         float edge=(.3+.673*tear)*wake*smoothstep(.0,.094,u)*(1.-smoothstep(.329,1.,u));
         float alpha=(.083+.637*speed)*edge*(.385+.615*tear);
         vec3 col=mix(vec3(.683,.643,.519),vec3(.087,.145,.217),night)*(.63+.536*fine);
         gl_FragColor=vec4(col,alpha);
      }`
 })
 const foam=new T.InstancedMesh(geom,mat,count*2)
 foam.name='渡江 · 船艏破水与散沫';foam.frustumCulled=false;foam.renderOrder=1
 foam.instanceMatrix.setUsage(T.DynamicDrawUsage)
 root.add(foam)
 return {
    start(){foam.count=0},
    put(group,i,speed){
       if(i===0)k.vel30.value=min(1,max(0,speed)/4.32)
       if(speed<=.047||foam.count+2>count*2)return
       group.updateMatrix()
       for(const s of [-1,1]){
         const n=foam.count++
         foam.setMatrixAt(n,group.matrix)
         parameter.setXYZW(n,s,(s<0?3.411:0)+i*.771,min(1,speed/5.79),i===0?1:0)
       }
    },
    end(){
       foam.visible=foam.count>0
       if(foam.visible)foam.instanceMatrix.needsUpdate=parameter.needsUpdate=true
    }
 }
}


// The ship travels in a moving coordinate system. Store points in the
// river's frame, subtract the current origin only when submitting a draw.
// A catch survives the blade and trails behind the moving boat.
export function bladeWaves30(k,current,water){
 const {root,clock,night,waterY}=k
 const N=54,fx=Array.from({length:N},()=>({born:-1e4,x:0,z:0,twist:0,gain:0}))
 const g=new T.PlaneGeometry(2,2,14,14).rotateX(-PI/2)
 const p=new T.InstancedBufferAttribute(new Float32Array(N*4),4)
 p.setUsage(T.DynamicDrawUsage);g.setAttribute('eddy30',p)
 const m=new T.ShaderMaterial({
   uniforms:{t30:clock,dark30:night,flow30:current,datum30:{value:waterY},salt30:{value:scans.foam30}},
   transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2,
   vertexShader:`uniform float t30,datum30;uniform vec2 flow30;
     attribute vec4 eddy30;varying vec4 surf30;varying vec2 xy30;
     ${tide}
     void main(){
       vec4 v=instanceMatrix*vec4(position,1.);
       v.y=datum30+.022+chop30(v.xz+flow30,t30);
       surf30=eddy30;xy30=uv*2.-1.;
       gl_Position=projectionMatrix*modelViewMatrix*v;
     }`,
   fragmentShader:`uniform float dark30,t30;uniform sampler2D salt30;varying vec4 surf30;varying vec2 xy30;
     void main(){
       float age=surf30.x,r=length(xy30);
       float a=surf30.y*(1.934-.722*age)+1.441*r;
       vec2 p=mat2(cos(a),-sin(a),sin(a),cos(a))*xy30;
       float pits=texture2D(salt30,p*.695+surf30.z).r;
       float flecks=texture2D(salt30,xy30*1.19+vec2(t30*.024,.0)).g;
       float d=r+.11*pits+.02*sin(p.x*7.+p.y*11.+surf30.z);
       float band=1.-smoothstep(.018,.153,abs(d-.779));
       float inner=1.-smoothstep(.172,.744,r);
       float whirl=inner*(pits+.353*flecks)+band*(.147+.986*flecks);
       float level=(1.-smoothstep(.048,1.,age))*(1.-smoothstep(.836,1.,r))*surf30.w;
       gl_FragColor=vec4(mix(vec3(.784,.746,.561),vec3(.091,.163,.243),dark30),level*min(.873,whirl));
     }`
 })
 const view=new T.InstancedMesh(g,m,N)
 view.name='摇桨 · 入水涡和回流';view.renderOrder=2;view.frustumCulled=false;view.count=0
 view.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(view)
 const stamp=new T.Object3D()
 let head=0,last=-1
 const strokes=[],point=new T.Vector3(),mark={count:0,catch:0,release:0,records:0,deep:0,air:0}
 function emit(t,x,z,side,gain){
    const a=fx[head++%N]
    a.born=t;a.x=x+current.value.x;a.z=z+current.value.y;a.twist=side;a.gain=gain
    mark.records++
 }
 function reset(){
   last=-1;head=0
   for(const a of fx)a.born=-1e4
   strokes.length=0;view.count=0
 }
 function sample(t,crew,main){
    if(t<last||t-last>1.19)reset()
    if(t===last)return strokes
    const dt=last<0?0:t-last
    last=t
    main.updateMatrix()
    for(let i=0;i<crew.length;i++){
       const a=strokes[i]??={height:.23,wet:false,phase:0,rate:0,gain:0,edge:0,at:-20}
       point.copy(crew[i].tip);point.y-=waterY;point.applyMatrix4(main.matrix)
       const {x,z}=point,h=point.y-water(x,z),prior=a.wet
       const v=dt>1e-4?max(-3,min(3,(h-a.height)/dt)):0
       a.rate+=((dt?v:0)-a.rate)*(1-Math.exp(-14.2*dt))
       a.wet=h<(prior?.013:-.01)
       a.height=h
       a.edge=t-a.at
       a.gain=min(1,max(0,-h*3.73)+max(0,-a.rate*.317))
       if(a.wet&&!prior){
          mark.catch++;a.at=t
          emit(t,x,z,x>0?1:-1,min(1,.637+.342*abs(a.rate)))
       }else if(!a.wet&&prior){
          mark.release++;a.at=t
          emit(t,x,z,x>0?1:-1,.472)
       }else if(a.wet&&a.edge>.133&&a.gain>.08){
          a.at=t
          emit(t,x,z,x>0?1:-1,a.gain*.663)
       }
       mark.deep=min(mark.deep,h);mark.air=max(mark.air,h)
    }
    let count=0
    for(const a of fx){
       const age=t-a.born
       if(age<0||age>1.83)continue
       const f=age/1.83,r=.223+age*(.476+a.gain*.179)
       stamp.position.set(a.x-current.value.x+age*.121,0,a.z-current.value.y+age*.072)
       stamp.rotation.set(0,.561*a.twist+.279*sin(a.born*10.327),0)
       stamp.scale.set(r,1,r*(.753+.263*f));stamp.updateMatrix()
       view.setMatrixAt(count,stamp.matrix)
       p.setXYZW(count,f,a.twist,(a.born*.853)%1,a.gain)
       count++
    }
    view.count=mark.count=count;view.visible=!!count
    if(count)view.instanceMatrix.needsUpdate=p.needsUpdate=true
    return strokes
 }
 return {reset,sample,mark}
}
