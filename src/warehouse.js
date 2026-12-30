import * as T from '../vendor/three.module.js';
import {texture,palette,batches,rng,gradient} from './materials.js';
import {details} from './props.js';
import {dressDesk} from './desk.js';
import {fortifications} from './fortifications.js';
import {buildCreek} from './creek.js';
import {dressCargo} from './cargo.js';
import {weathering} from './weathering.js';
import {gantry} from './gantry.js';
import {breakage,paperTrail} from './aftershock.js';
import {scars} from './scars.js';
import {interiorPhysics} from './interior08.js';
import {receiving} from './hall12.js';
const pi=Math.PI;
function paint(text,bg,fg,sz=122){
  const map=texture(512,192,(p,w,h)=>{
    if(bg){p.fillStyle=bg;p.fillRect(0,0,w,h);p.lineWidth=5;p.strokeStyle=fg;p.strokeRect(9,9,w-18,h-18)}
    p.textAlign='center';p.textBaseline='middle';p.font='900 '+sz+'px FangSong, SimSun, serif';
    p.fillStyle=fg;p.fillText(text,256,101,477);
    p.globalCompositeOperation='destination-out';
    const rand=rng(238);
    for(let i=0;i<3800;i++){p.fillStyle='rgba(4,4,4,'+rand()*.86+')';p.fillRect(rand()*w,rand()*h,rand()*6,rand()*4)}
  },false);
  return new T.MeshLambertMaterial({map,transparent:true,depthWrite:false,side:T.DoubleSide})
}
export function warehouse(scene,register){
  const rand=rng(19371027),m=palette(),{box,put,tube,flat,finish}=batches(scene);
  const physics=interiorPhysics(scene,register,m),block=physics.register
  const shell=physics.structure
  scene.userData.interiorDamage=physics
  const {wall,floor,wood,jute,green,brick,metal,rust,gold,ao,plaster}=m;
  const props=details(scene,m,put);
  const label=paint('四 行 倉 庫',null,'#271f19'), arrow=paint('↑  怕  濕  ↑',null,'#2d2016'),
    ammoLabel=paint('彈 藥',null,'#ffebb9'),band=paint('第 二 層','#2a302b','#f3dfbc');
  const shades=[0xffefd0,0xe1cfbd,0xfff9ed,0xcdbda9,0xb7a794];
  const tint=()=>shades[Math.floor(rand()*5)];
  function aoShadow(x,z,w,d,y=.008){flat(ao,x,y,z,w,d,-pi/2)}
  function sack(x,y,z,w=.96,angle=0,h=.25){
    return props.sack(x,y,z,w*1.025,h*1.13,(rand()-.5)*.16,angle+(rand()-.5)*.15,(rand()-.5)*.093,tint())
  }
  function pile(x,z,n,layers){
    const s=shell.zone('bag',block(x,z,n*.9+.25,.57,layers*.22))
    const old=[]
    for(let i=0;i<layers;i++)for(let k=0;k<n;k++){
      const xx=x+(k-(n-1)*.5)*.9+(i%2)*.22,y=.12+i*.218,zz=z+.065*rand()
      const apply=sack(xx,y,zz,.96)
      const u=shell.bag(s,xx,y,zz,.866,.218,.46,apply,i)
      if(i>=layers-2)old.push(u)
    }
    physics.legacyBags(s,old)
    aoShadow(x,z,n*1.5,1.5)
  }
  // Slats are separate bodies from construction onward. Corner braces are
  // attached to their boards; the stencil is lost when the lid splits.
  function packingCase(x,z,w,h,d,base){
    const site=physics.site('timber',block(x,z,w+.08,d+.1,h+base,base))
    const y=base+h*.5
    const piece=(x,y,z,w,h,d,rz=0)=>{
      const unit=physics.part(site,x,y,z,w,h,d,Math.max(.72,w*h*d*260),0,0,rz)
      physics.mesh(unit,wood,x,y,z,w,h,d,0,0,rz,tint())
      return unit
    }
    for(const f of [-1,1]){
      for(let j=0;j<4;j++){
        const yy=base+.061+(j+.5)*(h-.122)/4
        piece(x,yy,z+f*(d/2-.031),w,(h-.122)/4-.005,.062)
        piece(x+f*(w/2-.031),yy,z,.062,(h-.122)/4-.005,d-.13)
      }
      const lid=piece(x,y+f*(h/2-.03),z,w,.06,d)
      for(const k of [-1,1]){
        const rail=piece(x+k*(w/2-.094),y,z+f*(d/2+.023),.125,h,.046)
        for(let j=0;j<3;j++)physics.mesh(rail,metal,x+k*(w/2-.094),base+.082+j*(h-.164)/2,z+f*(d/2+.049),.016,.016,.006)
        physics.mesh(lid,metal,x+k*w*.29,y+f*(h/2+.007),z,.044,.016,d+.01)
      }
      const brace=piece(x,y,z+f*(d/2+.037),Math.hypot(h-.25,w-.35),.105,.05,Math.atan2(h-.25,w-.35))
      physics.mesh(brace,rand()>.5?label:arrow,x,y,z+f*(d/2+.066),w*.55,h*.45,1,0,f>0?0:pi,0,0xffffff,true,true)
    }
    return site
  }
  function crate(x,z,w,h,d,base=0,supply=false){
    const mat=supply?green:wood,y=base+h/2;
    if(!base)aoShadow(x,z,w*2.1,d*2.1);
    box(mat,x,y,z,w-.028,h-.035,d-.026,0,0,0,0x514637);
    for(let i=0;i<4;i++)box(mat,x,base+(i+.5)*h/4,z,w,h/4-.006,d,0,0,0,tint());
    for(const f of [-1,1]){
      for(const k of [-1,1]){
        box(mat,x+k*(w/2-.094),y,z+f*(d/2+.023),.125,h,.046,0,0,0,tint());
        box(mat,x,y+k*(h/2-.075),z+f*(d/2+.025),w-.08,.099,.05,0,0,0,tint());
        box(mat,x+f*(w/2+.02),y,z+k*(d/2-.065),.048,h,.12,0,0,0,tint());
        box(metal,x+k*w*.29,base+h+.01,z,.044,.02,d+.02);
        if(supply)box(metal,x+k*w*.29,y,z+f*(d/2+.053),.043,h,.015)
      }
      if(!supply)box(mat,x,y,z+f*(d/2+.034),Math.hypot(h-.25,w-.3),.105,.044,0,0,Math.atan2(h-.25,w-.3),tint());
      const sign=supply?ammoLabel:rand()>.5?label:arrow;
      flat(sign,x,y,z+f*(d/2+.06),w*.55,h*.45,0,f>0?0:pi);
    }
    block(x,z,w+.08,d+.1,h+base);
  }
  // Multiple slabs keep detail crisp and allow the sun to pick up the mortar.
  for(let ix=0;ix<5;ix++)for(let iz=0;iz<3;iz++){
    // The southern bay ends at the wall, halfway through the third slab.
    const depth=iz===2?4:8,z=iz*8+depth*.5
    box(floor,ix*8-16,-.133,z,8,.26,depth,0,0,0,rand()>.35?0xffffff:0xecebe8);
    // A thin continuous walking deck sits above the segmented underside.
    box(wall,ix*8-16,4.455,z,8,.19,depth,0,0,0,0x675f56)
  }
  for(let x=-20;x<=20;x+=8){
    for(const [z,d] of [[2.245,4.49],[8,4.98],[14,4.98],[18.755,2.49]])shell.beam(x,z,d,true)
    for(let z of [5,11,17]){
      shell.column(x,z)
      box(wall,x,.1,z,.89,.2,.89,0,0,0,0x9a9180);
      aoShadow(x,z,3.25,3.25);
      if(Math.abs(x)===4&&z===5)flat(band,x,2.05,z+.35,.62,.25);
    }
  }
  const openings=[-16,-8,0,8,16];
  const braces=[]
  function braceBox(material,x,y,z,w,h,d,rx=0,ry=0,rz=0,color){
    if(material!==wood||h<1.4||Math.abs(z-.46)>.1){
      if(material===metal&&w===.093&&h===.095&&braces.length){
        physics.mesh(braces[braces.length-1],material,x,y,z,w,h,d,rx,ry,rz,color)
      }else box(material,x,y,z,w,h,d,rx,ry,rz,color)
      return
    }
    const b=physics.broad(),s=physics.site('window',b)
    const u=physics.part(s,x,y,z,w,h,d,4,rx,ry,rz)
    b.disabled=false;b.copy(u.bounds);s.initial.copy(u.bounds)
    physics.mesh(u,wood,x,y,z,w,h,d,rx,ry,rz,color)
    braces.push(u)
  }
  fortifications(scene,m,{box:braceBox,put,tube,flat},openings)
  for(const z of [0,20]){
    const side=z===0?1:-1;
    for(let x=-20;x<=20;x+=8){
      const w=z===0?2.35:3.2;
      if(z===0){shell.pier(x,w,tint());continue}
      box(plaster,x,2.1,z,w,4.2,.55,0,0,0,tint());
      block(x,z,w,.55,4.2);
    }
    for(const x of openings){
      const w=z===0?5.65:4.8;
      if(z===20&&Math.abs(x)!==8){
        // The old southern boundary is the partition between the two bays.
        // Goods move through three open arches into the rear store.
        box(wall,x,3.61,z,w,1.21,.56)
        block(x,z,w,.56,4.18,3.01)
        for(const s of [-1,1]){
          box(metal,x,3.067,z+s*.306,w+.26,.198,.075)
          for(let k=-5;k<=5;k++)tube(rust,x+k*.393,3.068,z+s*.354,.022,.027,.022,pi/2)
        }
        continue
      }
      const lower=z===0?shell.frame(x,w):null
      if(z!==0){
        box(brick,x,.302,z,w,.615,.53,0,0,0,0x968a7e)
        box(wall,x,3.62,z,w,1.26,.53)
        box(wall,x,.63,z,w+.18,.13,.78,0,0,0,0xc7bca9)
        box(wall,x,3.01,z,w+.12,.25,.68)
        block(x,z,w,.54,1.1)
        block(x,z,w,.62,4.18,2.87)
      }
      for(let k=0;k<2;k++) for(let i=0;i<Math.floor(w);i++){
        const wx=x+(i-(Math.floor(w)-1)/2)*1.045+(k===1?-.15:.03)
        const wz=z+(.08+.05*rand())*side,wy=.792+k*.205
        const draw=sack(wx,wy,wz,1.09,0,.235)
        if(lower)shell.bag(lower,wx,wy,wz,1.02,.202,.46,draw,k)
      }
      for(const sign of [-1,1]){
        const xx=x+sign*(w/2-.12);
        const b=physics.broad(),edge=physics.site('masonry',b)
        b.disabled=false;b.makeEmpty()
        for(let j=0;j<10;j++){
          const yy=1.01+.19*j,w=.24+rand()*.32,angle=rand()*.085,col=tint()
          if(j<3){box(brick,xx,yy,z,w,.186,.52,0,0,angle,col);continue}
          const u=physics.part(edge,xx,yy,z,w,.183,.48,6,0,0,angle)
          b.union(u.bounds);physics.mesh(u,brick,xx,yy,z,w,.186,.52,0,0,angle,col)
        }
        edge.initial.copy(b)
        box(metal,xx-sign*.23,1.98,z-.16,.046,1.8,.07);
        if(z===0){
          const jamb=shell.zone('bag',block(xx-sign*.24,z,.83,.55,2.62,1.096),true)
          jamb.support=lower
          for(let k=0;k<6;k++){
            const X=xx-sign*(.26+.053*Math.sin(k*3.4+x)),Y=1.21+k*.222,Z=z+.11+rand()*.066
            const draw=sack(X,Y,Z,.87+rand()*.09,(rand()-.5)*.34)
            shell.bag(jamb,X,Y,Z,.829,.219,.44,draw,k)
          }
        }else for(const k of [-1,1])box(metal,x+k*1.64,1.97,z,.036,1.82,.05)
      }
      if(z===0||Math.abs(x)===8){
        box(metal,x,2.57,z-.14,w,.054,.06);
        for(let k=0;k<5;k++)box(metal,x+(k-2)*.86,2.72,z-.14,.041,.33,.056);
      }
      aoShadow(x,z,w*2,2.2);
    }
  }
  for(const x of [-20,20])for(let z=2;z<20;z+=4){
    if(z===14||z===2){
      box(brick,x,3.54,z,.53,1.342,4)
      block(x,z,.53,4,4.24,2.87)
      for(const s of [-1,1])box(metal,x+.31*s,2.94,z,.11,.158,4)
      continue
    }
    box(z===10?brick:plaster,x,2.1,z,.53,4.2,4);
    box(wall,x,.45,z,.6,.91,4,0,0,0,0x777667)
    block(x,z,.57,4,4.2)
  }
  for(const z of [5,11,17]){
    for(let x=-16;x<=16;x+=8)shell.beam(x,z,6.98,false)
    for(const d of [0,.14])tube(d?rust:metal,0,3.64,z-.55+d,.045,40,.045,0,0,pi/2)
  }
  const gates=new Map()
  for(const x of [-19.67,19.67])gates.set(Math.sign(x),physics.site('shutter',block(x,10.07,.52,3.2,3.38),1.184))
  let rib=null
  function gateBox(mat,x,y,z,w,h,d,rx=0,ry=0,rz=0,c){
    if(Math.abs(x)>19&&z===10.07&&y>1.2&&d===2.868){
      const site=gates.get(Math.sign(x))
      if(!rib||rib.s!==site||y-rib.p.y>.17)rib=physics.part(site,x,y+.0585,z,.079,.228,2.85,9)
      physics.mesh(rib,mat,x,y,z,w,h,d,rx,ry,rz,c)
    }else if(rib&&Math.abs(x)>19&&z===10.07&&y>1.2&&d===2.856)physics.mesh(rib,mat,x,y,z,w,h,d,rx,ry,rz,c)
    else box(mat,x,y,z,w,h,d,rx,ry,rz,c)
  }
  const steelwork=gantry(scene,m,{box:gateBox,put,flat,tube})
  const glass=breakage(scene,openings,{box},metal)
  const papers=paperTrail(scene,{put})
  scene.userData.windowGlass=glass
  const marks=scars(scene,m)
  scene.userData.woundSurface=marks.hit
  scene.userData.resetRoom=()=>{glass.reset();papers.reset();marks.reset();steelwork.reset()}
  scene.userData.shock=(p,w)=>{steelwork.shock();glass.blast(p,w);papers.blast(p,w)}
  const stocks=[[-17.8,6,3],[-15.7,6,1],[-10.5,8,2],[-9,8,2],[-7.5,8,1],[-5.95,8,1],[7.1,7.7,2],[8.7,7.7,2],[10.3,7.7,1],[16.2,5,1],[18,5,3],
    [-18.6,13,3],[-17,13,2],[-15.4,13,1],[-14.2,16.5,2],[-10,16.7,2],[-8.35,16.7,3],[-6.75,16.7,2],
    [-2.5,13.5,2],[-.9,13.5,2],[.7,13.5,1],[6.3,12,2],[7.9,12,1],[9.5,12,2],[15,14,2],[16.6,14,3],[18.3,14,2]];
  const cargo=dressCargo(scene,block,m,stocks,physics)
  const wear=weathering(m,stocks)
  for(const [x,z,n] of stocks){
    if(cargo.replaced.has(x))continue
    // The two stacks carrying lit lanterns keep their fixed supports.
    if(x===-9||x===6.3){
      for(let i=0;i<n;i++)crate(x,z,1.49-i*.029,1.02,1.32,i*1.024)
    }else{
      let below
      for(let i=0;i<n;i++){
        const now=packingCase(x,z,1.49-i*.029,1.02,1.32,i*1.024)
        if(below)below.above=now
        below=now
      }
    }
  }
  pile(12.8,7.6,3,4);pile(-15.4,9,3,4);pile(-8.2,12.7,4,5);pile(6,16,3,6);pile(16,9.5,3,5);
  pile(-17.6,1.45,2,3);pile(11.7,1.21,2,4);pile(-4,1.25,2,4);
  // The resupply point, field desk and rows of loose rounds.
  crate(1.75,5.8,1.65,.72,1.06);
  props.place('case',1.75,.73,5.8);
  block(1.75,5.8,1.19,.76,1.14);
  block(1.75,5.39,1.19,.14,1.84,1.14);
  flat(ammoLabel,1.75,.939,6.186,.49,.18);
  const deskX=10,deskZ=17.05;
  box(wood,deskX,.84,deskZ,2.5,.11,1.14);
  block(deskX,deskZ,2.5,1.14,.9);
  for(let a of [-1,1])for(let b of [-1,1])box(wood,deskX+a*1.1,.43,deskZ+b*.45,.106,.82,.106);
  dressDesk(scene);
  const lampSpots=[[2.469,.722,6.09],[9.18,.9,17.36],[-9,2.05,8.2],[-14.6,.01,2.7],[6.3,2.05,12],[-6.25,.01,2.67],[-13.56,.93,16.25]];
  props.place('lantern',-13.03,.026,13.53,.947)
  for(const [x,y,z] of lampSpots){
    props.place('lantern',x,y,z,1.11);
  }
  for(let k=0;k<310;k++){
    const x=rand()*39-19.5,z=.46+Math.pow(rand(),2)*18.5,s=rand()**3*.16+.02;
    box(k%5===0?brick:wall,x,.015,z,s,s*.45,s*.72,rand()*.63,rand()*pi,rand()*.4,tint());
    if(k%4===0)aoShadow(x,z,s*2.4,s*1.65);
    if(k%9===0)tube(gold,x,.014,z,.008,.06,.008,pi/2,0,rand()*pi)
  }
  // Ballast between the rear treatment area and both north-west approaches.
  // The timber shoring, the fill and its short return share one solid profile.
  // The canvas screens on the cots remain visually separate and stop no fire.
  function wardWall(x,z,n,side=false){
    const dir=side?pi*.5:0
    const len=n*.92
    const solid=block(x,z,side?.65:len,side?len:.65,1.71)
    solid.ward=true
    box(wood,x,.839,z,len,1.678,.145,0,dir,0,0x5a4839)
    for(let j=0;j<8;j++)for(let k=0;k<n;k++){
      const a=(k+.5-.5*n)*.92+(j%2?.041:-.041)
      sack(x+(side?0:a),.108+j*.216,z+(side?a:0),.979,dir,.224)
    }
    for(const sign of [-1,1]){
      for(let j=0;j<=n;j++){
        const a=(j-n*.5)*.9
        const X=x+(side?.274*sign:a),Z=z+(side?a:.274*sign)
        box(wood,X,.87,Z,.091,1.74,.077,0,dir,0,0xb29777)
        for(const y of [.25,1.49])box(rust,X,y,Z,.106,.074,.092,0,dir)
      }
      for(const y of [.25,1.49])box(wood,x+(side?.319*sign:0),y,z+(side?0:.319*sign),len,.117,.04,0,dir,0,0x926d50)
    }
    aoShadow(x,z,side?1.6:len+.6,side?len+.6:1.64)
  }
  wardWall(-13.9,12.14,5)
  wardWall(-11.80,13.37,2,true)
  physics.sealFront()
  const backLights=receiving(scene,physics,m,props,packingCase,marks.index)
  props.update(new T.Vector3(0,1.62,9.6),'auto')
  const creek=buildCreek(scene)
  physics.finish()
  const firstStatic=scene.children.length
  finish(marks.index);
  shell.decorate(scene.children.slice(firstStatic))
  const wearGroups=scene.children.slice(firstStatic).filter(o=>o.material?.userData.scar13||o.geometry?.userData.chips13)
  let pristine
  scene.userData.wear13=initial=>{
    if(pristine===initial)return
    pristine=initial
    for(const o of wearGroups)o.visible=!initial
    scene.userData.glazing13(initial)
  }
  // Local lantern pools, and dusty raking daylight through the embrasures.
  const lamps=[],glow=gradient([[0,'#ffebbd'],[.12,'#ffaf52a0'],[.42,'#f38a332c'],[1,'#dc6b1f00']]);
  for(const [x,y,z] of lampSpots){
    const l=new T.PointLight(0xff9b4e,9,6,1.65);l.position.set(x,y+.24,z+.26);
    const flare=new T.Sprite(new T.SpriteMaterial({map:glow,transparent:true,opacity:.68,blending:T.AdditiveBlending,depthWrite:false}));
    flare.position.set(x,y+.173,z);flare.scale.setScalar(1.02);scene.add(flare,l);
    lamps.push(l)
  }
  let clock=0
  return (t,night,cam,quality,renderer,camera)=>{
    const dt=Math.min(.067,Math.max(0,t-clock));clock=t
    if(camera)glass.update(dt,camera)
    papers.update(dt,t,camera)
    wear(night);steelwork(t,night)
    cargo(t,night,cam,quality)
    creek(t,night,cam,quality,renderer,camera)
    if(renderer)props.update(cam,quality,camera);
    lamps.forEach((l,i)=>{l.intensity=(night?19:8.4)*(i===1||i===6?.73:1)*(1+.045*Math.sin(t*21+i)+.052*Math.sin(t*12.2-i))})
    for(const l of backLights)l.intensity=night?13.6:10.3
  }
}

