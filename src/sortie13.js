import * as T from '../vendor/three.module.js'
import {facade13,fightingBay} from './sortie13_facade.js'
import {streetNavigation} from './sortie13_nav.js'

const P=Math.PI
const dark=0x302a21,iron=0x504a3e,hemp=[0xa59678,0xb2a585,0x8e856c,0x9b957b,0xc5b797]
const fired=[0xa7826d,0xbe9378,0x927960,0xb18d75]

function entrances(k){
  const {box,tube,put,beam,flat,sign,sand,wire,m,block,r,pick}=k
  // Rolled steel track, pulley trolleys and corrugated sliding leaves.
  // The threshold is flush with both the depot floor and the street.
  box(m.wall,0,3.668,0,5.139,.997,.627)
  box(m.wall,0,3.134,-.058,5.402,.207,.832,0,0,0,0x9e9586)
  block(0,0,5.26,.78,4.15,3.021)
  box(m.iron,0,-.023,-.046,3.768,.051,.807,0,0,0,0x897452)
  for(const x of [-.36,.28])box(m.iron,0,.007,x,3.778,.015,.051,0,0,0,dark)
  for(const s of [-1,1]){
    box(m.wall,2.196*s,1.557,0,.717,3.113,.69,0,0,0,0xb8aa99)
    box(m.iron,1.856*s,1.536,-.071,.116,3.072,.761,0,0,0,iron)
    block(2.191*s,0,.769,.805,3.198)
    const X=s*2.93
    box(m.iron,X,1.468,-.466,2.208,2.938,.097,0,0,0,0x454640)
    for(let j=0;j<16;j++){
      const x=X+(j-7.5)*.135
      box(m.iron,x,1.48,-.534,.076,2.824,.076,0,0,0,j%3?0x605e4d:0x726b55)
      for(const y of [.117,1.43,2.786])tube(m.rust,x,y,-.604,.013,.033,.013,P/2)
    }
    for(const y of [.114,1.431,2.785])box(m.iron,X,y,-.575,2.261,.106,.051,0,0,0,0x504933)
    for(const x of [X-.827,X+.827]){
      box(m.iron,x,2.949,-.542,.103,.358,.126,0,0,0,dark)
      tube(m.iron,x,3.073,-.58,.108,.137,.108,P/2,0,0,0x545143)
      tube(m.iron,x,3.073,-.658,.034,.061,.034,P/2,0,0,0x85714f)
    }
    tube(m.rust,s*2.136,1.144,-.691,.018,.319,.018)
    for(const y of [1.003,1.296])tube(m.rust,s*2.136,y,-.627,.018,.147,.018,P/2)
    block(X,-.534,2.238,.178,2.999,0,'metal')
    for(let i=0;i<10;i++){
      const z=.485+r(-.12,.081),x=s*r(1.87,2.41)
      tube(m.gold,x,.019,z,.009,.061,.009,P/2,0,r(-P,P))
    }
    box(m.iron,0,3.228,s*.567,8.783,.103,.103,0,0,0,iron)
    for(let i=-4;i<=4;i++)box(m.iron,i,3.238,s*.408,.077,.108,.302,0,0,0,dark)
    sign('北門',0,3.704,s*.337,1.555,.558,s>0?0:P,'#273633')
    for(const X of [1.521,1.573])box(m.iron,s*X,.002,1.41,.017,.008,1.741,0,0,0,0x81725c)
  }
  // Small weathered lamps on either side of the entrance. The cable and
  // the loose chain on the inner face keep the opening easy to recognise.
  for(const s of [-1,1]){
    const x=1.62*s
    tube(m.iron,x,3.752,-.542,.028,.47,.028,P/2)
    tube(m.iron,x,3.614,-.748,.026,.293,.026)
    put(m.sphere,m.iron,x,3.482,-.743,.224,.081,.224,0,0,0,iron)
    put(m.sphere,m.bulb,x,3.391,-.743,.059,.109,.059)
    flat(m.halo,x,3.386,-.881,1.395,1.351,0,P)
  }
  wire([-4.8,3.788,-.534],[-1.62,3.767,-.59],.216,.012)
  wire([-1.62,3.767,-.59],[0,4.101,-.417],.048,.011)
  wire([0,4.101,-.417],[1.62,3.767,-.59],.048,.011)
  for(let j=0;j<33;j++){
    const z=.689+.034*Math.sin(j*.075)
    put(m.ring,m.iron,1.921,3.172-j*.063,z,.033,.057,.034,0,P*(j%2)*.5,0,0x776442)
  }
  // A shell-damaged secondary opening with two unequal brick shoulders,
  // broken lower sill, hanging rebar and chunks of plaster on both sides.
  const x=-16
  box(m.wall,x,3.708,0,5.167,.952,.598,0,0,0,0x898070)
  block(x,0,5.17,.66,4.161,3.219)
  for(const s of [-1,1]){
    for(let j=0;j<17;j++){
      const h=j*.187
      const length=1.164+r(-.229,.036)+(j<3?.045:0)+(j>13?(j-13)*.242:0)
      const xx=x+(2.577-length*.5)*s
      box(m.brick,xx,h+.093,0,length,.182,.544,0,0,0,pick(fired))
      const edge=x+(2.585-length)*s
      box(m.brick,edge,h+.074,r(-.05,.05),r(.135,.255),.173,.495,r(-.087,.08),r(-.156,.16),r(-.12,.11),pick(fired))
      if(j%2===0)put(m.chip,m.rubble,edge,h+.091,-.268,.117,.08,.089,.142,r(-1,1),0,pick(fired))
    }
    block(x+1.929*s,0,1.291,.613,3.229)
    for(let j=0;j<26;j++){
      const u=x+s*r(1.33,2.9),z=r(-1.68,1.34),w=r(.05,.247)
      put(m.chip,m.rubble,u,w*.245,z,w,.548*w,.825*w,r(-.5,.5),r(-P,P),0,pick(fired))
    }
    for(let j=0;j<4;j++){
      const X=x+s*(.431+j*.196),Y=2.783+r(-.23,.182)
      beam(m.rust,[X,3.297,.061],[X+s*.131,Y,.06],.016,0x705237)
      beam(m.rust,[X+s*.131,Y,.06],[X+s*.213,Y-.122,.237],.016)
    }
    flat(m.ash,x+1.99*s,2.735,-.324,2.042,3.184,0,P)
  }
  block(x,0,3.61,.661,3.251,2.48)
  for(const s of [-1,1]){
    box(m.wood,x+s*2.051,1.801,s*.391,.328,3.543,.153,0,0,s*.081,0x72573b)
    box(m.wood,x,3.462,s*.401,4.937,.209,.127,0,0,s*.013,0x97775a)
    sign('西口',x,3.769,s*.369,1.233,.347,s>0?0:P,'#3d4631')
  }
  // Leave the other gun slots open to rifle fire, but the remaining apron
  // under those slots is high enough to stop a running player.
  for(const x of [-24,-8,8,16,24]){
    sand(x,.039,2,3,.337)
    block(x,.039,2.061,.55,.887,.2,'sandbag')
    if(Math.abs(x)>20){
      for(let j=-3;j<=3;j++)box(m.wood,x+j*.352,1.644,-.333,.346,2.098,.095,0,0,0,0x82705c)
      for(const y of [.907,2.376])box(m.wood,x,y,-.424,2.519,.104,.114)
      block(x,-.336,2.514,.126,2.695,.589,'timber')
    }
  }
}

