// Explorable outdoor works. Every component has a metre-based pivot.
// The crane column stands, sling, winch and load have separate bodies.
import * as T from '../vendor/three.module.js'
import {prop19} from './set19.js'
import {quilt27} from './quilt27.js'
import {plant27} from './plant27.js'
import {texture} from './materials.js'
const {abs,min,max,hypot,cos,sin,PI}=Math,H=PI*.5
const V=T.Vector3
function works27(ctx){
  const {site,stats,addPart,rect}=ctx
  const {fabric}=site
  const pose=new T.Object3D(),up=new V(0,1,0),axis=new V()
  const signs=new Map()
  const places=ctx.works=[]
  site.shade27??=[]
  Object.assign(stats,{works:0,workParts:0,workTriangles:0,sheds:0,freight:0,unplaced:[]})
  function draw(g,m,x,y,z,angle=0,tint=0xffffff,q=null,w=1,h=1,d=1){
    pose.position.set(x,y,z);pose.rotation.set(0,angle,0)
    pose.scale.set(w,h,d);pose.updateMatrix()
    return fabric.add(g,m,pose.matrix,tint,q)
  }
  function solid(key,x,y,z,angle=0,tint=0xffffff,kind='furniture',material='steel',force=1.45,frame=null,mask=null){
    const o=prop19(key+'27'),s=sin(angle),c=cos(angle)
    const [u,v,b,w,d,h]=mask||[o.u,o.v,o.low,o.w,o.d,o.h-o.low]
    const x0=x+u*c+v*s,z0=z+v*c-u*s
    const box=rect(x0,y+b,z0,abs(w*c)+abs(d*s),h,abs(d*c)+abs(w*s))
    const q=addPart(box,kind,material,material==='steel'?0x635949:0x75503c,force,frame)
    q.model=key+'27'
    q.machine27=true
    draw(o.g,o.mat,x,y,z,angle,tint,q)
    stats.workParts++;stats.workTriangles+=o.g.index.count/3
    return q
  }
  function rod(q,a,b,r=.015,col=0x65513b,mat='wire',square=false){
    const [x,y,z]=a,[X,Y,Z]=b
    axis.set(X-x,Y-y,Z-z)
    const L=axis.length()
    if(L<1e-5)return
    pose.position.set((x+X)/2,(y+Y)/2,(z+Z)/2)
    pose.quaternion.setFromUnitVectors(up,axis.normalize())
    pose.scale.set(r,L,r);pose.updateMatrix()
    return fabric.add(square?'box':'tube',mat,pose.matrix,col,q)
  }
  function board(q,text,x,y,z,angle,width,height,small='',bg='#ccba91',fg='#39291a'){
    const key=[text,small,bg,fg].join('/')
    let mat=signs.get(key)
    if(!mat){
      const tex=texture(600,256,(c,w,h)=>{
        c.fillStyle=bg;c.fillRect(0,0,w,h);c.strokeStyle=c.fillStyle=fg
        c.lineWidth=4;c.strokeRect(13,11,w-26,h-22)
        c.lineWidth=1;c.strokeRect(19,17,w-38,h-34)
        c.textAlign='center';c.textBaseline='middle'
        c.font='bold '+min(small?137:168,548/text.length)+'px KaiTi,SimSun,serif'
        c.fillText(Array.from(text).reverse().join(''),w*.5,small?98:136,w-54)
        if(small){
          c.font='bold 47px SimSun,serif'
          c.fillText(Array.from(small).reverse().join(''),w*.5,196,w-58)
          c.fillRect(62,158,w-124,2)
        }
        for(let i=0;i<4800;i++){
          c.fillStyle=i%3?'#40241124':'#ebe0c42a';c.fillRect(i*187.6867%w,i*21.6145%h,i%7+1,.7+i%4)
        }
      },false)
      mat=new T.MeshStandardMaterial({map:tex,roughness:.91})
      signs.set(key,mat)
    }
    draw('plane',mat,x,y,z,angle,0xffffff,q,width,height)
  }
  function crate(item,heading='機件',number='漢口轉運'){
    if(!item)return
    for(const s of [-1,1]){
      const p=item.rec.matrix,mid=new V(0,1.168,.699*s).applyMatrix4(p)
      board(item.q,heading,mid.x,mid.y,mid.z,item.yaw+(s<0?PI:0),.66*item.scale,.321*item.scale,number)
    }
    stats.freight++
  }
  function lift(x,z,bank=true){
    const base=bank?.049:.011
    const U=x+(bank?-.32:.44)
    const body=solid('headrail',x,base+5.001,z,0,0xffffff,'iron','steel',1.88)
    const posts=[]
    for(const s of [-1,1]){
      const X=x+2.45*s
      const post=solid('pier',X,base,z,s===1?0:PI,0xffffff,'iron','steel',2.41,null,[0,0,0,.434,1.849,5.003])
      post.carries27=[body]
      posts.push(post)
      ctx.claim.push([X,z,.356,1.127])
      post.shade27=[X,z,.244,1.166,.343,213,187,59]
    }
    const drum=solid('telfer',U,base+5.028,z,0,0xffffff,'iron','steel',1.125,body,[0,.015,-.843,1,.77,.927])
    const Y=base+(bank?3.446:3.72)
    const hook=solid('sheave',U,Y,z,0,0xffffff,'iron','steel',.621)
    const cables=[]
    for(const s of [-1,1]){
      const X=U+.194*s,low=Y+.336,high=base+4.516
      const cable=addPart(rect(X,low,z,.064,high-low,.058),'strand','steel',0x695641,.152,drum,null,true)
      rod(cable,[X,low,z],[X,high,z],.021,0x796455,'steel')
      cables.push(cable)
    }
    const low=base+(bank?.691:.394)
    const weight=bank?solid('motors',U,low,z,0,0xffffff,'furniture','steel',1.724):
      solid('manifest',U,low,z,0,0xfff1e5,'furniture','oak',.863)
    if(!bank)for(const s of [-1,1])board(weight,'機件',U,low+1.168,z+.699*s,s<0?PI:0,.661,.321,'江岸移運')
    // Two steel falls share one travelling hook. A severed fall releases
    // the hook and both bridles. Losing the cargo alone leaves the block up.
    const bridles=[]
    for(const s of [-1,1]){
      const corner=bank?1.18:1.069
      const y=bank?low+.253:low+1.671
      const path=addPart(rect(U+s*.621,y,z,.047,max(.01,Y-y-.213),.044),'strand','steel',0x715338,.167,hook,null,true)
      const links=[]
      for(const t of [-1,1]){
        const a=[U+.024*s,Y-.202,z+.022*t],b=[U+corner*s,y,z+t*(bank?.557:.571)]
        rod(path,a,b,.021,0x9a7759,'steel')
        if(bank){
          rod(path,b,[U+1.223*s,low+.062,z+.557*t],.022,0x796151,'steel')
          rod(path,[U+1.223*s,low+.062,z+.557*t],[U+.91*s,low+.06,z+.46*t],.021)
        }
        links.push([a,b])
      }
      const cover=new T.Box3()
      const line=new T.Line3(),rayPt=new V(),seg=new V()
      for(const [a,b] of links)cover.expandByPoint(new V(...a)).expandByPoint(new V(...b))
      path.box.copy(cover.expandByScalar(.029))
      path.approach27=(pt,target)=>{
        let best=Infinity
        for(const [a,b]of links){
          line.start.fromArray(a);line.end.fromArray(b)
          const dist=line.closestPointToPoint(pt,true,seg).distanceToSquared(pt)
          if(dist<best){target.copy(seg);best=dist}
        }
        return target
      }
      path.box.surfaceTrace=(ray,point)=>{
        let closest=Infinity
        for(const [a,b]of links){
          line.start.fromArray(a);line.end.fromArray(b)
          if(ray.distanceSqToSegment(line.start,line.end,rayPt,seg)>.00111)continue
          const d=rayPt.distanceToSquared(ray.origin)
          if(d<closest){closest=d;point.copy(rayPt)}
        }
        return closest<Infinity
      }
      bridles.push(path)
    }
    for(const cable of cables)cable.carries27=[...cables,hook]
    hook.carries27=[...cables,...bridles]
    for(const link of bridles)link.carries27=[...bridles,weight]
    weight.carries27=bridles
    ctx.claim.push([U,z,1.273,.702])
    weight.shade27=[U,z,.771,.459,1.049,98,145,55]
    site.cargo27={x,z,posts,body,drum,cables,hook,bridles,weight}
    places.push({x,z,kind:'lift'});stats.works++
  }
  return {solid,lift,board,draw,rod,crate,places}
}
export function annex27(ctx){
  const {site,put,stats}=ctx,place=site.place
  const work=works27(ctx)
  if(place==='whBank18')work.lift(-4.29,-17.168,true)
  if(place==='whRail18')work.lift(-4.278,-18.873,false)
  function freight(x,z,angle,scale,label,small,maxRange=1.412){
    const y=place==='whBank18'&&z< -13?.046:undefined
    const item=put('manifest',x,z,angle,scale,maxRange,y)
    work.crate(item,label,small)
  }
  if(place==='whBank18'){
    freight(4.48,-16.775,.027,.934,'機件','第一批')
    freight(4.21,-19.078,-.036,1.112,'電機','宜昌轉運')
    freight(-4.69,-25.019,.129,.819,'木模','切勿受潮')
    put('sleeper',-4.163,-27.711,.03,.932,.827,.049)
    put('motors',4.353,-24.673,PI-.097,.937,.647,.049)
    put('marline',-5.469,-23.214,-.319,1,.96,.049)
    put('hamper',5.816,-25.653,-.372,.924,.968,.049)
  }
  if(place==='whRail18'){
    freight(3.875,-24.646,.093,.803,'精密機件','小心輕放')
    freight(4.112,-27.046,-.168,1.054,'工具','漢口發運')
    put('sleeper',-4.353,-.687,.057,.97,1.03)
    put('motors',-4.756,-25.377,.187,.899,2.146)
    put('sleeper',-4.172,-27.227,-.007,1,2.518)
  }
  for(const lot of shelterLots27[place]||[])service27(ctx,work,lot)
  receiving27(ctx,work)
  plant27(ctx,work)
}

