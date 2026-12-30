import * as T from '../vendor/three.module.js'
import {scans} from './props.js'
import {creekWater} from './creek_water.js'
import {skyline,northernWorks,frontageDetails} from './horizon.js'
import {vapour,walkers} from './horizon_life.js'

// A condensed view of the working wharves on South Soochow Road. The bridge
// is east (+X) of the storehouse, on the left looking out of its south bays.
const PI=Math.PI,TAU=PI*2,V=T.Vector3
const tide=-4.80,shore=-2.41,farQuay=72,nearQuay=27
const bronze=0x514633,iron=0x302e2a,slate=0x47494a,smoke=0x3b3833
const stone=0xb6a590,ledger=0x857b68,wood=0x654b36,pale=0xe4cfaa,tile=0x95563d
function labelAtlas(){
  const c=document.createElement('canvas');c.width=2048;c.height=2048
  const g=c.getContext('2d')
  const names=['滬南煤鐵行','申江棧房','泰和五金號','永安里','同益貨棧','和豐絲行','源昌煤號','東方輪船行',
    '祥記','茶','棧房','五金','南蘇州路','煤鐵','布行','民生']
  g.textAlign='center';g.textBaseline='middle'
  for(let i=0;i<names.length;i++){
    const x=i%2*1024,y=Math.floor(i/2)*216
    const light=i%4===1
    g.fillStyle=light?'#c2b497':i%4===0?'#541d15':'#212929';g.fillRect(x,y,1024,216)
    g.lineWidth=4;g.strokeStyle=g.fillStyle=light?'#2a261d':'#d5b272'
    g.strokeRect(x+11,y+11,1002,194)
    g.font='900 154px KaiTi, FangSong, SimSun, serif'
    const name=[...names[i]].reverse()
    for(let k=0;k<name.length;k++){
      const gap=Math.min(234,922/name.length)
      g.fillText(name[k],x+512+(k-(name.length-1)*.5)*gap,y+113)
    }
  }
  const X=180,Y=1890
  g.fillStyle='#c1b89d';g.beginPath();g.arc(X,Y,153,0,TAU);g.fill()
  g.strokeStyle='#211f1c';g.fillStyle='#201d18';g.lineWidth=7;g.stroke()
  g.save();g.translate(X,Y)
  for(let j=0;j<60;j++){
    const a=j*PI/30
    g.rotate(PI/30);g.fillRect(j%5===4?-4:-1,-138,j%5===4?8:2,j%5===4?22:8)
  }
  g.lineCap='round';g.lineWidth=12
  g.beginPath();g.moveTo(0,0);g.lineTo(-54,-74);g.moveTo(0,0);g.lineTo(107,27);g.stroke()
  g.restore()
  g.fillStyle='#f8d694'
  for(let i=0;i<8;i++)for(let j=0;j<6;j++){
    const x=390+i*195,y=1740+j*48
    g.fillStyle=['#58473f','#83543c','#e0af6e','#946745','#f7cd92','#513624'][(i*17+j*5)%6]
    g.fillRect(x,y,183,45)
  }
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  return map
}
function material(source,uniforms){
  // The street level is partially enclosed by projecting cornices, awnings
  // and trees. Use vertex tints plus a warm pool around the pools of gaslight.
  return new T.ShaderMaterial({uniforms:{...uniforms,surface:{value:source}},
    vertexShader:`
      attribute float luminous;
      uniform vec3 bankShift;
      attribute vec3 pigment;
      varying float emit;
      varying vec3 N,P,dye;
      varying vec2 st;
      void main(){
        vec4 v=modelMatrix*vec4(position,1.);
        P=v.xyz-bankShift; N=normalize(mat3(modelMatrix)*normal);
        if(v.z<0.)P.xz=v.xz;
        st=uv;dye=pigment;emit=luminous;
        gl_Position=projectionMatrix*viewMatrix*v;
      }`,
    fragmentShader:`
      uniform sampler2D surface;
      uniform float uNight,uClock;
      uniform vec3 tugOffset,bankShift;
      varying float emit;
      varying vec3 N,P,dye;
      varying vec2 st;
      float noise21(vec2 p){
        vec3 h=fract(p.xyy*vec3(.103,.107,.097));
        h+=dot(h,h.yzx+33.33);return fract((h.x+h.y)*h.z);
      }
      float softPattern(vec2 p){
        vec2 q=fract(p);q=q*q*(3.-q*2.);
        vec2 i=floor(p);
        return mix(mix(noise21(i),noise21(i+vec2(1,0)),q.x),mix(noise21(i+vec2(0,1)),noise21(i+1.),q.x),q.y);
      }
      // Recess the back wall of each room by tracing the viewing direction
      // through its opening. Mullions and exterior reveals are real geometry.
      vec3 panes(vec3 view,vec3 n,float d){
        vec2 ray=vec2(abs(n.z)>.5?view.x:view.z,view.y);
        float u=fract(dot(dye,vec3(8.17,43.18,91.373))+emit*7.26);
        vec2 room=st+.42*ray;
        vec2 wall=room*2.-1.;
        float spec=1.-abs(dot(n,view));
        float top=1.-smoothstep(.078,.084,st.y);
        float curtain=smoothstep(.57,.66,abs(room.x*2.-1.)+.117*sin(4.17*st.y+u*74.)+u*.38);
        float fold=.24+.32*sin(st.x*63.+3.*st.y);
        float shelf=.48*step(room.y,.16+.186*u)*step(.17,room.x);
        float blind=step(1.61-u*1.04,st.y)*(.66+.22*cos(34.*st.y));
        float cover=(1.-shelf)*(1.-blind)*mix(1.,.24+fold*.55,curtain);
        float lamp=1./(1.+2.83*dot(wall-vec2(-.246+u*.71,.2),wall-vec2(-.246+u*.71,.2)));
        float trans=clamp(cover*(.49+1.29*lamp)*(1.-top*.73),.03,1.24);
        vec3 reflection=mix(vec3(.069,.081,.089),vec3(.008,.017,.037),uNight);
        reflection*=.26+u*.58+spec*1.3+.23*step(.5,st.x)+.35*smoothstep(.47,.51,st.y);
        vec3 warm=dye*emit*trans*(.91+.036*sin(uClock*1.63+17.*u));
        return reflection+mix(vec3(.006,.004,.003)*trans,warm,uNight);
      }
      void main(){
        vec3 n=normalize(N);
        vec3 base=dye${source?'*texture2D(surface,st).rgb':''};
        vec3 eye=cameraPosition-bankShift;
        if(P.z<0.)eye.xz=cameraPosition.xz;
        float d=length(P-eye);
        float up=max(0.,n.y);
        float key=max(0.,dot(n,normalize(vec3(-.66,.59,-.97))));
        float shadow=mix(.61,1.,smoothstep(-3.4,4.5,P.y));
        if(P.z<30.)shadow*=.47;
        float grime=1.-.092*smoothstep(-1.,.81,sin(P.x*25.32+sin(P.z*.3))+.69*cos(P.x*9.3+P.z*18.)+.38*cos(P.y*5.18+P.z*5.2));
        float eaves=mix(1.,.71,smoothstep(2.31,3.24,mod(P.y+2.41,3.29))*smoothstep(73.,79.,P.z));
        vec3 day=base*(vec3(.19,.22,.255)+key*vec3(.76,.585,.439)+up*vec3(.094,.172,.182))*shadow*eaves*grime;
        vec3 night=base*(vec3(.024,.045,.082)+key*vec3(.063,.090,.128)+up*vec3(.021,.039,.061))*shadow;
        float sq=abs(mod(P.x+5.,10.)-5.);
        float falloff=1./(1.+.31*sq*sq+.21*pow(abs(P.y+1.78),2.));
        night+=base*vec3(.61,.234,.061)*falloff*smoothstep(67.,73.,P.z);
        float bridge=abs(mod(P.z-1.6,11.)-5.5);
        night+=base*vec3(.62,.268,.086)/(1.+.22*(bridge*bridge+pow(abs(P.x-24.),2.)+pow(abs(P.y+1.),2.)));
        if(P.z>75.){
          // Runoff below sills and darker stone under projecting cornices.
          vec2 v=vec2(abs(n.z)>.5?P.x:P.z,P.y);
          float streak=softPattern(v*vec2(1.16,.19));
          float soot=softPattern(v*.26);
          float accent=1.-.35*streak-.16*soot;
          day*=accent*1.08;night*=accent*eaves;
          float amber=softPattern(vec2(v.x*.38,floor(P.y/3.074)));
          night+=base*vec3(.042,.014,.003)*amber*amber;
          night+=vec3(.034,.011,.003)*falloff;
        }
        if(P.z<68. && P.y<2.){
          // Warm reflected light below the nearest rigging lamps.
          vec2 dl=P.xz-vec2(-2.72,35.13),dr=P.xz-vec2(16.51,34.64);
          float f=1./(1.+.42*min(dot(dl,dl),dot(dr,dr))+.41*pow(abs(P.y+2.225),2.));
          night+=base*vec3(.941,.482,.127)*f;
          vec2 l=P.xz-vec2(-17.537,29.35),r=P.xz-vec2(13.96,29.95);
          float pool=1./(1.+.521*min(dot(l,l),dot(r,r))+.96*pow(abs(P.y+1.55),2.));
          night+=base*vec3(2.477,1.219,.38)*pool;
          vec2 boat=P.xz-tugOffset.xy;
          night+=base*vec3(.257,.119,.04)/(1.+.28*dot(boat,boat)+.411*abs(P.y+2.8));
          day*=1.086;
        }
        vec3 light=mix(day,night,uNight);
        if(emit>0. && emit<1.5){light=panes(normalize(eye-P),n,d);}
        else if(emit>=1.5){
          vec3 lamp=dye*emit;
          float shadeLine=.6+.2*sin(P.x*6.3)+.2*cos(P.x*8.7);
          vec3 dayPane=emit>2.?base*.58:mix(vec3(.038,.045,.051),base*.125,.32);
          light=mix(dayPane, lamp*(.75+.025*sin(uClock*2.79+P.x*3.1)),uNight);
          light*=.77+shadeLine*.34;
        }
        if(emit<0.)light+=base*vec3(1.,.57,.23)*uNight*(-emit);
        float haze=1.-exp(-max(0.,d-20.)*max(0.,d-20.)*mix(.000063,.000054,uNight));
        haze*=mix(.64,1.34,smoothstep(76.,106.,P.z));
        float mist=max(0.,1.-smoothstep(0.,25.,P.y));
        vec3 fog=mix(vec3(.239,.269,.29)+vec3(.063,.054,.042)*mist,
           vec3(.022,.038,.075)+mist*vec3(.04,.031,.026),uNight);
        light=mix(light,fog,min(.939,haze*(emit>0.?mix(.96,.58,uNight):1.)));
        if(P.z<0.){
          float sun=pow(max(0.,dot(normalize(P-eye),normalize(vec3(-.61,.335,-1.)))),12.);
          vec3 skyline=mix(vec3(.286,.277,.261)+sun*vec3(.287,.23,.14),vec3(.032,.055,.091),uNight);
          light=mix(mix(day*1.49,night,uNight),skyline,.412+.39*smoothstep(79.,122.,d));
        }
        gl_FragColor=vec4(light,1.);
      }`,side:T.DoubleSide})
}

