import * as T from '../vendor/three.module.js'
import {facets30} from './riverShading30.js'
import {scans} from './props.js'
const {sin,cos,abs,max,min,pow}=Math
const P=Math.PI,H=P/2,S=T.MathUtils.smoothstep
// The four long waves share their phases between the vertices, floatation
// samples on the hulls and the tips of the oars. No displacement readback.
export function riverWater17(k,atSea){
  const {clock,night,waterY,root}=k
  const current={value:new T.Vector2()}
  const amp=atSea?1:.38
  const water=(x,z)=>{
    x+=current.value.x;z+=current.value.y
    const t=clock.value
    return waterY+amp*(.064*sin(x*.471+z*.821+t*2.35)+.046*sin(x*1.16-z*.338+t*2.77)+
      .023*sin(x*1.913+z*1.518-t*3.09)+.014*sin(z*3.13-x*1.302+t*3.75))
  }
  // Nonuniform rings leave enough samples on the sharp crests at the bow.
  const n=atSea?294:186
  const g=new T.PlaneGeometry(2,2,n,n).rotateX(-H)
  const p=g.attributes.position
  const expand=x=>x*(23.5+119.17*x*x)
  for(let j=0;j<p.count;j++)p.setXYZ(j,expand(p.getX(j)),waterY,expand(p.getZ(j)))
  g.computeBoundingSphere()
  const mat=new T.ShaderMaterial({
    uniforms:{start:current,time17:clock,lowLight:night,grain:{value:scans.floor_nor_gl},
      sky:{value:scans.sky},stars:{value:scans.nightsky||scans.sky},amp:{value:amp}},
    vertexShader:`uniform vec2 start;
    uniform float time17,amp;
    varying vec3 wp;
    varying vec2 slope;
    varying vec2 river;
    void main(){
      river=position.xz+start;
      vec4 a=river.x*vec4(.471,1.16,1.913,-1.302)+river.y*vec4(.821,-.338,1.518,3.13)+time17*vec4(2.35,2.77,-3.09,3.75);
      vec4 w=amp*vec4(.064,.046,.023,.014);
      wp=position+vec3(0.,dot(sin(a),w),0.);
      slope=vec2(dot(cos(a)*w,vec4(.471,1.16,1.913,-1.302)),dot(cos(a)*w,vec4(.821,-.338,1.518,3.13)));
      gl_Position=projectionMatrix*modelViewMatrix*vec4(wp,1.);
    }`,
    fragmentShader:`uniform sampler2D grain,sky,stars;
    uniform float time17,lowLight;
    varying vec2 slope;
    varying vec3 wp;
    varying vec2 river;
    void main(){
      vec3 v=cameraPosition-wp;
      float d=length(v);
      float close=1.-smoothstep(7.,76.,d);
      v/=max(d,.001);
      vec2 grain1=texture2D(grain,river*vec2(.031,.116)+time17*vec2(.018,.012)).rg;
      vec2 grain2=texture2D(grain,river.yx*vec2(.21,.128)+time17*vec2(-.037,.004)).gr;
      vec2 gradient=slope+(grain1+grain2-1.)*(.15+.54*close);
      vec3 normal=normalize(vec3(-gradient.x,1.,-gradient.y));
      vec3 reflected=reflect(-v,normal);
      vec2 uv=vec2(.491+reflected.x*.462,clamp(reflected.y*.713,.021,.982));
      vec3 backdrop=mix(texture2D(sky,uv).rgb*.95,texture2D(stars,uv).rgb*.49+vec3(.012,.018,.038),lowLight);
      float fres=clamp(.043+.866*pow(1.-max(0.,dot(v,normal)),4.),.045,.9);
      vec3 toward=normalize(mix(vec3(.42,.422,-.83),vec3(-.496,.425,-.736),lowLight));
      vec3 base=mix(vec3(.119,.139,.102),vec3(.005,.018,.024),lowLight);
      vec3 source=mix(vec3(1.64,1.217,.823),vec3(.41,.57,.797),lowLight);
      float light=max(0.,dot(reflected,toward));
      float spike=pow(light,190.)*3.6+pow(light,19.)*.115;
      vec3 colour=mix(base,backdrop,fres)+spike*source;
      colour+=smoothstep(.3,.41,length(gradient))*.113*(.46+.54*close)*source;
      ${atSea?`
      vec2 f=vec2(abs(wp.x),wp.z);
      float keel=max(.21,1.34*(1.-min(1.,f.y*f.y*.022)));
      colour*=.337+.663*smoothstep(keel-.33,keel+1.64,f.x+max(0.,abs(f.y)-4.81));
      float strip=smoothstep(0.,1.,grain1.r*grain2.g*3.);
      float bank=sin(wp.x*1.64+wp.z*.746-time17*4.81)*.059;
      float ripple=(1.-smoothstep(.03,.414,abs(f.x-keel-bank-.137)))*(1.-smoothstep(4.97,6.49,abs(f.y)));
      colour+=source*strip*ripple*.299;`:`
      float rim=min(abs(wp.z+33.1),abs(abs(wp.x)-19.52));
      colour+=.038*source*(1.-smoothstep(.2,2.48,rim))*(.52+.48*sin(wp.x*3.69+wp.z*8.62+grain1.y*7.+time17));`}
      vec3 haze=mix(vec3(.397,.378,.321),vec3(.036,.051,.089),lowLight);
      gl_FragColor=vec4(mix(colour,haze,smoothstep(37.,114.,d)),1.);
    }`
  })
  facets30(k,mat,atSea,current)
  const mesh=new T.Mesh(g,mat)
  mesh.name='长江 · 风浪与水面反照';mesh.receiveShadow=false
  root.add(mesh)
  return {current,water}
}

