import * as T from '../vendor/three.module.js'
import {batches,texture} from './materials.js'
import {scans} from './props.js'
const PI=Math.PI
export function stations(a){
  const {m,b:{box,put,flat,tube},crate,sandbags,sign,lantern,lamp,beam,block,shadow,group,sphere,ring,R,pick,rand}=a
  // The loading dock, west of the crossing.
  const walls=(mat,x,y,z,w,h,d,color=0xffffff)=>{
    box(mat,x,y,z,w,h,d,0,0,0,color)
    block(x,z,w,d,y+h*.5,Math.max(0,y-h*.5))
  }
  walls(m.wall,-19.82,2.3,-12,.72,4.63,9)
  walls(m.wall,-15.54,2.3,-16.08,9.1,4.79,.67)
  walls(m.brick,-15.54,2.3,-7.9,9.2,4.79,.65)
  walls(m.wall,-15.65,4.45,-12,9.1,.43,8.8)
  walls(m.wall,-11.34,9.51,-12,.73,12.37,8.02)
  for(let s of [-1,1]){
    walls(m.wall,-11.36,1.85,-12+3.19*s,.71,3.71,1.97)
    for(let i=0;i<4;i++){
      box(m.brick,-11.14,3.81+3*i,-12+2*s,.56,2.9,3.9)
      for(let j=0;j<4;j++){
        const z=-12+s*(j+.5)
        box(m.dark,-10.82,4.28+3*i,z,.086,1.66,.94)
        box(m.wood,-10.77,4.28+3*i,z,.081,.065,.94)
        box(m.wood,-10.77,4.28+3*i,z,.078,1.66,.046)
      }
    }
    box(m.steel,-11.79,1.73,-12+2.21*s,.37,3.5,.21)
    for(let j=0;j<19;j++)box(m.steel,-11.97,.09+j*.17,-12+2.21*s,.026,.029,.226)
    for(let j=0;j<11;j++)box(m.wood,-11.85,1.67,-12+s*(2.28+j*.13),.112,3.36,.126,0,0,0,0x716055)
    for(let y of [.27,2.89])box(m.steel,-11.95,y,-12+2.94*s,.09,.109,1.44)
    box(m.steel,-11.96,1.68,-12+s*2.91,.071,.132,3.4,s*1.17)
    tube(m.rust,-13.43,1.8,-12+s*3.42,.058,4.31,.058)
    for(let y of [.83,1.26,2.1,2.53])tube(m.steel,-13.43,y,-12+s*3.42,.079,.084,.079)
  }
  for(let i=0;i<3;i++){
    const x=-18.9+3.07*i
    box(m.wall,x,3.945,-12,.43,.61,7.85)
    for(let side of [-1,1]){
      walls(m.plaster,x,1.9,-12+3.48*side,.51,3.79,.52)
      box(m.dark,x,.56,-12+3.48*side,.57,1.12,.58)
      box(m.paint,x,1.066,-12+3.48*side,.577,.056,.587,0,0,0,0x74463a)
    }
  }
  sign('四行倉庫',-10.76,3.52,-12,2.84,.625,PI/2,'#232928')
  sign('出貨口',-12.063,3.49,-12,1.68,.48,-PI/2,'#182827')
  crate(-17.92,-9.33,1.28,1.09,1.03);crate(-17.92,-9.33,1.28,.98,1.03,1.09)
  crate(-16.55,-9.33,1.21,1.09,1.03)
  crate(-14.76,-14.66,1.29,.89,1.06);crate(-13.32,-14.63,1.24,.89,1.02)
  sandbags(-11.26,-14.67,3,4,1)
  lantern(-14.33,.909,-14.28,12)
  // Wounded soldier's shelter; a kit lying open, litter and dropped bandages.
  const white=0xdacebe
  function kit(x,y,z,turn){
    box(m.wood,x,y+.193,z,.724,.392,.466,0,turn,0,0x686e4e)
    for(let s of [-1,1]){
      const a=x+s*.249*Math.cos(turn),b=z-s*.249*Math.sin(turn)
      box(m.steel,a,y+.197,b,.048,.416,.497,0,turn)
    }
    const u=x+Math.sin(turn)*.24,v=z+Math.cos(turn)*.24
    box(m.paint,u,y+.211,v,.232,.231,.016,0,turn,0,white)
    for(let i=0;i<2;i++)box(m.paint,u+.01*Math.sin(turn),y+.211,v+.01*Math.cos(turn),i?.16:.064,i?.064:.16,.018,0,turn,0,0x9c2d23)
  }
  const cloth=new T.MeshStandardMaterial({color:white,map:scans.jute_Diffuse,normalMap:scans.jute_nor_gl,roughness:.84})
  function bed(x,z,used=false){
    for(let s of [-1,1]){
      beam(m.wood,[x-1.215,.351,z+.344*s],[x+1.215,.351,z+.344*s],.031)
      for(let q of [-1,1]){
        beam(m.steel,[x+s*.77,.36,z+q*.31],[x+s*.77,.031,z-.176*q],.022)
        beam(m.steel,[x+s*.77,.208,z+q*.293],[x+s*.51,.337,z+q*.293],.012)
      }
    }
    box(cloth,x,.318,z,1.95,.089,.726)
    put(sphere,cloth,x+.69,.394,z,.239,.102,.331)
    if(used){
      for(let i=0;i<9;i++)put(sphere,cloth,x-.72+i*.146,.424,z,.206,.081+.077*Math.sin(i*.38),.339,0,0,0,0x61665f)
    }
    shadow(x,z,3.13,1.74);block(x,z,2.34,.72,.505)
  }
  bed(-3.945,-8.71)
  kit(-2.16,.014,-9.34,PI+.419);block(-2.16,-9.34,.8,.58,.44)
  box(m.wood,-2.16,.535,-9.11,.724,.363,.048,-.414,.27,0,0x654930)
  for(let i=0;i<7;i++)tube(cloth,-2.38+R(-.25,.25),.066,-9.14+R(-.133,.24),.047,.116,.047,0,0,R(0,1.9))
  crate(-1.27,-8.74,.79,.508,.634)
  lantern(-1.34,.539,-8.98,9.6)
  // A timber-bound movable cordon and weapon rack. Visitors approach
  // from -Z, where the pole lamps and enamel plates are visible.
  const incoming=new T.Group(),pending=new T.Group()
  incoming.name='上交的步槍';pending.name='交給收信員的家書'
  group.add(incoming,pending)
  for(let x of [14.39,19.69]){
    const wide=2.14
    for(let d of [-.775,.775]){
      const px=x+d
      for(let k of [-1,1])beam(m.wood,[px,.034,1.4+.54*k],[px,1.53,1.4-.39*k],.059)
    }
    box(m.wood,x,.484,1.4,wide,.124,.095)
    box(m.wood,x,1.055,1.4,wide,.308,.079)
    for(let j=0;j<10;j++){
      box(m.paint,x+(j-4.5)*.204,1.05,1.35,.194,.302,.047,0,0,0,j%2?0x613d30:0xeee5cf)
    }
    block(x,1.4,2.13,.94,1.49)
    shadow(x,1.4,2.8,1.4)
  }
  sign('止步',14.439,1.526,1.39,1.475,.488,PI,'#6a2a21','#fff4dc','HALT')
  sign('交械處',19.692,1.551,1.39,1.623,.496,PI,'#243539','#fbdfac','ARMS')
  for(let i=0;i<5;i++)crate(13.86,3.1+i*.933,1.06,.737,.801)
  // Rack plinth on the eastern side.
  box(m.wood,19.14,.117,3.56,.575,.215,2.52)
  for(const z of [2.37,4.75]){
    box(m.wood,19.19,.548,z,.11,1.06,.092)
    beam(m.steel,[18.9,.125,z],[19.17,.679,z],.035)
    beam(m.steel,[19.43,.125,z],[19.17,.679,z],.035)
  }
  box(m.wood,19.138,1.022,3.56,.08,.11,2.54)
  for(let j=0;j<11;j++)box(m.wood,19.065,1.04,2.452+j*.222,.159,.064,.052)
  block(19.15,3.6,.737,2.66,1.35);shadow(19.05,3.58,1.46,4.11)
  function rifle(j,B,T){
    const x=18.96,z=2.569+j*.222,tilt=.112
    B(m.wood,x+.009,.421,z,.122,.455,.054,0,0,0,0x743b20)
    B(m.steel,x+.009,.211,z,.128,.026,.058)
    B(m.wood,x+.026,.827,z,.069,.734,.048,0,0,-.053,0x865030)
    B(m.steel,x+.021,.712,z,.073,.219,.052,0,0,-.072)
    B(m.steel,x+.07,.477,z,.031,.147,.034,0,0,-.131)
    B(m.wood,x+.063,.892,z,.04,.636,.037,0,0,-.046,0x6c351c)
    T(m.steel,x+.012,1.127,z,.014,.615,.014,0,0,-.029)
    T(m.steel,x+.026,1.333,z,.021,.093,.021)
    B(m.steel,x-.004,1.412,z,.038,.027,.018)
    for(let i=0;i<2;i++)B(m.steel,x+.04,.894+i*.25,z,.113,.027,.057)
  }
  const gun=batches(incoming)
  for(const j of [0,1,2,4,6,7,8])rifle(j,box,tube)
  rifle(3,gun.box,gun.tube);gun.finish()
  crate(19.6,5.92,.96,.766,.719)
  lantern(19.29,.782,5.74,14.8)
  // Freight warehouse on the far side of the cordon.
  walls(m.wall,30.49,.011,12.13,18.82,.025,13.23,0x9e9385)
  walls(m.brick,30.43,3.3,5.57,18.86,6.67,.51,0xb7a997)
  walls(m.brick,30.43,3.3,18.762,18.86,6.67,.51,0xad845e)
  walls(m.brick,39.5,3.3,12,.682,6.69,13.47)
  walls(m.wall,30.12,6.57,12.08,19.84,.34,13.386)
  for(const z of [7.67,16.62]){
    walls(m.plaster,21.46,3.16,z,.602,6.42,3.73,0xd7cdb5)
    for(let j=0;j<8;j++)box(m.wood,21.86,1.77,z+(j-3.5)*.348,.11,3.51,.33,0,0,0,0x898273)
    for(let y of [.46,2.84])box(m.steel,21.791,y,z,.12,.15,2.86)
  }
  walls(m.wall,21.49,5.122,12.113,.74,2.94,5.63)
  sign('中國銀行倉庫',21.028,4.231,12.021,4.72,.766,-PI/2,'#352d26','#fdd5a5','BANK OF CHINA')
  for(let j=0;j<14;j++)box(m.wall,21.1,3.86,6.04+j*.903,.287,.197,.86)
  for(let i=0;i<5;i++){
    const x=22.61+i*3.97
    box(m.wood,x,5.66,12,.33,.568,12.83)
    for(let s of [-1,1]){
      const z=12+s*5.28
      walls(m.wall,x,2.83,z,.402,5.66,.408,0xb6ac99)
      box(m.steel,x,.5,z,.418,1,.42)
      beam(m.wood,[x,4.43,z],[x,5.62,z-1.66*s],.155)
      if(i<4){
        const p=x+1.94,bz=12+s*6.12
        box(m.dark,p,3.15,bz,2.84,3.32,.129)
        for(let u=-2;u<=2;u++)for(let j=0;j<4;j++){
          box(j>1&&rand()<.82?m.glow:m.glass,p+u*.52,1.93+j*.8,bz-s*.082,.482,.749,.08,0,0,0,j>1?0x2c435a:0x766150)
        }
        box(m.wall,p,1.42,bz-s*.079,2.96,.19,.32)
      }
    }
  }
  for(let z of [8.44,15.56])box(m.steel,30.35,5.06,z,17.58,.31,.18)
  for(let x of [24.56,28.58,32.57,36.46]){
    beam(m.steel,[x,5.91,12],[x,3.477,12],.018)
    tube(m.steel,x,3.568,12,.227,.126,.227)
    lamp(x,3.47,12,x===24.56?18:0,0xfbc68d,10,.853)
  }
  for(let i=0;i<4;i++){
    for(const s of [-1,1])bed(24.57+i*2.93,12+3.15*s,i%2===1||s===-1)
  }
  for(const z of [7.15,16.84]){
    for(let i=0;i<4;i++)crate(35.28+i*1.076,z,.941,.838,.838)
    for(let i=0;i<2;i++)crate(36.356+i*1.076,z,.94,.731,.838,.846)
  }
  kit(23.02,.046,8.712,PI/2)
  kit(27.04,.046,15.961,-.23)
  // Letters remain the focus as the rifle leaves the frame.
  const x=35.62,z=12
  box(m.wood,x,.817,z,1.27,.105,2.69)
  block(x,z,1.34,2.72,.89);shadow(x,z,2.44,4.21,.032)
  for(const s of [-1,1])for(const q of [-1,1]){
    box(m.wood,x+s*.544,.43,z+q*1.238,.098,.84,.097)
    box(m.wood,x+s*.534,.693,z, .075,.169,2.46)
  }
  box(m.wood,x,.25,z+1.22,.926,.071,.098)
  for(let k=0;k<8;k++){
    box(m.paint,x+.19+k*.005,.881+k*.009,z+.76,.383,.008,.318,0,R(-.2,.2),0,pick([0xc3b798,0xe0ceaa,0xb8a47e]))
  }
  box(m.wood,x+.08,.903,z+.88,.666,.062,.56)
  for(let i=0;i<3;i++)box(m.wood,x+.286*i-.206,.966,z+.817,.028,.119,.554)
  tube(m.dark,x-.28,.898,z+.395,.041,.061,.041)
  tube(m.paint,x-.28,.936,z+.395,.026,.029,.026,0,0,0,0xa09a8e)
  beam(m.wood,[x-.28,.911,z+.395],[x-.126,1.116,z+.542],.006)
  for(let k=0;k<9;k++){
    const xx=x+R(.087,.338),zz=z+R(-.6,.49)
    box(m.paint,xx,.873+k*.003,zz,.286,.003,.217,0,R(-.34,.23),0,0xe6d9b7)
    flat(m.ledgers,xx,.875+k*.003,zz,.283,.209,-PI/2,0,1.57)
  }
  const letter=texture(512,768,(g,w,h)=>{
    g.fillStyle='#d9c59f';g.fillRect(0,0,w,h);g.fillStyle='#d0b88c';g.fillRect(0,0,52,h)
    g.strokeStyle='#9c3829';g.lineWidth=4;g.strokeRect(156,31,151,699)
    g.textAlign='center';g.fillStyle='#2d241b';g.font='bold 80px KaiTi, serif'
    for(const [k,c] of [...'母親大人親啟'].entries())g.fillText(c,231,142+k*101)
    g.fillStyle='#933f2d';g.strokeRect(362,38,96,116)
    g.font='bold 58px KaiTi, serif';g.fillText('郵',410,116)
    for(let k=0;k<800;k++){g.fillStyle='#44271919';g.fillRect(rand()*w,rand()*h,2+rand()*4,1.7)}
  },false)
  const envelope=new T.Mesh(new T.PlaneGeometry(.206,.32),new T.MeshStandardMaterial({map:letter,roughness:.93}))
  envelope.position.set(35.24,.883,11.944);envelope.rotation.set(-PI/2,0,-PI/2-.103);pending.add(envelope)
  lantern(x-.183,.878,z-.971,7.49)
  // A very local, warm return from the paper and unvarnished tabletop,
  // travelling back to the lips under the steel helmet.
  const paperGlow23=new T.PointLight(0xffd19c,0,2.36,1.82)
  paperGlow23.position.set(34.966,1.086,12.241)
  group.add(paperGlow23)
  sign('登記處',x+.534,1.091,z,.673,.218,-PI/2,'#54412e','#ffe3b2')
  sign('暫時休息',39.104,2.87,12,2.36,.59,-PI/2,'#2a332e','#f4d9ae')
  for(let i=0;i<3;i++)crate(38.27,10.73+i*1.23,1.09,1.18,1.047)
  // A physical, ruled sheet seen from the western side of the table.
  // Its personal line is carried through from the player's earlier choice.
  const papers=[1,2,0].map(choice=>{
    const seed=texture(512,640,(g,w,h)=>{
      g.fillStyle='#e6cfa1';g.fillRect(0,0,w,h)
      g.strokeStyle='#ab694f';g.lineWidth=2.2;g.strokeRect(35,25,442,584)
      for(let j=1;j<6;j++){g.fillStyle='#b480614d';g.fillRect(35+j*73.7,28,2,580)}
      for(let j=0;j<5800;j++){g.fillStyle='#60351a19';g.fillRect(rand()*w,rand()*h,rand()*3+.25,1)}
      g.textAlign='center';g.font='bold 45px KaiTi, FangSong, serif';g.fillStyle='#432c1b'
      const phrases=choice===1?['娘','入冬了','記得把窗縫','糊嚴實','兒　阿']:
        choice===2?['娘','弟弟的學費','在我枕下的','鐵盒裏','兒　阿']:['娘','見字如面','收到家書時','勿念','兒　阿']
      for(let j=0;j<phrases.length;j++){
        const q=589-73.67*j-149
        for(const [i,c] of [...phrases[j]].entries()){
          if(j===4&&i===1)continue
          g.save();g.translate(q+R(-2,2),j===4?(i===0?387:449):94+i*66+R(-3,3));g.rotate(R(-.07,.07))
          g.fillText(c,0,0);g.restore()
        }
      }
      g.fillStyle='#75442e24';g.fillRect(0,297,512,6);g.fillStyle='#fff8cb52';g.fillRect(0,304,512,4)
    },false)
    const paper=new T.Mesh(new T.PlaneGeometry(.363,.454),new T.MeshStandardMaterial({map:seed,roughness:.92,side:T.DoubleSide}))
    paper.rotation.set(-PI/2,0,-PI/2)
    paper.position.set(35.294,.91,12.027)
    pending.add(paper);return paper
  })
  group.userData.letters23=papers
  envelope.position.z=11.649
  box(m.wood,35.22,.881,12.343,.177,.014,.014,0,.422)
  box(m.dark,35.301,.881,12.308,.029,.015,.015,0,.422)
  return (progress,event)=>{
    paperGlow23.intensity=progress>=5?.412*(1+.013*Math.sin((event?.time||0)*13.62)):0
    incoming.visible=progress>=5
    pending.visible=progress>=6||event?.stage==='sign'||event?.stage==='finale'
    const chosen=Number(event?.choice??event?.stats?.letter??0)
    papers.forEach((obj,i)=>obj.visible=i===(chosen===1?0:chosen===2?1:2))
  }
}
