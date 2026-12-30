import * as T from '../vendor/three.module.js'
import {texture,rng} from './materials.js'
import {scraps19,glyph19} from './letters19.js'
const {hypot,min,max,abs,cos,sin,PI}=Math,V=T.Vector3
const body=new V(),eye=new V(),test=new V(),forward=new V(),bearing=new V(),direction=new V()
const labels=['步枪弹','包扎布','哨位记录']
const paperMaps=new Map()
function cover(place){
  if(paperMaps.has(place))return paperMaps.get(place)
  const [,level,where,title,source]=scraps19[place]
  const rand=rng(place.length*17+source.charCodeAt(0))
  const map=texture(512,352,(g,w,h)=>{
    const r=(a,b)=>a+rand()*(b-a)
    g.fillStyle='#cab685';g.fillRect(0,0,w,h)
    for(let i=0;i<3400;i++){
      g.fillStyle=i%2?'#66432324':'#fff9d019'
      g.fillRect(r(0,512),r(0,352),r(.42,6),r(.4,2.3))
    }
    g.strokeStyle='#865532';g.lineWidth=3;g.strokeRect(22,17,468,318)
    g.lineWidth=1;g.strokeRect(27,21,458,307)
    for(let i=0;i<12;i++){
      g.beginPath();g.moveTo(72+31*i,88);g.lineTo(72+31*i,289);g.stroke()
      const n=r(3,12)|0
      for(let j=0;j<n;j++){
        g.fillStyle=j%3?'#46342cc4':'#44332285'
        const u=i*31+44,v=j*17+94
        for(let k=0;k<5;k++)g.fillRect(u+r(1,9),v+r(0,13),r(5,14),r(1,3))
      }
    }
    g.fillStyle='#efe4be';g.fillRect(302,35,165,62)
    g.font='bold 36px "KaiTi","SimSun",serif'
    g.fillStyle='#2c2117';g.textAlign='center';g.textBaseline='middle'
    g.fillText('留  存',384,67)
    g.save();g.translate(399,232);g.rotate(-.127)
    g.strokeStyle=g.fillStyle='#963520da';g.lineWidth=4;g.strokeRect(-36,-37,72,74)
    g.font='bold 30px "SimSun",serif'
    g.fillText('收訖',0,0);g.restore()
    g.fillStyle='#62432518';g.fillRect(w*.51,0,3,h)
    g.fillStyle='#fff6ce37';g.fillRect(w*.51+4,0,2,h)
  },false)
  const m=new T.MeshStandardMaterial({map,roughness:.861,side:T.DoubleSide})
  paperMaps.set(place,m)
  return m
}
function noteModel(place){
  const panel=new T.Group(),sheet=new T.PlaneGeometry(.277,.192,18,9).rotateX(-PI*.5)
  const v=sheet.attributes.position
  for(let i=0;i<v.count;i++){
    const x=v.getX(i),z=v.getZ(i)
    v.setY(i,.005+.156*abs(x)**1.62+.022*max(0,-z)+.0017*cos(x*66+9*z))
  }
  sheet.computeVertexNormals()
  const mesh=new T.Mesh(sheet,cover(place));mesh.castShadow=mesh.receiveShadow=true;panel.add(mesh)
  panel.name='纸页 · '+scraps19[place][3]
  return panel
}
function nearField(site,x,y,z){
  if(!site.area.allowed19(x,z))return false
  let floor=y<.1
  for(const b of site.area.grid19.query(x-.35,z-.35,x+.35,z+.35,true)){
    if(b.disabled||b.rayOnly)continue
    if(x<=b.min.x-.339||x>=b.max.x+.339||z<=b.min.z-.339||z>=b.max.z+.339)continue
    if(b.max.y>y+.05&&b.min.y<y+1.737)return false
    if(y>.1&&abs(b.max.y-y)<.012)floor=true
  }
  return floor
}
const ray=new T.Ray(),point=new V()
function canTrace(area,from,to){
  const d=from.distanceTo(to)-.023
  ray.set(from,direction.subVectors(to,from).normalize())
  for(const b of area.grid19.query(min(from.x,to.x),min(from.z,to.z),max(from.x,to.x),max(from.z,to.z))){
    if(b.disabled||b.walkOnly19)continue
    if(!ray.intersectBox(b,point)||b.surfaceTrace&&!b.surfaceTrace(ray,point))continue
    if(from.distanceTo(point)<d)return false
  }
  return true
}
export function dispatch19(site){
  const {place,area,plots}=site,[which,level,where,title,source,text,reply]=scraps19[place]
  const p=plots[which],model=noteModel(place)
  site.root.add(model)
  const deskOrder=['desk','chest','workbench','stool','chair','cot','basin','shelf','dispensary']
  const value=g=>deskOrder.includes(g.model)?deskOrder.indexOf(g.model):10
  const order=p.furniture.filter(f=>f.level===level).sort((a,b)=>value(a)-value(b))
  const pos=new V(),standing=new V(),look=new V()
  const label=p.label+'　'+glyph19(level)
  let anchor=null,epoch=-1,fallen=false,checked=false,inWorld=false
  const possible=[]
  function position(q,xx,yy,zz){
    pos.set(xx,yy,zz)
    const base=level*p.rise
    look.copy(pos);look.y+=.079
    if(q)for(const part of p.parts)if(part.frame===q&&part.kind==='item'&&!part.broken&&part.box.distanceToPoint(pos)<.178)return false
    for(const radius of [.829,1.062,1.262,1.398]){
      for(let i=0;i<16;i++){
        const a=i*PI/8
        standing.set(xx+sin(a)*radius,base,zz+cos(a)*radius)
        if(abs(standing.x-p.x)>p.hx-.397||abs(standing.z-p.z)>p.hz-.397)continue
        if(!nearField(site,standing.x,base,standing.z))continue
        eye.copy(standing);eye.y+=1.592
        if(!canTrace(area,eye,look))continue
        if(!site.hunt.map.path(body.set(0,0,10),standing))continue
        model.position.copy(pos)
        model.rotation.y=a+.113
        anchor=q;inWorld=true
        return true
      }
    }
    return false
  }
  function locate(){
    const same=site.damage.revision===epoch
    if(same&&checked)return
    if(!checked||!anchor||anchor.broken||site.epoch19!==model.userData.epoch||
       p.stair&&level>0&&p.bays.some(k=>k.ramp.flight.broken)){
      checked=true;anchor=null;inWorld=false;fallen=false
      for(const f of order)if(!f.broken&&f.H<1.72){
        pick:for(const k of [.328,-.328,0])for(const j of [.0,.245,-.245]){
          const x=(f.W>=f.D?k:j)*f.W,z=(f.D>f.W?k:j)*f.D
          if(abs(x)+.139>f.W*.5||abs(z)+.093>f.D*.5)continue
          if(position(f,f.X+x,f.Y+f.H*.5+.012,f.Z+z))break pick
        }
        if(inWorld)break
      }
      if(!inWorld){
        const y=level*p.rise+.057
        const A=min(p.w,p.d)*.276
        for(let i=0;i<24&&!inWorld;i++){
          const x=p.x+A*sin(i*2.4),z=p.z+A*cos(i*2.4)
          if(nearField(site,x,y-.057,z))position(null,x,y,z)
        }
      }
      if(!inWorld){
        // A document from a fallen floor drops to the nearest reachable
        // piece of the porch. It may never remain suspended over an opening.
        for(const d of p.doors){
          for(let j=0;j<8;j++){
            standing.set(d.x+d.dx*(.72+.243*j),0,d.z+d.dz*(.72+.243*j))
            if(!nearField(site,standing.x,0,standing.z))continue
            if(!site.hunt.map.path(body.set(0,0,10),standing))continue
            pos.copy(standing).setY(.057);look.copy(pos).setY(.158);fallen=true;inWorld=true
            model.position.copy(pos);model.rotation.y=.217
            break
          }
          if(inWorld)break
        }
      }
    }
    checked=true;epoch=site.damage.revision;model.userData.epoch=site.epoch19
    model.visible=inWorld
  }
  locate()
  function near(player){
    return inWorld&&player.grounded&&hypot(player.pos.x-pos.x,player.pos.z-pos.z)<1.62&&
      abs(player.foot-standing.y)<.391&&canTrace(area,player.pos,look)
  }
  function guide(player){
    if(near(player))return {pos:look,label:'E　收起'+title}
    if(canTrace(area,player.pos,look)&&abs(player.foot-standing.y)<.49)return {pos:look,label:title}
    const path=site.hunt.map.path(body.copy(player.pos).setY(player.foot),standing)
    if(!path)return {pos:look,label:fallen?'门外散页':label}
    let next=path.at(-1)
    for(const n of path){
      if(n.flight19||n.distanceTo(body)>1.76){next=n;break}
    }
    test.copy(next);test.y+=1.22
    const tag=next.flight19?next.y>player.foot?'上楼':'下楼':fallen?'门外散页':label
    return {pos:test,label:tag}
  }
  return {place,p,where,title,text,reply,source,level,model,pos,standing,look,locate,near,guide,get anchor(){return anchor},get placed(){return inWorld}}
}