// The yokes span left-to-right. Rotate the whole kit only in right angles
// so traversable openings remain exact after a support failure.
const shelterLots27={
  jiangqiao:[[-4.041,-.284,H,'值班','道班工棚','track',0x9caba8]],
  whRail18:[[4.144,-4.31,0,'候車','領取熱食','soup',0xc1ab86]],
  whBank18:[[-4.042,-5.615,0,'收發','上水貨票','dispatch',0xa4b8b4]],
  whRoad18:[[-4.02,1.638,0,'茶水','過路歇腳','water',0xd6c38f]],
  wuhan18:[[4.116,4.632,-H,'救護','臨時包紮','triage',0xc9d1cb]],
  railCut18:[[4.304,4.799,0,'工棚','工料收發','track',0x8d9798]],
  white22:[[4.032,1.942,-H,'茶水','白沙井水','water',0xbca883]],
  clinic22:[[12.344,9.971,-H,'換藥','重傷先送','triage',0xc4d1cf]],
  riverbank24:[[12.013,6.238,-H,'收發','救護材料','stores',0x91a6a8]],
  hill24:[[4.147,5.282,-H,'救護','擔架轉送','triage',0xe4d7ba]],
  infirmary24:[[-12.142,8.647,H,'急救','傷員分送','ward',0xdeceb4],[12.033,9.896,-H,'煮水','器具消毒','clean',0xb1bda7]],
  field24:[[-12.117,-4.761,H,'修配','農具寄存','smith',0xc6ab7a]],
  yard22:[[-12.384,10.227,H,'民站','熱飯開水','soup',0xb2aa90]],
  railway22:[[4.27,.452,-H,'路料','道班領用','track',0x8e9fa4]],
  coast22:[[4.079,-2.917,-H,'漁行','收網補繩','net',0x88a4a9]],
  west22:[[-12.216,-17.659,H,'車棚','送件登記','smith',0xad9178]],
  huai18:[[-4.214,-1.122,H,'熱飯','前送隊','soup',0xcdc6ac],[-12.311,8.577,H,'回程','傷員換藥','ward',0xc3c4bf]],
  huaiField18:[[-4.284,6.38,H,'民站','擔架換班','stores',0xb5a079],[12.194,.616,-H,'熱粥','民工歇腳','soup',0xa4b29b]],
  huaiVillage18:[[12.17,10.086,-H,'領糧','帶上糧袋','grain',0xdbbd82]],
  north17:[[-4.015,1.994,H,'船務','渡船編號','dispatch',0x9caba3]],
  dujiang:[[-4.178,9.118,H,'救護','過江傷員','ward',0xded0be]]
}
const inside27={
 track:[['sleeper',-.057,-.896,0,.934],['marline',1.275,.388,.033]],
 dispatch:[['telegraph',.702,-.86,0],['portage',-.848,-.911,0],['shutterlamp',1.424,.144,0]],
 soup:[['gruel',-.728,-.984,0,.913],['paddy',.889,-.714,0,.79],['hamper',1.269,.566,-.069,.813]],
 clean:[['kettle',-.809,-.736,0],['wardlinen',.797,-.817,0],['casks',.978,.377,.068,.67]],
 triage:[['cot',-.237,-.904,0],['woundcase',1.111,.528,-H,.9],['shutterlamp',-1.27,.681,0]],
 ward:[['cot',-.218,-.848,0],['woundcase',-1.181,.511,H,.863],['wardlinen',1.22,.388,-H,.921]],
 stores:[['supply',.893,-1,0],['barrow',-1.036,-.083,.011,.839],['wardlinen',1.245,-.024,-H,.894]],
 water:[['kettle',-.796,-.779,0],['teahearth',.873,-.833,0],['hamper',1.261,.489,.1]],
 smith:[['lathe',0,-.828,0],['marline',1.247,.486,0],['hamper',-1.227,.519,0]],
 net:[['fishrack',-.073,-.751,0],['marline',-1.229,.498,.383],['hamper',1.214,.357,-.179]],
 grain:[['paddy',.845,-.755,.018,.826],['winnow',-.768,-.871,0,.911],['hamper',-.978,.751,.16]]
}

