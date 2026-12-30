import {addPlot19} from './plots19.js'
import {southHouse30} from './southHouses30.js'
import {southStreet30} from './southQuay30.js'

// Local Z is the through passage. Keep the five assault lanes, the two
// approaches to the landing and the old, numbered tenements unchanged.
const plots={
  dujiang:[
    ['hull','陳記船作',-12.06,-18.675,6.02,9.486,5.553,'board'],
    ['dry','船衣寄存',-4.163,-25.648,5.639,8.23,4.846,'lime'],
    ['sound','引水站',12.732,-14.899,5.128,4.773,4.281,'brick'],
    ['ferry','永安渡',24.957,9.032,8.937,4.764,4.639,'board'],
    ['levee','江堤公所',24.163,-28.503,11.369,7.426,5.687,'lime']
  ],
  inland17:[
    ['kettle','惠泉茶棚',-4.036,-18.492,5.561,5.689,4.592,'lime'],
    ['chemist','濟生藥房',4.079,-12.386,5.798,5.733,4.532,'brick'],
    ['lines','西堤接線',-11.593,13.221,6.32,5.788,4.518,'board'],
    ['wick','江南燭坊',-23.393,18.646,6.42,7.942,5.026,'brick'],
    ['dye','三和染坊',24.357,19.491,5.547,8.392,5.193,'lime']
  ]
}
export function layoutsSouth30(site){
  const list=plots[site.place]
  if(!list)return
  const bounds=site.place==='dujiang'?[-33.13,32.64,-34.13,13]:[-28.315,28.665,-34.476,26.185]
  site.area.bounds.splice(0,4,...bounds)
  for(const [trade,name,x,z,w,d,h,finish30] of list){
    addPlot19(site,{x,z,w,d,h,trade,name,finish30,style:'quay30',stories:1,angle:0,
      addition28:true,addition30:true,south30:true,newRoof:true})
  }
}
export function buildSouth30(kit){
  if(kit.p.south30)return southHouse30(kit)
}
export function outsideSouth30(site){
  if(plots[site.place])southStreet30(site.extra27)
}
