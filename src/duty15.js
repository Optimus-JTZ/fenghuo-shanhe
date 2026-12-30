import {Vector3 as V,MathUtils} from '../vendor/three.module.js'
import {atWork30} from './handover30.js'
import {detailKit15} from './dutyKit15.js'
import {tours15,firstDuty} from './duties15.js'
const clamp=MathUtils.clamp
const codes={
  phone:[['东侧守备','货门','军医'],['东窗','一楼','救护处']],
  sort:[['绷带','灯油','炒米'],['救护处','值班室','伙房']],
  triage:[['担架','搀扶','步行'],['头一班','第二班','末班']],
  lamp:[['短亮','长亮'],['短亮','长亮']],
  knock:[['轻叩','重叩'],['轻叩','重叩']]
}
const words22={
  jiangqiao:['桥北工棚','铁路哨','接应处'],bridge:['桥北','河浜','桥南'],luodian:['药铺','西哨','渡口'],
  taierzhuang:['城门','救护院','运河边'],wuhan:['货场','联络站','船队'],rail:['车站','山口','村学'],
  changsha:['白沙街','城墙下','学舍'],liaoshen:['村口','铁路','海边'],pingjin:['厂区','车行','机修班'],
  hengyang:['山下','救护院','接济场'],huai:['民站','车队','转运点'],dujiang:['北岸','船队','南岸']
}
function cue22(state,type){
  if(type!=='phone'||!state.front15)return codes[type]
  const places=state.place==='handover22'?['收发处','城外小学','值班室']:state.place==='hai22'?['码头','桥头','供水所']:words22[state.stage]
  return places?[places,places]:codes[type]
}
const frets=['','按住 <kbd>E</kbd> ']
const mounting=q=>['gun','air','spot'].includes(q?.kind)
const navWords={water:'水桶',sand:'沙袋',case:'木箱',medicine:'敷料',letters:'信袋',wire:'线轴'}
const stations=[[4.19,2.42,5],[4.19,2.42,5],[-12.14,2.55,4.84],[12.2,2.44,41],[-31.81,1.73,11],[12,1.6,.12],[-6,3.81,10],[-12,.68,.1]]
const mark=(num,max)=>'　'+num+' / '+max
const keyb=i=>'<kbd>'+i+'</kbd>'


