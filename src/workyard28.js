import * as T from '../vendor/three.module.js'
import {tileRoof28} from './roofing28.js'
const {abs,sin,cos,PI,ceil,round,hypot,min,max}=Math,H=PI*.5
const colors=[0x765131,0x745133,0x946b47,0x7e5837,0x68452c,0x765335]
export function workyard28(ctx){
  const {site,p,rad,U,V,box,draw,element,rod,furniture,attach,sign}=ctx
  const mill=p.trade==='runner',rail=p.trade==='permanent'
  const boat=p.trade==='shipyard'
  const eaves=p.h-(mill?1.474:1.366)
  const wood=mill?0x694832:boat?0x795438:0x66503c,paint=mill?0x5b4030:boat?0x734438:0x3a5a52,iron=0x796b57
  const dx=U-.173,dz=V-.186
  p.material='oak';p.wood=wood;p.tint=wood;p.region27='depot';p.use=mill?'stores':'repair'
  function column(x,z,side){
    // The foot and collar are part of the same load as the shaft.
    const q=element('panel',x,eaves*.5,z,.257,eaves,.259,'oak',wood,
      {bearing:true,wallType:'post',strength:.833,invisible:true,side,axis:abs(z)<.45?1:0})
    p.panels.push(q);p.bearings.push(q)
    const w=.154
    draw('tube','oak',x,eaves*.514,z,w*.838,eaves*.947,w*.838,paint,q)
    for(const [h,W,H] of [[.103,.388,.194],[.231,.357,.069],[.291,.301,.053]]){
      box('slate',x,h,z,W,H,W,0x97896d,q)
    }
    for(const h of [.36,eaves-.36,eaves-.288]){
      draw('tube','zinc',x,h,z,w*.867,.041,w*.867,iron,q)
      box('steel',x,h,z+.121,.067,.044,.022,iron,q)
    }
    for(const s of [-1,1]){
      const dir=abs(x)>.05?-Math.sign(x):s
      const v=abs(z)>.06?-Math.sign(z):s
      if(s===1||abs(x)<.05)rod(q,[x,eaves-.773,z],[x+dir*.651,eaves-.149,z],.094,'oak',wood)
      if(s===1||abs(z)<.06)rod(q,[x,eaves-.751,z],[x,eaves-.148,z+v*.671],.088,'oak',wood)
    }
    box('oak',x,eaves-.238,z,.48,.131,.371,wood,q)
    return q
  }
  function portal(axis,side,u,width,door,lo=0){
    const gate={p,axis,side,dx:axis?side:0,dz:axis?0:side,x:p.x+(axis?side*dx:u),z:p.z+(axis?u:side*dz),
      low:lo,high:eaves-.164,width,door,level:0,y:(lo+eaves-.164)*.5}
    if(door)p.doors.push(gate)
    p.apertures.push(gate);site.portals.push(gate)
  }
  for(const side of [-1,1]){
    for(const z of [-dz,0,dz])column(side*dx,z,Math.sign(z||side))
    const railSide=element('beam',dx*side,eaves-.109,0,.243,.218,p.d+.191,'oak',wood,{axis:1,side,strength:1.133})
    for(let j=0;j<2;j++){
      const z=(j-.5)*dz
      const solid=side<0&&mill&&j===0||(rail||boat)&&j===1&&side>0
      if(solid){
        const h=eaves-.456
        const partition=element('panel',dx*side,h*.5,z,.085,h,dz-.267,'oak',wood,{axis:1,side,invisible:true,wallType:'partition',strength:.465})
        p.panels.push(partition)
        const n=ceil((dz-.28)/.184),step=(dz-.267)/n
        for(let k=0;k<n;k++){
          const u=z+(k-n*.5+.5)*step
          const Y=h-.125*rad()**3
          box('oak',dx*side,Y*.5,u,.081,Y,step-.005,colors[k%6],partition,rad()*.012)
        }
        for(const h of [.291,1.66,eaves-.647])box('oak',side*(dx+.071),h,z,.068,.148,dz,wood,partition)
        rod(partition,[side*(dx+.119),.343,z-dz*.47],[side*(dx+.119),1.641,z+dz*.475],.091,'oak',wood)
      }
      // Slight allowance for views through board splits and under beams.
      portal(1,side,z,dz+.38,false)
      if(!solid){
        const u=mill?(side<0?2.056:j===0?-1.368:2.017):boat?z*1.21:z
        const door={p,axis:1,side,dx:side,dz:0,x:p.x+side*dx,z:p.z+u,low:0,high:eaves-.198,
          width:mill?1.069:1.653,door:true,level:0,y:(eaves-.198)*.5}
        p.doors.push(door);p.apertures.push(door);site.portals.push(door)
      }
    }
    const beam=element('beam',0,eaves-.127,side*dz,p.w+.063,.239,.234,'oak',paint,{strength:1.12,axis:0,side})
    for(const x of [-dx,dx]){
      box('zinc',x,eaves-.134,side*dz,.112,.269,.258,iron,beam)
      for(const j of [-1,1])box('steel',x,eaves-.137+j*.066,side*(dz+.143),.041,.033,.026,0x655447,beam)
    }
    sign(beam,p.name,0,eaves-.46,side*(dz+.168),side>0?0:PI,1.399,.382)
    for(const x of [-.463,.463])box('zinc',x,eaves-.213,side*(dz+.146),.063,.158,.067,iron,beam)
    portal(0,side,0,p.w+.078,true)
    if(mill&&side===1){
      attach(beam,'gold28',-1.901,eaves-.268,side*(dz+.163),0,.925)
      for(const X of [-1.916,1.916]){
        draw('tube','oak',X,eaves-.234,dz+.154,.036,1.799,.039,wood,beam,0,0,H)
      }
      attach(beam,'gold28',1.908,eaves-.267,dz+.169,0,.843,0xffce9f)
    }
  }
  box('floor',0,.002,0,p.w,.064,p.d,rail?0x928276:0xb3946c,null)
  tileRoof28(ctx,{eaves,wood,wall:.179,cap:.181,over:.463,n:boat?6:p.w>8?4:3,paint:mill?0x706856:0x635c57,ends:false,beams:boat?[-dx,-.46*dx,0,.46*dx,dx]:[-dx,0,dx]})
  const q=element('lamp',0,eaves-.582,0,.176,.254,.171,'zinc',iron,{invisible:true,ray:true,strength:.163})
  rod(q,[0,eaves-.192,0],[0,eaves-.482,0],.012,'wire',0x7a604c,true)
  draw('conic','zinc',0,eaves-.535,0,.161,.133,.163,paint,q)
  draw('round','shine',0,eaves-.61,0,.048,.075,.048,0xe0bf76,q)
  site.lamps.push({part:q,p,level:0,x:p.x,y:eaves-.682,z:p.z,power:.774})
  if(mill){
    furniture('runner28',-1.49,.063,H,.958,0xffffff,'slate',2.428)
    furniture('rakes28',1.982,.423,-H,.934)
    furniture('shock28',1.703,-2.945,.043,.715)
    furniture('pickles28',1.777,3.067,PI,.883)
    furniture('fuel28',-1.881,-2.931,.04,.86)
  }else if(rail){
    furniture('drivers28',-1.94,-1.761,0,.984,0xf7ebd1,'steel',1.993)
    furniture('fitter28',3.785,1.383,-H,1)
    furniture('sleeper27',-2.114,1.742,0,.788)
    furniture('railbox28',2.359,-1.927,.036)
  }else if(boat){
    const f=furniture('mould28',-3.583,.112,H)
    furniture('caulk28',3.953,-2.717,0)
    furniture('fuel28',1.634,-2.81,.054,.819)
    furniture('traps28',1.795,2.575,PI-.121)
    furniture('marline27',4.731,2.683,0,.906)
    furniture('fishrack27',6.362,1.963,-H,.821)
    furniture('reelcart28',5.587,-.233,.613,.94)
    const q=element('beam',-3.73,2.928,.136,6.581,.216,.166,'oak',wood,{axis:0,side:1,strength:.861})
    for(const x of [-5.514,-1.681]){
      box('steel',x,2.95,.137,.112,.286,.227,iron,q)
      rod(q,[x,2.91,.106],[x,2.23,.106],.016,'oak',0xbb954d)
      rod(q,[x+.162,2.91,.118],[x+.162,2.23,.118],.016,'oak',0x927045)
      for(const s of [-1,1]){
        draw('tube','oak',x+.081,2.222,.113+.059*s,.118,.048,.116,wood,q,H)
        draw('tube','steel',x+.081,2.222,.113+.084*s,.026,.032,.026,iron,q,H)
      }
      draw('rim','zinc',x+.081,2.018,.113,.097,.164,.126,0x987558,q)
      rod(q,[x+.081,2.142,.113],[x+.081,2.065,.113],.021,'steel',iron)
    }
  }
}