function service27(ctx,work,spec){
  const [x,z,A,name,sub,role,cloth]=spec,{site,stats}=ctx
  const c=cos(A),s=sin(A),H=2.463
  const hx=abs(c)*2.178+abs(s)*1.708,hz=abs(s)*2.178+abs(c)*1.708
  const test=ctx.pick(x,z,hx,hz,2.734,true,.107)
  if(!test||min(...[-16,-8,0,8,16].map(a=>abs(test[0]-a)))-hx<.984){
    stats.unplaced.push(name)
    return
  }
  const [X,Z]=test,y=site.y27(X,Z),Y=y+H
  const {solid,draw,board,places}=work
  const at=(u,v)=>[X+c*u+s*v,Z+c*v-s*u]
  const posts=[],yokes=[],contents=[]
  const canopy=solid('shelter',X,Y,Z,A,cloth,'furniture','linen',.468,null,[0,0,-.128,4.372,3.367,1.134])
  canopy.shade27=[X,Z,hx*.752,hz*.714,1.219,113,144,17]
  for(const a of [-1,1]){
    const [U,W]=at(0,a*1.374)
    const block=solid('yoke',U,Y,W,A,0xffffff,'furniture','oak',.673,null,[0,0,-.047,4.01,.148,.247])
    block.carries27=[canopy]
    yokes.push(block)
    for(const b of [-1,1]){
      const [u,v]=at(b*1.842,a*1.374)
      const low=min(site.y27(u,v),y)
      const post=solid('awningpost',u,low-.024,v,A,0xffffff,'furniture','oak',.464)
      post.carries27=[block];posts.push(post)
    }
    const [u,v]=at(0,a*1.458)
    const [front,back]=at(0,a*1.492)
    const rescue=role==='ward'||role==='triage'||role==='clean'
    draw('box','oak',u,Y+.274,v,A,0x845f3a,block,1.14,.466,.053)
    board(block,name,front,Y+.274,back,A+(a<0?PI:0),1.112,.449,sub,rescue?'#c2b692':role==='soup'?'#54271b':'#163032',rescue?'#752a1d':'#e6d2a1')
  }
  const items=inside27[role]
  for(const [k,a,b,turn,scale=1]of items){
    const [u,v]=at(a,b)
    const obj=ctx.put(k,u,v,A+turn,scale,0,undefined,true)
    if(!obj){stats.unplaced.push(name+'/'+k);continue}
    contents.push(obj)
    obj.q.under27=canopy
  }
  ctx.claim.push([X,Z,hx,hz])
  places.push({x:X,z:Z,angle:A,hx,hz,role,kind:'shed',posts,canopy,yokes,contents,name})
  ;(stats.addresses??=[]).push([role,+X.toFixed(2),+Z.toFixed(2),contents.length])
  stats.works++;stats.sheds++
}

