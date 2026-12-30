import * as T from '../vendor/three.module.js'
import {storyPoints09} from './storyprops09.js'
// Slots 0..5 retain their original meanings in v0.8 saves. Order here is
// independent of the timeline shown in the chapter menu.
export const chapters=['领弹上哨','北面阻击','东侧换防','西北角夜袭','掩护战友','一封家书','深夜入仓','隔河示警','送药','那一面旗','楼顶破晓','守住女儿墙','第四天','火线换防','电话铃','最后一班岗','离仓','穿过封锁','枪架之后']
export const entry=[
  ['supply',27,0,9.6,.13,-.092],['first',27,0,.87,0,-.21],['east',27,.4,1.26,-1.12,-.1],
  ['breach',28,-5.34,6.33,1.07,-.11,true],['last',28,-9.71,5.94,.46,-.1,true],['write',28,5.1,14.26,-2.12,-.09,true],
  ['arrive',26,6.4,14.12,-2.26,-.186,true],['warn',28,-5.34,6.33,-2.72,-.1],
  ['medicine',28,1.04,10.19,-Math.PI/2,-.112,true],['parcel',28,9.99,16.03,-.946,-.101,true],
  ['raise',29,-23.15,30,-2.30,.024,false,'roof'],['roofpost',29,6.7,52.6,.35,-.2,false,'roof'],
  ['daybreak',30,1,9.63,.96,-.09],['siege',30,2.77,7.14,-.71,-.16],
  ['orders',30,8,1.08,-3.03,-.09,true],['rearguard',30,10,16.04,.52,-.07,true],
  ['leave',31,-16,-12,-Math.PI/2,-.09,true,'exit'],['cross',31,-2.18,-12,-Math.PI/2,-.1,true,'exit'],
  ['turn',31,17,3.12,Math.PI,-.12,true,'exit']
]
export const cards={
  6:['深夜','点名','大场失守后，主力西撤。老周从货柜底下翻出一张没写满的仓单。'],
  7:['下午','隔河示警','窗框还在震。阿满指着苏州河南岸，那里有人正把一块白布举过头顶。'],
  8:['夜','一包药','楼下回了电话。对岸等着消息的那些人，趁夜往仓库送进来一包药。'],
  5:['夜','一封家书','阿满拿左手在桌上写了三点水。又从包药的纸堆里拣了一张最干净的。'],
  9:['深夜','那一面旗','杨惠敏把一面国旗送进了四行仓库。'],
  10:['拂晓','天亮以前','阿满要我替他看一眼。走上最后一级台阶，绳子先从风里打了过来。'],
  11:['清晨','女儿墙','对岸的喊声还没停，北边的哨兵已经朝我招手。'],
  12:['清晨','第四天','早晨，水缸底下剩了半瓢水。国庆路上第一声炮响，水里落了一层灰。'],
  13:['下午','火线换防','从东窗回来的弟兄空着两只手。火头过了隔墙，担架还没来得及转过去。'],
  14:['深夜','电话铃','电话响了。老周把杯子递给我，拿起听筒，朝楼梯口看了一眼。'],
  15:['深夜','最后一班岗','担架先走。老周看了一眼桌上的账本，伸手把那封信往里推了推。'],
  16:['凌晨','跟上前面的人','出了仓库，西藏北路和曲阜路交界的地方，队伍忽然停了下来。'],
  17:['凌晨','两阵枪声之间','老周在数枪声。我把信揣到怀里，空出一只手，让阿满搭住。'],
  18:['凌晨','空着的手','进了公共租界，枪被收走了。隔着人群，我看见阿满还在摸那支铅笔。']
}
export const rest=new Set(['arrive','seal','aid','rally','warn','relay','medicine','rescue','write','parcel','stairs','raise','viewFlag','orders','collect','finishPost','leave','assist','cross','south','arms','turn','deliver','sign','finale'])
export const crossing=new Set(['leave','assist','cross','south','arms','turn','deliver','sign','finale'])
export const roofStages=new Set(['raise','viewFlag','roofpost','roofhold','roofeast','raiders'])
// Interaction: caption, task, landmark, action, duration, next task or save slot,
// radius. A gap in the action column means arrival is sufficient.
const actions={
  rally:['回防','沿过道返回西北角，接替老周','防线','',0,'last',.98],
  arrive:['点名','在南窗桌前登记三个人的名字','登记簿','写下姓名',1.55,'seal'],
  seal:['设防','去北窗把沙袋垒好','北窗','垒起沙袋',2.6,0],
  warn:['隔河示警','去南窗辨认对岸的布牌','南窗','看清布牌',1.65,'relay'],
  relay:['通报','用桌上的电话向楼下报告','电话','报告西侧敌情',1.6,'westpost'],
  westpost:['西墙下','赶往西北角阻击','西北窗','',0,'west',1.1],
  medicine:['物资到了','在东侧接过市民送来的药','药包','接过药包',1.15,'rescue'],
  rescue:['送药','把药送到西边的救护桌','救护处','交给救护员',1.6,5],
  parcel:['深夜来客','在东侧接过包好的国旗','布包','接过国旗',1.25,'stairs'],
  stairs:['上楼','从西侧楼梯上屋顶','楼梯口','登上屋顶',1.35,10],
  raise:['拂晓','到南侧旗杆前，帮忙拉紧升旗绳','升旗绳','拉动旗绳',5.6,'viewFlag',3.4],
  viewFlag:['河那边','去南面女儿墙边听一听','南墙','望向南岸',2.1,11,1.65],
  roofpost:['楼顶警戒','到屋顶正北面的射击缺口','北面缺口','',0,'roofhold',1.05],
  roofeast:['楼顶换防','去东侧缺口守住街口','东侧缺口','',0,'raiders',1.15],
  daybreak:['重新上哨','回到二楼，接替最西边的哨位','西侧窗口','',0,'press',1.15],
  fire:['扑火','用沙土扑灭弹药箱东边的火','火头','用沙土压火',3.2,13,2.34],
  siege:['东窗','赶到最东边的射击口','最东侧','',0,'blockade',1.05],
  orders:['命令','到南窗接听电话','电话','接起电话',1.42,15],
  rearguard:['掩护伤兵','赶到北面中间的窗口','正中窗口','',0,'stand',1.15],
  collect:['别落下信','去南窗收起阿满的家书','信封','把信贴身收好',1.2,'finishPost'],
  finishPost:['离开阵地','去东边的货门，跟上老周','东门','下楼集合',1.5,16],
  leave:['出仓','沿货门外墙前进，跟紧老周','沙袋','',0,'assist',1.42],
  assist:['归队','扶起负伤的阿满','阿满','扶他起身',2,17,2.25],
  cross:['穿越路口','枪声停下时，按住 Shift 跑过路口','街角','',0,'south',1.85],
  south:['到达接收处','沿街道向南走，到枪架前停下','枪架','',0,'arms',2.07],
  arms:['缴械','把手里的步枪放上枪架','枪架','放下步枪',2.5,18,2.26],
  turn:['找人','继续向南，到街角向东转','拐角','',0,'deliver',2],
  deliver:['那封信','去临时休息的仓房，把信还给阿满','桌前','交还家书',1.65,'sign',2.15],
  sign:['最后一个字','扶稳仓单和信纸，陪阿满写两遍「满」','信纸','按稳纸角',7.86,'finale',2.4],
  finale:['应到','听老周点名，然后应一声','老周','应到',.75,'end',3.5]
}
const points={...storyPoints09,rally:[-9.71,1.2,5.94],westpost:[-8,1.48,.83],raise:[1.59,1.12,50.21],viewFlag:[6.7,1.47,52.96],
  roofpost:[0,1.29,.84],roofeast:[8,1.29,.84],daybreak:[-16,1.5,.83],siege:[16,1.5,.83],rearguard:[0,1.55,.85],
  finishPost:[18.98,1.19,10.07],leave:[-6,1.14,-12],assist:[-1.6,1.18,-10.75],cross:[17,1.2,-12],south:[18.26,1.13,3.1],
  arms:[18.93,1.22,3.1],turn:[17,1,12],deliver:[35.47,.9,12],sign:[35.47,.9,12],finale:[34.72,1.52,10.24]}
