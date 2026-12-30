import {texture,rng} from './materials.js'
import * as T from '../vendor/three.module.js'
const {sin,cos,PI,abs,min}=Math,H=PI/2
// Short pieces of domestic business, not historical quotations. A family
// name on the mould reappears on the roster and finally in the ferry book.
const notices={
  kiln17:{
    2:['存磚簿','青磚　三百','紅磚　八十','缺角的挑出來','都送去墊車道'],
    3:['晾坯棚','早上出的坯','讓開門前兩排','西風一起','先收靠牆的'],
    5:['領燈油','老金　半壺','宋家　半壺','藥堂借燈一盞','記在長庚名下'],
    6:['窯場來信','周家兄弟　已取','宋長庚　未取','信上畫的棗樹','就在南棚外頭'],
    7:['修車木料','槐木軸尚欠一根','輪箍兩副已付','把手上的裂口','拿粗繩纏起來'],
    8:['看火','夜半換人','風大封口','窯內還有餘火','守到天明'],
    9:['分送','東院送水','西棚送藥','鹽袋另放','裡頭是白紗布']
  },
  taierzhuang:{
    5:['廣濟棧','臨街兩間空出','被褥送西屋','熱水在後灶','莫把門栓上'],
    9:['存貨','油紙四卷','燈芯三把','白布兩匹','等河邊來取'],
    10:['同慶號','素布三十尺','剪作窄條','分成六包','已送仁安堂'],
    12:['濟民藥房','南街送來藥棉','油燈借出一盞','夜裡來取藥','敲門輕些'],
    13:['交接簿','城門來電兩次','東牆未接通','送來三盤線','一盤送去西街']
  },
  lane17:{
    1:['澤和藥鋪','搗藥在後院','煮水在東間','紙包寫清姓氏','藥杵記得還'],
    3:['醬園','大缸三口','破了一口','剩下兩口','都蓄上清水'],
    4:['仁安堂','小秤放回櫃底','燈罩破了一半','提燈借給宋家','替他多留些油'],
    6:['給家裡的話','西屋門板抬走了','屋裡的被褥','都送到祠堂巷','見字報平安'],
    12:['永濟堂','藥包已送','空箱送回','巷口燈影太亮','拿布遮起來'],
    13:['糧棧','米四袋','麥兩袋','先收樓上','樓下讓給擔架'],
    15:['裕豐布行','西院要白布','河邊要粗麻','窄條留在櫃上','來人自取'],
    25:['守夜','西院還有空床','東頭有人等藥','回來敲一下窗','別喊名字'],
    '25.1':['留話','隔壁借的那盞燈','換過一次燈芯','罩上還看得見','一個仁字']
  },
  lock17:{
    0:['恆茂糧行','糙米裝船','袋口縫兩道','過橋輕放','空車別久停'],
    2:['河口交接','船老大來過','東頭少根篙','誰見著了','送去第三根樁'],
    8:['廣興米號','白米一石','碎米六斗','今夜借灶煮粥','碗留下來'],
    10:['永泰糧棧','船到了先卸糧','鋪上兩床被','傷員先過河','其餘等回船'],
    11:['候渡','先問姓名','再記去處','紙濕了不要緊','拿刀在木上刻'],
    12:['永盛糧行','還車記號','木輪兩輛','獨輪三輛','車把繫白布'],
    13:['河工交班','第三根樁已補','北岸纜索磨細','向順水纜行','另借兩股來'],
    15:['送信','布包縫了三針','外頭寫著宋字','請帶給窯場','那個歪脖棗樹下'],
    19:['船用雜貨','麻繩兩卷','桐油一罐','薄木三塊','都送去補船塢']
  }
}
function words30(site){
  const {items27,slate}=site.extra27
  const rows=items27.filter(k=>k.k==='roster')
  const cards=notices[site.place]
  if(!slate||!rows.length||!cards)return
  // One printable atlas for all the room-specific boards. Instance colour
  // travels with the record during fractures and restoration, unlike a
  // draw-order or gl_InstanceID index.
  const r=rng(19380329),W=576,Y=408,columns=3,height=Math.ceil(rows.length/columns)
  const atlas=texture(columns*W,height*Y,(c,w,h)=>{
    for(const [i,item]of rows.entries()){
      const k=item.p.index
      const lines=cards[k+'.'+item.level]||cards[k]
      if(!lines)throw Error('Missing notice '+site.place+'/'+k)
      c.save();c.translate((i%columns)*W,Math.floor(i/columns)*Y)
      c.fillStyle=['#293833','#343b32','#263534','#3c3a30'][i%4];c.fillRect(0,0,W,Y)
      for(let j=0;j<1800;j++){
        c.fillStyle=j%6?'#1a211b0c':'#bac4b709'
        c.fillRect(42+r()*(W-193),r()*Y,.6+94*r(),.3+r()*7)
      }
      c.textAlign='center';c.textBaseline='middle'
      for(const [j,s] of lines.entries()){
        const d=j===0?51:38
        c.font=d+'px KaiTi,STKaiti,SimSun,serif'
        c.fillStyle=j===0?'#fbdfa2':j===4?'#f2d7ac':'#e7e5cd'
        for(let n=0;n<s.length;n++){
          c.save()
          c.translate(W*.5+(n-.5*(s.length-1))*d*1.108,(j?82+65*j:59)+r()*4)
          c.rotate(r()*.073-.036)
          c.globalAlpha=.786+.214*r()
          c.fillText(s[n],0,0)
          c.restore()
        }
      }
      c.fillStyle='#d1d5b9'
      for(let j=0;j<112;j++)c.fillRect(73+j*3.851,103+.818*sin(j*.128),4.39,1+r()*2)
      for(let j=0;j<7600;j++){
        c.fillStyle=j%4?'#232b2244':'#dcd9ba18'
        c.fillRect(r()*W,r()*Y,.28+r()*3,.24+r()*2)
      }
      c.restore()
      for(const rec of item.q.records)if(rec.batch.mat===slate)rec.color.setRGB(i,1,1)
    }
  },false)
  atlas.anisotropy=6
  slate.map=atlas;slate.name='臺兒莊 · 街坊留言'
  slate.customProgramCacheKey=()=> 'tai-letter30-'+height
  slate.onBeforeCompile=s=>{
    s.vertexShader=s.vertexShader.replace('#include <uv_vertex>',`
      #include <uv_vertex>
      #ifdef USE_INSTANCING_COLOR
        float cellTai=floor(instanceColor.x+.5);
        vMapUv=(vec2(mod(cellTai,3.),${height-1}.-floor(cellTai/3.))+.024+.952*uv)/vec2(3.,${height}.);
      #endif
    `).replace('#include <color_vertex>',`
      #include <color_vertex>
      #ifdef USE_INSTANCING_COLOR
        vColor.rgb=vec3(1.);
      #endif
    `)
  }
  site.notices30=rows.length
}
const cloth=[0xb5a079,0x75857d,0x677785,0x98402a,0x947c5a]
const timber=0x795135
// Retrofit on existing load-bearing posts only. The 1938 kitchen shelves,
// tools and medicine jars travel with their parent inside the old rooms.
// No additional item slots or colliders alter the original save.
function bedside30(site,p,level){
  const clinic=p.use==='clinic',office=p.use==='relay'||p.use==='desk'
  const fire=site.place==='kiln17'
  const candidates=p.panels.filter(q=>q.level===level&&q.wallType==='post'&&(q.axis?q.d:q.w)>.71)
  const home=candidates.sort((a,b)=>Math.abs(a.x)+Math.abs(a.z)-Math.abs(b.x)-Math.abs(b.z))
  const seed=(p.hash+level*107)>>>0
  const y0=level*p.rise+1.391
  for(let n=0;n<home.length;n++){
    const q=home[(n+seed)%home.length],s=q.side,t=q.axis
    const v=p.thickness*.5
    const at=(u,h,d)=>t?[q.x-s*(v+d),y0+h,q.z+s*u]:[q.x-s*u,y0+h,q.z-s*(v+d)]
    const yaw=t?-H*s:s>0?PI:0
    const [X,Y,Z]=p.toWorld(...at(0,.18,.103))
    const W=t?.193:.631,D=t?.631:.193
    const hit=new T.Box3().setFromCenterAndSize(new T.Vector3(X,Y,Z),new T.Vector3(p.c?W:D,.803,p.c?D:W))
    if(site.area.solids.some(b=>b!==q.box&&!b.disabled&&!b.rayOnly&&b.intersectsBox(hit)))continue
    if(p.stair&&abs(at(0,0,.163)[0]-p.stair.lane)<.772)continue
    const draw=(shape,m,u,h,d,w,H,b,col,rx=0,ry=0,rz=0)=>site.fabric.emit(p,shape,m,...at(u,h,d),w,H,b,col,q,rx,yaw+ry,rz)
    const box=(...a)=>draw('box',...a)
    box('oak',0,.077,.058,.571,.274,.048,timber)
    for(const a of [-1,1]){
      box('zinc',a*.218,.137,.096,.041,.106,.023,0x705544)
      draw('tube','steel',a*.218,.164,.107,.012,.019,.012,0xad865b,H)
    }
    if(clinic||p.use==='tea'){
      box('oak',0,.036,.128,.592,.031,.19,0x987553)
      for(let i=-2;i<=2;i++){
        const x=i*.109,h=.119+.032*((seed+i+3)%4),color=[0x8c5f3b,0xc6bdae,0x546a54,0xb9b1a6][(seed+i+3)%4]
        draw('tube','ceramic',x,h*.5+.049,.138,.042,h,.041,color)
        draw('conic','ceramic',x,h+.062,.138,.041,.042,.041,color)
        draw('tube','oak',x,h+.087,.138,.024,.028,.024,0xa78b61)
        box('paper',x,.121,.181,.055,.053,.008,0xe7ceb4)
        box('paper',x,.116,.186,.011,.032,.006,0x853c29)
      }
    }else if(office||p.use==='stores'){
      for(let j=-1;j<=1;j++){
        box('paper',j*.16,-.027,.103,.149,.259,.009,j?0xebd5b6:0xc7b290,0,0,.052*j)
        draw('tube','steel',.16*j,.076,.113,.016,.017,.016,0xb1946c,H)
        for(let l=0;l<5;l++)box('paper',j*.16,.036-l*.034,.11,.098-.01*(l%3),.006,.003,0x765b4b)
      }
    }else{
      for(let a=-1;a<=1;a++){
        const x=a*.178
        draw('tube','oak',x,.081,.133,.017,.136,.017,0xb0885a,H)
        if(a===0)continue
        if(fire||site.place==='lock17'){
          for(let j=0;j<4;j++)draw('rim','oak',x,-.078,.112+.023*j,.093,.182,.167,0xc79e6b,0,0,a*.063)
        }else{
          for(let j=-2;j<=2;j++)box('linen',x+j*.032,-.116,.115+.017*cos(j),.043,.404+.046*sin(j+seed),.037,cloth[(seed+a+1)%5],0,.042*j,.03*a)
        }
      }
    }
    return 1
  }
  return 0
}
export function taiNotices30(site){
  words30(site)
  site.shelves30=0
  for(const p of site.plots)if(!p.addition30)for(let level=0;level<p.levels;level++)site.shelves30+=bedside30(site,p,level)
}
