// Pairs are local to a deployed floor. A callout is not a hit, a clear
// line of fire, an instant reload, or progress toward the escort objective.
const rifle=a=>!a.role||a.role==='rifle'||a.role==='guard'
const fixed=a=>a.role==='mounted'||a.role==='gunner'
const present=a=>a&&!a.injured&&!a.hurt&&!a.loss&&!a.hidden&&!a.convoy&&
  (!a.role?a.live&&a.root.visible:rifle(a)||fixed(a))
const live=b=>b?.live&&b.root.visible&&!b.retreat
const distance=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z)
const close=b=>b?.inside13||b?.climb13>=0||b?.ladder13>.48
const armed=(m,t)=>m&&present(m.a)&&t>=m.reload&&t>=m.pin&&m.rounds>0&&!m.path.length
const quiet=(m,t)=>t>=m.reload&&t>=m.pin&&t>=m.gestureEnd&&m.rounds>0
const sector=p=>p.x< -4?-1:p.x>4?1:0

export function fireteams15(game,s,player,minds,units,enemies){
  const guns=[],urgent=[]
  const events={}
  let next=0,caller=0,previous=-1,lastBeat=-1
  function clear(a){
    a.mate15=a.responsible15=-1;a.signal15=a.cover15=0;a.reload15=-1
    a.tactic15='watch';a.rounds15=0
  }
  function reset(){
    for(const {a} of guns)clear(a)
    guns.length=urgent.length=0
    next=caller=0;previous=lastBeat=-1
    for(const key in events)delete events[key]
  }
  function enrol(m,a){
    clear(a)
    Object.assign(m,{a,mate:null,edge:0,guardUntil:-1,covering:null,coverFor:null,
      gestureStart:-1,gestureEnd:-1,deployAt:-1,
      rounds:fixed(a)?12:5,loadStart:-1,lastShot:-20,firstOrder:false,
      breach:null,seal:null,seen:null,watchUntil:-1,coverShots:0,
      lastBreach:null,requestLoad:false})
    a.rounds15=m.rounds
    next=0
  }
  function report(kind,m,caption,cooldown=6.8){
    events[kind]=(events[kind]||0)+1
    if(!caption||s.time<caller||s.time<1||s.broken||!s.wave||s.sortieReady||s.visiting&&!s.field||
      distance(m.a.pos,player.pos)>15.5||s.talking||s.time<(s.noteUntil||0))return
    const area=s.floor===1?'街口':s.floor===7?'天台':sector(m.a.pos)<0?'西窗':sector(m.a.pos)>0?'东窗':'北窗'
    caller=s.time+cooldown
    game.scene.userData.teamCall15?.(area+'　·　'+caption)
  }
  function pair(m,n){
    m.mate=n;n.mate=m
    m.a.mate15=n.a.id;n.a.mate15=m.a.id
    m.edge=m.sector.x<n.sector.x?-1:1;n.edge=-m.edge
  }
  function order(m){
    if(fixed(m.a)||s.time<m.gestureEnd+1.8||!quiet(m,s.time)||s.time-m.lastShot<.54)return false
    if(m.focus&&close(m.focus))return false
    m.gestureStart=s.time;m.gestureEnd=s.time+.57
    report('signals',m)
    return true
  }
  function hold(n,m,duration){
    if(!n||!present(n.a)||n.path.length||n.reload>s.time)return
    n.guardUntil=Math.max(n.guardUntil,s.time+duration)
    n.coverFor=m
    n.covering=live(m.focus)?m.focus:live(m.aim)?m.aim:null
    n.scan=Math.min(n.scan,s.time+.06)
  }
  function reserve(m){
    if(armed(m.mate,s.time)&&!m.mate.breach)return m.mate
    let assigned=null,best=8.6
    for(const n of guns){
      if(m===n||!armed(n,s.time)||n.breach||n.seal||n.guardUntil>s.time)continue
      const d=distance(m.a.pos,n.a.pos)
      if(d<best){best=d;assigned=n}
    }
    return assigned
  }
  function pairUp(){
    guns.length=0
    for(const a of units){
      const m=minds.get(a)
      if(!m)continue
      if(!present(a)){
        if(a.mate15>=0)clear(a)
        m.mate=null;continue
      }
      guns.push(m)
    }
    // Preserve established pairings through short dashes and occlusion.
    // An abandoned lane can be adopted again after a casualty.
    for(const m of guns){
      if(m.mate&&m.mate.mate===m&&present(m.mate.a)&&guns.includes(m.mate)&&
         distance(m.a.pos,m.mate.a.pos)<14.2)continue
      if(m.mate)report('reassignments',m)
      m.mate=null;m.a.mate15=-1;m.edge=0
    }
    for(const m of guns){
      if(m.mate)continue
      let best=null,cost=10.6
      for(const n of guns){
        if(m===n||n.mate||fixed(m.a)&&fixed(n.a))continue
        const dist=distance(m.a.pos,n.a.pos)
        const score=dist+.6*Math.abs(m.a.pos.z-n.a.pos.z)+(sector(m.sector)!==sector(n.sector)?1.37:0)
        if(score<cost){best=n;cost=score}
      }
      if(best)pair(m,best)
    }
  }
  function intercept(){
    urgent.length=0
    for(const b of enemies)if(live(b)&&(close(b)||((s.stage==='breach'||s.stage==='last')&&b.age>=1.16)))urgent.push(b)
    for(const m of guns){
      m.lastBreach=m.breach;m.breach=m.seal=null
      m.a.responsible15=-1
    }
    if(!urgent.length)return
    // First cover threats already inside. A second threat in a different
    // bay must get its own defender rather than pulling the whole floor.
    urgent.sort((a,b)=>Number(!!b.inside13)-Number(!!a.inside13)||a.id-b.id)
    for(const b of urgent){
      let lead=null,best=13
      for(const m of guns){
        if(m.breach||fixed(m.a))continue
        const d=distance(m.a.pos,b.pos)
        if(d>12.6)continue
        const cost=d+(m.seal?2.6:0)+(m.path.length?1:0)+(m.reload>s.time?5:0)+(m.pin>s.time?2.3:0)
          -(m.lastBreach===b?2.8:0)-(m.visible&&m.focus===b?1.32:0)
        if(cost<best){lead=m;best=cost}
      }
      if(!lead)continue
      lead.breach=b;lead.seal=null;lead.a.responsible15=b.id
      if(lead.lastBreach!==b){
        lead.scan=s.time
        report('intercepts',lead)
      }
      lead.gestureEnd=-1
      let wing=lead.mate
      if(!wing||wing.breach||wing.seal||!present(wing.a)||!armed(wing,s.time)||distance(b.pos,wing.a.pos)>14){
        wing=null;best=10.4
        for(const m of guns){
          if(m===lead||m.seal||m.breach||!armed(m,s.time))continue
          const d=distance(m.a.pos,b.pos)
          if(d<best){best=d;wing=m}
        }
      }
      if(wing){
        wing.seal=b;wing.a.responsible15=b.id
        hold(wing,lead,.63)
        if(lead.lastBreach!==b)report('crossfire',lead,'一人拦截，另一人守住窗口',5.3)
      }
    }
  }
  function update(){
    if(!s.wave||s.broken||s.sortieReady)return
    if(s.time<next&&previous===units.length&&lastBeat===enemies.length)return
    previous=units.length;lastBeat=enemies.length;next=s.time+.192
    pairUp();intercept()
  }
  function score(m,b,d){
    let v=0
    const buddy=m.mate
    if(m.breach===b)v+=36
    else if(m.seal){
      // Retain a shot toward the window. If the interceptor is pinned or
      // loading, immediately turn inwards and take over the close contact.
      const lead=m.coverFor
      const ready=lead?.breach===m.seal&&armed(lead,s.time)&&lead.focus===m.seal
      if(ready&&d>3.4)v+=close(b)?-15:12
      else if(m.seal===b)v+=23
    }else if(close(b)&&d>8)v-=m.breach?12:6
    if(m.watchUntil>s.time&&m.seen===b)v+=18
    if(m.guardUntil>s.time&&m.covering===b&&!m.seal)v+=6.7
    if(buddy&&present(buddy.a)){
      if(!close(b)){
        const align=(b.pos.x-(m.sector.x+buddy.sector.x)*.5)*m.edge
        v+=Math.max(-4,Math.min(4,align*.94))
        if(buddy.focus===b&&buddy.visible&&armed(buddy,s.time))v-=5.3
      }
      if(buddy.pin>s.time&&b.fire>.06)v+=2.37
    }
    return v
  }
  function ask(m,threat){
    const partner=m.mate
    if(!partner||!armed(partner,s.time)||s.time<m.pin||!s.wave||s.broken||s.sortieReady)return
    if(!m.firstOrder&&m.visible&&distance(m.a.pos,partner.a.pos)<6&&!close(threat)&&!m.path.length){
      if(m.a.id<partner.a.id&&order(m)){
        m.firstOrder=true;partner.firstOrder=true
        hold(partner,m,.82)
        report('sectors',m)
      }
    }
  }
  function moving(m,travel){
    const n=reserve(m)
    if(!n||!m.path.length||!live(m.aim))return
    const canSignal=!close(m.aim)&&m.reason!=='seek-cover'&&distance(m.a.pos,m.aim.pos)>5.7&&order(m)
    // Let the partner acquire the lane before crossing. A blast or a man
    // already inside cancels the delay, never the cover request.
    m.deployAt=canSignal?s.time+.57:s.time
    hold(n,m,Math.min(4.56,.9+travel/2.55))
    report('bound',m,canSignal?'交替掩护，换位':'掩护战友',5.9)
  }
  function loading(m){
    const n=m.mate
    if(fixed(m.a)||!m.requestLoad||s.time<m.reload)return
    if(n&&present(n.a)&&n.reload>s.time)return
    if(m.rounds>0&&m.breach)return
    m.requestLoad=false;m.loadStart=s.time;m.reload=s.time+2.64
    m.cooldown=Math.max(m.cooldown,m.reload+.19)
    m.gestureEnd=m.guardUntil=-1
    const buddy=reserve(m)
    hold(buddy,m,2.74)
    report('reloads',m,buddy?'交替装弹，战友接防':null)
  }
  function read(m,dt){
    const a=m.a,now=s.time,n=m.mate
    if(m.loadStart>=0&&now>=m.reload){
      m.loadStart=-1;m.rounds=5
      if(n&&n.requestLoad)hold(m,n,2.91)
    }
    if(m.requestLoad&&!m.path.length)loading(m)
    if(fixed(a)&&!m.rounds&&now>=m.reload){
      // When the loader is lost a gun crew has to reach for its own box.
      // A runner reaching the post can shorten this interruption.
      m.rounds=12;report('localBoxes',m)
    }
    if(n&&present(n.a)&&m.guardUntil<now&&!m.breach){
      // The other rifle can still be finishing its update on precisely
      // the tick the relief starts loading. Recheck on the next tick.
      if(n.reload>now)hold(m,n,n.reload-now+.14)
      else if(n.pin>now)hold(m,n,.77)
    }
    if(m.breach&&!live(m.breach))m.breach=null
    if(m.seal&&!live(m.seal))m.seal=null
    if(m.pin>now||close(m.focus))m.gestureEnd=-1
    const x=now>=m.gestureStart&&now<m.gestureEnd?(now-m.gestureStart)/.57:0
    a.signal15=Math.sin(Math.PI*x)**2
    a.reload15=m.loadStart<0||fixed(a)?-1:Math.min(1,(now-m.loadStart)/2.64)
    const busy=now<m.reload||now<m.pin||m.rounds===0
    const cover=!busy&&!m.breach&&!m.path.length&&(m.seal||m.guardUntil>now||m.watchUntil>now)
    a.cover15+=((cover?1:0)-a.cover15)*(1-Math.exp(-dt*11))
    a.tactic15=busy?(now<m.pin?'brace':'reload'):m.breach?'intercept':m.seal?'seal':
      m.watchUntil>now?'protect':m.path.length?'move':cover?'cover':'watch'
    a.rounds15=m.rounds
  }
  function mayFire(m,b){
    const now=s.time
    if(!m.rounds||m.gestureEnd>now||m.requestLoad&&m.rounds===1&&!m.breach&&!close(b)&&distance(m.a.pos,b.pos)>3.4)return false
    const n=m.mate
    if(!n||!present(n.a)||close(b)||distance(m.a.pos,b.pos)<4)return true
    return now-n.lastShot>=(n.focus===b?.386:.256)
  }
  function fired(m){
    const a=m.a,n=m.mate,now=s.time
    m.lastShot=now;m.rounds=Math.max(0,m.rounds-1);a.rounds15=m.rounds
    if(a.cover15>.5){m.coverShots++;report('coverShots',m)}
    if(fixed(a)){
      if(!m.rounds){
        m.reload=now+5.62
        hold(reserve(m),m,5.62)
      }
      return
    }
    // Avoid two simultaneous reloads in a rifle pair. A pre-emptive
    // refill leaves one last shot for an immediate threat at the sill.
    m.requestLoad=!m.rounds||m.rounds===1&&n&&present(n.a)&&(n.reload>now||n.rounds<=2)&&!m.breach
    if(m.requestLoad)loading(m)
  }
  function deliver(gunner,loader){
    if(!loader?.supply15||loader.supply15.gun!==gunner||loader.supply15.hold<.78)return false
    const m=minds.get(gunner)
    if(!m||!present(gunner)||!fixed(gunner)||loader.loss||loader.hurt||loader.floor!==gunner.floor||gunner.floor!==s.floor||
      distance(gunner.pos,loader.pos)>1.83||m.rounds>6)return false
    m.rounds=12;gunner.rounds15=m.rounds
    m.reload=s.time+.79;m.cooldown=Math.max(m.cooldown,m.reload)
    hold(reserve(m),m,.89)
    report('deliveries',m,'机枪组接到弹药')
    return true
  }
  function protect(issuer,threat,pos){
    if(!live(threat)||!s.wave||s.broken)return
    let nearest=null,best=15.2
    for(const m of guns){
      if(!armed(m,s.time)||m.breach||m.seal)continue
      const d=distance(m.a.pos,pos)+(m.focus===threat?-4.6:0)
      if(d<best){nearest=m;best=d}
    }
    if(!nearest)return
    const fresh=nearest.seen!==threat||s.time>=nearest.watchUntil
    nearest.watchUntil=s.time+1.74;nearest.seen=threat
    if(fresh){
      nearest.scan=Math.min(nearest.scan,s.time+.06)
      report('requests',nearest,issuer.role==='medic'?'掩护救护兵':'掩护搬运组')
    }
  }
  function snapshot(){
    return {events:{...events},deployed:guns.map(m=>({id:m.a.id,mate:m.a.mate15,role:m.a.tactic15,
      contact:m.a.responsible15,rounds:m.rounds,shots:m.shots,coverShots:m.coverShots}))}
  }
  return {reset,enrol,update,score,ask,moving,read,mayFire,fired,deliver,protect,snapshot}
}