// Position the casualty stations on the friendly side of the road. Bed
// access is from the side street, the raised bank faces the long approach.
const patients27={clinic22:[364,'何兴'],infirmary24:[365,'李来喜'],huai18:[366,'王树生'],dujiang:[367,'陈江']}
function receiving27(ctx,work){
  const {site,stats}=ctx,key=patients27[site.place]
  if(!key)return
  const shelter=work.places.find(p=>p.kind==='shed'&&(p.role==='ward'||p.role==='triage'))
  const cot=shelter?.contents.find(b=>b.key==='cot')
  if(!cot||!shelter||shelter.z<7.31)return
  const {x,z,angle}=shelter,direction=Math.sign(sin(angle))
  const shields=[],screens=[]
  function bank(u,v,a){
    const X=x+u,Z=z+v
    const q=work.solid('revet',X,site.y27(X,Z)-.031,Z,a,shields.length%2?0xf3e5d3:0xfaf5ef,'furniture','oak',1.577,null,[0,0,0,1.684,.471,2.212])
    q.box.strike='sandbag';shields.push(q)
    ctx.claim.push([X,Z,q.W*.5,q.D*.5])
  }
  for(const s of [-1,1]){
    bank(s*.842,-2.214,s<0?PI:0)
    bank(-direction*1.855,s*.842-.246,H*direction)
    const X=x-direction*1.448,Z=z+s*.837
    const scr=work.solid('sheet',X,site.y27(X,Z),Z,H*direction,0xfff1e1,'item','linen',.353,shelter.canopy,[0,0,0,1.66,.079,2.097])
    scr.box.walkOnly19=true
    screens.push(scr)
  }
  bank(1.953*direction,-1.218,-H*direction)
  site.ward27={slot:key[0],name:key[1],cot,shields,screens,shelter,quilt:quilt27(site,key[0],cot)}
  stats.patient=key[0]
}
