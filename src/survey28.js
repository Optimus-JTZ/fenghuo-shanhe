import {rng} from './materials.js'
import {road27,surfaces27} from './ground27.js'
const {PI,sin,cos,floor,ceil,abs,min,max,hypot,round}=Math
const ink='#3b433d',rust='#973d25',teal='#246157',navy='#193b3b',vellum='#e2d5b8'
const W=960,H=946,top=101,bottom=782
const names={luodian:'罗店街市',fields:'罗店稻田',canal:'罗店河浜',ruins:'罗店废墟',bridge:'八字桥北岸',
 whRail18:'汉口货场',west22:'天津西郊',railway22:'塔山铁道',coast22:'渤海岸边',yard22:'塔山村',riverbank24:'湘江西岸',hai22:'海河岸边'}
const cut=(s,n)=>Array.from(s).length>n?Array.from(s).slice(0,n-1).join('')+'…':s
function path(c,coords,width,color,close=false,fill=null){
  if(!coords.length)return
  c.beginPath();c.moveTo(...coords[0])
  for(let j=1;j<coords.length;j++)c.lineTo(...coords[j])
  if(close)c.closePath()
  if(fill){c.fillStyle=fill;c.fill()}
  if(width){c.strokeStyle=color;c.lineWidth=width;c.stroke()}
}
function disc(c,x,y,r,fill,stroke,width=1){
  c.beginPath();c.arc(x,y,r,0,2*PI)
  if(fill){c.fillStyle=fill;c.fill()}
  if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}
}
export function paperMap28(canvas,site,north=0){
  const back=document.createElement('canvas')
  // Rasterise at the actual screen density, with extra room for high DPI.
  const ratio=max(1,min(2,ceil((window.devicePixelRatio||1)*max(512,window.innerHeight*.683)/W*2)/2))
  canvas.width=back.width=round(W*ratio);canvas.height=back.height=round(H*ratio)
  const ctx=canvas.getContext('2d'),b=back.getContext('2d')
  const family=getComputedStyle(canvas).fontFamily
  const text=(c,s,x,y,size,color=ink,align='center',weight=550,width=W)=>{
    c.font=weight+' '+size+'px '+family;c.textBaseline='middle';c.textAlign=align;c.fillStyle=color;c.fillText(s,x,y,width)
  }
  const {place,area,plots}=site
  const [l,r,n,s]=area.bounds
  const scale=min(831/(r-l),618/(s-n))
  const X=x=>W*.5+(x-(l+r)*.5)*scale,Y=z=>(top+bottom)*.5+(z-(n+s)*.5)*scale
  const coord=q=>[X(q.x),Y(q.z)]
  const frame=(c,x,z,u,v,tone)=>{
    const w=u*scale,d=v*scale
    c.fillStyle=tone;c.fillRect(X(x)-w*.5,Y(z)-d*.5,w,d)
  }
  const boundary=new Path2D()
  // The outline is sampled from allowed19, including real exterior
  // building aprons and gaps at the river. Nothing outside grants travel.
  const stride=.251
  for(let z=n;z<s;z+=stride){
    let a=null
    for(let x=l;x<=r+stride;x+=stride){
      if(x<=r&&area.allowed19(x,z)){if(a===null)a=x}
      else if(a!==null){
        boundary.rect(X(a),Y(z),X(min(x,r))-X(a),scale*stride+.33)
        a=null
      }
    }
  }
  let revision=-1
  const zone=names[place]||site.root.name||'战地'
  function redraw(){
    b.setTransform(ratio,0,0,ratio,0,0)
    b.lineCap='round';b.lineJoin='round'
    const rand=rng(139382+plots.length)
    const wash=b.createLinearGradient(0,0,W,H)
    wash.addColorStop(0,'#d0bc96');wash.addColorStop(.384,'#ddcaa6');wash.addColorStop(1,'#c6ad87')
    b.fillStyle=wash;b.fillRect(0,0,W,H)
    b.save()
    b.beginPath();b.rect(17,top,W-34,bottom-top);b.clip()
    b.strokeStyle='#453e2a24';b.lineWidth=1.42;b.beginPath()
    for(let u=-W;u<W;u+=13){b.moveTo(u,bottom);b.lineTo(u+bottom-top,top)}
    b.stroke()
    b.fillStyle='#e9ddc3';b.fill(boundary)
    b.save();b.clip(boundary)
    const road=[]
    for(let z=n-.41;z<s+.8;z+=.73)road.push([X(road27(site,z)),Y(z)])
    const w=surfaces27[place][0]*scale*2
    path(b,road,w+3,'#997f5b56');path(b,road,w,'#c6b28b77')
    if(place==='bridge'||place==='canal'||place==='lock17'){
      const span=place==='lock17'?3.284:4.098
      frame(b,0,0,112,span*2,'#88aaa8ab')
      for(let j=0;j<93;j++){
        const x=X(l+rand()*(r-l)),z=Y((2*rand()-1)*span)
        path(b,[[x,z],[x+5+11*rand(),z]],1.27,'#3e696384')
      }
      frame(b,0,0,place==='bridge'?7.512:5.894,span*2+.33,'#b9a784')
    }
    if(place==='railway22'){
      for(const z of [-30.921,11.83]){
        for(let x=l;x<r;x+=.68)frame(b,x,z,.18,2.417,'#624e3f69')
        for(const s of [-.764,.764])frame(b,0,z+s,111,.164,'#342d26a6')
      }
    }
    for(let i=ceil(l/5);i<=r/5;i++){
      const x=X(5*i)
      path(b,[[x,top],[x,bottom]],i%2?.85:1.4,'#59593f33')
    }
    for(let i=ceil(n/5);i<=s/5;i++){
      const z=Y(5*i)
      path(b,[[0,z],[W,z]],i%2?.85:1.4,'#59593f33')
    }
    // Exterior fixed cover and settled debris use live collision extents.
    for(const block of area.solids){
      if(block.disabled||block.rayOnly||block.min.y>1.376||block.max.y<.25||block.part19?.p)continue
      const a=block.min,c=block.max,w=c.x-a.x,d=c.z-a.z
      if(w*d<.078||w*d>58)continue
      frame(b,(a.x+c.x)*.5,(a.z+c.z)*.5,w,d,block.debris19?'#a75e3a99':block.part19?.bank28?'#6b543eac':'#84755e72')
    }
    for(const p of plots){
      const x=X(p.x),z=Y(p.z),W=scale*p.hx,D=scale*p.hz
      const changed=p.bearings.filter(q=>q.broken).length/max(1,p.bearings.length)
      b.fillStyle='#523c251f';b.fillRect(x-W+4,z-D+6,2*W,2*D)
      b.fillStyle=changed>.516?'#cbb79c':p.addition28?'#b4bfac':'#cfbea1'
      b.fillRect(x-W,z-D,2*W,2*D)
      b.strokeStyle='#4947385d';b.lineWidth=1.08;b.strokeRect(x-W,z-D,2*W,2*D)
      const u=X(p.x-p.hx),v=Y(p.z-p.hz)
      if(changed>.151){
        for(let j=0;j<21;j++){
          const X0=u+2*W*rand(),Y0=v+2*D*rand()
          path(b,[[X0,Y0],[X0+4,Y0-5]],1.24,'#744531aa')
        }
      }
      for(const q of p.panels){
        if(q.broken||q.level>0||q.box.min.y>1.488||q.box.max.y<.27)continue
        for(const a of q.fields19||[q.box]){
          if(a.disabled||a.min.y>1.488||a.max.y<.27)continue
          const left=X(a.min.x),right=X(a.max.x),lo=Y(a.min.z),hi=Y(a.max.z)
          b.fillStyle=q.bearing?'#3e4239':'#625c4cdd'
          b.fillRect(left,lo,max(2.1,right-left),max(2.1,hi-lo))
        }
      }
      for(const q of p.doors){
        if(q.level||!Number.isFinite(q.x+q.z))continue
        const x0=X(q.x),z0=Y(q.z)
        const tx=-q.dz*min(8,q.width*scale*.321),tz=q.dx*min(8,q.width*scale*.321)
        path(b,[[x0+tx,z0+tz],[x0-tx,z0-tz]],4.82,'#fbf4d9')
        path(b,[[x0+tx+q.dx*6,z0+tz+q.dz*6],[x0+q.dx*2,z0+q.dz*2],[x0-tx+q.dx*6,z0-tz+q.dz*6]],2.831,teal)
      }
      for(const a of p.furniture)if(!a.level&&!a.broken&&!a.absent28&&a.W*a.D>.384)frame(b,a.X,a.Z,a.W,a.D,'#56493558')
    }
    for(const f of site.stairs){
      if(f.low||f.flight.broken)continue
      const {p,lane,width,run}=f
      for(let j=0;j<8;j++){
        const v=run*(j/8-.431)
        const [a,,z]=p.toWorld(lane-width*.417,0,v),[A,,Z]=p.toWorld(lane+width*.417,0,v)
        path(b,[[X(a),Y(z)],[X(A),Y(Z)]],1.941,'#3f4b3bbb')
      }
    }
    b.restore()
    for(let j=0;j<3648;j++){
      const a=rand()*W,y=top+rand()*(bottom-top)
      b.fillStyle=j%2?'#7b5a2f13':'#fff7de2b'
      b.fillRect(a,y,.51+rand()**3*2.671,.914+rand()*.512)
    }
    b.restore()
    // A scale in game metres: district extents differ per operation.
    const u=52,y=bottom-22,L=5*scale
    b.fillStyle='#eadebff0';b.fillRect(u-12,y-21,L+94,38)
    path(b,[[u,y-6],[u,y+3],[u+L,y+3],[u+L,y-6]],2.638,ink)
    text(b,'5 米',u+L+13,y-2,20,ink,'left',630)
    b.fillStyle=navy;b.fillRect(0,0,W,top)
    b.fillRect(0,bottom,W,H-bottom)
    b.strokeStyle='#e1bc79a9';b.lineWidth=1.36;b.strokeRect(12,12,W-24,H-24)
    b.strokeStyle='#675338bc';b.lineWidth=1.535;b.strokeRect(18,top,W-36,bottom-top)
    text(b,'阵 地 略 图',41,51,24,'#eac890','left',560)
    path(b,[[205,29],[205,71]],1.63,'#ead5a788')
    text(b,cut(zone,17),231,51,32,'#f9efd6','left',640,565)
    const A=863
    b.save();b.translate(A,49);b.rotate(north*PI/180);b.translate(-A,-49)
    path(b,[[A,25],[A-14,68],[A,58],[A+14,68]],1.36,'#ecd6ad',true,'#ebd4ac')
    path(b,[[A,26],[A,58],[A+14,68]],0,null,true,'#a88e5c')
    b.restore()
    text(b,'北',A+42,51,22,'#f6e3bd','center',660)
  }
  function draw(d){
    if(site.damage.revision!==revision){redraw();revision=site.damage.revision}
    const {player,spot,goal,trip,from}=d,c=ctx
    c.setTransform(1,0,0,1,0,0);c.drawImage(back,0,0)
    c.setTransform(ratio,0,0,ratio,0,0);c.lineJoin=c.lineCap='round'
    const px=X(from.x),pz=Y(from.z),gx=X(goal.x),gz=Y(goal.z)
    const tone=spot?'#9c4724':rust
    const avoid=[]
    const block=(x,y,w,h)=>avoid.push([x,y,w*.5,h*.5])
    const free=(x,y,w,h)=>x>w*.5+24&&x<W-w*.5-24&&y>top+h*.5+5&&y<bottom-h*.5-5&&
      !avoid.some(([a,b,u,v])=>abs(x-a)<w*.5+u+2&&abs(y-b)<h*.5+v+3)
    block(px,pz,52,57);block(gx,gz,41,46);block(91+scale*2.5,bottom-20,118+5*scale,50)
    c.save()
    c.beginPath();c.rect(18,top,W-36,bottom-top);c.clip()
    if(spot?.p){
      const p=spot.p
      frame(c,p.x,p.z,p.hx*2,p.hz*2,'#ce704632')
      c.lineWidth=4.547;c.strokeStyle=tone
      c.strokeRect(X(p.x-p.hx),Y(p.z-p.hz),p.hx*2*scale,2*p.hz*scale)
    }
    if(trip&&trip.length>.731){
      const line=[[px,pz],...trip.points.map(coord)]
      path(c,line,7.69,'#f3e6c8db')
      c.setLineDash([8.6,8.283]);path(c,line,4.25,tone);c.setLineDash([])
    }
    const stock=X(4),point=Y(9)
    if(d.armed&&area.allowed19(4,9)&&place!=='infirmary24'){
      block(stock,point,34,32)
      c.fillStyle=d.stock?'#715a27':'#968671'
      c.fillRect(stock-15,point-14,30,27)
      text(c,'弹',stock,point,20,'#fff0d0','center',670)
    }
    // Place the requested location first, then neighbouring house names.
    // Suppress a label when it would cover another mark.
    let labels=0
    const cover=(p,highlight)=>{
      const title=cut(p.label,7),x=X(p.x),y=Y(p.z)
      const size=highlight?24:21
      c.font='600 '+size+'px '+family
      const bw=c.measureText(title).width+12,H=size+6
      const offsets=[[0,0],[0,-H*.76],[0,H*.76],[p.x<0?-.287*bw:.287*bw,0]]
      for(const [dx,dy]of offsets){
        const a=x+dx,b=y+dy
        if(!free(a,b,bw,H))continue
        block(a,b,bw,H)
        c.fillStyle=highlight?tone:'#e5d8bdef';c.fillRect(a-bw*.5,b-H*.5,bw,H)
        text(c,title,a,b+1,size,highlight?'#fff5db':'#35382e','center',620)
        labels++
        break
      }
    }
    if(spot?.p)cover(spot.p,true)
    for(const p of plots)if(p!==spot?.p)cover(p,false)
    if(site.van28){
      const a=site.van28
      if(free(X(a.x),Y(a.z),51,29))text(c,'棚车',X(a.x),Y(a.z),22,ink,'center',640)
    }
    if(site.tram27){
      const a=site.tram27
      if(free(X(a.x),Y(a.z),51,29))text(c,'电车',X(a.x),Y(a.z),22,ink,'center',640)
    }
    const h=18.121
    path(c,[[gx,gz-h],[gx+h,gz],[gx,gz+h],[gx-h,gz]],3.5,'#fff3d9',true,tone)
    disc(c,gx,gz,4.08,'#fff3d9')
    c.save();c.translate(px,pz);c.rotate(-player.yaw)
    disc(c,0,0,24,'#1c59542e')
    path(c,[[0,-23],[-14,15],[0,9],[14,15]],3.6,'#fff3d9',true,teal)
    c.restore();c.restore()
    const label=cut(d.label,16)
    const available=d.busy||(d.passive?'M 标记入口':'交火中')
    const where=d.selected>=0?'地点 '+(d.selected+1)+' / '+d.count:d.color==='letter'?'拾得手记':d.color==='errand'?'街坊托付':'当前任务'
    const m=trip?(trip.length<.653?'已到达':ceil(trip.length)+' 米'):'通路待确认'
    text(c,where,40,822,23,'#e8bf80','left',550,192)
    text(c,label,235,822,28,'#fcf3dd','left',650,484)
    text(c,m,W-42,822,23,trip?'#eed8b7':'#f0b585','right',560,160)
    path(c,[[39,852],[W-39,852]],1.68,'#d0b2786b')
    text(c,'▲ 我方位置　◆ 目的地　弹 补给',39,888,21,'#ccded4','left',510,428)
    text(c,'[   ] 切换地点　'+(d.pinned?'M 返回任务':spot?available:'松开 Tab 收起'),W-38,888,21,'#f5d7a2','right',540,436)
    canvas.setAttribute('aria-label',zone+'，'+where+'，'+label+'，'+m)
    canvas.dataset.labels=String(labels)
  }
  return {draw}
}