export function buildCreek(scene){
  let seed=371027
  const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  const r=(a,b)=>a+(b-a)*rnd(),pick=xs=>xs[Math.floor(xs.length*rnd())]
  const root=new T.Group(),bank=new T.Group(),craft=new T.Group()
  root.name='南岸';bank.name='南苏州路 · 廊街与码头';craft.name='驳船'
  root.position.x=12
  scene.add(root);root.add(bank);bank.add(craft)
  const uniforms={uClock:{value:0},uNight:{value:0},tugOffset:{value:new T.Vector3()},bankShift:{value:new T.Vector3()}}
  const atlas=labelAtlas()
  const types=[null,scans.brick_Diffuse,scans.plaster_Diffuse,scans.wood_Diffuse,atlas,scans.wall_Diffuse]
  const mats=types.map(tex=>material(tex,uniforms))
  const cube=new T.BoxGeometry(),sheet=new T.PlaneGeometry()
  const tube=new T.CylinderGeometry(1,1,1,7),sphere=new T.SphereGeometry(1,8,6)
  const dome=new T.SphereGeometry(1,20,9,0,TAU,0,PI/2)
  const col=new T.Color(),sc=new V(),offset=new V(),quat=new T.Quaternion(),rot=new T.Euler()
  const temp=new V(),axis=new V(),up=new V(0,1,0)
  // One set of vertices per material. Index prefixes retain building masses
  // and illuminated windows during reflection; the shorter details, window
  // hardware and cables are restored for the direct view.
  const detailLevels=[],mirrorLevels=[]
  let packs=[]
  function batch(id){
    return packs[id]||(packs[id]={xyz:[],normals:[],colors:[],uv:[],emit:[],ix:[[],[],[]]})
  }
  function commit(dest){
    packs.forEach((b,k)=>{
      const g=new T.BufferGeometry()
      for(const [key,data,size] of [['position',b.xyz,3],['normal',b.normals,3],['pigment',b.colors,3],['uv',b.uv,2],['luminous',b.emit,1]]){
        g.setAttribute(key,new T.Float32BufferAttribute(data,size))
      }
      const near=b.ix[0].length,mid=near+b.ix[1].length,full=mid+b.ix[2].length
      const ix=b.xyz.length>65534*3?new Uint32Array(full):new Uint16Array(full)
      ix.set(b.ix[0]);ix.set(b.ix[1],near);ix.set(b.ix[2],mid)
      g.setIndex(new T.BufferAttribute(ix,1));g.computeBoundingSphere()
      const levels={g,near,mid,full,main:full}
      if(full!==near){
        detailLevels.push(levels)
        if(dest!==mills)mirrorLevels.push(levels)
      }
      const mesh=new T.Mesh(g,mats[k]);mesh.name=dest.name+' · '+k;dest.add(mesh)
    })
    packs=[]
  }
  function put(g,C,x,y,z,w,h,d,ax=0,ay=0,az=0,kind=0,lum=0,gain=1,map=null){
    const b=batch(kind),j=b.xyz.length/3
    const attrs=g.attributes,ix=g.index?.array
    if(typeof ax==='object')quat.copy(ax)
    else quat.setFromEuler(rot.set(ax,ay,az))
    sc.set(w,h,d);offset.set(x,y,z);col.set(C).multiplyScalar(gain)
    for(let i=0;i<attrs.position.count;i++){
      temp.fromBufferAttribute(attrs.position,i).multiply(sc).applyQuaternion(quat).add(offset)
      b.xyz.push(temp.x,temp.y,temp.z)
      axis.fromBufferAttribute(attrs.normal,i).divide(sc).normalize().applyQuaternion(quat)
      b.normals.push(axis.x,axis.y,axis.z)
      b.colors.push(col.r,col.g,col.b);b.emit.push(lum)
      if(kind===4){
        const u=attrs.uv.getX(i),v=attrs.uv.getY(i)
        if(map===16)b.uv.push((180+(u-.5)*303)/2048,1-(1890+(.5-v)*303)/2048)
        else b.uv.push(((map%2)*1024+u*1016+4)/2048,1-(Math.floor(map/2)*216+4+(1-v)*208)/2048)
      }else if(kind){
        const scale=kind===1?.36:kind===3?.91:.27
        b.uv.push((Math.abs(axis.x)>.7?temp.z:temp.x)*scale,(Math.abs(axis.y)>.7?temp.z:temp.y)*scale)
      }else if(lum>0&&lum<1.5&&attrs.uv)b.uv.push(attrs.uv.getX(i),attrs.uv.getY(i))
      else b.uv.push(0,0)
    }
    const W=Math.abs(w),H=Math.abs(h),D=Math.abs(d),length=Math.max(W,H,D)
    const cross=W+H+D-length-Math.min(W,H,D)
    const tier=lum!==0||kind===4||cross>.21||length>4.2||g!==cube&&g!==tube&&g!==sphere?0:
      cross>.067||length>1.3?1:2
    const out=b.ix[tier]
    if(ix)for(let i=0;i<ix.length;i++)out.push(j+ix[i])
    else for(let i=0;i<attrs.position.count;i++)out.push(j+i)
  }
  function box(c,x,y,z,w,h,d,k=0,gain=1){put(cube,c,x,y,z,w,h,d,0,0,0,k,0,gain)}
  function rod(c,x,y,z,s,h){put(tube,c,x,y,z,s,h,s)}
  function ball(c,x,y,z,w,h,d,lum=0){put(sphere,c,x,y,z,w,h,d,0,0,0,0,lum)}
  function lit(c,x,y,z,w,h,d,i=1){put(cube,c,x,y,z,w,h,d,0,0,0,0,i)}
  const tangent=new V(),turn=new T.Quaternion()
  function line(c,x,y,z,X,Y,Z,t){
    tangent.set(X-x,Y-y,Z-z)
    const length=tangent.length()
    if(length<.001)return
    turn.setFromUnitVectors(up,tangent.normalize())
    put(cube,c,(x+X)*.5,(y+Y)*.5,(z+Z)*.5,t,length,t,turn)
  }
  function cable(x,y,z,X,Y,Z,sag,t=.025,c=iron){
    let a=x,b=y,d=z
    for(let i=1;i<=16;i++){
      const u=i/16,l=x+(X-x)*u,m=y+(Y-y)*u-4*sag*(1-u)*u,n=z+(Z-z)*u
      line(c,a,b,d,l,m,n,t);a=l;b=m;d=n
    }
  }
  function sign(j,x,y,z,w,h){
    box(iron,x,y,z,w+.22,h+.23,.16)
    put(sheet,0xfbf2d8,x,y,z-.084,w,h,1,0,PI,0,4,0,1,j)
    for(let i of [-1,1])box(0x867758,x,y+i*h*.52,z-.09,w+.24,.049,.12)
  }
  const glows=[]
  function beacon(x,y,z,radius=.125,s=1){
    ball(0xffbb64,x,y,z,radius,radius*1.21,radius,4.42*s)
    glows.push([x,y,z,radius*11.3*s])
  }
  function lampPost(x,z,y=shore,h=4.46){
    rod(iron,x,y+h*.47,z,.057,h*.94);rod(smoke,x,y+.32,z,.136,.64)
    for(const u of [.17,.76,.92])rod(ledger,x,y+h*u,z,.095,.085)
    box(bronze,x,y+h-.59,z,.32,.085,.32)
    beacon(x,y+h-.33,z,.159,1.23)
    put(new T.CylinderGeometry(.056,.266,.179,6),iron,x,y+h-.048,z,1,1,1)
    rod(iron,x,y+h+.09,z,.037,.156)
  }
  function arch(x,y,z,r,thickness,c=stone){
    for(let i=0;i<11;i++){
      const a=i*PI/11,b=a+PI/11
      line(c,x+r*Math.cos(a),y+r*Math.sin(a),z,x+r*Math.cos(b),y+r*Math.sin(b),z,thickness)
    }
  }
  const floorHeight=3.29,sidewalk=[]
  function pane(x,y,z,w,h,style,rate=.4){
    const warm=rnd()<rate
    const a=warm?pick([0xe5a457,0xebca86,0xe4b674,0xffcd8b,0xb78e61]):pick([0x273444,0x24282e,0x353e43,0x444743])
    // The glass is set into the reveal. Keep vertical frames black even at night.
    box(0x26272a,x,y,z,w+.17,h+.17,.128)
    if(warm)lit(a,x,y,z-.075,w,h,.04,r(.35,1.27))
    else lit(a,x,y,z-.075,w,h,.04,.012)
    if(style===3)return
    box(smoke,x,y,z-.119,.052,h+.02,.048)
    box(smoke,x,y+h*.164,z-.117,w,.058,.05)
    if(style!==2){
      box(ledger,x,y-h*.5-.097,z-.11,w+.37,.14,.34)
      box(stone,x,y+h*.5+.134,z-.08,w+.27,.16,.235)
      for(let side of [-1,1])box(ledger,x+side*(w*.5+.092),y,z-.07,.122,h+.08,.171)
    }
    if(warm&&rnd()<.67){
      const fraction=r(.095,.47)
      box(0x62544a,x,y+h*(1-fraction)*.5,z-.105,w-.01,h*fraction,.011)
    }
  }
  function pitchedRoof(x,y,z,w,d,h,c=slate){
    const g=new T.BufferGeometry()
    const l=-w*.5-.24,b=w*.5+.24,u=-.32,v=d+.32
    const points=[l,0,u,b,0,u,0,h,u,l,0,v,b,0,v,0,h,v]
    g.setAttribute('position',new T.Float32BufferAttribute(points,3))
    g.setIndex([0,2,1,3,4,5,0,3,5,0,5,2,1,2,5,1,5,4]);g.computeVertexNormals()
    put(g,c,x,y,z,1,1,1)
    for(let s of [-1,1]){
      line(0x34302d,x+s*b,y,z-.32,x,y+h,z-.32,.212)
      for(let i=0;i<6;i++){
        const f=i/6
        box(c,x+s*b*(1-f),y+f*h+.037,z+d*.5,.095,.092,d+.73)
      }
      box(0x473c32,x+s*(w*.5+.154),y-.052,z+d*.5,.18,.242,d+.82)
    }
    box(0x524b42,x,y+h+.025,z+d*.5,.242,.186,d+.88)
  }
  // Brick industrial frontages, offices with arcaded verandahs, and
  // timber rowhouses behind the towpath.
  function frontage(x,z,w,floors,style,shop){
    const h=floors*floorHeight+.29,y=shore,f=y+h,bays=Math.max(3,Math.round(w/2.86))
    const body=style===0?pick([0xe0bc9d,0xd1a99c,0xc6bbab]):style===1?0xe0d0bb:0xbfb2a3
    const facade=style===0?1:2
    if(x===12.78||x===-2.4||x===-35||x===51.3||x===-68||x===70.4){
      sidewalk.push([x,z-.29,Math.min(6.65,w*.628),shop%4])
    }
    box(body,x,y+h/2,z+6,w,h,12,facade,style===0?1.99:1.69)
    // Return the fenestration around the corners, particularly along the bridge approach.
    if(x>49&&x<54||x<23&&x>6||x<-30&&x>-40){
      const side=x>49?-1:1
      const xx=x+side*(w*.5+.062)
      for(let i=0;i<4;i++)for(let j=0;j<floors;j++){
        const zz=z+1.53+i*2.88,yy=y+j*floorHeight+1.62
        box(0x34312c,xx,yy,zz,.16,2.38,1.56)
        if((i+j*2)%5===1)lit(0xecbb84,xx+side*.088,yy,zz,.095,2.11,1.32,.48)
        box(ledger,xx+side*.162,yy+.21,zz,.061,.084,1.32)
        box(iron,xx+side*.162,yy,zz,.061,2.18,.078)
        box(stone,xx+side*.156,yy-1.15,zz,.215,.183,1.92)
      }
      for(let j=1;j<floors+1;j++)box(ledger,xx,y+j*floorHeight+.137,z+6,.376,.199,12.4)
      for(let j=1;j<4;j++)box(ledger,xx,y+h*.5,z+j*2.88,.241,h,.285)
      rod(iron,xx+side*.215,y+h*.5,z+.22,.115,h)
    }
    box(0x85766a,x,y+.49,z-.07,w,.98,.17,5,1.94)
    for(let i=0;i<=floors;i++){
      let a=y+i*floorHeight
      box(style===2?wood:ledger,x,a+.17,z-.125,w+.22,.203,.345)
      if(i>0)box(style===0?smoke:stone,x,a+.024,z-.097,w+.28,.072,.4)
    }
    for(let k=0;k<bays;k++){
      const u=x-w/2+(k+.5)*w/bays
      if(style===0||style===1){
        const s=u-w/bays*.5
        box(style===1?stone:0xc29b78,s,y+h*.5,z-.197,.28,h,.442)
        box(ledger,s,f-.24,z-.229,.487,.34,.53)
      }
      for(let j=0;j<floors;j++){
        const a=y+1.75+j*floorHeight
        if(j===0&&k===Math.floor(bays/2)){
          const gw=w/bays*.84
          box(iron,u,y+1.28,z-.18,gw,2.52,.32)
          for(let b=-2;b<3;b++)box(0xab886a,u+b*gw/5,y+1.24,z-.35,gw/5-.03,2.32,.13,3,1.15)
          box(smoke,u,y+1.17,z-.46,gw,.092,.09)
        }else{
          pane(u,a,z-.12,style===2?1.14:1.53,j===0?2.32:1.94,style,style===0?.16:.49)
          if(style===0)arch(u,a+.67,z-.316,.826,.155)
          if(style===2&&j>0){
            for(const side of [-1,1])box(0x514532,u+side*.796,a,z-.18,.335,1.92,.135)
          }
        }
        if(style===1){
          box(0x877a6b,u-w/bays*.5,a,z-1.16,.226,3.1,.286)
          arch(u,a+.116,z-1.165,w/bays*.49,.164)
          box(0xc6b39d,u,a-1.43,z-.63,w/bays+.055,.179,1.47)
          if(j>0){
            box(iron,u,a-.44,z-1.331,w/bays,.058,.061)
            for(let g=0;g<8;g++)box(0x4b4337,u-w/bays*.43+g*w/bays*.124,a-.93,z-1.324,.046,.95,.038)
          }
        }
      }
    }
    if(style===1){
      box(stone,x+w*.5,y+h*.5,z-1.17,.32,h,.28)
      box(ledger,x,f-.04,z-.61,w+.47,.26,1.77)
      box(0xdfdacd,x,f+.296,z-.73,w+.43,.107,1.98)
      for(const sign of [-1,1])box(0xc2b7a3,x+sign*(w*.5-.22),f+.46,z-1.36,.45,.81,.43)
    }else if(style===2){
      for(const sign of [-1,1]){
        const u=x+sign*w*.25
        pitchedRoof(u,f+.017,z,w*.515,12,1.81,pick([slate,0x494d51,tile]))
        rod(iron,u,f+2.72,z+3,.074,2.75)
      }
      for(let j=1;j<floors;j++){
        const a=y+j*floorHeight+.15
        box(wood,x,a,z-.561,w,.24,1.05)
        box(iron,x,a+.849,z-1.07,w,.066,.066)
        for(let i=0;i<Math.floor(w/.41);i++)box(0x493e34,x+i*.41-w*.5,a+.47,z-1.066,.063,.84,.049)
      }
    }else{
      pitchedRoof(x,f,z,w,12,2.29)
      for(const s of [-1,1])for(let j=0;j<5;j++)box(ledger,x+s*(.5-j*.118)*w,f+.27+j*.45,z-.226,w*.13,.524,.412)
      box(ledger,x,f+2.68,z-.221,1.37,.22,.38)
      box(smoke,x,f+.83,z-.41,2.64,.67,.13)
      for(let j=-4;j<=4;j++)box(0x96826c,x+j*.275,f+.83,z-.5,.049,.66,.11)
    }
    if(shop!=null)sign(shop,x,y+3.244,z-(style===1?1.55:1.29),Math.min(w*.72,7.48),1.23)
    if(rnd()<.75){
      const px=x-w*.32
      box(0x876853,px,f+1.23,z+3,.998,3.41,.99,1,1.63)
      box(smoke,px,f+2.99,z+3,1.24,.24,1.17)
    }
    for(let s of [-1,1])rod(iron,x+s*w*.472,y+h*.5,z-.38,.062,h)
    for(let side of [-1,1])beacon(x+side*w*.40,y+2.25,z-(style===1?1.6:1.11),.135,.86)
  }
  function clockHouse(x,z){
    const y=shore,top=17.96
    box(0xd1ba98,x,(y+top)/2,z,6.44,top-y,6.11,2,1.86)
    for(const s of [-1,1])box(0xc3b69d,x+s*2.8,7.8,z-3.12,.56,21,.54)
    for(const yl of [7.61,12.94,13.36,17.86,18.23])box(stone,x,yl,z,7.29,.236,6.88)
    for(let i=-1;i<=1;i++){
      pane(x+i*1.54,9.9,z-3.152,.82,2.99,2,.84)
      arch(x+i*1.54,11.43,z-3.31,.5,.137)
    }
    const face=new T.CircleGeometry(1,34)
    put(face,0xffe9be,x,15.64,z-3.146,1.66,1.66,1,0,PI,0,4,-.87,1,16)
    for(let i of [-1,0,1])pane(x+i*1.47,3.16,z-3.22,.94,3.99,2,.52)
    sign(4,x,.64,z-3.27,4.77,.99)
    put(new T.TorusGeometry(1.72,.113,6,36),iron,x,15.64,z-3.169,1,1,1)
    for(let s of [-1,1])lit(0xd9a55a,x+s*2.044,15.61,z-3.134,.18,2.99,.065,.81)
    for(let side of [-1,1]){
      const u=x+side*3.1
      for(let k=0;k<16;k++)box(ledger,u,.7+k*.451,z-3.209,.497,.346,.336)
      for(let k=0;k<5;k++){
        const cy=k*3.73+.28
        box(ledger,x+side*3.247,cy,z,.272,.2,6.42)
        for(let j=0;j<2;j++){
          const zz=z+(j-.5)*2.099
          box(iron,x+side*3.291,cy+1.61,zz,.276,2.488,1.328)
          lit(k%2?0xcca368:0x545054,x+side*3.449,cy+1.61,zz,.082,2.159,1.035,k%2?.43:.012)
          box(iron,x+side*3.511,cy+1.61,zz,.059,2.196,.091)
          box(iron,x+side*3.511,cy+2.107,zz,.061,.088,1.063)
        }
      }
    }
    for(let j=0;j<16;j++){
      const px=x+(j-7.5)*.44
      box(ledger,px,17.679,z-3.29,.283,.248,.336)
      box(stone,px,7.34,z-3.29,.252,.329,.386)
    }
    box(0x44372e,x,19.6,z,4.6,2.8,4.76)
    for(let i=0;i<8;i++){
      const a=TAU*i/8
      rod(stone,x+2.94*Math.cos(a),19.59,z+2.94*Math.sin(a),.173,2.68)
    }
    for(let i of [-1,1])lit(0xffdb9b,x+i*1.12,19.56,z-2.41,1.52,2.25,.19,1.24)
    rod(0xb6a78b,x,21,z,3.49,.59)
    put(dome,0x506d64,x,21.12,z,3.24,3.81,3.24)
    for(let j=0;j<14;j++){
      const a=TAU*j/14,dx=Math.cos(a)*3.3,dz=Math.sin(a)*3.3
      for(let i=0;i<6;i++){
        const t=i*PI/12,b=t+PI/12
        line(0x5d776e,x+dx*Math.cos(t),21.16+3.8*Math.sin(t),z+dz*Math.cos(t),x+dx*Math.cos(b),21.16+3.8*Math.sin(b),z+dz*Math.cos(b),.078)
      }
    }
    rod(iron,x,26.55,z,.09,3.68);ball(bronze,x,25.39,z,.36,.45,.36)
  }
  function waterTank(x,y,z){
    for(let k=0;k<4;k++){
      const q=TAU*k/4,dx=Math.cos(q)*1.67,dz=Math.sin(q)*1.67
      line(iron,x+dx,y,z+dz,x+dx*.71,y+4.11,z+dz*.71,.132)
      line(iron,x+dx,y+.13,z+dz,x-dz*.71,y+3.71,z+dx*.71,.055)
    }
    rod(wood,x,y+5.3,z,1.68,3.11)
    for(let k=0;k<4;k++)rod(iron,x,y+3.86+k*.93,z,1.77,.12)
    put(new T.ConeGeometry(2,1.2,12),slate,x,y+7.41,z,1,1,1)
  }
  function blocks(){
    // A real gap at the bridge allows the road and the second row to recede.
    const row=[[-88,22,3,0,3],[-68,17,4,1,2],[-51,16,3,2,4],[-35,15,3,0,6],
      [-17.3,19.5,3,1,5],[-2.4,9.7,2,2,7],[12.78,17.7,3,0,0],[51.3,17.4,4,0,1],[70.4,19.6,3,2,2],[90,18.7,3,1,4]]
    for(const [x,w,n,type,shop] of row)frontage(x,r(78.4,81.2),w,n,type,shop)
    frontageDetails({put,box,rod,line,cable,shore,sidewalk,cube})
    clockHouse(-23.16,80.45)
    waterTank(-51.12,8.42,82.5);waterTank(48.31,12.4,86.7)
    skyline({put,box,rod,lit,line,cable,ball,arch,dome,waterTank,shore})
    for(let j=0;j<31;j++){
      const x=j*6.53-98,h=7+Math.floor(rnd()*4)*2.53,z=r(110,119)
      box(pick([0x8d8171,0x756662,0x887060,0x716966]),x,h/2-3,z,6.59,h,8,2)
      for(let a=1;a<h/3;a++)for(let b=-1;b<=1;b++)box(0x31353b,x+b*1.91,a*3-2.4,z-4.06,1.11,1.84,.12)
      box(0x6f675a,x,h-2.99,z,6.91,.294,8.45)
    }
    for(const [x,z,h] of [[-82,93,25],[-33,94,18.4],[19.68,88,22.6],[76,96,26]]){
      put(new T.CylinderGeometry(.71,1.57,h,11),0xc4b399,x,h*.5-2,z,1,1,1,0,0,0,1,0,2.03)
      for(let j=0;j<3;j++)rod(iron,x,h-2-j*.61,z,.83,.12)
    }
    for(let j=0;j<5;j++){
      const x=-73+j*32
      cable(x,10.82,78,x+32,11.24,78,1.53,.033)
    }
  }
  // The 1920s New Garbage Bridge was a three-span reinforced-concrete
  // cantilever bridge. Its game span is shortened along with the canal.
  function bridge(){
    const x=32,deck=-1.05,span=farQuay-nearQuay,cz=(farQuay+nearQuay)*.5
    box(0xa5a18f,x,deck-.27,cz,15.72,.54,span+3,5,1.32)
    box(0x534f48,x,deck+.04,cz,11.62,.09,span+2)
    // Carry the abutments back to the banks instead of ending in midair.
    for(const s of [-1,1]){
      const z=s<0?nearQuay-4.3:farQuay+4.3
      box(0x726859,x,deck-1.68,z,15.907,3.36,8.44,5,1.6)
      box(0x5b5651,x,deck+.04,z,11.61,.089,8.39)
      for(const k of [-1,1]){
        box(0x99856f,x+k*7.62,deck+.436,z,.512,1.05,8.49,2,1.58)
        box(0xb8a085,x+k*7.62,deck+1.047,z,.6,.198,8.52)
      }
    }
    for(const side of [-1,1]){
      const u=x+7.68*side
      box(stone,x+6.89*side,deck+.11,cz,2.02,.22,span+2)
      for(const z of [nearQuay,nearQuay+10.8,farQuay-10.8,farQuay]){
        box(0x79715f,x,tide+.2,z,15.89,1.12,1.89,2,2.05)
        for(let j=-3;j<=3;j++){
          box(stone,x+j*2.39,-3.01,z,1.16,3.26,1.16,2,1.75)
          box(ledger,x+j*2.39,-2.32,z,1.43,.41,1.52)
        }
        box(stone,x,-1.89,z,15.67,.53,2.318)
        const px=u+side*.229
        for(let d of [-1,1]){
          const len=z===nearQuay||z===farQuay?2.8:6.37
          line(ledger,px,deck-1.84,z+d*.55,px,deck-.55,z+d*len,.35)
          line(ledger,u,deck-1.95,z+d*.61,u,deck-.65,z+d*2.65,.25)
          box(stone,u,deck+.83,z+d*.641,.39,1.41,.285)
        }
        box(ledger,u,deck+.826,z,.629,1.501,1.06)
        box(pale,u,deck+1.64,z,.885,.202,1.36)
        lampPost(u,z,deck+1.69,2.66)
      }
      box(ledger,u,deck-.62,cz,.45,.48,span+2)
      box(stone,u,deck-.48,cz,.52,.19,span+2)
      for(let j=0;j<=60;j++){
        const z=nearQuay+j*span/60
        if(j%5===0){
          box(stone,u,deck+.755,z,.38,1.12,.442)
          box(ledger,u,deck+1.325,z,.451,.147,.549)
        }else box(iron,u,deck+.7,z,.055,.988,.055)
      }
      for(const f of [1.238,.381,1.093])box(iron,u,deck+f,cz,.087,.081,span)
      // Traces of the double overhead line and boundary barricades.
      for(const z of [nearQuay,cz,farQuay]){
        rod(iron,x+side*5.87,deck+2.97,z,.107,5.95)
        line(iron,x+side*5.87,deck+4.48,z,x+side*3.2,deck+5.68,z,.061)
        box(iron,x+side*3.76,deck+5.69,z,4.15,.074,.062)
      }
      for(let j=0;j<2;j++)cable(x+side*1.89,deck+5.69,nearQuay+j*span*.5,x+side*1.89,deck+5.69,nearQuay+(j+1)*span*.5,.31,.024)
    }
    for(let i=0;i<6;i++){
      for(let s of [-1,1])line(0x9e7755,x-5.25+1.71*i-.485,deck+.13,61+s*.48,x-5.25+1.71*i+.485,deck+1.375,61-s*.48,.136)
    }
    box(wood,x,deck+1.02,61,12,.177,.171)
    for(let j=0;j<4;j++){
      const z=j%2===0?73.32:74.1
      for(let k=0;k<13-j;k++)ball(0x85755a,x-4+j*.318+k*.73,deck+j*.251+.168,z,.46,.204,.31)
    }
    commit(bank)
  }
  function cargo(x,y,z,w=.944,h=.791,d=.86){
    box(0xf1d7b7,x,y+h*.5,z,w,h,d,3,1.14)
    for(const s of [-1,1]){
      box(wood,x+w*s*.39,y+.5*h,z-.5*d,.083,h,.1)
      box(wood,x,y+h*.5+s*h*.414,z-.5*d,w,.074,.071)
      box(iron,x+s*w*.224,y+.5*h,z,.042,h+.026,d+.027)
    }
    line(wood,x-.37*w,y+.121,z-d*.5-.041,x+.37*w,y+h-.1,z-d*.5-.041,.068)
  }
  const watchers=[]
  function crowd(x,z,k){
    // Preserve the dock generator's seed and addresses. These figures now
    // share the walkers' two animated batches, including in the mirror pass.
    const n=rnd(),height=r(1.49,1.78)
    const c=pick([0x282825,0x413c39,0x2e3538,0x725446,0x625945,0x453d39,0x555961])
    // Separate neighbours on the pavement without consuming random numbers
    // used by other buildings or shifting the crowd out into the water.
    for(let i=0;i<70;i++){
      const a=i*2.39996+k, d=.244*Math.sqrt(i)
      const px=x+d*Math.cos(a),pz=Math.min(73.95,Math.max(72.53,z+d*Math.sin(a)))
      if(px>23&&px<41||Math.abs(px-Math.round(px/10)*10)<.28)continue
      if(watchers.some(o=>(o.x-px)**2+(o.z-pz)**2<.563**2))continue
      x=px;z=pz;break
    }
    watchers.push({x,z,k,n,height,c})
  }
  function derrick(x,z,y,flip){
    const a=x+flip*.14, b=x+flip*4.71
    const high=y+7.42
    for(const s of [-1,1]){
      box(wood,a+s*.29,y+4.09,z,.22,8.18,.247)
      line(wood,a+s*1.48,y,z+1.45,a+s*.29,y+3.94,z,.183)
      line(wood,a+s*1.4,y,z-1.13,a+s*.29,y+3.36,z,.157)
    }
    box(iron,x,high+.7,z,1.07,.25,.38)
    line(0xa07b54,x,y+1.95,z,b,y+6.52,z-3.38,.244)
    for(let j=0;j<2;j++){
      line(iron,a,high+.61-j*.16,z,b,y+6.52,z-3.39,.049)
      line(iron,x,high+.65,z,x-flip*2.51,y+.084,z+2.68-j*4.28,.045)
    }
    ball(iron,b,y+6.52,z-3.39,.244,.259,.105)
    line(iron,b,y+6.44,z-3.4,b,y+2.91,z-3.4,.041)
    box(iron,b,y+2.83,z-3.4,.211,.33,.188)
    put(new T.TorusGeometry(.157,.029,5,10,PI*1.48),bronze,b,y+2.59,z-3.4,1,1,1,0,0,1.1)
    put(tube,iron,x,y+.77,z-.53,.37,.831,.37,0,0,PI/2)
  }
  function pier(x,z,len,depth,n){
    const y=shore-.43
    if(z<35){
      const k=x<0?1:-1
      for(let j=0;j<4;j++){
        put(coil,0x866848,x+k*len*.342,y+.047+j*.055,z-.79,.94+j*.023,.78,.92,-PI*.5,0,j*.62)
      }
      for(let j=0;j<4;j++){
        const px=x+(j%2-.5)*.74+k*.71,pz=z+Math.floor(j/2)*.68-.417
        put(tube,0xb48c60,px,y+.452,pz,.317,.91,.317,0,0,0,3,0,1.41)
        rod(0x634428,px,y+.911,pz,.304,.023)
        for(let h of [.085,.36,.79,.918])rod(0x332e28,px,y+h,pz,.331,.041)
        rod(0x483527,px+.144,y+.937,pz-.082,.052,.019)
      }
      cable(x+k*len*.48,y+.218,z-depth*.5+.16,x+k*len*.48,y+.218,z+depth*.5-.16,.238,.043,0xa3885f)
      const px=x-k*len*.406
      box(0xb1a391,px,y+.551,z+.15,.38,1.102,.38,3,1.25)
      box(0x28231d,px,y+1.076,z+.15,.48,.141,.48)
      for(const i of [-1,1])for(const j of [-1,1])rod(iron,px+i*.187,y+1.364,z+.15+j*.187,.021,.527)
      rod(bronze,px,y+1.197,z+.15,.171,.126)
      rod(iron,px,y+1.694,z+.15,.147,.123)
      rod(iron,px,y+.933,z+.15,.29,.062)
      beacon(px,y+1.38,z+.15,.153,1.28)
      box(0x242322,px,y+1.608,z+.15,.496,.098,.496)
      put(new T.CylinderGeometry(.078,.359,.146,4),0x34332c,px,y+1.704,z+.15,1,1,1,0,PI/4)
      ball(bronze,px,y+1.824,z+.15,.056,.092,.056)
    }
    for(let j=0;j<Math.floor(len/.24);j++){
      const u=x-len*.5+.12+.24*j
      box(0xcfae85,u,y-.091,z,.227,.18,depth,3,r(.94,1.47))
    }
    box(wood,x,y-.269,z,len,.24,depth-.44)
    for(let i of [-1,1])for(let j=0;j<=n;j++){
      const u=x-len*.48+len*.96*j/n,v=z+i*(depth*.5-.16)
      rod(0x4e4132,u,-4,v,.163,3.32)
      rod(iron,u,-2.49,v,.177,.105)
      rod(smoke,u,-4.51,v,.179,.59)
      if(i===-1&&j%2===0)put(tire,0x242626,u,y-.69,v-.234,1,1,1)
    }
    if(n>4){
      derrick(x-len*.26,z,y,rnd()>.5?1:-1)
      for(let j=0;j<3;j++)for(let i=0;i<3-j;i++){
        cargo(x+len*.21+i+j*.276,y+.8*j,z-.714)
        for(let s=0;s<3;s++)ball(0xab966f,x-len*.13+i*.75,y+.28*j+.11,z+.522+s*.42,.411,.168,.246)
      }
    }
  }
  const tire=new T.TorusGeometry(.317,.103,7,13)
  const coil=new T.TorusGeometry(.483,.041,5,23)
  function banks(){
    // Slipway, water stains and parallel courses of masonry.
    box(0x817a68,0,tide-.018,nearQuay-3.41,280,3.89,6.96,5)
    box(0x736855,0,tide-.035,farQuay+18,280,4.79,36,5)
    for(let j=0;j<90;j++){
      const x=(j-45)*2.5
      box(0xb5aa90,x,shore-1.19,farQuay-.087,2.45,2.39,.261,5,r(1.,1.54))
      box(0x907e66,x,shore-.093,farQuay-.15,2.49,.195,.434)
      box(0x524c39,x,tide+.19,farQuay-.23,2.5,r(.39,.81),.102,2,.84)
      if(j%2===0){
        rod(iron,x,shore+.162,farQuay+.24,.126,.32)
        rod(iron,x,shore+.311,farQuay+.24,.172,.12)
      }
    }
    for(let x=-90;x<=90;x+=10){
      if(x>22&&x<42)continue
      lampPost(x,farQuay+.51)
      if(rnd()>.44)for(let i=0;i<3;i++)cargo(x+1+i*.33,shore,74+i*.79)
    }
    for(let i=0;i<96;i++){
      const x=pick([-71,-36,-6,8,11,16,20,47,55,62])+r(-5.76,5.76)
      if(x>23&&x<41||Math.abs(x)%10<.38)continue
      crowd(x,r(72.54,74),i)
    }
    for(let x=-85;x<99;x+=21){
      if(x>22&&x<42)continue
      rod(wood,x,.85,75.34,.116,6.57)
      box(iron,x,3.95,75.34,2.09,.14,.132)
      for(let j=-1;j<=1;j++){
        rod(0x8e978b,x+j*.876,4.15,75.34,.096,.32)
        cable(x+j*.226,4.22,75.33+j*.16,x+21+j*.226,4.22,75.33+j*.16,.834+j*.21,.029)
      }
    }
    // Coal-yard canopy against the side frontage. The west quay stays clear.
    for(let i=0;i<6;i++){
      const xx=-20.1+i*.91
      for(let k=0;k<2;k++)rod(0x342b24,xx,shore+1.26,75.3+k*1.51,.059,2.52)
      put(cube,i%2?0x444435:0x686149,xx,shore+2.47,76.04,.915,.106,2.26,-.165)
      box(0x463b2e,xx,shore+2.16,74.93,.916,.285,.077)
    }
    for(let k=0;k<26;k++){
      const x=-53+rnd()*8,z=74.82+rnd()*1.4
      put(coal,0x2d2c2a,x,shore+.11,z,.82,.67+1.26*rnd(),1,0,r(0,6),0)
    }
    pier(-67,69,15,6.09,5);pier(-31.52,69.4,16.44,5.56,7)
    pier(-9.36,70.1,7.19,3.91,4);pier(11.8,69.7,14.36,4.88,5)
    pier(53.31,69.2,17.42,6.01,7)
    // A little loading platform under the observer; keep open water in the centre.
    pier(-14.71,29.2,6.97,4.46,3)
    pier(10.82,29.8,7.73,5.68,4)
    for(let i=0;i<4;i++)cargo(8.9+i*.97,shore-.43,31.2)
    for(let x=-65;x<=85;x+=3.1){
      rod(0x51412f,x,-3.86,27.46,.134,2.74)
      rod(iron,x,-2.757,27.46,.16,.086)
    }
    commit(bank)
  }
  const coal=new T.DodecahedronGeometry(1,0)
  function hull(x,z,len,width,h,c){
    const pts=[],idx=[],uv=[]
    const rings=[[-.16,.55],[.04,.77],[h*.475,.933],[h*.88,.995],[h,1]]
    const n=26
    for(let i=0;i<=n;i++){
      const u=i/n,s=2*u-1,k=Math.pow(Math.abs(s),3.2),bow=s>0?.24:.12
      for(const [y,f] of rings)for(const a of [-1,1]){
        pts.push(x+s*len*.5*(.965+.035*f),tide+y+k*bow,z+a*width*.5*(1-k*.7)*f)
        uv.push(i/8,y/1.9)
      }
    }
    for(let j=0;j<n;j++){
      const p=j*10
      for(let k=0;k<4;k++)for(let a of [0,1]){
        const i=p+k*2+a;idx.push(i,i+10,i+2,i+2,i+10,i+12)
      }
      idx.push(p+8,p+9,p+18,p+9,p+19,p+18)
    }
    for(let p of [0,n*10])for(let i=0;i<4;i++){
      const j=p+i*2;idx.push(j,j+1,j+3,j,j+3,j+2)
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals()
    put(g,c,0,0,0,1,1,1)
    for(let s of [-1,1])for(let i=0;i<n;i++){
      const a=i/n*2-1,b=a+2/n
      const u=Math.pow(Math.abs(a),3.2),v=Math.pow(Math.abs(b),3.2)
      for(let k of [.503,1]){
        const y=tide+h*k,thick=k===1?.088:.059
        line(k===1?0xa57d46:0x392e28,x+a*len*.5,y+u*(a>0?.24:.12),z+s*width*.5*(1-u*.7),x+b*len*.5,y+v*(b>0?.24:.12),z+s*width*.5*(1-v*.7),thick)
      }
    }
  }
  function sampan(x,z,L=11,w=2.93){
    const h=.688,y=tide+h
    hull(x,z,L,w,h,pick([0x54412f,0x644532,0x2b3c42]))
    const cabin=x-.07*L
    // Bent bamboo hoops carry tarred matting, leaving the ends open.
    const c=pick([0xb39f7c,0x897d64,0x95977c])
    const g=new T.CylinderGeometry(1,1,.483*L,14,1,true,0,PI)
    g.rotateZ(PI/2)
    put(g,c,cabin,y,z,1,1.13,w*.412,0,0,0,2,0,1.94)
    for(let j=0;j<8;j++){
      const u=cabin-.239*L+j*.068*L
      for(let i=0;i<10;i++){
        const a=i*PI/10,b=a+PI/10
        line(0xa18255,u,y+1.16*Math.sin(a),z+w*.416*Math.cos(a),u,y+1.16*Math.sin(b),z+w*.416*Math.cos(b),.046)
      }
    }
    const mast=x+L*.242
    rod(wood,mast,y+2.37,z,.063,5.16)
    beacon(mast,y+2.75,z-.146,.105,1.18)
    line(wood,mast-1.35,y+3.36,z,mast+1.62,y+3.59,z,.091)
    for(let s of [-1,1]){
      line(iron,mast,y+4.86,z,x+s*L*.398,y+.27,z,.025)
      for(let i=0;i<3;i++)ball(0x9c885d,x+L*.288+i*.28,y+.17,z+s*.316,.338,.253,.262)
    }
    // Weathered rope fenders, short cabin doors and a furled cloth on the yard.
    const veil=0xc5b99d
    for(let k=0;k<6;k++)box(veil,mast-1.04+k*.435,y+3.376+.037*k,z,.485,.13+Math.sin(k*2.72)*.051,.14,2,1.45)
    for(let side of [-1,1]){
      const baseZ=z+w*.405*side
      line(wood,x-.19*L,y+.12,baseZ,x+.11*L,y+.12,baseZ,.11)
      for(let i=0;i<3;i++){
        const a=x+.18*L+i*.63
        rod(wood,a,y+.161,baseZ-.06*side,.047,.34)
        line(iron,a,y+.28,baseZ-.06*side,a+.63,y+.28,baseZ-.06*side,.039)
      }
      for(const k of [-1,1])line(iron,x+L*.42*k,y+.1,z,x+L*.325*k,y+.19,baseZ,.093)
    }
    for(let j=0;j<3;j++)box(0xa88669,cabin-L*.247,y+.11+j*.187,z-.29,.09,.142,w*(.52-.12*j),3,1.5)
    for(let j=0;j<3;j++)rod(0x806136,x+L*.33,y+.135,z-.38+j*.36,.157,.293)
    line(wood,x-L*.41,y+.547,z,x-L*.612,tide,z+w*.53,.075)
    put(tire,iron,x+1.09,y-.29,z-w*.49,.66,.66,.66)
    put(tire,iron,x-1.08,y-.29,z-w*.49,.66,.66,.66)
  }
  function tug(x,z){
    const y=tide+1.13
    hull(x,z,14,3.42,1.13,0x343d42)
    box(0xd2bc91,x-.38,y+.765,z,6.34,1.48,2.67,2,1.84)
    box(0x8d462d,x-.38,y+.235,z,6.44,.284,2.73)
    for(let k=0;k<6;k++){
      const u=x-2.98+k*1.01
      box(0x46372a,u,y+.973,z-1.352,.887,.771,.045)
      box(0x46372a,u,y+.973,z-1.412,.055,.68,.039)
      box(0x46372a,u,y+1.109,z-1.416,.741,.042,.039)
      if(k>=3){
        box(0x302721,u,y+2.21,z-1.135,.794,.79,.052)
        box(0x302721,u,y+2.22,z-1.207,.056,.68,.039)
      }
    }
    for(const side of [-1,1]){
      box(0xbda988,x-.38,y+1.412,z+1.41*side,6.62,.117,.122)
      for(let i=0;i<8;i++)rod(0x3c3d39,x-3.2+.92*i,y+.414,z+side*1.529,.021,.829)
      for(let j=0;j<2;j++)line(0x333a3b,x-3.38,y+.37+j*.402,z+side*1.528,x+3.21,y+.37+j*.402,z+side*1.528,.041)
      for(let i=0;i<5;i++)rod(0x483e32,x-3.62,y+.35+i*.26,z+.702*side,.056,.264)
      for(let j=0;j<4;j++)box(wood,x-3.67,y+.48+j*.257,z,.046,.068,1.4)
      box(0xab6337,x+side*5.47,y+.331,z,.81,.47,1.1,3,1.7)
      for(let i=0;i<3;i++)rod(0x493f34,x+side*(4.01+.54*i),y+.23,z-.66,.202,.48)
    }
    box(0xc9ac79,x+1.22,y+2.742,z,3.09,.11,2.45)
    rod(iron,x-1.49,y+2.031,z,.461,.915)
    for(let a=0;a<3;a++)rod(0x332b27,x-1.49,y+3.04+a*.27,z,.389,.094)
    for(let s of [-1,1])put(new T.TorusGeometry(.348,.081,6,19),0xb65938,x+s*2.968,y+.79,z-1.496,1,1,1)
    box(0x5b453a,x-.39,y+1.56,z,6.71,.148,2.93)
    box(0x604c38,x+1.26,y+2.17,z,2.68,1.137,2.27)
    box(0x37302a,x+1.26,y+2.86,z,3.11,.202,2.64)
    for(let i=0;i<6;i++){
      const xx=x-2.98+i*1.01
      if(i>2)lit(0xf1b761,xx,y+2.22,z-1.161,.622,.612,.063,.74)
      if(i%3===0)box(0x2a353f,xx,y+.973,z-1.368,.692,.59,.041)
      else lit(0xf1b476,xx,y+.973,z-1.368,.692,.59,.041,.81)
      put(tire,iron,xx,y-.23,z-1.71,.62,.62,.62)
    }
    rod(iron,x-1.49,y+2.88,z,.346,2.74)
    rod(0xa45034,x-1.49,y+3.95,z,.362,.28)
    rod(0x292723,x-1.49,y+4.24,z,.39,.13)
    for(let s of [-1,1]){
      rod(iron,x+s*4.219,y+2.572,z,.056,5.14)
      beacon(x+s*4.219,y+4.83,z,.085,.78)
      line(iron,x+s*4.219,y+5.11,z,x+s*6.38,y+.246,z,.029)
      for(let i=0;i<4;i++)rod(iron,x+s*3.061,y+.41,z-.216-i*.347,.021,.809)
    }
    cable(x-4.22,y+4.91,z,x+4.22,y+4.91,z,.71,.025)
  }
  const flotilla=[]
  function launch(draw,x,z,L,w,moving=false){
    const pivot=new T.Group(),deck=new T.Group()
    pivot.name=moving?'拖轮 · 顺流':'系泊船'
    deck.position.set(-x,-tide,-z);pivot.position.set(x,tide,z)
    craft.add(pivot);pivot.add(deck)
    draw(x,z,L,w);commit(deck);halos(deck)
    if(draw===tug)vapour(deck,uniforms,[[x-1.49,tide+5.398,z,.865]],true)
    flotilla.push({pivot,x,z,moving,phase:x*.479+z*.384})
  }
  function boats(){
    launch(sampan,-16.42,63.66,11.23,3.18);launch(sampan,-38.23,61.48,13.81,3.5)
    launch(sampan,10.55,62,12.43,3.4);launch(sampan,57.77,64.8,11.38,2.82)
    launch(sampan,-5.26,35.13,10.53,2.74);launch(sampan,14.48,34.64,8.41,2.59)
    launch(tug,-1.05,54.16,14,3.42,true)
    launch(tug,-65,63.5)
  }
  function halos(parent=bank){
    const vertex=[],sizes=[]
    for(let [x,y,z,scale] of glows){vertex.push(x,y,z-.175);sizes.push(scale)}
    glows.length=0
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(vertex,3));g.setAttribute('flare',new T.Float32BufferAttribute(sizes,1))
    const mat=new T.ShaderMaterial({uniforms,transparent:true,blending:T.AdditiveBlending,depthWrite:false,
      vertexShader:`attribute float flare;uniform float uNight;varying float bright;
        void main(){vec4 v=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;
        gl_PointSize=clamp(640.*flare*projectionMatrix[1][1]/max(-v.z,.4),1.,190.);bright=mix(.012,.265,uNight);}`,
      fragmentShader:`varying float bright;void main(){float r=length(gl_PointCoord*2.-1.);
        float a=(exp(-r*6.)+.12*exp(-r*3.))*(1.-smoothstep(.71,1.,r));
        gl_FragColor=vec4(2.87,1.1,.25,a*bright);}`})
    const sprites=new T.Points(g,mat);sprites.renderOrder=3;parent.add(sprites)
  }
  const mills=new T.Group()
  mills.name='闸北 · 远处工场';scene.add(mills)
  const stackPositions=northernWorks({put,box,rod,line,cable,waterTank})
  commit(mills);vapour(mills,uniforms,stackPositions)
  blocks();commit(bank)
  bridge();banks();halos();boats()
  const walk=walkers(bank,shore,watchers)
  const shock=scene.userData.shock,reset=scene.userData.resetRoom
  scene.userData.shock=(p,w=1)=>{
    shock?.(p,w)
    walk.shock(uniforms.uClock.value,p,w)
  }
  scene.userData.resetRoom=()=>{reset?.();walk.reset()}
  vapour(bank,uniforms,[[19.68,20.74,88,1.78],[-33,16.52,94,1.37],[-82,23.15,93,2.4]])
  const water=creekWater(scene,root,bank,uniforms,tide,mirrorLevels)
  const sight=new V()
  let previous=-1
  return (t,night,cam,quality,renderer,camera)=>{
    if(camera)camera.getWorldDirection(sight)
    // Bound either half-space using the actual view cone, including the
    // corner rays on ultrawide displays and while aiming down the sights.
    const extent=camera?Math.hypot(1/camera.projectionMatrix.elements[0],1/camera.projectionMatrix.elements[5]):2
    const cone=extent/Math.sqrt(1+extent*extent)+.014
    root.visible=!camera||sight.z>-cone
    mills.visible=!camera||sight.z<cone
    uniforms.bankShift.value.copy(root.position)
    uniforms.uNight.value=night?1:0;uniforms.uClock.value=t
    const gap=root.position.z+nearQuay-cam.z
    const level=quality==='low'?(gap>30?0:1):quality==='auto'&&gap>19?1:2
    if(level!==previous){
      for(const d of detailLevels){
        d.main=level===2?d.full:level===1?d.mid:d.near
        d.g.setDrawRange(0,d.main)
      }
      previous=level
    }
    if(!renderer||!root.visible)return
    walk(t,night)
    // The tug coasts east then stops short of the bridge. The remaining
    // vessels pitch and roll on separate phases against their moorings.
    for(const {pivot,x,z,moving,phase} of flotilla){
      const a=t*1.41+phase,b=t*.757+phase*1.9
      const dx=moving?11.87*Math.tanh((t-5.8)*.092):0
      pivot.position.set(x+dx+.072*Math.sin(b),tide+.046*Math.sin(a)+.027*Math.sin(b),z+.059*Math.cos(b))
      pivot.rotation.set(.021*Math.sin(a-.7),.011*Math.cos(b),.009*Math.sin(a*.847))
      if(moving)uniforms.tugOffset.value.set(pivot.position.x,pivot.position.z,1.-(dx/11.87)**2)
    }
    water(t,night,quality,renderer,camera)
  }
}

