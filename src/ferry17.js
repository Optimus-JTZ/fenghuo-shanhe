import {passengers27} from './boarding27.js'
import * as T from '../vendor/three.module.js'
import {batches,gradient} from './materials.js'
import {scans} from './props.js'
const clamp=T.MathUtils.clamp,V=T.Vector3,pi=Math.PI
// Distances along the course are in metres. The boat and the eye share a
// moving reference frame so close-range waves and rescue ropes retain depth.
export function ferry17(s,p,g,held,sound,note,damage){
  const group=new T.Group(),ui=document.getElementById('duty15')
  group.name='航线 · 灯标与救生圈';group.visible=false;g.scene.add(group)
  const rescued=passengers27(g,group)
  let v=null,rig=null,marks=[],beacons=[],last=''
  const muzzle=new V(),splash=new V(),aim=new V()
  const cordMaterial=new T.MeshStandardMaterial({color:0xba8e55,roughness:.96,map:scans.jute_Diffuse})
  const cord=new T.Mesh(new T.CylinderGeometry(.019,.019,1,10),cordMaterial)
  const hook=new T.Mesh(new T.TorusGeometry(.354,.079,15,40),new T.MeshStandardMaterial({color:0xe7b17d,roughness:.84}))
  group.add(cord,hook)
  function create(){
    if(rig)return
    const lamp=new T.MeshBasicMaterial({color:new T.Color(4,2.5,.74)}),tar=new T.MeshStandardMaterial({color:0x2a251e,roughness:.77})
    const wood=new T.MeshStandardMaterial({map:scans.wood_Diffuse,normalMap:scans.wood_nor_gl,roughness:.94})
    const red=new T.MeshStandardMaterial({color:0xad4728,metalness:.14,roughness:.76})
    const halo=gradient([[0,'#ffffff'],[.16,'#ffdc89bc'],[1,'#ffaf5500']])
    rig=[]
    for(let i=0;i<3;i++){
      const node=new T.Group(),b=batches(node),o=new T.Sprite(new T.SpriteMaterial({map:halo,depthWrite:false,transparent:true,blending:T.AdditiveBlending}))
      for(const sign of [-1,1]){
        const x=sign*7.72
        b.tube(wood,x,.75,0,.052,2.36,.052,0,0,.026*sign)
        b.tube(red,x,.01,0,.31,.39,.31)
        b.tube(tar,x,.238,0,.265,.097,.265)
        b.tube(lamp,x,1.91,0,.142,.338,.142)
        b.tube(tar,x,2.12,0,.179,.081,.179)
        const h=o.clone();h.position.set(x,1.91,0);h.scale.setScalar(1.91);node.add(h)
        const y=sign*11.56
        for(let j=0;j<3;j++)b.tube(wood,y,-.028,.124*j,.147,6.55,.147,0,0,pi/2,0x84725a)
        for(const x1 of [y-2.2,y+2.2])b.box(tar,x1,-.018,.132,.17,.37,.712)
      }
      // Three shielded signal lamps on the port float. Keep the centre
      // clear; the player has to pass it after acknowledgement.
      const rack=new T.Group(),rb=batches(rack)
      rb.tube(wood,-9.57,1.31,0,.059,3.17,.059)
      rb.box(tar,-9.57,2.86,0,2.9,.112,.15)
      const lights=[]
      for(let k=-1;k<=1;k++){
        const lx=-9.57+k*1.03
        rb.tube(tar,lx,3.17,0,.253,.53,.253)
        rb.tube(red,lx,3.46,0,.281,.078,.281)
        const glass=new T.Mesh(new T.SphereGeometry(.196,14,10),lamp)
        glass.position.set(lx,3.17,.156)
        const lens=o.clone();lens.scale.setScalar(2.41);lens.position.z=.19;glass.add(lens)
        lights.push(glass);rack.add(glass)
      }
      rb.finish();node.add(rack);beacons.push({rack,lights})
      b.finish();group.add(node);rig.push(node)
    }
    g.scene.userData.indirect.bind(group)
  }
  function reset(){
    v=null;s.voyage17=null;group.visible=false
    rescued.reset()
    p.heel17=p.pitch17=0
    if(last)ui.hidden=true
    last=''
  }
  function start(q,saved){
    create();group.visible=true;hook.visible=cord.visible=false
    v=s.voyage17={progress:0,x:0,speed:0,roll:0,night:s.night,time:0,distance:0,length:q.range,leg:q.leg,
      awake:false,i:0,vx:0,leak:0,repair:0,saveTime:0,signal:0,rescued:0,breach:0,shot:0,hot:false,nextShot:7,penalty:0,nextStroke:0}
    let seed=571+q.leg*251,side=q.leg===1?-1:1
    const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
    const size=Math.floor(q.range/52)
    marks=[]
    for(let i=0;i<size;i++){
      const kind=i===size-1?'shore':i%7===4?'rescue':i%6===2?'code':i%4===1?'rapid':'gate'
      const x=kind==='shore'?0:side*(3.1+rng()*8.5)
      if(i%3!==1||kind==='rescue')side*=-1
      marks.push({kind,x,z:(i+1)*q.range/size,answer:1+Math.floor(rng()*3)})
    }
    if(saved&&saved.leg===q.leg&&saved.i>=0&&saved.i<size&&Number.isFinite(saved.x)){
      v.i=saved.i;v.distance=clamp(saved.distance??(marks[v.i-1]?.z||0),Math.max(0,(marks[v.i-1]?.z||0)-9),marks[v.i].z)
      v.x=clamp(saved.x,-14.85,14.85);v.rescued=saved.rescued||0;v.progress=v.distance/v.length
    }
    v.mark=marks[v.i];v.course27=marks
    rescued.start(v)
    p.pos.set(0,1.62,0);p.yaw=0;p.pitch=-.086;p.lower=1;p.grounded=true
    for(const a of rig)a.visible=false
  }
  function save(){return v?{leg:v.leg,i:v.i,x:v.x,distance:v.distance,rescued:v.rescued}:null}
  function vessel(dt){
    if(!v)return
    const lean=clamp(v.vx*.018,-.046,.046)
    v.roll=lean+.016*Math.sin(v.time*1.81)+.008*Math.cos(4.7*v.time)
    p.heel17=-v.roll*.72;p.pitch17=.009*Math.sin(2.17*v.time)
    p.pos.set(0,1.56+.047*Math.sin(v.time*1.81)-.57*p.crouch,0)
    p.shake*=Math.exp(-dt*9);p.sinceHit+=dt
    p.crouch+=((held('ControlLeft')||held('ControlRight')||p.duck?1:0)-p.crouch)*(1-Math.exp(-dt*13))
    p.yaw=clamp(p.yaw,-1.63,1.63)
    if(p.sinceHit>5)p.hp=Math.min(100,p.hp+dt*7)
    g.view(p,s.time)
  }
  function panel(top,main,help){
    const html='<small>'+top+'</small><b>'+main+'</b><span>'+help+'</span><i style="--u:'+Math.floor(v.progress*100)+'%"></i>'
    if(html!==last){ui.innerHTML=last=html}
    ui.hidden=s.map
  }
  function render(){
    if(!v)return
    const t=v.time
    for(let i=0;i<rig.length;i++){
      const m=marks[v.i+i],node=rig[i]
      node.visible=!!m&&m.z-v.distance<117&&m.kind!=='rescue'
      if(!node.visible)continue
      const {rack,lights}=beacons[i]
      rack.visible=m.kind==='code'
      if(rack.visible)for(let j=0;j<3;j++)lights[j].visible=i===0&&v.signal>1.36&&j+1===m.answer
      const x=m.x-v.x,z=-(m.z-v.distance)
      node.position.set(x,-.428+Math.sin(t*2.21+z*.143)*.11,z)
      node.rotation.z=.058*Math.sin(t*1.71+i)
    }
    rescued.update(v,hook,cord)
  }
  function update(dt,checkpoint,done){
    const use=held('KeyE')||held('Enter')
    if(!v.awake){
      panel('桨手已就位　·　'+Math.round(v.length-v.distance)+' 米','按 E 掌舵','W 划行　S 收桨　A D 转向　Ctrl 伏低')
      if(use){v.awake=true;v.edge=true;sound.play('rope',-.21,.69)}
      return ''
    }
    v.time+=dt
    const a=v.mark,oldLeft=a.z-v.distance,flow=v.leg===1?-1:1
    const steer=Number(held('KeyD'))-Number(held('KeyA'))
    const wind=flow*(.41+.32*Math.sin(v.distance*.019+v.leg)+.21*Math.sin(.73*v.time))
    v.vx+=((steer*4.9+wind)-v.vx)*(1-Math.exp(-3.57*dt))
    v.x=clamp(v.x+v.vx*dt,-15,15)
    v.dx=a.x-v.x
    const aligned=Math.abs(v.dx)<(a.kind==='rapid'?2.39:3.02)
    const halt=a.kind==='rescue'||a.kind==='code'
    const drive=held('KeyW')&&!held('KeyS')&&!v.leak
    let targetSpeed=drive?(a.kind==='rapid'?5.09:v.leg===1?5.64:6.53):0
    const stop=halt||!aligned
    if(stop)targetSpeed=Math.min(targetSpeed,Math.max(0,(oldLeft-6.8)*.65))
    v.speed+=(targetSpeed-v.speed)*(1-Math.exp(-(targetSpeed<v.speed?3.87:1.49)*dt))
    if(v.speed<.011)v.speed=0
    if(stop&&oldLeft<7.01)v.speed=0
    if(drive&&v.speed>.12&&v.time>v.nextStroke){v.nextStroke=v.time+.91;sound.play('rope',-.31+.23*Math.cos(tick17(v.time)),.21)}
    if(v.leak){
      v.repair=clamp(v.repair+dt*(use?1:-.8),0,2.45)
      if(v.repair>=2.45){v.leak=0;v.repair=0;sound.play('use')}
    }
    v.distance=Math.min(a.z,v.distance+v.speed*dt)
    v.remaining=a.z-v.distance;v.progress=v.distance/v.length
    const alert=v.nextShot-v.time
    v.hot=alert<1.68&&alert>-.96
    if(alert<=0&&v.shot<=v.time){
      v.shot=v.time+.245
      const sign=v.i%2?1:-1
      const from=muzzle.set(sign*19,3.5,-44)
      const to=splash.set(.65*sign,1.37,-1.98)
      g.effects.tracer(from,to);sound.play('enemy',sign*.82,.81)
      if(alert<-.79){
        if(p.crouch<.54){damage(16,from);v.penalty++}
        v.nextShot=v.time+8.8+2.73*Math.sin(v.time*2)
      }
    }
    if(v.remaining<8.4&&!aligned&&drive&&!v.leak&&!v.scrape&&a.kind!=='rescue'&&a.kind!=='code'){
      v.scrape=true;v.leak=1;p.shake=.014;sound.play('timber',Math.sign(v.dx)*.74,1.1)
    }
    let hint='瞄准两灯之间的水面',action='W 划行　S 收桨　A D 转向'
    let pass=false
    const range=v.remaining<8.92
    if(a.kind==='rescue'){
      hint='救起落水者'
      if(range&&aligned){
        v.saveTime=clamp(v.saveTime+dt*(use?1:-.55),0,3.39)
        action='按住 E 拉回救生索　'+Math.floor(v.saveTime/3.39*100)+'%'
        if(v.saveTime>=3.39){v.recovered27=v.time;v.rescued++;pass=true}
      }else action='靠近救生圈，收桨后按住 E'
    }else if(a.kind==='code'){
      hint='确认左舷灯号'
      const name=['左灯','中灯','右灯'][a.answer-1]
      action='靠近左舷灯架　·　等候灯号'
      if(range&&aligned){
        v.signal+=dt
        action=v.signal<1.36?'辨认信号中…':name+'亮起　·　按 '+a.answer+' 回信'
        const answer=held('Digit1')?1:held('Digit2')?2:held('Digit3')?3:0
        if(!answer)v.lock=false
        if(v.signal>1.36&&answer&&!v.lock){
          if(answer===a.answer)pass=true
          else{sound.play('empty');v.signal=0;v.lock=true}
        }
      }
    }else{
      if(a.kind==='rapid')hint='急流　·　把稳船头'
      if(a.kind==='shore')hint='对准靠岸灯'
      if(v.remaining<.02&&aligned&&!v.leak)pass=true
    }
    const nav=aligned?'保持航向':v.dx>0?'D 向右 '+Math.ceil(v.dx)+' 米':'A 向左 '+Math.ceil(-v.dx)+' 米'
    if(v.hot)action='来弹　·　按住 Ctrl 伏低'
    if(v.leak){hint='船板渗水';action='按住 E 堵漏　'+Math.floor(v.repair/2.45*100)+'%'}
    panel(hint+'　·　距目标 '+Math.ceil(v.remaining)+' 米',nav,action)
    if(pass){
      sound.play(a.kind==='code'?'thumb':'use',0,.58)
      if(++v.i===marks.length){
        v.progress=1;v.distance=v.length;v.speed=0;ui.hidden=true
        done();return ''
      }
      // Let the boat cover the final approach after a signal/rescue.
      // A checkpoint stores the physical position to avoid jumping on reload.
      v.signal=v.saveTime=0;v.scrape=false;v.mark=marks[v.i]
      if(v.i%4===0||a.kind==='rescue'){checkpoint();note('已通过航标　·　进度已保存',1.46)}
    }
    return ''
  }
  function display(els,marker){
    const a=v.mark
    if(!v.awake||!a||s.travel){marker();return}
    const z=v.distance-a.z
    if(z< -13||Math.abs(v.dx)>4)marker(aim.set(a.x-v.x,2.72,z),a.kind==='rescue'?'落水者':a.kind==='code'?'信号灯':a.kind==='shore'?'靠岸':'航标')
    else marker()
    document.getElementById('progress').textContent='　'+Math.floor(v.progress*100)+'%'
    els.tips.textContent='已接回 '+v.rescued+' 人　　航速 '+v.speed.toFixed(1)+' 米/秒　　余 '+Math.ceil(v.length-v.distance)+' 米'
    ui.hidden=s.map
  }
  return {start,save,vessel,render,update,display,reset}
}
function tick17(t){return t*3.42}