// All clocks are simulation clocks. A checkpoint commits a whole task and
// carries cargo, earlier blast sites and choices. No penalty for a wrong key.
export function duty15({game:g,s,p,watch,held,sound,go,checkpoint,note,damage,distance,orders,posSound}){
  const art=detailKit15(g)
  const ui=document.getElementById('duty15'),env=g.scene.userData
  const rect=new V(),ray=new V(),temp=new V(),pin=new V()
  let d=null,q=null,plan=null,html='',keys=0,fire=false,focus=false,code=null,lastWord='',tracerId=0
  let handoff=null
  function reset(){
    handoff=null
    d=s.duty=null;q=null;plan=null
    fire=focus=false;keys=0;html='';ui.hidden=true;ui.innerHTML=''
    p.parcel15='';p.station15=false;art.reset()
  }
  function release(){fire=focus=false;keys=0}
  function save(){
    if(!d||s.travel&&d.finished)return null
    return {check:s.check,leg:d.leg,parcel:d.parcel,floor:s.floor,x:p.pos.x,z:p.pos.z,yaw:p.yaw,
      n:d.seed,ruined:d.ruined,handled:d.handled}
  }
  function roll(){
    d.rng=(Math.imul(1664525,d.rng)+1013904223)>>>0
    return d.rng/4294967296
  }
  function setCode(){
    const book=cue22(s,q.kind)
    if(!book)return
    const count=book[0].length===2?3+d.score:2+(d.score>1?1:0)
    code={beat:0,pos:0,lit:-1,at:-1,open:false}
    d.answer=0
    d.tune=Array.from({length:count},()=>Math.floor(roll()*book[0].length)+1)
  }
  function assign(){
    q=plan.list[d.leg];release()
    s.targetFloor=q.n;s.goal=[q.label,q.task,new V(q.x,1.17,q.z)]
    p.parcel15=d.parcel
    p.station15=false;s.hold=0
    d.rng=d.seed+d.leg*80179
    Object.assign(d,{kind:q.kind,on:false,score:0,partial:0,age:0,time:0,loading:0,armed:false,beats:0,
      ready:0,hit:0,miss:0,pass:-1,ammo:32,recoil:0,zoom:0,trigger:0,heat:0,hot:false,firedOn:-1,
      warning:0,issued:false,lock:0,command:'',duration:0,interact:'',tune:null,progress:0})
    code=null;setCode()
    watch.brief(q.story,7.5)
    art.show(s,d,q,p)
    if(!handoff)checkpoint(s.check)
  }
  function attach16(item,parcel,seed,onDone){
    plan={title:s.frontRun.title,day:s.day,list:[item]}
    handoff=onDone
    d=s.duty={title:plan.title,leg:0,parcel,seed,ruined:0,handled:0,target:new V(),finished:false}
    assign()
  }
  function start(check,saved){
    plan=tours15[check-firstDuty]
    if(!plan)return
    if(saved?.check!==check||!plan.list[saved.leg])saved=null
    d=s.duty={title:plan.title,leg:saved?.leg||0,parcel:saved?.parcel||'',seed:saved?.n??(Math.random()*0xffffffff>>>0),ruined:saved?.ruined||0,
      handled:saved?.handled||0,target:new V(),finished:false}
    if(saved&&Number.isFinite(saved.x+saved.z+saved.yaw)&&saved.floor>=1&&saved.floor<=7){
      if(saved.floor!==s.floor)watch.shift(saved.floor,true)
      p.pos.set(saved.x,1.623,saved.z);p.yaw=saved.yaw;p.pitch=-.07
    }
    assign()
  }
  function off(){
    d.on=d.armed=p.station15=false;release();p.ads=0;d.zoom=0;d.blocked=0
  }
  function finishLeg(){
    if(q.kind==='load'||q.kind==='pump')d.parcel=q.item
    if(q.kind==='deliver'){
      if(plan.from==='blockade'&&d.parcel==='case')p.packs[2]++
      d.parcel=''
    }
    s.stats.details15=(s.stats.details15||0)+1
    d.handled++;off();sound.play('use',.1,.75)
    s.hold=0;p.use=false
    if(handoff){d.finished=true;art.reset();ui.hidden=true;return}
    if(d.leg+1===plan.list.length){
      d.finished=true;art.reset();ui.hidden=true
      s.stats.shifts15=(s.stats.shifts15||0)+1
      p.parcel15=''
      go(plan.to)
    }else{d.leg++;assign()}
  }
  function key(k){
    if(!d||d.finished)return false
    if(k==='Tab') return false
    if(k==='KeyE'||k==='Enter'){keys=4;return true}
    if(k==='KeyT'){keys=5;return true}
    if(k==='KeyR'){keys=6;return true}
    if(/^Digit[123]$/.test(k)){keys=+k[5];return true}
    if(['KeyQ','KeyV','KeyF','KeyG','KeyB','AltLeft'].includes(k))return true
    return d.on&&['Space','KeyC','ShiftLeft','ShiftRight'].includes(k)
  }
  function mouse(b,on){
    if(!d)return false
    if(b===0)fire=on
    if(b===2)focus=on
    return true
  }
  function drawPanel(kicker,title,subtitle='',bar=-1){
    const fill=bar<0?'':'<i style="--u:'+Math.round(clamp(bar,0,1)*100)+'%"></i>'
    html='<small>'+kicker+'</small><b>'+title+'</b>'+(subtitle?'<span>'+subtitle+'</span>':'')+fill
  }
  function sequencer(dt,near){
    const [words,options]=cue22(s,q.kind),rhythm=words.length===2
    const speed=rhythm?.91:1.25
    if(!near){
      d.answer=0;code.beat=code.pos=0;code.lit=-1;code.open=false;return
    }
    code.beat+=dt
    const index=Math.floor((code.beat-.74)/speed)
    if(index>=d.tune.length)code.open=true
    const now=code.open?-1:index
    if(index>=0&&code.lit!==now){
      code.lit=now
      if(now>=0){
        const light=d.tune[now]
        sound.play(q.kind==='knock'?'timber':rhythm?'thumb':'telephone',0,rhythm?(light===2?1.03:.45):.52)
      }
    }
    if(code.open&&keys>0&&keys<4){
      if(keys===d.tune[code.pos]){
        code.pos++;sound.play('use',0,.53)
        if(code.pos===d.tune.length){
          d.score++
          if(d.score===q.count){finishLeg();return}
          setCode();return
        }
      }else{
        note('再听一遍，先记顺序',1.25)
        code.lit=-1;code.open=false;code.beat=code.pos=0
        sound.play('empty');return
      }
    }
    if(code.open&&keys===6){code.lit=-1;code.open=false;code.pos=code.beat=0;return}
    const value=now>=0?d.tune[now]:0
    const lamp=now>=0&&(code.beat-.74)%speed<(value===1?.23:.65)
    const seq=d.tune.map((v,i)=>i<code.pos?'<em>✓</em>':!code.open&&i>now?'·':words[v-1]).join('　')
    drawPanel(q.label+mark(d.score+1,q.count),seq,
       code.open?options.map((v,i)=>keyb(i+1)+' '+v).join('　')+'　'+keyb('R')+' 重听':(lamp&&rhythm?'●　':'○　')+(index<0?'准备接收':'记住先后顺序'),code.open?code.pos/d.tune.length:Math.max(0,(code.beat-.74)/speed/d.tune.length))
    d.answer=code.open?d.tune[code.pos]:0
  }
  function aimScore(vec,tolerance){
    g.camera.getWorldDirection(ray)
    temp.subVectors(vec,p.pos)
    const depth=temp.dot(ray)
    if(depth<=0||temp.addScaledVector(ray,-depth).lengthSq()>tolerance*tolerance)return false
    return g.wallDistance(p.pos,ray,depth)>=depth-tolerance
  }
  function expose(){
    const floor=s.floor===7?-24.5:s.floor===1?0:-3.75
    // A distant flash is attached to the actual first visible wall or
    // barricade along this sector, never placed behind a blocked alley.
    const offset=(d.score%2?1:-1)*(.23+.55*roll())
    let best=0
    for(let j=0;j<19;j++){
      const x=q.x+(offset+roll()*.36-.18)*(j>10?10:21)
      const z=-19-roll()*12,y=floor+1.08+roll()*3.41
      ray.set(x,y,z).sub(p.pos)
      const len=ray.length()
      ray.normalize()
      const stop=g.wallDistance(p.pos,ray,len)
      if(stop>best){d.target.copy(p.pos).addScaledVector(ray,Math.max(.35,stop-.19));best=stop}
      if(stop>16)break
    }
    // A collapsed facade may screen the whole assigned half of the street.
    // Recheck actual gaps, including upper firing ports, before asking the
    // gunner to change position. Keep the current assignment and hit count.
    if(best<8){
      for(const rise of [1.24,3.85,5.11,7.3])for(const dx of [0,3,-3,7,-7,13,-13]){
        ray.set(q.x+dx,floor+rise,-21).sub(p.pos)
        const len=ray.length();ray.normalize()
        const stop=g.wallDistance(p.pos,ray,len)
        if(stop>best){d.target.copy(p.pos).addScaledVector(ray,stop-.22);best=stop}
      }
    }
    if(best<3.5){
      off()
      if(!handoff&&s.floor===2){
        const x=[0,8,-8,16,-16].sort((a,b)=>Math.abs(a-q.x)-Math.abs(b-q.x)).find(x=>{
          const pos=new V(x,1.62,.79),test=pos.clone()
          g.collide(test,.001,.001)
          return Math.abs(test.x-x)<.01&&Math.abs(test.z-.79)<.01&&g.sight(pos,new V(x,1.76,-4))
        })
        if(x!==undefined){q={...q,x,z:.79};s.goal=[q.label,'转到可用的射击缺口',new V(x,1.24,.79)]}
      }
      note('射界被挡，移到标示的缺口再接手',2.61);return
    }
    d.armed=true;d.lock=0;d.partial=0;d.warning=.34
  }
  function successful(){
    d.armed=false;d.score++;d.hit=.23;d.partial=d.lock=0
    d.ready=q.kind==='air'?0:3.31+roll()*1.9
    if(q.kind!=='air'){
      const src=rect.copy(p.pos);src.x+=q.x>0?-2.13:1.53
      g.effects.tracer(src,d.target,false)
      g.effects.impact(d.target,.97,'masonry')
      posSound('coverFire',src,.92)
    }
    if(d.score>=q.count){
      if(q.kind==='air')note('飞机已离开航线',2)
      finishLeg()
    }
  }
  function serviceGun(dt,near){
    const sky=q.kind==='air',spot=q.kind==='spot'
    if(!d.on){
      if(!near)return
      d.interact=keyb('E')+(spot?' 接过望远镜':sky?' 接防空机枪':' 接重机枪')
      if(keys===4){
        d.on=p.station15=true;p.duck=false;d.time=0;d.ready=.19;d.warning=0;d.pass=d.firedOn=-1
        sound.play('grabClip');d.interact='';d.armed=false
      }
      return
    }
    if(keys===4||s.floor!==q.n){off();return}
    d.time+=dt;d.recoil=Math.max(0,d.recoil-9*dt);d.hit=Math.max(0,d.hit-dt)
    d.zoom+=(Number(focus)-d.zoom)*(1-Math.exp(-dt*16))
    d.heat=Math.max(0,d.heat-dt*(fire&&!d.hot?.057:.193))
    if(d.hot&&d.heat<.35)d.hot=false
    d.trigger-=dt;d.ready-=dt
    const plane=env.plane13
    if(sky){
      if(plane.active&&plane.t>2.02&&plane.t<7.71&&d.firedOn!==plane.pass){
        if(d.pass!==plane.pass){d.partial=0;d.pass=plane.pass}
        d.target.copy(plane.position);d.armed=true
      }else d.armed=false
    }else if(!d.armed&&d.ready<=0)expose()
    if(d.armed&&!sky){
      if(!g.sight(p.pos,d.target)){
        d.blocked=(d.blocked||0)+dt
        if(d.blocked>.51){d.armed=false;d.ready=.23;d.blocked=0;return}
      }else d.blocked=0
      d.warning-=dt
      if(d.warning<=0){
        d.warning=.91+roll()*1.05;posSound('enemy',d.target,.91)
        const to=temp.copy(p.pos);to.x+=roll()*2.4-1.2;to.y+=roll()*1.33-.45
        g.effects.tracer(d.target,to);orders.incoming(d.target,to)
        if(p.crouch<.36&&roll()<.32&&g.sight(d.target,p.pos))damage(8,d.target)
      }
    }
    if(spot){
      d.lock=clamp(d.lock+(d.armed&&held('KeyT')&&aimScore(d.target,1.14)?dt:-dt*1.6),0,1.28)
      if(d.lock>=1.28){successful();return}
    }else{
      if(d.loading>0){
        d.loading=Math.max(0,d.loading-dt)
        if(!d.loading){d.ammo=32;sound.play('lockBolt')}
      }else if((keys===6||!d.ammo)&&d.ammo<32){
        d.loading=2.32;sound.play('grabClip')
      }else if(fire&&!d.hot&&d.trigger<=0){
        d.trigger=.116;d.recoil=1;d.ammo--;d.heat+=.062
        if(d.heat>=1)d.hot=true
        sound.play('coverFire',.06,.97)
        const src=g.camera.getWorldDirection(ray)
        const mouth=rect.copy(p.pos).addScaledVector(src,.94);mouth.y-=.076
        env.indirect.pulse(mouth,.86)
        const len=g.wallDistance(p.pos,ray,92)
        const to=temp.copy(p.pos).addScaledVector(ray,len)
        g.effects.tracer(mouth,to,true)
        if(len<87&&++tracerId%3===0)g.effects.impact(to,.39,'masonry')
        if(d.armed&&aimScore(d.target,sky?3.78:1.02)){
          d.partial++;d.hit=.135
          if(d.partial>=(sky?4:5)){
            if(sky){plane.divert15=true;plane.turn15=plane.t;d.firedOn=plane.pass}
            successful();return
          }
        }
      }
    }
    const instr=spot?'按住 T 报点':d.hot?'枪管过热，松开扳机':d.loading?'换弹带中':'弹带 '+String(d.ammo).padStart(2,'0')+'　·　热度 '+Math.round(d.heat*100)+'%'
    const name=d.armed?sky?'跟住机身，短点射':spot?'瞄准闪光，按住 T':'瞄准闪光，短点射':sky?'观察北面天空':'友军正在转移'
    drawPanel(q.label+mark(d.score,q.count),name,instr,spot?d.lock/1.28:d.loading?1-d.loading/2.32:d.heat)
  }
  function operate(dt,near){
    const active=held('KeyE')||held('Enter')
    if(!near){s.hold=0;return}
    if(q.kind==='pump'){
      if(!active)d.issued=false
      if(!d.issued){
        d.partial=clamp(d.partial+(active?dt:-dt*.56),0,.74)
        if(d.partial>=.74){
          d.issued=true;d.partial=0;d.score++;sound.play('liftBolt',.11,.49)
          if(d.score===q.count){finishLeg();return}
        }
      }
      drawPanel('手压泵'+mark(d.score,q.count),d.issued?'松开 E 回杆':'按住 E 压下手柄','装满后提桶出发',d.issued?1:d.partial/.74)
      return
    }
    if(q.kind==='fire'){
      if(!d.issued){d.issued=true;posSound('boom',s.goal[2],.77)}
      d.ready=Math.max(0,d.ready-dt)
      d.partial=clamp(d.partial+(!d.ready&&active?dt:-dt*.52),0,1.78)
      if(d.partial>=1.78){
        posSound('sand',s.goal[2],1.16)
        d.partial=0;d.ready=1.05;d.score++
        g.effects.impact(s.goal[2],.47,'masonry')
        if(d.score===q.count){finishLeg();return}
      }
      drawPanel('火场'+mark(d.score,q.count),d.ready?'正在接下一铲沙':'按住 E 用沙盖住火头','火小以后，检查余烬',d.ready?1-d.ready/1.05:d.partial/1.78)
      return
    }
    d.duration=q.kind==='load'?2.46:q.kind==='deliver'?2.73:1.65
    if(active&&!s.hold)sound.play(q.kind==='load'?'grabClip':'use',0,.86)
    s.hold=active?s.hold+dt:0
    if(s.hold>=d.duration){finishLeg();return}
    d.interact=frets[1]+(q.pickup28?'合盖，接下九号箱':q.kind==='load'?'接过'+navWords[q.item]:q.kind==='deliver'?'放下'+navWords[d.parcel]:'确认')+(s.hold?'　'+Math.floor(100*s.hold/d.duration)+'%':'')
  }
  function stepDuty(dt){
    if(!d||d.finished)return ''
    d.interact='';d.age+=dt;html=''
    let near=s.floor===q.n&&distance(s.goal[2])<(mounting(q)?1.38:2.25)&&p.grounded&&atWork30(g,p,q)
    if(q.receiver29){
      const yard=g.scene.userData.district19,horn=yard?.telegraph29
      if(!horn||horn.q.broken){
        q.receiver29=false;q.x=8;q.z=9
        q.label='东侧接应点 · 备用机';q.task='值房断线，改用备用话机接通哨所'
        s.goal=[q.label,q.task,new V(q.x,1.17,q.z)];near=false
      }else if(near){
        near=yard.locate(p.pos.x,p.pos.z,p.pos.y)===horn.p&&g.sight(p.pos,horn.eye)
      }
    }
    if(q.pickup28&&near){
      const yard=g.scene.userData.district19,chest=yard?.ninth28
      if(chest&&!chest.broken){
        const rim=new V(chest.X+.395,1.249,chest.Z)
        near=yard.locate(p.pos.x,p.pos.z,p.pos.y)===chest.p&&g.sight(p.pos,rim)
      }
    }
    const active=!handoff&&plan.day>26&&s.floor===q.n&&d.age>2.2
    if(active&&!(d.ruined&(1<<d.leg))&&d.age>4.33+d.leg%3){
      d.ruined|=1<<d.leg
      if((d.leg+plan.day)%3===0||mounting(q)||q.kind==='fire'){
        let v=stations[s.floor]
        if(s.floor===7&&d.leg>2)v=[-6,.05,10]
        if(s.floor===2&&d.leg%2)v=[-4.19,2.4,5]
        pin.set(...v)
        if(distance(pin)>3.3){
          g.effects.burst(pin,1.23);orders.shock(pin,7.8)
          posSound('boom',pin,1.46);p.shake=.015
          env.garrison13.strike(pin,1.12,s)
        }
      }
    }
    if(mounting(q))serviceGun(dt,near)
    else if(codes[q.kind])sequencer(dt,near)
    else operate(dt,near)
    if(handoff&&d.finished){
      const cb=handoff,cargo=d.parcel
      reset();cb(cargo);return ''
    }
    if(!html&&d.parcel&&!d.finished)drawPanel('转运中',s.place==='whRail18'&&s.frontRun?.chapter===8&&d.parcel==='case'?'九号箱 · 图纸和量具':navWords[d.parcel],'沿标记前进　·　Tab 查看路线')
    if(!d.finished)art.show(s,d,q,p)
    keys=0;p.use=false
    return d.interact
  }
  function overlay(els,guide,marker){
    if(!d||d.finished)return
    els.stage.textContent='10 月 '+s.day+' 日　·　'+d.title+'　／　'+(d.leg+1)+' / '+plan.list.length
    els.objective.textContent=s.goal[1]
    els.hud.classList.toggle('unarmed',!d.on)
    els.ammo.hidden=d.on
    els.reticle.style.opacity=d.on?1:0
    els.hitmark.style.opacity=d.hit>0?1:0
    if(d.on){
      if(d.armed)marker(d.target,q.kind==='air'?'来袭':'火力点')
      else marker()
    }else if(guide)marker(...guide)
    else if(distance(s.goal[2])>1.36)marker(s.goal[2],q.label)
    else marker()
    if(html!==lastWord||ui.hidden){ui.innerHTML=html;lastWord=html}
    ui.hidden=!html||s.map||!!s.travel
    const hint=d.on?q.kind==='spot'?'右键 望远镜　　T 报点　　E 离开':'左键 点射　　右键 瞄准　　R 换弹带　　E 离开':!d.interact?s.front15?'Tab 查看任务':'Tab 查看楼层与补给':''
    if(els.tips.textContent!==hint)els.tips.textContent=hint
    els.tips.dataset.label='duty15'
  }
  return {start,reset,save,key,mouse,release,step:stepDuty,overlay,attach16}
}
