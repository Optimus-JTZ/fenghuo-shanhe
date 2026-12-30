import * as T from '../vendor/three.module.js'
import {prop19} from './set19.js'
import {texture,rng} from './materials.js'
const {abs,sin,cos,min,max,floor,ceil,PI}=Math,H=PI/2
const schedules={
  bridge:['同濟診所','虬江橋南　候診','掛號小牌請留好','藍布掛在門房','家人來了好相認'],
  luodian:['仁和藥鋪','八月廿三　記','留燈　候夜船','借門板　兩扇','油紙包勿沾水'],
  fields:['寄存簿','小馬　油布一卷','有根　門板兩扇','竹竿　北頭田埂','收齊了　記得還'],
  ruins:['舊書局','二樓已清點','有缺頁的另放','餘書　交南埠','末班船　等小馬'],
  canal:['船埠值更','上半夜　看燈','下半夜　點名','東頭兩個人','上岸再收錢'],
  jiangqiao:['北岸道班','夜班　老白','回來先交工具','添煤一筐','留下半枝粉筆'],
  kiln17:['窯工賬房','泥坯　七盤','青磚　四車','大車走北門','燈　宋家借'],
  taierzhuang:['值夜簿','北門換班','燈油　半壺','藥鋪留了一盞','天明來還'],
  lane17:['巷口點名','聽見敲牆','去看隔壁的人','借鋪板　伍塊','此門留燈'],
  lock17:['河工待領','木楔　兩籃','車輪　壹副','過閘先登記','請認自家船號'],
  whRail18:['漢口貨運','沿江轉運　第九箱','機件與木模同車','留存　收條一聯','師傅工牌勿漏'],
  whBank18:['待裝船','機件　木箱','繩圈　墊木','雨布蓋嚴','空車照原路回'],
  whRoad18:['轉運處','擔架班　候車','飲水處　往東','家人找來的','請在背面留名'],
  wuhan18:['江防聯絡','沿堤來信','託交上水船','值更　兩人','來時留個字'],
  rail18:['工務段','失物待領','藍布提袋一只','內有課本三冊','請到北房認領'],
  railVillage18:['今日功課','山　川　田　土','木　禾　人　家','明日仍來上課','值日　擦黑板'],
  railCut18:['石工棚','茶缸　七個','棉手套　三雙','油壺放回原處','末班熄燈'],
  railFort18:['值班房','換班時交鑰匙','手燈　一盞','空桶送到坡下','明早取水'],
  white22:['白沙街','暫借熱水壺','兩碗　留給學舍','交班問一聲','還有誰沒喝到'],
  wall22:['城南值班','聽見鈴聲','門房出來一人','扶穩再走','回程捎一壺水'],
  clinic22:['學舍借用','課桌並作鋪位','點名簿收好','來訪請往東廊','今天沒有功課'],
  riverbank24:['渡口交接','水　兩桶','布包　一件','捎給何師傅','來人記得回話'],
  hill24:['擔架站','交班記人數','有傷的先過','水壺留下','空擔架回送'],
  infirmary24:['救護院','課室　能步行','東廊　候換藥','寬門　過擔架','輕一點'],
  field24:['禾場值班','先交包號','再領回條','收攏傘布','缺的寫在背面'],
  yard22:['村口聯絡','留個口信','扛線的回來','先給他留飯','空車到東院等'],
  railway22:['鐵路旁','收線先繞好','碎布　工具箱','歸還時報姓名','留一條舊圍巾'],
  coast22:['海邊人家','漁網收到屋裏','等潮退再曬','水桶兩個','有一個漏了'],
  huai18:['支前糧站','去程　糧袋','回程　接人','借棉被　伍床','被角縫上姓名'],
  huaiField18:['歇腳處','紅布條繫好','喝一碗熱水','鞋破了來補','天黑結伴行'],
  huaiVillage18:['曬穀場','糧袋先過秤','空車回來','捎上傷員','棉被留一床'],
  west22:['車間交接','機床　兩台','量具　壹盒','零件按號點交','當班人簽名'],
  hai22:['海河橋頭','請領取存根','車號寫清','各家物件','到門房認領'],
  handover22:['城外小學','交接登記','先核對存根','再辨認失物','課桌請歸原位'],
  north17:['江北船行','上船對船號','回程看岸燈','空槳交老陳','留下等人數'],
  dujiang:['南岸接應','帶上船牌','認清來處','船還要回去','請留一盞燈'],
  inland17:['米行','船家寄存','竹竿　兩根','木槳　壹把','交滿倉親收']
}
const herbNames='陳皮 白芷 茯苓 甘草 茉莉 當歸 桔梗 杏仁 白朮 黃芪 銀花 遠志 枇杷 桑葉 桂枝 菊花 枳實 菖蒲 紫蘇 棗仁 丁香 荷葉 山楂 麥冬 薄荷 茶葉 蓮子 木香 砂仁 薑片 薏仁 扁豆 百合 橘絡 桑椹 葛根'.split(' ')
let labels=null
function tags(){
  if(labels)return labels
  const map=texture(1536,576,(c,w,h)=>{
    const r=rng(832542)
    c.fillStyle='#d5c7a5';c.fillRect(0,0,w,h)
    for(let j=0;j<21700;j++){
      c.fillStyle=j%2?'#18170f20':'#c1b58255'
      c.fillRect(r()*w,r()*h,2+r()**3*27,1+r()*3)
    }
    c.textAlign='center';c.textBaseline='middle'
    c.font='bold 71px KaiTi,STKaiti,SimSun,serif'
    for(const [i,key]of herbNames.entries()){
      const x=i%6*256,y=floor(i/6)*96
      c.fillStyle='#3c2316'
      c.fillText(key[1],x+86,y+50);c.fillText(key[0],x+170,y+50)
      c.fillStyle='#93291c';c.fillRect(x+213,y+42,18,26)
      c.fillStyle='#e4d7b5';c.fillRect(x+218,y+48,8,15)
    }
  },false)
  const m=new T.MeshStandardMaterial({map,roughness:.86})
  m.customProgramCacheKey=()=> 'herbs27-tags'
  m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
      float slot27=floor(instanceColor.x+.5);
      vMapUv=(vec2(mod(slot27,6.),5.-floor(slot27/6.))+.029+.942*uv)/6.;
    `).replace('#include <color_vertex>','#include <color_vertex>\n vColor.rgb=vec3(1.);')}
  return labels=m
}
export function chalk(ctx,lines29=null){
  if(ctx.slate)return ctx.slate
  const {place}=ctx.site,lines=lines29||schedules[place]
  const img=texture(1024,728,(c,w,h)=>{
    const r=rng(10418+lines[0].charCodeAt(0))
    c.fillStyle='#263530';c.fillRect(0,0,w,h)
    for(let i=0;i<1870;i++){
      c.fillStyle=i%7?'#e2ecda04':'#1718170d'
      c.fillRect(r()*1153-248,r()*h,46+282*r(),1+r()*12)
    }
    const letter=(s,n,y,tint)=>{
      const step=n*1.08,x=(w-(s.length-1)*step)*.5
      c.font=n+'px KaiTi,STKaiti,SimSun,serif'
      c.textBaseline='middle';c.textAlign='center'
      for(let i=0;i<s.length;i++){
        c.save();c.translate(x+step*i,y+r()*8-5);c.rotate(.066*r()-.033)
        c.fillStyle=tint;c.globalAlpha=.804+r()*.17;c.fillText(s[i],0,0);c.restore()
      }
    }
    letter(lines[0],93,103,'#ffedc2')
    for(let i=0;i<105;i++){c.fillStyle='#c7d4ad';c.fillRect(130+i*7.22,182+sin(i*.061)*1.72,9,r()*3+1)}
    for(let i=1;i<5;i++)letter(lines[i],i===4?71:67,139+115*i,i===4?'#f9de9d':'#eae8d9')
    for(let i=0;i<37000;i++){
      c.fillStyle=i%4?'#16383452':'#b5baa623'
      c.fillRect(r()*w,r()*h,1+r()**2*5,.5+4*r())
    }
  },false)
  return ctx.slate=new T.MeshStandardMaterial({map:img,roughness:1})
}


// Small rooms keep a cross aisle. Larger workshops may receive an island
// workstation. Both are tested against door swings, the landing and all
// existing non-decorative objects, including earlier aid and supply caches.
const trades={
  home:['teahearth','peg','books','supply'],
  school:['roster','lesson','lesson','books','lesson'],
  inn:['peg','teahearth','supply','books'],
  tea:['teahearth','peg','supply'],
  stores:['supply','roster','books','paddy','supply'],
  clinic:['wardlinen','roster','supply','peg','balance'],
  relay:['telegraph','roster','books','supply','peg'],
  desk:['books','roster','supply','peg'],
  cloth:['braid','peg','supply','books'],
  repair:['lathe','roster','supply','books']
}
const pharmacy=['herbs','balance','wardlinen','supply']
const commercial=['grocery20','vat20','jar20','rice20','wicker20','books20','bales20']
function choices(p,l){
  // Preserve the dock registration hut's numbered reserve after the
  // obstructing stack of sandbags was moved out of the west aisle.
  if(p.place==='north17'&&!p.index)return ['supply']
  if(l){
    if(p.use==='school')return trades.school
    if(p.use==='clinic')return trades.clinic
    if(p.region27==='works'&&l===1)return trades.desk
    return [trades.inn,trades.stores,trades.home,trades.desk][(p.hash+4*l+p.index)%4]
  }
  if(p.place==='ruins'&&p.index===0)return ['wardlinen','balance','supply']
  if(/藥|善堂|藥房/.test(p.originalShop27||p.name))return p.furniture.some(v=>v.herbs27)?pharmacy.slice(1):pharmacy
  if(/書局/.test(p.originalShop27||p.name))return ['books','supply','lesson','books']
  if(p.style==='tent'||p.style==='bunker')return ['telegraph','supply','books']
  if(/車站|行包|候車|托運|運棧|碼頭|客運/.test(p.originalShop27||p.name))return ['roster','books','case20','bench20','supply']
  if(/機修|工廠|車間|機器|工務/.test(p.originalShop27||p.name)||p.style==='works'&&p.use==='repair')return trades.repair
  if(p.use==='repair')return ['tool20','supply','books','peg']
  if(/稻草|糧|米行|米棧|米莊|糧秣/.test(p.originalShop27||p.name))return ['paddy','roster','books','supply']
  if(/收發|接診|轉運|接應|分診/.test(p.originalShop27||p.name))return ['roster','wardlinen','books','supply']
  if(/電務|通訊|電話|郵所/.test(p.originalShop27||p.name))return trades.relay
  if(/油坊|榨油|油行/.test(p.originalShop27||p.name))return ['oil20','jar20','vat20','paddy']
  if(/茶|酒店|酒肆/.test(p.originalShop27||p.name))return ['kettle','tea20','bench20','teahearth','crock20']
  if(/布|綢|紗/.test(p.originalShop27||p.name))return ['braid','loom20','cloth20','peg','supply']
  if(p.use==='inn')return ['bed20','screen20','peg','teahearth','case20']
  return trades[p.use]||trades.home
}
const qty27=(p,l)=>Math.min(5,Math.max(1,Math.round(p.w*p.d/(l?13.864:9.492))))
function inside(ctx,p,l,k){
  const {site,stats}=ctx
  const name=/\d\d$/.test(k)?k:k+'27',o=prop19(name),Y=l*p.rise+(l?.012:.041),bottom=o.low??o.g.boundingBox.min.y
  const a=p.w*.5-p.thickness-.042,b=p.d*.5-p.thickness-.042
  const prior=p.parts.filter(q=>q.level===l&&q.kind==='furniture')
  const r=rng(((p.hash*761)^(l+1436*(o.label||k).length))>>>0)
  const stair=p.stair
  const actual=p.use==='school'&&k==='lesson'?.836:1
  const sizes=[actual*(.961+.034*r()),actual*.883]
  const opening=p.doors.map(g=>[p.u(g.x,g.z),p.v(g.x,g.z),g.axis,g.width/2])
  function fits(u,v,A,B,h){
    if(abs(u)+A>a||abs(v)+B>b)return false
    if(stair){
      if((u-stair.lane)*p.left+A>-.5*stair.width-.818)return false
      if(abs(v)+B>stair.run*.5-.073&&abs(u)-A<1.086)return false
    }
    // Always keep at least the same central passage as the normal room.
    if((abs(u)-A<.699&&abs(v)-B<.753)||(abs(v)-B<.686&&opening.some(d=>d[2])))return false
    if(abs(u)-A<.681&&opening.some(d=>!d[2]))return false
    for(const [x,z,axis,W] of opening){
      if(abs(u-x)<A+(axis?1.14:W+.231)&&abs(v-z)<B+(axis?W+.231:1.14))return false
    }
    for(const q of prior){
      if(abs(u-q.x)<A+q.w*.5+.047&&abs(v-q.z)<B+q.d*.5+.047)return false
    }
    const [x,,z]=p.toWorld(u,Y,v)
    const hx=p.c?A:B,hz=p.c?B:A
    for(const q of site.area.solids){
      if(q.disabled||q.rayOnly||q.min.y>=Y+h+.026||q.max.y<Y+.089)continue
      if(x+hx>q.min.x&&x-hx<q.max.x&&z+hz>q.min.z&&z-hz<q.max.z)return false
    }
    return true
  }
  let best=null,high=-Infinity
  const order=(p.hash+prior.length+l)&1?[-1,1,0,2]:[0,-1,1,2]
  for(const size of sizes){
    const h=(o.h-bottom)*size
    if(h>p.rise-.264)continue
    if(!l&&a>2.63&&b>2.39&&(k==='lathe'||k==='lesson'||k==='balance'||k==='wardlinen'||k==='tea20'||k==='bench20')){
      // Leave a central aisle and turnouts at both ends, working tables in
      // the middle stop the large machinery halls feeling like empty stages.
      for(const turn of [0,1])for(const side of [-1,1])for(const flank of [1,-1]){
        const A=(turn?o.d:o.w)*size*.5,B=(turn?o.w:o.d)*size*.5
        const u=(A+.928)*side,v=(B+1.046)*flank
        // Each island must also have a service aisle behind the machinery.
        if(abs(u)+A+.995>a||abs(v)+B+1.067>b||!fits(u,v,A+.159,B+.159,h))continue
        const ang=turn?-side*H:flank===1?PI:0
        const score=2.34+.088*r()
        if(score>high){high=score;best={u,v,A,B,h,ang,size}}
      }
    }
    for(const s of order){
      const turn=abs(s)===1,ang=turn?-s*H:s===0?0:PI
      const A=(turn?o.d:o.w)*size*.5,B=(turn?o.w:o.d)*size*.5
      const long=(turn?b-B:a-A)-.064
      if(long<.01)continue
      const n=max(5,ceil(long*8.51))
      for(let i=0;i<=n;i++){
        const off=(2*i/n-1)*long
        const u=turn?s*(a-A-.036):off,v=turn?off:(s===0?-1:1)*(b-B-.036)
        if(!fits(u,v,A,B,h))continue
        let score=(1.2*size+.127*r())+.1*(abs(off)/long)
        for(const g of p.apertures)if(g.level===l&&!g.door){
          const x=p.u(g.x,g.z),z=p.v(g.x,g.z)
          if(abs(u-x)<A+(g.axis?.139:g.width*.5)&&abs(v-z)<B+(g.axis?g.width*.5:.139))
            score+=h+p.rise*l>g.low+.32?-.47:.18
        }
        if(score>high){high=score;best={u,v,A,B,h,ang,size}}
      }
    }
    if(best)break
  }
  if(!best)return false
  const {u,v,A,B,h,ang,size}=best
  const [x,,z]=p.toWorld(u,Y,v)
  const box=ctx.rect(x,Y,z,(p.c?A:B)*2,h,(p.c?B:A)*2)
  const iron=k==='lathe'||k==='wardlinen'||k==='telegraph'
  const q=ctx.addPart(box,'furniture',iron?'steel':'oak',p.wood,iron?1.11:.65,null,{level:l,p})
  q.model=name
  const angle=p.angle+ang,c=cos(angle),s=sin(angle)
  const U=x-(c*o.u+s*o.v)*size,BZ=z-(-s*o.u+c*o.v)*size,low=Y-bottom*size
  const move=new T.Object3D()
  move.position.set(U,low,BZ);move.rotation.y=angle;move.scale.setScalar(size);move.updateMatrix()
  const shade=new T.Color().setRGB(.832+.186*r(),.79+.201*r(),.76+.199*r())
  const rec=site.fabric.add(o.g,o.mat,move.matrix,shade,q)
  ctx.items27.push({q,rec,k,angle,x,y:Y,z,p,level:l,scale:size})
  function card(a,b,z,w,h,mat,col){
    move.position.set(U+(a*c+z*s)*size,low+b*size,BZ+(z*c-a*s)*size)
    move.scale.set(size*w,size*h,1);move.updateMatrix()
    site.fabric.add('plane',mat,move.matrix,col,q)
  }
  if(k==='roster')card(0,1.26,.0395,1.232,.871, chalk(ctx),0xffffff)
  if(k==='herbs')for(const [x,y,z,id]of o.cards)card(x,y,z,.118,.042,tags(),new T.Color(id,1,1))
  site.fabric.emit(p,'plane','smudge',u,Y-.0013,v,A*2+.659,B*2+.749,1,0x392b22,q,-H)
  stats.interiors++
  stats.stock[k]=(stats.stock[k]||0)+1
  stats.triangles+=o.g.index.count/3
  return true
}
export function rooms27(ctx){
  ctx.items27=[]
  const {site,stats}=ctx
  stats.interiors=stats.floors=stats.occupied=0;stats.stock={}
  for(const p of site.plots)for(let l=0;l<p.levels;l++){
    stats.floors++
    if(l===0)for(const q of p.furniture){
      if(!q.herbs27)continue
      const {x,y,z,a,scale}=q.herbs27,o=prop19('herbs27')
      for(const [u,v,t,id]of o.cards){
        const X=x+((u-o.u)*cos(a)+(t-o.v)*sin(a))*scale
        const Z=z+((t-o.v)*cos(a)-(u-o.u)*sin(a))*scale
        site.fabric.emit(p,'plane',tags(),X,y+v*scale,Z,.118*scale,.042*scale,1,new T.Color(id,1,1),q,0,a)
      }
      stats.stock.cabinets=(stats.stock.cabinets||0)+1
    }
    const keys=choices(p,l).slice()
    if(keys.length>=3&&p.hash%3!==1&&!['school','clinic','repair','cloth'].includes(p.use)){
      const extra=keys[0]==='peg'||p.use==='home'||l?['case20','screen20','crock20','wicker20','books20','bed20','writing20']:commercial
      for(let j=0;j<2;j++)keys.splice(j*2+((p.hash>>>4)+l)%2,0,extra[((p.hash>>>6)+j*3+l)%extra.length])
    }
    let done=0
    const goal=qty27(p,l)
    for(const k of keys){
      if(done>=goal)break
      if(inside(ctx,p,l,k))done++
    }
    if(!done&&inside(ctx,p,l,['case20','wicker20','crock20','pail20'][p.hash%4]))done++
    if(done)stats.occupied++
  }
}
