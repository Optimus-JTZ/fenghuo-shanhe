import {still27} from './plates27.js'
import {fronts16} from './chapters16.js'
const el=id=>document.getElementById(id)
export const frontSaveKey=k=>(k==='hengyang'?'front24.':['changsha','liaoshen','pingjin'].includes(k)?'front22.':['wuhan','rail','huai'].includes(k)?'front18.':k==='taierzhuang'||k==='dujiang'?'front17.':'front16.')+k
import {routes18 as routes} from './passage18.js'
const theatres=[
 ['northeast','1931','东北抗战','嫩江畔',['jiangqiao']],
 ['shanghai','1937','淞沪会战','上海',['bridge','luodian','sihang']],
 ['xuzhou','1938','徐州会战','运河沿岸',['taierzhuang']],
 ['wuhan','1938','武汉会战','长江中游',['wuhan']],
 ['rail','1940','百团大战','华北',['rail']],
 ['changsha','1941','长沙会战','湘江东岸',['changsha']],
 ['hengyang','1944','长衡会战','衡阳',['hengyang']],
 ['liaoshen','1948','辽沈战役','辽西',['liaoshen']],
 ['huai','1948','淮海战役','徐州周边',['huai']],
 ['pingjin','1949','平津战役','天津与北平',['pingjin']],
 ['yangtze','1949','渡江战役','长江两岸',['dujiang']]
]
const theatre=k=>theatres.find(row=>row[4].includes(k))
const details={
  jiangqiao:['1931.11','江桥','嫩江铁路桥','铁路警戒 · 巡线接应'],
  bridge:['1937.08','八字桥','上海虹口','传令 · 桥面接应'],
  luodian:['1937.08','罗店','上海宝山','镇巷争夺 · 部队轮换'],
  sihang:['1937.10','四行仓库','苏州河北岸','坚守仓库 · 掩护撤离'],
  taierzhuang:['1938.03','台儿庄','山东运河畔','窑场 · 巷战 · 接防'],
  wuhan:['1938.06 — 10','武汉会战','汉口与江防','救护 · 防空 · 撤运'],
  rail:['1940.08','百团大战','正太铁路','辨音 · 联络 · 接应'],
  changsha:['1941.12 — 1942.01','第三次长沙会战','长沙城南','听铃 · 救护 · 守城'],
  hengyang:['1944.06 — 08','衡阳保卫战','湘江与张家山下','接济 · 安置 · 巷战'],
  liaoshen:['1948.10','辽沈战役','塔山阻击战','放线 · 机动接防'],
  pingjin:['1949.01','平津战役','天津与北平','巷战 · 清点 · 交接'],
  huai:['1948.11 — 1949.01','淮海战役','徐州周边','支前 · 护送'],
  dujiang:['1949.04','一船灯火','长江两岸','掌舵 · 救援 · 抢滩']
}
export function hub16({begin,read,show,slot,sound}){
  const nav=el('chronicle16'),jump=el('legs16'),commands=el('go16')
  let selected='bridge',leg=0,stored
  const num=n=>String(n).padStart(2,'0')
  const button=(parent,tag,id,label,action)=>{
    const b=document.createElement('button');b.className=tag;b.id=id
    b.innerHTML=label;b.onclick=()=>{sound.play('ui');b.blur();action()}
    parent.appendChild(b);return b
  }
  const slots=Object.keys(fronts16)
  function start(key,idx){
    if(key==='sihang'){show('selectChapter');return}
    const index=slot+slots.indexOf(key)
    begin(index,idx===-1?stored:{seconds:0,hits:0,shots:0,downs:0,campaign16:{id:key,step:0,chapter:idx,fresh:true}})
  }
  const trail=el('sections17')
  for(const [key,year,name,zone,ids] of theatres){
    button(nav,'','theatre-'+key,'<time>'+year+'</time><b>'+name+'</b><small>'+zone+'</small>',()=>{
      select(ids.find(k=>read(frontSaveKey(k),null)?.campaign16?.id===k)||ids[0])
    })
    for(const [i,k] of ids.entries()){
      button(trail,'','front-'+k,(ids.length>1?num(i+1)+'　':'')+details[k][1],()=>select(k))
    }
  }
  for(const k of routes){
    const b=button(commands,'mainbtn','play-'+k,'开始行动',()=>start(k,leg))
    b.hidden=true
  }
  function choose(i){
    leg=i
    el('plate16').style.backgroundImage="linear-gradient(90deg,#0b1117c9,#0a121326 72%),linear-gradient(0deg,#0a0e12b0,transparent 69%),url('"+still27(selected,i)+"')"
    const item=fronts16[selected]?.chapters[i]
    for(const [idx,b] of [...jump.children].entries())b.setAttribute('aria-pressed',String(idx===i))
    el('start16').textContent=item?num(i+1)+'　'+item.name:'四行仓库　／　九节'
    el('opening16').textContent=item?item.opening:'普通步枪兵沈砚进驻仓库，在点名簿上记下三个人的名字。'
    el('play-'+selected).textContent=selected==='sihang'?'查看章节':leg===0?stored?'重新开始':'开始战役':'从本章开始'
  }
  function select(k){
    selected=k
    sound.prefetch22?.(k)
    const [date,name,zone,task]=details[k],story=fronts16[k]
    el('date16').textContent=date+'　／　'+zone+'　·　'+task
    el('theatre16').textContent=k==='dujiang'?'渡江战役':name
    el('story16').textContent=story?.story||'一封家书、一个旗包和四个昼夜。去仓库的章节列表，选择从哪一班岗开始。'
    const group=theatre(k)
    for(const [idx,b] of [...nav.children].entries())b.setAttribute('aria-pressed',String(theatres[idx]===group))
    el('chronicle16').querySelector('[aria-pressed=true]').dataset.focus23=k
    trail.hidden=group[4].length<2
    for(const id of routes){
      const b=el('front-'+id)
      b.hidden=!group[4].includes(id)
      b.setAttribute('aria-pressed',String(id===k))
    }
    for(const n of routes)el('play-'+n).hidden=n!==k
    jump.replaceChildren()
    if(story)story.chapters.forEach((ch,i)=>{
      const b=button(jump,'','leg16-'+i,num(i+1),()=>choose(i))
      b.title=ch.name;b.setAttribute('aria-label',ch.name)
    })
    const saved=read(frontSaveKey(k),null)
    stored=saved?.campaign16?.id===k&&story?.chapters[saved.campaign16.chapter]?.steps[saved.campaign16.step]?saved:null
    el('resume16').hidden=!stored
    if(stored)el('resume16').textContent='继续 · '+story.chapters[stored.campaign16.chapter].name
    el('save16').textContent=stored?'从章节开始会替换本行动的进度':'↑ ↓ 选择战役　　← → 选择章节　　各行动独立存档'
    choose(stored?.campaign16.chapter||0)
  }
  el('resume16').onclick=()=>{if(stored)start(selected,-1)}
  window.addEventListener('keydown',e=>{
    if(el('fronts15').hidden||e.altKey||e.metaKey||e.ctrlKey)return
    if(e.code==='ArrowUp'||e.code==='ArrowDown'){
      const i=theatres.indexOf(theatre(selected))
      el('theatre-'+theatres[(i+(e.code==='ArrowUp'?theatres.length-1:1))%theatres.length][0]).click()
    }else if(e.code==='PageUp'||e.code==='PageDown'){
      const ids=theatre(selected)[4]
      select(ids[(ids.indexOf(selected)+(e.code==='PageUp'?ids.length-1:1))%ids.length])
    }else if(e.code==='ArrowLeft'||e.code==='ArrowRight'){
      const count=fronts16[selected]?.chapters.length||1
      choose((leg+count+(e.code==='ArrowLeft'?-1:1))%count)
    }else return
    e.preventDefault()
  })
  select(selected)
  const api=key=>select(routes.includes(key)?key:selected)
  api.follow=key=>{
    select(key)
    if(key==='sihang'){
      const save=read('checkpoint',null)
      if(save&&Number.isInteger(save.index)&&save.index>=0&&save.index<slot)begin(save.index,save.stats)
      else begin(6)
      return
    }
    start(key,stored?-1:0)
  }
  return api
}
