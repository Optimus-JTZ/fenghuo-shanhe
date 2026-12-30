import {addPlot19} from './plots19.js'
import {hengHouse32} from './hengHouse32.js'
import {hengCourt32} from './hengCourt32.js'

// No permanent obstruction on the three aerial drops. The original west
// quay, mountain rescue, and clinic doors all keep their world coordinates.
const inventory={
 field24:[
   ['chute','收傘間',13.402,-16.424,4.226,7.663,4.686,'loft'],
   ['tally','收件房',6.139,14.469,9.728,5.806,4.913,'saw'],
   ['braid','繩作',-10.427,13.992,9.329,6.734,4.581,'loft'],
   ['mend','縫補棚',-23.454,-4.366,6.438,5.809,4.407,'mill'],
   ['press','驗號室',23.138,-5.292,6.503,5.483,4.631,'court']
 ],
 infirmary24:[
   ['ward','後院掛號',-6.036,15.12,7.608,5.342,4.788,'clinic'],
   ['broth','粥房',5.501,15.51,7.181,4.713,4.586,'mill'],
   ['linen','被服房',-12.129,-15.974,5.781,6.742,4.751,'court'],
   ['steward','護理值房',12.175,-4.537,5.695,5.164,4.438,'clinic'],
   ['carriers','空架寄存',12.104,-22.744,5.684,9.371,4.776,'loft'],
   ['supply','敷料室',23.036,-5.156,6.308,5.687,4.312,'clinic']
 ],
 riverbank24:[
   ['tickets','船票交割',9.536,13.942,10.68,6.58,5.121,'saw'],
   ['rest','挑夫歇腳',-11.226,14.164,9.457,6.731,5.476,'mill'],
   ['pilot','靠泊簽收',-12.146,-24.645,5.719,7.356,4.788,'quay'],
   ['oars','篙槳行',-12.124,-6.045,5.726,6.263,4.629,'quay'],
   ['fish','魚簍行',-23.253,-5.121,6.229,5.66,4.187,'mill'],
   ['manifest','運單房',12.142,-12.058,5.541,4.659,4.27,'court']
 ],
 hill24:[
   ['sole','補鞋鋪',-11.146,13.631,8.404,7.194,4.794,'mill'],
   ['signal','線務所',12.829,-15.964,4.747,7.784,3.456,'cut'],
   ['shaft','竹器行',-12.014,-4.983,5.765,5.817,4.277,'loft'],
   ['head','山腳值房',-12.367,-25.061,5.331,5.737,3.397,'cut'],
   ['straw','草料間',12.084,-5.116,5.615,8.356,4.689,'mill'],
   ['clean','後送歇腳',9.741,14.367,9.296,6.184,4.871,'court']
 ]
}
export function layoutsHeng32(site){
 const list=inventory[site.place]
 if(!list)return
 const limit={field24:-32.524,infirmary24:-31.715,riverbank24:-32.943,hill24:-30.759}
 site.area.bounds.splice(0,4,-27.989,27.994,limit[site.place],19.083)
 for(const [trade,name,x,z,w,d,h,design]of list){
   addPlot19(site,{x,z,w,d,h,trade,name,design,angle:0,stories:1,style:design==='cut'?'bunker':'heng32',newRoof:true,
    addition28:true,addition32:true,heng32:true})
 }
}
export function outsideHeng32(site){
 if(inventory[site.place])hengCourt32(site.extra27)
}
export function buildHeng32(kit){
 if(kit.p.heng32)return hengHouse32(kit)
}