export function hills17(k){
  const {root,r}=k
  const pos=[],colors=[],ids=[]
  for(let i=0;i<3;i++){
    const R=[117,103,91][i],h=[6.6,4.29,2.71][i]
    const c=new T.Color([0x52635f,0x414c45,0x313b33][i])
    // Long ridgelines, low floodplain, and a distant line of shelter trees.
    const seed=r(.24,1.4)
    for(let j=0;j<=1344;j++){
      const angle=j*P/672,x=R*sin(angle),z=R*cos(angle)
      const idx=pos.length/3
      const t=.43+.286*cos(3*angle+seed)+.135*sin(7*angle+.63)+.089*cos(23*angle+i)
      const y=h*max(.03,t)+.23*sin(36*angle-i)+.126*sin(115*angle+seed)+r(.13,.44)
      pos.push(x,-4.7,z,x,y,z)
      colors.push(c.r*.51,c.g*.51,c.b*.52,c.r,c.g,c.b)
      if(j)ids.push(idx-2,idx,idx+1,idx-2,idx+1,idx-1)
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setIndex(ids)
  const mat=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
  g.computeVertexNormals()
  const mesh=new T.Mesh(g,mat)
  mesh.name='天际 · 江南群山';root.add(mesh)
}

// Each wake is continuous from the bow to the broken white edge. The
// dispersal of foam is evaluated in the boat's own frame.
export function wakes17(k,count){
  const {root,clock,night}=k,n=74
  const geom=new T.PlaneGeometry(2,2,2,n)
  const p=geom.attributes.position,uv=geom.attributes.uv
  for(let j=0;j<p.count;j++){
    const a=uv.getX(j),u=uv.getY(j)
    const width=.061+.27*u+1.7*u*u
    const logical=-5.2+14.6*u
    const x=.31+1.64*S(u,0,.285)+2.33*S(u,.45,1)+(a-.5)*width
    p.setXYZ(j,x,0,logical)
  }
  const parameter=new T.InstancedBufferAttribute(new Float32Array(count*2*4),4)
  parameter.setUsage(T.DynamicDrawUsage)
  geom.setAttribute('wave17',parameter)
  const mat=new T.ShaderMaterial({
    depthWrite:false,side:T.DoubleSide,transparent:true,
    uniforms:{clock,night,grain:{value:scans.rubble_Diffuse}},
    vertexShader:`varying vec2 coord;
      varying float froth;
      uniform float clock;
      attribute vec4 wave17;
      void main(){
        coord=uv;
        vec3 loc=position;
        loc.x*=wave17.x;
        loc.x+=.121*sin(loc.z*2.13-clock*4.38+wave17.y)*uv.y;
        loc.y+=.029*sin(loc.z*3.326+clock*4.378+wave17.y);
        froth=wave17.z*(1.-smoothstep(.427,1.,uv.y));
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(loc,1.);
      }`,
    fragmentShader:`uniform sampler2D grain;
      uniform float night,clock;
      varying vec2 coord;
      varying float froth;
      void main(){
        float v=texture2D(grain,vec2(coord.x*.16,coord.y*3.8-clock*.627)).g;
        float edge=1.-smoothstep(.062,.498,abs(coord.x-.5));
        gl_FragColor=vec4(mix(vec3(1.05,.982,.834),vec3(.238,.46,.619),night),edge*froth*clamp(6.36*v,.068,.96));
      }`
  })
  const foams=new T.InstancedMesh(geom,mat,count*2)
  root.add(foams)
  foams.instanceMatrix.setUsage(T.DynamicDrawUsage)
  foams.name='船队 · 碎浪尾迹';foams.frustumCulled=false;foams.renderOrder=1
  return {
    start(){foams.count=0},
    put(group,i,speed){
      if(speed<.15)return
      group.updateMatrix()
      for(const side of [-1,1]){
        const n=foams.count++
        foams.setMatrixAt(n,group.matrix)
        const a=foams.instanceMatrix.array
        a[n*16+13]+=.071
        parameter.setXYZW(n,side,i*.9173,min(.866,.154+speed*.137),0)
      }
    },
    end(){
      foams.visible=foams.count>0
      if(foams.visible)parameter.needsUpdate=foams.instanceMatrix.needsUpdate=true
    }
  }
}
