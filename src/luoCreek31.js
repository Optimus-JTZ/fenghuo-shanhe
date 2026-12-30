import * as T from '../vendor/three.module.js'
import {prop19} from './set19.js'
const {PI,sin,cos,abs,min,max,hypot}=Math,H=PI/2
const wood=0x805737,rush=0x947145,iron=0x584f41,brass=0x987848
const water=-1.883
function moor(k){
  const {site,art,draw,box,rod}=k
  const model=prop19('basketboat31')
  const hull=new T.InstancedMesh(model.g,model.mat,4)
  hull.name='羅店 · 西河浜 · 小划子'
  hull.receiveShadow=hull.castShadow=true
  site.root.add(hull)
  const t=new T.Object3D()
  // The four outer slots face opposite ways. Two other, shallow
  // channels already contain the evacuation skiffs. Never fill a ferry
  // lane with collision geometry, even below the visible waterline.
  for(const s of [-1,1])for(const side of [-1,1]){
    const x=s*(side<0?21.315:25.941),z=.221*s*side
    const angle=(s===1?PI:0)+.134*side
    const scale=side===1?.977:.919
    const y=water-.185*scale
    t.position.set(x,y,z);t.rotation.set(0,angle,0);t.scale.setScalar(scale);t.updateMatrix()
    const i=art.rafts.length
    hull.setMatrixAt(i,t.matrix)
    hull.setColorAt(i,new T.Color(side<0?0xe6c5a3:0xbac9c8))
    art.rafts.push({x,y,z,scale,angle,hull,i,box:model.g.boundingBox.clone().applyMatrix4(t.matrix)})
    for(const b of [-1,1]){
      const X=s*(side<0?22.14:24.85),Z=3.559*b
      const x0=x+b*.254*side,z0=z+b*scale*2.119
      let last=[x0,y+.529*scale,z0]
      for(let j=1;j<=9;j++){
        const f=j/9,next=[x0+(X-x0)*f,y+.529*scale+(-.617-y-.529*scale)*f-f*(1-f)*.614,z0+(Z-z0)*f]
        rod(null,last,next,.016,'oak',rush);last=next
      }
      for(let j=0;j<4;j++)draw(null,'rim','oak',X,-.606+j*.034,Z,.18,.18,.18,0xb9915d,H)
    }
  }
  hull.computeBoundingSphere()
  // Small wave crests at the hull and stone abutments. Keep the original
  // animated river surface and the real pier depth beneath these lines.
  const foam=new T.ShaderMaterial({
    vertexShader:`varying vec3 p;void main(){p=position;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 p;uniform float phase;
      void main(){
        vec2 v=vec2(abs(p.x),p.z);
        float f=min(abs(v.x-21.315),abs(v.x-25.941));
        float d=abs(length(vec2(f,.251*v.y))-.617);
        float shoal=abs(3.902-abs(v.y));
        float beam=min(abs(v.x-9.683),abs(v.x-14.023));
        float fall=min(d,min(shoal,beam));
        float n=sin(phase*.922+v.y*4.03+v.x*.818)+cos(phase+v.x*8.031-v.y*1.355);
        float wave=sin(fall*33.-phase*1.79+n*1.106);
        float flakes=smoothstep(-.56,.38,sin(v.x*16.42+v.y*10.11+phase)+.54*sin(v.x*31.282-v.y*17.6+phase*2.4));
        float amplitude=smoothstep(.91,1.,wave)*(1.-smoothstep(.0,.45,fall))*flakes;
        gl_FragColor=vec4(vec3(.41,.46,.39),.126*amplitude*(.757+.173*n));
      }`,
    uniforms:{phase:site.breeze27},transparent:true,depthWrite:false
  })
  const surf=new T.Mesh(new T.PlaneGeometry(62,7.893).rotateX(-H).translate(0,water+.009,0),foam)
  surf.name='河浜 · 纜邊波紋';site.root.add(surf)
}
function pole(k,x,z,Hgt,shade){
  const {item,draw,box,rod}=k
  const q=item('ferryPost31',x,.012,z,.194,Hgt,.192)
  draw(q,'tube','oak',x,Hgt*.5,z,.091,Hgt,.089,wood)
  for(const y of [.119,.415,Hgt-.597,Hgt-.079]){
    draw(q,'tube','zinc',x,y,z,.104,.062,.103,iron)
    draw(q,'tube','steel',x,y,z+.106,.018,.024,.019,brass,H)
  }
  box(q,'oak',x,Hgt-.345,z,.124,.129,.981,0x745035)
  for(const b of [-1,1]){
    const Z=z+.337*b
    rod(q,[x,Hgt-.682,z],[x,Hgt-.324,Z],.046,'steel',iron,true)
    draw(q,'tube','ceramic',x,Hgt-.219,Z,.059,.152,.057,0xb4ab90)
    for(let j=0;j<3;j++)draw(q,'rim','ceramic',x,Hgt-.249+.052*j,Z,.067,.064,.066,0xd7c49d,H)
  }
  if(shade){
    const X=x+.352*Math.sign(x),Y=Hgt-1.489
    rod(q,[x,Y+.479,z],[X,Y+.479,z],.062,'oak',wood,true)
    draw(q,'rim','steel',X,Y+.378,z,.126,.144,.129,brass)
    draw(q,'conic','steel',X,Y+.157,z,.156,.123,.158,iron)
    draw(q,'round','glass',X,Y,z,.129,.181,.129,0xdcb07a)
    draw(q,'round','shine',X,Y,z,.068,.102,.068,0xe48a44)
    draw(q,'tube','steel',X,Y-.175,z,.144,.137,.145,brass)
    // A half-black hood, echoing the signal sent from the west shore.
    for(let j=0;j<9;j++){
      const a=(j+.5)*PI/9
      box(q,'zinc',X+Math.sign(x)*.148*sin(a),Y,z+.154*cos(a),.057,.311,.022,iron,0,Math.sign(x)*a)
    }
  }
  return q
}
function lines(k,a,b,drop){
  const {item,draw,rod}=k
  const {X,Z}=a,dx=b.X-X,dz=b.Z-Z,h=a.H-.154
  const wire=item('signalLine31',X+dx*.5,h-drop*.5,Z+dz*.5,max(.02,abs(dx)),.033,max(.02,abs(dz)),
    'steel',null,.171,true)
  ;(a.carries27??=[]).push(wire);(b.carries27??=[]).push(wire)
  for(const s of [-1,1]){
    let start=[X,h,Z+s*.336]
    for(let j=1;j<=24;j++){
      const t=j/24,v=t*(1-t)
      const end=[X+t*dx,h+(b.H-a.H)*t-4*v*(drop+.053*s),Z+dz*t+.337*s+v*.113]
      rod(wire,start,end,.012,'wire',0x4e4741);start=end
    }
  }
  return wire
}
function handWinch(k,x,z){
  const {item,draw,box,rod}=k
  const q=item('leadReel31',x,.018,z,1.231,1.347,.963)
  for(const s of [-1,1]){
    const X=x+.439*s
    for(const a of [-1,1])rod(q,[X,.079,z+.389*a],[X,.971,z+a*.022],.092,'oak',wood,true)
    box(q,'oak',X,.095,z,.156,.123,.931,wood)
    draw(q,'tube','oak',x+s*.324,.82,z,.481,.063,.478,0x976d43,0,0,H)
    draw(q,'rim','zinc',x+s*.324,.82,z,.475,.475,.476,iron,0,H)
    for(let j=0;j<8;j++){
      const a=j*PI*.25
      rod(q,[x+s*.364,.816,z],[x+s*.364,.816+.454*sin(a),z+.454*cos(a)],.056,'oak',wood,true)
    }
  }
  draw(q,'tube','steel',x,.817,z,.077,1.213,.077,iron,0,0,H)
  for(let j=-9;j<=9;j++)draw(q,'rim','wire',x+j*.031,.819,z,.341,.346,.34,0x43352d,0,H)
  rod(q,[x-.554,.82,z],[x-.554,1.139,z+.191],.071,'steel',iron,true)
  draw(q,'tube','oak',x-.627,1.139,z+.191,.034,.152,.034,wood,0,0,H)
  return q
}
function repair(k,x,z,s){
  const {item,draw,box,rod,cargo,plate}=k
  const bench=item('wireBench31',x,.009,z,1.864,.851,.869)
  for(const b of [-1,1]){
    for(const d of [-1,1])box(bench,'oak',x+.827*b,.433,z+.321*d,.094,.831,.086,wood)
    box(bench,'oak',x+.827*b,.193,z,.086,.089,.791,0x6f5035)
  }
  for(let j=-2;j<=2;j++)box(bench,'oak',x,.797,z+.166*j,1.854,.108,.157,j%2?0x876343:0x765233)
  const tag=item('leadBox31',x,.86,z,1.489,.483,.518,'oak',bench,.47)
  cargo(tag,'shiftbook29',x-.49,.859,z+.113,.059)
  cargo(tag,'oilbox29',x-.028,.862,z-.11,.151,.779)
  for(let j=0;j<6;j++){
    const X=x+.448+j*.052
    draw(tag,'rim','zinc',X,1.046,z,.176,.179,.164,brass,0,H)
    draw(tag,'tube','wire',X,1.046,z,.14,.068,.14,iron,0,0,H)
  }
  plate(k,bench,'接線',x,.599,z+.368,s,.869)
}
export function creek31(k){
  const {art,set,mark,bank}=k
  moor(k)
  const south=pole(k,-3.842,4.591,4.187,true),north=pole(k,-3.832,-4.849,4.192,false)
  const first=lines(k,south,north,.81)
  const east=pole(k,3.862,4.927,4.824,true)
  const second=lines(k,south,east,.756)
  art.switches={north,south,east,first,second}
  handWinch(k,3.364,2.842)
  repair(k,-2.781,5.456,1)
  const deck=(key,x,z,a,s=1)=>set(key,x,z,a,s,0xffffff,0,true)
  deck('cases29',3.007,5.928,-.064,.86)
  deck('marline27',2.729,4.625,.314)
  deck('splice31',-3.341,2.1,H,.97)
  deck('eelcreel30',-2.793,-.691,-.218,.889)
  deck('ragfence30',3.286,-1.517,H,.912)
  deck('mendstool30',-3.191,-3.187,.07)
  deck('marline27',2.623,-4.106,.241,.902)
  set('seinerack30',-4.532,-12.852,-.122)
  set('quaybitts30',11.499,-4.977,.03,.874)
  set('eelcreel30',14.024,-5.138)
  set('supply27',-13.982,-10.213,H)
  set('fishyoke30',-12.266,-11.201,.216)
  set('caulking30',3.952,-13.62,.359)
  set('fishmonger30',-4.034,7.179,.017)
  set('traps28',12.991,9.051,.07)
  set('quaycapstan30',-13.748,11.644)
  set('cases29',13.859,12.048,.227)
  set('reedcoat30',5.743,-18.693,-.357,.901)
  set('rakes28',12.41,-22.162,.158)
  set('marline27',-11.237,-20.887,.161)
  set('casks27',-4.973,-14.804)
  set('windlass30',4.461,11.096,.169,.933)
  bank(-6.784,-14.743,true,3.811,.701,true)
  bank(6.647,-12.484,true,4.132,.723,true)
  bank(14.951,-11.886,true,3.389,.896,true)
  mark(3.446,3.471,2.057,4.119,28)
  mark(-5.176,-13.326,4.076,3.343,41)
  mark(-3.131,6.051,3.863,3.102,33)
}
