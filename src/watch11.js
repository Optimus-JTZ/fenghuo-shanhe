import {Vector3 as V} from '../vendor/three.module.js'
import {stations} from './kit11.js'
import {stairSample} from './stair12.js'

// Each interlude has its own checkpoint. A snapshot also records the current
// landing/leg, so quitting on the upper floors does not consume the parcel.
export const floorNames=['街口','一楼 · 北门','二楼 · 防线','三楼 · 弹药库','四楼 · 转运站','五楼 · 机房','上层转运廊','天台']
export const placeFor=n=>n===7?'roof':n===2?'room':n===0?'exit':'floor'+n
const book={
  dispatch:[19,3,[
    [1,0,50.45,'货门','去一楼货门接过夜班的急件','收取交接单',1.18,'东头的枪停了。楼下有人敲门，三声，再两声。'],
    [1,-16,25.35,'一楼物资台','取驳壳枪和最后一袋步枪弹','领枪',1.25,'值班兵把一支短枪推过来，枪把上还缠着半截布。'],
    [2,-7.78,5.84,'西北角','回二楼查看窗边的响动','',0,'有人在敲铁皮。这一回，声音从楼上传来。']]],
  climb:[20,10,[
    [3,-16,25.35,'三楼弹药库','到三楼领天台用的弹药','装进挎包',1.5,'旗包里夹着半张纸，写着捐旗人的名字。'],
    [4,16,25.35,'伤员转运站','到四楼接过担架的一端','抬起担架',1.13,'楼梯窄，担架转不过弯。有人腾出手，接过我怀里的旗。'],
    [4,22.98,27,'东侧接应处','放慢脚步，把担架送到东梯口','放稳担架',1.5,'伤兵怕靴子蹭脏旗面，硬把脚往里缩。'],
    [5,-16,25.35,'电话机','到五楼接通天台电话','接线',1.17,'话务员两手忙着压线，把空出来的塞子递给我。'],
    [6,16,25.35,'旗包','到转运廊取回旗包','抱好旗包',1.17,'头顶响起脚步声。老周他们已经到了。'],
    [7,1.59,50.21,'旗杆','到天台南侧，把旗交给老周','',0,'屋顶风大。旗绳撞在杆上，一下一下。']]],
  descend:[21,12,[
    [5,-16,25.35,'五楼机房','下到五楼，接听换防口令','记下口令',1.1,'天台换了岗。那一夜，布鞋底磨出了洞。'],
    [3,-16,25.35,'三楼弹药库','把剩下的步枪弹带到二楼','领弹',1.2,'箱底只剩几排子弹。库里的人把空袋子也叠好，放回原处。'],
    [2,-10.8,5.93,'西侧通道','回到二楼西侧换岗','',0,'换下来的弟兄递给我半壶水，一句话也没说。']]],
  outgoing:[22,16,[
    [1,16,25.35,'伤员交接处','去一楼核对撤出的伤员名单','核对姓名',1.43,'伤员先走。阿满的名字旁边已经打了一个钩。'],
    [1,0,50.45,'一楼货门','从一楼货门跟上撤离队伍','出仓',1.22,'老周把灯芯拧到底。轮到我们了。']]]
}
export const transitKeys=Object.keys(book)
export const entries11=[
  ['dispatch',27,8,1.14,3.08,-.1,true],['climb',28,18.04,10.17,-1.57,-.09,true],
  ['descend',29,8.11,.81,3.06,-.13,false,'roof'],['outgoing',30,18.04,10.17,-1.57,-.12,true]
]
const point=(x,z,y=1.26)=>new V(x,y,z)
export const landings=f=>[[-25.35,24],[25.35,24],[-25.35,30],[25.35,30]]
const word=['货门','车站','天台']
export function watch11({s,p,game,foes,friends,kit,held,sound,go,checkpoint,note,release,distance}){
  const board=document.getElementById('orders11'),memory=document.getElementById('memory11')
  const sibling=document.getElementById('lastFrame11')
  const buffer=sibling.getContext('2d',{alpha:false})
  let savedActors=[],text='',expiry=0,line=0,hold=0,shuttle=null
  function dissolve(){
    if(__QA__&&globalThis.qa?.fast)return
    if(!game.renderer.domElement.width)return
    const source=game.renderer.domElement
    sibling.width=source.width;sibling.height=source.height
    game.render(0,s.time,0)
    buffer.drawImage(source,0,0)
    sibling.style.transition='none';sibling.style.opacity=1
    sibling.getBoundingClientRect()
    sibling.style.transition='opacity .41s ease-in-out';sibling.style.opacity=0
  }
  function brief(phrase,ttl=5.3){
    text=phrase;expiry=s.time+ttl
    memory.textContent=text
  }
  function base(f){
    savedActors=[];shuttle=null;hold=0
    s.floor=s.homeFloor=f;s.visiting=false;s.field=false;s.returnLine=false;s.transfer=null;s.carrying=false;s.trip=null
    s.map=false;expiry=0;board.hidden=memory.hidden=true
  }
  function shift(n,restoring=false){
    const old=s.floor
    const onWall=a=>a.inside13||a.climb13>=0||a.ladder13>=0
    if(s.field){for(const a of foes)if(a.root.visible){a.root.visible=false;if(!onWall(a)){a.pos.y=s.height;if(a.approach)a.approach.floor=s.height}}}
    if(old===s.homeFloor){
      savedActors=[...friends,...foes].filter(a=>a.root.visible)
      for(const a of savedActors)a.root.visible=false
    }
    s.floor=n;s.place=placeFor(n);s.visiting=n!==s.homeFloor
    s.field=!!(n===1&&s.wave&&s.homeFloor!==1&&!['last','breach'].includes(s.stage))
    if(s.field){
      for(const a of foes)if(a.live&&!onWall(a)){a.pos.y=0;a.approach.floor=0;a.root.visible=true;a.chase13=null}
    }
    if(!s.visiting){
      for(const a of savedActors)a.root.visible=a.side==='ally'||a.live||a.retire>s.time
      for(const a of foes)if(a.live){
        if(!onWall(a)){
          a.pos.y=s.height;a.approach.floor=s.height
          if(a.pos.z>-.72){a.pos.z=-1.58;a.approach.index=a.approach.path.length}
        }
        a.root.visible=true
      }
      s.returnLine=false
    }
    // Feet have already been rebased by the movement solver. No teleport,
    // interruption of input, reset of the camera, or image dissolve.
    game.floor(n,s.night)
    s.hold=hold=0
    if(!restoring)note(floorNames[n],1.39)
  }
  function leg(){
    const job=book[s.stage]
    if(!job)return null
    return job[2][s.trip?.index||0]
  }
  function objective(){
    const item=leg()
    if(!item)return
    const [n,x,z,label,task,verb,duration,story]=item
    s.goal=[label,task,point(x,z,1.1)]
    s.targetFloor=n
    s.carrying=s.stage==='climb'&&s.trip.index===2
    if(s.carrying){
      p.pos.x=Math.max(14.32,Math.min(17.87,p.pos.x))
      p.pos.z=Math.max(26.36,Math.min(27.59,p.pos.z))
      p.duck=false
    }
    s.trip.code=s.trip.code??(1+Math.floor(Math.random()*3))
    brief(story,6)
    checkpoint(book[s.stage][0])
  }
  function start(saved){
    s.trip=null;s.targetFloor=s.homeFloor;s.carrying=false;hold=0
    if(!book[s.stage])return
    s.trip={index:0,code:null}
    if(saved&&saved.name===s.stage&&book[s.stage][2][saved.index]){
      s.trip.index=saved.index;s.trip.code=saved.code
      if(saved.floor!==s.floor&&saved.floor>=1&&saved.floor<=7)shift(saved.floor,true)
      if(Number.isFinite(saved.x+saved.z+saved.yaw)){
        p.pos.set(saved.x,1.62,saved.z);p.yaw=saved.yaw;p.pitch=-.09
        if(!saved.revision&&s.floor===7&&s.trip.index===0)p.pos.set(8,1.62,1.33)
        if(!saved.revision&&s.floor===7&&s.trip.index===5)p.pos.set(-23,1.62,30)
      }
    }
    objective()
  }
  const save=()=>s.trip?{...s.trip,revision:12,name:s.stage,floor:s.floor,x:p.pos.x,z:p.pos.z,yaw:p.yaw}:null
  function arrive(){
    const next=book[s.stage],index=s.trip.index
    if(s.stage==='dispatch'&&index===1){
      p.hasPistol=true;p.other=[10,0]
      kit.replenish(1)
      note('驳壳枪已领取　·　按 2 换枪，按 1 换回步枪',4)
    }
    if(s.floor===3)kit.replenish(3)
    s.hold=hold=0
    sound.play('use')
    if(index+1<next[2].length){
      s.trip.index++;s.trip.code=null;objective()
      if(s.stage==='climb'&&index===2)sound.play('telephone',-.3,.68)
    }else{go(next[1]);s.carrying=false}
  }
  function stairs(){
    const list=landings(s.floor)
    if(s.floor===0)return []
    return list.map(([x,z],i)=>({at:point(x,z),dir:i<2?1:-1,east:x>0}))
  }
  function destination(){
    if(!s.trip&&s.wave&&p.clip+p.reserve===0&&(!p.hasPistol||!p.other[0]&&!p.other[1])&&!p.packs[s.homeFloor]){
      if(p.packs[3])return 3
      if(p.packs[1])return 1
    }
    return s.targetFloor
  }
  function guidance(){
    if(!s.floor)return
    const to=destination()
    const ax=Math.abs(p.pos.x),side=Math.sign(p.pos.x)
    if(ax>25.56&&p.pos.z>22.05&&p.pos.z<31.95){
      const up=p.pos.z<27
      const landing=stairSample(s.floor,p.pos.x,p.pos.z)
      const departing=to===s.floor||up!==(s.floor<to)
      if(departing)return [point(24*side,up?24:30,1.1),'走出梯间']
      if(!landing.landing)return [point(30.57*side,up?24:30,up?3.23:-.95),'转角平台']
      return [point(30.57*side,up?30:24,up?3.23:-.95),'绕过扶手']
    }
    if(s.field&&!s.returnLine&&p.pos.z<12&&s.wave?.length)return
    if(to!==s.floor){
      const list=stairs().filter(a=>!a.dir||a.dir===Math.sign(to-s.floor))
      const best=list.sort((a,b)=>distance(a.at)-distance(b.at))[0]
      if(best)return [best.at,(best.east?'东梯':'西梯')+' · '+floorNames[to].split(' · ')[0]]
    }
    if(s.duty)return null
    if(s.trip)return [s.goal[2],s.goal[0]]
    if(s.visiting&&stations[s.floor])return [stations[s.floor],'补给']
  }
  function onKey(key){
    if(key==='Tab')s.map=true
    if(s.stage==='climb'&&s.trip?.index===3&&s.floor===5&&distance(s.goal[2])<2.26&&/^Digit[123]$/.test(key)){
      line=Number(key.at(-1));return true
    }
    return false
  }
  function story(dt){
    s.map=held('Tab')
    if(!s.floor||s.travel)return null
    if(Math.abs(p.pos.x)>24.72&&p.pos.z>22.19&&p.pos.z<31.81&&!s.carrying){
      if(Math.abs(p.pos.x)>29.45)return ''
      if(p.pos.z<25.8&&s.floor<7)return '北梯段上行　·　沿平台折返'
      if(p.pos.z>28.2&&s.floor>1)return '南梯段下行　·　沿平台折返'
    }
    if(s.trip&&!s.travel){
      const [nf,x,z,label,task,verb,duration]=leg()
      const near=nf===s.floor&&distance(s.goal[2])<(s.stage==='dispatch'&&nf===2?1.14:2.25)
      if(!near||!p.grounded){hold=s.hold=0;return ''}
      if(!duration){arrive();return ''}
      if(nf===5&&s.stage==='climb'){
        const code=s.trip.code
        const plugs=Array.from({length:3},(_,i)=>word[(i+5-(code-1))%3])
        if(line){
          if(line===code){line=0;sound.play('telephone',.33,.46);arrive();return ''}
          line=0;note('这一路只有杂音，接通天台',1.35);sound.play('empty')
        }
        return '接通天台　'+plugs.map((v,i)=>'<kbd>'+(i+1)+'</kbd> '+v).join('　')
      }
      if(held('KeyE')||held('Enter')){
        if(!hold)sound.play(nf===5?'telephone':'grabClip',0,.65)
        hold+=dt;s.hold=hold
      }else hold=s.hold=0
      if(hold>=duration){arrive();return ''}
      return '按住 <kbd>E</kbd> '+verb+'　'+Math.floor(100*hold/duration)+'%'
    }
    return s.visiting&&!s.field?'':null
  }
  function overlay(){
    memory.hidden=s.time>=expiry||!text||s.map||!!s.travel||!!s.talking
    board.hidden=!s.map
    if(!s.map)return
    const target=destination()
    const contents='<small>四行仓库　 /　当班手记</small><h3>'+s.goal[1]+'</h3>'+
      [7,6,5,4,3,2,1].map(i=>'<div class="'+(i===s.floor?'here':'')+'"><em>'+floorNames[i]+'</em><b>'+
      (i===s.floor?'所在层　':'')+(i===target?'任务　':'')+(stations[i]?'弹药 '+p.packs[i]+' 包':'')+'</b></div>').join('')+
      '<p>东西两侧均有楼梯　·　北段上行，南段下行<br>沿台阶走到平台，绕过扶手折返</p>'
    if(contents!==shuttle){board.innerHTML=contents;shuttle=contents}
  }
  return {dissolve,base,start,save,brief,onKey,shift,story,guidance,overlay}
}
