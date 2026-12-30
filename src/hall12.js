import * as T from '../vendor/three.module.js'
import {batches,rng,gradient,texture} from './materials.js'

// Full footprint of the second storey. Keep the front fighting bay in metres
// and open its rear dividing wall into the receiving hall. All new surfaces
// use the same UV scale and collision registration as the original bay.
export function receiving(scene,physics,m,props,packingCase,registerScars){
  const {wall,brick,wood,metal,rust,plaster,floor,ao,green,jute}=m
  const random=rng(261037),P=Math.PI,H=P/2
  const block=physics.register
  const root=new T.Group();root.name='二层 · 收发大厅与东西廊';scene.add(root);scene.userData.receivingHall=root
  const {box,tube,flat,put,finish}=batches(root)
  const canvas=new T.MeshLambertMaterial({map:jute.map,color:0xbcad8a})
  const shadow=(x,z,w,d)=>flat(ao,x,.008,z,w,d,-H)
  const post=new T.MeshStandardMaterial({color:0x6d7874,roughness:.89})
  const light=new T.MeshBasicMaterial({color:new T.Color(3.16,1.92,.77)})
  const corona=new T.MeshBasicMaterial({map:gradient([[0,'#ffdea398'],[.46,'#ffb45639'],[1,'#ff920000']]),transparent:true,opacity:.49,blending:T.AdditiveBlending,depthWrite:false})
  const lamps=[]
  function bell(x,z,y=3.02){
    tube(metal,x,(4.16+y)*.5,z,.011,4.16-y,.011)
    tube(metal,x,y-.055,z,.073,.112,.073)
    tube(post,x,y-.162,z,.079,.133,.246)
    tube(light,x,y-.228,z,.21,.018,.21)
    tube(light,x,y-.268,z,.058,.083,.043)
    flat(corona,x,y-.27,z,1.43,1.43,-H)
    flat(corona,x,y-.27,z,1.41,1.41,0,0)
    flat(corona,x,y-.27,z,1.41,1.41,0,P)
    const lamp=new T.PointLight(0xffc181,12.4,7.76,1.72)
    lamp.position.set(x,y-.34,z);lamps.push(lamp);root.add(lamp)
  }
  function board(name,x,y,z,width,yaw=0,red=false){
    const image=texture(512,128,(c,w,h)=>{
      c.fillStyle=red?'#632f1d':'#203538';c.fillRect(0,0,w,h)
      c.strokeStyle='#ebd4a2';c.lineWidth=3;c.strokeRect(7,7,w-14,h-14)
      c.font='bold 78px SimSun, serif';c.textAlign='center';c.textBaseline='middle'
      c.fillStyle='#efdaba';c.fillText([...name].reverse().join(' '),w*.5,h*.51,w-48)
      for(let k=0;k<752;k++){c.fillStyle=k%2?'#e0cb9845':'#1b131170';c.fillRect(random()*w,random()*h,random()*11,random()*2)}
    },false)
    const height=width/4
    box(wood,x,y,z,width+.069,height+.071,.052,0,yaw)
    flat(new T.MeshLambertMaterial({map:image}),x+Math.sin(yaw)*.031,y,z+Math.cos(yaw)*.031,width,height,0,yaw)
  }
  function slab(x0,x1,z0,z1){
    const x=(x0+x1)*.5,z=(z0+z1)*.5,w=x1-x0,d=z1-z0
    box(floor,x,-.136,z,w,.267,d)
    box(wall,x,4.278,z,w,.274,d,0,0,0,0x998f83)
    block(x,z,w,d,0,-.27);block(x,z,w,d,4.43,4.14)
  }
  // Leave both ten-metre stairwells completely open, including the soffit.
  for(const i of [-32,20])slab(i,i+12,0,20)
  for(const [a,b] of [[20,22],[22,32],[32,40],[40,48],[48,54]])
    slab(a===22?-26:-32,a===22?26:32,a,b)
  for(const s of [-1,1]){
    for(const [a,b] of [[0,22],[32,54]]){
      box(brick,s*32,2.074,(a+b)*.5,.56,4.15,b-a)
      block(s*32,(a+b)*.5,.56,b-a,4.16)
      box(wall,s*31.96,.422,(a+b)*.5,.72,.844,b-a,0,0,0,0x655f57)
    }
    for(const z of [3,12,18,36,43,50]){
      tube(metal,s*31.56,2.06,z,.105,4.12,.105)
      for(const y of [.66,1.23,3.25])tube(rust,s*31.56,y,z,.153,.089,.153)
      box(rust,s*31.62,2.8,z,.23,.44,.51)
    }
  }
  // The rear wall has seven separate embrasures, not a scaled copy of the
  // old north wall. Northern extensions carry two additional narrow ports.
  for(const z of [0,54]){
    const side=z?-1:1
    for(const x of [-28,-20,-12,-4,4,12,20,28]){
      if(!z&&Math.abs(x)<=20)continue
      box(plaster,x,2.07,z,2.4,4.14,.62)
      block(x,z,2.4,.62,4.14)
    }
    for(const s of [-1,1]){
      box(brick,s*30.6,2.07,z,2.8,4.14,.62)
      block(s*30.6,z,2.8,.62,4.14)
    }
    for(const x of [-24,-16,-8,0,8,16,24]){
      if(!z&&Math.abs(x)!==24)continue
      const w=5.64
      box(brick,x,.37,z,w,.74,.58);box(wall,x,.74,z,w,.122,.76)
      block(x,z,w,.64,.81)
      box(plaster,x,3.59,z,w,1.12,.59);block(x,z,w,.62,4.14,3.03)
      box(metal,x,2.56,z,w,.068,.063)
      for(let i=-3;i<=3;i++)box(metal,x+i*.89,2.797,z,.041,.481,.074)
      for(const sign of [-1,1]){
        box(metal,x+sign*2.562,1.91,z,.091,2.29,.11)
        for(let i=0;i<6;i++)props.sack(x+sign*(2.174+random()*.134),.93+i*.212,z+side*.086,.981,.25,.04,random()*.22,(random()-.5)*.11,0xd5bf92)
        block(x+sign*2.26,z,1.088,.66,2.131)
      }
      for(let i=-2;i<3;i++)props.sack(x+i*.917,.932,z+side*.076,1.04,.25,0,(random()-.5)*.16,.04,0xb9a27d)
      block(x,z,w,.55,1.032,.81)
      shadow(x,z,7.1,1.86)
    }
  }
  // Longitudinal columns and paired structural ribs.
  for(const x of [-28,-20,-12,-4,4,12,20,28]){
    const wing=Math.abs(x)>20
    for(const [a,b] of (wing?[[0,22],[32,54]]:[[20,54]]))
      box(wall,x,3.927,(a+b)/2,.51,.45,b-a,0,0,0,0x998e80)
    for(const z of (wing?[5,13,21,33,41,49]:[33,41,49])){
      box(plaster,x,2.06,z,.688,4.12,.688)
      box(wall,x,3.606,z,1.024,.32,1.024)
      box(post,x,.481,z,.739,.962,.739)
      box(rust,x,.949,z,.756,.089,.756)
      for(const y of [.086,.372])box(metal,x,y,z,.764,.053,.768)
      for(const f of [-1,1])box(wall,x+.592*f,3.59,z,.81,.273,.496,0,0,f*.688)
      shadow(x,z,3.04,3.04);block(x,z,.77,.77,4.14)
    }
  }
  for(const z of [21,33,41,49]){
    box(wall,0,3.93,z,64,.42,.55)
    for(const t of [-.25,.25]){
      tube(metal,0,3.59,z+t,.044,63.61,.044,0,0,H)
      for(let x=-30;x<31;x+=4)tube(rust,x,3.59,z+t,.061,.083,.061,0,0,H)
    }
  }
  // Timber lashing, cotton bales, slat spacing, heel plates and axle hubs.
  const pad=new T.BoxGeometry(1,1,1,10,5,6)
  const v=pad.attributes.position
  for(let i=0;i<v.count;i++){
    const x=v.getX(i),y=v.getY(i),z=v.getZ(i),q=1-.18*Math.pow(Math.abs(x*y*z)*8,1.7)
    const crease=.048*Math.exp(-((Math.abs(x)-.3)**2)/.0011)
    v.setXYZ(i,x*q,y*(q-crease),z*(q-crease))
  }
  pad.computeVertexNormals()
  function bale(x,z,rows){
    const h=.584
    box(wood,x,.078,z,1.67,.156,1.224)
    for(let i=0;i<rows;i++){
      const y=.16+(i+.5)*h,w=1.56+random()*.056
      put(pad,canvas,x,y,z,w,h,1.157,0,.032*random(),0,i%2?0xdbc698:0xb19675)
      for(const d of [-1,1]){
        box(metal,x+w*d*.31,y,z,.031,h+.01,1.151)
        box(jute,x+.135*d,y,z+d*.584,.196,.135,.01,0,0,d*.09,0xf4d7aa)
      }
    }
    block(x,z,1.637,1.216,.156+rows*h);shadow(x,z,2.86,2.3)
  }
  function shelves(x,z,n){
    const w=3.67,d=1.29
    for(const f of [-1,0,1])for(const j of [-1,1]){
      box(metal,x+f*1.768,1.366,z+j*.57,.066,2.733,.052)
      box(rust,x+f*1.768,.098,z+j*.57,.117,.196,.115)
    }
    for(let i=0;i<4;i++){
      const y=.16+i*.722
      box(wood,x,y,z,w,.084,d)
      for(let j=-1;j<=1;j++)if(random()>.18){
        const h=.325+random()*.193,X=x+j*1.19
        box(i%2?green:wood,X,y+h/2+.043,z,1.074,h,d-.22,0,0,0,n%2?0xc2a881:0x988774)
        for(const side of [-1,1]){
          for(const dir of [-1,1])box(metal,X+dir*.389,y+.042+h/2,z+side*.54,.044,h,.022)
          box(jute,X,y+.038+h*.52,z+side*.55,.266,.134,.018)
        }
      }
    }
    block(x,z,w,d,2.8);shadow(x,z,5.1,2.24)
  }
  const rim=new T.TorusGeometry(.53,.063,8,28)
  function cart(x,z){
    for(const s of [-1,1]){
      const X=x+s*.78
      put(rim,wood,X,.604,z,1,1,1,0,H);put(rim,metal,X,.604,z,1.04,1.04,1.04,0,H)
      for(let i=0;i<8;i++)box(wood,X,.604,z,.061,.048,1.005,P*i/8)
      box(wood,x+s*.557,.79,z+.51,.096,.107,3.93,.019)
      box(wood,x+s*.731,.985,z,.063,.366,2.11)
      box(wood,x+s*.476,.425,z+.81,.104,.766,.074,-.156)
    }
    tube(metal,x,.604,z,.084,1.88,.084,0,0,H)
    for(let j=-4;j<=4;j++)box(wood,x+j*.145,.867,z,.136,.069,2.182)
    block(x,z+.44,1.836,3.74,1.12);shadow(x,z,3.778,4.86)
  }
  for(const side of [-1,1]){
    for(const z of [7,16,37,46]){
      shelves(side*28.2,z,z)
      for(let i=-1;i<=1;i++)bale(side*28.19+i*1.69,z+1.58,2+Math.floor(random()*3))
      bell(side*24.53,z-1.4)
    }
    for(const z of [24,36,44]){
      for(const x of [7.5,16.08]){
        if(z===24&&x<10)continue
        for(let i=-1;i<2;i++)bale(side*x+1.69*i,z,2+Math.floor(random()*3))
        if(z!==24)shelves(side*x,z+1.67,x)
      }
    }
    for(let i=-1;i<=1;i++)packingCase(side*8.1+1.61*i,23.96,1.513,1.08,1.33,0)
    for(const x of [7,17]){
      bell(side*x,28.01)
      bell(side*x,40.02)
    }
    cart(side*14,30.21);cart(side*17.12,48.76)
    for(const z of [10,21.6,33.5,48]){
      board(side>0?'東梯':'西梯',side*21.19,2.53,z,1.76,-side*H,z<11)
      for(const d of [-.52,.52])tube(rust,side*21.19,3.3,z+d,.014,1.68,.014)
    }
    for(const z of [24,30])for(let i=-1;i<2;i++){
      const X=side*(22.1+i*.413),d=z===24?1:-1
      box(jute,X,.014,z,.716,.008,.052,0,0,0,0xb79959)
      for(const k of [-1,1])box(jute,X+side*.231,.015,z+k*.081,.298,.009,.05,0,k*side*.624,0,d>0?0xeac783:0xd2c5a4)
    }
    for(const x of [4.25,12.25,20.25]){
      for(const z of [26.17,27.83])for(let i=0;i<7;i++)
        box(jute,side*x+i-.45,.011,z,.64,.007,.054,0,0,0,0xf2e6ca)
    }
  }
  for(const z of [20,27,37,47]){
    bell(0,z-1.46)
    for(const d of [-1,1]){
      const y=z===20?2.65:2.794
      board(d>0?'北面防線':'南窗 觀察哨',0,y,z+d*.23,2.76,d>0?0:P,d>0)
      for(const s of [-1,1])tube(metal,s*.957,(y+3.96)/2,z+d*.23,.014,3.96-y,.014)
    }
  }
  for(const s of [-1,1])for(const x of [4.3,12.3,19.7]){
    const X=x*s
    for(let i=0;i<3;i++)packingCase(X+(i-1)*1.52,51.01,1.446,1.012,1.35,0)
  }
  for(let i=0;i<710;i++){
    const x=random()*62-31,z=20.2+random()*33.1
    if(Math.abs(x)>25&&z<32.1)continue
    const w=.018+random()**4*.165
    box(i%5?brick:wall,x,w*.17,z,w,.39*w,w*.74,random()*.4,random()*P,random()*.41,0x90725b)
  }
  finish(registerScars)
  return lamps
}
