import * as T from '../vendor/three.module.js'
import {texture,rng} from './materials.js'
const {PI,sin,cos,abs,max,min}=Math
// Fictional business and household notices. Vertical writing and right-to-
// left columns stay with the wall that holds them, including during a breach.
const cards=[
  ['米行','新米入倉','白米先平斗','用畢還木斛','散米不可掃出門','記'],
  ['油坊','香油小榨','取油自備瓦罐','細繩紮緊罐口','老客照舊留底','油'],
  ['木器','承造桌椅','松木櫸木照樣','鋸片用後歸架','木屑不可近火','木'],
  ['醬園','新開一缸','每晨開缸取醬','新醬膩甜','雨日請蓋好缸口','醬'],
  ['布莊','杭紡花布','藍印土布新到','請裁樣後再剪','客存布疋另記','布'],
  ['糧棧','貨物收發','搬運點清袋數','濕麻袋另堆','交單方可銷賬','糧'],
  ['茶棧','茶水常備','熱水後堂自取','沿街鄰里請進','瓷盞用畢擱回','茶'],
  ['南貨','南北雜貨','桂圓紅棗核桃','點心另備油紙','小秤請看紅星','雜'],
  ['客棧','住客須知','夜間出入帶燈','門栓勿上死扣','留信請交櫃上','客'],
  ['藥局','煎藥處','青布包另送','留神看顧炭火','瓦罐按號取回','藥'],
  ['學堂','暫往借讀','桌椅留在原處','帶走書本紙筆','同行照應幼小','學'],
  ['家用','謹防燭火','睡前燃燈莫久','撥出灶中餘火','木門不可上鎖','安'],
  ['旅社','尋人留字','請代收家信','搬走留下住址','遇見鄉親帶話','信'],
  ['車行','當班交接','空車停在廊下','腳夫先領水壺','點清擔子再走','車'],
  ['庫房','查收貨單','憑票按號領取','破損照數登記','麻繩用過收好','收'],
  ['里弄','水桶借用','每戶留水一桶','門前靠牆擺放','用畢就近添滿','公']
]
let press
function printRun(){
  if(press)return press
  const s=480,rows=4
  const map=texture(s*4,s*rows,(g,w,h)=>{
    const random=rng(210718),r=(a,b)=>a+(b-a)*random()
    for(let i=0;i<cards.length;i++){
      const [shop,title,...lines]=cards[i]
      const red=['#913e2c','#1d393e','#47332a','#834a37'][i%4]
      g.save();g.translate(s*(i%4),s*Math.floor(i/4))
      g.beginPath()
      for(let edge=0;edge<4;edge++)for(let v=0;v<67;v++){
        const t=9+v*(s-18)/67,y=r(7,13)+r(0,1)**13*17
        const x=edge===0?t:edge===1?s-y:edge===2?s-t:y
        const z=edge===0?y:edge===1?t:edge===2?s-y:s-t
        if(!v&&!edge)g.moveTo(x,z);else g.lineTo(x,z)
      }
      g.closePath();g.clip()
      g.fillStyle=['#d3b98f','#c8b791','#c4ab75','#d8bc8d'][i%4]
      g.fillRect(0,0,s,s)
      for(let j=0;j<1600;j++){
        g.fillStyle=j%3?'#6b4d311a':'#ffe9bf2e'
        g.fillRect(r(0,s),r(0,s),r(.4,8),r(.5,4))
      }
      g.strokeStyle=g.fillStyle=red;g.lineWidth=4;g.strokeRect(29,22,s-58,s-44)
      g.lineWidth=1.4;g.strokeRect(39,29,s-78,s-58)
      g.fillRect(46,36,388,84)
      g.textAlign='center';g.textBaseline='middle';g.font='bold 62px "KaiTi","STKaiti","SimSun",serif'
      const glyphs=Array.from(title).reverse()
      g.fillStyle='#ead6a5'
      for(let j=0;j<glyphs.length;j++)g.fillText(glyphs[j],54+(j+.5)*370/glyphs.length,77)
      g.lineWidth=1.7;g.fillStyle=red
      for(let j=0;j<4;j++)g.fillRect(398-86*j,131,1,286)
      g.save();g.scale(.794,1)
      g.font='bold 45px "KaiTi","SimSun",serif'
      for(let j=0;j<3;j++){
        const row=Array.from(lines[j]),step=min(50,278/row.length)
        for(let k=0;k<row.length;k++)g.fillText(row[k],(355-86*j)/.794,143+(k+.5)*step)
      }
      g.restore()
      for(let j=0;j<2;j++)g.fillText(shop[j],92,221+67*j)
      g.font='bold 48px "SimSun",serif';g.fillStyle=g.strokeStyle='#98291c'
      g.save();g.translate(94,371);g.rotate(-.142);g.strokeRect(-32,-33,64,66)
      g.fillText(lines[3],0,0);g.restore()
      for(let j=0;j<100;j++){
        const x=r(0,s),y=r(0,s)
        g.fillStyle=j%2?'#562d1712':'#edc79533'
        g.fillRect(x,y,r(2,12),r(2,7))
      }
      g.fillStyle='#43261335';g.fillRect(241,6,4,468);g.fillRect(13,239,454,4)
      g.fillStyle='#f4deb036';g.fillRect(245,6,2,468);g.fillRect(13,243,454,2)
      g.restore()
    }
  },false)
  map.anisotropy=8
  const m=new T.MeshStandardMaterial({map,roughness:.965,side:T.DoubleSide,alphaTest:.553,
    polygonOffset:true,polygonOffsetFactor:-2.31,polygonOffsetUnits:-1.57})
  m.customProgramCacheKey=()=> 'printed-notices-21'
  m.onBeforeCompile=shader=>{
    shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`
      #include <uv_vertex>
      #ifdef USE_INSTANCING_COLOR
        float print21=floor(instanceColor.x+.5);
        vMapUv=(uv+vec2(mod(print21,4.),3.-floor(print21/4.)))*.25;
      #endif
    `).replace('#include <color_vertex>',`
      #include <color_vertex>
      #ifdef USE_INSTANCING_COLOR
        vColor.rgb=vec3(1.);
      #endif
    `)
  }
  press=m;return press
}

