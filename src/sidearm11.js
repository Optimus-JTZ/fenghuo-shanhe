import * as T from '../vendor/three.module.js'
import {handRig11} from './bayonet11.js'

const {sin,cos,PI,exp,min,max}=Math
const ease=(x,a,b)=>T.MathUtils.smoothstep(x,a,b)
const pulse=(x,a,b,c,d)=>ease(x,a,b)*(1-ease(x,c,d))
const peak=(x,a,b,c)=>pulse(x,a,b,b,c)
const clamp=(x,a=-1,b=1)=>max(a,min(b,x))

// Stylized interwar broom-handle sidearm. The frame, rear bolt, hammer,
// magazine and both hands have separate pivots. The uninterrupted line
// at local y=0 runs through the tangent notch and front sight.
export function sidearm11(draw,handTemplate,armTemplate){
  const {group,part,box,rod,wire,bake,m,loft,V}=draw
  const root=group(),p=group(root),slide=group(p),hammer=group(p,0,-30,54)
  const mag=group(p,0,-63,-85),lanyard=group(p,0,-157,42)
  root.name='驳壳枪'
  p.name='pistolFrame';p.scale.setScalar(.001)
  slide.name='pistolBolt';hammer.name='ringHammer'
  mag.name='boxMagazine';lanyard.name='lanyard'
  const muzzle=group(p,0,-22,-225),port=group(p,0,-15,-56)
  muzzle.name='pistolMuzzle';port.name='pistolEjection'
  const right=handRig11(p,handTemplate,armTemplate)
  const left=handRig11(p,handTemplate,armTemplate,-1)
  function loop(parent,mat,r,t,x,y,z){
    const o=part(parent,mat,new T.TorusGeometry(r,t,9,38),x,y,z)
    o.rotation.y=PI/2;return o
  }
  function screw(parent,s,x,y,z,r,angle=.38){
    rod(parent,m.iron,[s*x,y,z],[s*(x+.94),y,z],r,r*.96,22)
    loop(parent,m.burnish,r*.91,.24,s*(x+1),y,z)
    box(parent,m.black,s*(x+1.22),y,z,.22,r*1.57,.96,.096).rotation.x=angle
    box(parent,m.burnish,s*(x+1.34),y-.49,z+.39,.12,r*1.49,.14,.024).rotation.x=angle
  }
  // A stepped, aged steel upper with a narrow worn rail and a deeply
  // shadowed opening. The rear lug moves without dragging the sight.
  box(p,m.iron,0,-30,-31,29,19,170,2.1)
  box(p,m.steel,0,-42,-32,31,8,165,1.07)
  box(p,m.steel,0,-21,-93,28,28,54,2.81)
  box(p,m.steel,0,-20,7,28,26,91,2.2)
  box(p,m.iron,0,-40,-82,32,10,62,1.25)
  box(p,m.iron,0,-52,-83,30,26,62,1.74)
  box(p,m.steel,0,-64,-83,31.4,3.4,62.8,.65)
  for(const s of [-1,1]){
    box(p,m.steel,s*12,-19,-51,4,18,34,.8)
    box(p,m.burnish,s*12,-10,-51,3.1,.84,32,.41)
  }
  box(p,m.black,0,-20,-52,19,11,32,.8)
  box(slide,m.burnish,0,-16.1,-51.8,18,10.1,32.5,1.8)
  box(slide,m.iron,-3,-10.99,-51.9,4.37,.96,28,.27)
  rod(slide,m.steel,[0,-19,20],[0,-19,63],9.7)
  box(slide,m.iron,0,-19,60,34,19.7,11,2.73)
  rod(slide,m.iron,[0,-19,64],[0,-19,70],7.34)
  rod(slide,m.burnish,[0,-19,69],[0,-19,70.14],5.22)
  rod(slide,m.black,[0,-19,70.1],[0,-19,70.29],3.71)
  rod(slide,m.steel,[0,-19,70.22],[0,-19,70.46],2.83)
  part(slide,m.burnish,new T.TorusGeometry(6.82,.36,7,36),0,-19,69.92)
  for(const s of [-1,1]){
    for(let i=0;i<9;i++){
      const y=-12.3-i*1.69
      box(slide,m.steel,s*16.97,y,60,1.12,.81,8.4,.37)
      box(slide,m.burnish,s*16.56,y,64.32,.77,.22,1.14,.07)
    }
    box(p,m.burnish,s*14.39,-28,-33,.55,.78,148,.32)
    box(p,m.black,s*15.36,-39,-30,.4,.6,155,.12)
    box(p,m.burnish,s*15.46,-40,-25,.42,.42,144,.13)
    box(p,m.iron,s*14.28,-17,-8,1,11,34,.48)
    box(p,m.iron,s*14.11,-21,-89,.77,14,37,.34)
    box(p,m.black,s*15.1,-52,-82,.66,15.9,51.6,.3)
    box(p,m.steel,s*15.54,-52,-82,.61,14.4,50.7,.29)
    for(let j=0;j<11;j++)box(p,m.iron,s*15.92,-52,-101+3.81*j,.19,5.18,.83).rotation.x=-.56
    screw(p,s,15,-41,32,3.81)
    screw(p,s,15,-38,13,2.16,-.42)
    screw(p,s,14.1,-20,42,2.13,.86)
    screw(p,s,15,-40,-44,2.67,.19)
  }
  // Raised rib along the top and a V-notch visible above the hammer.
  box(p,m.iron,0,-8.31,5,17.7,5.4,75,1.33)
  box(p,m.steel,0,-4.65,2,14.03,3.21,66,.96)
  part(p,m.scale,new T.PlaneGeometry(13,51),0,-2.936,2).rotation.x=-PI/2
  for(const s of [-1,1]){
    box(p,m.iron,s*7.12,-6.11,31,9.6,10.15,6.38,.67)
    box(p,m.burnish,s*7.03,-1.282,31,9.08,.63,5.62,.26)
    box(p,m.steel,s*2.69,-3.2,33.95,.81,5.41,.39,.127).rotation.z=-.262*s
    box(p,m.black,s*7.52,-6.62,34.24,6.66,5.15,.19,.064)
    box(p,m.iron,s*9.15,-5.52,-14,4.91,7.7,11,.66)
    for(let j=0;j<5;j++)box(p,m.burnish,s*11.63,-5.49,-18.31+j*2.14,.17,5.27,.34,.044)
    for(let j=0;j<5;j++)box(p,m.steel,s*(5.13+1.27*j),-6.62,34.35,.31,4.89,.37)
  }
  box(p,m.steel,0,-2.542,-14,22.2,1.85,10.61,.65)
  box(p,m.burnish,0,-6.43,34.34,3.3,.47,.24,.066)
  // Barrel contour, front blade, lug and discoloured lip.
  rod(p,m.iron,[0,-22,-119],[0,-22,-135],13.64,11.02,40)
  rod(p,m.steel,[0,-22,-133],[0,-22,-224],10.84,8.21,48)
  for(const [z,r] of [[-135,10.74],[-136.2,10.71],[-218,8.53],[-222.4,8.35]])
    part(p,m.burnish,new T.TorusGeometry(r,.226,7,38),0,-22,z)
  rod(p,m.black,[0,-22,-224],[0,-22,-224.35],4.2,4.2,24)
  box(p,m.iron,0,-12.71,-211.8,8.3,5.09,19.6,1.13)
  box(p,m.iron,0,-5.49,-211,3.07,10.74,12.4,.47)
  box(p,m.burnish,0,-.39,-210.97,2.86,.69,11.42,.29)
  // Hammer spur, a pierced ring, and the two dark plates around it.
  box(hammer,m.steel,0,-2.52,9.76,8.06,12.84,21.85,2.31).rotation.x=.15
  for(let i=0;i<5;i++)loop(hammer,i===0||i===4?m.burnish:m.iron,6.86,2.12,-3.4+i*1.7,-5.87,24.54)
  for(let j=0;j<8;j++){
    const a=-.55+j*.18
    box(hammer,m.burnish,0,-5.87+8.77*sin(a),24.54+8.77*cos(a),8.57,.66,.73,.26).rotation.x=-a
  }
  // Distinctive narrow neck, wooden scales and rounded lower grip.
  const shape=[[-154,12,14,44,.75],[-150,17,20,43,1.11],[-143,19,22,40,.84],
    [-132,20,22,36,.91],[-91,17,19,25,.85],[-73,16,19,20,.82],
    [-61,15,21,18,.78],[-53,16,27,19,.69],[-45,15,31,20,.64],[-43,13,28,21,.79]]
  const rows=shape.map(([y,w,d,z,shade])=>({o:V(0,y,z),a:V(w,0,0),b:V(0,0,d),u:y*.005,shade}))
  loft(p,m.wood,rows,44,.71)
  for(let j=0;j<15;j++){
    const y=-76-j*4.6,t=j/14
    for(const s of [-1,1]){
      const x=s*(16+.27*j),z=20+18*t
      wire(p,m.iron,[[x*.76,y-.75,z-14],[x,y-.14,z-3],[x,y,z+4],[x*.77,y+.13,z+14]],.94)
    }
  }
  for(const s of [-1,1])screw(p,s,18.58,-108,30,4.17,.41)
  box(p,m.iron,0,-149.88,43,29.63,6.28,36,2.87)
  box(p,m.burnish,0,-147.02,43,29.89,1.43,34.91,.71)
  loop(lanyard,m.steel,8.47,1.29,0,-1,0)
  wire(lanyard,m.sling,[[0,-9,1],[2,-15,4],[7,-42,6],[17,-93,9],[31,-184,5],[55,-276,-12]],2.3)
  wire(p,m.iron,[[0,-52,4],[0,-77,-8],[0,-79,-30],[0,-71,-44],[0,-45,-47]],3.26)
  wire(p,m.burnish,[[0,-45,-20],[0,-59,-21],[0,-65,-30]],2.82)
  // Detachable box, tuned to the period silhouette and handled by the left wrist.
  box(mag,m.steel,0,-28,0,23.6,77,46,1.83)
  box(mag,m.iron,0,-67.61,0,26,5.93,48,1.37)
  box(mag,m.burnish,0,-64.48,0,25.69,1.16,47.72,.54)
  for(const s of [-1,1]){
    for(const z of [-14,10])box(mag,m.iron,11.9*s,-28,z,.46,62,5,.21)
    for(let j=0;j<6;j++)rod(mag,m.black,[11*s,-7-j*9.43,1],[12.3*s,-7-j*9.43,1],1.87,1.69,12)
  }
  rod(mag,m.brass,[0,9,13],[0,9,-10],5.3,4.65,26)
  rod(mag,m.copper,[0,9,-10],[0,9,-17],4.55,2.45,20)
  // A worn serial lies flush on the left receiver.
  part(p,m.serial,new T.PlaneGeometry(31,5.51),-14.82,-18,-9).rotation.y=-PI/2
  for(const item of [p,slide,hammer,mag,lanyard])bake(item)
  const recoilCurve=t=>t<0||t>.207?0:1.73*(1-exp(-t*123))*exp(-t*23)-.113*peak(t,.073,.111,.175)
  const wrist=new T.Vector3(),inv=new T.Quaternion()
  function pose({time,shot,ads,move,run,lower,walkX,walkY,air,jump,touchdown,side,swayX,swayY,reload,rounds,emptyReload}){
    const loading=reload>=0,t=reload*1.95
    const work=loading?pulse(t,0,.34,1.6,1.947):0
    const aim=ads*(1-work),free=1-aim,breath=sin(time*1.83)
    const sprint=run*free*(1-work)
    const kick=recoilCurve(shot)
    const catchBolt=loading?pulse(t,1.347,1.582,1.62,1.731):0
    const rack=rounds===0&&shot<90?ease(shot,0,.032)*(1-(loading?ease(t,1.614,1.72):0)):pulse(shot,0,.032,.043,.119)
    const magTouch=peak(t,1.23,1.302,1.445)
    root.position.set(.143*free-.05*work+.003*kick+free*(.012*walkX-.021*side+.012*air-.009*swayX),
      -.103*free+.008*kick+.044*work-.041*sprint-.56*lower+free*(.0031*breath+.011*walkY-.023*jump-.043*touchdown+.011*swayY)+.004*magTouch,
      -.425-.045*aim+.034*kick+.06*work+free*(.031*sprint+.017*jump))
    root.rotation.set(.021*free+.183*kick-.052*sprint-.12*work-.81*lower
      +free*(.012*walkY+.005*breath-.047*jump-.086*touchdown),
      .233*free+.28*sprint+.241*work-.013*kick+free*(.015*walkX+.029*swayX),
      -.10*free-.228*sprint-.62*work+.053*magTouch+free*(-.026*walkX-.084*side-.105*air)+.024*kick,'YXZ')
    slide.position.z=26*Math.max(rack,catchBolt)
    hammer.rotation.x=-.58-.56*pulse(shot,.027,.05,.054,.118)+.38*peak(shot,0,.013,.041)
    lanyard.rotation.set(-.18+.18*sin(time*3.09)+.18*jump,.068,.11*walkX-.22*work+.45*sprint)
    right.grasp(shot<0||shot>.116?0:1-ease(shot,.03,.11))
    right.palm.position.set(-4,-73,22)
    right.palm.rotation.set(-.078,-.055,-.025)
    inv.copy(root.quaternion).invert()
    wrist.set(.31,-.252,.032).sub(root.position).applyQuaternion(inv).multiplyScalar(1000)
    right.elbow(wrist.x,wrist.y,wrist.z)
    const help=pulse(t,.014,.311,1.622,1.912)
    left.palm.visible=left.arm.visible=help>.001
    const loose=pulse(t,.314,.672,.869,1.309)
    const reach=loading?pulse(t,1.319,1.554,1.667,1.889):0
    mag.position.set(-36*loose*loose,-63-260*loose,-85+58*loose*loose)
    mag.rotation.set(.34*loose,-.18*loose,.54*loose*loose)
    if(left.palm.visible){
      const h=left.palm
      h.position.set(-8-(1-help)*184-36*loose*loose,-88-260*loose-(1-help)*186,-85+58*loose*loose)
      h.position.lerp(wrist.set(-14,-11,61+26*catchBolt),reach)
      h.position.x-=58*sin(PI*reach)
      h.rotation.set(.34*loose-.187*reach,-.18*loose-.73*reach,.54*loose*loose+.37*reach)
      left.close(.81-.45*reach,0,clamp(.16*(1-help),0,.16))
      wrist.set(-.31-.115*reach,-.336-.156*reach,.035).sub(root.position).applyQuaternion(inv).multiplyScalar(1000)
      left.elbow(wrist.x,wrist.y,wrist.z)
    }
  }
  return {root,muzzle,port,pose}
}
