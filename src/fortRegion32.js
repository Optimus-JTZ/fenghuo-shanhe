import {addPlot19} from './plots19.js'
import {shelter32} from './fortTimber32.js'
import {roadside32} from './fortRoad32.js'

// All wayhouses are added after the 0.29 station and print-shop plots.
// Keep the five main travel lanes and the southbound stretcher run.
const plans={
  railCut18:[
    ['west','西溝歇腳處',-12.008,-.793,5.526,4.588,4.176],
    ['east','東溝話房',11.955,-22.592,5.421,5.118,4.153],
    ['bridge','橋頭道班',-4.063,-28.772,5.193,4.753,3.909]
  ],
  railFort18:[
    ['road','路班值房',-4.687,3.746,3.823,5.416,4.264],
    ['relay','西坡轉送',-11.932,-16.73,5.547,6.341,4.539],
    ['smith','補輪鋪',11.954,-25.717,5.623,5.382,4.433],
    ['gate','寨口茶棚',4.812,-25.634,4.365,5.201,4.218]
  ]
}
export function layoutsFort32(site){
  const entries=plans[site.place]
  if(!entries)return
  site.fort32={}
  for(const [trade,name,x,z,w,d,h] of entries){
    addPlot19(site,{x,z,w,d,h,trade,name,angle:0,stories:1,style:'fort32',
      addition28:true,addition32:true,fort32:true,newRoof:true})
  }
}
export function outsideFort32(site){
  if(site.fort32)roadside32(site)
}
export function buildFort32(kit){
  if(kit.p.fort32)return shelter32(kit)
}