const trade={stores:14,desk:12,repair:13,school:10,home:11,clinic:9,relay:15,tea:6,cloth:4,inn:8}
export function hang21(ctx){
  const {p,shape}=ctx,local=!!p.arcade20
  if(p.style==='tent'||p.style==='bunker'||(!local&&(p.hash%3===1||!p.name&&p.index%3)))return
  const mount=(level,index)=>{
    const y=level*p.rise+(p.arcade20&&level?.5:0)+1.68
    let best=null,rating=-Infinity
    for(const q of p.panels){
      if(q.level!==level||!q.bearing||q.H<2.142||!q.side||q.axis===0&&q.side===1)continue
      const span=q.axis?q.d:q.w,u=q.axis?q.z:q.x
      if(span<.611||p.stair&&q.axis&&q.side===p.left)continue
      if(p.stair&&!q.axis&&(u-p.stair.lane)*p.left> -1.462)continue
      const [X,Y,Z]=p.toWorld(q.x,y,q.z)
      let score=span*.31-abs(u)*.14+(!q.axis?.92:0)+.411*sin(q.id*1.76)
      for(const item of p.furniture){
        if(item.level!==level)continue
        const dist=item.box.distanceToPoint({x:X,y:Y,z:Z})
        if(dist<.78)score-=7*(.79-dist)
      }
      if(score>rating){best=q;rating=score}
    }
    if(!best||rating<-.81)return
    const q=best,wide=min(.673,(q.axis?q.d:q.w)-.228)
    const h=wide*1.445
    const depth=.5*(q.axis?q.w:q.d)+(local?.048:.017)
    const x=q.x-(q.axis?q.side*depth:0),z=q.z-(q.axis?0:q.side*depth)
    const angle=q.axis?-q.side*PI/2:q.side>0?PI:0
    const tilt=.023*sin(q.id*11.3)
    const ink=new T.Color(index,1,1)
    const record=shape('plane',printRun(),x,y,z,wide,h,1,ink,q,0,angle,tilt)
    record.batch.mesh21=true
    p.notice21??=[]
    p.notice21.push({part:q,level,index,title:cards[index][1],xyz:p.toWorld(x,y,z)})
    const t=tilt*wide
    for(const k of [-1,1]){
      const u=.416*wide*k
      shape('round','zinc',x+(q.axis?0:u),y+.418*h+t*k*.396,z+(q.axis?q.side*u:0),
        .012,.011,.012,0x70513a,q)
    }
  }
  const index=local?p.index:(trade[p.use]??(p.hash%16))
  mount(0,index)
  if(local&&p.levels>1&&p.index%2===0)mount(1,p.index===6?8:p.index%4===0?11:12)
}
