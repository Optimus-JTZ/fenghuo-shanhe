import {Vector3} from '../vendor/three.module.js'
import {safeStop22,stationRoute27,findStop22} from './stations22.js'
// The first three days of the village story use the same cable and desk.
// The paper sleeve is available from the first visit. The sock only turns
// up on the return from the coast and is gone before the phone is returned.
const errands={
 bridge:[
 ['接过西哨','westbag33','到西哨送信处，取走油布信袋'],
 ['把口信送回','press33','把信袋送回桥南虬江报房'],
 ['把消息传到','bridgePhone33','在桥南电话间把消息传出去']
 ],
 yard22:[
 ['向老孟','sockset33','到村东听线房找老孟领话机'],
 ['核对新线','sockset33','在听线房分辨三处回话'],
 ['领第二盘','heel33','到楦头作坊取第二盘线'],
 ['把旧盘子','shoeform33','把旧盘子交给西院的副手'],
 ['约好下一次','sockset33','回村东，和老孟约好通话的时刻'],
 ['听清急着','sockset33','到村东，记下急着要人的三处地方'],
 ['收起交回','sockset33','在听线房收起换下来的话机'],
 ['交给会修','linen33','把话机交给北院的妇救会队员'],
 ['把新报','sockset33','回村东，把新报的名字记在皮套里'],
 ['分清从西头','triage33','在西院救护点分清伤员的轻重'],
 ['让东头','sockset33','到村东听线房逐处试话'],
 ['核实周边','sockset33','到听线房核实四周的消息'],
 ['接听从锦州','sockset33','到听线房接听锦州方向的通报'],
 ['核对回村','triage33','到救护院查接回村的伤员'],
 ['捎上换回','sockset33','在听线房取出换回的旧话机'],
 ['把旧话机','triage33','到西院把旧话机还给老孟'],
 ['给值后半夜','bread33','把水送到东院大灶旁'],
 ['把值班簿','sockset33','回到村东，翻开新一页值班簿']
 ],
 railway22:[
 ['核准铁路','dispatch33','在道口值班室逐处核对回话'],
 ['将断线','dispatch33','在道口值班室补画断线记号'],
 ['向铁路另一头','marker33','到信号班，向铁路另一头送出灯号'],
 ['核对铁路','dispatch33','到道口核对西段回话'],
 ['给半根枕木','sleeper33','在枕木场系上换班用的白布条'],
 ['取回夹在','dispatch33','到道口取回换班条']
 ],
 coast22:[
 ['轮流试呼','shorePhone33','在望海接线房轮流试呼各处'],
 ['背起备用','shorePhone33','到接线房背起备用话机'],
 ['把话机送到','boatmen33','把备用话机送到海口船户家'],
 ['通知村里','shorePhone33','到接线房发灯号，让村里放心'],
 ['把一张空白','saltbin33','在盐斗旁给皮套添一张空白纸'],
 ['找老孟','shorePhone33','到望海接线房查老孟最后的值班记录'],
 ['安排同批','coastCare33','在转送处给同批伤员安排位置'],
 ['替老孟','pier33','走到木栈桥尽头，替老孟接下海边这班岗'],
 ['请各处','shorePhone33','到望海接线房查还没到的人'],
 ['带上救护','coastCare33','到转送处取救护棚要的纱布'],
 ['把核过','shorePhone33','回望海接线房，把名字念给村里'],
 ['在名册','coastCare33','回转送处，在名册底下添上老孟']
 ],
 west22:[
 ['接过厂里','badge','到工牌收发柜接半本存根'],
 ['带上待查','badge','从柜上拿好缺角的工牌'],
 ['请机修班','pump','到水阀修配台请老董认工牌'],
 ['抬出厂里','badge','把值班册从收发柜搬出来'],
 ['问清各厂','radio','从机修值班室问清工人的下落'],
 ['把两个赵顺','badge','在工牌柜边分开登记两个赵顺'],
 ['报告小路','radio','向机修班报出等候入城的人数'],
 ['替退到车行','shelterR','到车行后的避风处为伤员包扎'],
 ['把工牌交','pump','到修配台把工牌还给老董'],
 ['把找齐的','pump','在修配台把工具收进木箱'],
 ['在背街确认','badge','查工牌，确认他的全名'],
 ['给老工人','shelterL','在背街屋里给老工人换绷带'],
 ['向厂里','radio','从值班室给厂里报平安'],
 ['同小赵','pump','回到修配间和小赵约好碰面的地方']
 ],
 hai22:[
 ['找出仅剩','bridgeRoom','去桥务值房取最后一卷电话线'],
 ['把桥头的','bridge','到近岸扳轮旁，告诉工人桥上的情况'],
 ['为撤到屋后','shelterR','到屋后给传令员包扎'],
 ['把两路','bridgeRoom','从桥务值房回报会合的消息'],
 ['替失去','dispatch','去寄递处给失去联系的人留字条'],
 ['找供水所','hydrant','到水带间查还能送水的管段'],
 ['照料转移','shelterL','去墙后的避风处照料老工人'],
 ['把等候送医','watch','在钟表铺替等待的人登记'],
 ['把小赵','watch','在钟表铺翻出小赵托付的半张领条'],
 ['将拼好的','hydrant','把拼好的领条交给水带间的老董'],
 ['向老赵','bridgeRoom','到值房转告老赵他儿子的话'],
 ['分开留在','dispatch','到寄递处分开待转送的物资'],
 ['背上要带回','bridgeRoom','去桥务值房取要带回厂里的底册'],
 ['把底册','bridgeEnd','穿过金汤桥，把底册交给对岸的父子俩'],
 ['找负责','bridgeRoom','回桥务值房接通北平转信点'],
 ['从送信的','dispatch','在寄递处接过姑娘的信袋'],
 ['把这批','dispatch','在寄递处把信登记入册'],
 ['向桥边','bridge','到桥头扳轮旁，跟工人们道别']
 ],
 handover22:[
 ['在门房','register','到门房登记来处和要找的人'],
 ['请值班员','register','请门房帮忙找沈先生'],
 ['从随队书包','school','在还书处取出书包里的信袋'],
 ['将信袋交','mail','到信件暂存处交给登记员'],
 ['把书桌里','school','从还书处带走抽屉'],
 ['将抽屉','register','送回门房的登记桌'],
 ['抄下明早','register','在门房抄下明早要去的地方'],
 ['向书局','press','到印务所问清取书的人'],
 ['请门房','register','请门房再说说借书人的样子'],
 ['把热水送','tea','把热水送到值夜茶房'],
 ['取出夹在','school','到还书处翻开那本算术书'],
 ['把小船','school','把薄纸折回小船，放在先生桌上','foldShip33'],
 ['写完少的','mail','到信件暂存处补写回执'],
 ['收齐分散','press','去印务所收齐印章与簿册'],
 ['把木箱交','school','在还书处交给负责收讫的人'],
 ['请天津','mail','在信件暂存处回话，确认收到回执'],
 ['去门房','register','去门房取回纸船'],
 ['取走往南','mail','从分格柜里取走继续南送的信'],
 ['与下一班','register','回门房，和下一班文书当面交清'],
 ['在移交簿','register','在移交簿上签下自己的名字','signOver33']
 ]
}
export const spot33=(site,key)=>site?.ping33?.[key]||site?.liao33?.[key]
export function sync33(site,chapter,step){
 if(!site?.liao33)return
 const show=(name,on)=>{
    const holder=site.liao33[name]
    if(!holder?.loose33||holder.q.broken)return
    for(const rec of holder.loose33)site.fabric.toggle(rec,on)
 }
 show('westbag33',step<=2)
 show('sockset33',chapter>=3&&chapter<10)
}
export function stop33(site,pos,q){
 const rows=errands[site?.place]
 if(!rows||q.scene29||q.stops22||q.slot32)return q
 const entry=rows.find(r=>q.task.startsWith(r[0]))
 if(!entry)return q
 const [,key,task,study]=entry
 if(key==='pier33'&&site.pier33){
   return {...q,task,label:'海边木栈桥',x:site.pier33.x,z:site.pier33.far+1.689,slot33:key}
 }
 const obj=spot33(site,key)
 if(!obj)return q
 const {p,standing:a,label}=obj,from=new Vector3(pos.x,0,pos.z)
 const route=stationRoute27(site,from,a)
 const original=!!obj.q&&!obj.q.broken&&!obj.q.air&&!obj.q.queued
 const accessible=original&&route&&(!p||safeStop22(site.area,a.x,a.z,.375))
 if(study||accessible){
    const action={...q,label:label||p?.label,task,slot33:key,x:a.x,z:a.z,
      room30:p?key:undefined,lot30:p?.index,shelter32:q.kind==='aid'?key:null}
    if(study)Object.assign(action,{scene29:true,study33:true,kind:study,fixture:key})
    return action
 }
 const building=p||site.plots.find(p=>p.trade==='bridgeHouse')
 if(!building)return q
 let temporary
 try{temporary=findStop22(site,building.index,from)}
 catch(err){if(err.message.includes('通道与门廊均堵塞'))return q;throw err}
 return {...q,label:building.label+' · '+temporary.side,task:'改在接应处　'+q.task,slot33:key,move30:key,
    x:temporary.point.x,z:temporary.point.z,shelter32:q.kind==='aid'?'temporary':null}
}
