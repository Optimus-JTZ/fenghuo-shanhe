import {addPlot19} from './plots19.js'
import {taiHall30} from './taiHall30.js'
import {taiCourts30} from './taiCourts30.js'
import {taiNotices30} from './taiNotices30.js'

// The story's ordinary trades, not a survey of individual buildings.
// The centreline and streets at ±8 and ±16 stay open to carts and escorts.
const plans={
  kiln17:[
    ['taiMould','宋家製坯',-5.731,19.018,8.352,7.349,5.226,'fire',2,'repair'],
    ['taiWash','淘泥房',5.719,18.757,8.012,7.291,4.884,'fire',2,'repair'],
    ['taiMedic','西棚救護',-15.028,18.594,6.605,7.458,4.355,'house',1,'clinic'],
    ['taiCanteen','窯工飯堂',14.965,18.296,6.523,7.274,4.688,'house',1,'tea'],
    ['taiStore','開窯驗磚',-12.095,-26.038,5.416,9.497,4.821,'fire',1,'stores'],
    ['taiCoal','炭棚',4.069,-27.778,5.265,7.552,4.696,'fire',1,'stores']
  ],
  taierzhuang:[
    ['taiLamp','仁安燈房',-4.126,12.271,6.499,5.597,4.631,'shop',1,'clinic'],
    ['taiWire','西街聯絡',-12.119,-1.809,5.585,7.767,4.752,'shop',2,'relay'],
    ['taiDye','成記染坊',5.306,12.849,6.872,4.416,4.271,'shop',0,'cloth'],
    ['taiBaker','門洞燒餅',12.069,-30.451,5.416,3.952,3.889,'house',0,'tea'],
    ['taiBand','換防處',-12.157,-30.561,5.523,3.863,3.967,'fire',0,'relay']
  ],
  lane17:[
    ['taiWard','西院救護',-13.164,13.543,7.436,5.193,4.526,'house',2,'clinic'],
    ['taiHerbs','仁安後堂',13.278,13.614,7.688,5.336,4.628,'shop',2,'clinic'],
    ['taiSchool','陳氏義塾',-12.108,-29.183,5.621,7.011,4.533,'house',2,'school'],
    ['taiLinen','東廂繡房',12.197,-28.853,5.492,6.876,4.486,'house',1,'cloth']
  ],
  lock17:[
    ['taiBoat','補船塢',-24.676,9.196,8.653,7.714,5.147,'river',1,'repair'],
    ['taiRope','順水纜行',24.588,9.193,8.752,7.782,5.037,'river',2,'repair'],
    ['taiFerry','夜渡接應',12.124,-28.632,5.476,7.608,4.317,'house',1,'desk'],
    ['taiFlour','河埠磨坊',-12.082,-28.742,5.655,7.664,4.715,'river',2,'stores']
  ]
}
export function layoutsTai30(site){
  const list=plans[site.place]
  if(!list)return
  if(site.place==='kiln17')site.area.bounds[3]=24.392
  for(const [trade,name,x,z,w,d,h,facade30,cross30,role30]of list){
    addPlot19(site,{trade,name,x,z,w,d,h,facade30,cross30,role30,
      style:'taiHall',angle:0,stories:1,newRoof:true,addition28:true,addition30:true})
  }
}
export function buildTai30(kit){
  if(!plans[kit.site.place]||!kit.p.trade.startsWith('tai'))return
  kit.p.use=kit.p.role30
  return taiHall30(kit)
}
export function outsideTai30(site){
  if(!plans[site.place])return
  taiNotices30(site)
  taiCourts30(site)
}