export const jobs=Object.fromEntries(Object.entries(actions).map(([k,[heading,goal,label,verb,secs,next,radius=1.94]])=>
  [k,{goal:[heading,goal,new T.Vector3(...points[k])],label,verb,secs,next,radius}]))
export const fronts={west:24,roofhold:30,raiders:36,press:42,blockade:48,stand:54}
export const battleGoals={
  west:['西墙下','击退贴近西侧的日军'],roofhold:['楼顶警戒','从北侧缺口掩护街口'],raiders:['屋顶东侧','拦住沿街逼近的敌人'],
  press:['国庆路','守住西侧阵地'],blockade:['最后的通路','掩护东侧通道'],stand:['最后一班岗','坚守到伤员撤出']
}
export const extraWaves={
  west:[[1,-8,-11],[3,-16,-13],[5,-8,-16],[9,0,-16],[12,-16,-10],[15,-8,-12]],
  roofhold:[[1,0,-23],[4,-8,-22],[7,8,-22],[10,0,-18],[14,-8,-23],[16,0,-24]],
  raiders:[[1,8,-21],[3,0,-18],[6,8,-18],[10,0,-19],[13,-8,-22],[16,8,-18]],
  press:[[1,-16,-13],[3,-8,-11],[6,-16,-16],[8,0,-12],[12,-8,-13],[16,-16,-10]],
  blockade:[[1,16,-14],[3,8,-11],[7,0,-18],[11,16,-16],[15,8,-11],[18,16,-12]],
  stand:[[1,0,-12],[2,-8,-15],[5,8,-13],[8,-8,-10],[12,8,-10],[15,0,-9]]
}
export const advance={first:'east',second:'dusk',breach:'aid',last:7,west:8,roofhold:'roofeast',raiders:12,press:'fire',blockade:14,stand:'collect'}
export const stageChoice=['娘，入冬了，记得把窗缝糊严实。','娘，弟弟的学费，在我枕下的铁盒里。']
export const coda=[
 '阿满把写着「窗缝」的那一面折在里面。他用左手沿着折痕来回抹，像在把家里那扇漏风的窗户，一点点糊严。',
 '阿满把「铁盒」两个字念了两遍。他在旁边添了一笔，说弟弟认得这个记号。那是兄弟俩小时候画在盒盖上的。'
]
