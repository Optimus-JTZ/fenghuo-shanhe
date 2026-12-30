import {layouts29,outside29} from './outskirts29.js'
import {harvest28} from './harvest28.js'
import {addPlot19} from './plots19.js'
import {surround27} from './neighborhood27.js'
import {rollingStock28} from './yard28.js'
import {carriage28} from './carriage28.js'
import {build28} from './bay28.js'
const plans={
  // dimensions in metres, long walls face the central street
  whRail18:[
    ['repair28','車輛修配間',-30.167,-20.728,7.228,15.129,6.893],
    ['iron28','輪對工場',-30.218,-2.742,7.174,14.944,6.667]
  ],
  yard22:[
    ['cobbler','補鞋鋪',-9.68,17.481,11.152,5.914,4.368,'courtyard'],
    ['relay','臨時接線所',9.722,17.57,11.202,5.937,4.436,'courtyard'],
    ['runner','碾坊',-12.025,-6.754,6.137,7.711,4.53,'workyard']
  ],
  railway22:[
    ['dorm','養路宿舍',-9.264,17.978,11.526,6.211,4.655,'courtyard'],
    ['permanent','工務棚',10.402,17.994,9.462,5.949,4.672,'workyard'],
    ['sleepers','枕木聯絡所',-12.128,-18.587,6.122,4.834,3.389,'bunker']
  ],
  coast22:[
    ['seam','縫帆人家',9.822,17.721,11.399,6.313,4.259,'courtyard'],
    ['shipyard','排船鋪',-10.054,18.256,14.621,7.537,4.872,'workyard']
  ],
  west22:[
    ['loom','務本織布間',-12.124,2.038,6.087,14.813,6.067],
    ['spin','細紗機房',12.178,1.913,6.216,14.934,6.099]
  ]
}
import {layoutsHeng32,outsideHeng32} from './hengRegion32.js'
import {layoutsHan32,outsideHan32} from './hanRegion32.js'
import {layoutsFort32,outsideFort32} from './fortRegion32.js'
import {layoutsLiao33,outsideLiao33} from './liaoRegion33.js'
import {layoutsPing33,outsidePing33} from './pingRegion33.js'
export function lots28(site){
  const arranged=site.plots.length
  if(site.place==='whRail18')site.area.bounds[0]=-34.981
  if(['yard22','railway22','coast22'].includes(site.place))site.area.bounds[3]=24.813
  for(const [trade,name,x,z,w,d,h,style='works']of plans[site.place]||[]){
    addPlot19(site,{trade,name,x,z,w,d,h,style,angle:0,stories:1,newRoof:true,addition28:true})
  }
  layouts29(site)
  layoutsHeng32(site); layoutsHan32(site); layoutsFort32(site)
  layoutsPing33(site);layoutsLiao33(site)
  site.initial28=arranged
}
export function additions28(site){
  if(site.append28?.length){
    const start=site.parts.length
    for(const p of site.append28){
      if(p.index!==site.plots.length||p.index>=31)throw Error('房号不连续 '+site.place)
      site.plots.push(p)
      build28(site,p)
    }
    // Legacy damage records use physical part indices. All original parts,
    // including the old sandbags and street props, must precede new wings.
    const additions=site.parts.splice(start)
    site.appendParts28=()=>{
      for(const q of additions){q.id=site.parts.length;site.parts.push(q)}
    }
  }
  if(site.car28){carriage28(site.extra27);rollingStock28(site.extra27)}
  harvest28(site.extra27)
  outside29(site)
  surround27(site)
  // Keep old rooms, roadside equipment and cover in their saved order.
  if(site.append28?.some(p=>p.addition32||p.addition33)){
    const queue=site.extra27.queue,n=queue.length,previous=site.appendParts28
    outsideHeng32(site);outsideHan32(site);outsideFort32(site)
    outsidePing33(site);outsideLiao33(site)
    const late=queue.splice(n)
    site.appendParts28=()=>{
      previous?.()
      for(const q of late){q.id=site.parts.length;site.parts.push(q)}
    }
  }
}
