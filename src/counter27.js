import * as T from '../vendor/three.module.js'
import {errands27} from './smallThings27.js'
const V=T.Vector3,{abs,min,max,hypot,sin,cos,PI}=Math
const distance=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const levelName=['一楼','二楼','三楼','四楼']
function free(site,x,y,z,r=.334){
  if(!site.area.allowed19(x,z))return false
  const near=site.area.grid19.query(x-r,z-r,x+r,z+r,true)
  for(const q of near){
    if(q.disabled||q.rayOnly||q.max.y<=y+.01||q.min.y>=y+1.735)continue
    if(q.max.x>x-r&&q.min.x<x+r&&q.max.z>z-r&&q.min.z<z+r)return false
  }
  return true
}
const ray=new T.Ray(),moving=new V(),stepPoint=new V()
function clear(site,eye,at,box){
  const dist=eye.distanceTo(at)
  ray.origin.copy(eye);ray.direction.subVectors(at,eye).normalize()
  const list=site.area.grid19.query(min(eye.x,at.x),min(eye.z,at.z),max(eye.x,at.x),max(eye.z,at.z))
  for(const b of list){
    if(b===box||b.disabled||b.walkOnly19||b.part19?.kind==='pane')continue
    if(!ray.intersectBox(b,moving)||b.surfaceTrace&&!b.surfaceTrace(ray,moving))continue
    if(moving.distanceTo(eye)<dist-.056)return false
  }
  return true
}
export function locateFavor27(site,clerk,item){
  const keys=item.where.split(' ')
  const all=site.parts.filter(q=>q.kind==='furniture'&&q.model&&!q.absent28&&!q.van28&&!q.mission28&&!q.broken&&!q.air&&!q.queued&&q.Y>0)
  const origin=clerk.start
  const candidates=[]
  for(const q of all){
    const name=q.herbs27?'herbs27':q.model
    const index=keys.findIndex(k=>name===k||name===k+'27')
    const d=hypot(q.X-origin.x,q.Z-origin.z)
    if(d<3.4)continue
    const themed=({bridge:/同濟|布號|紗/,luodian:/仁和/,ruins:/舊書局/,railVillage18:/學/,infirmary24:/救護院/,hill24:/擔架/,west22:/機修|工廠/,inland17:/茶/,handover22:/交接|學校/})[site.place]
    const priority=(index<0?7:index)-(themed&&themed.test(q.p?.label||'')?5:0)-(site.place==='luodian'&&q.p?.index===0?7:0)
    candidates.push([priority*6.71+abs(d-14)*.291+q.level*1.163+(q.p?0:1.73),q,name])
  }
  candidates.sort((a,b)=>a[0]-b[0])
  const eye=new V(),standing=new V(),target=new V()
  for(const [,q,name]of candidates){
    const floor=q.level*(q.p?.rise||0)
    const a=q.p
    for(let i=0;i<28;i++){
      const ang=(i%4)*PI/2+(a?.angle||0)+[0,0,.76,.76,0,-.542,.55][Math.floor(i/4)]
      const x=sin(ang),z=cos(ang)
      const pad=[.813,1.117,.929,1.157,.557,.673,.707][Math.floor(i/4)]
      const length=min(q.W*.5/max(abs(x),.0001),q.D*.5/max(abs(z),.0001))
      standing.set(q.X+x*(length+pad),floor,q.Z+z*(length+pad))
      if(a&&(abs(standing.x-a.x)>a.hx-.474||abs(standing.z-a.z)>a.hz-.474))continue
      if(!free(site,standing.x,floor,standing.z))continue
      if(a?.stair&&abs(a.u(standing.x,standing.z)-a.stair.lane)<a.stair.width*.5+.294&&abs(a.v(standing.x,standing.z))<a.stair.run*.5+.124)continue
      eye.copy(standing);eye.y+=1.578
      target.set(q.X+x*(length+.026),min(q.box.max.y+.03,floor+1.211),q.Z+z*(length+.026))
      if(!clear(site,eye,target,q.box))continue
      const route=site.hunt.map.path(origin,standing)
      if(!route||!route.length||route.at(-1).distanceTo(standing)>.33)continue
      const end=route.at(-1)
      if(abs(end.y-floor)>.16)continue
      const nearby=a?.label||({manifest27:'铁箍机件箱',motors27:'电机木托',sleeper27:'枕木堆',platform27:'行包车',barrow27:'独轮车',portage27:'行包货板',casks27:'木桶堆',paddy27:'竹筐',kettle27:'茶水摊',trolley27:'道班车',winnow27:'扬谷机',millstone27:'石磨',wreck27:'倒塌的书摊'})[name]||'街边货物'
      return {q,where:nearby+(a?'　'+levelName[q.level]:''),stand:standing.clone(),at:target.clone(),anchor:q.id,model:name}
    }
  }
  // No quest wall can become a permanent blocker. Recover a dropped slip at
  // the last known standing spot if a late shell destroys the entire plot.
  const paper=site.paper
  if(paper?.placed)return {where:'散落的纸页',stand:paper.standing.clone(),at:paper.pos.clone(),anchor:-1,model:'paper'}
  return null
}
export function keyFor27(place){
  let k=0
  for(const c of place)k=(Math.imul(37,k)+c.charCodeAt(0))>>>0
  return k
}
const storeKey='sh37.people27'
export function readBook27(){
  try{return new Set(JSON.parse(localStorage.getItem(storeKey)||'[]').filter(k=>errands27[k]))}catch{return new Set()}
}
function file27(place){
  try{
    const collected=readBook27();collected.add(place)
    localStorage.setItem(storeKey,JSON.stringify([...collected]))
  }catch{}
}
const horizontal=(p,spot)=>abs(p.foot-spot.y)<.36&&distance(p.pos,spot)<1.9
export function smallFavors27({s,p,company,held,note,sound,save}){
  const ui=document.getElementById('task27')
  const pos=new V(),look=new V(),dest=new V(),mark=new V(),memory=new V()
  let current=null,clerk,site,item,place,st,placeHash=0,goal,last='',navigation=null,show=false,cool=-9
  let active=false,near=false,atSign=false,pressed=false,lastL=false,lastR=false,shift=0,reading=0,hold=0,pack=0,sway=0,band=0
  let updateAt=-1,soundGap=0,steer='',echo='',step=0
  const cache=()=>s.stats.jobs27||{}
  function progress(value){
    step=value
    s.stats.jobs27={...cache(),[place]:value}
    if(current)current.step=step
    save()
    updateAt=-1
  }
  function clearUi(){
    last=''
    if(ui&&!ui.hidden)ui.hidden=true
  }
  function end(){
    if(current)current.active=false
    active=false;current=null;goal=null;hold=pack=shift=reading=sway=band=0;cool=-1
    show=near=atSign=pressed=lastL=lastR=false
    navigation=null;updateAt=-1;site=null;clearUi()
    s.job27=null
  }
  function bind(){
    if(site===company.site&&current)return
    end()
    site=company.site
    if(!site||!errands27[site.place])return
    place=site.place;item=errands27[place]
    clerk=company.list.find(a=>a.clerk)
    if(!clerk)return
    placeHash=keyFor27(place)
    step=cache()[place]||0;pressed=held('KeyY');lastL=lastR=false
    echo='';last='';soundGap=-1
    st=placeHash%3
    s.job27=current={step,clerk,goal:null,place,active:false,near:false,station:false}
    if(step===1||step===2){
      goal=locateFavor27(site,clerk,item)
      current.goal=goal
      active=true
    }
  }
  function speak(msg,secs=5.9){
    echo=msg;cool=s.time+secs
  }
  const quiet=()=>!(s.travel||s.done||s.muster15||s.wave&&!s.passive||s.shellShake>.26||s.duty?.on||s.voyage17)
  const touch=()=>{sound.play('use',.043,.463)}
  function reply(){
    clerk.spoken=1.978
    if(step===0){
      goal=locateFavor27(site,clerk,item);current.goal=goal
      if(!goal){note('等街口安全些，再问一声。',2.1);return}
      progress(1)
      shift=0;active=true;speak(item.ask,7.2)
    }else if(step===2){
      active=false;sway=0;clerk.spoken=2.834
      s.stats.bandages19=(s.stats.bandages19||0)+1
      progress(3);file27(place)
      speak(item.answer,8.1)
    }else if(step===3){speak(item.answer,6.3);active=false}
    touch()
  }
  function brought(line){
    touch();progress(2);hold=0;active=true;navigation=null
    speak(line,4.35)
  }
  function targetLogic(dt,down,hit,release,left,right){
    if(item.mode==='find'){
      if(left||right){shift=(shift+(left?2:1))%3;echo='';touch()}
      if(hit){
        if(shift===st)brought('对上了。把这件东西带回去。')
        else speak('这件对不上。再看看登记簿上的记号。',2.81)
      }
    }else if(item.mode==='trace'){
      if((left||right)&&reading<6){
        if((left&&reading%2===0)||(right&&reading%2===1)){
          reading++;sound.play('rope',.01,.551)
          if(reading===6)speak('“'+item.ink+'”',5.71)
        }
      }
      if(hit&&reading===6)brought('拓纸上显出几个字　“'+item.ink+'”')
    }else if(item.mode==='lash'){
      band=pack?.384:.587
      if(down)hold=min(1,hold+dt/(pack?1.59:1.95))
      if(release&&hold>.007){
        if(hold>=band&&hold<band+.268){
          if(++pack===2)brought('两道绳都收紧了。回去交差。')
          else{touch();speak('第一道好了，再勒紧另一头。',1.62)}
        }else speak(hold<band?'还没拉紧。':'绳头滑了，再试一次。',1.517)
        hold=0
      }
    }else if(hit)brought('拿稳了。慢慢走，晃得厉害就停一停。')
  }
  function tick(dt){
    if(!current)return
    const down=held('KeyY'),hit=down&&!pressed,release=!down&&pressed
    const L=held('ArrowLeft'),R=held('ArrowRight')
    const left=L&&!lastL,right=R&&!lastR
    pressed=down;lastL=L;lastR=R
    show=quiet()
    if(!show){
      if(hit&&s.time>=soundGap){note('先顾眼前。待会儿再找他。',1.784);soundGap=s.time+2.3}
      hold=0;clearUi();return
    }
    // Asking for the ledger immediately yields the title overlay to it.
    if(hit&&s.time<s.cardUntil+.16)s.cardUntil=s.time-.181
    pos.copy(p.pos);pos.y=p.foot||0
    look.copy(clerk.pos);look.y=1.251
    near=distance(p.pos,clerk.pos)<2.073&&p.grounded&&pos.y<.341&&clear(site,p.pos,look,null)
    if(step===1&&goal?.q&&(goal.q.broken||goal.q.queued)){
      goal=locateFavor27(site,clerk,item);current.goal=goal
      updateAt=-1
    }
    atSign=!!(goal&&horizontal(p,goal.stand)&&distance(p.pos,goal.at)<1.837&&p.grounded&&clear(site,p.pos,goal.at,goal.q?.box))
    current.near=near;current.station=atSign
    if(step===2&&item.mode==='tray'){
      const h=sway
      sway=Math.max(0,Math.min(1,sway+dt*(p.run*.947+(p.grounded?0:.817)-(p.move>.257?.077:.725))))
      if(sway>=.76&&h<.76)speak('慢些！站一会儿再走。',1.77)
      if(sway>.69)p.run*=Math.exp(-dt*16)
    }
    if(step!==1&&near&&hit){
      if(sway>.23)speak('先站稳，再交到他手上。',1.992)
      else reply()
    }else if(step===1&&atSign){
      active=true
      targetLogic(dt,down,hit,release,left,right)
    }else{
      hold=0
      if(hit){
        if(step===3)speak(item.answer,4.821)
        else{active=!active;touch();updateAt=-1;if(!active){echo='';note('继续当前任务　·　按 Y 再找登记员',1.99)}}
      }
    }
    current.active=active
    if(active){
      dest.copy(step===1&&goal?goal.stand:clerk.pos)
      if(s.time>updateAt||memory.distanceToSquared(pos)>2.535){
        memory.copy(pos);updateAt=s.time+.627
        const path=site.hunt.map.path(pos,dest)
        const next=path?.find(v=>v.flight19||v.distanceTo(pos)>1.84)
        if(next&&next.distanceTo(dest)>1.361){
          mark.copy(next);mark.y+=1.18;navigation=mark;steer=next.flight19?(next.y>pos.y?'上楼':'下楼'):'往这边'
        }else{
          navigation=step===1&&goal?goal.at:look;steer=step===1&&goal?goal.where:clerk.name
        }
      }
    }
    current.input={hold,pack,shift,reading,band,sway,answer:st,mark:navigation,steer}
  }

  const key=t=>'<kbd>'+t+'</kbd>'
  function display(marker,board,book=false){
    if(!current||!show||!quiet()){clearUi();return}
    if(s.map){
      const label=step===3?'已办妥':step===2?'交给'+clerk.name:step===1?goal?.where||'散落的纸页':'去找'+clerk.name
      board.insertAdjacentHTML('beforeend','<p class="optional27">街坊托付　「'+item.title+'」<br>'+label+(step===3?'':'　·　Y '+(active?'回到主线':'跟踪'))+'</p>')
      clearUi();return
    }
    if(!book&&active&&(step===1?!atSign:!near)&&navigation)marker(navigation,steer)
    const live=echo&&s.time<cool
    const remind=step===1&&atSign,ready=near&&step!==1
    if(s.time<s.cardUntil+.16||book||!remind&&!ready&&!active&&!live||!ui){
      clearUi();return
    }
    let title=item.title,desc='',hint='',action='',badge='街坊托付'
    if(live)desc=echo
    if(!step){
      if(!active&&!near){clearUi();return}
      if(active&&!near&&!desc)desc='先去找'+clerk.name+'，听听托付的事。'
      hint=near?key('Y')+' 翻看登记簿':key('Y')+' 取消跟踪'
      title=item.title
    }
    if(step===1){
      if(remind){
        if(item.mode==='find'){
          desc=live?desc:item.ask
          action='<div class="tags27">'+[0,1,2].map((i)=>'<span class="'+(shift===i?'chosen':'')+'">'+item.labels[(i+3-st)%3]+'</span>').join('')+'</div>'
          hint=key('←')+key('→')+' 挑选　'+key('Y')+' 确认'
        }
        if(item.mode==='lash'){
          desc=live?desc:'松开时，让标尺停在铜色刻度里。'
          action='<div class="bind27" style="--left:'+Math.round(band*100)+'%;--pos:'+min(99,Math.round(100*hold))+'%"><b></b><i></i></div>'
          hint=key('Y')+' 按住拉紧，松开打结　'+(pack+1)+' / 2'
        }
        if(item.mode==='trace'){
          action='<div class="carbon27"><span style="clip-path:inset(0 '+Math.round((6-reading)*100/6)+'% 0 0)">'+item.ink+'</span></div>'
          desc=live?desc:'顺着旧笔痕，来回轻擦。'
          hint=reading<6?key(reading%2?'→':'←')+' 擦过'+item.what+'　'+reading+' / 6':key('Y')+' 收好拓纸'
        }
        if(item.mode==='tray'){
          desc=item.ask;hint=key('Y')+' 拿起'+item.what
        }
      }else{
        desc=live?desc:goal?.where||'找找散落的纸页'
        hint=key('Y')+' 暂停跟踪'
      }
    }
    if(step===2){
      if(item.mode==='tray'){
        action='<div class="balance27"><span style="width:'+Math.round(100*(1-sway))+'%"></span></div>'
        if(!live)desc=sway>.23?'停下等一等，再往前走。':'稳稳端着'+item.what
      }
      title='送回给'+clerk.name
      hint=near?key('Y')+' 交还':key('Y')+' 暂停跟踪'
    }
    if(step===3){
      if(!live){clearUi();return}
      badge='已经办妥'
      hint='已收进拾得手记　·　包扎布 +1'
    }
    const text='<small>'+badge+'<i></i>'+clerk.name+'</small><b>'+title+'</b>'+
      (desc?'<p>'+desc+'</p>':'')+action+'<footer>'+hint+'</footer>'
    if(last!==text){ui.innerHTML=text;last=text}
    ui.hidden=false
  }
  return {bind,end,tick,display,suspend(){active=false;clearUi()},get current(){return current}}
}