function barricades(k){
  const {m,r,pick,block,prop,box,tube,put,flat,beam}=k
  // These short defensive positions occupy unused gaps between the
  // original cart, barriers and truck. Infantry lanes stay two metres wide.
  function breastwork(x,z,count,rows,yaw=0){
    const w=.854*count,c=Math.cos(yaw),s=Math.sin(yaw)
    for(let j=0;j<rows;j++){
      const n=count-j%2
      for(let i=0;i<n;i++){
        const t=.854*(i-(n-1)*.5),xx=x+t*c,zz=z-t*s
        prop.sack(xx,.11+j*.208,zz+r(-.058,.056),.951,.249,r(-.046,.046),yaw+r(-.117,.105),r(-.03,.035),pick(hemp))
      }
    }
    flat(m.ash,x,.003,z,w*1.486,1.434,-P/2,0,yaw)
    block(x,z,w*Math.abs(c)+.088,.57+w*Math.abs(s),rows*.208+.055,0,'sandbag')
  }
  breastwork(-3.236,-1.095,3,6,-.071)
  breastwork(3.505,-1.067,4,5,.031)
  breastwork(-18.454,-1.158,2,5)
  breastwork(-13.415,-1.127,2,4)
  breastwork(11.564,-2.381,4,5,.136)
  breastwork(-4.209,-9.486,3,4,-.121)
  breastwork(12.268,-17.881,3,4,.267)
  breastwork(-11.462,-12.859,3,5,.087)
  breastwork(-12.974,-29.87,3,3,.21)
  // Boards, spalled corners and grapeshot marks run down both jambs.
  for(const x of [-20,-12,-4,4,12,20]){
    box(m.wall,x,.412,-.329,2.858,.832,.172,0,0,0,0x756b5f)
    box(m.wall,x,.872,-.361,2.882,.116,.227,0,0,0,0xa59b89)
    for(let i=0;i<21;i++){
      const X=x+r(-1.322,1.322),Y=r(1.023,3.854),d=r(.018,.093)
      flat(m.ash,X,Y,-.311,d*4.12,d*3.75,0,P)
      put(m.chip,m.rubble,X,Y,-.301,d,d*r(.84,1.21),d*.236,.12,.31,r(-2,2),i%3?0x705c47:0x40382f)
    }
  }
  // Links between loading bays. Shallow surface details are intentionally
  // below the player's step height, not extra full-height collision boxes.
  for(const x of [-12,-3.77,4.143,12.093]){
    const z=-1.843
    for(let i=0;i<18;i++){
      const X=x+r(-1.464,1.392),Z=z+r(-.736,.661)
      if(i%5)tube(m.gold,X,.011,Z,.009,.062,.009,P/2,0,r(0,P),0xd0b493)
      else box(m.wood,X,.018,Z,r(.18,.81),.036,.068,.045,r(-P,P),0,0x76654a)
    }
  }
  for(const s of [-1,1]){
    for(let j=0;j<21;j++){
      const x=s*(.439+j*.227)
      box(m.iron,x,.007,-1.995,.031,.021,.241,0,0,0,0x4d4c43)
    }
    for(const dz of [-.119,.119])beam(m.iron,[.333*s,.009,-1.995+dz],[5.112*s,.009,-1.995+dz],.024,0x504234)
  }
}

