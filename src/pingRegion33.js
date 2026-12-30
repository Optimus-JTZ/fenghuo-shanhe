import {addPlot19} from './plots19.js'
import {pingHouse33} from './pingHouse33.js'
import {pingStreet33} from './pingStreet33.js'

// Local +Z faces the quay from the north row and the street from its
// opposite edge. Preserve the tram tracks and original factory doors.
const land={
 hai22:[
   ['bridgeHouse','橋務值房',-12.153,-25.173,5.797,8.359,6.641,'quay',2],
   ['hydrant','水帶間',12.18,-24.487,5.827,9.321,5.292,'pump'],
   ['watch','永隆修錶間',-11.323,14.291,9.475,6.742,5.561,'clock'],
   ['dispatch','北岸寄遞',10.712,13.868,9.748,7.512,5.113,'dispatch'],
   ['refuge','碼頭救護',-22.923,13.492,6.685,8.253,4.637,'yard'],
   ['stevedore','腳行候工',23.115,13.503,6.927,8.589,4.468,'yard']
 ],
 west22:[
   ['pump','水閥修配',12.117,-19.151,5.522,5.291,4.697,'pump'],
   ['wind','軋輥房',-23.025,-4.534,6.572,5.057,4.819,'iron'],
   ['parts','管件庫',23.017,-4.866,6.481,5.353,4.663,'iron'],
   ['badge','工牌收發',-10.947,14.737,9.109,5.717,4.781,'dispatch'],
   ['radio','機修值班',11.192,14.685,9.034,5.681,4.648,'pump'],
   ['workers','夜班飯堂',-22.877,13.442,6.524,8.425,4.452,'yard']
 ],
 handover22:[
   ['school','還書處',-11.647,14.116,8.526,7.737,4.844,'academy'],
   ['mail','信件暫存',11.887,14.039,8.762,7.143,4.579,'court'],
   ['register','來客登記',-12.176,-15.369,5.732,6.978,4.779,'court'],
   ['tea','值夜茶房',11.984,-4.843,5.792,8.166,4.592,'yard'],
   ['press','印務所',-23.114,-5.481,6.437,5.835,4.325,'academy'],
   ['binding','裝訂鋪',23.374,-4.667,6.342,5.143,4.095,'court']
 ]
}
export function layoutsPing33(site){
 const list=land[site.place]
 if(!list)return
 const front={hai22:-33.017,west22:-32.72,handover22:-34.27}
 site.area.bounds.splice(0,4,-28.364,28.338,front[site.place],19.164)
 for(const [trade,name,x,z,w,d,h,genre33,stories=1]of list){
   addPlot19(site,{trade,name,x,z,w,d,h,genre33,stories,angle:0,style:stories>1?'bunker':'ping33',
     newRoof:true,addition28:true,addition33:true,ping33:true})
 }
}
export function buildPing33(kit){
 if(kit.p.ping33)return pingHouse33(kit)
}
export function outsidePing33(site){
 if(land[site.place])pingStreet33(site.extra27)
}
