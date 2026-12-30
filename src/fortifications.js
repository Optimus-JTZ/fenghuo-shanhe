import * as T from '../vendor/three.module.js'
import {texture,rng} from './materials.js'

// Broken edges and layers of mineral residue are modelled once, then stamped
// in several scales. Pitting stays confined to the masonry.
function scar(seed){
  const r=rng(seed)
  const map=texture(512,512,p=>{
    p.translate(256,256)
    const stain=p.createRadialGradient(0,0,14,0,0,210)
    stain.addColorStop(0,'#241e15ce');stain.addColorStop(1,'#403b3500')
    p.fillStyle=stain;p.fillRect(-230,-230,460,460)
    function ring(size,col){
      p.beginPath()
      for(let i=0;i<56;i++){
        let a=i*Math.PI/28,b=size*(.78+r()*.42)
        p.lineTo(b*Math.sin(a),b*Math.cos(a))
      }
      p.closePath();p.fillStyle=col;p.fill()
    }
    for(let i=0;i<11;i++){
      p.rotate(r()*3)
      p.beginPath();p.moveTo(0,0)
      let y=0
      for(let j=0;j<4+r()*9;j++){
        y+=r()*32-16;p.lineTo(12+j*17,y)
      }
      p.strokeStyle='#221e19b7';p.lineWidth=r()*3+.6;p.stroke()
    }
    ring(76,'#a09784');ring(63,'#716656');ring(46,'#4b463b')
    for(let i=0;i<2000;i++){
      const a=r()*6.28,d=32+r()**2*167
      p.fillStyle=r()>.6?'#e9deca76':'#15151a71'
      p.fillRect(d*Math.cos(a),d*Math.sin(a),r()*8,2+r()*6)
    }
    ring(29,'#1c1b16');ring(19,'#080809')
  },false)
  return new T.MeshLambertMaterial({map,depthWrite:false,transparent:true,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
}
function splinteredSheet(){
  const m=new T.PlaneGeometry(1,1,37,30),p=m.attributes.position
  for(let i=0;i<p.count;i++){
    const u=p.getX(i),v=p.getY(i),f=.5-v
    const drape=Math.sin(u*24+v*2.1)+.34*Math.sin(u*53+v*3.7)+.21*Math.cos(u*81)
    p.setXYZ(i,u+.064*Math.sin(v*2)*f,v+.055*(1-u*u*4)*f+(v<-.499?.15*Math.abs(Math.sin(74*i))**5:0),drape*.048+.069*f*f)
  }
  m.computeVertexNormals()
  return m
}
export function fortifications(scene,m,tools,openings){
  const {box,put,tube,flat}=tools,r=rng(19370),pi=Math.PI
  const {metal,wood,brick,rust,wall}=m
  const scars=[scar(7),scar(42),scar(2)]
  const chips=new T.DodecahedronGeometry(1,0)
  for(const m of scars)m.userData.scar13=true
  chips.userData.chips13=true
  const slag=new T.MeshStandardMaterial({roughness:.92,color:0x827263})
  const glass=new T.MeshStandardMaterial({transparent:true,opacity:.36,roughness:.15,color:0x9eafb1,metalness:.44,side:T.DoubleSide})
  const tarp=m.jute.clone();tarp.color.set(0x777652);tarp.side=T.DoubleSide
  const sheet=splinteredSheet()
  const glassV=[]
  const wirePts=[]
  const arcWire=(x1,x2,z,drop)=>{
    const ns=24
    for(let i=0;i<ns;i++)for(let j=0;j<2;j++){
      const a=(i+j)/ns
      wirePts.push(x1*(1-a)+a*x2,3.617-drop*4*a*(1-a),z+.065*Math.sin(a*pi))
    }
  }
  for(let x=-20;x<=20;x+=8){
    for(let s of [-1,1]){
      const z=s===1?.28:19.72
      for(let i=0;i<14;i++){
        const rr=.16+r()**3*.62
        flat(scars[i%3],x+(r()-.5)*2,1.72+(r()-.45)*2.76,z+s*r()*.004,rr,rr,0,s===1?0:pi,pi*r(),i%3?0xebdcc7:0xa69482)
      }
    }
    if(Math.abs(x)===20)continue
    for(let z of [5,11,17]){
      const n=z===5?5:2
      for(let k=0;k<n;k++){
        const rr=.16+r()*.33
        flat(scars[k%3],x+r()*.46-.23,.96+r()*2.1,z-.345,rr,rr,0,pi,r()*pi)
      }
      if(z!==17){
        arcWire(x,x+8,z+.16,.20+r()*.48)
        if(x<4)arcWire(x,x+8,z+.24,.33+r()*.29)
      }
      // Oxidised steel compression bands, nuts and bolt heads.
      for(const y of [.22,.81]){
        box(metal,x,y,z,.737,.034,.737)
        for(const q of [-1,1]){
          tube(rust,x+.277*q,y,z+.375,.017,.013,.017,pi/2)
          tube(rust,x+.277*q,y,z-.375,.017,.013,.017,pi/2)
        }
      }
    }
  }
  const wire=new T.BufferGeometry();wire.setAttribute('position',new T.Float32BufferAttribute(wirePts,3))
  scene.add(new T.LineSegments(wire,new T.LineBasicMaterial({color:0x1b1916})))
  for(const x of openings){
    const west=x<0
    // Splintered steel window grid. Keep the central line of fire clear.
    for(let i=-2;i<=2;i++){
      const a=x+i*.86
      for(let j=0;j<3;j++){
        let u=a-.408+j*.278
        let left=2.52-r()*.15,right=2.53-r()*.37
        if(r()<.21)left-=.25
        glassV.push(u,2.58,-.117,u,left,-.117,u+.227,right,-.117,u,2.58,-.117,u+.227,right,-.117,u+.266,2.58,-.117)
      }
      if(i%2)box(metal,a,2.447,-.134,.028,.27,.036,.12,r()*.05,r()*.19)
    }
    for(let j=0;j<13;j++){
      const a=x-2.4+r()*4.8
      put(chips,slag,a,2.884+r()*.03,.25,.046+r()*.122,.035+r()*.068,.11,r()*.7,r(),r())
    }
    for(let s of [-1,1]){
      const xx=x+s*2.47
      if(s===1||west){
        box(wood,xx,1.74,.428,.19,2.27,.053,.034,0,s*.13,0x887258)
        box(metal,xx-.05*s,1.12,.464,.093,.095,.013,0,0,.09)
        box(wood,xx+.02*s,1.27,.49,.227,1.74,.067,0,0,s*-.4,0xc6a787)
      }
      for(let k=0;k<16;k++){
        const scale=.024+r()**2*.1
        put(chips,k%4?slag:brick,xx+.6*r()-.31,.91+1.79*r(),.286,scale,scale*.84,scale,r(),r(),r())
      }
      if((s===-1&&x<=0)||(x===16&&s===1))put(sheet,tarp,xx,2.53,.55,.84,.92,1,.035,r()*.11,s*.14)
    }
    for(let k=0;k<94;k++){
      const a=(r()-.5)*6.8+x,z=.44+r()**2*2.5
      const scale=.011+r()**4*.087
      put(chips,k%3?slag:wall,a,.008+r()*.023,z,scale,.48*scale,scale*r(),r()*.83,pi*r(),r()*.51,0xb1aaa2)
      if(k%7===0)tube(m.gold,a,.013,z,.0068,.063,.0068,pi/2,0,pi*r())
    }
    if(west){
      for(let i=0;i<4;i++)box(wood,x+1.28,.024,.82+r()*.85,.38+r()*.6,.03,.044,0,r()*pi,.021,0x9b8c70)
    }
  }
  const pane=new T.BufferGeometry()
  pane.setAttribute('position',new T.Float32BufferAttribute(glassV,3));pane.computeVertexNormals()
  const remains=new T.Mesh(pane,glass);scene.add(remains)
  const whole=new T.InstancedMesh(new T.PlaneGeometry(4.27,.39),glass,5)
  for(const [i,x] of openings.entries())whole.setMatrixAt(i,new T.Matrix4().makeTranslation(x,2.38,-.117))
  whole.visible=false;scene.add(whole)
  scene.userData.glazing13=pristine=>{whole.visible=pristine;remains.visible=!pristine}
  // Brass valves, unions and worn paint at the pipe connections.
  for(const x of [-12,4,12]){
    const dx=x-.437,z=5.07
    tube(rust,dx,1.99,z,.049,3.36,.049)
    for(const y of [.44,.53,1.88,2.39,3.38])tube(metal,dx,y,z,.065,.062,.065)
    tube(m.gold,dx,1.91,z+.097,.037,.165,.037,pi/2)
    put(new T.TorusGeometry(.118,.011,7,22),rust,dx,1.91,z+.19,1,1,1)
    for(let i=0;i<3;i++)box(rust,dx,1.91,z+.19,.237,.017,.018,0,0,i*pi/3)
  }
}

