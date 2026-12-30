import * as T from '../vendor/three.module.js'
import {rng, texture, gradient} from './materials.js'
import {scans} from './props.js'

// Local +X is to the writer's right and the upper edge of each page faces
// across Suzhou Creek. The lamp and physical table belong to warehouse.js.
export function dressDesk(scene) {
  const rand=rng(261028), pi=Math.PI, v=(...a)=>new T.Vector3(...a)
  const table=new T.Group()
  table.position.set(10,.895,17.05)
  table.rotation.y=pi
  table.name='南窗 · 家書'
  scene.add(table)
  const material=(color,roughness=.76,metalness=.05,extras={})=>
    new T.MeshStandardMaterial({color,roughness,metalness,...extras})
  const ivory=material(0xdecba0),oxblood=material(0x7f2d1d), wood=material(0xb9864e)
  const brass=material(0xb38d50,.37,.69), brassDark=material(0x685135,.49,.57)
  const black=material(0x131516,.41,.12), glossy=material(0x252423,.27,.15)
  const paint=material(0x4e5940,.63,.33),dark=material(0x30352b,.56,.46)
  const enamel=material(0xe4dfc7,.25,.15), blue=material(0x243953,.27,.31)
  const glass=material(0x142021,.19,.48),ink=material(0x0b0b0e,.11,.21)
  const cotton=material(0xa38a56,.86,0,scans.jute_Diffuse?{map:scans.jute_Diffuse}:{})
  const soft=new T.MeshBasicMaterial({map:gradient([[0,'#fff'],[.48,'#ffffffdc'],[.72,'#ffffff62'],[1,'#ffffff00']]),
    color:0x0c0601,transparent:true,opacity:.61,depthWrite:false})
  const patina=texture(256,256,p=>{
    p.fillStyle='#ebebec';p.fillRect(0,0,256,256)
    for(let i=0;i<3000;i++){
      p.fillStyle=i%4?'#100d0622':'#ffe4b777'
      p.fillRect(rand()*256,rand()*256,rand()*3+.4,rand()*2+.5)
    }
    p.strokeStyle='#67411d2f';p.lineWidth=.57
    for(let i=0;i<78;i++){
      const x=rand()*256,y=rand()*256
      p.beginPath();p.moveTo(x,y);p.lineTo(x+rand()*28,y+rand()*39);p.stroke()
    }
  })
  for(const mat of [paint,enamel,black,brass,brassDark,glossy,dark]){
    mat.map=patina;mat.bumpMap=patina;mat.bumpScale=.027
  }
  paint.color.set(0x788464)
  const make=(parent,geom,mat,x=0,y=0,z=0)=>{
    const part=new T.Mesh(geom,mat)
    parent.add(part);part.position.set(x,y,z);return part
  }
  function assembly(x,z,angle=0,y=0){
    const g=new T.Group();table.add(g);g.position.set(x,y,z);g.rotation.y=angle;return g
  }
  function rod(p,m,a,b,r,s=r,steps=18){
    const u=v(...a),d=v(...b).sub(u)
    const g=make(p,new T.CylinderGeometry(s,r,d.length(),steps),m)
    g.position.copy(u).addScaledVector(d,.5)
    g.quaternion.setFromUnitVectors(v(0,1,0),d.normalize())
    return g
  }
  function wire(p,m,pts,r,n=8,quality=5,closed=false){
    const line=new T.CatmullRomCurve3(pts.map(pt=>v(...pt)),closed)
    return make(p,new T.TubeGeometry(line,quality*pts.length,r,n,closed),m)
  }
  function turned(p,m,x,z,profile,segments=40){
    const shape=profile.map(([r,y])=>new T.Vector2(r,y))
    return make(p,new T.LatheGeometry(shape,segments),m,x,0,z)
  }
  function block(p,m,x,y,z,w,h,d,r=0){
    const divisions=r?5:1
    const g=new T.BoxGeometry(w,h,d,divisions,divisions,divisions)
    if(r){
      const a=g.attributes.position,b=g.attributes.normal
      const q=v(),dir=v(),half=v(w*.5-r,h*.5-r,d*.5-r)
      for(let i=0;i<a.count;i++){
        q.fromBufferAttribute(a,i)
        dir.copy(q).divide(v(w,h,d))
        const round=val=>Math.sign(val)*Math.max(0,Math.abs(val)*2-.2)
        dir.set(round(dir.x),round(dir.y),round(dir.z)).normalize()
        q.set(Math.sign(q.x)*half.x,Math.sign(q.y)*half.y,Math.sign(q.z)*half.z).addScaledVector(dir,r)
        a.setXYZ(i,q.x,q.y,q.z);b.setXYZ(i,dir.x,dir.y,dir.z)
      }
    }
    return make(p,g,m,x,y,z)
  }
  function shade(p,x,z,w,h,y=.0007){
    const g=make(p,new T.PlaneGeometry(w,h),soft,x,y,z)
    g.rotation.x=-pi/2;return g
  }
  function paperTexture(kind){
    return texture(768,1080,(ctx,w,h)=>{
      ctx.fillStyle=kind==='wrap'?'#cbb080':'#e9ddbb'
      ctx.fillRect(0,0,w,h)
      for(let i=0;i<68;i++){
        const x=rand()*w,y=rand()*h,r=26+rand()*159
        const g=ctx.createRadialGradient(x,y,1,x,y,r)
        g.addColorStop(0,'#8c5f2426');g.addColorStop(1,'#82633700')
        ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r)
      }
      ctx.fillStyle='#6b4e2644'
      for(let i=0;i<18500;i++)ctx.fillRect(rand()*w,rand()*h,1+rand()*3,rand()*2)
      ctx.lineWidth=3;ctx.strokeStyle='#ae583dce'
      if(kind==='wrap'){
        ctx.strokeRect(258,45,252,938);ctx.strokeRect(265,52,238,924)
        ctx.fillStyle='#34291e'
        ctx.font='bold 108px STXingkai, KaiTi, serif'
        ctx.textAlign='center'
        Array.from('母親大人親啟').forEach((c,i)=>ctx.fillText(c,382,211+124*i))
        ctx.strokeStyle='#513c2ea6';ctx.lineWidth=6
        for(let i=0;i<2;i++){ctx.beginPath();ctx.arc(610,149,116-i*17,0,2*pi);ctx.stroke()}
        ctx.font='bold 49px KaiTi, serif'
        ctx.fillText('海 上',610,129);ctx.fillText('廿六年',610,194)
        return
      }
      ctx.strokeRect(43,117,682,892)
      ctx.lineWidth=1.5;ctx.strokeRect(36,110,696,906)
      for(let i=1;i<11;i++){
        ctx.beginPath();ctx.moveTo(43+i*62,117);ctx.lineTo(43+i*62,1009);ctx.stroke()
      }
      ctx.font='bold 52px STKaiti, KaiTi, serif';ctx.fillStyle='#973b2f'
      ctx.textAlign='center'
      ctx.fillText('書　家',385,83)
      if(kind==='letter'){
        const columns=['娘親大人膝下','兒在上海平安　勿念','這裏也有一條小河','河對岸的燈亮了','我便記起咱家門前','那一盞小小的油燈','弟弟的功課可有長進','回去還要考他的字','','　兒　沈硯　叩首','民國廿六年十月廿八日']
        for(let j=0;j<columns.length;j++)for(let i=0;i<columns[j].length;i++){
          const tiny=j===10
          ctx.save();ctx.translate(693-j*62+rand()*6,179+(tiny?52:66)*i+rand()*6+(j>=9?230:0))
          ctx.rotate((rand()-.5)*.18)
          ctx.font=(tiny?39:52+rand()*8)+'px STXingkai, STKaiti, KaiTi, serif'
          ctx.globalAlpha=.78+rand()*.22;ctx.fillStyle='#20201a'
          ctx.fillText(columns[j][i],0,0)
          ctx.restore()
        }
        ctx.fillStyle='#433423cc'
        for(let k=0;k<28;k++){
          ctx.beginPath();ctx.arc(538+rand()*61,898+rand()*66,rand()**5*9,0,pi*2);ctx.fill()
        }
      }
      const fold=ctx.createLinearGradient(0,500,0,552)
      fold.addColorStop(0,'#472c1a00');fold.addColorStop(.45,'#52371d39')
      fold.addColorStop(.55,'#fff3ce74');fold.addColorStop(1,'#fff3ce00')
      ctx.fillStyle=fold;ctx.fillRect(0,500,w,52)
    },false)
  }
  const pages={}
  const contact=new T.MeshBasicMaterial({color:0x301c11,transparent:true,opacity:.49,depthWrite:false})
  function page(x,z,angle,y,kind,w=.31,h=.442){
    pages[kind]??=material(0xfffdf4,.91,0,{map:paperTexture(kind),side:T.DoubleSide})
    const p=assembly(x,z,angle,y)
    const g=new T.PlaneGeometry(w,h,22,24)
    g.rotateX(-pi/2)
    const a=g.attributes.position
    for(let i=0;i<a.count;i++){
      const x=a.getX(i)/w,z=a.getZ(i)/h
      const fold=Math.max(0,x-z-.72)*Math.max(0,x-z-.72)
      const curl=.0016*Math.exp(-Math.abs(z)*27)+.139*fold
      a.setY(i,curl+.00063*Math.sin(z*14+x*7))
    }
    g.computeVertexNormals()
    make(p,g,pages[kind])
    shade(p,0,.002,w*1.23,h*1.2,-y+.001)
    make(p,new T.PlaneGeometry(w+.005,h+.005),contact,
      -.002,-.0014,.002).rotation.x=-pi/2
    return p
  }
  page(-.022,.006,-.22,.0022,'blank')
  page(.09,.076,.17,.0055,'blank')
  page(-.088,.142,-.124,.009,'letter',.358,.486)
  page(.446,-.23,-1.32,.003,'wrap',.146,.297)
  page(-.623,.287,-1.7,.003,'wrap',.15,.31)
  // Lacquered pencil worn down to the sharpened point.
  const pencil=assembly(.289,.105,-.31,.01)
  rod(pencil,oxblood,[0,0,.125],[0,0,-.1],.007,.007,6)
  rod(pencil,wood,[0,0,-.1],[0,0,-.125],.007,.0019,6)
  rod(pencil,black,[0,0,-.125],[0,0,-.131],.0019,.0002)
  rod(pencil,brass,[0,0,.119],[0,0,.127],.0073)
  shade(pencil,.003,0,.023,.32,-.007)
  // A blue-rimmed enamel cup, chipped at the lip, with a little tea left.
  const mug=assembly(.77,.17,-.58)
  shade(mug,0,.016,.298,.304)
  turned(mug,enamel,0,0,[[.001,.001],[.063,.001],[.067,.004],[.069,.012],[.071,.146],[.069,.149],[.066,.147],[.066,.018],[0,.013]],64)
  turned(mug,blue,0,0,[[.071,.135],[.072,.139],[.074,.144],[.073,.149],[.069,.151],[.065,.148],[.065,.141]],64)
  turned(mug,blue,0,0,[[.069,.01],[.0695,.014],[.0695,.017],[.068,.019]])
  turned(mug,brassDark,0,0,[[.066,.073],[.064,.075],[0,.073]])
  wire(mug,enamel,[[.068,.12,0],[.109,.126,0],[.122,.096,0],[.111,.052,0],[.069,.036,0]],.008,12)
  for(let i=0;i<17;i++){
    const t=rand()*2*pi
    block(mug,dark,.071*Math.sin(t),.14-rand()*.009,.071*Math.cos(t),.002+rand()*.007,.002+rand()*.006,.002).rotation.y=t
  }
  for(let k=0;k<2;k++) {
    const stain=make(table,new T.RingGeometry(.063,.066,40),soft,.653+.009*k,.0011,.285+.014*k)
    stain.rotation.x=-pi/2
  }
  // Ink, ridged lid, pen and a folded cleaning cloth.
  const pot=assembly(.336,.355,-.47)
  shade(pot,0,0,.2,.175)
  turned(pot,glass,0,0,[[0,.002],[.048,.002],[.052,.007],[.052,.056],[.048,.061],[.025,.074],[.023,.086],[.026,.087],[.026,.094],[.021,.096],[.018,.094],[.018,.078]],8)
  turned(pot,ink,0,0,[[.019,.083],[0,.083]])
  turned(pot,brass,0,0,[[.024,.075],[.024,.081],[.022,.083]],28)
  const tag=texture(256,144,p=>{
    p.fillStyle='#e4c88f';p.fillRect(0,0,256,144)
    p.fillStyle=p.strokeStyle='#542b1b';p.lineWidth=5;p.strokeRect(8,8,240,128)
    p.font='bold 66px KaiTi,serif';p.fillText('水 墨',36,96)
  })
  make(pot,new T.PlaneGeometry(.047,.029),material(0xffffff,.78,.01,{map:tag}),.019,.033,.046).rotation.y=pi/8
  rod(pot,black,[0,.061,0],[.064,.266,-.019],.0044,.006)
  rod(pot,brass,[.015,.108,-.004],[.019,.122,-.005],.0058)
  turned(pot,black,.091,-.027,[[0,.001],[.027,.001],[.027,.016],[.022,.016],[.021,.006],[0,.006]],24)
  for(let i=0;i<24;i++){
    const t=i*pi/12
    rod(pot,brassDark,[.091+.027*Math.sin(t),.002,-.027+.027*Math.cos(t)],[.091+.027*Math.sin(t),.014,-.027+.027*Math.cos(t)],.001,.001,6)
  }
  // Field telephone with cast handset, cloth-covered cord and folding crank.
  const phone=assembly(-.806,-.097,-.167)
  shade(phone,0,.02,.9,.599)
  block(phone,paint,0,.121,0,.458,.237,.256,.015)
  block(phone,dark,0,.229,0,.47,.023,.268,.006)
  block(phone,paint,0,.25,0,.463,.039,.258,.009)
  block(phone,dark,0,.135,.13,.181,.093,.008,.004)
  const plaque=texture(384,168,p=>{
    p.fillStyle='#b49a64';p.fillRect(0,0,384,168)
    p.strokeStyle=p.fillStyle='#29291c';p.lineWidth=4;p.strokeRect(9,9,365,150)
    p.font='bold 45px FangSong,serif';p.textAlign='center';p.fillText('機話電戰野',192,72)
    p.font='bold 37px Georgia,serif';p.fillText('Nº  0846',192,129)
  })
  make(phone,new T.PlaneGeometry(.15,.067),material(0xffedbd,.48,.42,{map:plaque}),0,.135,.136)
  for(const s of [-1,1]){
    for(const q of [-1,1]){
      block(phone,brassDark,s*.21,.031,q*.115,.044,.045,.041,.003)
      block(phone,brassDark,s*.21,.252,q*.115,.044,.029,.041,.002)
      rod(phone,brass,[s*.21,.035,q*.135],[s*.21,.035,q*.14],.004)
      rod(phone,brass,[s*.085,.13+q*.033,.133],[s*.085,.13+q*.033,.137],.0032,.0032,8)
    }
    block(phone,dark,s*.157,.218,.133,.043,.081,.014,.004)
    block(phone,brassDark,s*.157,.218,.143,.015,.058,.011,.002)
    rod(phone,brass,[s*.157-.02,.22,.156],[s*.157+.02,.22,.156],.005)
    rod(phone,brassDark,[s*.104,.263,0],[s*.104,.338,0],.012)
    wire(phone,brass,[[s*.104,.38,.04],[s*.104,.341,.034],[s*.104,.337,-.029],[s*.104,.38,-.038]],.005)
    turned(phone,glossy,s*.176,0,[[0,.277],[.052,.277],[.057,.283],[.055,.292],[.043,.303],[.043,.329],[.039,.346],[.024,.356],[0,.358]])
    turned(phone,black,s*.176,0,[[.056,.29],[.057,.296],[.052,.301],[.048,.303]])
    turned(phone,brassDark,s*.176,0,[[.044,.31],[.045,.315],[.043,.318]])
  }
  wire(phone,glossy,[[-.178,.33,0],[-.136,.358,0],[-.062,.37,0],[.062,.37,0],[.136,.358,0],[.178,.33,0]],.023,22,8)
  rod(phone,brassDark,[.224,.171,.03],[.265,.171,.03],.026)
  rod(phone,brass,[.265,.171,.03],[.265,.085,.072],.008)
  rod(phone,glossy,[.266,.085,.072],[.321,.085,.072],.014,.018)
  wire(phone,black,[[-.19,.32,-.018],[-.258,.256,-.06],[-.267,.084,.097],
      [-.206,.008,.219],[-.026,.007,.197],[.15,.006,.171],[.318,.006,.237],[.299,.008,.061],[.218,.19,-.095]],.0055,8,10)
  wire(phone,cotton,[[-.211,.202,-.135],[-.261,.144,-.155],[-.247,.042,-.181],[-.133,.018,-.234],
    [.182,.02,-.243],[.241,.124,-.175],[.211,.195,-.135]],.014,7,6)

  // All props remain static, so keep geometry local and batch by surface.
  const mats=new Map()
  for(const child of table.children.slice()){
    child.updateMatrixWorld(true)
    child.traverse(o=>{
      if(!o.isMesh)return
      const g=o.geometry.applyMatrix4(o.matrixWorld)
      if(!mats.has(o.material))mats.set(o.material,[])
      mats.get(o.material).push(g)
    })
    table.remove(child)
  }
  for(const [m,groups] of mats){
    const position=[],normal=[],uv=[],index=[]
    for(const g of groups){
      const n=position.length/3
      for(const i of g.index.array)index.push(i+n)
      position.push(...g.attributes.position.array)
      normal.push(...g.attributes.normal.array)
      uv.push(...g.attributes.uv.array)
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(position,3))
    g.setAttribute('normal',new T.Float32BufferAttribute(normal,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setIndex(index)
    const obj=make(table,g,m)
    obj.castShadow=obj.receiveShadow=!m.transparent
  }
}
