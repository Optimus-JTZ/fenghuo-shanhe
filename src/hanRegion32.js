import {addPlot19} from './plots19.js'
import {hanHall32} from './hanHall32.js'
import {hanStreet32} from './hanStreet32.js'
import {apronHan32} from './hanGround32.js'

// Feng Tiesheng's route connects the station and quay with the field
// telephone posts. Positions are level design, not a survey of Wuhan.
const blocks={
  whRail18:[
    ['freight32','司磅房',-3.152,20.612,4.987,6.448,4.854,'brick','desk'],
    ['trainFood32','職工食堂',3.117,20.481,4.991,6.187,4.426,'shed','tea'],
    ['porter32','裝卸工班',-17.449,19.716,9.251,7.611,5.394,'brick','repair'],
    ['waiting32','旅客救濟',13.306,20.346,8.936,7.175,5.288,'station','clinic'],
    ['shunt32','調車值班室',25.481,19.226,10.186,7.369,5.425,'station','relay'],
    ['forge32','西工場',-30.174,10.362,6.991,7.517,5.247,'shed','repair']
  ],
  whBank18:[
    ['tally32','上水船務',5.094,14.776,7.336,5.535,4.913,'station','desk'],
    ['yardphone32','碼頭值班',-5.244,14.724,7.427,5.578,4.641,'station','relay'],
    ['ropeway32','江岸纜房',-14.338,14.325,7.237,4.974,4.371,'shed','repair'],
    ['boatcare32','渡口接護',14.307,14.419,7.498,4.924,4.237,'brick','clinic']
  ],
  whRoad18:[
    ['pliers32','巡線工棚',-5.899,17.884,8.452,7.284,4.709,'timber','repair'],
    ['roadcare32','路東救護',5.873,17.924,8.369,7.459,4.756,'lime','clinic'],
    ['porridge32','歇腳店',-15.56,17.735,7.873,7.297,4.399,'lime','tea'],
    ['cots32','擔架轉送',15.917,17.624,7.737,7.367,4.58,'timber','clinic'],
    ['west32','西頭巡線',-20.918,-18.876,7.268,8.282,4.879,'lime','relay'],
    ['wheel32','修輪鋪',21.126,-18.774,7.849,8.624,4.742,'timber','repair'],
    ['hay32','草料行',-4.189,-26.962,5.477,6.487,4.173,'timber','stores'],
    ['roadtea32','路頭小灶',4.013,-26.847,5.544,7.226,4.373,'lime','tea']
  ],
  wuhan18:[
    ['embank32','堤後聯絡',-5.279,17.63,7.768,7.481,4.689,'stone','relay'],
    ['rescue32','包紮所',5.431,17.334,7.831,7.184,4.34,'stone','clinic'],
    ['baskets32','河工棚',-14.502,17.636,7.647,7.238,4.611,'timber','stores'],
    ['lineStore32','器材處',14.411,17.541,7.494,7.22,4.667,'stone','repair'],
    ['headland32','堤西觀察樓',-4.104,-15.724,5.483,7.587,6.148,'signal','relay',2],
    ['battery32','東堤瞭望',4.172,-25.385,5.691,6.712,6.197,'signal','relay',2],
    ['lines32','堤腳線房',-4.129,-26.867,5.419,6.357,3.973,'stone','relay']
  ]
}
const bounds={
  whRail18:[-34.981,31.739,-31.303,25.312],
  whBank18:[-19.249,19.257,-31.882,18.645],
  whRoad18:[-28.468,28.479,-32.842,23.178],
  wuhan18:[-19.289,19.243,-31.936,22.917]
}
export function layoutsHan32(site){
  const list=blocks[site.place]
  if(!list)return
  site.area.bounds.splice(0,4,...bounds[site.place])
  for(const [trade,name,x,z,w,d,h,face32,role32,stories=1]of list){
    addPlot19(site,{trade,name,x,z,w,d,h,face32,role32,stories,angle:0,
      style:face32==='signal'?'bunker':'han',newRoof:true,addition28:true,addition32:true,han32:true})
  }
  apronHan32(site)
}
export function buildHan32(kit){
  if(kit.p.han32)return hanHall32(kit)
}
export function outsideHan32(site){
  if(blocks[site.place])hanStreet32(site)
}
