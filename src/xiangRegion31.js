import {addPlot19} from './plots19.js'
import {xiangHouse31} from './xiangHouse31.js'
import {xiangStreet31} from './xiangStreet31.js'

// The wall is the burned landmark at the north edge. The playable
// observation room is at its foot, not a reconstruction of the pavilion.
const plans={
  wall22:[
    ['post','牆根觀察哨',-4.041,-22.904,5.736,8.243,6.482,'rampart'],
    ['brickwork','舊磚作',-12.139,-15.191,5.733,5.722,4.192,'yard'],
    ['wire','接線間',4.13,-14.795,5.603,5.421,4.571,'course'],
    ['cotton','南門棉行',12.017,-4.864,5.792,6.034,4.944,'street'],
    ['ginger','巷口薑湯',-10.877,14.503,8.815,5.757,4.715,'street'],
    ['joiner','抬架木行',8.929,14.622,9.556,5.848,4.527,'yard']
  ],
  white22:[
    ['buckets','挑水行',-12.183,-12.672,5.904,5.479,4.378,'yard'],
    ['umbrella','德昌傘鋪',12.11,10.601,5.892,7.451,4.992,'street'],
    ['noodles','湯粉鋪',-23.168,-4.731,6.272,5.433,4.216,'street'],
    ['binder','訂書局',23.401,-4.797,6.417,4.911,4.289,'course'],
    ['dressing','紗布間',-10.768,14.302,9.839,6.276,4.804,'course']
  ],
  clinic22:[
    ['wash','洗衣房',-12.106,-6.044,5.546,6.372,4.492,'yard'],
    ['reading','閱覽室',12.139,-9.342,5.659,9.211,5.634,'school'],
    ['kitchen','熱水房',-11.948,-23.884,5.538,8.493,4.871,'yard'],
    ['schoolAid','分診教室',-9.025,14.376,10.207,5.926,4.851,'school'],
    ['letter','代筆室',5.595,14.899,8.405,5.366,4.582,'school']
  ]
}
export function layoutsXiang31(site){
 const list=plans[site.place]
 if(!list)return
 site.area.bounds.splice(0,4,-27.941,27.941,site.place==='white22'?-33.487:-32.393,19.117)
 for(const [trade,name,x,z,w,d,h,genre]of list){
   addPlot19(site,{x,z,w,d,h,trade,name,genre,style:genre==='rampart'?'bunker':'xiang31',angle:0,stories:genre==='rampart'?2:1,
      newRoof:true,addition28:true,addition31:true,xiang31:true})
 }
}
export function buildXiang31(kit){
 if(kit.p.xiang31)return xiangHouse31(kit)
}
export function outsideXiang31(site){
 if(plans[site.place])xiangStreet31(site.extra27)
}
