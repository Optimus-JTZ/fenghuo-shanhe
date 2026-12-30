import * as T from '../vendor/three.module.js'
import {batches,texture,gradient} from './materials.js'
import {scans} from './props.js'
import {prop19} from './set19.js'
import {number28} from './works28.js'
const PI=Math.PI,V=T.Vector3
export function detailKit15(game){
  const world=new T.Group(),field=new T.Group(),view=new T.Group()
  world.name='临时阵地与军需';field.name='沿街火力点';view.name='当班装备'
  world.visible=field.visible=view.visible=false
  game.scene.add(world,field);game.hands.add(view)
  const steel=new T.MeshStandardMaterial({color:0x5a5950,roughness:.5,metalness:.68,normalMap:scans.patina_nor_gl,roughnessMap:scans.patina_Rough})
  const brass=new T.MeshStandardMaterial({color:0xc39448,roughness:.47,metalness:.7})
  const wood=new T.MeshStandardMaterial({color:0xa8875e,roughness:.89,map:scans.wood_Diffuse,normalMap:scans.wood_nor_gl})
  const cloth=new T.MeshStandardMaterial({color:0xb09b6a,roughness:.89,map:scans.jute_Diffuse})
  const black=new T.MeshStandardMaterial({color:0x181b19,roughness:.66,metalness:.37})
  const edge=new T.MeshStandardMaterial({color:0x86857b,metalness:.67,roughness:.4})
  const cylinder=new T.CylinderGeometry(1,1,1,36)
  const light=new T.MeshBasicMaterial({color:new T.Color(4.76,2.26,.63)})
  const mark=new T.MeshStandardMaterial({roughness:.93,map:texture(512,128,p=>{
    p.fillStyle='#bba782';p.fillRect(0,0,512,128)
    p.fillStyle='#493221';p.textAlign='center';p.font='76px KaiTi, serif';p.fillText('用 急  營 一',256,89)
    p.strokeStyle='#614a39';p.lineWidth=3;p.strokeRect(9,8,494,111)
  },false)})
  const models={}
  function piece(key,make){
    const group=models[key]=new T.Group(),b=batches(group)
    const rod=(m,x,y,z,r,len,rx=0,rz=0)=>b.put(cylinder,m,x,y,z,r,len,r,rx,0,rz)
    make(b,rod,group);b.finish()
    group.visible=false;group.name=key;world.add(group)
    return group
  }
  const orb=new T.SphereGeometry(1,14,9)
  // Reuse the player's anatomical hand and the actual folded tunic sleeve.
  // The local Y axis of the clenched palm is the item's handle. Build once
  // per load, with shared vertex buffers and separate finger weights.
  const source=game.weapon.root.getObjectByName?.('hand')
  const armSource=game.weapon.root.getObjectByName?.('forearm')
  const towards=new V(0,0,1)
  function hold(parent,side,x,y,z,axis='upright',scale=1,open=0){
    if(!source||!armSource)return
    const mirror=new T.Group()
    mirror.scale.set(side*.001*scale,.001*scale,.001*scale)
    parent.add(mirror)
    const hand=source.clone(),sleeve=armSource.clone()
    hand.name=side<0?'托物 · 左掌':'托物 · 右掌'
    sleeve.name='承重袖口'
    hand.visible=sleeve.visible=true
    hand.position.set(0,0,0);hand.rotation.set(0,0,0)
    if(axis==='under')hand.rotation.set(0,0,-PI/2)
    if(axis==='rail')hand.rotation.set(PI/2,-.28,0,'ZYX')
    if(axis==='edge')hand.rotation.set(.112,-.35,-.12,'YXZ')
    hand.position.set(x*side*1000/scale,y*1000/scale,z*1000/scale)
    hand.position.sub(new V(0,-14,0).applyQuaternion(hand.quaternion))
    for(const part of hand.children)if(part.morphTargetInfluences){
      const m=part.morphTargetInfluences
      m.fill(0);m[6]=1-open;m[7]=open
    }
    const wrist=new V(49,-28,55).applyQuaternion(hand.quaternion).add(hand.position)
    const direction=axis==='under'?new V(240,-206,307):axis==='rail'?new V(172,-193,363):
      axis==='edge'?new V(165,-208,309):new V(153,-193,319)
    sleeve.position.copy(wrist)
    sleeve.scale.set(.918,.918,1.12)
    sleeve.quaternion.setFromUnitVectors(towards,direction.normalize())
    sleeve.position.addScaledVector(direction,-10)
    mirror.add(hand,sleeve)
  }
  const lathe=(rows,n=48)=>new T.LatheGeometry(rows.map(([y,r])=>new T.Vector2(r,y)),n)
  const fine=new T.CylinderGeometry(1,1,1,14)
  const bronze=new T.MeshStandardMaterial({color:0xb77746,metalness:.72,roughness:.44})
  const enamel=new T.MeshStandardMaterial({color:0x53605a,map:scans.patina_Diffuse,normalMap:scans.patina_nor_gl,metalness:.48,roughness:.63})
  enamel.color.multiplyScalar(3.23)
  const iron=new T.MeshStandardMaterial({color:0x29313a,normalMap:scans.patina_nor_gl,roughnessMap:scans.patina_Rough,metalness:.66,roughness:.67})
  iron.normalScale.setScalar(.42)
  const walnut=new T.MeshStandardMaterial({color:0xd1af89,map:scans.weapon_walnut||scans.wood_Diffuse,normalMap:scans.wood_nor_gl,roughness:.58})
  walnut.normalScale.setScalar(.56)
  const grip=lathe([[-.061,0],[-.061,.014],[-.058,.018],[-.054,.019],[-.049,.016],[-.042,.016],
    [-.037,.018],[.035,.018],[.042,.0158],[.049,.016],[.054,.019],[.058,.018],[.061,.014],[.061,0]])
  function shaft(b,x,y,z,rx=0,rz=0){
    b.put(grip,walnut,x,y,z,1,1,1,rx,0,rz)
    for(const s of [-1,1]){
      b.put(cylinder,edge,x-.064*s*Math.sin(rz),y+.064*s*Math.cos(rz)*Math.cos(rx),z+.064*s*Math.sin(rx),.016,.008,.016,rx,0,rz)
    }
  }
  const handle=(b,x,y)=>{
    for(const s of [-1,1]){
      b.box(steel,x*s,y,0,.012,.088,.176)
      for(const j of [-1,1]){
        b.put(cylinder,edge,(x+.028)*s,y,j*.076,.008,.061,.008,0,0,PI/2)
        b.put(cylinder,brass,(x+.009)*s,y+.023,j*.066,.006,.009,.006,0,0,PI/2)
      }
      b.put(cylinder,steel,(x+.058)*s,y,0,.009,.16,.009,PI/2)
      shaft(b,(x+.058)*s,y,0,PI/2)
    }
  }
  piece('case',(b,rod)=>{
    handle(b,.289,.21)
    for(let i=-2;i<=2;i++)b.box(wood,i*.113,.16,0,.112,.301,.35,0,0,0,i%2===0?0xbcb3a2:0xd6cbbd)
    for(const side of [-1,1]){
      const x=.215*side
      b.box(wood,x,.156,0,.052,.319,.37)
      for(let k=-1;k<=1;k+=2){
        b.box(steel,x,.15,k*.187,.031,.315,.003)
        for(const y of [.024,.167,.28])rod(brass,x,y,k*.19,.005,.006,PI/2)
      }
      b.box(steel,x,.318,0,.031,.007,.375)
    }
    b.box(mark,0,.196,.176,.31,.079,.004)
    b.box(steel,0,.289,.18,.076,.061,.015)
    rod(brass,0,.284,.191,.01,.022,PI/2)
  })
  piece('water',(b,rod)=>{
    const shell=lathe([[0,0],[0,.16],[.017,.16],[.363,.194],[.382,.196],[.387,.195],[.387,.191],[.382,.19],[.025,.156],[.024,0]],64)
    b.put(shell,enamel,0,0,0,1,1,1)
    rod(black,0,.328,0,.184,.008)
    // A shallow pool, radial capillary waves and a darker meniscus at
    // the wall. Reflect the same light probes used by the first-person rig.
    const water=new T.MeshStandardMaterial({color:0x4e6365,roughness:.188,metalness:.39,vertexColors:true,normalMap:scans.patina_nor_gl})
    water.normalScale.setScalar(.127)
    const film=new T.RingGeometry(.00001,.184,92,39)
    const v=film.attributes.position,shade=new Float32Array(v.count*3)
    for(let i=0;i<v.count;i++){
      const x=v.getX(i),y=v.getY(i),r=Math.hypot(x,y)
      const wave=Math.sin(Math.hypot(x+.083,y-.02)*141)*.00081+Math.sin(Math.hypot(x-.101,y+.078)*217)*.0004
      const crest=Math.sin(r*182-2.4*y)*.00053
      const wall=T.MathUtils.smoothstep(r,.154,.184),edge=T.MathUtils.smoothstep(r,.178,.184)
      const a=.66+71*wave+.13*Math.cos(115*r+29*x)-.34*wall+.14*edge
      v.setZ(i,wave+crest+.00185*edge)
      shade[3*i]=a*.92;shade[3*i+1]=a;shade[3*i+2]=a*1.04
    }
    film.setAttribute('color',new T.BufferAttribute(shade,3));film.computeVertexNormals()
    b.put(film,water,0,.335,0,1,1,1,-PI/2)
    for(const [r,y] of [[.195,.386],[.161,.018],[.181,.236],[.173,.145]]){
      b.put(new T.TorusGeometry(r,.0043,9,64),edge,0,y,0,1,1,1,PI/2)
    }
    for(const s of [-1,1]){
      const x=.193*s
      b.box(steel,x,.346,0,.011,.066,.041)
      b.put(cylinder,edge,x,.353,0,.013,.033,.013,0,0,PI/2)
      for(const j of [-1,1])b.put(fine,brass,x+.006*s,.327,j*.012,.004,.006,.004,0,0,PI/2)
    }
    const points=Array.from({length:22},(_,k)=>{
      const a=k*PI/21
      return new V(.203*Math.cos(a),.353+.193*Math.sin(a),0)
    })
    b.put(new T.TubeGeometry(new T.CatmullRomCurve3(points),43,.0047,12,false),edge,0,0,0,1,1,1)
    shaft(b,0,.545,0,0,PI/2)
  })
  piece('wire',(b,rod)=>{
    for(const s of [-1,1]){
      rod(wood,.147*s,.206,0,.205,.029,0,PI/2)
      rod(iron,.166*s,.206,0,.062,.01,0,PI/2)
      for(const radius of [.193,.201]){
        const rim=new T.TorusGeometry(radius,.0046,9,54)
        b.put(rim,steel,.162*s,.206,0,1,1,1,0,PI/2)
      }
      for(let j=0;j<8;j++){
        const a=j*PI/4
        b.put(fine,brass,.166*s,.206+.085*Math.cos(a),.085*Math.sin(a),.008,.012,.008,0,0,PI/2)
      }
      shaft(b,.241*s,.205,0,0,PI/2)
    }
    rod(black,0,.206,0,.165,.272,0,PI/2)
    const binding=new T.TorusGeometry(.1773,.0021,8,72)
    for(const side of [-1,1]){
      for(let i=-1;i<=1;i++)b.put(binding,cloth,side*.095+i*.0037,.206,0,1,1,1,.03*side,PI/2,-.027*side)
      const x=.093*side
      b.put(orb,cloth,x,.355,.101,.008,.005,.009)
      b.put(fine,cloth,x+.008*side,.353,.109,.002,.029,.002,.59,0,-.83*side)
    }
    // The final loose turn crosses the parallel windings. A small
    // tie holds it in place so it never cuts into the player's fingers.
    const wrap=[]
    for(let i=0;i<=34;i++){
      const a=-1.13+i*.095
      wrap.push(new V(-.107+.00661*i,.206+.1768*Math.cos(a),.1768*Math.sin(a)))
    }
    b.put(new T.TubeGeometry(new T.CatmullRomCurve3(wrap),56,.0046,10),iron,0,0,0,1,1,1)
    const coil=new T.TorusGeometry(.17,.0056,10,54)
    for(let i=-12;i<=12;i++)b.put(coil,i%7?iron:black,.0109*i,.206,0,1,1,1,.007*i,PI/2,.015)
    rod(brass,0,.205,0,.021,.37,0,PI/2)
    rod(steel,0,.205,0,.012,.642,0,PI/2)
  })
  piece('sand',b=>{
    for(let i=0;i<2;i++){
      b.put(orb,cloth,0,.109+i*.158,0,.331,.129,.198,0,i*.258,0)
      b.put(orb,cloth,-.282,.105+i*.168,0,.091,.058,.082)
    }
  })
  for(const key of ['medicine','letters']){
    piece(key,(b,rod)=>{
      handle(b,.216,.182)
      b.box(cloth,0,.137,0,.415,.263,.254)
      b.box(wood,0,.272,0,.43,.022,.269)
      for(const s of [-1,1])b.box(black,s*.154,.146,0,.028,.289,.279)
      if(key==='medicine')for(let j=0;j<2;j++){
        b.box(mark,0,.287,0,j?.047:.182,.005,j?.182:.047,0,0,0,0xbd2621)
        b.box(mark,0,.148,.13,j?.047:.182,j?.182:.047,.005,0,0,0,0xbd2621)
      }else for(let i=0;i<7;i++)b.box(mark,0,.29+i*.008,0,.243,.009,.141,0,.046*i,0)
    })
  }
  piece('phone',(b,rod)=>{
    b.box(wood,0,.193,0,.562,.379,.221)
    b.box(black,0,.196,.109,.52,.343,.014)
    for(let x=-2;x<=2;x++)for(let j=0;j<4;j++){
      rod(brass,x*.081,.082+j*.073,.12,.021,.021,PI/2)
      rod(black,x*.081,.082+j*.073,.133,.012,.007,PI/2)
    }
    for(let k=0;k<4;k++)rod(steel,0,.395+k*.022,0,.021,.16,0,PI/2)
    for(const side of [-1,1])rod(black,.11*side,.437,0,.045,.064,0,PI/2)
  })
  piece('lamp',(b,rod)=>{
    rod(steel,0,.167,0,.146,.311);rod(brass,0,.304,0,.151,.033)
    rod(black,0,.359,0,.101,.09);rod(light,0,.236,.13,.063,.062,PI/2)
    for(let k=-2;k<=2;k++)b.box(steel,0,.23+.026*k,.166,.149,.008,.046,-.42)
  })
  const belt=new T.Group(),mg=new T.Group(),barrel=new T.Group()
  view.add(mg);mg.add(barrel,belt)
  {
    const b=batches(mg),m=batches(barrel),links=batches(belt)
    const turn=PI/2
    const {sin,cos}=Math
    // Rounded receiver plates, guide rails and interrupted rolled edge.
    function plate(width,height,length,radius){
      const path=new T.Shape(),x=width*.5,y=height*.5,r=radius
      path.moveTo(-x+r,-y)
      path.lineTo(x-r,-y);path.quadraticCurveTo(x,-y,x,-y+r)
      path.lineTo(x,y-r);path.quadraticCurveTo(x,y,x-r,y)
      path.lineTo(-x+r,y);path.quadraticCurveTo(-x,y,-x,y-r)
      path.lineTo(-x,-y+r);path.quadraticCurveTo(-x,-y,-x+r,-y)
      const g=new T.ExtrudeGeometry(path,{depth:length,curveSegments:5,bevelSegments:3,steps:1,bevelSize:.0017,bevelThickness:.0018})
      g.translate(0,0,-length*.5)
      const a=g.attributes.position,uv=g.attributes.uv
      for(let i=0;i<a.count;i++)uv.setXY(i,3.7*a.getX(i)+1.37*a.getZ(i),3.91*a.getY(i)+2.98*a.getZ(i))
      return g
    }
    const endcap=plate(.105,.102,.028,.013)
    const slide=plate(.094,.026,.327,.011)
    b.put(plate(.103,.096,.381,.009),iron,0,-.004,-.009,1,1,1)
    b.put(endcap,steel,0,.002,.192,1,1,1)
    b.put(plate(.088,.077,.007,.009),iron,0,.002,.208,1,1,1)
    b.put(slide,steel,0,.049,-.011,1,1,1)
    b.put(plate(.083,.009,.263,.0033),iron,0,.064,-.016,1,1,1)
    b.put(endcap,steel,0,.001,-.211,1,1,1)
    const nose=(dst,mat,x,y,z,r,h)=>dst.put(cylinder,mat,x,y,z,r,h,r,turn)
    const cross=(dst,mat,x,y,z,r,h)=>dst.put(cylinder,mat,x,y,z,r,h,r,0,0,turn)
    const capTop=lathe([[-.006,.019],[-.004,.022],[.002,.022],[.004,.021],[.005,.018],[.005,.008],[.004,.007],[.003,.005],[.003,.00001]],36)
    const screw=(x,y,z,r,spin)=>{
      nose(b,black,x,y,z,r*1.17,.003)
      nose(b,edge,x,y,z+.0017,r,.003)
      b.box(black,x,y,z+.00348,.00127,r*1.63,.0007,0,0,spin)
    }
    // Rear disk, grip yoke and positive-stop cover latch.
    nose(b,black,0,.002,.216,.032,.014)
    nose(b,steel,0,.002,.224,.027,.005)
    b.put(new T.TorusGeometry(.026,.0012,8,44),edge,0,.002,.226,1,1,1)
    nose(b,iron,0,.002,.228,.021,.006)
    screw(0,.002,.232,.009,.51)
    for(let j=0;j<12;j++){
      const a=j*PI/6
      b.box(edge,.023*sin(a),.002+.023*cos(a),.228,.002,.004,.003,0,0,-a)
    }
    cross(b,iron,0,.033,.168,.016,.128)
    cross(b,edge,0,.039,-.177,.010,.118)
    for(const side of [-1,1]){
      const v=side
      b.box(steel,v*.053,-.014,-.028,.008,.061,.295)
      nose(b,edge,v*.049,.041,-.016,.0027,.33)
      nose(b,steel,v*.035,.066,-.013,.0031,.226)
      nose(b,black,v*.037,.067,-.011,.0013,.199)
      b.box(iron,v*.023,.067,-.046,.011,.007,.118)
      for(let j=0;j<17;j++)b.box(j%4?steel:edge,v*.024,.071,-.097+.0064*j,j%4?.006:.011,.0011,.00092)
      for(const y of [-.034,.037])screw(v*.036,y,.214,.00464,(.45+3*y)*v)
      for(let j=-4;j<5;j++){
        const z=j*.035-.03
        cross(b,black,.058*v,-.023,z,.0057,.002)
        cross(b,edge,.059*v,-.023,z,.0042,.004)
        b.put(orb,edge,.048*v,.052,z,.004,.0033,.004)
      }
      cross(b,iron,v*.072,-.052,.164,.015,.061)
      cross(b,steel,v*.083,.023,.164,.013,.047)
      b.box(iron,.085*v,-.022,.166,.022,.073,.026)
      b.put(grip,walnut,v*.097,-.025,.18,1.07,1.04,1.07)
      b.put(cylinder,steel,v*.097,-.09,.18,.022,.012,.022)
      b.put(capTop,steel,v*.097,.04,.18,1,1,1)
      b.put(cylinder,edge,v*.097,.039,.18,.02235,.00094,.02235)
      b.put(cylinder,iron,v*.097,.044,.18,.0066,.0026,.0066)
      b.box(black,v*.097,.0454,.18,.011,.00058,.00143,0,-v*.67)
      for(let k=0;k<15;k++){
        const a=k*PI*2/15
        b.box(iron,v*.097+.0217*Math.sin(a),.037,.18+.0217*Math.cos(a),.0012,.0036,.0013,0,a)
      }
      hold(mg,v,.097*v,-.025,.18,'upright',1.05)
    }
    b.put(plate(.038,.013,.057,.004),steel,0,.071,.116,1,1,1)
    for(const x of [-.014,.014])nose(b,edge,x,.071,.144,.0022,.018)
    cross(b,edge,0,.061,.141,.005,.046)
    b.box(iron,0,.077,.125,.022,.014,.026)
    for(let j=0;j<7;j++)b.box(edge,0,.084,.115+.0031*j,.021,.001,.001)
    // A stamped field serial on the rear face and a hinged feed chute.
    const stamp=new T.MeshStandardMaterial({roughness:.6,metalness:.35,map:texture(512,104,p=>{
      p.fillStyle='#2a3030';p.fillRect(0,0,512,104)
      p.strokeStyle='#706f64';p.lineWidth=5;p.strokeRect(5,5,502,94)
      p.font='bold 58px KaiTi,SimSun,serif';p.fillStyle='#bbaf92';p.textAlign='center';p.textBaseline='middle'
      p.fillText('№  0716',256,54)
    },false)})
    b.flat(stamp,0,.044,.210,.056,.0114)
    b.box(iron,-.063,.012,.011,.031,.013,.067)
    b.box(steel,-.071,.034,.011,.045,.006,.065,.008,0,.079)
    cross(b,edge,.066,.04,.012,.009,.041)
    b.put(cylinder,iron,.083,.022,.012,.01,.048)
    cross(b,steel,.083,-.002,.012,.014,.029)
    b.put(cylinder,walnut,.103,-.014,.012,.014,.057)
    // Water jacket, turned ferrules, filling cap, long highlights on the
    // four longitudinal flutes and a stepped cone at the muzzle.
    const jacket=lathe([[-.715,.015],[-.707,.036],[-.697,.045],[-.687,.049],[-.68,.051],
      [-.656,.051],[-.651,.048],[-.278,.048],[-.267,.054],[-.231,.054],[-.217,.049]],64)
    m.put(jacket,iron,0,0,0,1,1,1,turn)
    for(const z of [-.68,-.653,-.279,-.251,-.229])nose(m,steel,0,0,z,.055,.012)
    for(const z of [-.683,-.657,-.275,-.255,-.227])nose(m,edge,0,0,z,.0556,.0027)
    for(let k=0;k<12;k++){
      const a=k*PI/6
      nose(m,steel,.047*cos(a),.047*sin(a),-.464,.0021,.364)
    }
    for(const y of [.05,.057,.064])m.put(cylinder,y===.057?iron:edge,-.028,y,-.305,.011,.006,.011)
    for(const [z,r,h,mat] of [[-.724,.024,.077,steel],[-.744,.029,.013,black],[-.793,.022,.078,iron],[-.84,.027,.028,steel],[-.855,.028,.004,edge]])nose(m,mat,0,0,z,r,h)
    // Open aperture. Both sight centres follow the reticle axis; nothing
    // crosses the central gap when the weapon is held or zoomed in.
    m.box(steel,0,.069,-.664,.007,.039,.019)
    m.box(black,0,.089,-.664,.0034,.012,.006)
    for(const side of [-1,1])m.box(iron,side*.018,.071,-.665,.004,.034,.027,0,0,-.128*side)
    b.put(new T.TorusGeometry(.020,.0023,14,64),iron,0,.116,.064,1,1,1)
    b.put(new T.TorusGeometry(.0181,.00058,8,64),edge,0,.116,.065,1,1,1)
    b.box(iron,0,.084,.064,.014,.029,.012)
    cross(b,steel,0,.079,.064,.006,.041)
    for(const side of [-1,1]){
      cross(b,edge,.02*side,.079,.064,.007,.006)
      b.box(black,side*.024,.08,.064,.005,.026,.026)
    }
    // Canvas belt with recessed primers, shouldered cases, separate
    // copper jackets and two lines of repeating reinforcement stitches.
    const cartridge=lathe([[-.035,.0035],[-.026,.00376],[-.021,.0052],[.026,.00585],[.027,.00518],
        [.0286,.00535],[.029,.00597],[.031,.00597],[.031,.0001]],18)
    const tip=lathe([[-.056,.0005],[-.051,.0022],[-.043,.0037],[-.035,.00365]],18)
    for(let i=0;i<29;i++){
      const a=i*.079,x=-.061-.182*sin(a)-.00185*i,y=.023-.182*(1-cos(a)),z=.012+.0009*cos(i*2.41)
      const tone=i%5===0?0xe9b892:i%3===0?0xeacdb9:0xf8eee1
      links.put(cartridge,brass,x,y,z,1,1,1,turn,0,0,tone)
      links.put(tip,bronze,x,y,z,1,1,1,turn)
      links.put(fine,bronze,x,y,z+.0318,.00275,.00165,.00275,turn)
      links.put(fine,black,x,y,z+.0327,.00092,.00041,.00092,turn)
      links.box(cloth,x-.00151*sin(a),y+.00151*cos(a),z+.003,.0157,.011,.032,0,0,a)
      for(const k of [-1,1])links.box(wood,x-.0071*sin(a),y+.0071*cos(a),z+.003+k*.011,.008,.00094,.00135,0,0,a)
    }
    b.finish();m.finish();links.finish()
  }
  const halo=gradient([[0,'#ffffff'],[.17,'#ffdc87ed'],[.44,'#f9893680'],[1,'#e03c1c00']])
  function sprite(parent,map,add=true){
    const o=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false,toneMapped:false,blending:add?T.AdditiveBlending:T.NormalBlending}))
    parent.add(o);return o
  }
  const target=sprite(field,halo),flash=sprite(mg,halo)
  const red=new T.Color(4,1.87,.62)
  target.material.color.copy(red);flash.material.color.copy(red)
  flash.position.set(0,.001,-.862)
  const flames=Array.from({length:5},(_,i)=>{
    const map=scans.flames.clone()
    map.repeat.set(.49,.49);map.offset.set(i%2*.5+.005,Math.floor((i%4)/2)*.5+.005)
    const o=sprite(world,map);o.material.color.copy(red);o.center.set(.5,.053)
    o.position.set(Math.sin(2.4*i)*.32,.11,Math.cos(2.4*i)*.28)
    return o
  })
  const carried={}
  for(const k of ['medicine','letters','water','case','wire','sand']){
    const q=carried[k]=models[k].clone()
    view.add(q)
    q.traverse(o=>{o.castShadow=false;o.receiveShadow=false})
    if(k==='water')hold(q,1,0,.545,0,'under')
    else for(const side of [-1,1]){
      if(k==='wire')hold(q,side,.239*side,.205,0,'under',1.14)
      else if(k==='sand')hold(q,side,.284*side,.192,.068,'edge',1.25,.38)
      else{
        const box=k==='case'
        hold(q,side,side*(box?.347:.274),box?.21:.182,0,'rail',box?1.19:1.07)
      }
    }
  }
  if(scans.foundry28?.metadata?.ninthheld28){
    const m=prop19('ninthheld28'),case9=carried.ninth28=new T.Group()
    const body=new T.Mesh(m.g,m.mat)
    const card=new T.Mesh(new T.PlaneGeometry(.351,.179),number28())
    card.rotation.x=-PI*.5;card.position.y=.302
    case9.name='九号箱 · 两侧提手'
    case9.add(body,card)
    for(const side of [-1,1])hold(case9,side,side*.407,.192,0,'rail',1.137)
    view.add(case9)
  }
  const warm=()=>{
    mg.visible=true;view.visible=true;mg.position.set(0,-.13,-.59)
    for(const x of Object.values(carried)){x.visible=true;x.position.set(0,-.53,-.75)}
    target.visible=field.visible=true;target.position.set(0,1,1.5)
    world.visible=true;world.position.set(0,0,1.41)
    for(const x of Object.values(models))x.visible=true
  }
  const dutyUI=document.getElementById('duty15')
  const reset=()=>{
    dutyUI.classList.remove('parcel28')
    for(const g of [world,field,view,mg,...Object.values(carried),...Object.values(models)])g.visible=false
    game.weapon.root.visible=true
  }
  function show(s,d,q,p){
    const t=s.time,w=p.walk
    const ninth=!!carried.ninth28&&s.place==='whRail18'&&s.frontRun?.chapter===8&&d.parcel==='case'
    if(dutyUI.classList.contains('parcel28')!==ninth)dutyUI.classList.toggle('parcel28',ninth)
    const carry=ninth?'ninth28':d.parcel||'',def=d.on&&q.kind!=='spot'
    view.visible=!!carry||def
    mg.visible=def
    game.weapon.root.visible=!s.p.haul29&&!s.p.rim29&&!view.visible&&s.place!=='handover22'&&!s.disarmed24
    if(def){
      const u=d.recoil
      const change=d.loading?Math.sin(PI*Math.min(1,d.loading/2.32)):0
      mg.position.set(0,-.11425-.071*change+.002*u,-.529+.056*d.zoom+.023*u+.027*change)
      mg.rotation.set(.027+.016*u+.137*change,0,-.158*change)
      barrel.position.z=u*.034;belt.position.x=.008*Math.sin(t*53)*u
      flash.visible=u>.52;flash.scale.setScalar(.53*u)
    }
    for(const [key,obj] of Object.entries(carried)){
      obj.visible=key===carry
      if(!obj.visible)continue
      const water=carry==='water',wire=carry==='wire',chest=carry==='case',sack=carry==='sand'
      const size=ninth?.861:wire?.856:chest?.894:sack?.842:1
      const side=.017*Math.cos(w)*p.move
      obj.scale.setScalar(size)
      obj.position.set((water?.129:0)+side,-(ninth?.384:water?.635:wire?.386:chest?.38:sack?.408:.391)+.012*Math.sin(w*2)*p.move,-(ninth?.739:water?.565:wire?.551:.594))
      obj.rotation.set((water?.029:.098)+.021*Math.sin(w)*p.move,water?-.106:-.042,.029*Math.cos(w)*p.move)
    }
    const fire=q.kind==='fire',kind=q.kind==='deliver'?null:q.kind==='load'?q.item:q.kind==='pump'?'water':q.kind==='lamp'?'lamp':q.kind==='phone'?'phone':fire?'sand':null
    world.visible=s.floor===q.n&&!!kind&&!q.pickup28&&!q.receiver29
    if(world.visible){
      const z=q.z,pad=z>24&&z<26||z===17.05||z===5.8&&q.x===1.75
      world.position.set(q.x,pad?.87:.005,z)
      for(const [key,obj] of Object.entries(models))obj.visible=key===kind
      for(let i=0;i<flames.length;i++){
        const o=flames[i];o.visible=fire
        if(!fire)continue
        const size=(1.36+.146*Math.sin(11*t+i))*(1-.267*d.score)
        o.scale.set(size*.81,size,1);o.material.rotation=.08*Math.cos(t*7+i)
      }
    }
    field.visible=d.on&&q.kind!=='air'&&d.armed
    if(field.visible){
      target.position.copy(d.target);target.visible=true
      const flare=Math.pow(.5+.5*Math.cos(t*14),3)
      target.scale.setScalar(.54+.97*flare)
      target.material.opacity=.43+.56*flare
    }
  }
  game.scene.userData.grip29=hold
  game.scene.userData.warmDuty15={warm,reset}
  reset()
  return {show,reset}
}
