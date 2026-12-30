import {addPlot19} from './plots19.js'
import {luoShop31} from './luoShop31.js'
import {luoYard31} from './luoYard31.js'
// Canal boats stay below the spillway. Keep all four old plank crossings,
// the stone bridge and both approaches clear for the handover sequences.
const plans={
  fields:[
    ['map31','南宅收發',-7.603,17.446,7.386,7.131,4.73,'country','relay'],
    ['cart31','東宅車棚',7.933,17.937,7.299,7.673,4.845,'reed','repair'],
    ['rice31','陸家風車間',-4.37,-27.701,5.708,8.4,4.472,'reed','stores'],
    ['winnow31','稻場歇腳棚',4.165,-27.764,5.787,8.521,4.758,'country','tea'],
    ['pump31','水車間',19.211,-18.588,4.864,7.144,4.67,'country','repair'],
    ['sort31','草鞋鋪',-19.193,-17.411,4.653,7.577,4.44,'reed','home'],
    ['post31','南圩救護',-19.288,2.236,4.666,7.737,4.29,'country','clinic'],
    ['dye31','晒布場',19.218,2.469,4.835,7.344,4.653,'country','cloth']
  ],
  canal:[
    ['wire31','東浜接線',7.685,16.191,7.253,6.117,4.52,'canal','relay'],
    ['lamp31','西浜燈行',-7.841,16.069,7.213,5.581,4.699,'canal','desk'],
    ['cork31','漁具坊',4.057,-25.703,5.543,9.057,4.752,'wharf','repair'],
    ['rope31','新安索行',-4.137,-25.969,5.526,8.512,4.538,'wharf','repair'],
    ['ship31','艄公歇腳處',19.215,-12.428,4.817,8.696,4.582,'wharf','inn'],
    ['ward31','河西藥局',-19.347,-11.977,4.866,9.454,4.612,'canal','clinic'],
    ['ricePier31','水巷米行',-19.249,-24.592,4.809,8.878,4.363,'canal','stores'],
    ['oar31','打槳作',19.216,-24.978,4.838,8.845,4.526,'wharf','repair']
  ],
  ruins:[
    ['book31','仁和寄存處',-4.626,12.784,6.467,5.73,4.731,'book','desk'],
    ['rescue31','同安救護',4.775,13.162,6.312,4.892,4.415,'book','clinic'],
    ['stitch31','西市繡房',-12.398,13.773,6.843,3.531,4.271,'broken','cloth'],
    ['print31','東市印書處',12.31,13.781,6.924,3.638,4.586,'book','desk'],
    ['tally31','米棧賬房',12.603,-.187,4.929,8.451,4.714,'broken','stores'],
    ['dispense31','藥材號',-12.518,.564,4.969,4.598,4.325,'broken','clinic'],
    ['bind31','裝訂所',12.001,-30.57,5.524,4.375,4.118,'broken','desk'],
    ['song31','南貨號',-11.891,-30.678,5.668,4.328,4.375,'book','stores']
  ]
}
// On the earlier visit the back street is still intact. On returning
// to the same four doorsteps, the bindery stores the evacuee register
// and the clinic has cleared the cabinet to make room for stretchers.
const previous=[
  ['bindery31','南巷書庫','desk'],['surgery31','同安診所','clinic'],
  ['seamOld31','西市繡房','cloth'],['printOld31','東市印書處','desk']
]
plans.luodian=previous.map(([key,label,use],i)=>[key,label,...plans.ruins[i].slice(2,7),'book',use])
export function layoutsLuo31(site){
  const rows=plans[site.place]
  if(!rows)return
  // New rear lanes end at the existing backdrop. The two additional
  // strips of towpath end inside the original stone river barriers.
  const bounds={
    fields:[-20.608,20.677,-33.837,18.702],
    canal:[-20.881,20.794,-33.57,18.692],
    ruins:[-19.363,19.343,-33.781,16.572],
    luodian:[-19.363,19.343,-33.781,16.572]
  }
  site.area.bounds.splice(0,4,...bounds[site.place])
  for(const [trade,name,x,z,w,d,h,face31,use31]of rows){
    addPlot19(site,{trade,name,x,z,w,d,h,face31,use31,angle:0,style:'luoYard',
      stories:1,newRoof:true,addition28:true,addition31:true,luo31:true})
  }
}
export function buildLuo31(kit){
  if(kit.p.luo31)luoShop31(kit)
}
export function outsideLuo31(site){
  if(plans[site.place])luoYard31(site)
}
