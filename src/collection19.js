import * as T from '../vendor/three.module.js'
import {errands27} from './smallThings27.js'
import {readBook27} from './counter27.js'
import {scraps19,scrapOrder19,glyph19} from './letters19.js'
const el=k=>document.getElementById(k)
const number=n=>String(n).padStart(2,'0')
const key='sh37.papers19'
const record=()=>{
  try{
    const a=JSON.parse(localStorage.getItem(key))
    return new Set(Array.isArray(a)?a.filter(v=>scraps19[v]):[])
  }catch{return new Set()}
}
const found=record()
function pin(id){
  found.add(id)
  try{localStorage.setItem(key,JSON.stringify([...found]))}catch{}
}
export function book19(show,active){
  const index=el('index19'),window=el('papers19')
  let back='home',line=0,neighbors=false,seen=found
  function select(i,focus=false){
    const n=scrapOrder19.length
    line=(i+n)%n
    const id=scrapOrder19[line],b=index.children[line]
    const [_,lvl,place,name,source,text,after]=scraps19[id]
    const visible=seen.has(id),known=seen.size
    for(const p of index.children){
      const hit=p===b
      p.tabIndex=hit?0:-1
      p.setAttribute('aria-pressed',String(hit))
    }
    el('count19').textContent=number(known)+'　/　'+number(n)
    el('archiveTitle19').textContent=visible?name:'尚未拾取'
    el('archiveSource19').textContent=place+'　·　'+(visible?source:glyph19(lvl))
    el('page19').textContent=visible?text:'在这处战场按 J，沿标记走到相应的房间。靠近纸页后按 E 拾取。'
    el('reply19').textContent=visible?after:'跟踪手记期间，战斗仍在继续。需要回到当前任务时再按一次 J。'
    el('stamp19').textContent=visible?'收訖':'待訪'
    if(neighbors){
      const request=errands27[id],mode={find:'核对记号',trace:'拓取字迹',lash:'捆扎交接',tray:'稳稳送回'}[request.mode]
      el('archiveTitle19').textContent=visible?request.title:'尚未交班'
      el('archiveSource19').textContent=place+'　·　'+mode
      el('page19').textContent=visible?request.ask+(request.ink?'　纸上显出了“'+request.ink+'”。':''):'回到这里，在交火间隙按 Y 寻找登记员。走近后，再按 Y 翻看登记簿。'
      el('reply19').textContent=visible?request.answer:'办完以后，回来交给那位登记员。临时有事，按 Y 可以暂停跟踪。'
      el('stamp19').textContent=visible?'已辦':'待辦'
    }
    el('folio19').classList.toggle('blank',!visible)
    if(focus)b.focus({preventScroll:true})
    b.scrollIntoView({block:'nearest',behavior:'instant'})
  }
  function read(at,other=false){
    if(!other){back=active();neighbors=false}
    seen=neighbors?readBook27():found
    el('swapBook27').textContent=neighbors?'Y　拾得手记':'Y　街坊托付'
    el('bookName27').textContent=neighbors?'街坊托付':'拾得手记'
    index.replaceChildren()
    for(const id of scrapOrder19){
      const [,lvl,place,name]=scraps19[id]
      const i=scrapOrder19.indexOf(id)
      const b=document.createElement('button')
      b.className=seen.has(id)?'found19':'missing19'
      b.innerHTML='<span>'+number(i+1)+'</span><b>'+place+'</b><small>'+(seen.has(id)?neighbors?errands27[id].title:name:'未收录')+'</small>'
      b.onclick=()=>select(i,true)
      index.appendChild(b)
    }
    if(!other)show('papers19')
    const where=scrapOrder19.indexOf(at||[...seen].at(-1))
    select(where<0?0:where,true)
  }
  const leave=()=>{
    if(window.hidden)return
    show(back)
  }
  el('bookOpen19').onclick=()=>read()
  el('bookPause19').onclick=()=>read()
  const toggle=()=>{neighbors=!neighbors;read(undefined,true)}
  el('swapBook27').onclick=toggle
  el('bookReturn19').onclick=leave
  document.addEventListener('keydown',e=>{
    if(window.hidden)return
    const k=e.code
    if(k==='KeyY'){if(!e.repeat)toggle()}
    else if(k==='Escape'||k==='KeyJ')leave()
    else if(k==='ArrowDown'||k==='ArrowRight')select(line+1,true)
    else if(k==='ArrowUp'||k==='ArrowLeft')select(line-1,true)
    else return
    e.preventDefault();e.stopPropagation()
  })
  return {read}
}

