// Small objects on the original piers. Keep legacy physics and saved
// indices intact. A pierced or fallen pier takes its rack with it.
import * as T from '../vendor/three.module.js'
const {sin,cos,abs,PI,min}=Math,H=PI*.5
const brown=0x744929,walnut=0x4d331e,gold=0xb58d49,steel=0x8f8c79,reed=0xc39e61
const presets={
  dujiang:['船牌','桿秤','被褥','魚簍','糧簽'],
  inland17:['倉單','農具','茶盞','篙槳','鐵作','竹編','晾衣','染線','壺架','藥屜',
    '油傘','陶罐','分線','燈罩','米斗','蝦籠','犁鏵','筆架','蒲扇','書架']
}
const toolPaths={
  hook:[[.027,0],[.149,.041],[.182,.156],[.151,.244],[.058,.295],[-.046,.286],[-.084,.254],
    [.036,.26],[.104,.229],[.133,.161],[.112,.09],[.012,.047]],
  blade:[[-.215,.143],[-.204,.048],[-.116,-.091],[-.051,-.211],[.053,-.193],[.146,-.094],[.202,.059],[.207,.127],[.081,.109],[-.053,.093]]
}
const irons=new Map()
function forged(kind){
  if(irons.has(kind))return irons.get(kind)
  const path=toolPaths[kind]
  const outline=new T.Shape(path.map(([x,y])=>new T.Vector2(x,y)))
  const g=new T.ExtrudeGeometry(outline,{depth:.019,bevelEnabled:true,bevelSegments:2,bevelSize:.004,bevelThickness:.004,steps:1})
  g.name='铁作 · '+(kind==='hook'?'弯镰':'犁铧')
  irons.set(kind,g)
  return g
}
function pickPier(p){
  // Place brackets inside the doorway's facing wall, never at the
  // edge of an aperture, through a cupboard, or at a task location.
  const a=p.doors[0]
  const candidates=[]
  for(const q of p.panels){
    if(!q.bearing||q.box.min.y>.17||q.box.max.y<2.121||q.level>0)continue
    const u=q.axis?q.D:q.W
    if(u<.627)continue
    const scale=min(1,(u-.06)/.871)
    const dx=q.axis?-q.side:0,dz=q.axis?0:-q.side
    const depth=.5*(q.axis?q.W:q.D)
    const centre=new T.Vector3(q.X+dx*(depth+.113),1.557,q.Z+dz*(depth+.113))
    const slab=new T.Box3().setFromCenterAndSize(centre,new T.Vector3(q.axis?.206:.856*scale,1.081,q.axis?.856*scale:.206))
    if(p.parts.some(b=>b!==q&&!b.decor&&b.box.intersectsBox(slab)))continue
    const facing=a?-(dx*a.dx+dz*a.dz):0
    const offset=Math.hypot(q.x,q.z)
    candidates.push({q,dx,dz,depth,scale,score:facing+scale+.783*min(1.13,u)-offset*.226-.038*q.records.length})
  }
  return candidates.sort((a,b)=>b.score-a.score)[0]
}
function dress(w,p,name){
  const target=pickPier(p)
  if(!target)return
  const {q,dx,dz,depth,scale}=target
  const yaw=Math.atan2(dx,dz)
  const at=(x,y,z)=>[q.X+dx*(depth+z)+dz*x*scale,y,q.Z+dz*(depth+z)-dx*x*scale]
  const draw=(shape,m,x,y,z,a,b,d,c,rx=0,rz=0)=>w.draw(q,shape,m,...at(x,y,z),a*scale,b,d,c,rx,yaw,rz)
  const box=(x,y,z,a,b,d,c=brown,m='oak',angle=0)=>draw('box',m,x,y,z,a,b,d,c,0,angle)
  const bar=(a,b,r=.014,c=reed,m='oak')=>w.rod(q,at(...a),at(...b),r,m,c)
  const rim=(x,y,z,s,h,c=gold,m='zinc',angle=0)=>draw('rim',m,x,y,z,s,h,s,c,angle)
  const nail=(x,y,z,r=.012)=>draw('tube','zinc',x,y,z,r,.064,r,0xb4976c,H)
  const hanging=(y=1.853)=>{
    box(0,y,.056,.826,.089,.088,walnut)
    for(const x of [-.361,.361])nail(x,y,.084)
    for(const x of [-.266,0,.266])draw('tube','oak',x,y,.124,.014,.152,.014,brown,H-.131)
  }
  const shelf=(y=.0)=>{
    box(0,y-.022,.107,.807,.044,.214,brown)
    for(const x of [-.322,.322]){
      box(x,y-.117,.036,.053,.211,.061,walnut)
      bar([x,y-.196,.044],[x,y-.037,.168],.021,brown)
      nail(x,y-.074,.039)
    }
  }
  const cup=(x,y,z,c,size=1)=>{
    draw('conic','ceramic',x,y+.057*size,z,.061*size,.106*size,.062*size,c,PI)
    rim(x,y+.109*size,z,.061*size,.061*size,0x2c465e,'ceramic',H)
    draw('tube','ceramic',x,y+.112*size,z,.054*size,.004,.053*size,0x593720)
  }
  const basket=(x,y,z,R)=>{
    draw('conic','oak',x,y,z,R,R*.371,R,0x976742,H)
    for(let j=0;j<7;j++)rim(x,y,z+.163*R,R*(1-j/7),R*(1-j/7),j%2?reed:0x977448,'jute')
    for(let j=0;j<7;j++){
      const a=j*PI/7,u=R*cos(a),v=R*sin(a)
      bar([x-u,y-v,z+.186*R],[x+u,y+v,z+.186*R],.005,0x815a34)
    }
  }
  const old=q.records.length
  if(name==='農具'||name==='鐵作'||name==='犁鏵'){
    hanging()
    if(name==='農具'){
      box(-.228,1.543,.116,.044,.887,.039,brown)
      box(-.228,1.908,.112,.318,.067,.066,brown)
      for(let i=-3;i<=3;i++)bar([-.228+i*.046,1.911,.128],[-.228+i*.046,2.056,.164],.009,steel,'zinc')
      bar([.11,1.277,.113],[.113,1.755,.121],.024,0xb28b61)
      draw(forged('hook'),'steel',.093,1.734,.124,1,1,1,steel)
      bar([.323,1.147,.12],[.324,1.638,.122],.023,brown)
      box(.316,1.649,.131,.154,.081,.062,steel,'zinc')
    }else if(name==='鐵作'){
      for(const a of [-1,1]){
        const x=.263*a
        bar([x,1.276,.149],[x,1.921,.149],.025,a>0?brown:0xa6804d)
        box(x,1.915,.148,.216,a<0?.144:.105,.098,steel,'zinc')
        box(x+.071*a,1.925,.149,.077,.084,.116,0x55564e,'steel')
      }
      for(const a of [-1,1]){
        bar([a*.073,1.296,.142],[-a*.048,1.849,.147],.018,steel,'zinc')
        bar([-a*.048,1.849,.147],[a*.048,1.982,.139],.017,steel,'zinc')
      }
      nail(0,1.64,.136,.023)
      for(let j=0;j<3;j++)rim((j-1)*.182,1.208,.129,.076,.073,0x898673,'steel')
    }else{
      draw(forged('blade'),'zinc',-.162,1.736,.085,1.047,1.092,1,0x8e8777)
      box(-.167,1.938,.093,.072,.2,.06,0x666054,'steel')
      bar([.078,1.233,.137],[.166,1.948,.139],.029,brown)
      bar([.298,1.215,.136],[.257,1.953,.139],.024,reed)
      bar([.067,1.915,.122],[.327,1.893,.128],.036,walnut)
      box(-.192,1.366,.122,.261,.076,.094,0xa98753)
      box(-.162,1.416,.121,.097,.073,.052,steel,'zinc',-.39)
    }
  }else if(name==='茶盞'||name==='壺架'||name==='陶罐'){
    shelf(1.243);shelf(1.684)
    for(let i=0;i<4;i++){
      const x=.181*(i-1.5),c=i%2?0xc5ba9a:0x69838b
      if(name==='陶罐'){
        draw('round','ceramic',x,1.355,.115,.087,.116,.087,i%2?0x825432:0x413828)
        draw('tube','ceramic',x,1.476,.115,.061,.074,.061,i%2?0x926946:0x42362b)
      }else cup(x,1.243,.112,c)
      if(name==='茶盞')for(let j=0;j<=i+1;j++)draw('conic','ceramic',x,1.715+j*.028,.109,.078,.056,.078,j%2?0xcfc2a6:0xa8acab,PI)
      else if(i!==2){
        const paint=i===1?0x76634b:0x41312a
        draw('round','ceramic',x,1.801,.11,.083,.112,.084,paint)
        draw('tube','ceramic',x,1.91,.11,.051,.041,.052,paint)
        rim(x,1.942,.118,.054,.082,brown,'oak')
      }
    }
  }else if(name==='竹編'||name==='蒲扇'||name==='魚簍'||name==='蝦籠'||name==='篙槳'){
    hanging(1.903)
    basket(-.123,1.698,.097,.216)
    if(name==='篙槳'||name==='蒲扇'){
      bar([.24,1.07,.123],[.226,1.984,.126],.018,brown)
      if(name==='篙槳'){
        box(.23,1.803,.123,.136,.468,.049,reed)
        for(const y of [1.881,1.912])box(.23,y,.147,.144,.021,.019,0x7d321f)
      }else basket(.223,1.837,.112,.141)
    }else{
      basket(.214,1.514,.067,.145)
      for(let j=0;j<7;j++)rim(-.11+j*.014,1.227,.142,.105,.129,0xaa8756,'jute')
      if(name==='魚簍'||name==='蝦籠')for(let j=0;j<6;j++){
        const X=.237+.037*sin(j*.907)
        draw('conic','oak',X,1.971-j*.109,.141,.029,.084,.032,j%2?0xb6673f:0xe4c689)
        bar([X,1.981-j*.109,.141],[.237+.037*sin((j+1)*.907),1.871-j*.109,.141],.004,reed,'jute')
      }
    }
  }else if(name==='油傘'||name==='晾衣'||name==='被褥'){
    hanging(1.908)
    if(name==='油傘'){
      for(let i=-1;i<=1;i++){
        const X=i*.23
        bar([X,1.021,.117],[X,1.965,.117],.013,walnut)
        draw('conic','linen',X,1.467,.118,.087,.686,.084,[0xaf7b4d,0x585044,0x61726d][i+1],PI)
        for(const y of [1.28,1.735])draw('tube','jute',X,y,.116,.089,.018,.089,0x654b31)
      }
    }else for(let i=0;i<3;i++){
      const u=(i-1)*.23,h=.566+i*.086,palette=name==='晾衣'?[0x405360,0x627e7d,0x968575]:[0x906648,0x5c5051,0xc6b097]
      for(let j=-2;j<=2;j++){
        const X=u+j*.04,a=.019*sin(j*1.71+i),Y=1.945-(h+a)*.5
        box(X,Y,.12+a,.049,h+a,.053,palette[i],'linen')
        for(let t=0;t<2;t++)box(X,Y-(h+a)*.5+.041+t*.031,.147+a,.046,.012,.008,0xd7bf93,'linen')
      }
    }
  }else if(name==='船牌'||name==='糧簽'||name==='倉單'||name==='分線'||name==='藥屜'){
    const wire=name==='分線',cabinet=name==='藥屜'
    const n=wire?4:5
    box(0,1.573,.074,.821,.852,.098,walnut)
    for(let j=0;j<4;j++)for(let i=0;i<n;i++){
      const x=(i-(n-1)*.5)*(.773/n),y=1.281+j*.196
      if(wire){
        draw('tube','ceramic',x,y,.157,.043,.064,.047,0xd8cdb5,H)
        nail(x,y,.178,.018)
        if(j>0)bar([x,y-.024,.182],[x,y-.168,.182],.006,i%3?0x44352c:0x732517,'linen')
      }else{
        if(!cabinet&&(i*3+j+p.index)%7===0)continue
        box(x,y,.131,.142,.184,.029,cabinet?brown:0xc3a06b,cabinet?'oak':'paper')
        nail(x,y+.04,.152,.014)
        for(let k=0;k<(i+j)%3+1;k++)box(x-.013,y-.011-k*.024,.149,.066,.007,.006,0x3d2317)
        if(!cabinet)box(x,y-.071,.157,.113,.019,.004,j%3?0x702417:0x2d3e4a,'linen')
      }
    }
  }else if(name==='米斗'||name==='桿秤'){
    hanging(1.917)
    box(0,1.756,.136,.766,.029,.027,brown,'oak',.081)
    rim(0,1.821,.13,.047,.105,0xbc9756,'jute')
    for(let s of [-1,1])for(let a of [-1,1]){
      const y=1.431+s*.026
      bar([s*.238,1.754+s*.021,.13],[s*.238+a*.114,y,.13],.005,reed,'jute')
      if(a===1)draw('conic','zinc',s*.238,y,.13,.114,.043,.076,gold,PI)
    }
  }else if(name==='燈罩'){
    hanging()
    for(let s of [-1,1]){
      const x=s*.193
      rim(x,1.759,.136,.069,.122,gold,'wire')
      draw('tube','zinc',x,1.381,.119,.093,.127,.092,steel)
      draw('conic','zinc',x,1.647,.119,.081,.091,.083,gold)
      draw('tube','ceramic',x,1.528,.12,.069,.178,.072,0xbebb9f)
      for(let b of [-1,1])bar([x+b*.074,1.414,.136],[x+b*.063,1.628,.137],.008,steel,'steel')
    }
  }else{
    shelf(1.218)
    if(name==='書架'){
      shelf(1.676)
      for(let i=-6;i<=6;i++){
        const h=.268+.04*sin(i*2.64),c=[0x365266,0x845344,0x72644f,0x51483a][(i+6)%4]
        box(i*.053,1.218+h*.5,.129,.047,h,.148,c,'linen')
        box(i*.053,1.251,.206,.039,.024,.006,0xbea172,'paper')
        box(0,1.697+(i+6)*.022,.136,.496,.021,.123,c,'paper')
      }
    }else{
      hanging()
      for(let j=-3;j<=3;j++){
        const x=j*.106
        bar([x,1.332,.131],[x,1.899,.131],.012,brown)
        if(name==='筆架'){
          draw('conic','linen',x,1.372,.131,.024,.138,.026,j%2?0x382618:0xdec790,PI)
          draw('tube','zinc',x,1.471,.131,.021,.042,.021,gold)
        }else for(let i=0;i<9;i++)draw('tube','linen',x,1.491+i*.022,.128,.041,.021,.04,[0x503937,0x51666f,0xb2775a][(j+3)%3])
      }
    }
  }
  ;(w.site.trades30??=[]).push({p,q,name,count:q.records.length-old})
}
// Old farm roofs already carry full slopes. Fit only exposed edges with
// repair boards and tile noses. The timber follows the real roof leaves.
function riverEaves(w,p){
  if(p.style!=='farm'||p.angle||p.d<4.7)return
  const front=p.d*(.274+.3435*cos(.374)),height=p.h+p.d*(.096-.3435*sin(.374))
  const end=p.w*.5+.319,beam=height-.101
  for(const s of [-1,1]){
    const z=p.z+s*front
    const blocked=w.site.plots.some(o=>o!==p&&abs(o.x-p.x)<o.hx+end&&abs(o.z-z)<o.hz+.261)
    if(blocked)continue
    for(const side of [-1,1]){
      const q=p.decks.find(t=>t.kind==='roof'&&t.x*side>0&&t.z*s>0)
      if(!q)continue
      const x=p.x+side*end*.5
      w.box(q,'oak',x,beam,z,end-.003,.167,.139,0x674329)
      w.box(q,'oak',x,beam-.064,z+s*.041,end-.001,.042,.092,walnut)
      const n=Math.ceil(end/.253)
      for(let j=0;j<n;j++){
        const X=p.x+(j+.5)*side*end/n
        const tone=j%3?0x878079:0x9d988a
        w.draw(q,'tube','slate',X,height+.043,z-s*.057,.084,.309,.076,tone,H+.374*s)
        if(j%2!==0)continue
        w.box(q,'oak',X,beam-.035,z-s*.273,.092,.109,.727,j%4?brown:walnut,.274*s)
        w.draw(q,'tube','zinc',X,beam,z+s*.074,.015,.021,.015,0x93816b,H)
      }
    }
  }
}
export function southTrades30(w){
  for(const p of w.site.plots)if(!p.south30) {
    const name=presets[w.site.place][p.index]
    riverEaves(w,p)
    if(name)dress(w,p,name)
  }
}
