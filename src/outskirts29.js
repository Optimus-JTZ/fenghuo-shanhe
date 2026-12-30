import {stageyard29} from './stageyard29.js'
import {viaduct29} from './vault29.js'
import {station29} from './locomotive29.js'
import {addPlot19} from './plots19.js'
import {nenApron29} from './nenApron29.js'
const extensions={
  huai18:[-28.032,28.207,-33.718,25.559],
  huaiVillage18:[-28.314,28.276,-33.011,25.37],
  huaiField18:[-28.106,28.287,-32.693,25.456],
  rail18:[-26.774,26.3,-35.682,25.143],
  railCut18:[-19.629,19.657,-38.714,23.641],
  railFort18:[-19,19,-30,23.631],
  railVillage18:[-26.402,26.402,-31.405,23.471],
  jiangqiao:[-34.873,32.592,-30,24.986]
}
const stock={
  huai18:[
    ['wheelshop29','車木作坊',-6.944,19.618,11.054,7.242,4.936,'loft29'],
    ['weigh29','過秤處',7.425,19.723,11.484,7.559,5.17,'loft29'],
    ['pots29','民站大灶',20.593,19.827,10.429,6.851,4.483,'cob29'],
    ['drivers29','車夫歇腳處',-20.492,19.754,10.057,6.552,4.214,'cob29'],
    ['shuttle29','前運簽收',-12.169,-15.72,5.058,6.286,4.011,'cob29'],
    ['tents29','草料棚',12.034,-15.102,5.564,8.201,4.647,'loft29']
  ],
  huaiVillage18:[
    ['granary29','公糧倉',-20.505,19.654,10.435,6.369,5.218,'loft29'],
    ['cook29','烙饃作坊',-7.924,19.121,10.883,6.765,4.442,'cob29'],
    ['seam29','拆洗棉被',6.957,19.361,11.053,7.449,4.548,'cob29'],
    ['pulse29','郎中家',20.471,19.719,10.317,6.577,4.42,'cob29'],
    ['westroom29','交接簿',-12.007,-5.997,5.731,6.332,4.511,'cob29'],
    ['eastroom29','東院擔架房',12.181,-6.764,5.228,5.46,4.111,'cob29']
  ],
  huaiField18:[
    ['mill29','石磨坊',-8.757,18.988,12.586,7.876,5.153,'loft29'],
    ['ford29','河灘歇馬店',8.147,19.278,11.603,7.439,4.291,'cob29'],
    ['supply29','過境口糧',-22.045,16.422,8.21,6.553,4.734,'loft29'],
    ['cot29','擔架班',22.688,17.543,7.21,8.486,4.343,'cob29'],
    ['trough29','看青棚',22.746,-4.014,5.524,5.457,4.024,'cob29'],
    ['pump29','水車棚',-23.478,-5.165,6.348,6.73,4.686,'loft29'],
    ['relayfield29','半道茶棚',12.163,-8.647,5.438,6.785,4.109,'cob29'],
    ['hay29','東場囤',23.483,-25.473,6.93,7.547,5.048,'loft29'],
    ['watch29','西坡院',-22.671,-25.521,6.19,6.416,4.342,'cob29']
  ],
  rail18:[
    ['departure29','候車室',19.117,18.585,10.572,7.242,6.358,'redhouse'],
    ['roundhouse29','機修間',-19.486,18.593,10.319,7.801,5.941,'redhouse'],
    ['points29','扳道房',-5.483,19.735,6.298,5.114,4.885,'redhouse']
  ],
  railVillage18:[
    ['school29','夜校',-11.681,10.938,5.825,6.153,4.587,'stonehouse'],
    ['print29','印書處',4.053,-15.091,5.54,4.532,4.293,'stonehouse'],
    ['shoes29','納鞋底',12.056,-4.119,5.842,5.942,4.071,'stonehouse']
  ],
  railCut18:[
    ['aid29','山口救護所',-9.583,17.658,12.596,7.978,4.911,'stonehouse'],
    ['relaypass29','轉運站',9.951,17.649,11.334,7.474,5.043,'stonehouse']
  ],
  railFort18:[
    ['east29','東樓',12.047,-16.728,5.784,6.212,9.045,'bunker',3],
    ['high29','北樓',-4.081,-25.743,5.431,5.968,6.284,'bunker',2],
    ['garage29','修車棚',-11.924,-5.311,5.58,7.642,5.528,'redhouse'],
    ['store29','口糧庫',11.974,-6.394,5.708,7.753,4.604,'stonehouse'],
    ['mule29','騾馬店',9.081,17.649,10.797,7.323,4.663,'stonehouse'],
    ['tool29','鐵匠鋪',-10.687,17.958,8.779,6.631,5.124,'stonehouse']
  ],
  jiangqiao:[
    ['relay29','橋北值房',12.137,-2.339,5.564,7.222,4.514],
    ['kitchen29','養路飯堂',-12.1,-13.267,5.634,8.018,4.428],
    ['waiting29','候車室',8.624,17.645,12.547,7.162,5.714],
    ['lodging29','工班宿舍',-11.912,17.921,9.016,6.73,4.874],
    ['fittings29','工具間',23.96,-12.821,8.375,7.429,4.82],
    ['freight29','行李房',-29.116,-6.534,7.331,12.618,5.773]
  ]
}
import {layoutsTai30,outsideTai30} from './taiRegion30.js'
import {layoutsSouth30,outsideSouth30} from './southRegion30.js'
import {layoutsNorth30,outsideNorth30} from './northRegion30.js'
import {layoutsLuo31,outsideLuo31} from './luoRegion31.js'
import {layoutsXiang31,outsideXiang31} from './xiangRegion31.js'
import {layoutsVillage31,outsideVillage31} from './village31.js'
export function layouts29(site){
  layoutsLuo31(site); layoutsXiang31(site)
  layoutsTai30(site); layoutsSouth30(site); layoutsNorth30(site)
  const list=stock[site.place]
  if(!list)return
  const bounds=extensions[site.place]
  if(bounds)site.area.bounds.splice(0,4,...bounds)
  for(const [trade,name,x,z,w,d,h,style='wayhouse',stories=1]of list){
    addPlot19(site,{trade,name,x,z,w,d,h,style,angle:0,stories,turret29:style==='bunker',newRoof:true,addition28:true,addition29:true})
  }
  layoutsVillage31(site)
}
export function outside29(site){
  outsideLuo31(site); outsideXiang31(site)
  outsideTai30(site); outsideSouth30(site); outsideNorth30(site)
  if(site.place.startsWith('huai'))stageyard29(site.extra27)
  if(site.place==='railCut18')viaduct29(site.extra27)
  if(site.place==='rail18')station29(site.extra27)
  if(site.place==='jiangqiao')nenApron29(site.extra27)
  if(site.place==='railVillage18'){
    // The school and print works were saved after all earlier yard props.
    // Give new exterior parts numbers above both groups.
    const queue=site.extra27.queue,n=queue.length,existing=site.appendParts28
    outsideVillage31(site)
    const extras=queue.splice(n)
    site.appendParts28=()=>{
      existing?.()
      for(const q of extras){q.id=site.parts.length;site.parts.push(q)}
    }
  }
}
