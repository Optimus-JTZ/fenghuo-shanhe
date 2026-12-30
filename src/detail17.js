import * as T from '../vendor/three.module.js'
import {gradient} from './materials.js'
const V=T.Vector3,clamp=T.MathUtils.clamp
const direction=['左巷','正面','右巷']
export function detail17({s,p,game,held,sound,damage,note,allies}){
  const ui=document.getElementById('duty15'),pulse=new T.Sprite(new T.SpriteMaterial({
    map:gradient([[0,'#fff'],[.15,'#ffe4acee'],[.45,'#ff934e6a'],[1,'#e2652900']]),
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,color:new T.Color(4.2,2.7,1.54),toneMapped:false
  }))
  pulse.visible=false;game.scene.add(pulse)
  let d,q,last='',contact=new V(),ray=new V(),cue=new V(),speaker=null
  function panel(header,main,help,value){
    const next='<small>'+header+'</small><b>'+main+'</b><span>'+help+'</span><i style="--u:'+Math.round(clamp(value,0,1)*100)+'%"></i>'
    if(last!==next){ui.innerHTML=last=next}
    ui.hidden=!!s.map
  }
  function reset(){
    if(d){ui.hidden=true;last='';ui.innerHTML=''}
    if(speaker){speaker.signal15=0;speaker.cover15=0}
    speaker=null;d=null;p.braced17=false;p.post17=false;p.guide17=null
    pulse.visible=false
  }
  function init(item,owner){
    reset();q=item
    d=owner.detail={score:0,move:0,waiting:.6,open:false,index:-1,step:0,target:.5,needle:.5,quiet:0,lock:false,broken:0,complete:false}
  }
  function next(){
    d.open=true;d.step=0;d.quiet=0;d.move=0
    const k=Math.floor(Math.random()*2)
    d.index=d.index<0?Math.floor(Math.random()*3):(d.index+1+k)%3
    d.target=[.22,.52,.79][d.index]
    const side=d.index-1
    cue.copy(p.pos);cue.x+=side*9;cue.z-=10;cue.y=q.kind==='brace'?1.33:.78
    ray.subVectors(cue,p.pos).normalize()
    const span=game.wallDistance(p.pos,ray,12)
    contact.copy(p.pos).addScaledVector(ray,Math.max(.41,span-.21))
    if(q.kind==='lines')sound.play('rope',side*.66,.54)
    else sound.play(q.kind==='brace'?'enemy':'step',side*.82,1.05)
  }
  function pass(){
    d.open=false;d.score++;d.waiting=q.kind==='brace'?2.13:.94
    pulse.visible=false;sound.play('use',.01,.69)
    if(d.score>=q.count)d.complete=true
  }
  function update(dt,near){
    if(!near){
      ui.hidden=true;p.post17=false;p.braced17=false;p.guide17=null;pulse.visible=false
      d.open=false;d.waiting=.48;return
    }
    const head=q.label+'　'+Math.min(d.score+1,q.count)+' / '+q.count
    const selected=held('Digit1')?1:held('Digit2')?2:held('Digit3')?3:0
    if(!selected)d.lock=false
    if(speaker){
      speaker.signal15=Math.max(0,(speaker.signal15||0)-dt*1.28)
      speaker.cover15=Math.max(0,(speaker.cover15||0)-dt*.81)
    }
    if(!d.open){
      d.waiting-=dt
      if(d.waiting<=0)next()
      else{
        panel(head,q.kind==='lines'?'握稳绳头':q.kind==='brace'?'注意下一处缺口':'贴墙静听','保持在标记附近',0)
        return
      }
    }
    d.step+=dt
    if(q.kind==='lines'){
      const winding=Number(held('KeyD'))-Number(held('KeyA'))
      d.needle=clamp(d.needle+dt*(winding*.51+.073*Math.sin(s.time*1.68)),0,1)
      p.post17=true
      const gap=d.target-d.needle,match=Math.abs(gap)<.105
      d.move=clamp(d.move+dt*(match&&held('KeyE')?1:-.32),0,1.86)
      const track='<span class="rope17"><u style="left:'+Math.round(d.target*100)+'%"></u><b style="left:'+Math.round(d.needle*100)+'%"></b></span>'
      panel((s.stage==='huai'?'捆绳松紧　':s.stage==='liaoshen'?'绑带松紧　':'缆绳张力　')+head,match?(s.stage==='liaoshen'?'按住 E 穿紧绑带':'按住 E 固缆'):gap>0?'向右收紧':'向左放松',track+'<kbd>A</kbd> 放　 <kbd>D</kbd> 收　 <kbd>E</kbd> 固定',d.move/1.86)
      if(d.move>=1.86)pass()
      return
    }
    if(q.kind==='listen'){
      const stable=p.move<.14&&p.crouch>.68
      d.quiet=clamp(d.quiet+(stable?dt:-dt*1.7),0,1.91)
      if(stable&&Math.floor(d.step*2)!==Math.floor((d.step-dt)*2))sound.play('step',(d.index-1)*.84,.72)
      const heard=d.quiet>=1.91
      panel('院墙听音　'+head,heard?direction[d.index]+'传来脚步':stable?'再听一会儿':'蹲下，停住脚步',
        '<kbd>1</kbd> 左巷　<kbd>2</kbd> 正面　<kbd>3</kbd> 右巷',d.quiet/1.91)
      if(heard&&selected&&!d.lock){
        d.lock=true
        if(selected===d.index+1){pass();speaker=allies[d.index];speaker.signal15=1}
        else{note('隔墙有回声，再听一遍',1.45);d.quiet=0}
      }
      return
    }
    const pace=d.step%4.58
    const hazard=pace<1.82
    p.braced17=true
    p.guide17=contact
    pulse.visible=hazard&&pace%.37<.173
    pulse.position.copy(contact);pulse.scale.setScalar(1.16)
    if(hazard&&Math.floor(pace*3)!==Math.floor((pace-dt)*3)){
      const to=cue.copy(p.pos);to.y=1.47;to.x+=.21*Math.sin(d.step)
      game.effects.tracer(contact,to)
      sound.play('enemy',(d.index-1)*.84,.74)
      if(p.crouch<.54&&s.time-d.broken>1.4){d.broken=s.time;damage(8,contact)}
    }
    if(!hazard&&selected&&!d.lock){
      d.lock=true
      if(selected===d.index+1){
        speaker=allies[d.index];speaker.signal15=1;speaker.cover15=1
        const start=cue.copy(speaker.pos);start.y+=1.21
        if(game.sight(start,contact))game.effects.tracer(start,contact)
        sound.play('coverFire',(d.index-1)*.52,.85)
        game.effects.impact(contact,.48,'masonry')
        pass();p.guide17=null
      }else note('补到报出的缺口，另一组还在换弹',1.45)
    }
    panel('缺口换防　'+head,hazard?'伏低　·　'+direction[d.index]+'来弹':'指派补位　·　'+direction[d.index],'<kbd>1</kbd> 左巷　<kbd>2</kbd> 正面　<kbd>3</kbd> 右巷',hazard?pace/1.82:1)
  }
  return {init,update,reset}
}
