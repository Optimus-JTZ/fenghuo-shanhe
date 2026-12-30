// The ledger stores identities, not map coordinates. Re-entering a district
// after a collapse must resolve its actual remaining door on that visit.
export const patients24=[
  ['戴眼镜的电话兵','一副担架，要过双扇门',0],
  ['张木匠','看护说，他要在东廊换药',1],
  ['老陶','能走。他说想去西边教室里坐坐',2],
  ['顺伢子','连人带门板一块抬，得过宽门',0],
  ['木头','能自己走，先在旧课桌旁等',2],
  ['邓阿六','小腿刚裹好，送东廊看护接班',1],
  ['谭师傅','两个人抬，门槛得够低',0],
  ['小石头','能走，去搁书包的那间屋',2],
  ['老魏','膝盖裹着药棉，交东廊的看护',1],
  ['小魏','跟着送来的，去课室把凳子并起来',2],
  ['顺伢子','铜板缝在帽子里。去找他那扇能拆掉门槛的门',0],
  ['钱先生','第十五床，门板抬进去，别压着新铺的白布',0]
]
export const wards24=[
  [0,'救护院','双扇宽门','担架'],
  [1,'天井东廊','值夜看护','换药'],
  [8,'西边课室','课桌长凳','能走']
]
export function register24(s){
 return s.stats.relief24??={beds:{},cargo:[],priority:0}
}
export function shortage24(s){
 const a=s.stats.relief24
 return a?.priority||s.frontRun?.choice||0
}
export function family24(step,s){
 const history=register24(s)
 const order=history.cargo,choice=shortage24(s)
 const treatmentFirst=choice===1,award=order[0]
 switch(step.variant24){
  case 'request':
    return treatmentFirst?'顺伢子进了屋，门板却用去了最后一块白布。小魏把缺布的布字描了两遍。':'药棉抢下来两卷，替人顶车把的老魏还没吃过饭。小魏把粮字圈了起来。'
  case 'drop':
    return treatmentFirst?'西廊托我先捡蓝杠白布。小魏说，你挑两包，我去接剩下的那包。':choice?'我答应了小魏，见到褐圈干粮就先给他爹捎一份。其余的咱俩分头接。':'绳头全缠在了一起。能拿走两包，剩下的一包小魏带人绕路去接。'
  case 'receipt':
    return award===0?'第一包药棉先到了。东廊那个看护拿来空包皮，叫我们给门板铺上。':award===1?'白布先到，小魏趁我们卸车，已经给门板裹好了边。':award===2?'头一包是干粮，小魏掰开一块，给他爹留的那一半是大的。':step.story
  case 'room':
    return award===1?'白布先到了，还能再抬进来一个。门口那个教书的先生，正好躺得下。':award===0?'东廊的看护举起刚拆的药棉，叫我先把小腿上绑了药布的送过去。':award===2?'我一掀开饭篓子，坐在角落里等的小石头就站了起来。我先把他领进课室。':step.story
  case 'cot':
    return award===1?'白布送来得早，多添的那一铺编号十五。何师傅把十五写得比别的数都大。':award===0?'药棉省出一卷子，何师傅拆开搓成几条，垫在担架带底下。':award===2?'小魏捎来的干粮，我俩一人吃了一小口。谁再没提饿字。':step.story
  case 'reserve':
    return order.includes(2)?'先送来的干粮还剩两块。我问能不能带走，伙房把袋子也给了我。':'白布包装底下还有一截捆扎带。把两节短木头也带去。'
  case 'people':
    return treatmentFirst?'救护院门边，顺伢子朝我招手。他说昨晚叫我捡帽子的那两个人，都在车边等着呢。':choice?'东廊那个看护拿出救下的最后半卷药棉。她叫我快去，先把那个膝盖受伤的抬来。':step.story
  case 'last':
    return history.beds?.[3]?'我按旧图一看，顺伢子的床号是'+history.beds[3].bed+'。旁边那个名字，怎么给擦掉了？':step.story
  default:return step.story
 }
}
// Bed numbers are fixed for identified returnees. Other placements rotate
// on a new playthrough; continue uses the same campaign seed.
export function referral24(person,seed,book){
 const [name,clue,room]=patients24[person],index=person===10?3:person
 const bed=person===11?15:book?.beds?.[index]?.bed??[11,21,31][room]+([0,0,0,1,1,1,2,2,2,3][index]+((seed>>>(room*4))&3))%4
 const shift=(Math.imul(seed+33*person,2459)>>>0)%3
 const rows=[shift,(shift+1)%3,(shift+2)%3]
 return {name,clue,room,bed,rows,answer:rows.indexOf(room)+1}
}
