import {safeStop22,stationRoute27,findStop22} from './stations22.js'
import {Vector3} from '../vendor/three.module.js'
// Jobs use the source task, since picking an alternate route reorders
// the same entries at runtime. No chapter numbering changes on import.
const errands={
 fields:[
 ['领取小马','map31','到南宅，展开小马留下的油布图','mapFold31'],
 ['把油布地图交给','map31','回南宅，把画好渡口的图交给接班人'],
 ['把车夫','cart31','在东宅车棚接过车夫的小票'],
 ['把车上的货','cart31','在车棚按小票分货'],
 ['从田头','rice31','去陆家风车间搬出最后一袋粮食'],
 ['把车票','cart31','回东宅，把小票还给车夫'],
 ['在南哨辨认','dye31','去晒布场辨认联络布'],
 ['把观察记录','sort31','借草鞋铺的锥子，把记录缝进油布袋']
 ],
 luodian:[
 ['从铺门内','dispensary31','进仁和药铺，从柜边取出敷料箱'],
 ['把敷料送到','surgery31','把敷料送到同安诊所'],
 ['核对运走','surgery31','核对三批伤员的去向'],
 ['收好药铺','dispensary31','回仁和药铺，认出正门的钥匙','wardKey31'],
 ['分清送到','dispensary31','在药柜旁分好三类物资'],
 ['按救护记录','surgery31','按同安诊所的记录分派人手']
 ],
 canal:[
 ['认清对岸','lamp31','到西浜灯行辨认对岸灯号'],
 ['接过断线','rope31','到新安索行领线轴'],
 ['把线轴送到','wire31','过桥，把线轴送到东浜接线间'],
 ['把断开的三路','wire31','在接线间恢复三路通话'],
 ['在油布图','wire31','把渡口附近的断线画回油布图','breakMap31'],
 ['交回熄灭','lamp31','把熄灭的灯笼送回西浜灯行'],
 ['为先到','ward31','在河西药局记下伤员姓名'],
 ['向北岸回报','wire31','从东浜接线间向北岸报平安'],
 ['把两份回执','ship31','在艄公歇脚处把两份回执叠好']
 ],
 ruins:[
 ['清点药铺','rescue31','到同安救护点清点已送出的伤员'],
 ['从西哨桌边','book31','从仁和寄存处收回药铺名册'],
 ['核对最后','rescue31','核实最后几名伤兵的去向'],
 ['交班，向老街','book31','把钥匙放回写着仁和的门板','returnKey31']
 ],
 white22:[
 ['到交接处接过','buckets','到挑水行，接过何师傅手里的铜铃','bell31'],
 ['把麻布和','linen','在纱布间分发夜班敷料'],
 ['把留给东头','linen','在纱布间包好东头的份'],
 ['交到东巷口','umbrella','送到德昌伞铺的修伞架旁'],
 ['把水给刚','buckets','把水送到挑水行旁的担架队'],
 ['把认下','umbrella','在伞铺给何师傅画下三条小巷'],
 ['把湿透','buckets','在挑水行门内，把湿透的值夜条烤干','warm31'],
 ['收好零散','linen','到纱布间收好零散的名字条'],
 ['送回东头','umbrella','把名字条交到伞铺的东头登记点'],
 ['把水递给','buckets','把水送到井边歇脚的抬夫手里'],
 ['回井沿','buckets','回到挑水行，把铜铃交还何师傅','silence31']
 ],
 clinic22:[
 ['按伤情','schoolAid','进分诊教室，依伤情安排床位'],
 ['取回学堂','schoolAid','从课桌旁取回旧木箱'],
 ['整理各屋','register','对照学堂账册分过夜物资'],
 ['分清谁','schoolAid','回分诊教室安排担架'],
 ['在廊道','register','在登记桌按廊道次序分药'],
 ['背起扎好','schoolAid','背起分诊桌旁扎好的药包'],
 ['从剩下的物资','register','对着登记册挑出急用的药'],
 ['拿上刚整理','register','拿上刚整理好的药包']
 ],
 wall22:[
 ['向换班','brickwork','到旧砖作，问清城下换班路线'],
 ['把哨兵','wire','从接线间把哨兵的消息传出去'],
 ['从箱底','wire','从接线箱底找出备用线'],
 ['取来后送','frame','去木行领后送用的小箱'],
 ['接过补写','ginger','到姜汤摊接换防名单'],
 ['把两头汇','wire','回接线间报齐两边的人数']
 ],
 railVillage18:[
 ['在山村接下','ticket','到村站交接台领取联络差事'],
 ['照着老范','pack','到驮运棚，照着老范的手势分发物资'],
 ['接听各处报到','wire','在村站接线桌接听报到电话'],
 ['按口信','aid','去救护桌按口信排铺位'],
 ['带上备用电话线','wire','在接线桌旁取备用电话线'],
 ['给即将','pack','在驮运棚分好出发物资'],
 ['请范师傅','board','在识字板旁请范师傅写下村名'],
 ['收拾教室','aid','到救护桌分清带不走的药品']
 ]
}
export function station31(site,key){
 return site?.luo31?.[key]||site?.xiang31?.[key]||site?.village31?.[key]
}
export function stop31(site,player,original){
 const list=errands[site?.place]
 if(!list||original.scene29||original.stops22)return original
 const entry=list.find(r=>original.task.startsWith(r[0]))
 if(!entry)return original
 const [,key,task,study]=entry
 const job=station31(site,key)
 if(!job)return original
 const {p,standing}=job
 const from=new Vector3(player.x,0,player.z)
 const working=!job.q.broken&&!job.q.queued&&!job.q.air&&safeStop22(site.area,standing.x,standing.z,.38)&&stationRoute27(site,from,standing)
 if(working||study){
    const q={...original,task,x:standing.x,z:standing.z,label:p.label,lot30:p.index,room30:key,place31:site.place}
    if(study)Object.assign(q,{scene29:true,study31:true,kind:study,fixture:key})
    return q
 }
 let dest
 try{dest=findStop22(site,p.index,from)}catch(err){
   if(!err.message.includes('通道与门廊均堵塞'))throw err
   return original
 }
 return {...original,move30:key,label:p.label+' · '+dest.side,x:dest.point.x,z:dest.point.z,task:'临时交接　'+original.task}
}
export function syncKey31(site,s){
 const returned=site?.luo31?.book31
 if(returned?.key31&&!returned.q.broken){
   for(const rec of returned.key31)site.fabric.toggle(rec,!!s.stats.study31?.returnKey31)
 }
 const keys=site?.luo31?.dispensary31
 if(!keys?.key31||keys.q.broken)return
 for(const r of keys.key31)site.fabric.toggle(r,!s.stats.study31?.wardKey31)
}
