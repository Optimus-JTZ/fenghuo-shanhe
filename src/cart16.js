import * as T from '../vendor/three.module.js'
import {batches,rng,gradient,texture} from './materials.js'
import {scans} from './props.js'

const V=T.Vector3,P=Math.PI,{sin,cos,abs,min,max}=Math
const wheelRadius=.423
// Jiangnan single-wheel handcart. The narrow wheel case sits between
// two separate low panniers, leaving the line of sight over the cargo.
export function makeCart16(scene){
  const root=new T.Group(),bed=new T.Group(),wheel=new T.Group()
  root.name='羅店 · 撤運獨輪車';bed.name='車架與捆紮行李';wheel.name='鐵箍木輪'
  root.add(bed,wheel);scene.add(root);root.visible=false
  bed.position.y=wheel.position.y=wheelRadius
  const r=rng(68865)
  const timber=new T.MeshStandardMaterial({map:scans.wood_Diffuse||null,normalMap:scans.wood_nor_gl||null,
    roughnessMap:scans.wood_Rough||null,roughness:.92})
  const iron=new T.MeshStandardMaterial({normalMap:scans.patina_nor_gl||null,roughnessMap:scans.patina_Rough||null,
    roughness:.81,metalness:.59})
  const canvas=new T.MeshStandardMaterial({map:scans.jute_Diffuse||null,normalMap:scans.jute_nor_gl||null,
    roughnessMap:scans.jute_Rough||null,roughness:.98,side:T.DoubleSide})
  const base=batches(bed),round=batches(wheel)
  const up=new V(0,1,0),axis=new V(),euler=new T.Euler(),q=new T.Quaternion()
  const hub=new T.CylinderGeometry(1,1,1,48)
  const oval=new T.SphereGeometry(1,24,13)
  const peg=(b,m,x,y,z,d,w,col)=>b.put(hub,m,x,y,z,d,w,d,0,0,P/2,col)
  const plank=(x,y,z,w,h,d,col,rot=0)=>base.box(timber,x,y-wheelRadius,z,w,h,d,rot,0,0,col)
  function strut(x,y,z,X,Y,Z,d,col,square=true,mat=timber){
    axis.set(X-x,Y-y,Z-z)
    const length=axis.length()
    euler.setFromQuaternion(q.setFromUnitVectors(up,axis.normalize()))
    const add=square?base.box:base.tube
    add(mat,(x+X)*.5,(y+Y)*.5-wheelRadius,(z+Z)*.5,d,length,d,euler.x,euler.y,euler.z,col)
  }
  // Intentionally split felloe with short mortices and a continuous
  // rolled iron tyre. The end grain, washers and cotter rotate with it.
  const profile=[[-.04,.371],[-.04,.385],[-.034,.393],[-.031,.415],[-.032,.422],
    [.032,.422],[.031,.415],[.034,.393],[.04,.385],[.04,.371]]
  const tyre=new T.LatheGeometry(profile.map(([x,r])=>new T.Vector2(r,x)),80)
  round.put(tyre,iron,0,0,0,1,1,1,0,0,P/2,0x443d34)
  for(let j=0;j<32;j++){
    const a=2*P*j/32,c=cos(a),s=sin(a)
    round.box(timber,0,.361*c,.361*s,.076,.073,.073,a,0,0,j%4?0x9a683f:0x734e34)
    if(j%2)continue
    round.box(timber,0,.201*c,.201*s,.041,.315,.036,a,0,0,j%6?0xb27e4f:0x8f6040)
    round.box(timber,0,.315*c,.315*s,.048,.035,.046,a,0,0,0x825336)
    peg(round,iron,0,.361*c,.361*s,.008,.082,0x42382d)
  }
  peg(round,timber,0,0,0,.092,.179,0x885937)
  for(const s of [-1,1]){
    peg(round,iron,s*.084,0,0,.095,.021,0x514638)
    peg(round,iron,s*.098,0,0,.068,.011,0x72624c)
  }
  peg(base,iron,0,0,0,.037,.452,0x463c2f)
  for(const s of [-1,1]){
    const X=s*.143
    // One-piece curved shafts below the loaded deck. Their grip section
    // is rounded and separately bound. The stand clears the road in motion.
    strut(.173*s,.471,.71,X,.364,-.069,.063,0x845336)
    strut(X,.364,-.069,.279*s,.711,-.917,.064,0x99663d)
    strut(.279*s,.711,-.917,.32*s,.779,-1.147,.029,0x643e25,false)
    for(let j=0;j<16;j++){
      const f=j/16
      const x=(.279+.041*f)*s,y=.711+.068*f,z=-.917-.23*f
      strut(x,y,z,x+.002*s,y+.0036,z-.011,.031,j%3?0x91724d:0xae8c62,false,canvas)
    }
    base.box(iron,X,-.016,-.021,.077,.096,.136,.086,0,0,0x584636)
    peg(base,iron,.186*s,0,0,.045,.017,0x51473c)
    base.box(iron,.213*s,.001,0,.016,.095,.013,.278,0,0,0x93816d)
    for(const z of [-.561,.529]){
      plank(.302*s,.485,z,.377,.054,.073,0x936640)
      strut(X,.389,0,s*.457,.488,z,.042,0x794e35)
      strut(X,.43,z,X,.833,z*.596,.045,0x764528)
      strut(X,.833,z*.596,X,.923,z*.394,.044,0xb5814b)
      peg(base,iron,.169*s,.391,z*.624,.011,.029,0x6c6254)
    }
    for(let k=0;k<4;k++)plank(s*(.183+k*.089),.528,-.014,.085,.036,1.193,k%2?0xbe8851:0x97663b)
    plank(.494*s,.586,-.021,.033,.126,1.21,0x7c5132)
    for(const z of [-.56,-.24,.21,.53])peg(base,iron,.512*s,.161,z,.009,.011,0x6b6252)
    plank(X,.922,0,.043,.046,.489,0x955e37)
    strut(.24*s,.566,-.613,.412*s,.08,-.77,.049,0x63442d)
    base.box(iron,s*.41,-.341,-.766,.061,.069,.061,.313,0,.345*s,0x483f36)
  }
  for(let j=-3;j<=3;j++)plank(0,.952,j*.063,.332,.029,.061,j%2?0xac794d:0x9f6e41)
  for(const z of [-.592,.587])plank(0,.539,z,.987,.062,.041,0x96653d)

  // Mission supplies. Two nailed, strapped tea chests on the left. On
  // the right, two bulging jute parcels and a weathered blue coverlet.
  const chest=(x,z,y,w,d,h,col)=>{
    for(let i=0;i<5;i++)plank(x,y+h*.5,z+d*((i+.5)/5-.5),w,h,d/5-.002,i===3?0x94744f:col)
    for(const s of [-1,1])for(const b of [0,h]){
      plank(x,y+b,z+d*.49*s,w+.006,.031,.029,0xac8756)
      plank(x+s*w*.475,y+b,z,.029,.031,d+.03,0x927450)
    }
    for(const s of [-1,1]){
      const u=z+s*d*.306
      base.box(iron,x,y+h+.008-wheelRadius,u,w+.01,.016,.023,0,0,0,0x433c31)
      for(const k of [-1,1]){
        base.box(iron,x+k*(w*.5+.005),y+h*.5-wheelRadius,u,.011,h+.035,.022,0,0,0,0x685647)
        for(const f of [.15,.83])peg(base,iron,x+k*(w*.5+.012),y+h*f-wheelRadius,u,.006,.012,0x45372e)
      }
    }
  }
  chest(-.319,-.263,.56,.306,.527,.326,0x97784b)
  chest(-.318,.284,.561,.324,.468,.287,0x847558)
  if(typeof document!=='undefined'){
    const paper=texture(384,204,(g,w,h)=>{
      g.fillStyle='#bfaa78';g.fillRect(0,0,w,h)
      g.strokeStyle='#694330';g.lineWidth=6;g.strokeRect(13,13,w-26,h-26)
      g.fillStyle='#442b21';g.textAlign='center';g.textBaseline='middle'
      g.font='bold 84px KaiTi,SimSun,serif';g.fillText('品 用 民',w*.5,79)
      g.font='36px KaiTi,SimSun,serif';g.fillText('店 羅　・　申',w*.5,151)
      for(let i=0;i<940;i++){
        g.fillStyle=i%2?'#3917062d':'#fff9bc33'
        g.fillRect(w*r(),h*r(),1+5*r(),1+2*r())
      }
    },false)
    const label=new T.MeshStandardMaterial({map:paper,roughness:.97})
    base.flat(label,-.318,.301,-.529,.259,.137,0,P,.012)
    base.flat(label,-.318,.468,-.263,.257,.132,-P*.5,0,.04)
    const shadow=new T.Mesh(new T.PlaneGeometry(1.73,2.36),new T.MeshBasicMaterial({transparent:true,depthWrite:false,
      color:0x100905,opacity:.78,map:gradient([[0,'#ffffffeb'],[.56,'#ffffff55'],[1,'#ffffff00']])}))
    shadow.position.set(0,.017,-.052);shadow.rotation.x=-P/2;root.add(shadow)
  }
  const bale=new T.SphereGeometry(1,48,24)
  const positions=bale.attributes.position
  for(let i=0;i<positions.count;i++){
    const x=positions.getX(i),y=positions.getY(i),z=positions.getZ(i)
    const f=v=>Math.sign(v)*abs(v)**.62
    positions.setXYZ(i,f(x)*(1+.04*cos(52*z)),f(y)*(1+.067*sin(16*z+3*x)-.13*Math.exp(-((abs(z)-.58)**2)*182)),f(z))
  }
  bale.computeVertexNormals()
  for(let j=0;j<2;j++){
    base.put(bale,canvas,.323,.25+.184*j,-.022,.193,.123,.503,.027,-.022,0,j?0xd2b582:0x948266)
    base.put(oval,canvas,.337,.252+.169*j,-.516,.057,.054,.067,.54,0,.289,0x89785d)
  }
  const blanket=new T.PlaneGeometry(.397,.925,31,72)
  const bp=blanket.attributes.position
  for(let i=0;i<bp.count;i++){
    const x=bp.getX(i),z=bp.getY(i)
    const h=.022*sin(36*x+2*z)+.012*sin(48*z)+.007*cos(67*x+7*z)-max(0,abs(x)-.136)*1.39-max(0,abs(z)-.37)*.69
    bp.setXYZ(i,x,h,-z)
  }
  blanket.computeVertexNormals()
  base.put(blanket,canvas,.325,.574,-.018,1,1,1,0,0,.017,0x627681)
  // The rope is one continuous lay. A lighter spiral strand catches the
  // sun at the top of each turn as it passes around the edge of the bed.
  const strand=(a,b,c,d,e,f,size,tone)=>strut(a,b,c,d,e,f,size,tone,false,canvas)
  for(const s of [-1,1])for(const z of [-.33,.305]){
    const y=s<0?(z<0?.928:.889):1.025
    const knots=[[s*.12,.502,z],[s*.142,y,z],[s*.311,y+.012,z],[s*.491,y-.042,z],[s*.514,.592,z],[s*.5,.497,z],[s*.141,.502,z]]
    for(let k=1;k<knots.length;k++){
      const a=knots[k-1],b=knots[k]
      strand(...a,...b,.009,0xa68a5d)
      const edge=new V(...b).sub(new V(...a)),n=max(3,Math.ceil(edge.length()*55))
      let last=a
      for(let j=1;j<=n;j++){
        const t=j/n,phi=t*edge.length()*176
        const end=[a[0]+t*edge.x+.007*sin(phi),a[1]+t*edge.y+.007*cos(phi),a[2]+t*edge.z+.007*cos(phi)]
        strand(...last,...end,.003,0xd3b481);last=end
      }
    }
    for(let k=-2;k<=2;k++)
      strand(s*.527,.583+k*.009,z-.03,s*.494,.593+k*.009,z+.027,.006,0x987b56)
    strand(s*.518,.582,z,s*.532,.496,z+.041,.006,0xb9a270)
    strand(s*.532,.496,z+.041,s*.514,.472,z+.072,.005,0xae9467)
  }
  round.finish();base.finish()
  scene.userData.indirect?.bind(root)
  let last=NaN,previousZ=0,angle=0
  function reset(){root.visible=false;last=NaN;angle=0;wheel.rotation.x=0}
  function show(x,z,t,speed=0){
    const dt=t-last
    if(Number.isFinite(dt)&&dt>=0&&dt<.4){
      const travel=z-previousZ
      if(abs(travel)<1.53)angle=(angle+travel/wheelRadius)%(P*2)
    }
    previousZ=z;last=t
    const effort=min(1,abs(speed)*.72)
    root.visible=true;root.position.set(x,0,z)
    wheel.rotation.x=angle
    bed.rotation.x=.072*effort+effort*.009*sin(t*10.1)
    bed.rotation.z=effort*(.016*sin(t*3.62)+.003*sin(t*13.6))
    bed.position.y=wheelRadius+.003*effort*sin(t*11.3)
  }
  return {show,reset}
}