function edges(k){
  const {m,box,block,beam,put,r,pick}=k
  // Side shops end at the rear alley. The narrow gutter follows the old
  // foundations; close only the lot backs and leave both lane mouths open.
  for(const s of [-1,1]){
    for(const [a,b] of [[-.26,-7.65],[-7.65,-15.1],[-15.1,-23.18],[-23.18,-31.38]]){
      const z=.5*(a+b),d=Math.abs(a-b)
      box(m.brick,s*30.692,.88,z,.38,1.76,d,0,0,0,0x795c4a)
      block(s*30.692,z,.43,d,1.76)
      box(m.wall,s*30.692,1.823,z,.537,.126,d)
    }
    for(const z of [-.815,-7.821,-15.15,-23.447,-31.316]){
      box(m.wall,27.556*s,.277,z,6.333,.558,.392,0,0,0,0x665847)
      block(27.556*s,z,6.333,.396,.558)
    }
    // The opposite carriageway runs into a collapsed cart barricade.
    // These end stops use real timber and brickwork at the playable edge.
    for(const [x,z,w] of [[27.801,-35.539,8.14],[31.64,-33.182,.383]]){
      const d=w<1?4.597:.423
      box(m.brick,x*s,.659,z,w,1.347,d,0,0,0,0x815e45)
      block(x*s,z,w,d,1.349)
      for(let j=0;j<29;j++){
        const X=(x+r(-.48,.48)*w)*s,Z=z+r(-.47,.47)*d,y=1.364+r(-.016,.15)
        put(m.chip,m.rubble,X,y,Z,.217,.149,.176,.074,r(-P,P),r(-.11,.11),pick(fired))
      }
    }
    for(let j=0;j<4;j++){
      const x=(24.92+j*1.923)*s
      box(m.wood,x,1.478,-35.482,.113,3.042,.141,.07,.066,.07,0x745538)
      beam(m.wood,[x,.75,-35.349],[x+.797*s,2.489,-35.389],.054,0x665334)
    }
    // Stock abandoned beside the grain shop and timber merchant.
    block(s*22.292,-4.064,.637,3.32,.996,0,'timber')
    if(s<0)block(-22.291,-3.339,.27,.795,2.954,.887,'timber')
    for(const [x,z] of [[-19.453,-24.398],[18.571,-12.313],[11.691,-19.863],[-2.8,-17.371],[-3.931,-33.34]]){
      if(Math.sign(x)===s)block(x+.317,z+.116,1.22,.715,.403,0,'timber')
    }
  }
  // A pair of low street-side sandbag rows terminate the distant lane
  // under the stone gate without covering the five approach axes.
  for(const s of [-1,1]){
    for(let j=0;j<3;j++)box(m.wood,1.115*s,.447+.334*j,-35.673,2.069,.275,.17,0,0,.014*s,0x716247)
    box(m.iron,1.647*s,.693,-35.683,.077,1.432,.106,0,0,0,iron)
  }
  block(0,-35.698,4.318,.218,1.279,0,'timber')
}

export function sortie13(scene,first,area,outsideBoxes,m,kit){
  area.bounds[2]=-35.3
  const lower=new T.Group(),upper=new T.Group()
  lower.name='北面 · 裝卸門與西口';upper.name='四行倉庫 · 臨街外牆'
  first.add(lower,upper)
  const main=kit(lower,m,area,13),shell=kit(upper,m,area,18)
  entrances(main);barricades(main);edges(main)
  facade13(shell);fightingBay(scene,shell,area)
  const lod=main.end()
  shell.finish()
  const refresh=streetNavigation(area,outsideBoxes)
  return {refresh,lower,upper,update(cam){
    refresh()
    upper.visible=cam.z<1.05
    lod(cam,'low')
  }}
}