const distance=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z)
const ref=new T.Vector3(),way=new T.Vector3(),remember=new T.Vector3()
function available(p,b,site){
  if(b.used||b.part.broken||b.part.frame?.broken||Math.abs(b.level*b.p.rise-p.foot)>.57)return false
  return distance(b,p.pos)<1.73&&site.locate(p.pos.x,p.pos.z,p.pos.y)===b.p
}
export function fieldKit19(g,s,p,sound,held,note,watch){
  let following=false,until=-1,now=0,paper=null,site=null,next=''
  let cool=0,latched=false,wrapped=false
  const seen=new Set()
  const get=()=>g.scene.userData.district19
  function reset(){
    following=latched=wrapped=false;now=cool=0;until=-1
    p.wrap19=0;site=get();paper=site?.paper
    if(!paper)return
    paper.taken19=found.has(site.place);paper.model.visible=!paper.taken19&&paper.placed
  }
  function guide(){
    if(!paper||!following)return
    if(now>until||remember.distanceToSquared(p.pos)>.91){
      const q=paper.guide(p)
      way.copy(q.pos);next=q.label;remember.copy(p.pos);until=now+.436
    }
    return {pos:way,label:next}
  }
  function press(code){
    if(!site||!s.front15||s.voyage17||s.done)return false
    if(code==='KeyJ'){
      if(s.duty?.on){note('先离开枪位再查看纸页');return true}
      if(paper.taken19){note('本区手记已收录　·　可在暂停菜单重读',2.49);return true}
      following=!following;until=-1
      note(following?'寻找「'+paper.title+'」　·　'+paper.p.label+' '+glyph19(paper.level)+'　　J 返回任务':'继续　·　'+s.goal[1],3.54)
      return true
    }
    if(code==='KeyH'&&!s.stats.bandages19){note('没有包扎布　·　到救护室寻找',2.2);return true}
    if(!['Enter','KeyE'].includes(code)||s.duty?.on||s.hold>0||p.station15)return false
    if(following&&paper.near(p)){
      pin(paper.place);paper.taken19=true;paper.model.visible=false
      following=false
      sound.play('use',0,.58)
      note('收录　·　'+paper.title+'　　'+number(found.size)+' / '+scrapOrder19.length,3.51)
      watch.brief(paper.text,10.74)
      return true
    }
    return false
  }
  function cache(){
    const room=site.locate(p.pos.x,p.pos.z,p.pos.y)
    if(!room||s.duty?.on||!p.grounded||p.wrap19>0||s.casualty15)return ''
    let b=null,d=1.74
    for(const a of site.caches){
      if(!['bandage','medicine','canteen','telephone'].includes(a.model)||a.p!==room||!available(p,a,site)||distance(p.pos,a)>=d)continue
      if(a.model==='telephone'&&(!s.wave||s.next>=s.wave.length&&!s.muster15))continue
      if(a.model==='canteen'?p.hp>88:a.model!=='telephone'&&s.stats.bandages19>=2)continue
      ref.set(a.x,a.part.box.max.y+.041,a.z)
      if(!g.sight(p.pos,ref))continue
      d=distance(p.pos,a);b=a
    }
    if(!b)return ''
    const kind=b.model==='telephone'?'phone':b.model==='canteen'?'water':'kit'
    if(held('KeyX')&&!latched&&now>=cool){
      latched=true
      b.used=true;sound.play(kind==='phone'?'telephone':'use',.12,.79)
      if(kind==='phone'){
        s.recon19=s.time+16
        note('电话接通　·　前哨会报出最近一队的方位',3.11)
      }else if(kind==='water'){
        p.hp=Math.min(100,p.hp+12);note('喝了一口水　·　体力恢复',1.72)
      }else{
        s.stats.bandages19=(s.stats.bandages19||0)+1
        note('收起包扎布　·　受伤时按住 H 包扎',2.45)
      }
      cool=now+.81
      return ''
    }
    return '<kbd>X</kbd> '+(kind==='phone'?'接通前哨':kind==='water'?'喝水':'取包扎布')
  }
  function tick(dt){
    if(!site||!s.front15)return
    now+=dt
    if(!seen.has(s.place)&&s.elapsed>6.03&&!s.muster15&&!s.duty?.on&&!s.talking&&s.time>s.noteUntil){
      seen.add(s.place)
      if(!paper.taken19)note('附近有一份手记　·　J 跟踪「'+paper.title+'」',3.18)
    }
    if(!held('KeyX'))latched=false
    if(!held('KeyH'))wrapped=false
    if(held('KeyH')&&!wrapped&&p.hp<99&&s.stats.bandages19>0&&p.sinceHit>.89&&p.grounded&&p.move<.28&&
       !p.held&&p.guard<.16&&p.swap>=1&&!s.duty&&!s.casualty15&&!p.station15&&!p.parcel15&&p.reload<0&&p.knife<0&&p.toss<=0){
      p.wrap19=Math.min(1,(p.wrap19||0)+dt/1.92)
      if(p.wrap19>=1){
        wrapped=true;s.stats.bandages19--;p.hp=Math.min(100,p.hp+42)
        sound.play('use',.04,.68);p.wrap19=0;note('已包扎　·　包扎布余 '+s.stats.bandages19,1.97)
      }
    }else p.wrap19=0
    if(p.wrap19>0){
      p.firstAid=p.wrap19;p.lower=1;p.wantsFire=0;p.held=false;p.focus=p.keyAim=false;p.needsReload=false
      return '包扎中　'+Math.floor(p.wrap19*100)+'%'
    }
    if(following&&paper.near(p))return '<kbd>E</kbd> 收起「'+paper.title+'」'
    return cache()
  }
  function hud(els,marker,board,foes){
    if(!paper||!s.front15)return
    if(following&&!s.duty?.on){
      const point=guide()
      marker(point.pos,point.label)
    }else if(s.recon19>s.time&&s.wave&&s.muster15&&!s.duty?.on&&!s.map){
      let nearest,range=Infinity
      for(const b of foes)if(b.live&&p.pos.distanceToSquared(b.pos)<range){
        nearest=b;range=p.pos.distanceToSquared(b.pos)
      }
      if(nearest)marker(ref.copy(nearest.pos).setY(nearest.pos.y+1.89),'前哨报点')
    }
    const room=site.locate(p.pos.x,p.pos.z,p.pos.y)
    if(room){
      els.stage.textContent+='　·　'+room.label+' '+glyph19(Math.min(room.levels-1,Math.floor((p.foot+.173)/room.rise)))
    }
    if(s.map){
      const msg=paper.taken19?'本区手记「'+paper.title+'」已收录':'J　'+(following?'取消跟踪':'跟踪纸页')+'　·　'+paper.p.label+' '+glyph19(paper.level)
      board.insertAdjacentHTML('beforeend','<p>'+msg+'<br>包扎布 '+(s.stats.bandages19||0)+' 块　·　受伤时按住 H</p>')
    }
  }
  return {reset,press,tick,hud,guide,get following(){return following}}
}
